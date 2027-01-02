(function ({ setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance, Date }) {
// Built by scripts/build-demo.js. Don't edit by hand.
const __req = (() => {
  const process = { env: {} }, cache = {};
  const mods = {
"normalize.js": (module, require, __dirname, process) => {
// Turns any typed answer into a comparison key: case, accents, punctuation,
// leading articles and simple plurals don't matter.
function normalize(input) {
  let s = loose(input);
  // Singularize the last word only ("golden retrievers" -> "golden retriever").
  s = singular(s);
  return s.replace(/\s+/g, " ").trim();
}

// normalize() without the plural step ("kors" stays "kors").
function loose(input) {
  return String(input || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^(the|a|an)\s+/, "");
}

function singular(s) {
  // Short words in "-ies" only when the whole answer is that one word ("flies",
  // "pies"); inside a longer name the old rule below stays, so keys don't move.
  return s.replace(/^([a-z]{2})ies$/, "$1y")
    .replace(/^([a-z])ies$/, "$1ie")
    .replace(/(potato|tomato|hero|mango|volcano|mosquito|tornado|torpedo|echo|domino|buffalo|avocado|flamingo|cargo|embargo)es$/, "$1")
    .replace(/(\w{3,}?)(ies)$/, "$1y")
    .replace(/(\w{3,}?(?:ch|sh|x|ss|z))es$/, "$1")
    .replace(/(\w{3,}[^s])s$/, "$1");
}

// Spaces don't matter either ("spider man" == "spiderman").
function squash(key) {
  return key.replace(/ /g, "");
}

// Edit distance where swapping two neighbouring letters counts as one typo.
function levenshtein(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const rows = [];
  for (let i = 0; i <= a.length; i++) {
    rows.push(new Array(b.length + 1).fill(0));
    rows[i][0] = i;
  }
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, rows[i - 2][j - 2] + 1);
      }
      rows[i][j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
  }
  return rows[a.length][b.length];
}

// A rough sound-alike key, so spellings like "Shwarzenneger" or "Tchaikovski"
// land on the same answer. Vowel runs collapse to one letter and look-alike
// consonant spellings are folded together; the first letter is kept as typed.
function phonetic(sq) {
  if (!sq) return "";
  let s = sq
    .replace(/^kn|^gn|^pn|^wr/, (m) => m[1])
    .replace(/ph/g, "f")
    .replace(/ck|q/g, "k")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/c/g, "k")
    .replace(/x/g, "ks")
    .replace(/z/g, "s")
    .replace(/dg/g, "j")
    .replace(/gh(?![aeiou])/g, "")
    .replace(/tch|sch|sh/g, "x")
    .replace(/th/g, "0")
    .replace(/y/g, "i")
    .replace(/w(?![aeiou])/g, "")
    .replace(/h(?![aeiou])/g, "");
  const first = s[0];
  s = s.slice(1).replace(/[aeiou]+/g, "a").replace(/(.)\1+/g, "$1");
  return (first + s).replace(/a$/, "");
}

const STOP = new Set(["the", "and", "of", "de", "la", "le", "el", "von", "van", "mc", "st", "san", "new", "mount", "lake", "river", "sea", "ocean", "city", "island", "islands", "king", "queen", "saint", "great", "little", "big", "north", "south", "east", "west", "old", "jr", "sr", "ii", "iii", "game", "band", "show", "film", "movie", "dog", "cat", "fish", "bird", "tree", "sauce", "cake", "pie", "soup", "salad", "bread", "cheese", "tea", "juice"]);

module.exports = { normalize, loose, squash, levenshtein, phonetic, STOP };

},
"allages.js": (module, require, __dirname, process) => {
module.exports = { ON: false };
},
"badwords.js": (module, require, __dirname, process) => {
module.exports = { isBad: () => false };
},
"scoring.js": (module, require, __dirname, process) => {
// Checks a guess against a question's accepted answers and scores it by rarity.
const { normalize, loose, squash, levenshtein, phonetic, STOP } = require("./normalize");
const db = require("./db");
const learnLog = require("./learn");
const { isBad } = require("./badwords");
const wordrules = require("./wordrules");
const cold = require("./cold");
const fs = require("fs");
const path = require("path");

// Everyday English words. A guess that is itself one of these ("house") is a
// real word the player meant, so it's never typo-corrected into a different
// answer ("horse"). See scripts/build-common-words.mjs.
const COMMON = new Set(
  (() => { try { return fs.readFileSync(path.join(__dirname, "common-words.txt"), "utf8").split("\n").filter(Boolean); } catch (_) { return []; } })()
);

// Six rarity tiers, most common first. Points run from 10 to 100, and an
// answer's place inside its tier sets its points within the tier's range.
// "Too clever" is the answer people reach for to sound smart (Platypus for a
// mammal, Bhutan for a country): it looks rare but lots of players say it.
const TIERS = [
  { key: "quartz", name: "Everyone's pick", gem: "Quartz", points: 100, min: 100, max: 100 },
  { key: "pyrite", name: "Too clever", gem: "Pyrite", points: 125, min: 125, max: 125 },
  { key: "amethyst", name: "Good pick", gem: "Amethyst", points: 150, min: 150, max: 225 },
  { key: "sapphire", name: "Deep cut", gem: "Sapphire", points: 250, min: 250, max: 350 },
  { key: "emerald", name: "Obscure", gem: "Emerald", points: 375, min: 375, max: 450 },
  { key: "prism", name: "Legendary", gem: "Prism", points: 500, min: 500, max: 500 },
];

function pointsFor(tier, f = 0.5) {
  const t = TIERS[tier];
  return Math.round(t.min + (t.max - t.min) * Math.max(0, Math.min(1, f)));
}

// Curated tier from the answer's place in the list (0 = most common), plus how
// far through that tier it sits (0..1). Only the last one to three answers of a
// list are Legendary; the top few are everyone's pick.
function curatedBand(index, total) {
  if (total <= 1) return { tier: 5, f: 1 }; // the only answer is Legendary
  const top = Math.max(3, Math.min(10, Math.round(total * 0.03)));
  const legend = total < 60 ? 1 : total < 200 ? 2 : 3;
  if (index < top) return { tier: 0, f: 0 };
  if (index >= total - legend) return { tier: 5, f: 1 };
  const span = Math.max(1, total - legend - top);
  const pos = index - top; // place among the middle answers
  // Huge lists (every city, every name) rank by absolute position, so the
  // 4,000th biggest city still counts as obscure.
  const cuts = total > 400 ? [60, 300] : [span * 0.3, span * 0.65];
  if (pos < cuts[0]) return { tier: 2, f: pos / cuts[0] };
  if (pos < cuts[1]) return { tier: 3, f: (pos - cuts[0]) / (cuts[1] - cuts[0]) };
  return { tier: 4, f: (pos - cuts[1]) / Math.max(1, span - cuts[1]) };
}
function curatedTier(index, total) { return curatedBand(index, total).tier; }

// Crowd tier from the share of all answers given to this question. The crowd
// can make an answer more common, never Legendary.
function crowdTier(share) {
  if (share >= 0.2) return 0;
  if (share >= 0.03) return 2;
  if (share >= 0.01) return 3;
  return 4;
}

// Tier for an answer the bank doesn't list but the web check confirmed, from
// how many Wikipedias cover it: famous things are common answers.
function fameTier(fame) {
  if (fame == null) return 3;
  if (fame >= 80) return 2;
  if (fame >= 25) return 3;
  return 4;
}

const LEARN_THRESHOLD = 5; // distinct players who give an unknown answer before it counts

// Builds the lookup tables a question needs for forgiving matches, once.
const PROMPT_STOP = new Set("name a an the or and of type kind part something someone thing things that you you d your would find found in on at to with from for word words famous popular real fictional any one".split(" "));
function headWords(question) {
  const heads = new Set();
  for (const w of normalize(question.prompt || "").split(" ")) if (w.length >= 3 && !PROMPT_STOP.has(w)) heads.add(w);
  const ends = new Map();
  let n = 0;
  // Only the topic's own answers count, so a big appended dataset (car models,
  // famous people) doesn't drown out "truck" in Fire Truck, Dump Truck...
  const own = question.own || question.answers.length;
  for (const a of question.answers.slice(0, own)) {
    const parts = normalize(a.display).split(" ");
    if (parts.length < 2) continue;
    n++;
    const last = parts[parts.length - 1];
    ends.set(last, (ends.get(last) || 0) + 1);
  }
  const total = own;
  for (const [w, c] of ends) if (c >= 3 && c >= total * 0.015 && w.length >= 3 && !/^\d+$/.test(w)) heads.add(w);
  return heads;
}

// In the huge generated topics (100k world cities, 14k adjectives) only the most
// common answers can be reached by a typo or a sound-alike. Otherwise nearly any
// word is one letter from some village ("seattle" became Zettling), and a typo
// of an obscure answer is far less likely than a guess that simply isn't on the list.
const FUZZY_CAP = 3000;

// A squashed key without its plural ending, so a typo in a plural answer is
// still one typo away ("hot ddogs", "speehces", "gel ails"): normalize() drops
// the s from some words and not others, which can put a second letter between them.
function stem(sq) {
  // Not after u, i or s: "genius", "iris", "glass" aren't plurals.
  if (sq.length <= 5) return sq;
  if (/ies$/.test(sq)) return sq.slice(0, -2); // cookies -> cooki
  if (/[^aeiou]es$/.test(sq) && !/(ses|zes)$/.test(sq)) return sq.slice(0, -2); // speeches -> speech
  return sq.replace(/([^uis])s$/, "$1");
}

function matchIndex(question) {
  if (question.mx) return question.mx;
  const squashed = new Map();
  const byLen = new Map();
  const stemLen = new Map(); // the same keys with a plural ending dropped, for typos in plurals
  const sounds = new Map(); // phonetic key -> idx, or -1 when two answers sound alike
  const words = new Map(); // distinctive single word -> idx, or -1 when shared
  const sorted = new Map(); // words in any order -> idx
  const own = question.own || question.answers.length;
  const hand = question.hand || own;
  const cls = (i) => (i < own ? 0 : i < hand ? 1 : 2);
  const put = (m, k, idx) => { if (!k) return; const v = m.get(k); if (v === undefined) m.set(k, idx); else if (v !== idx) m.set(k, -1); };
  for (const [k, idx] of question.keys) {
    const sq = squash(k);
    if (!squashed.has(sq)) {
      squashed.set(sq, idx);
      if (sq.length >= 4 && idx < FUZZY_CAP) {
        if (!byLen.has(sq.length)) byLen.set(sq.length, []);
        byLen.get(sq.length).push([sq, idx]);
      }
    }
    if (sq.length >= 4 && idx < FUZZY_CAP) put(sounds, phonetic(sq), idx);
    const parts = k.split(" ");
    if (parts.length > 1) {
      put(sorted, orderKey(parts), idx);
      for (const w of new Set(parts)) if (w.length >= 4 && !STOP.has(w) && !/^\d+$/.test(w)) {
        // A topic's own answer keeps a word it shares only with borrowed answers
        // ("freud" stays Sigmund Freud when the scientists borrowed in add Anna Freud).
        // Answers rank in classes: the topic's own (0), borrowed from other
        // topics (1), big-dataset tail (2). A lower class keeps a shared word.
        const v = words.get(w);
        if (v === undefined) words.set(w, idx);
        else if (v >= 0 && v !== idx) {
          const cv = cls(v), ci = cls(idx);
          // A far more common answer keeps its word over a deep cut that shares it
          // ("granger" stays Hermione Granger when Mr. Granger is near the end of the list).
          if (cv === ci) { if (idx < 2 * v + 20) words.set(w, -1); }
          else if (ci < cv) words.set(w, idx);
        }
      }
    }
  }
  // Answers with their topic's head noun dropped: "tomato" for Tomato soup,
  // "red velvet" for Red velvet cake, "glow" for Glow plug only if "plug" is a
  // head word for the topic (named in the prompt, or ending lots of answers).
  const stripped = new Map();
  const heads = headWords(question);
  if (heads.size) {
    for (const [k, idx] of question.keys) {
      const parts = k.split(" ");
      let n = parts.length;
      while (n > 1 && heads.has(parts[n - 1])) n--;
      // Two answers can share a stem (Lentil soup, Lentil stew): either way it's
      // the same dish, so the earlier, more common one wins.
      const k2 = parts.slice(0, n).join(" ");
      if (n < parts.length && !stripped.has(k2)) stripped.set(k2, idx);
      // And in front: "Iwo Jima" for Battle of Iwo Jima, "Thames" for River Thames.
      let a = 0;
      while (a < n - 1 && heads.has(parts[a])) a++;
      if (a > 0 && a < n - 1 && parts[a] === "of") a++;
      const k3 = parts.slice(a, n).join(" ");
      if (a > 0 && k3 && !stripped.has(k3) && !question.keys.has(k3)) stripped.set(k3, idx);
    }
  }
  for (let i = 0; i < Math.min(question.answers.length, FUZZY_CAP); i++) {
    const a = question.answers[i];
    for (const name of a.names || [a.display]) {
      // Stems come from the name as written ("cookies" -> "cooki"), since
      // normalize() turns some plurals into odd keys ("cooky").
      const st = stem(squash(loose(name)));
      if (st.length >= 4) {
        if (!stemLen.has(st.length)) stemLen.set(st.length, []);
        stemLen.get(st.length).push([st, i]);
      }
      // "mms" for M&M's, "ae" for A&E, "bandq" for B&Q: the & typed as nothing.
      if (!name.includes("&")) continue;
      const k = squash(loose(name.replace(/&/g, "")));
      if (k.length >= 2 && !squashed.has(k)) squashed.set(k, i);
    }
  }
  question.mx = { squashed, byLen, stemLen, sounds, words, sorted, stripped, heads };
  return question.mx;
}

// How many typos a guess of this length may contain.
function typoBudget(len) {
  if (len < 4) return 0;
  if (len <= 8) return 1;
  if (len <= 12) return 2;
  return 3;
}

function generousBudget(len) {
  if (len < 4) return 0;
  if (len <= 8) return 1;
  if (len <= 12) return 2;
  return 3;
}

// Things people type when they're stuck: never "corrected" into an answer.
const CHAT = new Set(("lol lmao idk idc dunno nothing something anything everything yes yeah yep no nope nah ok okay hello hi hey " +
  "asdf qwerty blah test testing pass skip none null help what why who how um umm uh hmm huh wtf omg bruh").split(" "));

// Plurals the normalizer can't guess ("feet", "mice", "wolves").
const IRREGULAR = {
  feet: "foot", teeth: "tooth", mice: "mouse", geese: "goose", men: "man", women: "woman",
  children: "child", people: "person", lice: "louse", oxen: "ox", cacti: "cactus",
  fungi: "fungus", octopi: "octopus", octopuses: "octopus", knives: "knife", leaves: "leaf",
  wolves: "wolf", loaves: "loaf", calves: "calf", halves: "half", shelves: "shelf", elves: "elf",
  dwarves: "dwarf", scarves: "scarf", hooves: "hoof", thieves: "thief", wives: "wife",
  lives: "life", dice: "die", fishes: "fish", sheep: "sheep", moose: "moose", deer: "deer",
  geniuses: "genius", platypi: "platypus", hippopotami: "hippopotamus", alumni: "alumnus",
  larvae: "larva", antennae: "antenna", vertebrae: "vertebra", criteria: "criterion",
  phenomena: "phenomenon", indices: "index", appendices: "appendix", matrices: "matrix",
  mangoes: "mango", heroes: "hero", potatoes: "potato", tomatoes: "tomato", tornadoes: "tornado",
  volcanoes: "volcano", mosquitoes: "mosquito", buffaloes: "buffalo", dominoes: "domino",
  echoes: "echo", torpedoes: "torpedo", cherries: "cherry", berries: "berry", ponies: "pony",
  puppies: "puppy", bunnies: "bunny", flies: "fly", butterflies: "butterfly", ladies: "lady",
  babies: "baby", candies: "candy", cookies: "cookie", brownies: "brownie", movies: "movie",
};
const ORDINALS = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth",
  "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth"];
const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

// Last-chance rewrites of a guess that matched nothing: irregular plurals, a
// singular for a plural answer ("key" for Keys), "4th" for "fourth", two
// answers in one ("eggs and bacon"), and a franchise or series name in front
// ("zelda breath of the wild", "star wars a new hope").
function retries(question, guess, key, parts, opts) {
  const tries = [];
  const add = (t) => { t = String(t || "").trim(); if (t && t !== key && t.length >= 1 && !tries.includes(t)) tries.push(t); };
  add(parts.map((w) => IRREGULAR[w] || w).join(" "));
  const lw = loose(guess);
  if (lw.length >= 4) { add(lw.replace(/es$/, "")); add(lw.replace(/s$/, "")); }
  if (key.length >= 3) add(key + "s");
  if (/(s|x|z|ch|sh|o)$/.test(key)) add(key + "es");
  add(parts.map((w) => { const m = /^(\d{1,2})(st|nd|rd|th)$/.exec(w); if (m && +m[1] <= 20) return ORDINALS[+m[1]]; const o = ORDINALS.indexOf(w); return o > 0 ? `${o}th`.replace(/^1th$/, "1st").replace(/^2th$/, "2nd").replace(/^3th$/, "3rd") : w; }).join(" "));
  add(parts.map((w) => { if (/^\d{1,2}$/.test(w) && +w <= 20) return NUMBERS[+w]; const n = NUMBERS.indexOf(w); return n >= 0 ? String(n) : w; }).join(" "));
  // A slip in the "the" itself: "te beatles", "teh grudge", "thhe hobbit".
  if (/^\s*(?:th|te|teh|hte|thhe|thee|tthe|tje|thw)\s+\S/i.test(String(guess))) add(String(guess).trim().replace(/^\S+/, "the"));
  for (const t of tries) {
    const m = matchAnswer(question, t, { ...opts, retry: true, strict: true });
    if (m) return m;
  }
  // Two answers in one: take the first that counts.
  const pieces = String(guess).split(/\s*(?:,|\/|&|\+|;)\s*|\s+(?:and|with|n|or|plus|then)\s+/i).map((x) => x.trim()).filter((x) => x.length >= 2);
  if (pieces.length > 1 && pieces.length <= 4) {
    for (const p of pieces) {
      const m = matchAnswer(question, p, { ...opts, retry: true });
      if (m) return m;
    }
  }
  // Daily questions: a describing word in front of a listed answer still names
  // it ("siberian tiger", "white tiger", "dire wolf" -> Tiger, Wolf), and so
  // does a young-animal word behind it ("manatee calf", "tiger cub").
  if (question.generous && parts.length >= 2 && parts.length <= 3) {
    const tail = parts[parts.length - 1];
    const YOUNG = new Set(["baby", "cub", "calf", "pup", "puppy", "kitten", "juvenile", "male", "female", "young", "chick", "foal", "joey", "kid", "larva"]);
    if (YOUNG.has(tail)) {
      const m = matchAnswer(question, parts.slice(0, -1).join(" "), { ...opts, retry: true, strict: true });
      if (m) return m;
    }
    if (tail.length >= 3) {
      const m = matchAnswer(question, parts.slice(1).join(" "), { ...opts, retry: true, strict: true }) ||
        (parts.length === 3 ? matchAnswer(question, tail, { ...opts, retry: true, strict: true }) : null);
      if (m) return { ...m, how: "word" };
    }
  }
  // A series name in front, or a subtitle behind: only clean matches count here.
  if (parts.length >= 3 || (question.generous && parts.length === 2)) {
    for (let k = 1; k <= parts.length - 2; k++) {
      const m = matchAnswer(question, parts.slice(k).join(" "), { ...opts, retry: true, strict: true });
      if (m) return m;
    }
    for (let k = parts.length - 1; k >= (question.generous ? 1 : 2); k--) {
      const sub = parts.slice(0, k).join(" ");
      if (sub.length < (k === 1 ? 5 : 6)) continue;
      const m = matchAnswer(question, sub, { ...opts, retry: true, strict: true });
      if (m) return m;
    }
  }
  return null;
}

function fuzzy(mx, sq, max, sameFirst, table = mx.byLen, only = null) {
  let best = null, bestDist = max + 1, tie = false, second = Infinity;
  for (let L = sq.length - max; L <= sq.length + max; L++) {
    for (const [k, idx] of table.get(L) || []) {
      // Same first letter, or the first two swapped ("wtits" for Twits).
      if (sameFirst && k[0] !== sq[0] && !(k[0] === sq[1] && k[1] === sq[0])) continue;
      if (only && !only(idx)) continue;
      const d = levenshtein(sq, k, Math.min(max, bestDist));
      if (d < bestDist) { bestDist = d; best = idx; tie = false; second = Infinity; }
      else if (d === bestDist && idx !== best) {
        // Two answers equally close: a famous one still wins over an obscure one
        // ("Tokio" means Tokyo, not some village called Toki).
        if (idx < best) { second = best; best = idx; } else second = Math.min(second, idx);
        tie = true;
      }
    }
  }
  if (tie && best !== null && best < 200 && (best + 1) * 20 <= second) tie = false;
  return best !== null && !tie && bestDist <= max ? best : null;
}

// For an everyday word, "Lincoln" can stand for "Abraham Lincoln" and "Pacific"
// for "Pacific Ocean", but "house" must not stand for "House trailer": the word
// has to be the last one, or be followed only by generic place words.
const GENERIC = new Set("ocean sea river lake mountain mountains mount island islands bay gulf desert canyon falls city park national state the of and".split(" "));
function headWord(display, sq) {
  const words = normalize(display).split(" ").map(squash);
  const i = words.indexOf(sq);
  return i >= 0 && words.slice(i + 1).every((x) => GENERIC.has(x));
}

// Finds which accepted answer a guess means. Returns { idx, how } or null.
// "how" is exact, spacing, order, typo, sound or word, so the UI can say when it
// corrected something. Every forgiving step needs one clear winner: if a guess is
// equally close to two answers, nothing is accepted.
// Words in any order. normalize() only singularizes the last word, so each
// word is singularized here too ("serena and venus" = "Venus and Serena").
function orderKey(parts) {
  return parts.map((w) => w.replace(/(\w{3,}?)(ies)$/, "$1y").replace(/(\w{3,}?(?:ch|sh|x|ss|z))es$/, "$1").replace(/(\w{3,}[^s])s$/, "$1")).sort().join(" ");
}

function matchAnswer(question, guess, opts = {}) {
  if (question.parent) {
    const m = matchAnswer(question.parent, guess);
    if (!m) return null;
    if (m.ans && m.ans.cold) {
      // A rare answer from disk: check it belongs to this subset and find its place.
      const sub = question.kind === "letter" ? question.id.slice(-1) : question.id.split("~")[1];
      const base = question.parent.id;
      if (question.kind === "letter") {
        if (m.ans.first !== sub) return null;
        return { idx: question.answers.length + cold.rankFirst(base, sub, m.idx), how: m.how, ans: m.ans };
      }
      if (!m.ans.tags.includes(sub)) return null;
      return { idx: question.answers.length + cold.rankTag(base, sub, m.idx), how: m.how, ans: m.ans };
    }
    const i = question.pos.get(question.parent.answers[m.idx]);
    if (i === undefined) return null;
    // Reached through an alias that starts with the letter: the guess must too.
    if (question.answers[i].aliasOf && firstLetterOf(guess) !== question.id.slice(-1)) return null;
    return { idx: i, how: m.how };
  }
  const key = normalize(guess);
  if (!key) return null;
  // On a Daily question any dictionary word counts as a real word the player meant.
  const isReal = (w) => COMMON.has(w) || CHAT.has(w) || (!!question.generous && wordrules.isWord(w));
  // "lol", "idk", "nothing": only an answer with exactly that name counts.
  if (CHAT.has(squash(key))) return question.keys.has(key) ? { idx: question.keys.get(key), how: "exact" } : null;
  // Extra names hand-added for the Daily Dig ("newfie" for Newfoundland).
  if (question.aliasMap && !opts.alias) {
    const to = question.aliasMap.get(key) || question.aliasMap.get(loose(guess));
    if (to) {
      const m = matchAnswer(question, to, { ...opts, alias: true });
      if (m) return { ...m, how: "alias" };
    }
  }
  const hand = question.hand || question.own || question.answers.length;
  const sq = squash(key);
  // One word that exactly names an obscure dataset answer ("The Lion", a band
  // called "Houston") still means the well-known hand-listed answer it's the
  // key word of (The Lion King, Whitney Houston), as players intend.
  const prefer = (idx, how, alt) => {
    if (idx >= hand && !key.includes(" ")) {
      for (const k of new Set([sq, squash(loose(guess)), alt ? squash(alt) : sq])) {
        if (k.length < 4 || STOP.has(k)) continue;
        const w = matchIndex(question).words.get(k);
        // For an obscure on-disk answer even an everyday word ("stephen") means the famous one.
        if (w !== undefined && w >= 0 && w < hand && (idx >= question.answers.length || !isReal(k) || headWord(question.answers[w].display, k))) return { idx: w, how: "word" };
      }
    }
    return { idx, how };
  };
  if (question.keys.has(key)) return prefer(question.keys.get(key), "exact");
  // Rare answers on disk: each lookup is one indexed read.
  const fromCold = (k, kind, how) => {
    const i = cold.find(question.id, k, kind);
    if (i === undefined) return null;
    const r = prefer(i, how);
    if (r.idx === i) r.ans = cold.row(question.id, i);
    return r;
  };
  let c = fromCold(key, 0, "exact");
  if (c) return c;
  const mx = matchIndex(question);
  if (mx.squashed.has(sq)) return prefer(mx.squashed.get(sq), "spacing");
  if (sq !== key && (c = fromCold(sq, 1, "spacing"))) return c;
  // Short plurals the normalizer leaves alone ("dogs", "BETs") and a "the"
  // typed without its space ("TheLouvre").
  const raw0 = squash(loose(guess));
  for (const alt of [key.replace(/s$/, ""), key.replace(/es$/, ""), sq.startsWith("the") ? sq.slice(3) : "",
    raw0 !== sq ? raw0 : "", raw0.startsWith("the") ? raw0.slice(3) : ""]) {
    if (!alt || alt === key || alt.length < 2) continue;
    if (question.keys.has(alt)) return prefer(question.keys.get(alt), "plural", alt);
    if (mx.squashed.has(squash(alt))) return prefer(mx.squashed.get(squash(alt)), "plural", alt);
    if ((c = fromCold(alt, 0, "plural")) || (c = fromCold(squash(alt), 1, "plural"))) return c;
  }
  const parts = key.split(" ");
  if (parts.length > 1) {
    const o = mx.sorted.get(orderKey(parts));
    if (o !== undefined && o >= 0) return { idx: o, how: "order" };
    if ((c = fromCold(orderKey(parts), 2, "order"))) return c;
  }
  {
    // On a Daily question, a plain word only stands for "word + noun" when the
    // prompt names that noun ("blue" for Blue cheese, not "red" for Red bat).
    const promptOk = (disp) => {
      if (!question.generous || parts.length > 1 || !isReal(sq)) return true;
      const pw = new Set(normalize(question.prompt || "").split(" "));
      return normalize(disp).split(" ").some((w) => w !== sq && pw.has(w));
    };
    const h = mx.stripped.get(key);
    if (h !== undefined && h >= 0 && promptOk(question.answers[h].display)) return { idx: h, how: "word" };
    if ((c = fromCold(key, 3, "word")) && promptOk((c.ans || question.answers[c.idx] || {}).display || "")) return c;
  }
  // An exact word that only one answer has ("Goodall", "Raman") beats a fuzzy
  // match on some other answer.
  if (parts.length === 1 && sq.length >= 4 && !STOP.has(sq)) {
    const w = mx.words.get(sq);
    // "assassins" is the word of Assassin's Creed before "assassin" is that of Velvet Assassin.
    const raw1 = squash(loose(guess));
    const w2 = raw1 !== sq && raw1.length >= 4 && !STOP.has(raw1) ? mx.words.get(raw1) : undefined;
    if (w2 !== undefined && w2 >= 0 && (w === undefined || w < 0 || w2 < w) && (!isReal(raw1) || headWord(question.answers[w2].display, raw1))) return { idx: w2, how: "word" };
    if (w !== undefined && w >= 0 && (!isReal(sq) || headWord(question.answers[w].display, sq))) return { idx: w, how: "word" };
    // A last name only one rare answer has ("Wellinger" for Andreas Wellinger).
    if (w === undefined && !isReal(sq)) {
      const i = cold.find(question.id, sq, 4);
      if (i !== undefined) return { idx: i, how: "word", ans: cold.row(question.id, i) };
    }
  }
  // The word as typed, before the plural is dropped: "kors" (Michael Kors),
  // "eyes" (Googly Eyes) aren't plurals of anything in the list.
  const rawSq = parts.length === 1 ? squash(loose(guess)) : sq;
  if (rawSq !== sq && rawSq.length >= 4 && !STOP.has(rawSq)) {
    const w = mx.words.get(rawSq);
    if (w !== undefined && w >= 0 && (!isReal(rawSq) || headWord(question.answers[w].display, rawSq))) return { idx: w, how: "word" };
  }
  // Typos: short guesses get one, longer ones a little more, and very short
  // guesses must at least start with the right letter.
  // "feta cheese", "hudson river": the topic's own noun added to a clean
  // answer beats a typo guess at some other answer ("brie cheese" isn't Blue cheese).
  if (parts.length > 1 && !opts.head) {
    let a = 0, b = parts.length;
    while (b > a + 1 && mx.heads.has(parts[b - 1])) b--;
    while (a < b - 1 && mx.heads.has(parts[a])) a++;
    if (a > 0 || b < parts.length) {
      const h2 = matchAnswer(question, parts.slice(a, b).join(" "), { ...opts, head: true, strict: true });
      if (h2) return h2;
    }
  }
  if (opts.strict) return null;
  const realWord = parts.length === 1 && isReal(sq);
  // Curated Daily Dig questions forgive a little more: one extra typo on
  // longer guesses, and a single slip even in a real word ("columbia").
  const max = CHAT.has(sq) ? 0 : question.generous
    ? (realWord ? (sq.length >= 7 ? 1 : 0) : generousBudget(sq.length))
    : realWord ? 0 : typoBudget(sq.length);
  if (max > 0) {
    const sameFirst = sq.length <= 5 || !!question.generous;
    let f = fuzzy(mx, sq, max, sameFirst);
    if (f === null) {
      // Again with plural endings dropped on both sides, from the guess as typed.
      const st = stem(squash(loose(guess)));
      // Only one slip here: the dropped ending already makes the words closer.
      if (st.length >= 5) f = fuzzy(mx, st, 1, sameFirst, mx.stemLen);
    }
    // "the eorm", "the ure": a "The ..." title with a slip in its first letter.
    // Typing the "the" is a strong hint, so only "The ..." answers are tried.
    if (f === null && sameFirst && sq.length >= 4 && /^\s*the\s/i.test(String(guess))) {
      f = fuzzy(mx, sq, 1, false, mx.byLen, (i) => /^the\s/i.test(question.answers[i].display));
    }
    if (f !== null) return { idx: f, how: "typo" };
  }
  // Sound-alike spelling ("fillidelfia", "shwarzeneger").
  if (sq.length >= 5 && !realWord && !CHAT.has(sq)) {
    const p = mx.sounds.get(phonetic(sq));
    if (p !== undefined && p >= 0) {
      // On a Daily question the sound-alike has to start the same and be about as long ("hello" isn't Whale).
      const t = question.generous ? squash(normalize(question.answers[p].display)) : null;
      if (!t || (t[0] === sq[0] && Math.abs(t.length - sq.length) <= 2)) return { idx: p, how: "sound" };
    }
  }
  // A single distinctive word of a longer answer: "Lincoln" for Abraham
  // Lincoln, "Pacific" for Pacific Ocean. Only when no other answer shares it.
  if (parts.length === 1 && sq.length >= 4 && !STOP.has(sq)) {
    const w = mx.words.get(sq);
    if (w !== undefined && w >= 0 && (!realWord || headWord(question.answers[w].display, sq))) return { idx: w, how: "word" };
    if (sq.length >= 6 && !realWord) {
      let hit = null, n = 0;
      for (const [word, idx] of mx.words) {
        if (idx < 0 || idx >= FUZZY_CAP || Math.abs(word.length - sq.length) > 1 || word[0] !== sq[0]) continue;
        if (levenshtein(sq, word, 1) <= 1) { if (hit !== idx) { hit = idx; n++; } }
      }
      if (n === 1) return { idx: hit, how: "word" };
    }
  }
  // "abe lincon": the last word names the answer and the other words fit it.
  if (parts.length > 1 && parts[parts.length - 1].length >= 5) {
    const last = matchAnswer(question, parts[parts.length - 1]);
    if (last) {
      const words = normalize((last.ans || question.answers[last.idx]).display).split(" ");
      const fits = parts.slice(0, -1).every((p) => words.some((w) => w[0] === p[0]));
      if (fits && words.length > 1) return { idx: last.idx, how: "word", ans: last.ans };
    }
  }
  // "walk the dog" for Walking the dog (and back): try the first word as an -ing
  // form ("sweep" for Sweeping, "painting" for Paint).
  if (!opts.verb && (parts.length > 1 || parts[0].length >= 4)) {
    const v = parts[0];
    const forms = [];
    if (/ing$/.test(v) && v.length > 5) {
      const stem = v.slice(0, -3);
      forms.push(stem, stem + "e");
      if (/(.)\1$/.test(stem)) forms.push(stem.slice(0, -1));
    } else if (v.length >= 3) {
      if (/[^e]e$/.test(v)) forms.push(v.slice(0, -1) + "ing");
      else if (/^[^aeiou]*[aeiou][bdgmnprt]$/.test(v)) forms.push(v + v.slice(-1) + "ing", v + "ing");
      else forms.push(v + "ing");
    }
    for (const f of forms) {
      const m = matchAnswer(question, [f, ...parts.slice(1)].join(" "), { verb: true, strict: !!question.generous });
      if (m) return m;
    }
  }
  // The topic's own noun added to the guess: "Hudson River", "River Thames",
  // "Mount Everest" when the list says Hudson, Thames, Everest.
  if (parts.length > 1 && !opts.head) {
    let a = 0, b = parts.length;
    while (b > a + 1 && mx.heads.has(parts[b - 1])) b--;
    while (a < b - 1 && mx.heads.has(parts[a])) a++;
    if (a > 0 || b < parts.length) {
      const m = matchAnswer(question, parts.slice(a, b).join(" "), { ...opts, head: true });
      if (m) return m;
    }
  }
  // "my keys", "your mind": a possessive in front.
  if (parts.length > 1 && /^(my|your|his|her|their|our|some|every)$/.test(parts[0])) {
    const m = matchAnswer(question, parts.slice(1).join(" "), opts);
    if (m) return m;
  }
  // A year tacked on to tell remakes apart ("Aladdin 2019", "Dune (2021)").
  // Also a version tag on a song or film: "(Taylor's Version)", "remix", "live".
  const bare = String(guess)
    .replace(/\s*[([]?(19|20)\d\d[)\]]?\s*$/, "")
    .replace(/\s*[([][^)\]]*[)\]]\s*$/, "")
    .replace(/\s*[-–]?\s*\b(taylor'?s version|\d+ minute version|extended version|deluxe( edition)?|remix|remastered|acoustic|live|demo|radio edit)\s*$/i, "")
    .trim();
  if (bare && bare !== String(guess).trim() && /[a-z]{2}/i.test(bare)) {
    const m = matchAnswer(question, bare, opts);
    if (m) return m;
  }
  // Spelled-out or shortened titles and numbers: "Final Fantasy 7" for VII,
  // "Rocky II" for Rocky 2, "Mr Rogers" for Mister Rogers, "St Louis" for Saint.
  if (!opts.swap) {
    const SWAP = { mr: "mister", mister: "mr", dr: "doctor", doctor: "dr", st: "saint", saint: "st", mt: "mount", mount: "mt", ft: "fort", fort: "ft", jr: "junior", junior: "jr", vs: "versus", versus: "vs" };
    const ROMAN = ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx"];
    const swapped = parts.map((w, i) => {
      if (SWAP[w]) return SWAP[w];
      if (i > 0 && /^\d{1,2}$/.test(w) && +w >= 1 && +w <= 20) return ROMAN[+w];
      const r = i > 0 ? ROMAN.indexOf(w) : -1;
      return r > 0 ? String(r) : w;
    });
    if (parts.length > 1 && swapped.join(" ") !== key) {
      const m = matchAnswer(question, swapped.join(" "), { ...opts, swap: true });
      if (m) return m;
    }
  }
  if (!opts.retry && !opts.swap && !opts.verb && !opts.head) return retries(question, guess, key, parts, opts);
  return null;
}

function findAnswer(question, guess) {
  const m = matchAnswer(question, guess);
  return m ? m.idx : null;
}

function firstLetterOf(s) {
  const n = String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^(the|a|an)\s+/i, "").replace(/^[^A-Za-z0-9]+/, "");
  return (n[0] || "").toUpperCase();
}

// Returns either { ok: false, reason } or { ok: true, ...scored }.
// record=false is used for previews; normally every accepted guess is counted.
const PLACE_WORDS = new Set(
  (() => { try { return fs.readFileSync(path.join(__dirname, "place-words.txt"), "utf8").split("\n").filter(Boolean); } catch (_) { return []; } })()
);
function isPlainPlace(raw) {
  const toks = String(raw).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) || [];
  return toks.length > 0 && toks.every((t) => PLACE_WORDS.has(t) || PLACE_WORDS.has(t.replace(/s$/, "")) || PLACE_WORDS.has(t.replace(/es$/, "")) || /^\d+$/.test(t) || t.length < 2);
}

function judge(question, guess, playerToken, { record = true, learn = true } = {}) {
  const raw = String(guess || "").trim().slice(0, 80);
  if (!raw) return { ok: false, reason: "empty" };
  // Guesses a curated question rules out on purpose ("Houston" for a city
  // outside the US): say why instead of a plain miss, and don't offer a flag.
  if (question.deny) {
    const k = normalize(raw).replace(/^the /, "");
    if (question.deny.has(k) || question.deny.has(k.replace(/ (city|usa|us)$/, ""))) return { ok: false, reason: "deny", note: question.denyNote };
  }

  // A curated question can have hand-added answers (question.extra, checked
  // first since they were written to fix this list) and can take answers from
  // close topics ("Name a drink" takes any cocktail, beer or soda). Clean
  // matches anywhere beat typo guesses: "mai tai" is the cocktail, not Malta.
  // Related answers count, but never as Legendary, and they're kept apart in
  // the crowd counts.
  // "Name a real pizza place": a guess made only of plain words ("pizza
  // place", "pub", "coffee shop") names no place, even if some shop is
  // literally called that or a typo rule would stretch it to one.
  if (/^pl_/.test((question.parent || question).id) && isPlainPlace(raw)) return { ok: false, reason: "not_on_list" };

  let m = null, rel = null;
  if (question.extra || question.related) {
    outer: for (const strict of [true, false]) {
      // Related topics only count on a clean match: their typo rules aren't tuned for this question.
      const lists = (strict ? [question.extra, question, ...(question.related || [])] : [question, question.extra]).filter(Boolean);
      for (const rq of lists) {
        const r = matchAnswer(rq, raw, strict ? { strict: true } : {});
        if (!r) continue;
        if (rq === question) m = r;
        else rel = { rq, r, extra: rq === question.extra };
        break outer;
      }
    }
  } else m = matchAnswer(question, raw);
  let idx = m ? m.idx : null;
  const corrected = !!m && m.how !== "exact" && m.how !== "spacing";
  let display;
  let tier;

  if (rel) {
    const a = rel.r.ans || rel.rq.answers[rel.r.idx];
    const band = rel.extra
      ? { tier: a.tags.includes("common") ? 2 : a.tags.includes("rare") ? 4 : 3, f: 0.5 }
      : curatedBand(rel.r.idx, rel.rq.total || rel.rq.answers.length);
    const tier = Math.max(2, Math.min(4, band.tier));
    const answerKey = `R:${normalize(a.display)}`;
    const { count, total } = db.getAnswerStats(question.id, answerKey);
    if (record) db.recordAnswer(question.id, answerKey, a.display);
    const typedFix = rel.r.how !== "exact" && rel.r.how !== "spacing";
    return {
      ok: true, display: a.display, answerKey, tier, tierInfo: TIERS[tier], points: pointsFor(tier, band.f),
      share: total > 0 ? count / total : null, learned: false, corrected: typedFix, typed: typedFix ? raw : undefined, related: rel.rq.id,
    };
  }
  if (idx === null) {
    // Answers the list doesn't know yet can be learned from players.
    const key = normalize(raw);
    const learned = db.getLearned(learnLog.learnKeyOf(question), key);
    const letter = question.kind === "letter" ? question.id.slice(-1) : null;
    if (learned && learned.accepted && (!letter || firstLetterOf(learned.display) === letter)) {
      display = learned.display;
      tier = fameTier(learned.fame); // not on the curated list: rare, but never automatically Legendary
    } else {
      if (learn && playerToken) {
        learnLog.recordMiss(question, raw, playerToken);
        const n = db.notePending(learnLog.learnKeyOf(question), key, raw, playerToken);
        if (n >= LEARN_THRESHOLD && !isBad(raw)) db.acceptLearned(learnLog.learnKeyOf(question), key);
      }
      return { ok: false, reason: "not_on_list" };
    }
    idx = -1;
  } else {
    display = (m.ans || question.answers[idx]).display;
  }

  const answerKey = idx >= 0 ? `#${idx}:${normalize(display)}` : `L:${normalize(raw)}`;
  const { count, total } = db.getAnswerStats(question.id, answerKey);

  let f = 0.5;
  if (idx >= 0) {
    const band = curatedBand(idx, question.total || question.answers.length);
    tier = band.tier;
    f = band.f;
    const a = m.ans || question.answers[idx];
    if (a.tags && a.tags.includes("trap")) tier = 1;
  }
  if (tier !== 1 && total >= 30) {
    const share = count / total;
    if (tier >= 3 && share >= 0.05) {
      tier = 1; // looks rare, but lots of players reach for it
    } else {
      const w = Math.min(1, total / 300);
      const blended = Math.round(tier * (1 - w) + crowdTier(share) * w);
      if (blended !== tier) { tier = blended === 1 ? (tier === 0 ? 0 : 2) : Math.min(tier === 5 ? 5 : 4, blended); f = 0.5; }
    }
  }

  if (record) db.recordAnswer(question.id, answerKey, display);
  const share = total > 0 ? count / total : null;

  return {
    ok: true,
    display,
    answerKey,
    tier,
    tierInfo: TIERS[tier],
    points: pointsFor(tier, f),
    share,
    learned: idx < 0,
    corrected,
    typed: corrected ? raw : undefined,
  };
}

// The most common answers for the reveal: crowd data when there is enough,
// otherwise the top of the curated list.
function topAnswers(question, limit = 5) {
  const crowd = db.getTopAnswers(question.id, limit);
  const total = db.getTotal(question.id);
  if (total >= 15 && crowd.length >= 3) {
    return crowd.map((r) => ({ display: r.display, share: r.count / total }));
  }
  return question.answers.slice(0, limit).map((a) => ({ display: a.display, share: null }));
}

// A few rare answers to show what was possible.
// Drawn from the hand-picked list, not the big dataset tail, so they're names
// players recognise ("Chabli", not a wine region nobody has heard of).
function deepCuts(question, limit = 3, exclude = []) {
  const base = question.parent || question;
  const hand = base.hand || base.answers.length;
  let list = question.answers;
  if (hand < base.answers.length) {
    const picked = new Set(base.answers.slice(0, hand));
    const mine = list.filter((a) => picked.has(a.aliasOf || a));
    if (mine.length >= 6) list = mine;
  }
  const n = list.length;
  const start = Math.floor(n * 0.7);
  const pool = list.slice(start).filter((a) => !exclude.includes(a.display));
  const out = [];
  for (let i = 0; i < pool.length && out.length < limit; i += Math.max(1, Math.floor(pool.length / limit))) {
    out.push(pool[i].display);
  }
  return out;
}

module.exports = { TIERS, pointsFor, judge, topAnswers, deepCuts, findAnswer, matchAnswer, curatedTier, matchIndex, headWords, orderKey };

},
"topics/index.js": (module, require, __dirname, process) => {
// Loads every topic file in this folder and expands it into playable questions.
//
// A topic file exports an array of topic definitions:
//   {
//     id: "countries",            // unique, stable (used in links and the DB)
//     cat: "Geography",           // one of the categories in CATEGORIES
//     q: "Name a country",        // the base prompt
//     noun: "country",            // used for letter variants: "Name a country starting with B"
//     level: 1,                   // 1 (easy, everyone knows lots) .. 5 (deep knowledge)
//     letters: true,              // also generate "starting with X" variants
//     tags: { af: "Name a country in Africa" }, // optional subset questions
//     a: `                        // one answer per line, MOST COMMON FIRST, rarest last
//       United States; USA; US; America @na
//       Canada @na
//     `,
//   }
// Each answer line: "Display Name; alias; alias @tag @tag". Aliases are alternate
// names or spellings that also count. The line order is the curated rarity rank.

const fs = require("fs");
const path = require("path");
const { normalize } = require("../normalize");
const ages = require("../allages");

const CATEGORIES = [
  "Geography",
  "Animals & Nature",
  "Food & Drink",
  "Science",
  "Sports",
  "Movies & TV",
  "Music",
  "Games",
  "History & People",
  "Literature & Myth",
  "Brands & Tech",
  "Everyday Life",
  "Language & Words",
  "Art & Culture",
];

const NO_TAGS = Object.freeze([]); // shared by the many answers with no tags

// One accepted answer. Most answers have a single name, so the extra names
// live in `alts` only when there are some: with ~600k answers that saves a
// lot of memory on a small server. `names` is built when asked for.
class Answer {
  constructor(display, alts, tags) {
    this.display = display;
    this.alts = alts;
    this.tags = tags;
  }
  get names() { return this.alts ? [this.display, ...this.alts] : [this.display]; }
}

// Copies a string so it no longer points into the big source text it was cut
// from (V8 keeps the whole parent string alive for every slice of it).
const fresh = (s) => (s.length > 12 ? JSON.parse(JSON.stringify(s)) : s);
const tagPool = new Map(); // identical tag lists share one frozen array
function poolTags(tags) {
  if (!tags.length) return NO_TAGS;
  const k = tags.join(" ");
  let v = tagPool.get(k);
  if (!v) tagPool.set(k, (v = Object.freeze(tags.map(fresh))));
  return v;
}

function parseAnswers(block) {
  const raw = [];
  const seen = new Map(); // normalized display -> entry (later duplicates merge in)
  for (const rawLine of block.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const tagMatches = line.indexOf("@") >= 0 ? line.match(/@[a-z0-9_]+/gi) || [] : [];
    const tags = tagMatches.map((t) => t.slice(1).toLowerCase());
    const names = (tagMatches.length ? line.replace(/@[a-z0-9_]+/gi, "") : line)
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);
    if (ages.ON) { // a bad other name goes; a bad own name takes the whole answer with it
      if (!names.length || ages.badAnswer(names[0])) continue;
      for (let i = names.length - 1; i; i--) if (ages.badAnswer(names[i])) names.splice(i, 1);
    }
    if (!names.length) continue;
    const key = normalize(names[0]);
    const prev = seen.get(key);
    if (prev) {
      for (const n of names) if (!prev.names.includes(n)) prev.names.push(n);
      for (const t of tags) if (!prev.tags.includes(t)) prev.tags.push(t);
      continue;
    }
    const entry = { names, tags };
    seen.set(key, entry);
    raw.push(entry);
  }
  return raw.map(({ names, tags }) => new Answer(fresh(names[0]), names.length > 1 ? names.slice(1).map(fresh) : undefined, poolTags(tags)));
}

// "Nurse shark << Hammerhead" in an extend list goes right after Hammerhead, so a
// common answer added late isn't ranked among the rare ones at the end.
function placeNear(block) {
  if (!block.includes(" << ")) return block;
  const key = (l) => normalize(l.replace(/@[a-z0-9_]+/gi, "").split(";")[0].trim());
  const next = new Map(), plain = []; // anchor -> the lines that follow it
  for (const l of block.split("\n")) {
    const [line, near] = l.split(" << ");
    if (!near) { plain.push(l); continue; }
    const k = key(near);
    if (!next.has(k)) next.set(k, []);
    next.get(k).push(line);
  }
  const out = [];
  const put = (l) => { out.push(l); const k = key(l), after = next.get(k); if (after) { next.delete(k); after.forEach(put); } };
  plain.forEach(put);
  for (const left of next.values()) out.push(...left); // its anchor is gone: keep it anyway
  return out.join("\n");
}

function buildIndex(answers) {
  // normalized key -> answer index (first answer wins on collisions)
  const keys = new Map();
  answers.forEach((ans, idx) => {
    for (const name of ans.names) {
      const k = normalize(name);
      if (k && !keys.has(k)) keys.set(k, idx);
    }
  });
  return keys;
}

// Lookup tables are built the first time a question is played, not at
// startup, so a big bank fits in a small server's memory. Only the tables of
// recently played questions are kept: the rest are dropped and rebuilt if the
// question comes up again (the biggest topics' tables take tens of MB).
const TABLE_BUDGET = 300000; // answers' worth of lookup tables kept at once
const recentTables = new Map(); // question -> its answer count
let tableLoad = 0;
function touchTables(q) {
  if (recentTables.has(q)) { recentTables.delete(q); recentTables.set(q, q.answers.length); return; }
  recentTables.set(q, q.answers.length);
  tableLoad += q.answers.length;
  while (tableLoad > TABLE_BUDGET && recentTables.size > 1) {
    const [old, n] = recentTables.entries().next().value;
    recentTables.delete(old);
    tableLoad -= n;
    old._t = undefined;
    old.mx = undefined;
  }
}
function lazy(obj, name, make) {
  Object.defineProperty(obj, "_t", { value: undefined, writable: true, enumerable: false });
  Object.defineProperty(obj, name, {
    get() { if (!this._t) this._t = make(); touchTables(this); return this._t; },
    enumerable: true,
  });
  return obj;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MIN_ANSWERS = 6;

function firstLetter(display) {
  const n = display
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^(the|a|an)\s+/i, "")
    .replace(/^[^A-Za-z0-9]+/, "");
  return (n[0] || "").toUpperCase();
}

function article(noun) {
  if (/^(us\b|u\.s|uni|use|eu|one|ukr)/i.test(noun)) return "a";
  return /^[aeiou]/i.test(noun) ? "an" : "a";
}

// Big generated packs (server/packs/*.json, built by scripts/build-packs.mjs) add
// whole topics, or extend a hand-written topic with more answers and subsets.
// Hand-written answers always come first, so their rarity order wins.
// RAREFY_PACKS points at another folder of packs: scripts/split-cold.js loads
// the full sources in data-src/ that way. Packs may be gzipped (.json.gz).
function readPack(file) {
  const buf = fs.readFileSync(file);
  return JSON.parse((file.endsWith(".gz") ? require("zlib").gunzipSync(buf) : buf).toString("utf8"));
}
function loadPacks() {
  const dir = process.env.RAREFY_PACKS || path.join(__dirname, "..", "packs");
  const topics = [];
  const extend = {};
  const extendTags = {};
  const deep = {}; // answers from big open datasets: accepted, but never steal a word from a hand-written answer
  if (!fs.existsSync(dir)) return { topics, extend, extendTags, deep };
  for (const f of fs.readdirSync(dir).filter((f) => /\.json(\.gz)?$/.test(f)).sort()) {
    const pack = readPack(path.join(dir, f));
    for (const t of pack.topics || []) topics.push({ ...t, file: "packs/" + f });
    for (const [id, lines] of Object.entries(pack.extend || {})) { const a = (extend[id] = extend[id] || []); for (const l of lines) a.push(l); }
    for (const [id, tags] of Object.entries(pack.extendTags || {})) extendTags[id] = { ...(extendTags[id] || {}), ...tags };
    for (const [id, lines] of Object.entries(pack.extendDeep || {})) { const a = (deep[id] = deep[id] || []); for (const l of lines) a.push(l); }
  }
  return { topics, extend, extendTags, deep };
}

const BORROW = {
  // Everything in a kitchen or any piece of furniture is also "found in a house".
  household_items: ["kitchen_items", "furniture"],
  // Presidents, world leaders, scientists, painters and authors are all famous people from history.
  historical_figures: ["us_presidents", "world_leaders", "scientists", "painters", "authors"],
  halloween_costumes: ["superheroes", "villains", "disney_characters", "game_characters", "mario_chars", "spongebob", "harry_potter", "star_wars", "book_characters", "mythical_creatures", "famous_dogs", "jobs"],
};

function loadTopics() {
  const questions = new Map(); // id -> question
  const files = fs
    .readdirSync(__dirname)
    .filter((f) => f.endsWith(".js") && f !== "index.js")
    .sort();
  const packs = loadPacks();
  // A topic file can also add answers to a topic defined elsewhere:
  //   { extend: "car_parts", a: `Glow plug\nTurbocharger` }
  const sources = files.map((file) => {
    const defs = require(path.join(__dirname, file));
    // { deep: "car_parts", a: [...] } adds answers that never take a word
    // from an older answer (server/verified.json comes in this way).
    for (const d of defs.filter((d) => d.deep)) {
      const lines = Array.isArray(d.a) ? d.a : d.a.split("\n");
      packs.deep[d.deep] = [...(packs.deep[d.deep] || []), ...lines];
    }
    for (const d of defs.filter((d) => d.extend)) {
      const lines = Array.isArray(d.a) ? d.a : d.a.split("\n");
      packs.extend[d.extend] = [...lines, ...(packs.extend[d.extend] || [])];
      if (d.tags) packs.extendTags[d.extend] = { ...(packs.extendTags[d.extend] || {}), ...d.tags };
    }
    return { file, defs: defs.filter((d) => !d.extend && !d.deep) };
  });
  sources.push({ file: "packs", defs: packs.topics });
  // Topics with `borrow: [ids]` also accept every answer of those topics, after
  // their own (a Halloween costume can be any superhero or Disney character).
  // They're built last so the borrowed topics exist.
  const borrowing = [];
  for (const src of sources) {
    borrowing.push(...src.defs.filter((d) => d.borrow || BORROW[d.id]).map((d) => ({ file: src.file, def: d })));
    src.defs = src.defs.filter((d) => !(d.borrow || BORROW[d.id]));
  }
  sources.push({ file: "borrow", defs: borrowing.map((b) => b.def), late: true });
  let baseCount = 0;
  for (const { file, defs, late } of sources) {
    for (let def of defs) {
      if (ages.ON && !ages.TOPICS.has(def.id)) continue;
      if (ages.ON && def.id === "rivers") delete packs.deep.rivers; // thousands of tiny creeks
      if (Array.isArray(def.a)) def = { ...def, a: def.a.join("\n") };
      if (late) {
        const ids = def.borrow || BORROW[def.id];
        const extra = [];
        for (const id of ids) {
          const q = questions.get(id);
          // Only the borrowed topic's own answers: its dataset tail would bury them.
          if (q) for (const a of q.answers.slice(0, q.own || q.answers.length)) extra.push(a.names.join("; "));
        }
        const ownText = def.a + "\n" + (packs.extend[def.id] || []).join("\n");
        // The topic's own answers come first; borrowed ones only fill gaps (see
        // matchIndex: a word shared with a borrowed answer still names the own one).
        const handText = ownText + "\n" + extra.join("\n");
        def = { ...def, a: handText + "\n" + (packs.deep[def.id] || []).join("\n"), own: parseAnswers(ownText).length, hand: parseAnswers(handText).length };
        delete packs.extend[def.id];
        delete packs.deep[def.id];
      }
      if (packs.extend[def.id]) {
        def = { ...def, a: placeNear(def.a + "\n" + packs.extend[def.id].join("\n")), tags: { ...(def.tags || {}), ...(packs.extendTags[def.id] || {}) } };
      }
      if (packs.deep[def.id]) {
        // Dataset answers go last and count as "borrowed" for word matching, so
        // "watteau" still means Antoine Watteau after Jean-Antoine Watteau joins.
        const n = parseAnswers(def.a).length;
        def = { ...def, a: def.a + "\n" + packs.deep[def.id].join("\n"), own: n, hand: n };
      }
      if (!def.id || !def.q || !def.a) throw new Error(`Bad topic in ${file}: ${def.id}`);
      if (!CATEGORIES.includes(def.cat)) throw new Error(`Unknown category "${def.cat}" in ${file}:${def.id}`);
      if (questions.has(def.id)) throw new Error(`Duplicate topic id ${def.id} (${file})`);
      const answers = parseAnswers(def.a);
      if (answers.length < (def.minAnswers || MIN_ANSWERS)) throw new Error(`Topic ${def.id} has only ${answers.length} answers`);
      baseCount++;
      const level = def.level || 2;

      let parent = null;
      const add = (id, prompt, list, lvl, kind) => {
        if (list.length < MIN_ANSWERS && kind !== "base") return;
        // Subsets ("starting with B", "in Japan") reuse the base topic's lookup
        // tables and just check the matched answer belongs to them.
        if (parent) {
          questions.set(id, lazy({
            id, base: def.id, group: def.group || def.id, category: def.cat, prompt,
            level: Math.max(1, Math.min(5, lvl)), kind, answers: list, parent,
          }, "pos", () => new Map(list.map((a, i) => [a.aliasOf || a, i]))));
          return;
        }
        questions.set(id, {
          id,
          base: def.id,
          group: def.group || def.id,
          category: def.cat,
          prompt,
          level: Math.max(1, Math.min(5, lvl)),
          kind,
          answers: list,
          own: def.own || list.length,
          hand: def.hand || def.own || list.length, // answers before the big-dataset tail
          ...(def.pop ? { pop: true } : {}), // a crowd-pleaser: picked more often
        });
        lazy(questions.get(id), "keys", () => buildIndex(list));
      };

      add(def.id, def.q, answers, level, "base");
      parent = questions.get(def.id);

      if (def.tags) {
        for (const [tag, prompt] of Object.entries(def.tags)) {
          const list = answers.filter((a) => a.tags.includes(tag));
          add(`${def.id}~${tag}`, prompt, list, level + (list.length < 25 ? 1 : 0), "tag");
        }
      }

      if (def.letters && def.noun) {
        for (const L of ALPHABET) {
          // Answers whose display starts with another letter but that have an
          // alias starting with L ("Exhaust; Muffler" for M) come last, shown
          // by that alias; matching only takes them when the guess starts with L.
          const list = answers.filter((a) => firstLetter(a.display) === L);
          for (const a of answers) {
            if (firstLetter(a.display) === L) continue;
            const alt = a.names.find((n) => firstLetter(n) === L);
            if (alt) list.push({ display: alt, names: [alt], tags: a.tags, aliasOf: a });
          }
          const lvl = level + (list.length < 15 ? 2 : 1);
          add(`${def.id}^${L}`, `Name ${article(def.noun)} ${def.noun} starting with ${L}`, list, lvl, "letter");
        }
      }
    }
  }
  return { questions, baseCount };
}

const { questions, baseCount } = loadTopics();
const allQuestions = [...questions.values()];

// Rare answers on disk (server/cold.js) extend each topic's list. `total` is
// the full count, used for rarity: a cold answer's index runs on after the
// in-memory ones.
// Existing everyday topics that also count as crowd-pleasers (see sequence.js).
const POP_IDS = new Set(("circus fridge_things purse_things wedding_things good_smells bad_smells hotel_room airport_things " +
  "things_that_melt desserts pizza_toppings candy breakfast bbq_food fair_food lunchbox_food superpowers ice_cream snacks " +
  "emojis condiments fears chores lost_things beach_things camping birthday_party amusement_park halloween_costumes " +
  "superheroes cartoon_characters mythical_creatures collectibles movie_theater fast_food soda_brands kitchen_items " +
  "bedroom_things toys board_games kids_shows disney_characters pirates sharp_things loud_things soft_things inventions").split(" "));
for (const q of allQuestions) if (q.kind === "base" && POP_IDS.has(q.id)) q.pop = true;

const cold = require("../cold");
for (const q of allQuestions) {
  if (q.kind === "base") { q.cold = cold.attach(q.id, q.answers.length); q.total = q.answers.length + q.cold; continue; }
  const base = q.base, n = q.answers.length;
  const sub = q.kind === "letter" ? q.id.slice(-1) : q.id.split("~")[1];
  let t;
  Object.defineProperty(q, "total", {
    get() {
      if (t === undefined) t = n + (!cold.on(base) ? 0 : q.kind === "letter" ? cold.countFirst(base, sub) : cold.countTag(base, sub));
      return t;
    },
  });
}
const totalAnswers = allQuestions
  .filter((q) => q.kind === "base")
  .reduce((n, q) => n + q.total, 0);

// A small standalone answer list that isn't a playable question: the Daily
// Dig's curated extras for a topic (server/daily.js).
function makeMini(id, text) {
  const answers = parseAnswers(text);
  const q = { id, base: id, prompt: "", answers, own: answers.length, hand: answers.length, total: answers.length };
  return lazy(q, "keys", () => buildIndex(answers));
}

module.exports = {
  makeMini,
  CATEGORIES,
  questions,
  allQuestions,
  baseCount,
  totalAnswers,
  getQuestion: (id) => questions.get(id),
  firstLetter,
};

},
"topics/demo.js": (module, require, __dirname, process) => {
module.exports = [{"id":"countries","cat":"Geography","q":"Name a country","level":1,"a":"United States; USA; US; United States of America; America\nCanada\nMexico\nBrazil\nFrance\nGermany\nItaly\nSpain\nChina\nJapan\nUnited Kingdom; UK; Britain; Great Britain\nAustralia\nRussia; Russian Federation\nIndia\nEngland\nEgypt\nArgentina\nIreland; Republic of Ireland\nSouth Africa\nPortugal\nGreece\nNetherlands; Holland\nSweden\nNorway\nSouth Korea; Korea; Republic of Korea\nSwitzerland\nColombia\nChile\nPeru\nNew Zealand\nNigeria\nKenya\nPoland\nBelgium\nDenmark\nFinland\nAustria\nTurkey; Turkiye; Türkiye\nIceland\nCuba\nJamaica\nThailand\nVietnam; Viet Nam\nPhilippines\nIndonesia\nUkraine\nNorth Korea; DPRK\nIsrael\nIran\nIraq\nSaudi Arabia\nAfghanistan\nPakistan\nVenezuela\nEcuador\nBolivia\nUruguay\nParaguay\nMorocco\nEthiopia\nGhana\nScotland\nWales\nMadagascar\nCzech Republic; Czechia\nHungary\nRomania\nCroatia\nSingapore\nMalaysia\nPuerto Rico\nCosta Rica\nPanama\nGuatemala\nHonduras\nHaiti\nDominican Republic\nBahamas; The Bahamas\nSyria\nLebanon\nJordan\nUnited Arab Emirates; UAE\nQatar\nKuwait\nNepal\nBangladesh\nSri Lanka\nMongolia\nTaiwan\nAlgeria\nLibya\nTunisia\nSudan\nSomalia\nTanzania\nUganda\nRwanda\nZimbabwe\nZambia\nBotswana\nNamibia\nAngola\nCongo; Democratic Republic of the Congo; DR Congo; DRC; Zaire\nCameroon\nSenegal\nIvory Coast; Cote d'Ivoire\nMali\nNiger\nChad\nMozambique\nLuxembourg\nMonaco\nVatican City; Vatican; Holy See @trap\nSerbia\nBulgaria\nSlovakia\nSlovenia\nEstonia\nLatvia\nLithuania\nBelarus\nGeorgia\nArmenia\nAzerbaijan\nKazakhstan\nUzbekistan\nCambodia\nLaos\nMyanmar; Burma\nFiji\nPapua New Guinea; PNG\nSamoa\nTonga\nMalta\nCyprus\nAlbania\nBosnia and Herzegovina; Bosnia\nMontenegro\nNorth Macedonia; Macedonia\nMoldova\nLiechtenstein @trap\nSan Marino @trap\nAndorra @trap\nNicaragua\nEl Salvador\nBelize\nTrinidad and Tobago; Trinidad\nBarbados\nGuyana\nSuriname\nYemen\nOman\nBahrain\nMaldives\nBhutan @trap\nKyrgyzstan @trap\nTajikistan\nTurkmenistan\nBrunei\nEast Timor; Timor-Leste\nMauritius\nSeychelles\nEritrea\nDjibouti @trap\nSouth Sudan\nMalawi\nLesotho\nEswatini; Swaziland\nBurkina Faso @trap\nBenin\nTogo\nSierra Leone\nLiberia\nGuinea\nGuinea-Bissau\nGambia; The Gambia\nMauritania\nGabon\nRepublic of the Congo; Congo-Brazzaville\nCentral African Republic; CAR\nEquatorial Guinea\nBurundi\nCape Verde; Cabo Verde\nComoros\nSao Tome and Principe\nGrenada\nSaint Lucia; St Lucia\nDominica\nAntigua and Barbuda\nSaint Kitts and Nevis; St Kitts and Nevis; St Kitts; St. Kitts\nSaint Vincent and the Grenadines; St Vincent\nSolomon Islands\nVanuatu\nKiribati\nMicronesia; Federated States of Micronesia\nMarshall Islands\nPalau\nTuvalu @trap\nNauru @trap\nKosovo\nSomaliland\nWestern Sahara; Sahrawi Republic\nNorthern Cyprus\nTransnistria\nAbkhazia\nNorthern Ireland\nGreenland\nHong Kong\nMacau; Macao\nSoviet Union; USSR\nYugoslavia\nPersia\nSiam\nRhodesia\nCeylon\nCzechoslovakia\nEast Germany\nWest Germany\nPrussia\nOttoman Empire\nZaire\nBurma\nPalestine; State of Palestine"},{"id":"capitals","cat":"Geography","q":"Name a capital city","level":2,"a":"London\nParis\nWashington DC; Washington; Washington D.C.; DC; D.C.\nTokyo\nRome\nBerlin\nMadrid\nMoscow\nBeijing; Peking\nOttawa\nMexico City\nCanberra @trap\nDublin\nAthens\nLisbon\nAmsterdam\nCairo\nNew Delhi; Delhi\nSeoul\nBuenos Aires\nBrussels\nVienna\nStockholm\nOslo\nCopenhagen\nHelsinki\nBangkok\nWellington\nEdinburgh\nCardiff\nBrasilia\nLima\nSantiago\nBogota\nHavana\nWarsaw\nPrague\nBudapest\nBern\nReykjavik @trap\nAnkara\nJerusalem\nTehran\nBaghdad\nRiyadh\nKabul\nIslamabad\nNairobi\nPretoria\nCape Town\nAbuja\nHanoi\nManila\nJakarta\nKuala Lumpur\nSingapore\nTaipei\nPyongyang\nKyiv; Kiev\nBucharest\nBelgrade\nSofia\nZagreb\nCaracas\nQuito\nMontevideo\nAsuncion\nLa Paz\nSucre\nKingston\nPanama City\nSan Jose\nNassau\nRabat\nAlgiers\nTunis\nTripoli\nAddis Ababa\nAccra\nDakar\nKampala\nKigali\nHarare\nLusaka\nLuanda\nKinshasa\nKhartoum\nMogadishu\nDodoma\nAntananarivo\nDoha\nAbu Dhabi\nKuwait City\nMuscat\nManama\nAmman\nBeirut\nDamascus\nSanaa\nKathmandu\nDhaka\nColombo\nSri Jayawardenepura Kotte; Kotte\nUlaanbaatar; Ulan Bator @trap\nTbilisi\nYerevan\nBaku\nAstana; Nur-Sultan\nTashkent\nBishkek\nDushanbe\nAshgabat\nPhnom Penh\nVientiane\nNaypyidaw; Nay Pyi Taw @trap\nThimphu @trap\nMale\nBandar Seri Begawan\nDili\nTallinn\nRiga\nVilnius\nMinsk\nBratislava\nLjubljana\nValletta\nNicosia\nTirana\nSarajevo\nPodgorica\nSkopje\nChisinau\nVaduz\nSan Marino\nAndorra la Vella\nLuxembourg City; Luxembourg\nMonaco\nVatican City\nPristina\nManagua\nSan Salvador\nTegucigalpa\nGuatemala City\nBelmopan\nSanto Domingo\nPort-au-Prince\nPort of Spain\nBridgetown\nGeorgetown\nParamaribo\nCastries\nRoseau\nSaint George's; St George's\nBasseterre\nKingstown\nSaint John's; St John's\nSuva\nPort Moresby\nApia\nNuku'alofa\nHoniara\nPort Vila\nTarawa; South Tarawa\nPalikir\nMajuro\nNgerulmud\nFunafuti @trap\nYaren\nAsmara\nDjibouti\nJuba\nLilongwe\nMaseru\nMbabane\nGaborone\nWindhoek\nMaputo\nYaounde\nAbidjan\nYamoussoukro\nBamako\nNiamey\nN'Djamena\nOuagadougou @trap\nPorto-Novo\nLome\nFreetown\nMonrovia\nConakry\nBissau\nBanjul\nNouakchott\nLibreville\nBrazzaville\nBangui\nMalabo\nGitega\nBujumbura\nPraia\nMoroni\nSao Tome\nPort Louis\nVictoria\nDar es Salaam\nCotonou\nBelfast\nThe Hague\nSan Juan\nCayenne\nNuuk"},{"id":"us_states","cat":"Geography","q":"Name a US state","level":1,"a":"California; CA; Cali\nTexas; TX\nFlorida; FL\nNew York; NY\nHawaii\nAlaska\nWashington\nOhio\nGeorgia\nArizona\nNevada\nColorado\nIllinois\nMichigan\nPennsylvania; Penn; PA\nNew Jersey\nMassachusetts; Mass\nOregon\nUtah\nTennessee\nVirginia\nNorth Carolina; N Carolina; N.C.\nSouth Carolina; S Carolina; S.C.\nLouisiana\nAlabama\nKentucky\nMontana\nIdaho\nWyoming\nMaine\nVermont\nMinnesota\nWisconsin\nIowa\nMissouri\nKansas\nNebraska\nOklahoma\nArkansas\nMississippi\nIndiana\nNew Mexico\nMaryland\nConnecticut\nDelaware\nRhode Island\nNew Hampshire\nWest Virginia; W Virginia; W.V.\nNorth Dakota; N Dakota\nSouth Dakota; S Dakota"},{"id":"rivers","cat":"Geography","q":"Name a river","level":2,"a":"Nile; Nile River\nAmazon; Amazon River\nMississippi; Mississippi River\nThames\nMissouri\nColorado River; Colorado\nHudson\nRio Grande\nDanube\nSeine\nRhine\nGanges; Ganga\nYangtze; Yangtze River; Chang Jiang\nOhio River; Ohio\nColumbia River; Columbia\nMekong\nTigris\nEuphrates\nVolga\nJordan River; Jordan\nPotomac\nTiber\nCongo River; Congo\nNiger River; Niger\nZambezi\nYellow River; Huang He\nIndus\nDelaware River\nSt. Lawrence River; Saint Lawrence\nSnake River\nArkansas River; Arkansas\nTennessee River\nRed River\nCharles River; Charles\nChicago River\nYukon\nMackenzie\nMurray\nDarling\nLoire\nRhone\nElbe\nPo\nEbro\nTagus; Tejo\nDouro\nShannon\nLiffey\nSevern\nMersey\nTyne\nAvon\nClyde\nVistula\nOder\nDnieper\nDon\nUral\nOb\nYenisei\nLena\nAmur\nIrrawaddy\nBrahmaputra\nOrinoco\nParana\nUruguay River\nSao Francisco\nMagdalena\nLimpopo\nOrange River\nOkavango\nSenegal River\nBlue Nile\nWhite Nile\nAllegheny\nMonongahela\nSusquehanna\nPlatte\nSacramento River\nSan Joaquin\nWillamette\nFraser\nNiagara River\nOttawa River\nChattahoochee\nSavannah River\nSuwannee\nBrazos\nPecos\nGila\nSalt River\nGreen River\nYellowstone River\nWabash\nIllinois River\nCumberland\nShenandoah\nConnecticut River\nMerrimack\nKennebec\nPenobscot\nHousatonic\nSchuylkill\nTweed\nTrent\nOuse\nDee\nMain\nMoselle\nNeckar\nWeser\nInn\nGaronne\nDordogne\nMarne\nSomme\nMeuse\nScheldt\nArno\nGuadalquivir\nNeva\nDniester\nKama\nPechora\nSyr Darya\nAmu Darya\nSalween\nChao Phraya\nPearl River\nHan River\nSumida\nKaveri\nGodavari\nNarmada\nSutlej\nChenab\nJhelum\nKarun\nOrontes\nLitani\nShatt al-Arab\nKasai\nUbangi\nRufiji\nJuba\nCuanza\nVolta\nGambia River\nPurus\nMadeira\nXingu\nTapajos\nNegro\nUcayali\nMaranon\nParaguay River\nPilcomayo\nBio Bio\nWaikato\nClutha\nMurrumbidgee\nFitzroy\nSwan River\nYamuna\nKrishna\nRiver Tay; Tay\nLos Angeles River\nJames River; James\nRappahannock\nDetroit River\nRouge River\nCuyahoga\nTrinity River\nSabine River\nSt. Johns River; St Johns\nApalachicola\nKissimmee River\nStyx; River Styx\nLethe\nAcheron\nAtbara\nKagera\nHelmand\nKura\nAras; Araks\nPrut\nSava\nDrava\nTisza\nMorava\nVltava\nIsar\nEms\nMaas\nLot\nTarn\nAdige\nPiave\nOka\nNorthern Dvina; Dvina\nIrtysh\nAngara\nKolyma\nIndigirka"},{"id":"landmarks","cat":"Geography","q":"Name a famous landmark","level":1,"a":"Eiffel Tower\nStatue of Liberty\nGreat Wall of China; Great Wall\nTaj Mahal\nColosseum; Coliseum\nBig Ben\nPyramids of Giza; Great Pyramid; Pyramids; Great Pyramid of Giza; Giza pyramids\nGolden Gate Bridge\nLeaning Tower of Pisa; Tower of Pisa\nMount Rushmore\nSydney Opera House\nGrand Canyon\nChrist the Redeemer\nMachu Picchu\nStonehenge\nEmpire State Building\nTimes Square\nNiagara Falls\nBurj Khalifa\nBuckingham Palace\nTower Bridge\nLondon Eye\nTower of London\nArc de Triomphe\nLouvre\nNotre-Dame; Notre Dame\nSagrada Familia\nAcropolis\nParthenon\nPetra\nAngkor Wat\nChichen Itza\nSphinx; Great Sphinx\nKremlin\nRed Square\nSaint Basil's Cathedral; St Basil's\nForbidden City\nTiananmen Square\nSpace Needle\nHollywood Sign\nWhite House\nLincoln Memorial; Memorial\nWashington Monument\nCapitol Building; US Capitol\nGateway Arch; St Louis Arch\nAlamo\nHoover Dam\nBrooklyn Bridge\nCentral Park\nGolden Temple\nMount Fuji\nKinkaku-ji; Golden Pavilion\nTokyo Tower\nTokyo Skytree\nPetronas Towers\nMarina Bay Sands\nCN Tower\nTrevi Fountain; Fountain\nPantheon\nVatican; St Peter's Basilica; Saint Peter's Basilica\nSistine Chapel\nBrandenburg Gate\nNeuschwanstein Castle\nBerlin Wall\nAlhambra\nEdinburgh Castle\nWindsor Castle\nWestminster Abbey\nSt Paul's Cathedral\nVersailles; Palace of Versailles\nMont Saint-Michel\nMoai; Easter Island statues; Easter Island; Rapa Nui\nUluru; Ayers Rock\nGreat Barrier Reef\nVictoria Falls\nIguazu Falls\nTable Mountain\nHagia Sophia\nBlue Mosque\nBurj Al Arab\nSheikh Zayed Mosque\nWestern Wall; Wailing Wall\nDome of the Rock\nTerracotta Army; Terracotta Warriors\nPotala Palace\nBorobudur\nShwedagon Pagoda\nAtomium\nManneken Pis\nLittle Mermaid\nCharles Bridge\nRialto Bridge\nSt Mark's Basilica\nDuomo; Florence Cathedral\nCologne Cathedral\nMilan Cathedral\nMatterhorn\nCliffs of Moher\nGiant's Causeway\nRock of Gibraltar\nHadrian's Wall\nStone Mountain\nGolden Gate Park\nAlcatraz\nFenway Park\nWrigley Field\nGraceland\nMount Vernon\nMonticello\nIndependence Hall\nLiberty Bell\nPike Place Market\nSpace Center Houston\nKennedy Space Center\nDisneyland\nWalt Disney World; Disney World\nOld Faithful\nYellowstone\nYosemite\nArches National Park; Arches\nMonument Valley\nAntelope Canyon\nHorseshoe Bend\nCarlsbad Caverns\nMammoth Cave\nEverglades\nKilauea\nPearl Harbor\nChrysler Building\nOne World Trade Center; Freedom Tower\nRockefeller Center\nFlatiron Building\nGrand Central Terminal; Grand Central\nWillis Tower; Sears Tower\nCloud Gate; The Bean\nHollywood Walk of Fame\nGriffith Observatory\nSanta Monica Pier\nVenice Canals\nGrand Bazaar\nGalata Tower\nCappadocia\nPamukkale\nEphesus\nValley of the Kings\nAbu Simbel\nKarnak\nLuxor Temple\nMeteora\nDelphi\nKnossos\nPompeii\nHerculaneum\nAmalfi Coast\nCinque Terre\nDolomites\nPlitvice Lakes\nDubrovnik Walls\nBled Castle\nWawel Castle\nPeterhof\nHermitage Museum\nLake Baikal\nHa Long Bay\nBanaue Rice Terraces\nChocolate Hills\nMount Kinabalu\nBagan\nSigiriya\nLotus Temple\nGateway of India\nRed Fort\nQutub Minar\nHawa Mahal\nFushimi Inari\nItsukushima Shrine\nHimeji Castle\nOsaka Castle\nGyeongbokgung\nN Seoul Tower\nTaipei 101\nOriental Pearl Tower\nBund\nSummer Palace\nTemple of Heaven\nLeshan Giant Buddha\nZhangjiajie\nBondi Beach\nSydney Harbour Bridge\nMilford Sound\nHobbiton\nSugarloaf Mountain\nCopacabana\nAngel Falls\nSalar de Uyuni\nGalapagos Islands\nTorres del Paine\nPerito Moreno Glacier\nTeotihuacan\nTulum\nPalenque\nTikal\nPanama Canal\nKilimanjaro; Mount Kilimanjaro\nSerengeti\nNgorongoro Crater\nRobben Island\nOkavango Delta\nLalibela\nGreat Mosque of Djenne\nHassan II Mosque\nJemaa el-Fnaa\nSt. Basil's Cathedral; Saint Basil's Cathedral\nMount Everest; Everest\nSuez Canal\nCheckpoint Charlie\nThe Shard; Shard\nThe Gherkin; Gherkin; 30 St Mary Axe\n9/11 Memorial; Ground Zero; nine eleven memorial\nThe Pentagon; Pentagon\nMount Vesuvius; Vesuvius\nBanff\nLake Louise\nSantorini\nLoch Ness\nSpanish Steps\nHallgrimskirkja\nLotte World Tower; Lotte Tower\nShanghai Tower\nAtacama Desert; Atacama\nNazca Lines\nChapultepec Castle\nMount Rainier\nHalf Dome\nEl Capitan\nMount St. Helens; Mount Saint Helens\nCrater Lake\nBellagio Fountains\nFrench Quarter\nRoute 66"},{"id":"landforms","cat":"Science","q":"Name a landform or natural feature","level":2,"a":"Mountain\nHill\nValley\nRiver\nLake\nOcean\nIsland\nDesert\nVolcano\nCanyon\nBeach\nCave\nWaterfall\nForest\nPlain\nPlateau\nPeninsula\nGlacier\nCliff\nDelta\nBay\nGulf\nSwamp\nMarsh\nWetland\nPrairie\nTundra\nRainforest\nJungle\nSavanna\nMesa\nButte\nGorge\nRavine\nGully\nRidge\nPeak\nSummit\nMountain range\nFoothills\nBasin\nCrater\nLagoon\nReef\nCoral reef\nAtoll\nArchipelago\nIsthmus\nStrait\nChannel\nSound\nFjord\nEstuary\nCove\nInlet\nHarbor\nCape\nHeadland\nSandbar\nDune; Sand dune\nOasis\nGeyser\nHot spring\nSpring\nStream\nCreek\nBrook\nPond\nBog\nFen\nMoor\nHeath\nMeadow\nSteppe\nArch\nNatural bridge\nSinkhole\nSpit\nTombolo\nStack; Sea stack\nBluff\nEscarpment\nHoodoo\nBadlands\nKarst\nMoraine\nDrumlin\nEsker\nCirque\nArête\nCol\nPass\nKnoll\nMound\nTor\nPinnacle\nCenote\nGrotto\nStalactite\nStalagmite\nFloodplain\nWatershed\nTributary\nIceberg\nIce shelf\nContinental shelf\nTrench\nAbyss\nSea Islands\nWild Coast\nSkeleton Coast\nSerengeti Plains\nMasai Steppe\nJabal Nafüsah\nDarling Downs\nTihāmah\nHasa Plain\nAlföld\nBaltic Plains\nLlano Estacado\nLevant Coast\nGrain Coast\nIvory Coast\nGold Coast\nEighty Mile Beach\nRiviera\nKing Frederik VI Coast\nVale of Kashmir\nSundarbans\nZambezi Delta\nNile Delta\nLena Delta\nIndus Delta\nIrrawaddy Delta\nGanges Delta\nMalabar Coast\nCoromandel Coast\nCosta de los Mosquitos\nDalmatia\nIwembere Steppe\nYukon Flats\nLes Laurentides\nJunggar Basin\nQaidam Basin\nKolyma Lowland\nVychegda Lowland\nGrand Canyon\nYangtze Gorges\nTsangpo Gorge\nValle Longitudinal\nCentral Valley\nEntre Rios\nMississippi Delta\nNiger Delta\nVolga Delta\nDanube Delta\nAmazon Delta\nMekong Delta\nGreat Rift Valley\nBarren Grounds\nNullarbor Plain\nNorth Slope\nChaco Boreal\nChaco Austral\nMurray-Darling Basin\nSichuan Basin\nTarim Basin\nPantanal\nNorth Siberian Lowland\nWestern Siberian Plain\nCaspian Depression\nGreat Basin\nGreat Artesian Basin\nManchurian Plain\nTuran Lowland\nSahel\nPontic Steppe\nCoastal Plain\nCentral Lowland\nGran Chaco\nLlanos\nPampas\nGanges Plain\nFergana Valley\nBol’shezemel’skaya Tundra\nCanadian Shield\nNorth China Plain\nKazakh Steppe\nNorthern European Plain\nGreat Plains\nCongo Basin\nAmazon Basin\nMawson Coast\nPrincess Ragnhild Coast\nPrincess Astrid Coast\nIngrid Christensen Coast\nQueen Mary Coast\nKnox Coast\nSabrina Coast\nAdélie Coast\nGeorge V Coast\nOates Coast\nShackleton Coast\nBanzare Coast\nClarie Coast\nBudd Coast\nWilhelm II Coast\nPrince Harald Coast\nPrince Olav Coast\nPrincess Martha Coast\nWalgreen Coast\nGould Coast\nFiordland\nMarlborough Sounds"},{"id":"flowers","cat":"Animals & Nature","q":"Name a flower","level":2,"a":"Rose\nTulip\nSunflower; Helianthus\nDaisy\nLily\nOrchid; Orchidaceous plant\nDaffodil\nLavender\nCarnation; Clove pink; Gillyflower; Dianthus caryophyllus\nDandelion\nLotus\nHibiscus\nPoppy\nIris\nViolet\nMarigold\nPeony; Paeony\nChrysanthemum; Mum\nLilac\nJasmine\nMagnolia\nCherry Blossom; Sakura\nHydrangea\nGardenia\nAzalea\nBegonia\nPetunia\nPansy\nGeranium\nDahlia; Dahlia pinnata\nZinnia; Old maid flower\nSnapdragon\nMorning Glory\nBluebell\nButtercup\nForget-me-not\nLily of the Valley\nHoneysuckle\nCamellia\nGerbera; Gerbera Daisy\nAster\nCosmos\nFoxglove\nHyacinth\nCrocus\nFreesia\nGladiolus\nAmaryllis\nAnemone; Windflower\nBird of Paradise\nCalla Lily; Calla lily; Calla; Arum lily; Zantedeschia aethiopica\nClover\nColumbine; Aquilegia; Aquilege\nCornflower; Bachelor's button; Bluebottle; Centaurea cyanus\nPrimrose\nRanunculus\nSnowdrop\nSweet Pea\nWisteria\nBougainvillea\nPlumeria; Frangipani\nProtea\nEdelweiss\nHeather\nLupine; Lupin\nLarkspur\nDelphinium\nHollyhock\nImpatiens\nLantana\nLisianthus\nMarguerite\nNarcissus\nOleander\nPhlox\nRhododendron\nSalvia\nStatice\nStock\nSweet William; Dianthus barbatus\nTiger Lily\nVerbena; Vervain\nWallflower; Cheiranthus cheiri; Erysimum cheiri\nWaterlily; Water Lily\nYarrow\nAlstroemeria; Peruvian Lily\nAnthurium\nBlack-eyed Susan; Rudbeckia hirta; Rudbeckia serotina\nBleeding Heart\nBottlebrush\nBromeliad\nCalendula\nCanna\nCelosia\nClematis\nConeflower; Echinacea\nDaylily\nDianthus\nGazania\nGoldenrod\nGypsophila; Baby's Breath\nHellebore\nHosta\nJonquil\nKalanchoe\nLobelia\nLotus Flower\nNasturtium\nOrange Blossom\nPassionflower; Passion Flower\nPeriwinkle\nPoinsettia\nQueen Anne's Lace\nSaffron Crocus\nScabiosa\nSedum\nStrelitzia\nThistle\nTrillium\nTuberose; Polianthes tuberosa\nVeronica; Speedwell\nVinca\nViola\nWattle\nWolfsbane; Aconite\nAllium\nAgapanthus\nAgeratum\nAlyssum\nAngelonia\nAstilbe\nBachelor's Button\nBellflower; Campanula\nBergamot\nBlanket Flower; Gaillardia\nBorage\nBugleweed\nButterfly Bush; Buddleia\nCandytuft\nCatmint\nChamomile\nChicory\nCoreopsis\nCorpse Flower; Rafflesia\nCyclamen; Cyclamen purpurascens\nDaphne\nDatura\nDogwood\nEvening Primrose\nFuchsia\nGentian\nGinger Lily\nHeliotrope\nHepatica\nJacaranda\nKangaroo Paw\nLady's Slipper; Lady's slipper; Lady's-slipper; Lady-slipper; Lady slipper; Ladies' slipper; Slipper orchid\nLove-in-a-mist; Nigella damascena\nMandevilla\nMoonflower\nMountain Laurel\nNemesia\nNigella\nOxalis\nPenstemon\nPentas\nPlumbago\nPortulaca; Moss Rose\nPrimula\nPulsatilla\nRudbeckia\nSea Holly\nShasta Daisy; Shasta daisy; Chrysanthemum maximum maximum\nSilene; Campion; Catchfly\nSnowflake\nSpiderwort\nSweet Alyssum; Sweet alyssum; Sweet alison; Lobularia maritima\nTorenia\nTrumpet Vine\nTulip Tree\nWood Anemone; Wood anemone; Snowdrop; Anemone quinquefolia; Anemone nemorosa\nZephyranthes\nEaster lily\nHolly\nStargazer lily\nVenus flytrap\nSucculent flower\nCactus flower\nMistletoe\nPitcher plant\nSundew\nMeeting house; Honeysuckle; Aquilegia canadensis\nFlorist's chrysanthemum; Florists' chrysanthemum; Mum; Dendranthema grandifloruom; Chrysanthemum morifolium\nGolden glow; Double gold; Hortensia; Rudbeckia laciniata hortensia\nSpring beauty\nBog rose; Wild pink; Dragon's mouth; Arethusa bulbosa\nFire pink; Silene virginica\nButton pink; Dianthus latifolius\nPuttyroot; Adam-and-eve\nAchimenes; Hot water plant\nRose moss; Sun plant; Portulaca grandiflora\nIce plant; Icicle plant; Mesembryanthemum crystallinum\nSpathiphyllum; Peace lily; Spathe flower\nGarden pink\nJapanese pink; Dianthus chinensis heddewigii\nChina pink; Rainbow pink; Dianthus chinensis\nWingstem; Golden ironweed; Yellow ironweed; Golden honey plant\nGolden cup; Mexican tulip poppy\nTongueflower; Tongue-flower\nToadflax; Butter-and-eggs; Wild snapdragon\nTreasure flower; Gazania rigens\nGrass pink\nVanilla\nVirginian stock; Virginia stock; Malcolmia maritima\nVirginia spring beauty; Claytonia virginica\nPainted daisy; Pyrethrum; Chrysanthemum coccineum\nOxeye daisy; Ox-eyed daisy; Marguerite; Moon daisy; White daisy; Leucanthemum vulgare; Chrysanthemum leucanthemum; Leucanthemum maximum; Chrysanthemum maximum\nBlue daisy; Blue marguerite; Felicia amelloides\nCrown daisy; Chrysanthemum coronarium\nCommon daisy; English daisy\nCowpen daisy; Golden crownbeard; Golden crown beard; Butter daisy; Verbesina encelioides; Ximenesia encelioides\nStrawflower; Golden everlasting; Yellow paper daisy; Helichrysum bracteatum; Cornflower; Uvularia grandiflora\nPink-and-white everlasting; Pink paper daisy\nMountain sandwort; Mountain starwort; Mountain daisy; Arenaria groenlandica\nWestern wall flower\nBellwort; Merry bells; Wild oats\nChristmas bells\nCrownbeard; Crown-beard; Crown beard\nTexas purple spike\nDamask violet; Dame's violet; Sweet rocket\nEverlasting; Everlasting flower\nBilly buttons\nBrass buttons\nTansy; Golden buttons; Scented fern; Tanacetum vulgare\nBush violet; Browallia\nEaster daisy; Stemless daisy; Townsendia Exscapa\nSwan orchid; Swanflower; Swan-flower; Swanneck; Swan-neck\nSwan River daisy; Brachycome Iberidifolia\nAfrican violet; Saintpaulia ionantha\nAfrican daisy; Yellow ageratum; Lonas inodora; Lonas annua\nCarolina spring beauty; Claytonia caroliniana\nDusty miller; Silver-lace; Silver lace; Chrysanthemum ptarmiciflorum\nMullein pink; Rose campion; Gardener's delight; Dusty miller; Lychnis coronaria\nMaiden pink; Dianthus deltoides\nButterfly flower; Poor man's orchid; Schizanthus\nButterfly plant\nOncidium; Dancing lady orchid; Butterfly plant; Butterfly orchid\nCottage pink; Dianthus plumarius\nComposite; Composite plant\nVirginia crownbeard; Frostweed; Verbesina virginica\nSoapwort; Hedge pink; Bouncing Bet; Bouncing Bess; Saponaria officinalis\nCompass plant; Compass flower\nHorn poppy; Horned poppy; Yellow horned poppy; Sea poppy\nCelandine poppy; Wood poppy\nWind poppy; Flaming poppy\nBlue poppy; Meconopsis betonicifolia\nCalifornia poppy; Eschscholtzia californica\nCorn poppy; Field poppy; Flanders poppy; Papaver rhoeas\nWestern poppy\nTidytips; Tidy tips; Layia platyglossa\nMistflower; Mist-flower; Ageratum; Eupatorium coelestinum\nGiant sunflower; Tall sunflower; Indian potato; Helianthus giganteus\nSweet sultan; Centaurea imperialis; Centaurea moschata\nRagged robin; Cuckoo flower; Lychnis flos-cuculi; Lychins floscuculi\nPrairie rocket\nScorpionweed; Phacelia\nGoldilocks; Goldilocks aster; Aster linosyris\nOriental poppy\nYellow chamomile; Golden marguerite; Dyers' chamomile\nSwan River everlasting; Rhodanthe\nCoral drops; Bessera elegans\nCoral root\nEarly coral root\nSpotted coral root\nMoth orchid; Moth plant\nChop-suey greens; Tong ho; Shun giku; Chrysanthemum coronarium spatiosum\nYellow lady's slipper; Yellow lady-slipper; Cypripedium calceolus; Cypripedium parviflorum\nCalypso; Fairy-slipper; Calypso bulbosa\nVanilla orchid; Vanilla planifolia\nBlue orchid; Vanda caerulea\nFly orchid; Ophrys insectifera; Ophrys muscifera\nOrange-blossom orchid\nHelmet orchid; Greenhood\nButterfly orchid; Butterfly orchis; Epidendrum venosum; Encyclia venosa; Epidendrum tampense; Orchis papilionaceae\nGreater butterfly orchid; Platanthera chlorantha; Habenaria chlorantha\nLesser butterfly orchid\nSpider orchid; Brassia verrucosa; Brassia lawrenceana\nEarly spider orchid; Ophrys sphegodes\nBee orchid; Ophrys apifera\nLizard orchid\nFrog orchid; Coeloglossum viride\nPrairie orchid; Prairie white-fringed orchis; Habenaria leucophaea\nStream orchid; Chatterbox; Giant helleborine; Epipactis gigantea\nPhantom orchid; Snow orchid\nCommon spotted orchid\nMarsh orchid\nHelmetflower; Helmet orchid\nJumping orchid\nZebra orchid; Caladenia cairnsiana\nJewel orchid\nEarly purple orchid; Orchis mascula\nLace-flower vine; Alsobia dianthiflora; Episcia dianthiflora\nLarge white petunia; Petunia axillaris\nHybrid petunia; Petunia hybrida\nIceland poppy; Arctic poppy; Papaver nudicaule\nPansy orchid\nCommon four-o'clock; Marvel-of-Peru; Mirabilis jalapa; Mirabilis uniflora\nBlazing star\nCheddar pink\nStriped coral root; Corallorhiza striata\nRattlesnake orchid\nRagged orchid; Ragged orchis; Ragged-fringed orchid; Green fringed orchis; Habenaria lacera\nRosebud orchid; Cleistes rosea; Pogonia rosea\nBloomer\nFig marigold; Pebble plant\nWelsh poppy; Meconopsis cambrica\nBlue columbine; Aquilegia caerulea; Aquilegia scopulorum calcarea\nWinged everlasting\nWoodland star; Lithophragma affine\nSpreading pogonia; Funnel-crest rosebud orchid; Pogonia divaricata\nSnowy orchid; Habenaria nivea\nTangle orchid\nPearly everlasting; Cottonweed\nBog rein orchid; Bog candles\nTulip orchid; Cattleya citrina\nAlaska rein orchid\nCoastal rein orchid; Habenaria greenei\nMayweed; Dog fennel; Stinking mayweed; Stinking chamomile; Anthemis cotula\nSiberian wall flower\nFennel flower; Nigella hispanica\nBlue-eyed African daisy; Arctotis venusta\nFragrant orchid; Gymnadenia conopsea\nBlack caraway; Nutmeg flower; Roman coriander; Nigella sativa\nMexican sunflower; Tithonia\nPrairie sunflower; Helianthus petiolaris\nCommon sunflower; Mirasol; Helianthus annuus\nSwamp sunflower; Helianthus angustifolius\nCascade everlasting; Helichrysum secundiflorum\nCorn chamomile; Field chamomile; Corn mayweed\nSatyr orchid\nPrickly lettuce; Horse thistle; Lactuca serriola; Lactuca scariola\nPrickly poppy; Papaver argemone\nJerusalem artichoke; Girasol; Jerusalem artichoke sunflower; Helianthus tuberosus\nScarlet musk flower\nSweet scabious; Pincushion flower; Mournful widow; Scabiosa atropurpurea\nPlume poppy; Bocconia\nCape primrose\nCelandine; Greater celandine; Swallowwort; Swallow wort\nFen orchid; Fen orchis\nViolet-flowered petunia; Petunia integrifolia\nBladder campion; Silene uniflora; Silene vulgaris\nWhite campion; Evening lychnis; Bladder campion; Silene latifolia; Lychnis alba\nRed campion; Red bird's eye; Silene dioica; Lychnis dioica\nMoss campion; Silene acaulis\nShort-spurred fragrant orchid; Gymnadenia odoratissima\nCommon lady's-slipper; Showy lady's-slipper; Showy lady slipper; Cypripedium reginae; Cypripedium album\nShowy sunflower; Helianthus laetiflorus\nRue anemone; Anemonella thalictroides\nCanada anemone; Anemone Canadensis\nAlpine anemone; Mountain anemone; Anemone tetonensis\nGolden calla\nPink calla; Zantedeschia rehmanii\nChina aster\nWillow aster\nWestern silvery aster\nStarved aster; Calico aster\nSouthern aster\nSmooth aster\nSmall white aster\nRush aster\nPerennial salt marsh aster\nLate purple aster\nFlat-topped white aster\nEastern silvery aster\nBog aster\nAzure aster\nAromatic aster\nAnnual salt-marsh aster\nPrairie aster; Aster turbinellis\nSea aster; Sea starwort; Aster tripolium\nMichaelmas daisy; New York aster; Aster novi-belgii\nNew England aster; Aster novae-angliae\nStiff aster; Aster linarifolius\nWhite prairie aster; Aster falcatus\nHeath aster; Aster ericoides; Aster arenosus\nBushy aster; Aster dumosus\nWhite wood aster; Aster divaricatus\nScarlet lychnis; Maltese cross; Lychins chalcedonica\nRed valerian; French honeysuckle; Centranthus ruber\nKingfisher daisy; Felicia bergeriana\nRex begonia; King begonia; Painted-leaf begonia; Beefsteak geranium; Begonia rex\nFrench marigold; Tagetes patula\nAfrican marigold; Big marigold; Aztec marigold; Tagetes erecta\nCape marigold; Sun marigold; Star of the veldt\nCorn marigold; Field marigold; Chrysanthemum segetum\nCommon marigold; Ruddles; Scotch marigold; Calendula officinalis\nPyrenees daisy; Leucanthemum lacustre; Chrysanthemum lacustre\nCommon valerian; Garden heliotrope\nCrested coral root\nCalceolaria; Slipperwort\nWax begonia; Begonia semperflorens\nStar begonia; Star-leaf begonia; Begonia heracleifolia\nBeefsteak begonia; Kidney begonia; Begonia erythrophylla; Begonia feastii\nGrape-leaf begonia; Maple-leaf begonia; Begonia dregei\nAngel-wing begonia; Begonia cocchinea\nChristmas begonia; Blooming-fool begonia; Begonia cheimantha\nFibrous-rooted begonia\nCymbid; Cymbidium\nIndian crocus\nPrairie white-fringed orchid; Platanthera leucophea\nPurple-fringed orchid; Purple-fringed orchis; Habenaria psycodes\nWhite fringed orchis; White fringed orchid; Habenaria albiflora\nLittle golden zinnia; Zinnia grandiflora\nWhite zinnia; Zinnia acerosa\nStokes' aster; Cornflower aster; Stokesia laevis\nPurple-stemmed aster\nCrooked-stemmed aster\nFringed pink; Dianthus supurbus\nAgueweed; Five-flowered gentian; Stiff gentian; Gentianella quinquefolia\nMoccasin flower; Nerveroot; Cypripedium acaule\nUpland white aster; Aster ptarmicoides\nGlobe amaranth; Bachelor's button; Gomphrena globosa\nRocket larkspur; Consolida ambigua; Delphinium ajacis\nMediterranean snapdragon; Antirrhinum majus\nWhite snapdragon; Antirrhinum coulterianum\nCalifornia bluebell; Whitlavia; Phacelia minor; Phacelia whitlavia; Phacelia campanularia\nScrew augur; Spiranthes cernua\nRound-leaved rein orchid\nRattlesnake plantain; Helleborine\nShowy orchis; Purple orchis; Purple-hooded orchis; Orchis spectabilis\nNarrow-leaved white-topped aster\nBarberton daisy; Transvaal daisy; Gerbera jamesonii\nWavy-leaved aster\nRough-leaved aster\nArrow leaved aster\nLarge-leaved aster; Aster macrophyllus\nHeart-leaved aster; Aster cordifolius\nCommon ageratum; Ageratum houstonianum\nSnowdrop anemone; Snowdrop windflower; Anemone sylvestris\nThyme-leaved speedwell; Veronica serpyllifolia\nPurslane speedwell; Veronica peregrina\nCommon speedwell; Gypsyweed; Veronica officinalis\nGermander speedwell; Bird's eye; Veronica chamaedrys\nCorn speedwell; Veronica arvensis\nField speedwell; Veronica agrestis\nBlue toadflax; Old-field toadflax\nGerardia\nYellow twining snapdragon; Antirrhinum filipes\nFiddleneck; Phacelia tanacetifolia\nField scabious; Scabiosa arvensis\nCommelina\nWandflower; Sparaxis tricolor\nSocotra begonia; Begonia socotrana\nRhizomatous begonia\nHybrid tuberous begonia; Begonia tuberhybrida\nSpurred gentian\nTufted gentian; Gentianopsis holopetala; Gentiana holopetala\nGentianopsid procera; Gentiana procera\nGentianopsis detonsa; Gentiana detonsa\nGentianopsis crinita; Gentiana crinita\nFelwort; Gentianella amarella\nStriped gentian; Gentiana villosa\nSoapwort gentian; Gentiana saponaria\nMarsh gentian; Calathian violet; Gentiana pneumonanthe\nGreat yellow gentian; Gentiana lutea\nClosed gentian; Blind gentian; Gentiana clausa; Bottle gentian\nExplorer's gentian; Gentiana calycosa\nGentianella\nSlender centaury\nBroad leaved centaury\nSeaside centaury\nTufted centaury; Centaurium scilloides\nLesser centaury; Centaurium minus\nRosita\nOconee bells; Shortia galacifolia\nSowbread; Cyclamen hederifolium; Cyclamen neopolitanum\nStelis\nStanhopea\nEuropean ladies' tresses\nWestern ladies' tresses\nHooded ladies' tresses; Spiranthes romanzoffiana\nSobralia\nFoxtail orchid\nPsychopsis papilio; Oncidium papilio\nPsychopsis krameriana; Oncidium papilio kramerianum\nPogonia\nPleurothallis\nPhaius\nVenus' slipper; Venus's slipper; Venus's shoe\nOdontoglossum\nMaxillaria\nMasdevallia\nGreen adder's mouth; Malaxis-unifolia; Malaxis ophioglossoides\nTwayblade\nLesser twayblade\nBroad-leaved twayblade; Listera convallarioides\nLiparis\nLaelia\nElegant Habenaria; Habenaria elegans\nPurple fringeless orchid; Purple fringeless orchis; Habenaria peramoena\nEpipactis helleborine\nEpidendron\nDisa\nDendrobium\nMountain lady's slipper; Cypripedium montanum\nClustered lady's slipper; Cypripedium fasciculatum\nCalifornia lady's slipper; Cypripedium californicum\nLarge yellow lady's slipper; Cypripedium calceolus pubescens\nRam's-head; Ram's-head lady's slipper; Cypripedium arietinum\nCypripedia\nCoelogyne\nRed helleborine; Cephalanthera rubra\nCattleya\nCalanthe\nBrassavola\nBletilla striata; Bletia striata\nBletia\nAngrecum\nAerides\nBartonia; Mentzelia lindleyi\nXeranthemum\nUrsinia\nFlorest's cineraria\nCineraria; Pericallis cruenta; Senecio cruentus\nLindheimera texana\nMaximilian's sunflower; Helianthus maximilianii\nCudweed; Filago\nHerba impia; Filago germanica\nCosmea\nBlue succory; Cupid's dart; Catananche caerulea\nTradescant's aster\nSchreiber's aster\nPanicled aster\nShort's aster; Aster shortii\nWhorled aster; Aster acuminatus\nGravelweed; Verbesina helianthoides\nImmortelle; Xeranthemum annuum\nChafeweed; Wood cudweed; Gnaphalium sylvaticum\nRosinweed; Silphium laciniatum\nCorydalis\nCreamcups\nSchizopetalon; Schizopetalon walkeri\nGillyflower\nBrompton stock; Matthiola incana\nMalcolm stock\nHeliophila\nMountain four o'clock; Mirabilis oblongifolia\nDesert four o'clock; Colorado four o'clock; Maravilla; Mirabilis multiflora\nSweet four o'clock; Maravilla; Mirabilis longiflora\nCalifornia four o'clock; Mirabilis laevis; Mirabilis californica\nUmbrellawort\nCowherb; Vaccaria hispanica; Saponaria vaccaria\nSilene caroliniana\nSandwort; Moehringia mucosa; Moehringia lateriflora\nBaby's breath; Babies'-breath; Gypsophila paniculata\nThyme-leaved sandwort\nRock sandwort; Arenaria stricta\nSeabeach sandwort; Arenaria peploides\nPine-barren sandwort; Longroot; Arenaria caroliniana\nGranny's bonnets; Aquilegia vulgaris\nVirginia thimbleweed; Anemone virginiana\nLongheaded thimbleweed; Anemone riparia\nPheasant's-eye; Adonis annua\nLesser celandine; Pilewort; Ranunculus ficaria"},{"id":"dog_breeds","cat":"Animals & Nature","q":"Name a dog breed","level":2,"a":"Golden Retriever; Golden retriever\nLabrador Retriever; Labrador; Lab; Labrador retriever\nGerman Shepherd; Alsatian; German shepherd; German shepherd dog; German police dog\nPoodle\nBulldog; English Bulldog\nChihuahua\nBeagle\nPug; Pug-dog\nHusky; Siberian Husky\nDachshund; Wiener Dog; Sausage Dog\nCorgi; Welsh Corgi; Pembroke Welsh Corgi\nPit Bull; Pitbull; American Pit Bull Terrier\nRottweiler\nFrench Bulldog; Frenchie; French bulldog\nBorder Collie; Border collie\nBoxer\nShih Tzu; Shih-Tzu\nYorkshire Terrier; Yorkie; Yorkshire terrier\nGreat Dane\nDoberman; Doberman Pinscher; Doberman pinscher\nPomeranian\nDalmatian\nAustralian Shepherd; Aussie\nMaltese\nShiba Inu\nBernese Mountain Dog; Bernese mountain dog\nSaint Bernard; St Bernard\nCocker Spaniel\nGreyhound\nCollie; Rough Collie\nBichon Frise\nJack Russell Terrier; Jack Russell\nBoston Terrier\nChow Chow; Chow chow\nAkita\nSamoyed; Samoyede\nBloodhound; Sleuthhound\nBasset Hound\nMalamute; Alaskan Malamute; Malemute; Alaskan malamute\nNewfoundland; Newfoundland dog\nMastiff\nCavalier King Charles Spaniel; Cavalier\nSchnauzer; Miniature Schnauzer\nShetland Sheepdog; Sheltie; Shetland sheepdog; Shetland sheep dog; Shetland\nGoldendoodle\nLabradoodle\nCockapoo\nWeimaraner\nVizsla; Hungarian pointer\nPointer; German Shorthaired Pointer\nWhippet\nAfghan Hound; Afghan hound; Afghan\nIrish Setter; Irish setter; Red setter\nEnglish Setter; English setter\nSpringer Spaniel; English Springer Spaniel\nBull Terrier\nWest Highland Terrier; Westie; West Highland White Terrier\nScottish Terrier; Scottie\nCane Corso\nGreat Pyrenees\nLhasa Apso\nHavanese\nPapillon\nShar Pei\nPekingese\nMiniature Pinscher; Min Pin; Miniature pinscher\nRhodesian Ridgeback; Rhodesian ridgeback\nBullmastiff\nOld English Sheepdog; Old English sheepdog; Bobtail\nAiredale Terrier; Airedale\nAustralian Cattle Dog; Blue Heeler; Heeler; Cattle dog; Red heeler\nBelgian Malinois; Malinois\nStaffordshire Bull Terrier; Staffy\nAmerican Staffordshire Terrier; American Staffordshire terrier; Staffordshire terrier; American pit bull terrier; Pit bull terrier\nItalian Greyhound; Italian greyhound\nBasenji @trap\nBichon\nChinese Crested\nBrittany; Brittany Spaniel\nWolfhound; Irish Wolfhound\nBorzoi; Russian wolfhound\nSaluki; Gazelle hound\nLeonberger\nBernedoodle\nMaltipoo\nPuggle\nSchnoodle\nYorkipoo\nPomsky\nChiweenie\nMorkie\nKeeshond\nNorwegian Elkhound; Norwegian elkhound; Elkhound\nFinnish Spitz\nAlaskan Klee Kai\nAmerican Eskimo Dog\nJapanese Chin\nTibetan Mastiff; Tibetan mastiff\nTibetan Terrier; Tibetan terrier; Chrysanthemum dog\nTibetan Spaniel\nChesapeake Bay Retriever; Chesapeake Bay retriever\nFlat-Coated Retriever; Flat-coated retriever\nNova Scotia Duck Tolling Retriever; Toller\nCurly-Coated Retriever; Curly-coated retriever\nPortuguese Water Dog\nSpanish Water Dog\nLagotto Romagnolo\nBouvier des Flandres; Bouviers des Flandres\nBriard\nAnatolian Shepherd\nKangal\nKomondor @trap\nPuli @trap\nKuvasz\nDogo Argentino\nFila Brasileiro\nPresa Canario\nNeapolitan Mastiff\nEnglish Mastiff\nDogue de Bordeaux; French Mastiff\nBoerboel\nBlack Russian Terrier\nGiant Schnauzer; Giant schnauzer\nStandard Schnauzer; Standard schnauzer\nAffenpinscher; Monkey pinscher; Monkey dog\nBrussels Griffon\nToy Poodle; Toy poodle\nMiniature Poodle; Miniature poodle\nStandard Poodle; Standard poodle\nCoton de Tulear\nBolognese\nLowchen\nSilky Terrier; Silky terrier; Sydney silky\nCairn Terrier\nNorfolk Terrier; Norfolk terrier\nNorwich Terrier; Norwich terrier\nBorder Terrier; Border terrier\nBedlington Terrier; Bedlington terrier\nDandie Dinmont Terrier\nSkye Terrier\nSealyham Terrier; Sealyham terrier; Sealyham\nWelsh Terrier\nLakeland Terrier; Lakeland terrier\nKerry Blue Terrier; Kerry blue terrier\nSoft Coated Wheaten Terrier; Wheaten Terrier; Soft-coated wheaten terrier\nIrish Terrier; Irish terrier\nFox Terrier; Wire Fox Terrier\nSmooth Fox Terrier\nRat Terrier\nParson Russell Terrier\nManchester Terrier\nPatterdale Terrier\nToy Fox Terrier\nCardigan Welsh Corgi\nAustralian Kelpie; Kelpie\nBearded Collie\nSmooth Collie\nBelgian Tervuren\nBelgian Sheepdog; Groenendael\nDutch Shepherd\nBeauceron\nPolish Lowland Sheepdog\nIcelandic Sheepdog\nSwedish Vallhund\nEntlebucher Mountain Dog\nAppenzeller\nGreater Swiss Mountain Dog; Greater Swiss Mountain dog\nPyrenean Shepherd\nCatahoula Leopard Dog; Catahoula\nPlott Hound; Plott hound\nBluetick Coonhound\nRedbone Coonhound\nBlack and Tan Coonhound; Black-and-tan coonhound\nTreeing Walker Coonhound; Treeing walker; Walker hound\nAmerican Foxhound; American foxhound\nEnglish Foxhound; English foxhound\nHarrier\nOtterhound; Otter hound\nPetit Basset Griffon Vendeen\nGrand Basset Griffon Vendeen\nPharaoh Hound\nIbizan Hound; Ibizan hound; Ibizan Podenco\nSloughi\nAzawakh\nScottish Deerhound; Deerhound; Scottish deerhound\nLurcher\nGalgo Espanol\nCirneco dell'Etna\nThai Ridgeback\nXoloitzcuintli; Xolo; Mexican Hairless @trap\nPeruvian Inca Orchid\nAmerican Hairless Terrier\nChinook\nCanaan Dog\nCarolina Dog\nNew Guinea Singing Dog\nJindo\nKai Ken\nKishu Ken\nShikoku\nHokkaido\nTosa\nKorean Jindo\nGordon Setter; Gordon setter\nIrish Red and White Setter\nEnglish Pointer\nGerman Wirehaired Pointer\nWirehaired Pointing Griffon\nSpinone Italiano\nBracco Italiano\nSmall Munsterlander\nLarge Munsterlander\nPudelpointer\nStabyhoun\nDrentsche Patrijshond\nField Spaniel; Field spaniel\nSussex Spaniel; Sussex spaniel\nClumber Spaniel\nWelsh Springer Spaniel; Welsh springer spaniel\nBoykin Spaniel\nAmerican Water Spaniel; American water spaniel\nIrish Water Spaniel; Irish water spaniel\nEnglish Toy Spaniel\nKooikerhondje\nSchipperke\nNorwegian Lundehund\nNorwegian Buhund\nKarelian Bear Dog\nLaika\nVolpino Italiano\nGerman Spitz\nJapanese Spitz\nEurasier\nCesky Terrier\nGlen of Imaal Terrier\nJagdterrier\nRussian Toy\nPrague Ratter\nChinese Shar-Pei\nShih Poo\nAussiedoodle\nSheepadoodle\nCavapoo\nCoonhound; Black and tan coonhound\nMixed breed; Mutt; Mongrel; Heinz 57\nPolice dog\nSeeing Eye dog\nAttack dog\nPuppy\nBird dog\nHearing dog\nPariah dog; Pye-dog; Pie-dog\nBoston bull; Boston terrier\nPooch; Doggie; Doggy; Barker\nSausage dog; Sausage hound\nScotch terrier; Scottish terrier; Scottie\nEskimo dog; Husky\nWalker hound; Walker foxhound\nSeizure-alert dog\nLarge poodle\nToy Manchester; Toy Manchester terrier\nCardigan; Cardigan Welsh corgi\nPembroke; Pembroke Welsh corgi\nEnglish springer; English springer spaniel\nLapdog\nBasset; Basset hound\nWest Highland white terrier\nAustralian terrier\nToy terrier\nKing Charles spaniel\nJapanese spaniel\nMaltese dog; Maltese terrier; Maltese\nSiberian husky\nLiver-spotted dalmatian\nMexican hairless\nKelpie\nPekinese; Pekingese; Peke\nGerman short-haired pointer\nCairn; Cairn terrier\nWire-haired fox terrier\nSmooth-haired fox terrier\nMiniature schnauzer\nGriffon; Wire-haired pointing griffon\nBull mastiff\nRedbone\nBluetick\nBlenheim spaniel\nFeist; Fice\nIrish wolfhound\nBrabancon griffon\nLeonberg\nEntleBucher\nMalinois\nGroenendael\nHousedog\nClumber; Clumber spaniel\nBrittany spaniel\nLhasa; Lhasa apso\nDandie Dinmont; Dandie Dinmont terrier\nStaffordshire bullterrier; Staffordshire bull terrier\nStaghound\nCoondog\nBoarhound\nCourser"},{"id":"sea_creatures","cat":"Animals & Nature","q":"Name a sea creature","level":1,"a":"Shark\nFish\nWhale\nDolphin\nOctopus\nJellyfish\nStarfish; Sea star\nBrittle Star\nSand Dollar\nCrab\nLobster\nShrimp\nMantis Shrimp\nPrawn\nSeahorse\nSea turtle; Turtle\nLeatherback Turtle\nSquid\nClownfish\nStingray; Ray\nManta ray\nEagle Ray\nSkate\nSawfish\nEel; Moray eel\nElectric Eel\nSeal\nSea lion\nWalrus\nOrca\nBlue whale\nHumpback whale\nSperm Whale\nNarwhal\nGray Whale\nPilot Whale\nBottlenose Dolphin\nPorpoise\nBeluga; Beluga Whale\nManatee\nDugong\nSea urchin\nSea cucumber\nCoral\nClam\nGiant Clam\nOyster\nMussel\nScallop\nConch\nSea Snail\nWhelk\nLimpet\nAbalone\nCockle\nSea anemone\nBarracuda\nTuna\nSwordfish\nMarlin\nSailfish\nPufferfish; Blowfish\nCopepod\nSea Spider\nComb Jelly\nSea Squirt\nChiton\nCone Snail\nPeriwinkle\nWolffish\nSculpin\nMonkfish\nTurbot\nSole\nPollock\nCrinoid; Sea Lily\nFeather Star\nAngelfish\nButterflyfish\nTang; Blue tang\nLionfish\nStonefish\nAnglerfish\nHammerhead shark\nGreat white shark\nWhale shark\nNurse Shark\nTiger shark\nBull Shark\nMegalodon\nChimaera; Ghost Shark\nThresher Shark\nLemon Shark\nReef Shark\nLeopard Shark\nWobbegong\nSaltwater Crocodile\nMarine Iguana\nElephant Seal\nLeopard Seal\nHarbor Seal\nMinke Whale\nFin Whale\nRight Whale\nBowhead Whale\nBeaked Whale\nCowfish\nBoxfish\nTrumpetfish\nWrasse\nGoby\nMandarinfish\nTarpon\nSea otter\nPenguin\nCrayfish\nYeti Crab\nPelican\nSeagull\nPuffin\nHermit crab\nHorseshoe crab\nSpider Crab\nBlue Crab\nFiddler Crab\nKing crab\nKrill\nBarnacle\nPlankton\nSea slug; Nudibranch\nSea Hare\nSea snake\nCuttlefish\nNautilus\nGiant squid\nColossal Squid\nPortuguese man o' war; Man o' War\nMoon Jelly\nBox jellyfish\nSea sponge; Sponge\nSea dragon; Leafy sea dragon\nPipefish\nFlounder\nHalibut\nCod\nHaddock\nSalmon\nMackerel\nHerring\nSardine\nAnchovy\nSea Bass\nGrouper\nSnapper\nMahi-mahi\nSunfish; Mola mola\nRemora\nLamprey\nHagfish\nFlying fish\nParrotfish\nTriggerfish\nGoblin shark\nBasking Shark\nMako Shark\nFrilled shark\nVampire squid\nGulper eel\nDumbo octopus\nMimic Octopus\nBlue-ringed Octopus\nTube Worm\nSea Worm; Marine Worm\nBobbit Worm\nSea Pig\nChristmas Tree Worm\nBlobfish\nCoelacanth\nOarfish\nViperfish\nLanternfish\nHatchetfish\nDragonfish\nIsopod; Giant Isopod\nAxolotl\nKraken\nMermaid"},{"id":"farm_animals","cat":"Animals & Nature","q":"Name a farm animal","level":1,"a":"Cow\nPig\nChicken\nHorse\nSheep\nGoat\nDuck\nTurkey\nDonkey\nRooster\nHen\nLamb\nCalf\nPiglet\nChick\nGoose\nBull\nLlama\nAlpaca\nRabbit; Bunny\nDog\nCat\nMule\nPony\nOx\nOxen\nBarn cat\nSheepdog\nBorder collie\nMouse\nRat\nPeacock\nGuinea fowl\nGuinea Hen\nQuail\nPheasant\nPigeon\nDove\nEmu\nOstrich\nBuffalo\nWater buffalo\nBison\nYak\nCamel\nReindeer\nDeer\nElk\nBee; Honeybee\nWorm; Earthworm\nSnail\nFish\nCatfish\nTilapia\nTrout\nSalmon\nFoal\nFilly\nColt\nStallion\nMare\nEwe\nRam\nBilly goat\nDraft Horse\nNanny goat\nKid\nHeifer\nSteer\nSow\nBoar\nHog\nGilt\nBarrow\nGander\nDrake\nSwan\nSilkworm\nDuckling\nGosling\nPoult\nKitten\nPuppy\nFrog\nBarn Swallow\nLobster\nCrayfish\nCapon\nPullet\nBantam; Bantam Chicken\nRhea\nPartridge\nSilkie\nHolstein; Holstein Cow\nDairy Cow\nJersey cow\nAngus; Angus Cow\nHereford\nLonghorn\nCrickets; Cricket\nMealworm\nGreat Pyrenees\nHighland cow\nClydesdale\nShetland pony\nMerino\nPygmy goat\nPotbellied pig\nBerkshire pig\nRhode Island Red\nLeghorn\nMuscovy duck\nPekin duck\nZebu\nWatusi\nGuinea pig\nFerret\nChinchilla\nMink\nFox\nAlligator\nShrimp\nOyster\nHinny\nCria\nBarn owl\nSwallow\nCrow"},{"id":"zoo_animals","cat":"Animals & Nature","q":"Name an animal you'd see at the zoo","level":1,"a":"Lion\nElephant\nGiraffe\nMonkey\nTiger\nZebra\nPenguin\nBear\nGorilla\nPanda; Giant panda\nHippo; Hippopotamus\nPygmy Hippo\nRhino; Rhinoceros\nKangaroo\nKoala\nPolar bear\nGrizzly Bear\nBrown Bear\nBlack Bear\nSun Bear\nSloth Bear\nFlamingo\nSeal\nSea lion\nWalrus\nDolphin\nChimpanzee; Chimp\nOrangutan\nBonobo\nCrocodile\nAlligator\nSnake\nCheetah\nLeopard\nJaguar\nPanther; Black Panther\nWhite Tiger\nWolf\nFox\nOtter\nMeerkat\nMongoose\nLemur\nRing-tailed Lemur\nSloth\nCamel\nOstrich\nPeacock\nParrot\nMacaw\nToucan\nRed panda; Red\nBaboon\nHyena\nWarthog\nAntelope\nGazelle\nImpala\nBison\nBuffalo\nMoose\nReindeer\nElk\nDeer\nLlama\nAlpaca\nTortoise\nGiant Tortoise\nTurtle\nKomodo dragon\nIguana\nChameleon\nGecko\nPython\nBoa constrictor\nAnaconda\nCobra\nRattlesnake\nLizard\nBat\nFruit Bat\nOwl\nEagle\nBald Eagle\nVulture\nCondor\nHawk\nFalcon\nPelican\nStork\nCrane\nHeron\nIbis\nSpoonbill\nSwan\nDuck\nKookaburra\nCockatoo\nHornbill\nSecretary Bird\nShoebill\nKiwi\nEmu\nCassowary\nTapir\nOkapi\nAnteater\nGiant Anteater\nArmadillo\nPorcupine\nCapybara\nWallaby\nWombat\nPlatypus\nEchidna\nDingo\nWolverine\nBadger\nHoney Badger\nRaccoon\nSkunk\nBeaver\nPrairie Dog\nGoat\nSheep\nPig\nSnow leopard\nPuma; Cougar; Mountain lion\nLynx\nBobcat\nOcelot\nServal\nCaracal\nClouded Leopard\nFennec fox\nManed Wolf\nArctic fox; Arctic\nAfrican Wild Dog\nRed fox\nGibbon\nMandrill\nSpider monkey\nHowler monkey\nCapuchin\nTamarin\nMarmoset\nAardvark\nPangolin\nBinturong\nKinkajou\nApe\nDonkey\nRabbit\nGuinea Pig\nCoati\nFossa\nCivet\nBongo\nKudu\nOryx\nWildebeest\nYak\nMusk ox\nMuntjac\nBabirusa\nPeccary\nRed River Hog\nGaur\nManatee\nHedgehog\nAye-aye\nLoris; Slow Loris\nBushbaby\nGharial\nCaiman\nCoyote\nHorse\nPrzewalski's Horse\nLiger\nFerret\nPony\nMacaque\nSnow Monkey\nColobus Monkey\nSquirrel Monkey\nSiamang\nEland\nAddax\nIbex\nMarkhor\nBighorn Sheep\nMountain Goat\nGila monster\nAxolotl\nPoison dart frog\nTarantula\nScorpion\nButterfly\nStingray\nOctopus\nFish\nJellyfish\nSpider\nShark"},{"id":"jungle_animals","cat":"Animals & Nature","q":"Name a jungle or rainforest animal","level":2,"a":"Monkey\nBear\nTiger\nLion\nJaguar\nGorilla\nSnake\nParrot\nToucan\nSloth\nLeopard\nPanther; Black Panther\nOrangutan\nChimpanzee; Chimp\nFrog; Poison dart frog\nToad\nPython\nAnaconda\nBoa constrictor\nGreen Anaconda\nCrocodile\nAlligator\nElephant\nMacaw\nScarlet Macaw\nChameleon\nIguana\nGecko\nLizard\nSpider monkey\nCapuchin Monkey\nSquirrel Monkey\nHowler monkey\nCapuchin\nLemur\nTapir\nAnteater\nTamandua\nArmadillo\nCapybara\nPiranha\nBat\nFruit bat\nFlying Fox\nVampire bat\nButterfly\nMorpho butterfly\nTarantula\nAnt\nLeafcutter ant\nBullet ant\nArmy ant\nBeetle\nRhinoceros beetle\nHercules beetle\nStick insect\nPraying mantis\nCentipede\nMillipede\nScorpion\nHummingbird\nCockatoo\nParakeet\nHornbill\nBird of paradise\nQuetzal\nHarpy eagle\nOwl\nVulture\nCassowary\nPeacock\nKinkajou\nCoati\nOcelot\nMargay\nPuma\nClouded leopard\nLungfish\nPotoo\nMotmot\nTinamou\nCurassow\nDuiker\nBongo\nOkapi\nBonobo\nGibbon\nMandrill\nBaboon\nMacaque\nProboscis Monkey\nColobus\nTamarin\nGolden lion tamarin\nMarmoset\nTarsier\nAye-aye\nFossa\nMongoose\nPorcupine\nSlow loris\nPangolin\nBinturong\nSun bear\nSpectacled Bear\nSloth Bear\nRhino\nSumatran Rhino\nSumatran Tiger\nBengal Tiger\nPanda\nRed Panda\nWild Boar\nCivet\nRed-eyed tree frog; Tree frog\nGlass frog\nCicada\nFirefly\nTermite\nWoodpecker\nKingfisher\nCaecilian\nKomodo dragon\nBasilisk lizard\nFlying lizard\nFlying squirrel\nSugar Glider\nTree Kangaroo\nGiraffe\nZebra\nCheetah\nHyena\nKoala\nRat\nMouse\nWasp\nBee\nSnail\nFlying snake\nKing cobra\nGreen mamba\nGaboon viper\nFer-de-lance\nBushmaster\nCoral Snake\nEmerald tree boa\nCaiman\nRiver dolphin; Pink river dolphin\nManatee\nElectric eel\nArapaima\nGiant otter\nAgouti\nPaca\nJaguarundi\nBush Dog\nPeccary\nLeech\nHippo\nPygmy Hippo\nTurtle\nTortoise\nDeer\nBuffalo\nForest Elephant\nMosquito\nGlasswing butterfly\nAtlas moth\nGoliath birdeater\nSpider\nHoatzin"},{"id":"arctic_animals","cat":"Animals & Nature","q":"Name an Arctic or Antarctic animal","level":2,"a":"Polar bear\nPenguin\nSeal\nWalrus\nArctic fox\nRed Fox\nOwl\nEagle\nBald Eagle\nSnowy owl\nGoose\nOrca\nNarwhal\nBeluga; Beluga whale\nReindeer; Caribou\nEmperor penguin\nArctic hare\nMusk ox\nWolf; Arctic wolf\nWhale\nRight Whale\nDolphin\nPorpoise\nHumpback whale\nBlue whale\nBowhead whale\nPuffin\nLeopard seal\nElephant seal\nHarp seal\nRinged seal\nBearded seal\nWeddell seal\nFur seal\nSea lion\nKing penguin\nAdélie penguin; Adelie penguin\nChinstrap penguin\nGentoo penguin\nMacaroni penguin\nRockhopper penguin\nKrill\nLemming\nErmine; Stoat\nWeasel\nWolverine\nSnow goose\nCanada Goose\nAlbatross\nArctic tern\nPetrel\nSkua\nGull\nPtarmigan\nSnow bunting\nMosquito\nGyrfalcon\nSeagull\nIvory Gull\nRaven\nMoose\nDall sheep\nMountain goat\nLynx\nSnowshoe hare\nArctic ground squirrel\nVole\nArctic char\nArctic cod\nGreenland shark\nHalibut\nIcefish\nSea spider\nKing Crab\nCrab\nShrimp\nClam\nBrown Bear\nSea star\nJellyfish\nLion's Mane Jellyfish\nStarfish\nSquid\nColossal squid\nOctopus\nAntarctic toothfish\nSea urchin\nArctic woolly bear moth\nSnow flea\nSpringtail\nMidge\nFalcon\nPeregrine Falcon\nSeal Pup\nTardigrade\nHusky; Siberian Husky\nSled dog\nMalamute; Alaskan Malamute\nDog\nSalmon\nEider duck\nKing Eider\nLoon\nTundra swan\nSandpiper\nPlover\nSnow petrel\nCormorant\nKittiwake\nGuillemot\nAuk\nLittle auk\nMurre\nDovekie\nKodiak bear\nBlack Bear\nGrizzly bear\nSable\nMarten\nMink\nBumblebee; Arctic Bumblebee\nSheathbill\nFulmar\nPrion\nMuskrat\nBeaver\nOtter\nSea otter\nRabbit\nSteller sea lion\nHooded seal\nCrabeater seal\nRoss seal\nMinke whale\nSei whale\nFin whale\nSperm whale\nGray Whale\nMammoth; Woolly Mammoth\nElk\nWoolly rhino\nEider; Eider duck; King eider"},{"id":"nocturnal_animals","cat":"Animals & Nature","q":"Name a nocturnal animal","level":2,"a":"Owl\nBat\nRaccoon\nPossum; Opossum\nFox\nRed Fox\nSkunk\nHedgehog\nMoth\nLuna Moth\nFirefly; Lightning Bug\nCat\nMouse\nRat\nHamster\nCockroach; Roach\nMosquito\nTermite\nBed Bug\nWolf\nCoyote\nBadger\nArmadillo\nAnteater\nAardvark\nAardwolf\nKiwi\nSugar glider\nFlying squirrel\nLemur\nAye-aye\nSlow loris\nTarsier\nBush baby; Galago\nKinkajou\nRingtail\nPorcupine\nHyena\nLeopard\nJaguar\nLion\nTiger\nOcelot\nMargay\nBobcat\nLynx\nCougar\nWombat\nKoala\nQuoll\nBilby\nBandicoot\nPlatypus\nEchidna\nKangaroo\nWallaby\nPangolin\nCivet\nBinturong\nGenet\nMongoose\nHoney badger\nHippo; Hippopotamus\nFrog\nTree Frog\nToad\nCane Toad\nSalamander\nAxolotl\nNewt\nGecko\nLeopard Gecko\nCrested Gecko\nTokay Gecko\nSnake\nBall Python\nCorn Snake\nKing Snake\nRattlesnake\nKrait\nCopperhead\nGila Monster\nCrocodile\nAlligator\nCaiman\nScorpion\nSpider\nTarantula\nWolf Spider\nBlack Widow\nCricket\nKatydid\nCicada\nBeetle\nDung Beetle\nJune Bug\nEarwig\nCentipede\nMillipede\nSlug\nSnail\nWorm; Nightcrawler; Earthworm\nCrab\nHermit Crab\nCoconut Crab\nLobster\nCrayfish\nOctopus\nSquid\nEel\nRabbit\nCatfish\nShark\nMoray Eel\nAnglerfish\nNightjar\nWhip-poor-will\nFrogmouth; Tawny Frogmouth\nNighthawk\nNightingale\nPotoo\nNight heron\nKakapo\nBarn owl\nSnowy owl\nScreech Owl\nGreat horned owl\nVampire bat\nFruit bat\nFlying Fox\nVole\nShrew\nDeer Mouse\nKangaroo Rat\nJerboa\nDormouse\nMole\nGerbil\nChinchilla\nFerret\nPolecat\nMink\nWolverine\nNumbat\nBrushtail Possum\nCuscus\nPotoroo\nBettong\nWeasel\nStoat\nMarten\nBeaver\nOtter\nDeer\nMoose\nBear\nElk\nFennec fox\nRed panda\nTapir\nCapybara\nGlow worm\nNight monkey; Owl monkey\nBlack-footed Ferret\nElephant\nRhino\nWild Boar\nServal\nCaracal\nSand Cat\nClouded Leopard\nJackal\nDingo\nSilkworm Moth\nWoodlouse"},{"id":"forest_animals","cat":"Animals & Nature","q":"Name a forest or woodland animal","level":1,"a":"Deer\nBear\nSquirrel\nFox\nOwl\nRabbit; Bunny\nRaccoon\nWolf\nGray Wolf\nChipmunk\nSkunk\nMoose\nElk\nBeaver\nPorcupine\nBadger\nHedgehog\nWoodpecker\nPileated Woodpecker\nOpossum; Possum\nBobcat\nLynx\nCougar; Mountain Lion\nBlack bear\nGrizzly bear\nBrown bear\nRed fox\nGray fox\nCoyote\nWeasel\nStoat\nErmine\nMink\nMarten\nFisher\nWolverine\nOtter\nMole\nShrew\nVole\nMouse\nField mouse\nRat\nBat\nFlying squirrel\nRed squirrel\nGray squirrel\nHare\nSnowshoe hare\nDragonfly\nDuck\nMuskrat\nWoodrat\nPolecat\nWild boar\nTurkey; Wild Turkey\nPheasant\nGrouse\nQuail\nCuckoo\nBlue jay\nCardinal\nRobin\nSparrow\nFinch\nCrow\nRaven\nMagpie\nJay\nHawk\nEagle\nBald Eagle\nFalcon\nGreat horned owl\nTawny Owl\nBarn owl\nBarred owl\nSnowy owl\nChickadee\nNuthatch\nWren\nThrush\nWarbler\nHummingbird\nDove\nPigeon\nNightingale\nSnake\nGarter snake\nRattlesnake\nCopperhead\nRat Snake\nBlack Snake\nFrog\nTree Frog\nWood Frog\nToad\nSalamander\nNewt\nTurtle\nBox turtle\nTortoise\nLizard\nSnail\nSlug\nBanana Slug\nWorm; Earthworm\nAnt\nCarpenter Ant\nBeetle\nStag Beetle\nSpider\nButterfly\nMoth\nFirefly\nCricket\nCicada\nBee\nWasp\nHornet\nTick\nMosquito\nFly\nCaterpillar\nCentipede\nMillipede\nLadybug\nTermite\nMantis\nWoodlouse\nPanda\nRed Panda\nMonkey\nTiger\nLeopard\nDormouse\nPine marten\nRed deer\nMuntjac\nBird\nKoala\nGnat\nVulture\nRoe deer\nFallow deer\nWhite-tailed deer\nFawn\nStag\nDoe\nBuck\nBison\nCaribou; Reindeer\nWoodcock; Groundhog\nMarmot\nKingfisher\nGoldfinch\nTitmouse\nBlue Tit\nJunco\nOriole\nTanager\nSasquatch; Bigfoot\nRingtail\nCivet\nSable\nGrasshopper\nKatydid\nCapercaillie"},{"id":"pet_kinds","cat":"Animals & Nature","q":"Name an animal people keep as a pet","level":1,"a":"Dog\nCat\nFish; Goldfish\nHamster\nRabbit; Bunny\nBird\nParrot\nGuinea pig\nTurtle\nSnake\nLizard\nHorse\nMouse\nRat\nFerret\nGerbil\nChinchilla\nHedgehog\nBearded dragon\nGecko; Leopard gecko\nCrested Gecko\nBudgie; Parakeet; Budgerigar\nCanary\nCockatiel\nCockatoo\nLovebird\nFinch\nPigeon\nDove\nChicken\nDuck\nGoat\nPygmy Goat\nPig\nMini pig\nPotbellied pig\nPony\nDonkey\nMule\nLlama\nAlpaca\nCow\nSheep\nTortoise\nIguana\nChameleon\nAnole\nBall python\nGarter Snake\nCorn snake\nKing Snake\nBoa; Boa Constrictor\nTarantula\nSpider\nScorpion\nHermit crab\nFrog\nTree Frog\nPacman Frog\nToad\nAxolotl\nNewt\nSalamander\nBetta fish\nGuppy\nKoi\nAngelfish\nClownfish\nPufferfish\nPiranha\nTetra\nMolly\nCichlid\nPlaty\nPleco\nUromastyx\nZebra Finch\nLory\nQuaker Parrot\nAmazon Parrot\nOscar\nCatfish\nShrimp\nSnail\nStarfish\nSea monkeys\nTriops\nTadpole\nOpossum; Possum\nPrairie Dog\nJerboa\nDormouse\nMealworm\nAnt farm; Ant\nCockroach; Hissing Cockroach\nCricket\nCaterpillar\nStick insect\nPraying mantis\nBeetle\nButterfly\nWorm\nLadybug\nBee\nSugar glider\nDegu\nSkunk\nMonitor Lizard\nTegu\nRaccoon\nSquirrel\nFlying Squirrel\nChipmunk\nFox\nFennec Fox\nCapybara\nOtter\nSloth\nLemur\nWallaby\nKangaroo\nKinkajou\nBobcat\nOcelot\nLion\nReindeer\nCamel\nServal\nSavannah Cat\nWolf Dog; Wolfdog\nTiger\nOwl\nHawk\nFalcon\nRaven\nCrow\nMynah; Myna\nToucan\nBengal cat\nMonkey\nCapuchin Monkey\nMarmoset\nMacaw\nAfrican grey\nConure\nQuail\nTurkey\nPeacock\nEmu\nPuppy\nKitten\nGoose\nTamagotchi\nPet rock\nFurby\nNintendogs\nPou\nWebkinz\nNeopet\nChia Pet\nSea horse\nJellyfish\nOctopus\nShark\nEel\nCrayfish\nMillipede\nCentipede\nSlug\nIsopods; Pill Bug\nAlligator\nCaiman\nCoati"},{"id":"spotted_striped","cat":"Animals & Nature","q":"Name an animal with spots or stripes","level":2,"a":"Zebra\nTiger\nLeopard\nCheetah\nGiraffe\nDalmatian\nLadybug\nJaguar\nSkunk\nRacerunner\nWhiptail\nTegu\nRaccoon\nBee; Bumblebee; Honeybee\nClownfish\nSnake\nChipmunk\nHyena\nCow\nHolstein; Dairy Cow\nDeer; Fawn\nFallow Deer\nOkapi\nSnow leopard\nOcelot\nServal\nLemur\nRed Panda\nCoati\nTabby cat; Cat\nBengal cat\nDog\nAppaloosa\nPinto horse\nPig\nFrog\nLeopard Frog\nPoison dart frog\nTree Frog\nToad\nSalamander\nSpotted Salamander\nFire salamander\nNewt\nTurtle\nSpotted Turtle\nGecko\nLizard\nChameleon\nGila Monster\nKomodo Dragon\nLeopard gecko\nCoral snake\nKing snake\nMilk snake\nGarter snake\nCorn snake\nPython\nBall Python\nAnaconda\nKrait\nStriped bass\nPerch\nTiger shark\nWhale shark\nZebra shark\nEagle Ray\nLeopard shark\nSpotted eagle ray\nStingray\nManta Ray\nMoray eel\nAngelfish\nButterflyfish\nLionfish\nZebrafish\nTiger barb\nPufferfish\nTrout; Rainbow Trout\nBrook Trout\nSalmon\nKoi\nWasp\nHornet\nYellow jacket\nMonarch butterfly\nCaterpillar\nMonarch Caterpillar\nZebra Swallowtail\nMosquito\nTiger moth\nBeetle\nPotato Beetle; Colorado Potato Beetle\nSpider\nZebra Spider\nSpotted owl; Owl\nBarred Owl\nWoodpecker\nHoopoe\nHawk\nFalcon\nTurkey\nPheasant\nPeacock\nChicken\nGuinea fowl\nStarling\nThrush\nQuail\nBandicoot; Eastern Barred Bandicoot\nGround Squirrel\nWild Boar Piglet\nZebra Mussel\nNudibranch\nPenguin\nBadger\nNumbat\nThylacine; Tasmanian Tiger\nBongo\nKudu\nNyala\nZebra duiker\nBontebok\nGuinea Pig\nRabbit\nHamster\nGoat\nMouse\nSpotted Bat\nKilldeer\nLoon\nQuagga\nStriped hyena\nSpotted hyena\nGenet\nAardwolf\nAfrican Wild Dog\nTapir\nCivet\nMargay\nBobcat\nLynx\nClouded leopard\nLeopard seal\nHarbor seal\nHarp Seal\nBlue Whale\nSailfish\nMackerel\nTuna\nArcherfish\nLadybeetle\nTiger Beetle\nSergeant Major\nTriggerfish\nCichlid\nStick Insect\nSpotted dolphin\nCuttlefish\nHumbug Fish; Damselfish\nMandarinfish\nOctopus; Blue-ringed Octopus\nSeal\nJaguarundi\nSpotted skunk\nRing-tailed cat\nRingtail\nStriped possum\nChital; Axis Deer\nSika deer\nLeopard tortoise\nLadybird\nDalmatian pelican\nTiger snake\nTiger salamander\nMonarch; Monarch butterfly"},{"id":"insects","cat":"Animals & Nature","q":"Name an insect or bug","level":2,"a":"Ant; Emmet; Pismire\nBee\nButterfly\nSpider\nFly\nMosquito\nLadybug; Ladybeetle; Lady beetle; Ladybird; Ladybird beetle\nBeetle\nGrasshopper\nCockroach\nDragonfly; Darning needle; Sewing needle; Snake feeder; Snake doctor; Mosquito hawk; Skeeter hawk\nMoth\nWasp\nCricket\nTermite; White ant\nFlea\nFirefly; Lightning bug; Fire beetle; Pyrophorus noctiluca\nCaterpillar\nPraying mantis; Praying mantid; Mantis religioso\nScorpion\nTick\nHornet\nStick insect\nBumblebee; Humblebee\nGnat\nCicada\nEarwig\nLouse; Sucking louse\nCentipede\nMillipede\nPunkie; Punky; Punkey; No-see-um; Biting midge\nSmall white; Pieris rapae\nBlackfly; Black fly; Buffalo gnat; Bean aphid; Aphis fabae\nHorsefly; Cleg; Clegg; Horse fly\nBlowfly; Blow fly\nHousefly; House fly; Musca domestica\nBug\nFish fly; Fish-fly\nHanging fly\nLarge white; Pieris brassicae\nStonefly; Stone fly; Plecopteran\nCrane fly; Daddy longlegs\nSpanish fly\nFlesh fly\nFruit fly; Pomace fly\nHorn fly; Haematobia irritans\nWheel bug\nConenose; Cone-nosed bug; Conenose bug; Big bedbug; Kissing bug\nWater bug\nWater boatman; Boat bug\nGiant water bug\nTrue bug\nBedbug; Bed bug; Chinch; Cimex lectularius\nLeaf bug; Plant bug\nRose chafer; Rose bug; Rose beetle\nMay bug; May beetle; Melolontha melolontha\nSand fly; Sandfly\nJune beetle; June bug; May beetle\nBanded purple; White admiral\nRed admiral; Vanessa atalanta\nPainted beauty; Vanessa virginiensis\nGreen lacewing; Chrysopid; Stink fly\nPurple emperor; Apatura iris\nBlack widow; Latrodectus mactans\nCarpet beetle; Carpet bug\nDrone\nColorado potato beetle; Colorado beetle; Potato bug; Potato beetle\nRoach\nQueen bee\nWorker bee\nPotter bee\nMason bee\nBlack bee; German bee\nBee fly\nRed-spotted purple; Limenitis astyanax\nApple maggot; Railroad worm; Rhagoletis pomonella\nRed spider; Red spider mite; Panonychus ulmi\nTrap-door spider\nWolf spider; Hunting spider\nGarden spider\nBarn spider\nBlack and gold garden spider\nPlant hopper; Planthopper\nMidge\nSheep ked; Sheep-tick; Sheep tick; Melophagus Ovinus\nHorse tick; Horsefly\nSoft tick; Argasid\nHard tick; Ixodid\nWood tick; American dog tick\nSheep-tick; Sheep tick; Ixodes ricinus\nIxodes dammini; Deer tick\nCotton strain\nEuropean wolf spider; Tarantula; Lycosa tarentula\nPlant louse; Louse\nBird louse; Biting louse; Louse\nAmerican copper; Lycaena hypophlaeas\nFour-lined plant bug; Four-lined leaf bug\nPine sawyer\nCarpenter bee\nEmperor butterfly\nAnt lion; Antlion; Antlion fly\nAnt cow\nWood ant; Formica rufa\nFire ant\nCarpenter ant\nArmy ant; Driver ant; Legionary ant\nLittle black ant; Monomorium minimum\nVelvet ant\nLeaf roller; Leaf-roller\nLeaf-footed bug; Leaf-foot bug\nWalking leaf; Leaf insect\nLeaf-cutting bee; Leaf-cutter; Leaf-cutter bee\nMite\nRobber fly\nBulldog ant\nSquash bug\nComma; Comma butterfly; Polygonia comma\nDog-day cicada; Harvest fly\nItalian bee\nLace bug\nTarantula\nLocust\nCat flea\nDog flea\nMonarch; Monarch butterfly; Milkweed butterfly\nWax insect\nWalkingstick; Stick insect\nAndrena; Andrenid; Mining bee\nSocial insect\nMourning cloak; Mourning cloak butterfly; Camberwell beauty; Nymphalis antiopa\nCabbage butterfly\nSouthern cabbage butterfly; Pieris protodice\nAmazon ant; Polyergus rufescens\nTree cricket\nField cricket\nEuropean house cricket; Acheta domestica\nMole cricket\nSand cricket; Jerusalem cricket\nWater scorpion\nScorpion fly\nWhip-scorpion; Whip scorpion\nFalse scorpion; Pseudoscorpion\nBook scorpion; Chelifer cancroides\nOriental roach; Blackbeetle\nDobson; Dobsonfly; Dobson fly\nMediterranean fruit fly; Medfly; Ceratitis capitata\nTiger moth\nCynthia moth; Samia walkeri\nImperial moth\nEmperor moth\nHawkmoth; Hawk moth; Sphingid; Sphinx moth; Hummingbird moth\nPotato moth; Potato tuber moth; Splitworm; Phthorimaea operculella\nGrain moth\nCarpet moth; Tapestry moth; Trichophaga tapetzella\nClothes moth\nMediterranean flour moth; Anagasta kuehniella\nBee moth; Wax moth; Galleria mellonella\nGold-tail moth; Euproctis chrysorrhoea\nBrowntail; Brown-tail moth; Euproctis phaeorrhoea\nMoth miller\nMormon cricket; Anabrus simplex\nPharaoh ant; Pharaoh's ant\nBark beetle\nOil beetle\nSeed beetle; Seed weevil\nFlour beetle; Flour weevil\nWater beetle\nClick beetle; Skipjack; Snapping beetle\nOriental beetle; Asiatic beetle\nJapanese beetle; Popillia japonica\nGreen June beetle; Figeater\nBee beetle\nBlack carpet beetle\nBuffalo carpet beetle\nLeaf beetle; Chrysomelid\nFlea beetle\nSawyer beetle\nGround beetle; Carabid beetle\nMexican bean beetle; Bean beetle\nTiger beetle\nWeevil\nLantern fly; Lantern-fly\nGall midge; Gallfly; Gall gnat\nWater strider; Pond-skater; Water skater\nCommon pond-skater\nCommon mosquito; Culex pipiens\nAsian tiger mosquito; Aedes albopictus\nYellow-fever mosquito; Aedes aegypti\nMantis; Mantid\nDung beetle\nViceroy\nOnion thrips; Onion louse; Thrips tobaci\nBooklouse; Book louse\nBark-louse; Bark louse\nJumping plant louse; Psylla; Psyllid\nGrape louse; Grape phylloxera; Phylloxera vitifoleae\nLouse fly; Hippoboscid\nVinegar fly\nChicken louse; Shaft louse\nBody louse; Cootie; Pediculus corporis\nHead louse; Pediculus capitis\nCommon louse; Pediculus humanus\nMalarial mosquito; Malaria mosquito\nRaisin moth; Cadra figulilella\nStag beetle\nBirch leaf miner; Fenusa pusilla\nLeaf miner; Leaf-miner\nGall wasp; Gallfly; Cynipid wasp; Cynipid gall wasp\nDigger wasp\nMason wasp\nPotter wasp\nCommon wasp\nPaper wasp\nDutch-elm beetle\nYellow hornet; Vespula maculifrons\nBald-faced hornet; White-faced hornet\nGiant hornet; Vespa crabro\nSearcher; Searcher beetle; Calosoma scrutator\nScarab; Scarabaeus; Scarabaeus sacer\nAlmond moth; Fig moth; Cadra cautella\nSulphur butterfly; Sulfur butterfly\nSpider mite; Tetranychid\nRust mite\nItch mite; Sarcoptid\nHarvest mite; Chigger; Jigger; Redbug\nWeb-spinning mite\nDipterous insect; Two-winged insects; Dipteran; Dipteron\nRove beetle\nTent-caterpillar moth; Malacosoma americana\nPupa\nLuna moth; Actias luna\nTsetse fly; Tsetse; Tzetze fly; Tzetze; Glossina\nSpruce bark beetle\nSnowy tree cricket; Oecanthus fultoni\nAtlas moth; Atticus atlas\nGoldeneye; Golden-eyed fly\nFirebug\nBlister beetle; Meloid\nWeb spinner\nSeventeen-year locust; Periodical cicada; Magicicada septendecim\nSnout beetle\nOrb-weaving spider\nCinnabar; Cinnabar moth\nHoneybee; Apis mellifera; Honey bee\nEphemeron; Ephemeral\nPowder-post termite; Cryptotermes brevis\nRhinoceros beetle\nCochineal insect; Cochineal; Dactylopius coccus\nBombardier beetle\nCuckoo-bumblebee\nOak blight\nWoolly apple aphid; American blight\nRice weevil; Black weevil\nBean weevil\nPea weevil\nChigoe; Chigger; Chigoe flea; Tunga penetrans\nFungus gnat\nTwo-spotted ladybug\nTarnished plant bug\nNomia melanderi; Alkali bee\nChrysalis\nSilverfish\nDrosophila; Drosophila melanogaster\nAntler moth\nIo moth; Automeris io\nMigratory grasshopper\nMigratory locust; Locusta migratoria\nTortoiseshell; Tortoiseshell butterfly\nMayfly; Dayfly; Shadfly\nBluebottle\nWarble fly\nHessian fly; Mayetiola destructor\nBoll weevil\nGipsy moth; Lymantria dispar\nGlowworm\nBlack-legged tick\nWestern black-legged tick\nHarvestman; Daddy longlegs; Phalangium opilio\nCommon European earwig\nAlderfly; Alder fly\nWebbing clothes moth; Webbing moth; Tineola bisselliella\nPine leaf aphid\nSpruce gall aphid\nBalsam woolly aphid\nWoolly alder aphid\nGreen peach aphid\nApple aphid; Green apple aphid; Aphis pomi\nCroton bug; Crotonbug; Blattella germanica\nVinegarroon\nDomestic silkworm moth; Domesticated silkworm moth; Bombyx mori\nSuperbug; Bemisia tabaci; Poinsettia strain\nSheep botfly; Sheep gadfly; Oestrus ovis\nComb-footed spider; Theridiid\nCorn borer; European corn borer moth; Corn borer moth\nCodling moth; Codlin moth; Carpocapsa pomonella\nChinch bug\nWhirligig beetle\nHuman botfly\nHorse botfly\nImago\nHyphantria cunea\nLappet; Lappet moth\nEggar; Egger\nTussah; Tusseh; Tussur; Tussore; Tusser; Antheraea mylitta\nPernyi moth; Antheraea pernyi\nPolyphemus moth\nCecropia; Cecropia moth; Hyalophora cecropia\nSpodoptera frugiperda\nSpodoptera exigua\nArmyworm; Pseudaletia unipuncta\nHeliothis moth\nRed underwing; Catocala nupta\nAngoumois moth; Angoumois grain moth; Sitotroga cerealella\nGelechia gossypiella\nGracilariid; Gracilariid moth\nCasemaking clothes moth; Tinea pellionella\nOrange tortrix; Tortrix; Argyrotaenia citrana\nTea tortrix; Tortrix\nRinglet; Ringlet butterfly\nInachis io\nSilverspot\nAnglewing\nLimenitis camilla\nJumping bristletail; Machilid\nFirebrat; Thermobia domestica\nCaddis fly; Caddis-fly; Caddice fly; Caddice-fly\nDamselfly\nSpongefly; Spongillafly\nMantispid\nSnakefly\nBrown lacewing; Hemerobiid; Hemerobiid fly\nPlectophera\nCommon booklouse\nTreehopper\nJassid\nSaratoga spittlebug\nPine spittlebug\nMeadow spittlebug\nFroghopper\nWoolly adelgid\nCitrus mealybug; Planococcus citri\nComstock mealybug; Comstock's mealybug; Pseudococcus comstocki\nCitrophilous mealybug; Citrophilus mealybug\nCoccus hesperidum\nGreenhouse whitefly\nCitrus whitefly; Dialeurodes citri\nCotton stainer\nReduviid\nHemipterous insect; Hemipteran; Hemipteron\nBackswimmer\nPeriplaneta americana\nDiapheromera\nReticulitermes flanipes\nSanguinary ant; Formica sanguinea\nFormica fusca\nIchneumon fly\nChalcis fly\nMutillidae\nMud dauber\nCarniolan bee\nAfricanized bee; Africanized honey bee; Apis mellifera scutellata; Apis mellifera adansonii\nPsychodid\nCulex quinquefasciatus; Culex fatigans\nAnopheline\nTachina fly\nGreenbottle; Greenbottle fly\nSticktight; Sticktight flea; Echidnophaga gallinacea\nPulex irritans\nAsian longhorned beetle\nDorbeetle\nTumblebug\nVedalia\nHippodamia convergens\nProturan; Telsontail\nCollembolan; Springtail\nGallfly\nPollinator\nDefoliator\nHolometabola; Metabola\nAcarus\nTrombidiid\nAcarid\nYellow jacket\nLice; Head lice\nAphid\nStink bug\nKatydid\nBullet ant\nHercules beetle\nTarantula hawk\nLeafcutter ant\nSugar ant\nCaddisfly\nLacewing\nAntlion\nDobsonfly\nHellgrammite\nScorpionfly\nHorse fly; Horsefly\nDeer fly\nBotfly\nSandfly\nBlack fly\nGreen bottle fly\nHoverfly\nDrone fly\nNo-see-um\nAssassin bug\nKissing bug\nBed bug\nBoxelder bug\nShield bug\nLeafhopper\nSpittlebug\nScale insect\nMealybug\nWhitefly\nThrips\nBooklice\nSpringtail\nGerman cockroach\nMadagascar hissing cockroach\nOrchid mantis\nWalking stick; Stick bug\nLeaf insect\nCamel cricket\nJerusalem cricket\nPeriodical cicada\nScarab beetle\nLonghorn beetle\nDiving beetle\nGoliath beetle\nAtlas beetle\nJewel beetle\nTortoise beetle\nMealworm\nWaxworm\nSilkworm\nInchworm\nBagworm\nWoolly bear\nTent caterpillar\nHornworm\nMonarch butterfly\nSwallowtail\nPainted lady\nMorpho\nBlue morpho\nCabbage white\nSkipper\nHawk moth\nSphinx moth\nHummingbird moth\nCecropia moth\nRosy maple moth\nChigger\nPill bug; Roly-poly\nWoodlouse\nFritillary\nHairstreak\nCutworm\nCockchafer\nPhasmid\nPsocid"},{"id":"fruits","cat":"Food & Drink","q":"Name a fruit","level":1,"a":"Apple\nBanana\nOrange\nStrawberry\nGrape\nWatermelon\nPineapple; Ananas\nMango\nBlueberry\nPeach\nPear\nCherry\nLemon\nKiwi; Kiwifruit; Kiwi fruit; Chinese gooseberry\nRaspberry; Red raspberry\nLime\nCoconut\nPlum\nGrapefruit\nBlackberry\nPapaya; papaw\nAvocado; Alligator pear; Avocado pear; Aguacate\nCantaloupe; cantaloupe melon\nHoneydew; Honeydew melon\nPomegranate; Pomegranate pulp and pip\nApricot\nTangerine; tangerines\nNectarine\nCranberry\nFig\nTomato\nPassion Fruit; Maracuya; Maracuja; Passion fruit; Passionfruit\nDragon Fruit; Pitaya; Dragon fruit @trap\nLychee; Litchi @trap\nGuava\nMandarin; Mandarin orange; Mandarine\nClementine; Cutie; Cuties; clementins\nDate\nPersimmon; sharon fruit; khaki\nStarfruit; Carambola @trap\nJackfruit; Jak @trap\nDurian @trap\nGooseberry\nElderberry; Black elder; European elder\nBoysenberry; boysenberries\nMulberry; mulberries\nCurrant; Blackcurrant; Redcurrant\nRaisin; raisins\nPrune; dried plum\nKumquat @trap\nPlantain\nQuince\nRhubarb\nOlive\nMelon\nTamarind; Tamarindo\nRambutan; Rambotan @trap\nMangosteen @trap\nLongan\nBreadfruit\nSoursop; Guanabana; graviola\nCherimoya; Custard Apple; Cherimolla\nFeijoa; Pineapple guava\nLoquat; Japanese plum\nYuzu; Yuzu fruit\nPomelo; Shaddock\nBlood Orange; Blood orange\nKey Lime; Key lime\nBergamot\nUgli Fruit\nKaffir Lime; Makrut Lime; Kaffir lime\nHuckleberry\nLingonberry; Mountain cranberry; Cowberry; Lowbush cranberry\nCloudberry; cloudberries; rubus chamaemorus\nAcai; Acai Berry\nGoji Berry; Wolfberry\nSalmonberry\nLoganberry; loganberries\nMarionberry\nBilberry; Whortleberry; European blueberry\nJuniper Berry\nSea Buckthorn; Sea-buckthorn; sea-buckthorns\nAronia; Chokeberry\nPhysalis; Cape Gooseberry; Ground Cherry\nAckee; Akee\nSapodilla; Sapodilla plum; Sapota\nMamey; Mamey Sapote; Mammee; Mammee apple\nPawpaw\nJabuticaba\nSalak; Snake Fruit\nMiracle Fruit; Miracle Berry\nNoni\nPepino\nHorned Melon; Kiwano; Horned melon; kiwano\nMedlar\nJujube; Chinese date; Chinese jujube\nCrabapple; Crabapples\nDamson; Damson plum; damson plum\nGreengage; Greengage plum\nMirabelle\nSloe; sloe plum; blackthorn\nRose Hip; Rose hip; rosehip; rosehips\nPrickly Pear; Cactus Pear; Prickly pear\nBuddha's Hand; Buddha's hand\nCalamansi\nFinger Lime\nTangelo; Ugli; Ugli fruit\nSatsuma\nHoneycrisp\nGranny Smith\nFuji Apple; Fuji apple\nGala Apple; Gala apple; Apples (Gala)\nBartlett Pear\nAsian Pear; Nashi; Asian pear; Nashi pear; Apple pear\nGalia Melon; Galia melon\nCasaba; Casaba melon\nCanary Melon; Canary melon\nMuskmelon; Sweet melon\nSantol\nLangsat\nMarang\nPulasan; Pulassan\nDuku\nAbiu\nBlack Sapote\nWhite Sapote\nCupuacu\nBacuri\nCamu Camu; Camu-Camu\nLucuma\nNaranjilla; lulo\nTamarillo\nBabaco\nIce Cream Bean\nMonstera Deliciosa\nWood Apple\nBael\nJamun\nKaronda\nAmla; Indian Gooseberry\nBer\nChikoo\nCempedak\nBignay\nMarula\nBaobab Fruit\nKei Apple\nSafou\nHorned Cucumber\nMayhaw\nServiceberry; Saskatoon Berry\nThimbleberry\nWineberry\nDewberry; dewberries; youngberry\nTayberry\nOlallieberry\nHoneyberry; Haskap\nBarberry\nRowanberry; rowanberries; rowan berry\nHackberry\nBearberry; bearberries\nCrowberry\nPink Lady apple; Pink lady\nBosc pear\nCotton candy grapes\nRed grapes\nGreen grapes\nBlack grapes\nCara Cara orange; Cara cara\nMeyer lemon\nMonk fruit\nAmbrosia apple\nJazz apple\nEnvy apple\nCosmic Crisp\nBraeburn\nMcIntosh\nEmpire apple\nJonagold\nCortland\nRome apple\nCrab apple; Crabapple\nAnjou pear\nComice pear; Pears (Comice)\nSeckel pear\nForelle pear\nWhite peach; white peaches\nDonut peach; Saturn peach\nYellow peach; yellow peaches\nPluot\nAprium\nRainier cherry\nBing cherry\nSour cherry; sour cherries\nMaraschino cherry\nTart cherry\nAtaulfo mango; Honey mango\nKent mango\nTommy Atkins mango\nAlphonso mango\nGolden kiwi\nKiwiberry\nSeedless watermelon\nYellow watermelon\nCasaba melon\nCrenshaw melon; Crenshaw Melon; Crenshaw\nSanta Claus melon\nBitter orange; Seville orange; Sour orange; Seville oranges\nSeville orange\nMinneola\nSumo citrus; Dekopon\nCitron\nOroblanco\nSweetie\nAmbarella; June Plum; Golden Apple\nMamoncillo; Quenepa; Genip; Spanish Lime\nWax Apple; Java Apple\nBaobab\nCacao; Cocoa\nAtemoya\nDesert Lime\nLimequat\nTangor\nPequi\nImbe\nCassabanana\nHawthorn; Hawthorn Berry; Haw\nBitter Melon; Bitter Gourd\nPumpkin\nSquash\nEggplant; Aubergine\nPepper; Bell Pepper\nChili Pepper; Chilli\nZucchini; Courgette\nCucumber\nChayote\nDelicious\nJonathan\nBell apple; Sweet cup; Water lemon; Yellow granadilla\nSour gourd; Monkey bread\nSweetsop; Annon; Sugar apple\nCooking apple\nEating apple; Dessert apple\nSweet orange\nCarambola; Star fruit; Star Fruit\nRed Delicious\nGolden Delicious; Yellow Delicious\nRome Beauty\nBerry; Red berry; Berries; berry\nBarbados gooseberry; Blade apple\nCapulin; Mexican black cherry\nCling; Clingstone\nBartlett; Bartlett pear\nPrima\nNorthern Spy\nQuandong; Quandang; Quantong; Native peach\nPond apple\nPippin\nDried fruit\nNet melon; Netted melon; Nutmeg melon\nWinter melon\nMelon ball\nFox grape\nBullock's heart; Jamaica apple; Bullocks heart\nAcerola; Barbados cherry; Surinam cherry; West Indian cherry; acerola cherry; acerola cherries\nHog plum; Wild plum; Yellow mombin\nCocoa plum; Coco plum; Icaco\nVictoria plum\nBeach plum\nGenip; Spanish lime\nCantaloup; Cantaloupe\nPersian melon\nCitrus; Citrus fruit; Citrous fruit; Citru\nMorello\nKai apple\nWindfall\nFreestone\nAnchovy pear; River pear\nCustard apple; cherimoya\nNavel orange\nSapote; Mammee; Marmalade plum\nMuscat; Muscatel; Muscat grape\nValencia orange\nSultana; sultanas; sultanina\nSeedless raisin; Sultana; seedless raisins\nDried apricot\nConcord grape\nPapaw; Pawpaw\nWintergreen; Boxberry; Checkerberry; Teaberry; Spiceberry\nThompson Seedless\nScuppernong\nSeeded raisin\nCarissa plum; Natal plum\nLitchi; Litchi nut; Litchee; Lichi; Leechee; Lichee; Lychee\nIlama\nTokay\nSugarberry; Hackberry\nSaskatoon; Serviceberry; Shadberry; Juneberry\nSweet calabash\nRed currant\nBlack currant\nFlame tokay\nSorb; Sorb apple\nGarambulla\nPlumcot\nSeckel; Seckel pear\nAnjou\nBosc\nLonganberry; Dragon's eye\nJaboticaba\nMombin\nGenipap; Genipap fruit\nKetembilla; Kitembilla; Kitambilla\nVinifera grape\nRibier\nSlipskin grape\nCatawba\nMuscadine; Bullace grape\nAmarelle\nOxheart; Oxheart cherry\nBlackheart; Blackheart cherry\nCanistel; Eggfruit\nGranadilla\nPitahaya\nCitrange\nJaffa orange\nCeriman; Monstera\nLanseh; Lansa; Lansat; Lanset\nNewtown Wonder\nLane's Prince Albert\nBramley's Seedling\nStayman\nPearmain\nMacoun\nGrimes' golden\nBaldwin\nFruits (shelf stable)\nBelgian fruit\nDutch fruit\nBritish fruit\nAustrian fruit\nKaki\nPersimmon pulp\nImmature tamarind pulp\nGolden berry\nKiwifruit; Kiwi; Kiwi fruit\nPitaya; Dragon Fruit\nTropical fruit; exotic fruit\nDate paste\nPitted date\nWhole date\nDeglet Noor date\nMedjool date; Dates (Medjool); Medjool dates\nMazafati date; Mazafati dates\nChirimuya; Custard apple; Cherimoya\nGuava pulp\nLychee pulp\nMango pulp\nPapaya pulp\nJujube date; Jujube\nPineapple pulp\nPineapple slice\nMango imported by plane\nMango imported by boat\nGrated coconut\nPlantain banana\nCavendish Banana; Bananas Cavendish\nFrecinette Banana; Frécinette banana; Frécinettes banana\nRed banana; Bananas(red)\nMatooke banana; Bananas (Matooke)\nCooked plantain banana\nAvocado pulp\nHass avocado\nPomegranate seed\nGreengage plum\nRed plum\nBlack Splendor plum\nAbate pear; Pears (Abate); Abate Fetel\nConference pear; Pears (Conference)\nGuyot pear; Pears (Guyot)\nHarrow Sweet pear\nPackham's Triumph pear; Packham's pear\nRocha pear; Pears (Rocha)\nWilliams' bon chrétien pear; Williams pear; Bartlett pear\nPeeled pear\nWatermelon pulp\nCrimson Sweet watermelon; Crimson watermelon\nQuercy melon\nGuadeloupe melon\nHaut-Poitou melon\nBranco melon; White melon\nCantaloupe melon; Cantaloupe\nHoneydew melon; Honeydew\nHoneydew melon pulp\nPiel de sapo melon; Santa Claus melon\nRochet melon\nTendral melon\nCharentais melon\nCantaloupe melon pulp\nPlaterine\nFlat peach; Saturn peach; Donut peach\nGarofa nectarine\nGreen kiwifruit; Green kiwi\nYellow kiwifruit; Yellow kiwi; Gold kiwifruit\nSungold; Jingold\nSungold Jumbo\nGreen Jumbo; Jumbo Green\nHayward kiwifruit; Hayward kiwi\nOrange pulp\nClemenvilla\nLime pulp\nLemons Primofiori; Lemons Mesero; Lemons Blanco\nVerna lemon; Verna\nUnwaxed lemon\nLemon pulp\nLemon zest\nEureka lemon\nPummelo pulp\nPitted cherry\nMorello cherry\nPotted berry bush\nBlack mulberry\nBlackthorn\nRedcurrant; Red currant\nIndian Gooseberry; Amla\nBlackcurrant; black currant\nTitania blackcurrant\nPotted blackcurrant\nGarden strawberry\nStrawberry off-season raw\nIndian goosberry powder; Amla powder\nNorthern Highbush Blueberry; Blue huckleberry\nCommon bilberry\nBog bilberry; Northern bilberry\nPitted apricot\nArmagh Bramley Apple\nApples Chantecler\nElstar apple\nGiga apple\nStory apple\nJonagold apple\nJuliet apple\nRoyal Gala apple\nTop red apple\nAriane apple\nSweet apple\nAcidic apple; Tart Apple; Sour Apple\nGolden Delicious apple; Golden deliciou; Golden Apple\nGranny Smith apple; Granny Smith; Apples (Granny Smith)\nIdared apple\nRed Delicious apple; Red Deliciou\nPink Lady; Cripps Pink; Apples (Pink Lady)\nRusset apple\nPixie apple\nOpal apple\nCanada Reinettes apple; Canada Apple; Canada Reinette\nCanada apple pulp\nKanzi apple\nRoasted apple pulp; Baked apple pulp\nApple pulp\nRibera del Xúquer persimmon\nClementine pulp\nMixed fruit\nRed fruit; red fruits\nExotic fruit\nPrunus species fruit\nAbiyuch\nArctostaphylos uva-ursi\nMammy apple; mamey\nMamey sapote\nMalaceous fruit\nBoabab; boabab fruit\nCitrus fruit; citrus\nCashew apples\nCitrus unshiu\nSweet Valencia orange\nAcai berry; acai\nCactus fig\nJava plum; java-plum; jambolan\nLukuma\nNance; hogberry; golden spoon\nPitanga; Surinam cherry; Brazilian cherry\nRose apple\nRowal\nSugar apple; sweetsop\nStrawberry guavas\nFlame raisins; flame raisin; chilean flame raisins\nGolden raisin; golden raisins\nCorinthian raisins; zante currants; currants\nSeedless golden raisin; seedless golden raisins\nSultana raisin; Raisin Thompson Seedless; sultana raisins\nDark seedless raisin\nCalifornia seedless raisin; California seedless raisins\nOiled sultana\nRosehip fruit peel\nPomegranate Ruby Red\nPineapple segments; pineapple chunks; pineapple rings\nCandied papaya\nWax gourd; winter melon; waxmelon\nPajarero Figs\nOrganic dates\nDeglet nour dates\nAjwa dates\nKalooteh dates; Kalute dates; Kloteh dates\nKenta dates\nKhudri dates; Khidri dates\nSayer dates\nSukkary dates\nCoconut fat\nCoconut flour\nCoconut cream\nCoconut milk\nCoconut water; coconut juice\nDesiccated coconut\nCoconut flakes\nCoconut chips\nCoconut milk light\nCoconut milk drink\nCoconut butter; creamed coconut\nEating orange\nOrange terpene\nOrange cells\nOrange zest; orange peel\nOrganic orange zest; oganic orange zest\nCitrus oil\nChinotto; citrus myrtifolia\nMandarin pulp\nMandarin peel\nTangerine oil\nLemon peel; lemon rind\nLemon cells\nPreserved lemon\nCandied lemon zest\nLemon oil\nPowdered lemon zest\nBergamot leaf; bergamot leaves\nBergamot flower\nKaffir lime leaf; kaffir lime leaves; makrut lime leaf\nKaffir lime peel; kaffir lime zest; makrut lime peel\nPomelo pulp\nCorsican pomelo\nRed pomelo\nStar ruby pomelo; star ruby\nDessert apple\nBramley apple\nCinnamon apple\nGreen apple\nRed apple\nOrganic apple\nCider apples\nApple pieces\nIdared red apple\nQuince jelly\nD'Anjou pear; Anjou pear\nPear nectar\nSugared cranberries\nAmerican cranberry\nWild cranberry\nMatoki; matoke; matokee\nGreen banana flour\nCarissa; natal plum\nChickasaw plum\nJapanese plum; Chinese plum; Susina\nMirabelle plum\nWhite brugnon; clingstone nectarine\nOrganic cherry\nWild cherry\nWhite cherry\nBlack cherry\nSweet cherry\nCherry stem; cherry stalk\nOrganic plum\nPlum spread\nPeach pulp\nBergeron Apricot\nMust\nConcentrated apple must\nSqueezed tangerine juices\nForest berries\nBerry blend; berry mix\nChokeberry\nGoji; goji berries\nWhitecurrant; white currant\nCape gooseberry; Cape gooseberries; goldenberry\nWild strawberry; woodland strawberry; alpine strawberry\nRed raspberries\nWhole raspberry\nWild lingonberry; wild lingonberries\nWild blueberry; wild blueberries\nCultivated blueberry\nWhite mulberry\nRubus fruticosus\nMango apple mix\nMixed peel"},{"id":"vegetables","cat":"Food & Drink","q":"Name a vegetable","level":1,"a":"Carrot\nBroccoli\nPotato; White potato; Irish potato; Murphy; Spud; Tater; potatoes\nLettuce\nTomato\nCorn\nCucumber; Cuke\nOnion; onions\nSpinach\nCelery\nPepper; Bell Pepper\nPeas; Pea\nGreen Beans; Green Bean; String Bean; Green bean\nCabbage; Chou\nCauliflower\nZucchini; Courgette\nMushroom\nAsparagus; Asparagu; asparagus spears\nEggplant; Aubergine\nSweet Potato; Yam; Sweet potato\nGarlic\nKale; curly cale; curly kale\nRadish\nBrussels Sprouts; Brussels Sprout; Brussels sprouts; Brussels sprout\nBeet; Beetroot\nSquash\nPumpkin\nArtichoke; Globe artichoke\nAvocado\nLeek\nTurnip\nOkra\nJalapeno; Jalapeno pepper\nChili Pepper; Chilli; Chili pepper; Chilly; Chile; chilli pepper; chilli\nBok Choy; Pak Choi; Bok choy; Bok choi; pak choi; pok choi\nArugula; Rocket\nParsnip\nShallot; shallots\nScallion; Green Onion; Spring Onion; scallion; green onion; spring onion\nButternut Squash; Butternut squash; butternut\nRomaine\nIceberg Lettuce; Iceberg lettuce\nCollard Greens; Collards; Collard green; Collard; Collard greens; collard\nSwiss Chard; Chard\nRutabaga; Swede; Swedish turnip; Yellow turnip @trap\nEdamame; edamame bean; edamame beans\nLima Bean; Lima bean; lima beans; butter bean\nKidney Bean; Kidney bean\nBlack Bean; Black bean; Turtle bean; black beans; black field beans\nChickpea; Garbanzo; chickpeas; garbanzo\nLentil; Lentils; lentil; Masoor dal\nSoybean\nFennel; Florence fennel; Finocchio\nGinger\nHorseradish; horseradish root\nWatercress\nEndive; Escarole\nRadicchio\nKohlrabi; Turnip cabbage; Cabbage turnip @trap\nJicama @trap\nDaikon; white radish; winter radish\nBamboo Shoots; Bamboo shoot; bamboo sprouts\nBean Sprouts; Bean sprout; Bean sprouts; beansprouts\nSnow Peas\nSugar Snap Peas; Sugar snap peas\nAcorn Squash; Acorn squash\nSpaghetti Squash; Spaghetti squash\nDelicata Squash; Delicata squash\nHabanero\nSerrano\nPoblano\nCayenne; Cayenne pepper\nBanana Pepper; Banana pepper; banana peppers\nWater Chestnut; Water chestnut; water chestnuts\nLotus Root; Lotus root\nTaro; Taro root; Cocoyam; Dasheen; Edda\nCassava; Yuca; cassava root; manioc\nPlantain\nCeleriac; Celery root\nSalsify; black salsify\nSunchoke; Jerusalem Artichoke\nTurmeric\nMustard Greens; Mustard greens; Leaf mustard; Indian mustard; Mustard green\nDandelion Greens; Dandelion green\nBeet Greens; Beet greens; Beet green; chukandar ke patte\nMicrogreens\nAlfalfa Sprouts; Alfalfa sprout\nNapa Cabbage\nRed Cabbage; Red cabbage\nSavoy Cabbage; Savoy cabbage; Savoy; green cabbage\nRomanesco; Romanesco broccoli; Romanesque cauliflower @trap\nBroccolini\nBroccoli Rabe; Rapini; Broccoli rabe; Broccoli raab\nGai Lan; Chinese Broccoli; Gai lan; chinese broccoli; chinese kale\nChoy Sum; Choy sum\nTatsoi\nMizuna\nFrisee\nEscarole\nMache\nSorrel; Common sorrel\nPurslane\nNettle; Nettles; stinging nettle; perrenial nettle\nFiddlehead\nRamps; Wild Leek\nGarlic Scapes\nChives; chive\nCardoon; Artichoke thistle\nBitter Melon; Bitter melon; momordic; balsam pear\nChayote\nLuffa\nWinter Melon; Winter melon\nCalabash\nKabocha\nHubbard Squash; Hubbard squash\nPattypan Squash; Pattypan squash\nYellow Squash; Yellow squash\nTomatillo; Husk tomato; Mexican husk tomato; tomatillos\nPimento; Pimiento\nAnaheim Pepper; Anaheim pepper\nShishito\nPadron Pepper; Padron pepper\nGhost Pepper; Ghost pepper\nScotch Bonnet; Scotch bonnet\nCarolina Reaper\nBurdock\nYacon\nOca\nUlluco\nMalanga\nArrowroot\nLotus Seed\nSamphire\nSeaweed; Kelp\nNori\nWakame\nHearts of Palm; Hearts of palm\nMoringa\nAmaranth\nWater Spinach; Water spinach; Kangkong; Kangkung\nMalabar Spinach\nFava Bean; Broad Bean; Fava beans; Fava bean; Broad bean\nRunner Bean; Runner beans; Runner bean; runner beans\nPinto Bean; Pinto beans; Pinto bean\nNavy Bean; Navy beans; Navy bean; Pea bean; White bean\nCannellini\nMung Bean; Mung beans; Mung bean; Mung; Green bean; Green gram; Golden gram; Moong; Mash bean; Munggo; Monggo; Green soy; mungbean; green gram\nAdzuki Bean; Adzuki bean; azuki bean\nBlack-eyed Pea; Black-eyed pea; Cowpea; blackeye peas; black eye beans\nPigeon Pea; Pigeon pea; red gram; pigeon peas\nLupini Bean\nWinged Bean; Winged bean; Winged beans\nYardlong Bean; Yardlong beans\nWax Bean; Wax beans; Wax bean; Yellow bean; yellow bean\nFingerling Potato; Fingerling potato\nRusset Potato; Russet potato; Russet potatoes\nYukon Gold\nPurple Potato; Purple potato\nShiitake; lentinula edodes; lentinus edodes\nPortobello; portobella\nOyster Mushroom; Oyster mushroom\nEnoki\nChanterelle\nMorel; morels\nPorcini\nTruffle; Earthnut\nCremini\nMaitake\nKing Trumpet\nNopales; Nopal; Cactus paddles\nWasabi\nOlive; olives\nPearl onion; pearl onions\nWhite onion\nYellow onion\nSweet onion; sweet onions\nRed pepper\nGreen pepper\nYellow pepper\nOrange pepper\nPepperoncini\nThai chili\nCubanelle\nPimiento; pimientos; pimento\nRoma tomato\nBeefsteak tomato\nHeirloom tomato\nGrape tomato\nBaby carrots\nRainbow carrots\nRed potato\nNew potato; new potatoes\nBaby spinach\nBaby kale\nSpring mix\nMesclun; Mix of baby salad leave\nButter lettuce\nBibb lettuce\nBoston lettuce\nLeaf lettuce; Loose-leaf lettuce\nRed leaf lettuce\nGreen leaf lettuce\nLamb's lettuce\nChicory; Curly endive\nDandelion; common dandelion; dandelion leaf\nPea shoots; pea shoot\nSunflower sprouts\nBean shoots\nBroad beans; Broad bean\nYellow beans\nCannellini beans; white kidney beans\nButter beans; Butter bean; Yellow bean\nBlack-eyed peas\nSplit peas\nGreen peas\nSweet peas\nCorn on the cob\nBaby corn\nSweet corn\nWhite corn\nPopcorn\nHominy\nSummer squash\nWinter squash\nGourd\nBitter gourd\nBottle gourd\nChinese broccoli\nYu choy\nShiso\nPerilla\nDrumstick\nYard-long beans\nCollards; Collard greens\nKale sprouts\nSea beans\nSkirret\nMashua\nYautia; malanga; taro coco\nDasheen\nEddoe\nBreadfruit\nGreen papaya\nGreen mango\nGreen banana\nJackfruit\nHeart of palm\nArtichoke hearts; Artichoke heart\nPickles\nSauerkraut\nKimchi\nMixed vegetables\nVeggies\nSalad; leafy greens; salad greens\nCorn kernels\nFrench fries; French-fried potatoes; Fries; Chips\nTater tots\nHash browns\nMashed potatoes; Mashed potato; mashed potatoes\nBaked potato\nBean; Edible bean; Beans; common bean; bean\nRaw vegetable; Rabbit food\nSalad green; Salad greens\nPea; peas\nHome fries; Home-fried potatoes\nJacket potato\nSoy; Soybean; Soya; Soya bean\nHot pepper\nTabasco; Red pepper\nSweet pepper; Bell pepper\nBell pepper; sweet pepper; mixed peppers\nGreens; Leafy vegetable\nCrisphead lettuce; Iceberg lettuce; Iceberg\nCommon bean\nFresh bean\nShell bean\nSieva bean; Butter bean; Butterbean; Civet bean\nHaricot vert; Haricots verts; French bean\nString bean\nSnap bean\nCherry tomato\nRoot vegetable\nGlobe pepper\nKentucky wonder; Kentucky wonder bean\nScarlet runner; Scarlet runner bean; Runner bean; English runner bean\nPieplant; Rhubarb\nSpanish onion\nPurple onion; Red onion\nGreen onion; Spring onion; Scallion\nField pea\nCajan pea; Pigeon pea; Dahl\nGreen pea; Garden pea; garden pea\nSplit-pea; Split pea; split peas\nSugar snap pea\nSnow pea; Sugar pea; mangetout; snow peas\nSprout\nGumbo; Okra\nBermuda onion\nPlum tomato; Processing tomato; Paste tomato\nCos lettuce; Romaine; Romaine lettuce\nYam\nOyster plant; Vegetable oyster\nVegetable marrow\nHead cabbage\nChinese cabbage; Celery cabbage; Chinese celery; nappa cabbage\nWild spinach\nLamb's-quarter; Pigweed; Wild spinach\nButtercup squash\nWhite turnip\nTurnip greens; Turnip green; turnip greens\nTurban squash\nPascal celery; Paschal celery\nJerusalem artichoke; Sunchoke\nChicory escarole; Endive; Escarole\nField soybean\nGreen soybean\nKail\nChop-suey greens\nFrench sorrel\nChard; Swiss chard; Spinach beet; Leaf beet\nGherkin; pickled or unpickled gherkin\nUruguay potato\nSugar beet\nJulienne; Julienne vegetable\nGoa bean\nFrijole\nBelgian endive; French endive; Witloof; Chicory\nCress\nFlageolet; Haricot; Flageolets; flageolet beans\nCruciferous vegetable\nWinter cress\nGarden cress\nVidalia onion\nWinter crookneck squash\nCushaw\nCocozelle\nCrookneck; Crookneck squash; Summer crookneck\nScorzonera; Black salsify\nMangel-wurzel\nSolanaceous vegetable\nChipotle; chipotle chilli; chipotle chile\nSalad burnet\nCeltuce; stem lettuce; celery lettuce\nButterhead lettuce\nButtercrunch\nPotherb\nLegume\nMarrowfat pea\nFordhooks\nBelgian vegetable\nAustrian vegetable\nThinly-shredded vegetable\nDiced vegetable\nVegetable rod\nLeaf vegetable\nSalsifi; Salsify\nAubergine; Eggplant\nBeetroot; Beet\nRaw beetroot; Beet (raw); Beet (uncooked)\nGreen garlic\nTaro tuber\nCassava root; Manioc root\nFlat bean\nCooked broad bean\nCooked garden pea\nGreen tomato\nCherry plum tomato; Baby plum tomato; Cherry plum tomatoes\nDatterini tomato\nSan Marzano tomato; San marzano tomatoes; san marzano tomato\nProvencal-style tomato; Breaded tomatoes stuffed with garlic and parsley\nPumpkin tomato\nTomato off season raw\nHeirloom tomatoe; Heritage tomatoe\nPeeled tomato; Canned peeled tomato; Peeled tomatoes\nCooked turnip\nPeeled turnip\nGolden Ball turnip; Orange Jelly turnip; Golden Ball\nCooked rutabaga; Cooked swede\nCooked cassava; Cooked manioc root\nCooked taro tube\nRadish pickle; marinated radish\nRed radish; Radishes (red)\nBlack radish; Radishes (black)\nDaikon radish; Daikon; White radish\nRed radish pickle; marinated red radish\nCooked sweet pepper\nGreen sweet pepper; Green bell pepper\nYellow sweet pepper; Sweet peppers (yellow)\nRed bell pepper; Red sweet pepper\nPiquillo pepper\nCooked sweet yellow pepper\nCooked sweet green pepper\nSmall cucumber; Gherkins (non-pickled)\nCooked Swiss chard\nGrated carrot; Unseasoned grated carrot; Unseasoned shredded carrot\nCooked carrot\nCooked Brussels sprout\nCooked broccoli\nGraffiti eggplant\nOkra powder\nCooked salsify\nBlack salsify\nCurly endive\nRed endive\nGreen endive\nNew Zealand spinach\nLeaf salad; Green salad\ncorn salad; common cornsalad; lamb's lettuce\nrocket; arugula; garden rocket\nCooked spinach\nSpinach young leave; Baby spinach\nCooked New Zealand spinach\nLoose lettuce leave\nLittle gem lettuce; Sucrine\nRomaine lettuce; co\nBatavia lettuce; Batavia\nFrillice iceberg lettuce; Frillice lettuce\nBrussels soil-grown Belgian endive\nCooked cauliflower\nMashed cauliflower\nPointed cabbage\nWhite cabbage\nGreen cabbage\nBoiled kohlrabi; Kohlrabi cooked in water\nCurly kale\nCooked curly kale\nCooked Chinese cabbage; Cooked nappa cabbage\nBoiled red cabbage; Red cabbage cooked in water\nBoiled green cabbage; Green cabbage cooked in water\nFennel bulb\nRhubarb; Rhubarb stalk\nCooked leek\nBoiled fennel; Fennel cooked in water\nFenland Celery\nCelery stalk\nCooked celeriac\nCooked celery stalk\nCooked cardoon\nAsparagus head; Asparagus heads\nMiniature asparagu\nGreen asparagu; Green asparagus\nPurple asparagu\nWhite asparagu; White asparagus\nPeeled asparagu\nPeeled white asparagu; Peeled purple asparagu\nCooked globe artichoke\nCooked parsnip\nCooked Jerusalem artichoke\nPeeled sweet potato\nCooked sweet potato\nVegetable blend; vegetable mix; mixed vegetables\nGreen vegetable\nSprouted vegetable\nBrassica\nStalk vegetable\nShoot vegetable\nArrowhead\nKanpyo; dried gourd strips\nFuki\nOnion-family vegetable\nBorage\nAloe vera\nJapanese pepper\nFruit vegetable\nNelumbo\nPisto\nBroad bean flour\nSweetcorn; sweet corn; sweet corn in kernels\nMarrowfat peas; marrowfat pea\nYellow pea\nEdible-podded pea\nGrey pea; grey peas\nGrass pea; grasspea; grass peas\nGarden peas; English peas; petits pois\nLarge garden peas\nGarden peas flour\nMixed beans; bean mix\nPulse; pulses\nImmature cowpeas; immature blackeyes\nCowpea; cowpeas\nRice bean\nPrecooked lentils\nGreen lentils\nYellow lentils\nRed lentils\nBlack lentils\nBrown lentils\nSprouted lentils\nLentil flour\nWholemeal lentil flour\nPardina lentils\nBlack lentil flour\nOrganic red lentils\nRed lentil flour\nOrganic green lentils\nPuy lentils\nCooked green lentils\nPedrosillano chickpeas\nBlack chickpea; black chickpeas\nCooked chickpeas; boiled chickpeas\nSoaked chickpeas\nRehydrated chickpeas\nChickpea flour; chick pea flour; gram flour\nBrown cowpea\nWhite cowpea\nLarge lima beans\nBaby lima beans\nCarob bean; locust bean; carob seeds\nSoya bean; soy beans; soya beans\nHyacinth bean; lablab beans; dolichos beans\nWhite beans; navy beans; great northern beans\nBoston bean\nRed bean; red beans; red kidney beans\nBrown kidney bean; brown rajmah; brown rajma\nBlack kidney bean; black rajmah; black rajma\nHorse gram; kulthi\nBlack gram; urd bean; urd\nBorlotti bean; borlotti; cranberry bean\nBrown beans\nLupin bean; lupine bean; lupin\nMoth bean; matki; mothbean\nMeat bean; bean of Bresse; Chartreuse and Oisan bean\nPink bean; pink beans; habichuelas rosadas\nCooked split peas\nGreen split pea\nYellow split pea\nSplit pea flour\nLupin grit\nLupin flour; lupine flour\nGreen flageolets\nWhite lentil; Ivory White Lentils\nMung bean sprout; mung bean seedlings\nMung dal; moong dal\nYellow mung dal; yellow moong dal\nBlack turtle bean\nSmall white beans\nLarge white beans\nLingot beans; white lingot beans\nCastelnaudary lingot beans\nWhite hyacinth bean; white field bean\nBrown hyacinth bean; brown field bean\nBlack hyacinth bean; black field bean\nManteiga bean; manteiga beans\nSoya flour; soy flour; soybean meal\nGreen soy bean\nBlack soy bean\nBrown soybean\nWhite soybean; yellow soybean\nSprouted soybeans\nHulled soya bean\nSoy bran; soya bran\nOkara; soy pulp\nMukimame; shelled edamame\nDefatted soy flour\nRestructured soya flour\nExtra-fine green beans\nPureed green bean\nRound green beans\nMatoki; matoke; matokee\nPlantain banana\nDrumstick pods\nCapsicum annuum\nChayotte; chayote\nGiant squash\nWhite-flowered gourd; bottle gourd; calabash gourd\nDishcloth; towelgourd; sponge gourd\nCustard squash\nCourgette; zucchini\nAkee apple; ackee apple; akee\nBaby cucumber; baby cucumbers; small cucumber\nPickled cucumber\nVinegar cucumbers\nCucumber or gherkin; cumcumber or gherkin\nPickled gherkin; pickle; pickles\nVinegar gherkin\nKoroneiki; Koroneiki olives\nTaggiasca olive\nGreen olive; green olives\nBlack olive\nStuffed olives\nPitted olive\nKalamata olive\nKalamon olive\nWhole kalamon olive\nHalkidiki olive; Halkidiki olives\nPitted green olives\nArbequina olive\nGordal olive\nManzanilla olive\nGrilled courgette\nSpaghetti squash pulp\nPumpkin pulp\nRed kuri squash\nOrganic tomato\nGrilled tomato\nChopped tomato; chopped tomatoes\nTomato cubes\nSifted tomato\nOrange tomato\nYellow tomato\nDouble concentrated tomato\nSundried tomatoes; sun-dried tomato\nRivolo cherry tomato\nTabasco chile\nAncho peppers; ancho pepper; ancho chilli\nHungarian peppers; Hungarian Wax pepper\nSerrano peppers; serrano pepper\nPasilla peppers\nPreserved chili pepper\nRed chili pepper; red chili; red chilli pepper\nGreen chili pepper; green chili; green chilli pepper\nHot chili peppers; hot pepper\nEspelette chili pepper\nJalapeno pepper\nBird's eye chili; thai chili; bird's eye chilli\nAleppo pepper; aleppo chilli; aleppo chili\nScotch bonnet pepper; scotch bonnet peppers; scotch bonnet chilli\nHabanero chili; habanero chili pepper; habanero chile\nGuajillo chili\nFriggitello; friggitelli; Golden Greek pepper\nPeri-peri; peri peri; piri-piri\nKorean chili pepper\nPoblano chili\nHot friggitello\nCanned pimiento\nGreen jalapeno peppers; green jalapeno\nHot jalapeno pepper; hot jalapeno\nSambal oelek\nKanzuri\nYellow bell pepper; yellow pepper; yellow capsicum\nGreen bell pepper; green capsicum\nRed grilled pepper; red grilled capsicum\nItalian bell pepper\nGrilled aubergines\nCalifornia avocado\nFlorida avocado\nHass avocado; hass avocadoes\nBatavia\nWild rocket\nOak leaf lettuce\nSalad mix\nMixed salad\nPointed cabbage mix\nBaby arugula\nGreen baby batavia\nRed baby batavia\nLollo rosso\nLollo bionda\nBurdock root\nTuber; tubers; tuber vegetable\nTaproot vegetable; tap-root vegetable\nStarchy root vegetable\nVegetable oyster\nAsclepias\nYambean; Mexican turnip\nTable potatoes\nWaxy potato; waxy potatoes; firm potato\nBritish potato\nSwedish potato\nPotato flour\nPrecooked potato\nCooked potato\nPotato skin\nPotato flakes\nInstant mashed potatoes\nChinese yam; Japanese mountain yam; satsuma imo\nCassava flour\nOrganic sweet potato\nPurple sweet potato\nParsley root\nWhite icicle radish\nRadish sprouts\nSprouted radish seed\nHorseradish oil\nYellow carrot\nOrange carrot\nViolet carrot\nBlack carrot; black carrots\nConcentrated black carrot; black carrot concentrate\nRed beetroot\nBeetroot sprouts\nCooked red beetroot\nEppaw\nTigernut\nTahitian taro\nTigernut milk\nChive bunch\nChive sprig\nChive seasoning\nGarlic clove\nGarlic bulb; head of garlic\nTender garlic\nBlack garlic\nWild garlic; ramsons; buckrams\nGarlic oil\nGarlic vinegar\nRed shallot\nOnion paster\nOnion oil\nSpring onion; green onion; scallions\nOnion sproute\nSmall white onions; silverskin onions; silverskins\nRed onion; red onions\nRoscoff onions\nRoscoff PDO onions\nWelsh onion; bunching onion; long green onion\nLeek sprouts\nBamboo\nTaro shoots\nPokeberry shoots\nSasa veitchii\nViolet asparagus\nGreen asparagus heads\nWhite asparagus heads\nGlobe artichoke\nChicory root\nSea kale; seakale; crambe\nCelery leaves\nCelery seed\nCauliflower florets\nGreen cauliflower\nRapini; broccoli rabe; broccoli raab\nPak choi; bok choy; pok choi\nMustard spinach; komatsuna\nMustard cabbage; gai choy; Chinese mustard\nLacinato kale; Tuscan kale; black kale\nRed pointed cabbage\nBroccoli floret; broccoli top\nBroccoli cress\nRomanesco broccoli; Broccolo Romanesco; Romanesque cauliflower\nBroccoli leaves\nBroccoli stalks; broccoli stalk\nAmaranth leaves\nAgathi leaves\nBasella leaves; Malabar spinach; vine spinach\nBathua leaves\nBetel leaves\nChicory greens\nSpring greens\nLeafy tips cowpeas\nGarland chrysanthemum; chrysanthemum leaves\nDock\nDrumstick leaves\nFiddlehead fern\nFirewood leaf; firewoord leaves\nPumpkin leaves; pumpkin leaf\nGarden orache; orach\nLand cress; American cress; winter cress\nSweet potato leaves\nTaro leaves\nVine leaf; vine leaves\nParsley\nParsley sprig\nParsley bunch\nFlat-leaf parsley; Italian parsley\nCurly parsley\nNettle leaf; nettle leaves\nSpinach leaves\nSpinach or amaranth\nRed chard\nBroad-leaved endive; Batavian endive; escarole\nBig betel leaves\nSmall betel leaves\nGreen amaranth leaves\nRed amaranth leaves\nJulienne mix\nLion's mane; yamabushitake; bearded tooth fungus\nMixed mushrooms\nForest mushroom\nGreek-style marinated mushrooms\nCantharellus; cantharelle\nBoletus\nDark cep; bronze bolete\nPine bolete\nLeccinum\nImleria\nCultivated mushroom\nField mushroom\nHoney mushroom\nCraterellus\nKikurage mushroom\nMilkcap\nEnoki mushrooms; enokitake; golden needle mushrooms\nPepeao; pepeiao; wood ear mushroom\nMaitake mushroom; maitake mushrooms\nChestnut mushroom; pholiota; chestnut mushrooms\nSuillus\nStraw mushroom\nPleurotus\nFairy ring mushroom; Scotch bonnet mushroom\nWood ear; black fungus\nBlack truffle\nSummer truffle\nTuber magnatum\nVelvet bolete; variegated bolete\nSlippery jack; sticky bun; Suillus luteus\nWeeping bolete; Suillus granulatus\nSaffron milk cap; red pine mushroom\nLactarius sanguifluus; lactarus sanguifluus\nTremella fuciformis\nYellow foot\nChampignon; cultivated mushrooms; cup mushroom\nButton mushroom; white mushroom; white mushrooms\nBrown mushroom; brown mushrooms\nImleria badia; bay bolete\nRed-capped scaber stalk\nScaber stalk; birch bolete; rough-stemmed bolete\nCep; porcini mushroom; porcini mushrooms\nSummer cep; Boletus reticulatus; reticulatus\nGolden chanterelle; cantharellus cibarius"},{"id":"pizza_toppings","cat":"Food & Drink","q":"Name a pizza topping","level":1,"a":"Pepperoni\nCheese; Mozzarella; Double Cheese; Nacho Cheese\nMushrooms; Mushroom; Truffle Mushrooms; Portobello Mushrooms; Button Mushrooms\nSausage\nPineapple\nOnions; Onion; White Onion; Onion Slices\nOlives; Black Olives; Olive\nBacon\nHam\nGreen Peppers; Bell Peppers; Peppers; Sweet Peppers; Orange Peppers; Capsicum\nChicken\nJalapenos; Jalapeno; Green Chile; Green Chili; Hatch Chile\nTomatoes; Tomato; Sliced Tomato; Tomato Slices\nSpinach\nAnchovies; Anchovy\nBasil\nGarlic\nGround Beef; Beef; Hamburger; Burger; Mince; Minced Beef\nSalami; Genoa Salami\nExtra Cheese\nBanana Peppers\nFeta\nArtichokes; Artichoke Hearts\nRed Onion; Spanish Onion\nSun-dried Tomatoes\nPesto\nBBQ Chicken\nBuffalo Chicken\nMeatballs\nCanadian Bacon\nProsciutto\nArugula; Rocket\nRicotta\nGoat Cheese\nParmesan; Parm; Grana Padano\nHot Honey\nPickles\nCorn; Sweetcorn; Sweet Corn\nBroccoli\nEggplant; Aubergine\nZucchini; Courgette\nShrimp; Prawns; Prawn\nTuna\nEgg\nPotato; Potatoes\nCapers\nRoasted Red Peppers\nGreen Olives; Green olives\nKalamata Olives; Kalamata olives\nChorizo\nPulled Pork; Pulled pork\nSteak\nSoppressata; Sopressata; Soppresata\nCapicola\nNduja\nMortadella\nCalabrese\nGorgonzola\nBurrata\nFresh Mozzarella; Fresh mozzarella; Bufala Mozzarella; Buffalo Mozzarella\nProvolone\nCheddar\nPineapple and Ham\nOregano\nChili Flakes; Red Pepper Flakes; Chili flakes; Red pepper flakes\nTruffle\nFigs\nPear\nCaramelized Onions; Caramelized onions\nKale\nBrussels Sprouts\nButternut Squash\nSweet Potato\nAvocado\nCilantro\nPine Nuts\nWalnuts\nClams\nSmoked Salmon; Smoked salmon\nCrab\nLobster\nSquid; Calamari\nMussels\nChicken Tikka\nPaneer\nKimchi\nBulgogi\nPeking Duck\nDuck\nLamb\nGyro\nTaco Meat\nRefried Beans\nBlack Beans\nMac and Cheese\nFries\nHot Dog\nPeas\nMayonnaise; Mayo\nRanch\nHummus\nTzatziki\nSriracha\nAlfredo Sauce\nPickled Onions\nPepperoncini\nCherry Peppers; Cherry peppers\nHot Peppers; Hot peppers\nGhost Pepper\nHabanero\nSauerkraut\nBratwurst\nPastrami\nCorned Beef\nPhilly Steak\nChicken Wings\nMozzarella\nPecorino\nFontina\nAsiago\nGruyère\nBrie\nTaleggio\nSmoked gouda\nGouda\nSwiss cheese\nMonterey Jack\nCotija\nQueso fresco\nMascarpone\nStracciatella\nHalloumi\nScamorza\nSmoked mozzarella\nBocconcini\nTurkey pepperoni\nChicken sausage\nAndouille\nKielbasa\nLinguiça\nSpam\nGround turkey\nMerguez\nSpeck\nBresaola\nPancetta\nGuanciale\nCoppa\nFinocchiona\nPork belly\nBrisket\nBarbacoa\nAl pastor\nCarne asada\nTeriyaki chicken\nJerk chicken\nShawarma\nButter chicken\nChicken parm\nFried chicken\nPopcorn chicken\nChicken nuggets\nBacon bits\nCherry tomatoes\nHeirloom tomatoes\nRoasted garlic\nShallots\nLeeks\nScallions; Green onions\nChives\nRed peppers\nYellow peppers\nBell peppers\nPoblano\nShishito peppers\nFresno chili\nSerrano peppers\nRoasted corn\nElote\nAsparagus\nCauliflower\nFennel\nRadicchio\nSwiss chard\nBeets; Beetroot\nCarrots\nRoasted potatoes\nHash browns\nEdamame\nChickpeas\nPortobello\nShiitake\nOyster mushrooms\nPorcini\nCremini\nCastelvetrano olives\nBlack olives\nPickled jalapeños\nMango\nPeaches\nApples\nGrapes\nBlueberries\nCantaloupe\nDates\nCranberries\nPomegranate\nHoney\nBalsamic glaze; Balsamic Glaze; Balsamic Vinegar; Balsamic\nMaple syrup\nPumpkin\nMint\nParsley\nThyme\nRosemary\nSage\nDill\nSesame seeds\nFried egg\nQuail egg\nBacon jam\nOnion jam\nFig jam\nGiardiniera\nCheese curds\nDoritos\nTakis\nHot Cheetos\nPotato chips\nBananas\nKiwi\nSausage crumbles\nGyro meat\nFrench fries\nLime\nTandoori chicken\nCurry\nDill pickles\nOlive oil\nVegan cheese\nTofu\nTempeh\nSeitan\nSoyrizo\nPlant-based sausage\nPistachios\nHot sauce\nMarinara\nCheese crust\nStuffed crust\nCinnamon sugar\nChocolate\nNutella\nMarshmallows\nStrawberries\nSprinkles\nPhilly cheesesteak\nCheeseburger\nTaco\nChicken bacon ranch\nPepperoni cups\nHawaiian\nSupreme\nMeat lovers\nVeggie\nMargherita\nWhite sauce\nAlfredo\nBuffalo sauce\nBBQ sauce; BBQ Sauce; Barbecue Sauce\nGarlic butter; Garlic Butter\nBlue cheese\nPepper jack\nCalabrian chili\nCarnitas\nItalian sausage\nTruffle oil\nTomato Sauce; Sauce; Pizza Sauce; Red Sauce\nChilies; Chili; Chilli; Chillies; Chili Peppers; Chile\nFried Onions; Crispy Onions; Onion Rings\nGreen Onions; Spring Onion; Spring Onions; Scallions\nChicken Fajita; Fajita\nVegan Sausage; Vegetarian Sausage; Veggie Sausage; Plant-based Sausage\nVegan Pepperoni; Veggie Pepperoni\nVegetables\nKetchup\nMustard\nHoisin Sauce; Hoisin\nSoy Sauce\nSalsa\nGuacamole\nSour Cream\nCream Cheese\nCottage Cheese\nRomano; Pecorino Romano\nManchego\nBlack Pepper; Pepper\nSalt; Sea Salt\nButter\nLettuce\nCabbage\nCelery\nCucumber; Cucumbers\nRadish; Radishes\nBeans; Baked Beans\nTurkey\nPork\nDoner Kebab; Kebab; Doner; Donair\nOctopus\nSeafood\nFish\nSardines; Sardine\nSalmon\nCaviar\nOysters; Oyster\nScallops; Scallop\nCrawfish; Crayfish\nSnails; Escargot\nAlligator\nCrocodile\nKangaroo\nReindeer\nVenison; Deer\nVeal\nRoast Beef\nRibs; Rib Meat\nBologna; Baloney\nTasso Ham; Tasso\nBlack Pudding\nCrickets\nTater Tots\nChips; Potato Chips; Crisps\nChipotle\nTomatillo; Tomatillos\nTarragon\nMicrogreens\nWatercress\nEndive\nBok Choy; Pak Choi\nDandelion Greens; Dandelion\nNettles\nOkra\nPlantain; Plantains\nYam; Yams\nTurnip; Turnips\nParsnip; Parsnips\nSeaweed; Nori\nQuinoa\nFalafel\nRice\nPasta\nMacaroni\nNoodles\nRamen\nBread\nCroutons\nBreadcrumbs\nNachos; Tortilla Chips\nAlmonds; Almond\nCashews; Cashew\nPeanuts; Peanut\nPeanut Butter\nNuts\nRaisins\nCherries; Cherry\nOrange; Oranges\nLemon\nCoconut\nWatermelon\nChocolate Chips\nCinnamon\nSugar\nCaramel\nCookie Dough\nIce Cream"},{"id":"ice_cream","cat":"Food & Drink","q":"Name an ice cream flavor","level":1,"a":"Vanilla\nChocolate\nStrawberry\nMint chocolate chip; Mint chip; Mint choc chip; Mint\nLicorice\nCookies and cream; Cookies n cream; Oreo\nCookie dough; Chocolate chip cookie dough\nRocky road\nButter pecan\nNeapolitan\nCoffee\nChocolate chip\nPistachio\nBirthday cake; Cake batter\nSalted caramel; Caramel\nCotton candy\nMoose tracks\nRainbow sherbet; Sherbet\nCherry Garcia; Cherry\nPeanut butter cup; Peanut butter\nButterscotch\nFrench vanilla\nMango\nCoconut\nBanana\nBlack raspberry; Raspberry\nLemon\nLime\nOrange\nMatcha; Green tea\nChocolate fudge brownie; Brownie; Chocolate Fudge Brownie\nRum raisin\nDulce de leche\nBubblegum; Bubble gum\nSuperman\nBlue moon\nTutti frutti\nSpumoni\nPralines and cream; Pralines and Cream\nCookies and cream cheesecake; Cheesecake\nMaple walnut\nPeach\nBlueberry\nToasted marshmallow; Marshmallow\nHoney lavender; Lavender\nUbe\nRed bean\nBlack sesame\nStracciatella\nHazelnut; Gianduja\nPumpkin\nEggnog\nPeppermint\nCinnamon\nHorchata\nLychee\nEarl grey\nBrown butter\nChunky monkey; Chunky Monkey\nPhish food; Phish Food\nHalf baked; Half Baked\nTiramisu\nKey lime pie; Key lime\nFig\nOlive oil\nAvocado\nChocolate chip cookie\nMint chip\nStrawberry swirl\nChocolate marshmallow\nCoffee almond fudge\nMocha chip\nMocha almond fudge\nChocolate almond\nChocolate cherry\nCherry chocolate chip\nBlack forest\nGerman chocolate cake\nBoston cream pie\nLemon meringue\nLemon custard\nFrozen custard\nVanilla custard\nBanana pudding\nRice pudding\nBread pudding\nCheesecake\nBlueberry cheesecake\nRaspberry cheesecake\nPumpkin cheesecake\nOatmeal cookie\nSnickerdoodle\nSugar cookie\nAnimal cracker\nTeddy Grahams\nCookie crumble\nBrownie\nFudge brownie\nBrownie sundae\nHot fudge sundae\nCaramel sundae\nOrange dreamsicle\nCherry limeade\nPink lemonade\nLemonade\nMojito sorbet\nRaspberry sorbet\nStrawberry sorbet\nCoconut sorbet\nChocolate sorbet\nGrapefruit\nTangerine\nBlood orange\nCranberry\nPlum\nApricot\nCherry blossom\nSakura\nHojicha\nGenmaicha\nThai tea\nMilk tea\nBoba\nBrown sugar boba\nMango sticky rice\nPandan\nJackfruit\nDurian\nCorn\nCalamansi\nSoursop\nChikoo\nPistachio rose\nCardamom\nMalai kulfi\nGulab jamun\nFalooda\nPaan\nTres leches\nChurro\nCajeta\nArroz con leche\nCafé con leche\nPonche\nBrigadeiro\nAçaí\nStroopwafel\nSpeculoos\nCrème brûlée\nCrème fraîche\nMascarpone\nRicotta\nZabaglione\nGianduja\nCannoli\nPanna cotta\nAffogato\nCookie dough brownie\nChocolate chunk\nRocky road brownie\nMarshmallow swirl\nPeanut butter swirl\nPeanut butter fudge\nPeanut butter cookie dough\nReese's Pieces\nOreo mint\nThin Mints\nSamoas\nTagalongs\nGirl Scout cookie\nPop-Tart\nFruit Loops\nCap'n Crunch\nCinnamon Toast Crunch\nFrosted Flakes\nCocoa Puffs\nTrix\nCheerios\nCornflake\nPopcorn\nCaramel popcorn\nKettle corn\nPotato chip\nChocolate covered pretzel\nChocolate covered strawberry\nChocolate covered banana\nChocolate covered cherry\nCherry cordial\nPeppermint bark\nGingersnap\nSweet potato pie\nPecan pie\nCherry pie\nBlueberry pie\nLemon bar\nLavender honey\nHoneycomb\nRocky road fudge\nMoose tracks fudge\nMarshmallow fluff\nButter Brickle\nTriple Chocolate\nBiscoff\nSoft serve\nDippin' Dots; Dippin Dots\nMamey\nLucuma\nGoat cheese\nBacon\nGarlic\nSweet Cream\nEverything But The...; everything but the\nTin Roof; Tin Roof Sundae\nMint Oreo\nAmericone Dream\nTonight Dough; The Tonight Dough\nCookie Dough Chunks\nMilk & Cookies\nCaramel Chew Chew\nCoffee Coffee BuzzBuzzBuzz\nNew York Super Fudge Chunk\nPistachio Pistachio\nMint Chocolate Cookie\nCake Batter Cookie Dough\nBirthday Cake Remix\nCookie Monster\nJamoca Almond Fudge\nGold Medal Ribbon\nWorld Class Chocolate\nDaiquiri Ice\nPink Bubblegum\nChocolate Chip Cookie Dough; Chocolate chip cookie dough\nBlack cherry\nCherry vanilla\nChocolate peanut butter\nPeanut butter chocolate\nCookie butter\nOreo cookie\nS'mores\nMint\nChocolate mint\nDouble chocolate\nDark chocolate\nWhite chocolate\nCaramel swirl\nCaramel\nCaramel cone\nFudge\nMud Pie\nHot fudge\nFudge ripple\nVanilla bean\nStrawberry cheesecake\nRaspberry ripple\nOrange creamsicle; Creamsicle\nOrange sherbet\nLime sherbet\nLemon sorbet\nTurtle\nMango sorbet\nSorbet\nGelato\nFrozen yogurt; Froyo\nMocha\nEspresso\nCappuccino\nChai\nGinger\nRose\nSaffron\nKulfi\nTaro\nSweet corn\nCereal milk\nFruity Pebbles; Cereal\nLucky Charms\nStrawberry shortcake\nBanana split\nBananas Foster\nCoconut almond\nAlmond\nButter almond\nPecan\nWalnut\nPraline\nToffee\nHeath bar\nReese's\nM&M\nSnickers\nTwix\nButterfinger\nKit Kat\nBrownie batter\nCake batter\nRed velvet\nCarrot cake\nApple pie\nPeach cobbler\nBlackberry\nGrape\nWatermelon\nPineapple\nPassion fruit\nGuava\nDragon fruit\nHoneydew\nCantaloupe\nNutella\nMarshmallow\nGraham cracker\nPretzel\nSalted pretzel\nSea salt caramel\nHoney\nMaple\nSea Salt\nCinnamon roll\nGingerbread\nCandy cane\nMint chocolate\nRainbow\nUnicorn\nMonster cookie\nCoffee toffee\nTiger tail\nBlue raspberry\nSour cherry\nIce cream bar; Ice creams on a stick\nIce cream cone\nIce cream tub; Ice cream cup\nIce cream sandwich\nStrawberry ice cream tub\nCoconut ice cream tub\nPistachio ice cream tub\nVanilla ice cream tub\nCoffee ice cream tub\nChocolate ice cream tub\nNougat ice cream tub\nChestnut ice cream tub; chestnut ice cream\nStracciatella ice cream tub\nWalnut ice cream tub\nHazelnut ice cream tub\nBerries ice cream tub; Berry ice cream tub\nMint ice cream tub\nLemon ice cream tub\nVanilla ice cream cone\nChocolate-Pistachio ice cream cone\nChocolate-Vanilla ice cream cone\nStrawberry-Vanilla ice cream cone\nCoffee-Vanilla ice cream cone\nChocolate-Mint ice cream cone\nMini ice cream cone\nCoated ice cream bar"},{"id":"breakfast","cat":"Food & Drink","q":"Name a breakfast food","level":1,"a":"Eggs; Egg; Scrambled Eggs\nBacon\nPancakes\nWaffles\nCereal\nToast\nOatmeal; Porridge\nFrench Toast\nSausage\nBagel\nYogurt\nMuffin\nCroissant\nHash Browns\nOmelette; Omelet\nFried Egg\nGrits\nBiscuits\nDonut; Doughnut\nFruit\nGranola\nAvocado Toast\nSmoothie\nBreakfast Burrito\nEggs Benedict\nCinnamon Roll; Cinnamon roll; Roll\nDanish\nScone\nEnglish Muffin\nHam\nSausage Patty\nBreakfast Sandwich; Breakfast sandwich; Sandwich\nCrepes\nHash\nCorned Beef Hash; Corned beef hash\nHome Fries; Home fries\nPoached Egg\nBoiled Egg; Hard-boiled Egg\nSoft-boiled Egg\nSunny Side Up\nQuiche\nFrittata\nHuevos Rancheros; Huevos rancheros\nChilaquiles\nShakshuka\nBagel and Lox\nLox; Smoked Salmon\nCream Cheese\nPeanut Butter\nJam; Jelly\nSyrup\nToaster Strudel\nPop-Tarts; Pop Tart\nEggo\nCream of Wheat\nMuesli; Granola\nAcai Bowl\nChia Pudding; Chia pudding\nOvernight Oats; Overnight oats\nGranola Bar\nProtein Shake\nBaked Beans\nCheese\nBlack Pudding; Black pudding\nGrilled Tomato\nMushrooms\nFull English\nKippers\nCongee\nMiso Soup\nNatto\nRice\nIdli\nDosa\nParatha\nPoha\nUpma\nMenemen\nSimit\nFul Medames\nArepa\nTamal\nPain au Chocolat\nBrioche\nBaguette\nCrumpet\nJohnnycake\nScrapple\nSpam\nChicken and Waffles\nBiscuits and Gravy\nCountry Ham\nSteak and Eggs\nBreakfast Tacos; Breakfast tacos\nMigas\nKolache\nCoffee Cake; Coffee cake\nBanana Bread; Banana bread\nZucchini Bread\nBlueberry Muffin; Blueberry muffin\nMonkey Bread\nDutch Baby; Dutch baby\nClafoutis\nBlintzes\nLatkes\nBialy\nPastry\nBear Claw\nFritter\nBeignet\nChurro\nToad in the Hole\nEgg in a Basket\nEggs in Purgatory\nKedgeree\nBubble and Squeak\nFry Bread\nLoco Moco\nTapsilog\nPandesal\nKaya Toast\nRoti Canai\nNasi Lemak\nDim Sum\nYoutiao\nJianbing\nBaozi\nBanana\nOrange juice; OJ\nCoffee\nFrozen waffles\nMalt-O-Meal\nApple\nOrange\nGrapefruit\nProtein bar\nBread\nLeftover pizza\nLucky Charms\nCheerios\nHoney Nut Cheerios\nFrosted Flakes\nCinnamon Toast Crunch\nFroot Loops; Fruit Loops\nCocoa Puffs\nRaisin Bran\nSpecial K\nRice Krispies\nCap'n Crunch; Captain Crunch\nEgg sandwich\nSausage egg and cheese\nBreakfast casserole\nSticky buns\nBreakfast potatoes\nTater tots\nFried rice\nTortilla\nPan dulce\nConchas\nMenudo\nPozole\nSpam musubi\nEgg tart\nJook\nAloo paratha\nSweet roll\nCruller\nEgg in a hole\nDeviled eggs\nOver easy eggs; over easy\nEgg whites\nTurkey bacon\nCanadian bacon\nBreakfast links\nKielbasa\nCream cheese bagel\nEverything bagel\nHot chocolate; hot cocoa\nTea\nMilk\nChocolate milk\nApple juice\nParfait; Yogurt parfait\nSmoothie bowl\nEggo waffles; Eggo\nScrambled eggs\nFried eggs\nSunny side up eggs\nPoached eggs\nHard boiled eggs\nEgg McMuffin\nBreakfast pizza\nBelgian waffles\nChorizo and eggs\nKolaches\nPastelitos\nCroque madame\nFull English breakfast; Full English\nBeans on toast\nCereal bar\nCottage cheese\nFruit salad\nBacon egg and cheese\nSausage biscuit\nChicken biscuit\nCinnamon toast\nPeanut butter toast\nPB&J\nCold pizza\nLeftovers\nBlueberries\nMelon\nBreakfast biscuit; Breakfast cookie\nBreakfast cereal\nSweet spread\nHoney\nPistachio spread\nFruit curd\nMilk jam; Dulce de leche\nFlower preserve; flower jam\nAlmond spread; almonds spread\nCaramel spread\nChocolate spread\nHazelnut spread; hazelnuts spread\nCarob spread\nSpeculoos spread\nThick syrup\nThick fruit syrup\nThick apple syrup\nThick apple pear syrup\nVegetable preserve\nFruit preserve\nFruit jelly; jelly; jelly\nextra fruit jelly; extra jelly; extra jelly\nbilberries spread\nApples jelly\nBlackberry jelly\nBlackcurrant jelly; Blackcurrants jelly\nElderberry jelly\nGuavas jelly\nLemon jelly\nMyrtles jelly\nPassion fruit jelly; Passionfruit jelly\nQuince jelly\nRaspberry jelly\nRedcurrants jelly\nSea-buckthorn jelly\nFruit jam\nVegetable jam\nExtra jam; extra fruit jam\nShelf-stable jam\nArtisan jam\nDietary jam\nAssorted jam\nRhubarb-strawberry jam\nForest berry jam\nQueen's jam\nOnion jam\nPumpkin jam\nCabell d'àngel\nRhubarb jam\nSweet pepper jam\nTomato jam; tomate jam\nApple jam\nApricot jam; Apricot Marmalade\nBerry jam\nCherry jam\nFigs jam\nKiwifruit jam; Kiwi jam; kiwi jam\nMelon jam\nPeach jam\nPear jam\nPlum jam\nQuince jam\nRosehip jam\nSea-buckthorn jam\nTropical fruit jam\nCitrus jam\nMarmalade; Marmelade\nYuzu jam\nBigarade orange marmelade\nClementine jam\nLemon jam; Lemon marmelade\nMandarin jam\nOrange jam; Orange Marmalade\nTangerine jam\nBanana jam\nGuava jam\nLychee jam; Litchi jam\nPapaya jam\nPineapple jam; Pineapple Marmalade\nMango jam\nDew jam\nGreengage plum jam\nMirabelle plum jam\nWatermelon jam\nBlueberry jam\nLingonberries jam\nMyrtles jam\nCloudberries jam\nBlackcurrant jam\nBlackberry jam\nRedcurrants jam\nGooseberries jam; gooseberry jam\nRaspberry jam\nStrawberry jam\nBilberry jam; Bilberries jam; Blaeberry jam\nGinger preserve\nGinger jam\nRose petal preserve; rose petal jam; Rose jam\nLemon curd\nClover honey\nAcacia honey\nCherry blossom honey\nCitrus honey\nEucalyptus honey\nManuka honey\nUlmo blossom honey\nCornflower honey\nHeather honey\nChestnut honey\nOak Honey\nFlower honey\nForest honey\nRaspberry honey\nLavender honey\nAlfalfa honey\nCoriander honey\nSavory honey\nThyme honey\nLychee honey\nDandelion honey\nBramble honey\nBuckwheat honey\nLinden honey\nSunflower honey\nLiquid honey\nRosemary honey\nFir honey\nPine honey\nOrange blossom honey\nMediterannean honey\nExtruded cereal\nChocolate cereal; Cereals with chocolate\nDiet breakfast cereal\nCrunchy cereal cluster\nPorridge\nCereal flake\nPuffed cereal; Popped cereal\nPuffed barley\nPuffed buckwheat\nPuffed millet\nPuffed oat\nPuffed quinoa\nPuffed amaranth\nPuffed rice\nPuffed rye\nPuffed spelt\nPuffed wheat\nPuffed Khorasan wheat; Puffed Kamut; Wholemeal puffed khorasan wheat\nPlain puffed wheat\nChocolate puffed wheat; Chocolate puffed wheat grain\nPlain puffed spelt\nChocolate puffed spelt\nHoney puffed spelt\nPlain puffed rice\nChocolate puffed rice\nExtruded cereal flake\nRolled cereal flake; Rolled cereal; Rolled grain\nBuckwheat flake\nSpelt flake\nWheat flake\nKhorasan wheat flake; Kamut flake\nRolled wheat flake\nExtruded wheat flake\nRolled spelt flake\nExtruded spelt flake\nAmaranth flake\nBarley flake\nRolled oat; Oat flake; Oatmeal\nMillet flake\nQuinoa flake\nRice flake\nRye flake\nTeff flake\nWild rice flake\nRolled oats (small)\nCorn flake; Corn-Flake\nPlain corn flake\nBircher-style muesli; Muesli flake; Bircher-style muesli flake\nCrunchy muesli\nPlain porridge\nChocolate cereal ball\nDiet chocolate breakfast cereal\nChocolate wheat shell; chocolate wheat flake; Breakfast chocolate cereals with wheat grain flake\nWheat bran stick\nHoney cereal ball; Breakfast cereals puffed corn with honey\nOat ring; Cheerio\nFilled cereal\nWhole-grain oat ring; Wholemeal oat ring\nPlain oat ring"},{"id":"sandwiches","cat":"Food & Drink","q":"Name a kind of sandwich","level":2,"a":"Peanut butter and jelly; PB&J; PBJ; Peanut butter jelly\nTomato sandwich\nGrilled cheese\nBLT\nHam and cheese\nTurkey\nClub sandwich; Sandwich made with loaf bread\nSub; Submarine\nHamburger; Burger\nHot dog\nPhilly cheesesteak; Cheesesteak\nReuben\nTuna; Tuna melt; Tuna salad\nChicken salad\nEgg salad\nMeatball sub; Meatball\nItalian sub; Italian\nCuban; Cubano\nPanini; Pannini\nPo' boy; Po boy\nSloppy joe; Sloppy Joe\nFrench dip\nMonte Cristo\nCroque monsieur\nCroque madame\nBanh mi\nGyro\nFalafel\nShawarma\nKnuckle; Knuckle Sandwich\nMcMuffin sandwich\nWrap\nBurrito\nQuesadilla\nTorta\nMuffuletta\nPatty melt\nPulled pork\nBBQ sandwich\nBrisket\nRoast beef\nPastrami\nCorned beef\nBologna\nSalami\nItalian beef\nChicken parm; Chicken parmesan\nEggplant parm\nCaprese\nVeggie\nHummus\nAvocado toast\nEgg sandwich; Egg and cheese; Fried Egg\nBacon egg and cheese; BEC\nBreakfast sandwich\nCroissant sandwich\nBagel sandwich\nLobster roll\nCrab cake\nFish sandwich; Fish fillet\nShrimp po boy; Shrimp po' boy\nFried chicken sandwich; Chicken sandwich\nBuffalo chicken\nChicken bacon ranch\nCucumber sandwich\nFluffernutter\nIce cream sandwich\nCheese sandwich\nBacon sandwich; Bacon butty\nChip butty\nFish finger sandwich\nJam sandwich\nVegemite sandwich\nElvis sandwich\nDagwood\nHero\nHoagie\nGrinder\nSpiedie\nBeef on weck\nKatsu sando; Katsu sandwich\nTamago sando; Egg sando\nFruit sando\nPambazo\nChoripan; Choripán\nChivito\nBauru\nSmørrebrød\nTramezzino\nPiadina\nDoner kebab; Kebab\nArepa\nSabich\nVada pav\nBunny chow\nFrancesinha\nBocadillo\nTorta ahogada\nLampredotto\nPorchetta sandwich\nCuban medianoche\nPan bagnat\nJambon-beurre\nCroque provençal\nBifana\nPrego\nBocadillo de calamares\nMontadito\nZapiekanka\nKaya toast\nRoti john\nBánh mì xíu mại\nGua bao; Bao bun\nRou jia mo\nEgg salad sando\nKatsu sandwich\nYakisoba pan\nKorokke pan\nHokkaido milk bread sandwich\nBake and shark\nDoubles\nCachapa\nArepa reina pepiada\nLomito\nBarros Luco\nBarros Jarpa\nButifarra\nSanguche de chicharrón\nMixto quente\nMisto quente\nBeirute\nSándwich cubano\nPastelito\nSteak sandwich\nSteak and cheese\nPhilly\nRoast pork Italian\nPork tenderloin sandwich\nLoose meat sandwich\nMaid-Rite\nRunza\nPasty\nCudighi\nMother-in-law\nGerber sandwich\nPolish boy\nHalf-smoke\nPrimanti sandwich\nGarbage plate\nHot chicken sandwich\nNashville hot chicken sandwich\nPimento grilled cheese\nGrilled PB&J\nMonte Carlo\nCuban sandwich\nFried green tomato BLT\nLobster BLT\nCrab salad sandwich\nShrimp salad sandwich\nSalmon burger\nChicken katsu sando\nChicken tikka wrap\nPaneer wrap\nKathi roll\nFrankie\nDabeli\nBombay sandwich\nBread pakora\nTurkey wrap\nVeggie wrap\nBreakfast burrito\nBreakfast wrap\nSausage McMuffin\nBacon roll\nEgg roll sandwich\nKipper sandwich\nCheese and pickle\nCheese and onion\nHam salad sandwich\nEgg and cress\nSardine sandwich\nSpam sandwich\nPeanut butter and honey\nPeanut butter and pickle\nCream cheese and jelly\nStrawberry sandwich\nBanana and Nutella\nGrilled cheese and tomato soup\nRaclette sandwich\nPizza sandwich\nStromboli\nMeatloaf sandwich\nThanksgiving sandwich\nGobbler\nTurkey cranberry sandwich\nLeftover turkey sandwich\nBaloney sandwich\nTuna melt\nTuna salad\nChicken parm sub\nPita; Pita sandwich\nCemita\nBrisket sandwich\nRachel\nHot brown\nPimento cheese\nTea sandwich; Finger sandwich\nFinger sandwich\nOpen-faced sandwich; Open faced\nPeanut butter and banana\nPeanut Butter sandwich\nNutella sandwich\nChicken sandwich\nSpicy chicken sandwich\nFilet-O-Fish; Filet o fish\nCrab cake sandwich\nOyster po' boy\nEgg McMuffin\nSausage egg and cheese\nBiscuit sandwich\nLox and bagel\nBurger\nCheeseburger\nBratwurst\nSausage sandwich\nChopped cheese\nBologna sandwich\nFried bologna\nSpam musubi\nBacon butty\nChip sandwich\nToastie; Toasted sandwich\nJaffle\nMarmite sandwich\nFairy bread\nCaprese sandwich\nVeggie sandwich\nHummus sandwich\nPortobello burger\nTofu banh mi\nChicken Caesar wrap\nTurkey club\nBánh mì thịt\nPepito\nMortadella sandwich\nBun kebab\nSandwich cookie\nLettuce wrap\nHorseshoe sandwich; Horseshoe\nJibarito\nGatsby\nChacarero\nMitraillette\nBig Mac\nWhopper\nCrunchwrap\nMcChicken\nMcGriddle\nChicken biscuit\nPimento cheese sandwich\nBanana sandwich\nMayo sandwich\nMustard sandwich\nButter sandwich\nCrisp sandwich\nPrawn sandwich\nCoronation chicken\nPloughman's\nSausage butty\nPupusa\nTaco\nKebab\nSouvlaki\nPanino\nMolletes\nMedianoche\nElena Ruz\nSchnitzel sandwich\nFried bologna sandwich\nLiverwurst sandwich\nPastrami on rye; Pastrami\nSt. Paul sandwich\nCheese steak\nFrench toast sandwich\nWaffle sandwich\nSmash burger\nSlider\nVeggie burger\nPortobello sandwich\nHummus wrap\nBLAT\nCaprese panini\nPesto chicken\nWatercress sandwich\nSoft shell crab sandwich\nTri-tip sandwich\nSugar sandwich\nPickle sandwich\nPotato Chip sandwich\nPizza sub sandwich\nBaguette sandwich; French bread sandwich; Sandwiches on French bread\nFalafel sandwich\nMonte Cristo sandwich\nDagwood sandwich\nRaw vegetable sandwich; vegetable sandwich\nHot dog sandwich\nVegetarian hot dog sandwich\nPloughman's sandwich\nReuben Sandwich\nPoultry sandwich\nmelt sandwich\nChicken wrap\nHam wrap\nVegetarian wrap; Wheat tortilla wrap filled with soy-based vegetarian\nVegetable wrap\nJerk chicken wrap\nFried chicken wrap\nTuna sandwich\nSalmon sandwich\nSurimi sandwich\nGoat cheese sandwich\nComté cheese sandwich\nMozzarella sandwich\nEmmental cheese sandwich\nCheddar sandwich\nTomme cheese sandwich\nCantal cheese sandwich\nParmesan cheese sandwich\nBrie cheese sandwich\nBLT sandwich; Baguette sandwiches with pork and vegetables and mayonnaise\nRosette Sandwich; Sandwiches filled with rosette\nCoppa sandwich; Sandwiches filled with coppa\nHam sandwich\nTurkey sandwich\nHalal hamburger; Halal burger\nBeef hamburger\nChicken hamburger; Chicken burger\nFish hamburger; Fish burger\nDouble cheeseburger\nChicken panini"},{"id":"lunchbox_food","cat":"Food & Drink","q":"Name something you'd pack in a school lunch","level":1,"a":"Sandwich\nPeanut butter and jelly; PB&J; Peanut Butter and Jelly; PBJ\nApple\nJuice box; Juice Box; Juice\nChips\nBanana\nCookies; Cookie\nLunchables\nGrapes\nGoldfish; Goldfish Crackers\nString cheese; String Cheese; Cheese Stick\nYogurt\nCarrots; Baby Carrots\nBaby carrots\nTurkey sandwich; Turkey Sandwich\nHam sandwich; Ham Sandwich\nGrilled cheese; Grilled Cheese\nCrackers\nPretzels; Pretzel\nGranola bar; Granola Bar\nFruit snacks; Fruit Snacks\nGummies\nOrange\nClementine; Cuties; Tangerine; Cutie\nApplesauce\nPudding; Pudding Cup\nJell-O\nCelery\nRanch\nHummus\nCucumber slices\nCherry tomatoes; Cherry Tomatoes\nStrawberries\nBlueberries\nWatermelon\nPineapple\nRaisins\nTrail mix; Trail Mix\nPopcorn\nCheese and crackers; Cheese and Crackers\nCheez-Its\nRitz\nAnimal crackers; Animal Crackers\nTeddy Grahams\nOreos\nChocolate chip cookies\nBrownie\nCupcake\nMuffin\nBagel\nWrap\nPita\nPasta salad\nMac and cheese\nLeftover pizza\nPizza; Leftover Pizza\nChicken nuggets; Chicken Nuggets\nHard-boiled egg; Hard Boiled Egg; Egg\nQuesadilla\nBurrito\nSoup\nThermos\nBento\nSushi\nRice balls\nNoodles\nDumplings\nWater bottle\nMilk\nChocolate milk; Chocolate Milk\nCapri Sun\nGatorade\nLemonade\nFruit cup; Fruit Cup; Fruit Salad\nGo-Gurt\nUncrustables; Uncrustable\nPringles\nDoritos\nCheetos\nRice Krispies Treat; Rice Krispie Treat\nFruit roll-up; Fruit Roll-Up; Fruit Roll-Ups\nFruit leather\nSnap peas; Snap Peas\nEdamame\nBroccoli\nPickles; Pickle\nOlives\nBeef jerky; Beef Jerky; Jerky\nSalami\nPepperoni\nCheese cubes; Cheese Cubes\nBabybel\nNutella\nPeanut butter crackers; Peanut Butter Crackers\nRice cakes; Rice Cakes\nVeggie straws; Veggie Straws\nKind bar\nNature Valley\nWater; Water Bottle\nGogurt; Go-Gurt\nCheese\nJello\nCheese Sandwich\nTuna Sandwich\nBologna Sandwich\nEgg Salad Sandwich\nChicken Sandwich\nPasta\nMacaroni and Cheese; Mac and Cheese\nSpaghetti\nSalad\nCelery and Peanut Butter; Ants on a Log\nRaspberries\nMelon\nPear\nPeach\nPlum\nKiwi\nMango\nCherries\nFruit\nCucumber; Cucumbers\nBell Pepper; Peppers\nNuts\nAlmonds\nPeanuts\nCashews\nCandy\nChocolate\nFruit by the Foot\nGushers\nHot Dog\nLeftovers\nRice\nFried Rice\nTaco\nBanana Bread\nBread\nRoll\nHam\nTurkey\nDeli Meat; Lunch Meat\nGraham Crackers\nSoda\nSmoothie\nNutella Sandwich; Nutella\nSeaweed\nChicken\nMeatballs\nMini Muffins\nDonut\nTwinkie\nLittle Debbie\nCosmic Brownie\nPop-Tart; Pop-Tarts\nCereal\nCereal Bar\nNapkin\nNote from Mom; Note\nSpoon\nFork\nIce Pack\nLunchbox\nCroissant\nRamen\nCouscous\nQuinoa\nFalafel\nAvocado\nGuacamole\nSalsa\nTortilla Chips\nDried Fruit\nDried Mango\nApple Slices\nCorn\nBeans\nBLT\nSub\nSunflower Seeds\nProtein Bar\nKit Kat\nGummy Bears\nMarshmallows\nCottage Cheese"},{"id":"soups","cat":"Food & Drink","q":"Name a soup or stew","level":2,"a":"Chicken noodle soup\nTomato soup\nClam chowder\nChili\nMinestrone\nFrench onion soup\nRamen\nPho\nBeef stew\nBroccoli cheddar; Broccoli Cheese\nGumbo\nLentil soup; Lentils soup; Soups of lentil\nMiso soup\nSplit pea soup; Split-pea soup; Split peas soup\nPotato soup\nGazpacho; Cold gazpacho soup\nBorscht\nMatzo ball soup\nWonton soup\nTortilla soup\nBisque\nPozole; Pozole rojo; Pozole verde\nEgg drop soup\nGoulash; Gulyás; Gulyas\nVegetable soup\nChicken broth; Chicken stock\nChicken soup\nBeef broth; Beef stock\nTurtle soup; Green turtle soup\nDuck\nWon ton; Wonton; Wonton soup\nChowder\nPetite marmite; Minestrone; Vegetable soup\nMock turtle soup\nGreen pea soup; Potage St. Germain; Green peas soup\nPea soup; Peas soup\nBroth\nStock cube\nBorsch; Borsh; Borscht; Borsht; Borshch; Bortsch\nAlphabet soup\nFish chowder\nNew England clam chowder\nManhattan clam chowder\nCorn chowder\nLasagna\nPizza\nRabbit Stew\nVichyssoise\nBarley water\nScotch broth\nSoup du jour\nBouillon\nPotage; Pottage\nMulligatawny\nMarmite\nJulienne\nOxtail soup\nEggdrop soup\nConsomme\nMadrilene\nPotato leek soup; Leek and potato\nCream of mushroom soup; Mushroom soup\nCorn soup; Sweet corn soup\nBirria; Birria consomme\nCrab bisque\nTomato bisque\nStracciatella\nShe-crab soup\nOkra soup\nSeolleongtang\nCampbell's soup; Campbell's\nChunky soup; Chunky\nSpaghettiOs\nStew\nUkha\nSauerkraut soup\nŻurek; Zurek\nFlaki; Tripe soup\nMondongo\nCawl\nFisherman's soup; Halászlé; Halaszle\nAjoblanco; Ajo blanco\nSopa de ajo; Garlic soup\nCaldo de camarón; Caldo de camaron\nChupe\nLocro\nYayla soup; Yayla\nEzogelin\nAvocado soup\nCold cucumber soup\nChilled soup\nFruit soup\nCherry soup\nBlueberry soup\nNikujaga\nOden\nChankonabe\nNabe\nJambalaya\nHot and sour soup\nTom yum\nTom kha gai; Tom kha\nLobster bisque\nCream of chicken soup\nCream of tomato\nChicken tortilla soup\nMenudo\nCaldo de pollo\nCaldo de res\nSopa de lima\nBouillabaisse\nCioppino\nRibollita\nPasta e fagioli\nItalian wedding soup; Wedding soup\nAvgolemono\nHarira\nLaksa\nTteokguk\nKimchi jjigae; Kimchi stew\nSundubu jjigae; Sundubu\nDoenjang jjigae\nBudae jjigae; Army stew\nSamgyetang\nGalbitang\nYukgaejang\nBone broth\nStock\nDal; Dhal\nRasam\nSambar\nButternut squash soup\nPumpkin soup\nIrish stew\nPot-au-feu; Pot au feu\nCassoulet\nRatatouille\nPot Roast\nChili con carne\nWhite chicken chili; White chili\nSancocho\nAjiaco\nFeijoada\nCallaloo\nPepper pot\nEgusi soup; Egusi\nGroundnut soup; Peanut soup\nHam and bean soup; Ham and bean\nWhite Bean\nNavy bean soup\nBlack bean soup\nLeek soup\nCabbage soup\nStone soup\nBird's nest soup\nShark fin soup\nCongee; Jook\nZuppa toscana\nHot pot\nShabu-shabu; Shabu shabu\nSukiyaki\nBeef bourguignon\nCoq au vin\nTagine\nCurry\nMaafe\nSolyanka\nOkroshka\nShchi\nChicken and dumplings\nBrunswick stew\nBurgoo\nMushroom barley soup\nBeef barley soup\nChicken gnocchi soup\nTofu\nNoodle\nLoaded baked potato soup\nCheeseburger soup\nTaco soup\nEnchilada soup\nCream of broccoli\nCarrot ginger soup\nRoasted red pepper soup\nTomato basil soup\nGarlic soup\nOnion soup\nCheese\nFish soup\nSeafood chowder\nCrab soup\nShrimp bisque\nEgg flower soup\nSeaweed soup\nMiyeok-guk\nCanh chua\nBun bo hue\nSinigang\nTinola\nBulalo\nNilaga\nMole de olla\nSopa de fideo; Fideo\nAlbondigas soup; Albondigas\nCaldo verde\nGazpacho andaluz\nSalmorejo\nFrench lentil\nMinestrone soup\nWonton noodle soup\nBeef noodle soup\nUdon soup\nSoba soup\nTonkotsu ramen\nShoyu ramen\nMiso ramen\nMaruchan\nCup noodles; Cup of noodles\nTurkey soup\nTurkey chili\nVegetarian chili\nCincinnati chili\nKale soup\nSpinach soup\nAsparagus soup\nCauliflower soup\nZucchini soup\nWatercress soup\nSorrel soup\nNettle soup\nPeanut stew\nLamb stew\nChicken stew\nPork stew\nFish stew\nOyster stew\nGoat stew\nVenison stew\nMulligan stew\nHungarian goulash\nPaprikash\nStroganoff\nBigos\nCullen skink\nLobscouse\nPho ga\nPho bo\nKhao soi\nMohinga\nShorba\nAash reshteh\nAbgoosht\nIshkembe\nTarhana\nLentil stew\nFasolada\nSoupe au pistou\nGarbure\nCucumber\nShelf-stable soup addition\nSoup mix\nRamen Soup; ramen noodle soup\nMustard soup\nMoroccan soup\nSweet potato soup\nReconstituted fish soup\nMushroom soup\nMeat soup\nPistou soup; basil garlic and olive oil soup\nCereal soup; Grain soup\nCold soup\nCream soup\nFermented cereal soup\nGoulash soup\nHeatable onion soup\nLegume soup; Pulse soup\nCarrot soup\nBean soup\nReconstituted crustacean soup\nRose hip soup; Rosehip soup\nKoldskål"},{"id":"cp5_crunchy","cat":"Food & Drink","q":"Name a food that's crunchy","level":1,"a":"Chips; Potato chips; Potato Chips; Crisps\nPretzels\nPopcorn\nCarrots; Carrot\nApple\nCelery\nCrackers\nNuts; Peanuts; Almonds\nCereal\nToast\nPickles; Pickle\nGranola\nCookies; Cookie\nTortilla chips; Tortilla Chips\nCroutons\nBacon\nFried chicken; Fried Chicken\nTaco shell; Hard taco\nCucumber\nRice cakes; Rice Cakes; Rice Cake\nPeanut brittle\nBiscotti\nCheetos\nGraham crackers; Graham Crackers\nPork rinds; Chicharrones; Pork Rinds\nOnion rings; Onion Rings\nGranola bar; Granola Bar\nFrench fries; Fries; French Fries\nRadishes; Radish\nIce\nCandy bar\nKettle corn; Kettle Corn\nSnap peas; Snap Peas; Sugar Snap Peas\nWaffle cone; Waffle Cone\nCorn nuts; Corn Nuts\nHard candy; Hard Candy\nPita chips; Pita Chips\nBell pepper; Bell Pepper; Peppers\nRice crispies\nLettuce\nAlmonds\nPeanuts\nCashews\nWalnuts\nPecans\nTacos; Taco; Taco Shell\nNachos\nDoritos\nFritos\nPringles\nTakis\nRice Krispies\nCorn Flakes\nCap'n Crunch\nCorn on the Cob\nTempura\nFish Sticks\nChicken Nuggets\nChicken Tenders\nEgg Roll; Egg Rolls\nSpring Roll\nWonton; Fried Wonton\nFortune Cookie\nBrittle; Peanut Brittle\nToffee\nGoldfish; Goldfish Crackers\nCheez-Its\nTriscuits\nSaltines\nMelba Toast\nBreadsticks\nBaguette\nCabbage\nColeslaw\nSnow Peas\nJicama\nWater Chestnuts; Water Chestnut\nBroccoli\nCauliflower\nKale Chips\nSeaweed\nPear\nAsian Pear\nPomegranate Seeds\nBanana Chips\nTrail Mix\nSunflower Seeds\nPumpkin Seeds\nSalad\nTostada\nKit Kat\nButterfinger\nCrunch Bar; Nestle Crunch\nLollipop\nCandy Cane\nCandy Apple\nMeringue\nWafer; Wafers\nIce Cream Cone\nWaffles\nHash Browns\nTater Tots\nFalafel\nBagel Chips\nChex Mix\nPlantain Chips\nVeggie Straws\nCrispbread\nPapadum; Papadam\nSamosa\nChurro\nFunnel Cake\nSchnitzel\nKatsu\nCalamari\nCrostini\nBruschetta\nPizza Crust\nPie Crust\nBean Sprouts\nOnion\nGreen Beans\nAsparagus\nPistachios\nHazelnuts\nMacadamia Nuts\nFreeze-dried Fruit\nPrawn Crackers; Shrimp Chips\nOreo; Oreos\nGinger Snaps\nShortbread\nPraline\nCreme Brulee\nHoneycomb\nPuffed Rice\nRusk\nGrape Nuts\nCrickets\nSun Chips\nCorn Dog\nCrispy Rice\nTaquito; Taquitos\nCracker Jack\nAnimal Crackers\nOyster Crackers\nMatzo; Matzah\nPickled Onions\nFennel\nTurnip\nRhubarb\nCoconut\nLotus Root\nM&M's"},{"id":"cp5_on_a_stick","cat":"Food & Drink","q":"Name a food that comes on a stick","level":1,"a":"Corn dog; Corn Dog\nPopsicle; Ice pop; Ice Pop; Ice Lolly\nLollipop; Sucker; Lolly\nKebab; Kabob; Shish kebab; Shish Kebab\nCandy apple; Caramel apple\nCotton candy; Cotton Candy; Candy Floss\nCorn on the cob\nCake pop; Cake Pop\nChocolate covered banana; Frozen banana; Chocolate Covered Banana; Frozen Banana\nMarshmallow; S'mores; Roasted Marshmallow\nSatay; Chicken Satay\nFudgesicle; Fudge Bar\nShrimp skewer\nFruit skewer; Fruit kebab\nChicken on a stick\nPickle on a stick\nCheesecake on a stick\nYakitori\nIce cream bar; Ice Cream Bar\nFried Oreos\nRock candy; Rock Candy\nTanghulu\nElote\nPork chop on a stick\nMeatballs; Meatball\nDango\nChurro\nBacon on a stick\nHot dog; Hot Dog\nBrochette\nPretzel rod\nFrozen cheesecake\nMozzarella sticks; Mozzarella Stick; Cheese\nSpiedini\nScorpion\nCaramel Apple; Candy Apple; Toffee Apple\nCreamsicle\nIce Cream\nCheesecake; Cheesecake on a stick\nPretzel; Pretzel Rod\nCorn; Corn on the Cob; Elote\nChicken\nChicken Skewer; Skewers\nSteak\nShrimp\nSausage\nPickle\nFruit; Fruit Kabob\nStrawberries; Chocolate Covered Strawberries\nTakoyaki\nPotato; Tornado Potato; Spiral Potato\nBacon\nTurkey Leg\nPork Chop\nWaffle\nPancake\nDeep Fried Oreo; Fried Oreo\nDeep Fried Snickers\nFried Butter\nTootsie Pop\nBlow Pop\nDum Dum; Dum Dums\nRing Pop\nChupa Chups\nRice Krispie Treat\nS'mores; Smores\nBrownie\nCookie\nDonut\nCaprese\nVegetables; Veggies\nTofu\nLamb\nBeef\nFish; Fish Ball\nSquid\nCrickets\nMagnum\nDrumstick\nKlondike Bar\nChoco Taco\nPaleta\nKulfi\nPineapple\nMango\nWatermelon\nBanana\nApple\nGrapes; Frozen Grapes\nOlives\nPizza\nMacaroni and Cheese\nSpaghetti\nEgg; Fried Egg\nAlligator\nBubble Gum\nCandy\nJolly Rancher\nOtter Pop\nPush Pop\nPudding Pop\nDole Whip\nHoney Dipper\nSouvlaki\nPig in a Blanket\nTteokbokki\nPogo"},{"id":"sports","cat":"Sports","q":"Name a sport","level":1,"a":"Soccer; Football; Association Football; Association football\nBasketball; Basketball game; Hoops\nBaseball; Baseball game\nAmerican Football; Football; American football; American football game\nTennis; Lawn tennis\nHockey; Ice Hockey\nGolf; Golf game\nMini Golf\nVolleyball; Volleyball game\nSwimming; Swim\nBoxing; Pugilism; Fisticuffs\nCricket\nRugby; Rugby football; Rugger\nTrack and Field; Athletics; Track and field; Track\nBadminton\nTable Tennis; Ping Pong; Table tennis; Ping pong\nWrestling\nGymnastics; Gymnastic exercise\nSkiing\nSnowboarding\nSoftball; Softball game\nLacrosse\nBowling\nCycling\nSurfing; Surfboarding; Surfriding\nSkateboarding\nIce Skating; Figure Skating; Ice skating\nRunning\nKarate\nJudo\nTaekwondo\nFencing\nArchery\nDiving\nWater Polo; Water polo\nRowing; Crew\nSailing\nField Hockey; Field hockey; Hockey\nHandball\nDodgeball\nKickball\nPickleball\nSquash\nRacquetball\nPolo\nCurling\nBobsled; Bobsleigh\nLuge\nSkeleton\nSpeed Skating; Speed skating\nBiathlon\nCross-country Skiing; Cross-country skiing\nSki Jumping; Ski jumping\nMixed Martial Arts; MMA\nKickboxing\nWeightlifting\nPowerlifting\nBodybuilding\nYoga\nCrossFit\nTriathlon\nMarathon\nEquestrian; Horse Riding\nHorse Racing; Horse racing\nFormula 1; F1\nNASCAR; Stock car racing\nMotocross\nRally\nDarts\nSnooker\nPool; Billiards\nChess\nEsports\nRock Climbing; Climbing; Rock climbing; Bouldering\nBouldering\nKayaking\nCanoeing\nRafting; White Water Rafting\nWater Skiing; Water skiing; Water-skiing\nWakeboarding\nKitesurfing\nWindsurfing\nPaddleboarding\nScuba Diving; Scuba diving\nSnorkeling; Snorkel diving\nSynchronized Swimming; Artistic Swimming\nUltimate Frisbee; Ultimate; Ultimate frisbee\nDisc Golf; Disc golf\nFrisbee\nPaintball\nLaser Tag; Laser tag\nParkour\nBMX\nMountain Biking; Mountain biking\nModern Pentathlon\nShooting\nBreaking; Breakdancing\nNetball\nGaelic Football; Gaelic football\nHurling\nAustralian Rules Football; Aussie Rules; AFL; Australian rules football; Aussie rules\nRugby League\nRugby Union\nSepak Takraw; Sepak takraw @trap\nKabaddi @trap\nJai Alai; Jai alai; Pelota @trap\nPelota\nBandy\nFloorball\nKorfball\nTeqball\nPadel\nCroquet\nBocce\nPetanque\nLawn Bowls\nCornhole\nShuffleboard; Shovelboard\nHorseshoes\nTug of War; Tug of war\nSumo; Sumo wrestling\nJiu-Jitsu; Brazilian Jiu-Jitsu; Jiu-jitsu; Brazilian jiu-jitsu; BJJ\nMuay Thai\nCapoeira\nKendo\nAikido\nKung Fu; Wushu; Kung fu\nSambo\nSavate\nArm Wrestling; Arm wrestling\nFishing; Sportfishing\nHunting\nSkydiving\nBase Jumping; BASE jumping\nHang Gliding; Hang gliding\nParagliding\nBungee Jumping; Bungee jumping\nSki Cross\nFreestyle Skiing; Freestyle skiing\nAlpine Skiing; Alpine skiing\nNordic Combined\nShort Track; Short track\nIce Dancing; Ice dancing\nSnowmobiling\nDog Sledding\nIce Climbing; Ice climbing\nIce Fishing\nRoller Derby; Roller derby\nRoller Skating; Roller skating\nInline Skating; Inline skating\nQuidditch; Quadball\nSpikeball; Roundnet\nFootvolley\nBeach Volleyball; Beach volleyball\nSand Volleyball\nWheelchair Basketball\nGoalball\nBoccia\nSitting Volleyball\nCheerleading\nDance\nBaton Twirling; Baton twirling\nRhythmic Gymnastics; Rhythmic gymnastics\nTrampoline\nPole Vault; Pole vault\nHigh Jump; High jump\nLong Jump; Long jump\nTriple Jump; Triple jump\nShot Put; Shot put\nDiscus\nJavelin\nHammer Throw; Hammer throw\nHurdles\nDecathlon\nHeptathlon\nSteeplechase\nRace Walking; Race walking\nOrienteering\nRogaining\nCaber Toss\nHighland Games\nStrongman\nLumberjack Sports\nRodeo\nBull Riding\nBarrel Racing; Barrel racing\nSteer Wrestling; Steer wrestling\nDressage\nShow Jumping\nEventing\nHarness Racing\nGreyhound Racing; Greyhound racing\nCamel Racing; Camel racing\nDrag Racing; Drag racing\nIndyCar\nKarting\nTubing\nSuperbike\nSpeedway\nPowerboat Racing\nDragon Boat Racing; Dragon boat racing\nOutrigger Canoeing\nBodyboarding\nSkimboarding\nFreediving\nUnderwater Hockey; Underwater hockey\nCliff Diving; Cliff diving\nOpen Water Swimming\nFives\nReal Tennis\nRackets\nStickball; Stickball game\nStoolball\nRounders\nWiffle Ball\nCuju\nBuzkashi\nLacrosse Box\nHurling Camogie; Camogie\nShinty\nRingette\nBroomball\nSkijoring\nSled Hockey; Sled hockey\nPaddle tennis; Platform tennis\nHopscotch\nTag; Freeze tag; Tag games\nCapture the flag\nRed rover\nBallet\nJump rope; Competitive jump rope\nHula hooping\nSkee-ball\nSack race\nDuck duck goose\nHide and seek\nKick the can\nWall ball\nGaga ball\nKan jam\nFoosball\nAir hockey\nThumb wrestling\nRock paper scissors\nStreet hockey\nCaving; Spelunking\nZorbing\nWingsuit flying\nJet skiing\nStand-up paddleboarding; SUP\nSpearfishing\nSprinting; Sprint\nRelay; Relay race\nCross country\nPentathlon; Modern pentathlon\nIronman\nUltramarathon\nCanoe slalom\nTumbling\nDrum corps\nMarching band\nCompetitive eating\nSpeedcubing\nCup stacking; Sport stacking\nBreakdancing; Breaking\nPole dancing\nPro wrestling; Professional wrestling\nCheer; Competitive cheer\nFrisbee golf\nRoller hockey; Inline hockey\nArena football\nAustralian football\nLawn bowling\nSled dog racing; Mushing\nSlacklining\nSpartan race\nAxe throwing\nDouble Dutch\nKrav Maga\nHapkido\nWing Chun\nLucha libre\nWWE\nSnowshoe racing\nCanyoneering\nCave diving\nBass fishing\nFly fishing; Fly-fishing\nBeach soccer\nFutsal\nStreetball\n3x3 basketball\nSeven-a-side\nRugby sevens\nTouch rugby\nCanoe polo\nUnderwater rugby\nOctopush\nDragon boating\nSurf lifesaving\nBodysurfing\nSnowkiting\nLandsailing\nSand yachting\nAerobatics\nAir racing\nDrone racing\nGliding\nBallooning\nSkysurfing\nGo-kart racing\nRallycross\nMonster trucks\nDemolition derby\nTractor pulling\nEndurance racing\nMotorcycle racing\nMotoGP\nSupercross\nTrack cycling\nBMX racing\nCyclocross\nRoad cycling\nMogul skiing\nSlalom\nGiant slalom\nSuper-G\nDownhill skiing\nTelemark skiing\nSnowboard cross\nSlopestyle\nSynchronized skating\nPairs skating\nTeam roping\nCalf roping\nBronc riding\nPolocrosse\nHorseball\nTent pegging\nPigeon racing\nBasque pelota\nFistball\nTchoukball\nWheelchair rugby\nWheelchair tennis\nBlind soccer\nPara swimming\nPowerchair football\nStone skipping\nCheese rolling\nBog snorkeling\nExtreme ironing\nChess boxing\nPillow fighting\nLimbo\nFlag football\nFour square\nTetherball\nNinja Warrior; Obstacle course racing\nMMA; Mixed martial arts\nIce hockey; Hockey; Hockey game\nFigure skating\nBilliards; Pool\nHiking\nAirsoft\nNo-hit game; No-hitter\nNight game\nDay game\nPerfect game\nFootball; Football game\nRiding; Horseback riding; Equitation\nBall game; Ballgame\nCourt game\nField game\nJumping\nMatch play\nRacing\nFloating; Natation\nTouch football\nProfessional football\nCross-country riding; Cross-country jumping\nThree-day event\nClock golf\nRound of golf\nProfessional golf\nProfessional baseball\nProfessional basketball\nFox hunting; Foxhunt\nDucking; Duck hunting\nTeam sport\nWater sport; Aquatics\nOutdoor sport; Field sport\nContact sport\nSkating\nRope-a-dope\nRoyal tennis; Real tennis; Court tennis\nProfessional tennis\nDeck tennis\nMedal play; Stroke play\nSkin diving; Skin-dive\nSwan dive; Swallow dive\nBoat racing\nAuto racing; Car racing\nDoubles\nSingles\nTroll; Trolling\nBathe\nPlunge\nProfessional wrestling\nDeer hunting; Deer hunt\nSkinny-dip\nProfessional boxing\nSurf casting; Surf fishing\nShowjumping; Stadium jumping\nAcrobatics; Tumbling\nDaisy cutter\nHardball\nFly casting\nBait casting\nAthletic game\nSpar; Sparring\nFlying mare\nQuoits; Horseshoes\nMiniature golf\nBelly flop; Belly flopper; Belly whop; Belly whopper\nRassling; Grappling\nCoursing\nOvercast\nOutdoor game\nAngling\nSledding\nFive-hitter\nFour-hitter\nThree-hitter\nTwo-hitter\nOne-hitter\nBullfighting; Tauromachy\nSquash racquets; Squash rackets\nSpectator sport\nThoroughbred racing\nCurvet; Vaulting\nRollerblading\nBobsledding\nJackknife\nGreco-Roman wrestling\nTobogganing\nFunambulism; Tightrope walking\nDune cycling\nEquestrian sport\nGainer; Full gainer\nShinny; Shinney\nBicycling\nPallone\nBeagling\nMotorcycling\nHalf gainer\nPony-trekking\nHydroplane racing\nBattledore\nPushball\nPigsticking\nBattue\nPiaffe\nLuging\nSculling\nFosbury flop"},{"id":"olympic_sports","cat":"Sports","q":"Name an Olympic sport or event","level":1,"a":"Swimming\nGymnastics\nTrack and field; Athletics; Running; Track\nBasketball\nSoccer; Football\nDiving\nVolleyball\nBeach volleyball\nTennis\nBoxing\nWrestling\nCycling; Bike racing\nFigure skating; Ice skating\nIce Dancing; Ice Dance\nSkiing; Alpine skiing; Downhill skiing; Downhill\nSnowboarding\nIce hockey; Hockey\nSpeed skating\nBobsled; Bobsleigh\nLuge\nSkeleton\nCurling\nSki jumping\nBiathlon\nCross-country skiing\nFreestyle skiing; Moguls; Aerials\nPairs Skating\nNordic combined\nShort track; Short track speed skating\nHalfpipe\nSnowboard Cross\nSlopestyle\nBig Air\nSki mountaineering\nArchery\nFencing\nJudo\nTaekwondo\nKarate\nWeightlifting\nRowing\nCanoeing; Kayaking; Canoe sprint; Canoe slalom\nGiant Slalom\nSuper-G\nSailing\nSurfing\nSkateboarding\nSport climbing; Rock climbing; Climbing\nBreaking; Breakdancing\nBMX\nMountain biking\nTrack Cycling\nRoad Cycling\nTriathlon\nModern pentathlon\nEquestrian; Horse riding; Dressage; Show jumping; Horseback Riding\nEventing\nGolf\nTable tennis; Ping pong\nBadminton\nHandball\nField hockey\nWater polo\nRugby sevens; Rugby\nBaseball\nSoftball\nShooting\nMarathon\nSprinting; 100 meters; 100m dash; 200m\n400m\n800m\n1500m\n5000m\n10000m\nHurdles\n110m Hurdles\n400m Hurdles\nHigh jump\nLong jump\nTriple jump\nPole vault\nShot put\nDiscus; Discus throw\nJavelin; Javelin throw\nHammer throw\nDecathlon\nHeptathlon\nRelay; 4x100 relay\nRace walking\nSteeplechase\nSynchronized swimming; Artistic swimming\nSynchronized Diving\nRhythmic gymnastics\nTrampoline\nBalance beam\nUneven bars\nPommel horse\nFloor exercise; Floor routine; Floor\nVault\nRings; Still rings\nParallel bars\nHigh Bar; Horizontal Bar\nButterfly\nBackstroke\nBreaststroke\nFreestyle swimming\nMedley; Individual Medley\nWater Skiing\nOpen water swimming\nCliff diving\nLacrosse\nCricket\nTeam Pursuit\nKeirin\nPlatform Diving\nSpringboard\nSkeet Shooting; Skeet\nTrap Shooting\nFlag football\nSquash\nTug of war\nKitesurfing\nWindsurfing\nSlalom"},{"id":"cp_childhood_game","cat":"Games","q":"Name a game kids play at recess","level":1,"a":"Tag\nHide and seek; Hide-and-seek\nFour square\nKickball\nDodgeball\nHopscotch\nRed rover\nJump rope; Double dutch\nTetherball\nFreeze tag\nRed light green light; Red light, green light\nDuck duck goose\nSimon says\nBasketball\nSoccer\nWall ball\nTag football; Football\nSwings\nMonkey bars\nCapture the flag\nCops and robbers\nHouse\nPirates\nSuperheroes\nSharks and minnows\nMarbles\nTic-tac-toe\nHot lava; The floor is lava\nKing of the Hill\nMother may I\nWhat time is it Mr. Fox; What's the time Mr Wolf\nGrandmother's Footsteps\nTV Tag\nBlob Tag\nTunnel Tag\nFlashlight Tag\nStatues\nHandball\nChicken\nCooties\nRing around the rosie\nTruth or Dare\nTelephone\nI Spy\nClapping games; Patty cake; Hand Clapping\nMiss Mary Mack\nKeep away; Monkey in the Middle\nSardines\nCartwheels\nTag you're it\nLeapfrog\nKick the can\nSpud\nGaga Ball\nTug of war\nRaces; Racing\nRelay Race\nThree-legged Race\nSack Race\nHula hoop\nSidewalk chalk; Chalk\nBulldog; British Bulldog\nConkers\nPokémon cards; Trading cards\nUno\nTree Climbing\nCrack the Whip\nKiss Chase; Kissing Tag\nParachute\nBakugan\nBeyblades\nMancala\nRock paper scissors\nZombie tag\nSteal the Bacon\nFollow the Leader\nPickle\nGhost in the graveyard\nMarco Polo\nKingdom\nNinja\nHeads up seven up\nCat's Cradle\nVolleyball\nUltimate Frisbee; Frisbee\nKnockout\nHorse\nAround the World\nManhunt\nStuck in the Mud\nBump\n21\nLimbo\nSkipping\nSkip\nSimon\nHangman\nChess\nPogs\nOctopus\nGrounders\nSandbox\nSlide\nSeesaw\nJacks\nHot potato\nLondon Bridge\nBaseball\nWiffle ball\nMusical chairs\nThumb war\nYu-Gi-Oh\nLava monster\nMafia"},{"id":"playground_games","cat":"Games","q":"Name a playground or outdoor game","level":1,"a":"Tag\nHide and seek\nFreeze tag\nRed light, green light; Red light green light\nDuck, duck, goose; Duck duck goose\nHopscotch\nJump rope; Double Dutch; Elastics\nFour square\nTetherball\nKickball\nDodgeball\nCapture the flag\nSimon says\nRed rover\nMother may I\nSharks and minnows\nWhat time is it, Mr. Fox?; Mr. Fox\nBlob Tag\nTV Tag\nWall ball\nGaga ball\nOctopus\nHot potato\nMusical chairs\nMarco Polo\nHide and go seek\nSardines\nCrack the Whip\nParachute; Parachute Game\nKick the can\nGhost in the graveyard\nManhunt\nStuck in the Mud\nCops and robbers\nPirates\nCowboys and Indians\nHouse\nPretend\nTug of war\nLeapfrog\nSack race\nThree-legged race\nEgg and spoon race\nRelay race\nWheelbarrow race\nWater balloon fight; Water Balloon Toss\nEgg Toss\nSnowball fight\nHula hoop\nMarbles\nJacks\nHand clapping games; Patty cake\nWhat's the Time Mr Wolf\nMiss Mary Mack\nRock paper scissors\nSeesaw\nSwings\nSlide\nMonkey Bars\nThumb war\nStatues\nFollow the leader\nTelephone\nMother goose\nBlind man's bluff\nLondon bridge\nRing around the rosie\nFarmer in the dell\nSticky glue tag\nZombie tag\nSteal the Bacon\nFlashlight tag\nLaser Tag\nShadow tag\nTunnel tag\nNerf War\nPaintball\nLawn Darts\nMini Golf\nBean Bag Toss\nCat and Mouse\nFox and Geese\nKabaddi\nLava monster\nThe floor is lava\nKing of the Hill\nGrounders\nBritish Bulldog; Bulldog\nConkers\nCricket\nHacky Sack\nNinja\nSpud\nPickle\nRunning bases\nWiffle ball\nStickball\nStoop ball\nHandball\nPaddleball\nCatch\nMonkey in the middle; Keep away\nRacing; Race\nFrisbee\nUltimate frisbee\nSpikeball\nPinata\nPin the Tail on the Donkey\nRed Hands\nKubb\nGiant Jenga\nCornhole\nLadder toss\nRing Toss\nHorseshoes\nBocce\nCroquet\nBadminton\nVolleyball\nSoccer\nFootball\nBaseball\nSoftball\nTennis\nBasketball\nHorse\nAround the world\nKnockout; Lightning\n21\nBubbles\nSidewalk chalk\nFreeze dance\nLimbo\nCharades\nScavenger hunt\nDisc Golf\nTreasure hunt\nObstacle course\nBike race\nScooter race\nPogo stick\nStilts\nKite flying\nClimbing trees"},{"id":"playground","cat":"Everyday Life","q":"Name something on a playground","level":1,"a":"Slide\nSwings; Swing; Swing Set\nMonkey bars; Monkey Bars\nSeesaw; Teeter-totter; Teeter Totter\nSandbox; Sandpit\nJungle gym; Jungle Gym; Climbing Frame\nClimbing wall; Climbing Wall; Rock Wall\nMerry-go-round; Merry Go Round\nTire swing; Tire Swing\nLadder\nFireman's pole; Pole\nTunnel\nBridge\nSpring rider; Spring horse; Spring Rider; Spring Horse\nTetherball\nBasketball hoop; Basketball Hoop\nFour square; Four Square\nHopscotch\nBenches; Bench\nWood chips; Mulch; Wood Chips\nRubber mats\nSand\nGrass\nTrees; Tree\nWater fountain; Water Fountain; Drinking Fountain\nTrash can; Trash Can; Garbage Can\nKids; Children\nParents\nTeachers; Teacher\nRecess\nBalls; Ball\nJump rope; Jump Rope\nChalk\nHula hoops; Hula Hoop\nSwing set\nZipline\nRope net; Cargo net\nRock wall\nSpinner\nBalance beam; Balance Beam\nStepping stones\nFence\nGate\nShade structure\nPicnic table; Picnic Table\nPlayhouse\nSteering wheel; Steering Wheel\nTelescope\nTic-tac-toe panel\nBubbles\nScooter\nBikes; Bike\nTag\nHide and seek\nRed rover\nKickball\nDodgeball\nSoccer\nWall ball\nGaga ball pit; Gaga ball\nBees\nAnts\nPuddles; Puddle\nSplinters\nScraped knees\nBand-aids\nLost jacket\nZip line; Zip Line; Zipline\nTunnel slide\nSpiral slide; Spiral Slide; Twisty Slide\nRope bridge\nRubber mulch\nBaby swing; Baby Swing\nSplash pad; Splash Pad\nSprinklers; Sprinkler\nFrisbee\nSandcastle\nShovel and pail\nClimbing net\nSpider web climber\nRope ladder\nChain ladder\nOverhead rings\nHamster wheel\nSaucer swing\nWobble bridge\nFort\nTreehouse\nCrawl tube\nLost toys\nBasketball Court\nBasketball\nRocks\nDirt\nMud\nRope; Climbing Rope\nFire Pole; Pole\nSteps; Stairs\nRocking Horse\nSkateboard\nStrollers; Stroller\nDogs; Dog\nSquirrel\nBirds; Bird\nField\nSoccer Goal; Goal\nSoccer Ball\nPull-up Bar; Pull Up Bars\nParallel Bars\nTrampoline\nBathroom; Restroom\nShade\nSign\nBucket\nShovel\nToys\nToy Truck\nSnacks\nJuice Box\nBabysitter\nNanny; Nannies\nFriends\nRubber Mat; Rubber Flooring\nNet\nTube Slide; Tube slide\nSpider Web; Rope Web\nTic Tac Toe Board\nChain; Chains\nWheelchair Swing\nKite\nLeaves\nFlowers\nGravel\nMetal Bars\nWhistle\nRecess Monitor\nAsphalt; Blacktop\nLaughter\nTeeter-totter\nLost Glove\nBand-aid\nObstacle Course\nRoundabout\nSkate Park\nMoms\nBark\nIce cream truck\nLost mittens"},{"id":"instruments","cat":"Music","q":"Name a musical instrument","level":1,"a":"Guitar\nPiano; Keyboard; Pianoforte; Forte-piano\nDrums; Drum; Membranophone; Tympan\nViolin; Fiddle\nTrumpet\nFlute; Transverse flute\nSaxophone; Sax\nBass; Bass Guitar; Electric bass\nCello; Violoncello\nClarinet\nHarp\nUkulele\nTrombone\nTuba\nHarmonica; Mouth organ; Harp; Mouth harp\nBanjo\nXylophone\nRecorder\nViola\nAccordion; Squeeze box\nTambourine\nFrench Horn; Horn; French horn\nOboe; Hautboy; Hautbois\nBagpipes; Bagpipe\nTriangle\nDouble Bass; Upright Bass; Contrabass\nBassoon\nOrgan\nElectric Guitar; Electric guitar\nAcoustic Guitar; Acoustic guitar\nCymbal; Cymbals\nMaracas; Maraca\nBongos; Bongo; Bongo drum\nSnare Drum; Snare drum; Snare; Side drum\nBass Drum; Bass drum; Gran casa\nTimpani; Kettle Drum\nGlockenspiel; Orchestral bells\nMarimba; Xylophone\nVibraphone; Vibraharp; Vibes\nCowbell\nMandolin\nSitar\nKazoo\nPiccolo\nHarpsichord; Cembalo\nSynthesizer; Synth; Synthesiser\nSteel Drum; Steelpan; Steel drum\nDidgeridoo @trap\nBugle\nCornet; Trumpet; Trump\nEuphonium\nSousaphone\nFlugelhorn; Fluegelhorn\nPan Flute; Panpipes\nOcarina; Sweet potato\nLute\nLyre\nZither; Cither; Zithern\nDulcimer\nHammered Dulcimer; Hammered dulcimer\nFiddle\nCastanets\nGong; Tam-tam\nDjembe\nConga\nCajon\nTabla\nBodhran; Bodhrán\nWashboard\nWood Block; Wood block\nClaves\nChimes; Tubular Bells; Chime; Gong\nHand Bells; Handbells\nCelesta\nMelodica\nKeytar\nTheremin @trap\nShamisen\nKoto\nErhu\nPipa\nGuzheng\nBalalaika\nBouzouki\nOud\nKalimba; Thumb Piano\nMbira\nShakuhachi\nBansuri\nTin Whistle; Penny Whistle; Tin whistle\nFife\nEnglish Horn; Cor Anglais; English horn; Cor anglais\nContrabassoon; Contrafagotto; Double bassoon\nAlto Saxophone; Alto sax; Alto saxophone\nTenor Saxophone; Tenor sax; Tenor saxophone\nBaritone Saxophone; Baritone sax; Bari sax; Baritone saxophone\nSoprano Saxophone; Soprano sax; Soprano saxophone\nBass Clarinet; Bass clarinet\nMellophone\nAlphorn\nShofar\nOtamatone\nConch Shell\nHarmonium\nConcertina\nBandoneon\nPipe Organ; Pipe organ\nHurdy-Gurdy; Hurdy-gurdy; Hurdy gurdy; Wheel fiddle @trap\nPedal Steel Guitar; Pedal steel guitar\nLap Steel Guitar\nResonator Guitar; Dobro; Resonator guitar\nTwelve-String Guitar; 12-string guitar; 12 string guitar; Twelve-string guitar\nCharango\nCuatro\nBass Guitar; Bass guitar\nRainstick\nGuiro\nShaker; Egg Shaker\nCabasa\nAgogo Bells\nTimbales\nTom-Tom; Tom-tom\nHi-Hat; Hi-hat\nTaiko\nSpoons\nJaw Harp; Jaw harp\nMusical Saw; Musical saw\nBells\nDrum Machine; Drum machine\nTurntables\nElectric Piano; Electric piano\nClavichord\nSpinet\nAutoharp\nPsaltery\nRebec\nViol\nSarangi\nVeena\nSantoor\nTanpura\nMridangam\nDhol\nDarbuka\nTar\nRiq\nKanun\nDuduk\nZurna\nNey\nSheng\nSuona\nHulusi\nGaida\nUilleann Pipes\nSackbut\nSerpent\nCrumhorn\nOphicleide\nWagner Tuba\nSlide Whistle\nVuvuzela\nHandpan\nHang Drum\nTongue Drum\nSinging Bowl\nCrotales\nAnvil\nSlapstick; Whip\nFlexatone\nRatchet\nVibraslap\nOndes Martenot\nMellotron\nHammond Organ\nCalliope; Steam organ\nPlayer Piano\nMusic Box; Music box; Musical box\nBanjolele; Banjo ukulele\nSlide guitar\nVoice; Vocals; Singing\nJug\nKora\nTres\nQuad toms; Quads; Tenor quads\nMoog; Moog synthesizer\nDrum set; Drum kit; Drums\nDigital piano\nGrand piano\nUpright piano\nPenny whistle\nSarod\nShehnai\nCrash cymbal\nRide cymbal\nTemple blocks\nTubular bells\nHandbells; Handbell\nSleigh bells\nWind chimes\nTalking drum\nFrame drum\nSteel guitar\nLap steel\nClassical guitar\nSampler\nLaunchpad\nMIDI controller\nVocoder\nTalk box\nBeatbox\nWhistle\nMouth harp\nSaw\nGlass harmonica\nSteelpan\nBones; Castanets; Clappers; Finger cymbals\nTenor drum; Tom-tom\nHigh-hat cymbal; High hat\nBaby grand; Baby grand piano; Parlor grand; Parlor grand piano; Parlour grand; Parlour grand piano\nRain stick\nMechanical piano; Pianola; Player piano\nPost horn\nConcert grand; Concert piano\nHawaiian guitar; Steel guitar\nPitch pipe\nDrone; Drone pipe; Bourdon\nKettle; Kettledrum; Tympanum; Tympani; Timpani\nFree-reed\nDouble-reed instrument; Double reed\nReed pipe\nReed stop\nPennywhistle; Tin whistle\nWind instrument\nBeating-reed instrument; Reed instrument\nSingle-reed instrument; Single-reed woodwind\nFree-reed instrument\nBrass instrument\nBass horn; Sousaphone; Tuba\nBass fiddle; Bass viol; Bull fiddle; Double bass; Contrabass; String bass\nOrgan pipe; Pipework\nOrgan stop\nAmerican organ\nElectric organ; Electronic organ; Hammond organ\nBarrel organ; Grind organ; Hand organ\nElectronic instrument; Electronic musical instrument\nSax; Saxophone\nChanter; Melody pipe\nAeolian harp; Aeolian lyre; Wind harp\nUke; Ukulele\nNose flute\nFipple flute; Fipple pipe; Vertical flute\nVirginal; Pair of virginals\nKeyboard instrument\nFlue pipe; Flue; Labial pipe\nBaritone; Baritone horn\nB-flat clarinet; Licorice stick\nButton accordion\nPiano accordion\nWoodwind; Woodwind instrument\nClarion\nTabor; Tabour\nPercussion instrument; Percussive instrument\nViola da gamba; Gamba; Bass viol\nFlue stop\nHornpipe; Pibgorn; Stockhorn\nBasset horn\nHeckelphone; Basset oboe\nVox angelica; Voix celeste\nTabor pipe\nFlageolet; Treble recorder; Shepherd's pipe\nClavier; Klavier\nStradavarius; Strad\nTimbrel\nEnglish concertina\nAnglo-German concertina\nStringed instrument\nBowed stringed instrument\nPanpipe; Pandean pipe; Syrinx\nMusette; Shepherd's pipe\nSourdine\nDiapason; Diapason stop\nGuarnerius\nCarillon\nMusette pipe\nShawm\nOboe d'amore\nOboe da caccia\nKrummhorn; Crumhorn; Cromorne\nTenoroon\nVox humana\nDulciana\nChemnitzer concertina\nSaxhorn\nHelicon\nSamisen; Shamisen\nCittern; Cithern; Cither; Citole; Gittern\nChordophone\nMandola\nTrigon\nAmati\nViola d'amore\nViola da braccio\nLagerphone\nTambour\nZill"},{"id":"superpowers","cat":"Movies & TV","q":"Name a superpower","level":1,"a":"Flying; Flight; Fly; Being able to fly\nInvisibility; Being invisible; Turning invisible; Invisible\nShape Shift\nHeal People\nBe Super Strong\nLift Heavy Things\nSuper strength; Strength\nTeleportation; Teleporting; Teleport\nMind reading; Telepathy; Reading minds\nRun Fast\nRun Really Fast\nFire Hands\nFireballs\nBreathe Fire\nTime travel; Time traveling\nSuper speed; Speed\nShapeshifting; Shape shifting; Shape-shifting\nHealing; Healing powers; Self healing\nTelekinesis; Moving things with your mind\nX-ray vision; Xray vision\nImmortality; Living forever\nBe Immortal\nFreezing time; Stopping time; Time stop; Time freeze; Pause time; Pausing time\nGo Through Walls\nWalk on Water\nLaser eyes; Heat vision; Laser vision\nBreathing underwater; Water breathing\nSuper intelligence; Genius\nFire powers; Pyrokinesis; Fire control\nIce powers; Cryokinesis; Ice control\nCold; Cold powers\nWeather control; Controlling the weather\nNight vision\nSuper hearing\nWall crawling; Wall climbing; Climbing walls\nBecome Small\nMultiply Yourself\nWeb slinging; Shooting webs\nShoot Lasers\nElasticity; Stretching; Stretchy\nTalking to animals; Animal communication\nMind control\nForce fields; Force field\nFire Breathing\nRegeneration\nDuplication; Cloning yourself; Making clones\nShrinking\nGrowing giant; Growing\nElectricity powers; Electrokinesis; Lightning powers\nSuper senses\nPrecognition; Seeing the future\nIntangibility; Walking through walls; Phasing\nSonic scream; Sonic boom\nMagnetism; Magnetic powers\nWater control; Hydrokinesis\nEarth control; Geokinesis\nWind control; Aerokinesis\nPlant control; Chlorokinesis\nPower absorption; Power stealing; Power mimicry; Absorbing powers\nPortals; Making portals\nGravity control\nLuck manipulation; Super luck\nEndurance; Stamina\nDanger sense; Spider sense\nInfinite money\nPhotographic memory\nLight manipulation\nDarkness manipulation; Shadow powers\nExplosions\nDisappearing\nSuper Stretch\nTechnopathy; Controlling technology; Talking to machines; Hacking; Machine control; Talking to computers\nEcholocation\nCamouflage\nProbability manipulation\nDream walking\nNecromancy\nMatter manipulation; Transmutation\nReality warping\nOmnipotence\nMagic; Sorcery\nDimension travel\nSleep inducing; Putting people to sleep\nArmor; Super armor\nMultilingualism; Multilingual\nUnlimited money; Money; Infinite money\nEating anything; Eat anything\nDream Control\nPerfect pitch\nRewinding time; Undo; Rewind\nAging\nSlow motion; Bullet time\nSixth sense\nGhost powers\nVampire powers\nWerewolf transformation; Werewolf\nAnimal shapeshifting; Turning into animals\nTurning to Stone\nDiamond Skin\nBecoming Giant; Giant Size\nBioluminescence\nPoison; Poison touch\nVenom\nStickiness\nMusic powers\nCooking powers\nAlways being on time; Being on time\nFinding lost things\nAlways finding parking\nInfinite snacks\nFree Wi-Fi; Free wifi\nCharisma\nFlirting\nRizz\nAura\nTime manipulation\nFreeze breath\nMind blast\nShadow manipulation\nSound manipulation\nIndestructibility\nSuper jump; Super jumping\nAdamantium skeleton\nHealing factor\nOmniscience\nOmnipresence\nResurrection; Bringing people back to life\nMind uploading\nOmnilingualism\nTime control; Controlling time\nSuper Brain\nSuper Smart\nSuper breath\nAcid\nSuper agility\nSuper reflexes\nSuper stamina\nSuper smell\nSuper taste\nMicroscopic vision\nTelescopic vision\nThermal vision\nAstral projection\nMemory manipulation\nMemory erasing; Mind Wipe\nCreating Objects\nAge manipulation\nDensity control\nSize changing\nBody swapping\nPossession\nStretchy Arms\nMaking Food\nSpirit summoning\nTalking to ghosts\nSeeing ghosts\nHealing touch\nPoison immunity\nAcid spit\nWebs; Web slinging; Web Shooting\nSticky hands\nChameleon powers\nLevitation\nHovering\nSuper swimming\nGadgets\nUnderwater breathing\nSonar\nElectric touch\nLightning bolts\nStorm summoning\nEarthquakes\nVolcano control\nLava powers\nSteam powers\nWind powers\nAir bending; Airbending\nWater bending; Waterbending\nEarth bending; Earthbending\nFire bending; Firebending\nMetal bending\nEnergy absorption\nEnergy projection\nKi blasts\nKamehameha\nSpeed force\nPortal creation\nDimension hopping\nPocket dimension\nInfinite backpack\nSuper luck\nCurse casting\nHexes\nSpells\nWishes; Granting wishes\nWish granting\nAnimal transformation\nTurning into a dragon\nTurning into animals; Animal transformation\nPlant growth\nTalking to plants\nControlling bugs\nControlling animals\nCopying abilities\nPower negation\nPower granting\nBubble shield\nLaser beams\nOptic blasts\nSonic boom\nScream\nSuper voice\nHypnosis\nCharm speak\nLie detection\nTruth telling\nInvincibility\nNo need to sleep\nNo need to eat\nEternal youth\nAgelessness\nPhotosynthesis\nSuper digestion\nSuper memory\nSpeed reading\nInstant learning\nSkill copying\nPerfect aim\nNever missing\nSuper jumping; Jumping high\nInvulnerability; Being invincible; Invincibility\nSuper durability\nBulletproof skin; Bulletproof\nSonic speed\nMind reading animals\nTransformation\nPower Copying\nEnhanced senses\nSuper vision\nGlowing\nHealing others\nSummoning\nSpell casting; Magic\nInfinite knowledge; Knowing everything\nLearning anything instantly\nSpeaking every language; All languages\nTurning Things to Gold\nNever sleeping\nNever getting tired; Infinite stamina\nNever getting hungry\nMind wiping; Memory erasing\nPersuasion\nCharm\nIllusions\nClairvoyance\nPsychometry\nEmpathy\nEmotion control\nPain immunity\nFire immunity\nCold immunity\nToxic touch\nClaws\nWings\nTail\nGills\nExtra arms\nSpikes\nFast Healing\nSuper punch\nShockwaves\nMetal control\nSand control\nIce Breath\nAdhesion\nSpitting Fire\nLava control\nSmoke form\nLiquid form\nBecoming a shadow\nStopping bullets\nDeflecting things\nEnergy blasts; Energy\nRadiation\nSound control\nNature control\nAnimal control\nBug control\nSuperhuman intelligence\nTime rewind; Rewinding time\nTime slow\nSeeing through walls\nPause button\nUndo button\nRespawning\nExtra lives\nBag of holding\nSpider-sense; Spider"},{"id":"colors","cat":"Everyday Life","q":"Name a color","level":1,"a":"Red; Redness\nBlue; Blueness\nGreen; Greenness; Viridity\nYellow; Yellowness\nPurple; Purpleness\nOrange\nPink\nBlack; Blackness; Inkiness\nWhite\nBrown; Brownness\nGray; Grey; Grayness; Greyness\nTurquoise\nTeal\nNavy; Navy Blue\nMaroon\nMagenta\nCyan\nViolet\nIndigo\nLavender\nLilac\nGold\nSilver\nBeige; Ecru\nSunset Orange\nTan\nCream\nIvory; Off-white\nPeach\nCoral\nSalmon\nMint; Mint Green\nLime; Lime Green\nOlive\nEmerald\nJade\nForest Green\nSage\nAqua\nSky Blue\nBaby Blue\nRoyal Blue\nCobalt\nSapphire\nPeriwinkle @trap\nCerulean @trap\nAzure; Cerulean; Sapphire; Lazuline; Sky-blue\nBurgundy\nCrimson; Deep red\nScarlet; Vermilion; Orange red\nRuby\nCherry\nRose\nFuchsia @trap\nHot Pink\nMauve\nPlum\nEggplant\nAmethyst\nMustard\nLemon\nCanary\nAmber\nBronze\nCopper\nRust\nChocolate\nCoffee\nMocha\nCaramel\nKhaki\nTaupe\nCharcoal; Charcoal grey; Charcoal gray; Oxford grey; Oxford gray\nSlate\nPlatinum\nPearl\nOff-White; Off-white\nEggshell\nBlush\nApricot\nTangerine\nPumpkin\nBurnt Orange; Burnt orange\nTerracotta\nBrick Red; Brick red\nGarnet\nMahogany\nChestnut\nAuburn\nSepia\nUmber\nSienna\nOchre\nSaffron\nMarigold\nGoldenrod\nChartreuse @trap\nNeon Green\nKelly Green; Kelly green\nHunter Green; Hunter green\nPine\nMoss\nSeafoam; Seafoam green\nCeladon\nPistachio\nAvocado\nArmy Green; Army green\nMidnight Blue; Midnight blue\nSteel Blue; Steel blue\nPowder Blue; Powder blue\nIce Blue; Ice blue\nDenim\nUltramarine\nPrussian Blue; Prussian blue\nElectric Blue; Electric blue\nTiffany Blue\nCarolina Blue\nRobin's Egg Blue\nLapis\nOrchid\nHeliotrope\nThistle\nWisteria\nRaspberry\nStrawberry\nWatermelon\nBubblegum\nMacaroni and Cheese\nTickle Me Pink\nRazzmatazz\nFlamingo\nNeon Pink; Neon pink\nCerise; Cherry red\nCarmine\nVermilion @trap\nCinnabar\nOxblood\nEbony\nJet Black; Jet black\nOnyx\nObsidian\nGraphite\nGunmetal\nAsh\nSmoke\nDove Gray\nSnow\nAlabaster\nBone\nVanilla\nButter\nButtercup\nSunflower\nDaffodil\nBanana\nFlax\nWheat\nBurlywood\nSand\nFawn\nCamel\nCinnamon\nNutmeg\nGinger\nHoney\nButterscotch\nToffee\nEspresso\nCocoa\nWalnut\nHazel\nRusset\nBisque\nLinen\nLemon Chiffon\nMulberry\nByzantium\nPuce\nCornflower Blue; Cornflower blue\nTeal Blue\nPetrol\nSpruce\nViridian\nMalachite\nVerdigris\nFern\nShamrock\nClover\nRainbow\nClear; Transparent\nLavender blush\nAubergine\nCardinal red; Cardinal\nBattleship gray; Battleship grey\nAlice blue\nBurnt sienna\nRaw umber\nPhthalo blue\nCadmium red\nCadmium yellow\nAlizarin crimson\nPayne's gray\nTitanium white\nLamp black\nIvory black\nSap green\nYellow ochre\nNaples yellow\nHansa yellow\nQuinacridone\nRaspberry red\nFire engine red\nCandy apple red\nTomato red\nCarrot\nSunflower yellow\nBanana yellow\nCadet blue\nIris\nGrape\nPlum purple\nTyrian purple\nRoyal purple\nPastel pink\nPastel blue\nPastel green\nPastel purple\nPastel yellow\nNeon yellow\nDandelion\nNeon orange\nNeon blue\nHighlighter yellow\nSafety orange\nInternational orange\nOlive drab; Drab\nCamo\nMilitary green\nBottle green\nShamrock green\nSpring green\nGrass green\nApple green\nLeaf green\nFern green\nJungle green\nMint green\nSea green\nOcean blue\nBaby pink\nBubblegum pink\nFlamingo pink\nDusty rose\nOld rose\nTea rose\nRose pink\nSalmon pink\nSnow white\nGhost white\nWarm white\nCool gray\nLight gray\nDark gray\nDark blue; Navy blue\nLight blue\nDark green\nLight green\nDark red\nLight pink\nDark purple\nLight purple\nDark brown\nLight brown\nGolden\nGolden yellow\nGolden brown\nCopper red\nRusty orange\nBurnt umber\nHoney gold\nBrass\nPewter\nIridescent\nHolographic\nMetallic\nOmbre\nRose gold\nMillennial pink\nPine green\nMatcha\nCherry red\nButter yellow\nLemon yellow\nCanary yellow; Canary\nCantaloupe\nOatmeal\nGreige\nPitch black\nTie-dye\nOld gold\nBluish green; Blue green; Teal\nDeep brown; Umber; Burnt umber\nYellow green; Yellowish green; Chartreuse; Pea green\nPurplish blue; Royal blue\nTurkey red; Alizarine red\nOrange yellow; Saffron\nAsh grey; Ash gray; Silver grey; Silver gray\nIron blue; Steel grey; Steel gray; Davy's grey; Davy's gray\nIron-grey; Iron-gray\nCoal black; Ebony; Jet black; Pitch black; Sable; Soot black\nReddish purple; Royal purple\nGamboge; Lemon yellow; Maize\nYellowish brown; Raw sienna; Buff; Caramel; Caramel brown\nBleach\nOlive brown\nOlive green; Olive-green\nCopper color\nYellowish pink; Apricot; Salmon pink\nGreenish blue; Aqua; Aquamarine; Turquoise; Cobalt blue\nOpal\nHeather\nJade green\nTopaz\nIndian red\nCarnation\nReddish brown; Sepia; Burnt sienna; Venetian red; Mahogany\nDun; Greyish brown; Grayish brown; Fawn\nSnuff-color; Snuff-colour\nSage green\nChrome green\nChrome red\nClaret\nPastel\nComplementary color; Complementary\nSanguine\nWhiteness\nBrownish yellow\nReddish blue\nReddish orange\nSolferino; Purplish pink\nGreenish yellow\nVandyke brown\nOxblood red\nDapple-grey; Dapple-gray; Dappled-grey; Dappled-gray\nPurplish red; Purplish-red\nRosiness\nPinkness\nGreenishness\nOcher; Ochre\nOrangeness\nFuschia\nFrostiness; Hoariness"},{"id":"shapes","cat":"Everyday Life","q":"Name a shape","level":2,"a":"Circle\nSquare; Foursquare\nTriangle; Trigon; Trilateral\nRectangle\nStar\nHeart\nOval\nDiamond\nPentagon\nHexagon\nOctagon\nCube; Regular hexahedron\nSphere\nPyramid\nCylinder\nCone\nRhombus; Rhomb\nTrapezoid; Trapezium\nParallelogram\nCrescent\nHeptagon\nNonagon\nDecagon\nDodecagon\nPolygon; Polygonal shape\nQuadrilateral; Quadrangle; Tetragon\nKite\nEllipse; Oval\nSemicircle; Hemicycle\nArrow\nCross\nSpiral\nPrism\nRectangular Prism\nTriangular Prism; Triangular prism\nTetrahedron\nOctahedron\nDodecahedron\nIcosahedron\nTorus\nCuboid\nHemisphere\nRing\nArc\nSector\nLine\nDot\nPoint\nZigzag\nWave\nTeardrop; Tear\nEgg\nShield\nLightning Bolt\nPear\nHourglass\nMoon\nInfinity\nPentagram\nHexagram\nTrefoil\nQuatrefoil\nClover\nScalene Triangle; Scalene triangle\nIsosceles Triangle; Isosceles triangle\nEquilateral Triangle; Equilateral triangle; Equiangular triangle\nRight Triangle; Right triangle; Right-angled triangle\nObtuse Triangle; Obtuse triangle; Obtuse-angled triangle\nAcute Triangle; Acute triangle; Acute-angled triangle\nUndecagon\nHendecagon\nTridecagon\nIcosagon\nChevron\nTetromino\nPuzzle Piece\nAnnulus\nLune\nOblong\nRhomboid\nDeltoid\nFrustum\nEllipsoid\nParaboloid\nHyperboloid\nMobius Strip\nKlein Bottle\nFractal\nTesseract; 4D cube\nPolyhedron\nParabola\nHyperbola\nHelix\nSquircle\nReuleaux Triangle; Reuleaux triangle\nLozenge\nSwirl\nBlob\nQuarter circle\nChord\nDroplet; Raindrop\nCloud\nSun\nFlower\nLeaf\nRounded Square\nInfinity sign; Infinity symbol\nGolden spiral\nGolden rectangle\nCheck mark; Checkmark; Tick\nScallop\nBanner\nRibbon\nBow\nC shape\nH shape\nDonut shape; Ring torus\nCrescent moon\nLine segment; Segment\nShamrock\nOctagram\nSquare pyramid\nTriangular pyramid\nSquiggle\nArch\nOval shape\nCircle shape\nSquare shape\nStar shape\nHeart shape\nDiamond shape\nCurve\nLoop\nPinwheel\nTube\nSemi-sphere\nOrb\nBall\nCrown\nBox\nWedge; Wedge shape; Cuneus\nPie shape\nPac-Man shape\nArrowhead\nPlus sign\nX shape\nL shape\nT shape\nU shape\nV shape\nS shape\nPretzel\nHexagonal prism\nPentagonal prism\nOctagonal prism\nCapsule\nStadium\nAstroid\nCardioid\nLemniscate\nRose curve\nSierpinski triangle\nKoch snowflake\nFish\nGem\nPetal\nHypercube\nRhombicuboctahedron\nTruncated icosahedron\nSoccer ball shape\nLine of heart; Heart line; Love line; Mensal line\nLine of life; Life line; Lifeline\nFigure eight; Figure of eight\nStar of David; Shield of David; Magen David; Mogen David; Solomon's seal\nYin Yang\nHorseshoe\nCrow's foot; Crow's feet; Laugh line\nScotch\nDip\nLine of fate; Line of destiny; Line of Saturn\nMold; Mould; Stamp\nBulge; Hump; Gibbosity; Gibbousness; Jut; Prominence; Protuberance; Protrusion; Extrusion; Excrescence\nHalo; Annulus; Doughnut; Anchor ring\nFairy ring; Fairy circle\nGroove\nNotch\nPit of the stomach; Epigastric fossa\nIncision\nFlute; Fluting\nProjection\nDome\nSnag\nWrinkle; Furrow; Crease; Crinkle; Seam\nRegular polyhedron; Regular convex solid; Regular convex polyhedron; Platonic body; Platonic solid; Ideal solid\nJag\nRut\nPaint roller\nGarden roller\nSpur; Acantha\nTrough\nImprint\nWart\nKeel\nPentacle; Pentagram; Pentangle\nRecession; Niche\nMogul\nSag; Droop\nWashout\nEquator\nCleft\nFossa\nDado\nThumb index\nFrown line\nNode; Thickening\nFrontal eminence\nCrevice; Cranny; Fissure\nQuirk\nDimple\nTree diagram\nRabbet; Rebate\nSprocket\nCusp\nSalient\nTrundle\nSawtooth\nGoldbrick\nIndentation; Indenture\nTaper\nUndercut\nNub; Nubble\nOblique triangle\nStria; Striation\nConic section; Conic\nCircle of curvature; Osculating circle\nSpherical triangle\nConcave shape; Concavity; Incurvation; Incurvature\nConvex shape; Convexity\nOvoid\nSerration\nCaput\nUmbo\nRegular hexagon\nTrapezium\nMandibular notch\nGlenoid fossa; Mandibular fossa; Glenoid cavity\nSpherical polygon\nConcave polygon\nReentrant polygon; Reentering polygon\nConvex polygon\nRegular polygon\nTruncated cone\nTruncated pyramid\nPharyngeal recess\nOccipital protuberance\nRegular dodecahedron\nStemma\nCladogram\nAsterism\nEpicycle\nCirclet\nQuadrate\nIsogon\nToroid\nTrapezohedron\nPrismatoid\nPrismoid\nRegular icosahedron\nRegular octahedron\nRegular tetrahedron\nDecahedron\nHexahedron\nRhombohedron\nPentahedron\nQuadrangular prism\nParallelepiped; Parallelopiped; Parallelepipedon; Parallelopipedon\nConcave polyhedron\nConvex polyhedron\nPlaten\nRouleau\nIncisure; Incisura\nDermatoglyphic\nWidow's peak\nCorrugation\nRaphe; Rhaphe\nPalatine raphe\nEntasis\nCamber"},{"id":"school_subjects","cat":"Everyday Life","q":"Name a school subject or class","level":2,"a":"Math; Mathematics; Maths\nScience\nEnglish\nHistory\nArt\nMusic\nGym; PE; Physical Education\nReading\nWriting\nSpelling\nSocial Studies; Social studies\nGeography\nBiology\nChemistry\nPhysics\nAlgebra\nGeometry\nCalculus\nTrigonometry\nPre-Algebra\nStatistics\nPre-Calculus\nSpanish\nFrench\nGerman\nChinese; Mandarin\nJapanese\nLatin\nItalian\nRussian\nArabic\nKorean\nComputer Science; Computer science\nCoding; Programming\nHealth\nDrama; Theater\nBand\nChoir; Chorus\nOrchestra\nEconomics\nGovernment; Civics\nPsychology\nSociology\nPhilosophy\nReligion\nLiterature\nCreative Writing; Creative writing\nJournalism\nSpeech; Public Speaking\nDebate\nHome Economics; Home economics; Home ec; FACS\nCooking\nWoodshop; Shop\nSewing\nPhotography\nGraphic Design; Graphic design\nCeramics; Pottery\nPainting\nDrawing\nSculpture\nDance\nEngineering\nRobotics\nEnvironmental Science; Environmental science\nEarth Science; Earth science\nAstronomy\nGeology\nAnatomy\nPhysiology\nMarine Biology; Marine biology\nZoology\nBotany\nEcology\nGenetics\nForensics\nWorld History; World history\nUS History; American History; US history; American history\nEuropean History\nAncient History\nArt History; Art history\nMusic Theory; Music theory\nFilm Studies; Film studies; Film\nMedia Studies; Media studies; Media\nBusiness\nAccounting\nFinance\nMarketing\nPersonal Finance; Personal finance\nLaw\nCriminal Justice; Criminal justice\nPolitical Science; Politics\nReligious Education; RE\nAnthropology\nArchaeology\nLinguistics\nLogic\nEthics\nTheology\nNursing\nMedicine\nArchitecture\nAgriculture; Ag\nAuto Shop\nWelding\nDriver's Ed; Driver's Education; Driver's ed; Driver's education\nStudy Hall; Study hall\nHomeroom\nRecess\nLunch\nLibrary\nLife Skills\nKeyboarding; Typing\nTechnology\nSTEM\nPhysical Science; Physical science\nLife Science; Life science\nSocial Science\nHumanities\nLanguage Arts\nPhonics\nScience Lab\nHandwriting\nPenmanship\nCursive\nArithmetic\nFractions\nNumber Sense\nCalligraphy\nYearbook\nStudent Council; Student council\nAP Biology; AP Bio\nAP Chemistry; AP Chem\nAP Physics\nAP Calculus\nAP US History; APUSH\nAP English\nAP Psychology; AP Psych\nHonors English\nTheory of Knowledge\nHebrew\nGreek\nPortuguese\nHindi\nSign Language; ASL\nForeign Language\nSwahili\nDutch\nSwedish\nVietnamese\nPolish\nTurkish\nPersian\nGaelic\nWelsh\nHawaiian\nNavajo\nCherokee\nEsperanto\nQuantum Mechanics\nThermodynamics\nOrganic Chemistry; Organic chemistry\nBiochemistry\nMicrobiology\nNeuroscience\nImmunology\nPharmacology\nEpidemiology\nNutrition\nWeightlifting; Weight Training\nKinesiology\nSports Science\nOceanography\nMeteorology\nCartography\nUrban Planning\nData Science; Data science\nArtificial Intelligence\nMachine Learning\nCybersecurity\nWeb Design; Web design\nGame Design\nAnimation\nVideo Production; Video production\nAudio Engineering\nFashion Design; Fashion design\nInterior Design; Interior design\nCulinary Arts\nHospitality\nCosmetology\nCarpentry\nElectronics\nMechanics\nAviation\nMilitary Science\nROTC\nOutdoor Education\nSwimming\nYoga\nMartial Arts\nChess\nGardening\nInformation technology; IT; ICT; Computer class\nMetal shop\nAP Government\nAP World History\nPrecalculus; Precalc\nSTEAM\nELA; English language arts\nIntegrated math\nMath 1\nGeometry honors\nHuman geography\nWorld geography\nWorld religions\nMedical terminology\nFFA\nJROTC\nHealth class\nFood science\nFamily and consumer science; FACS\nChild development\nDrafting\nCAD\nAutomotive\nAI\nEntrepreneurship\nLeadership\nPeer tutoring\nTeacher's aide\nOffice aide\nIndependent study\nSenior seminar\nCapstone\nGeneral music\nJazz band\nMarching band\nConcert band\nPercussion\nGuitar class\nPiano class\nVisual art\nStudio art\nPrintmaking\nJewelry\nTagalog\nRhetoric\nMythology\nShakespeare\nPoetry\nComposition\nGrammar\nVocabulary\nPublic speaking\nForensic science\nStatistics and probability\nDiscrete math\nLinear algebra\nNumber theory\nMental math\nTimes tables\nPE; Gym; Physical education\nASL; Sign language\nAdvisory\nAP classes\nDigital media\nESL\nSpecial education\nGifted and talented\nTech"},{"id":"classroom","cat":"Everyday Life","q":"Name something you'd find in a classroom","level":1,"a":"Desk; Desks\nChair; Chairs\nWhiteboard\nTeacher\nStudents; Kids\nPencil; Pencils\nBooks; Textbook; Textbooks\nChalkboard; Blackboard\nClock\nPaper\nPen; Pens\nMarkers; Dry erase markers\nComputer; Computers\nProjector\nEraser; Erasers\nBackpack; Backpacks\nNotebook; Notebooks\nGlobe\nMap\nFlag\nCalculator\nRuler\nScissors\nGlue; Glue stick\nTape\nStapler\nPencil sharpener; Sharpener\nTrash can\nRecycling bin\nBookshelf; Bookcase\nPosters\nBulletin board\nCalendar\nCrayons\nColored pencils\nHighlighters\nFolders\nClipboard\nBinders\nChromebook; Chromebooks; Laptops\nSmartboard; Interactive whiteboard\nSpeaker; Intercom\nTissues; Kleenex\nHand sanitizer\nWindow; Windows\nDoor\nLights\nFan\nThermostat\nLockers\nCubbies\nHall pass\nSeating chart\nWorksheets\nHomework\nTests; Quizzes\nReport cards\nGold stars; Stickers; Gold star\nClass pet; Hamster; Fish\nPlants; Plant\nAlphabet chart\nPeriodic table\nMicroscope\nBeakers\nPaint\nEasel\nRug; Carpet\nBean bag\nPencil case\nLunch box\nWater bottle; Water bottles\nHeadphones\nDocument camera\nYardstick\nLibrary Books\nArt\nTV; Television\nFire alarm\nFire extinguisher\nEmergency exit sign\nPledge\nDictionary\nThesaurus\nAtlas\nEncyclopedia\nIndex cards\nSticky notes; Post-it notes; Post-its\nPaper clips\nThumbtacks\nRubber bands\nHole punch\nProtractor\nCompass\nAbacus\nBlocks\nToys\nPuzzles\nGames\nTimer\nBell\nDesk organizer\nTeacher's desk\nGum under the desk\nReading corner; Library corner; Class library\nLaptop cart; Chromebook cart\nEmergency exit; Exit sign\nLight switch\nApple on the teacher's desk; Apple for the teacher\nAmerican flag\nGrade book; Grades; Gradebook\nSkeleton model; Skeleton\nBean bag chair\nPillows\nLamp\nCoffee mug\nAttendance sheet; Attendance\nSubstitute teacher; Substitute\nPrincipal\nTeacher's aide; Aide\nTutor\nLost and found\nBins\nStorage cabinet; Storage\nSupplies\nArt supplies\nMusic stand\nPiano\nSheet music\nInstruments\nSports equipment\nBalls\nJump rope\nCones\nStopwatch\nHourglass\nMagnifying glass\nTelescope\nModels\nDiorama; Dioramas\nScience fair project\nVolcano model; Volcano\nPoster board\nTrifold board; Trifold\nTreasure chest\nClassDojo; Class Dojo\nCell phone; Phone\nEarbuds\nGum\nNotes; Passing notes\nPaper airplane\nSpitball\nDoodles; Doodle\nGraffiti\nEraser shavings\nDust\nCobwebs\nSpider\nFly\nMouse\nChalk\nAir conditioner\nHeater\nRadiator\nFish tank; Aquarium\nNumber line\nQuiz\nPointer\nApple\nSink\nSmoke detector\nSprinkler\nOutlet\nExtension cord\nTablet\niPad\nKeyboard\nFiling cabinet\nWhistle\nSupply closet\nCoat hook\nMailbox\nPush pin; Thumbtack\nConstruction paper\nCrayon box\nPens\nPencil box\nPencil cup\nLesson plan\nSyllabus\nAgenda\nPlanner\nSchedule\nClass rules\nClass schedule\nWord wall\nFloor\nCeiling\nAnchor chart\nVocabulary list\nSpelling list\nClassroom library\nBook bin\nBook basket\nReading rug\nCarpet\nCircle time rug\nWhiteboard eraser\nChalkboard eraser\nDry-erase board\nMini whiteboard\nFlash cards\nManipulatives\nBase ten blocks\nCounting bears\nPattern blocks\nUnifix cubes\nDice\nPlay money\nGeoboard\nTangrams\nFraction circles\nThermometer\nScale\nTest tubes\nGoggles\nLab coat\nBunsen burner\nAnatomy model\nSolar system model\nTerrarium\nAnt farm\nClass hamster\nGuinea pig\nGoldfish\nTurtle\nCactus\nSeed cups\nLunch bag\nSnack\nTissue box; Tissues\nPaper towels\nDisinfecting wipes\nFirst aid kit\nBand-aid\nNurse pass\nBathroom pass\nDetention slip\nSticker chart\nStickers\nStamps\nPrize box\nTreasure box\nClip chart\nBehavior chart\nJob chart\nBirthday chart\nWeather chart\nPA system\nLoudspeaker\nCamera\nPrinter\nCopier\nPaper cutter\nLaminator\nElectric pencil sharpener\nCrayon sharpener\nGlue bottle\nElmer's glue\nGlitter\nPom-poms\nPipe cleaners\nPopsicle sticks; Craft sticks\nYarn\nFelt\nPaint brushes\nWatercolors\nTempera paint\nFinger paint\nPlay-Doh\nClay\nSmock\nApron\nDrying rack\nTeacher's chair\nStool\nTable\nStudent desk\nPodium\nLectern\nShelves\nCabinet\nCoat rack\nLunchboxes\nWater fountain\nWindow blinds\nBlinds\nCurtains\nCeiling tiles\nFluorescent lights\nExit sign\nEmergency plan\nEvacuation map\nPledge of Allegiance\nPresident's picture\nMotivational poster\nInspirational quote\nStudent artwork\nStudent work\nPortfolios\nJournals\nComposition notebook\nSpiral notebook\nLoose leaf paper\nGraph paper\nLined paper\nSentence strips\nChart paper\nEasel pad\nButcher paper\nBulletin board border\nCorkboard\nMagnetic board\nMagnets\nPocket chart\nHundreds chart\nMultiplication chart\nTimes tables\nCursive alphabet\nPhonics chart\nMap of the world\nUS map\nLeveled readers\nNovels\nChapter books\nPicture books\nMagazines\nNewspaper\nWorkbooks\nHomework folder\nPermission slips\nNotes home\nNewsletter\nProgress report\nRubric\nRed pen\nSmiley face sticker"},{"id":"vehicles","cat":"Everyday Life","q":"Name a vehicle or way to travel","level":1,"a":"Car; Auto; Automobile; Motorcar\nBus\nTrain\nAirplane; Plane; Aeroplane\nBike; Bicycle\nMotorcycle; Bike\nBoat\nShip\nTruck; Motortruck\nHelicopter; Whirlybird; Eggbeater\nTaxi; Cab; Taxicab\nSubway; Metro\nScooter\nSkateboard\nVan\nTractor\nAmbulance\nFire Truck; Fire Engine\nPolice Car\nSchool Bus\nLimousine; Limo\nSUV\nPickup Truck\nJeep; Landrover\nMinivan\nConvertible\nSports Car; Sports car; Sport car\nRace Car\nGolf Cart\nGo-Kart; Go-kart\nRocket; Projectile\nSpaceship\nSpace Shuttle; Space shuttle\nHot Air Balloon; Hot-air balloon\nBlimp; Sausage balloon\nGlider; Sailplane\nJet; Jet plane; Jet-propelled plane\nPrivate Jet\nSeaplane; Hydroplane\nDrone; Pilotless aircraft; Radio-controlled aircraft\nSailboat; Sailing boat\nYacht; Racing yacht\nCanoe\nKayak\nRaft\nRowboat\nSpeedboat\nJet Ski\nFerry; Ferryboat\nCruise Ship; Cruise ship; Cruise liner\nSubmarine; Pigboat; U-boat\nTugboat; Tug; Towboat\nBarge; Flatboat; Hoy\nGondola\nHovercraft; Ground-effect machine\nTank; Army tank; Armored combat vehicle; Armoured combat vehicle\nBulldozer; Dozer\nForklift\nCrane\nDump Truck; Dump truck; Dumper; Tipper truck; Tipper lorry; Tip truck; Tipper\nCement Mixer; Cement mixer; Cement truck\nGarbage Truck; Garbage truck; Dustcart\nTow Truck; Tow truck; Tow car; Wrecker\nSemi Truck; 18-Wheeler; Semi\nMonster Truck\nRV; Motorhome\nCamper; Camping bus; Motor home\nTrailer\nMoped\nSegway\nHoverboard\nUnicycle; Monocycle\nTricycle; Trike; Velocipede\nTandem Bicycle\nRoller Skates; Roller skates\nRollerblades\nWagon; Waggon\nStagecoach\nCarriage\nHorse\nCamel\nElephant\nDonkey\nSled; Sledge; Sleigh\nSleigh\nDog Sled; Dog sled\nSnowmobile\nSki Lift\nCable Car\nTram; Streetcar; Trolley\nMonorail\nBullet Train; Bullet train\nHigh-Speed Rail\nLight Rail; Light rail\nFreight Train; Freight train\nSteam Engine; Steam Locomotive\nHandcar\nRickshaw\nTuk-Tuk\nPedicab; Cycle rickshaw\nJeepney\nMatatu\nDouble-Decker Bus; Double-decker bus\nShuttle Bus\nCoach\nTrolleybus\nAirbus\nJumbo Jet\nBiplane\nFighter Jet; Fighter jet\nCargo Plane\nAir Force One\nZeppelin; Graf Zeppelin\nParaglider\nHang Glider; Hang glider\nJetpack\nParachute\nEscalator\nElevator\nMoving Walkway\nWheelchair\nStroller\nShopping Cart; Shopping cart\nWheelbarrow\nPogo Stick\nElectric Scooter; E-Scooter\nElectric Bike; E-Bike\nDirt Bike\nATV; Four-Wheeler\nDune Buggy; Dune buggy; Beach buggy\nQuad Bike\nHatchback\nSedan\nCoupe\nStation Wagon\nHummer\nBatmobile\nDelorean\nPontoon Boat; Pontoon boat\nFishing Boat; Fishing boat; Fishing smack; Fishing vessel\nHouseboat\nCatamaran\nTrimaran\nPaddle Boat\nPaddleboard\nSurfboard\nPirate Ship; Pirate ship\nViking Ship\nGalleon\nAircraft Carrier; Aircraft carrier; Flattop; Attack aircraft carrier\nBattleship; Battlewagon\nDestroyer\nIcebreaker; Iceboat\nContainer Ship; Container ship; Containership; Container vessel\nLifeboat\nDinghy; Dory; Rowboat\nRocket Ship\nLunar Rover; Lunar rover\nMars Rover; Mars rover\nSpace Station\nFlying Car\nMagic Carpet\nBroomstick\nChariot\nWagon Train\nCovered Wagon; Covered wagon; Conestoga wagon; Conestoga; Prairie wagon; Prairie schooner\nOxcart\nTrishaw\nVelomobile\nPenny-Farthing; Penny-farthing\nRecumbent Bike\nSnowboard\nSkis\nIce Skates\nWalking\nRunning\nSwimming\nHitchhiking\nCarpool\nUber\nLyft\nIce cream truck\nZamboni\nCybertruck\nTesla\nFood truck\nSteamroller; Road roller\nStreet sweeper\nArmored car; Armoured car\nHumvee; Hum-Vee\nSide-by-side; UTV\nHearse\nStretch limo\nMetro\nSteam train\nBobsled; Bobsleigh\nToboggan\nSnowcat\nAirboat\nTandem bike\nBMX bike\nE-bike\nBumper car; Dodgem\nSAM\nUsed-car; Secondhand car\nCruiser; Police cruiser; Patrol car; Police car; Prowl car; Squad car\nMan-of-war; Ship of the line\nSmall ship\nSister ship\nSchool ship; Training ship\nHospital ship\nSmall boat\nPolice boat\nCabin cruiser; Pleasure boat; Pleasure craft\nLaunch\nSound truck\nFire engine; Fire truck\nHand truck\nElectric; Electric automobile; Electric car\nRacer; Race car; Racing car\nSea boat\nSleeping car; Sleeper; Wagon-lit\nGuard ship\nGuard boat\nHalf track\nRiver boat\nPolice van; Police wagon; Paddy wagon; Patrol wagon; Black Maria\nMoving van\nFlying boat\nParlor car; Parlour car; Drawing-room car; Palace car; Chair car\nCoach-and-four\nGig\nWarplane; Military plane\nAircraft\nMail car\nMailboat; Mail boat; Packet; Packet boat\nCart\nBalloon\nClarence\nWeather ship\nTechnical\nModel T\nPickup; Pickup truck\nPassenger car; Carriage\nSwitch engine; Donkey engine\nFour-wheel drive\nPilot engine\nPilot boat\nBicycle\nSlip coach; Slip carriage\nSafety bicycle; Safety bike\nPush-bike\nMountain bike; All-terrain bike; Off-roader\nTrail bike; Dirt bike; Scrambler\nTank engine; Tank locomotive\nTank car\nStock car\nWidebody aircraft; Wide-body aircraft; Wide-body; Twin-aisle airplane\nMilitary vehicle\nSpacecraft; Ballistic capsule; Space vehicle\nRolling stock\nBeach wagon; Station wagon; Estate car; Beach waggon; Station waggon; Waggon\nDelivery truck; Delivery van; Panel truck\nCabin car; Caboose\nLaundry truck\nTreasure ship\nSupply ship\nSurface ship\nIron horse\nWelcome wagon\nWater wagon; Water waggon\nMilk wagon; Milkwagon\nIce wagon; Ice-wagon\nChuck wagon\nFunny wagon\nTea cart; Teacart; Tea trolley; Tea wagon\nFactory ship\nLiberty ship\nPatrol boat; Patrol ship\nStarship; Spaceship\nFanjet; Fan-jet; Turbofan; Turbojet\nAbandoned ship; Derelict\nCattle car\nCattleship; Cattle boat\nRacing skiff; Single shell\nMotor vehicle; Automotive vehicle\nReconnaissance vehicle; Scout car\nCapital ship\nRailcar; Railway car; Railroad car\nBrig\nRacing boat\nRacing shell\nTest rocket; Research rocket; Test instrument vehicle\nMultistage rocket; Step rocket\nDining car; Dining compartment; Buffet car\nHouse trailer\nTrailer truck; Tractor trailer; Trucking rig; Articulated lorry; Semi\nTransport ship\nRacing gig\nBaggage car; Luggage van\nMotor scooter; Scooter\nIceboat; Ice yacht; Scooter\nWater scooter; Sea scooter; Scooter\nPassenger van\nPassenger ship\nHot rod; Hot-rod\nBanana boat\nHorse-drawn vehicle\nSpace capsule; Capsule\nBuggy; Roadster\nBogy; Bogie; Bogey\nPace car\nFighter aircraft; Attack aircraft\nSailing vessel; Sailing ship\nLadder truck; Aerial ladder truck\nWater cart\nPony cart; Ponycart; Donkey cart; Tub-cart\nHorse cart; Horse-cart\nGolfcart; Golf cart\nHandcart; Pushcart; Go-cart\nServing cart\nLaundry cart\nBarrow; Garden cart; Lawn cart; Wheelbarrow\nBaby buggy; Baby carriage; Perambulator; Pram; Stroller; Go-cart; Pushchair; Pusher\nCargo ship; Cargo vessel\nCargo helicopter\nPicket\nTrial balloon\nPilot balloon\nTin can\nFreighter; Merchantman; Merchant ship\nRefrigerator car\nDelta wing\nSki-plane\nJolly boat\nMobile home; Manufactured home\nMilk float\nNautilus\nAttack submarine\nNarrow boat; Narrowboat\nNarrowbody aircraft; Narrow-body aircraft; Narrow-body\nCompact; Compact car\nOrdinary bicycle\nBicycle-built-for-two; Tandem bicycle; Tandem\nCoal car\nTransporter; Car transporter\nGalley\nPersonnel carrier\nPT boat; Mosquito boat; Mosquito craft\nShooting brake\nMayflower\nCaravan\nTroop carrier; Troop transport\nLanding craft\nLighter-than-air craft\nStreetcar; Tram; Tramcar; Trolley; Trolley car\nShuttle helicopter\nTramcar; Tram\nCorvette\nCar-ferry\nKamikaze\nTracked vehicle\nLiner; Ocean liner\nLorry; Camion\nClipper; Clipper ship\nCaterpillar\nSpace probe\nSteamer; Steamship\nDinky; Dinkey\nChaise; Shay\nFreight car\nFlagship\nFour-wheeler\nSide-wheeler\nSounding rocket\nPaddle steamer; Paddle-wheeler\nSingle prop; Single-propeller plane\nDouble-prop; Double-propeller plane; Twin-prop; Twin-propeller-plane\nTank destroyer\nDugout canoe; Dugout; Pirogue\nStinger\nHangar queen\nLimber\nPullman; Pullman car\nDogsled; Dog sled; Dog sleigh\nArmored vehicle; Armoured vehicle\nArmored personnel carrier; Armoured personnel carrier; APC\nPanzer\nLocomotive; Locomotive engine; Railway locomotive\nSidewinder\nBattle cruiser\nCoaster wagon\nMinibike; Motorbike\nSchooner\nGondola car; Gondola\nSkiff\nPunt\nJalopy\nJumbojet; Jumbo jet\nStealth fighter\nStealth aircraft\nDiesel-electric locomotive; Diesel-electric\nFore-and-after\nBoxcar\nSwamp buggy; Marsh buggy\nSubmersible\nJinrikisha; Ricksha; Rickshaw\nAirship; Dirigible\nKite balloon\nHeavier-than-air craft\nMotorboat; Powerboat\nAirliner\nSport utility; Sport utility vehicle; S.U.V.; SUV\nPicket ship\nPicket boat\nOutboard motorboat; Outboard\nWatering cart\nAuxiliary research submarine\nPanda car\nShipwreck\nSharpshooter\nLunar excursion module; Lunar module; LEM\nIronclad\nSteamboat\nBrougham\nSurrey\nPastry cart\nBandwagon\nTraction engine\nBuckboard\nThree-decker\nTrawler; Dragger\nReconnaissance plane\nPocket battleship\nFlatcar; Flatbed\nLongboat\nSnowplow; Snowplough\nAmphibian; Amphibious vehicle; Amphibious aircraft\nWhaler; Whaling ship\nShowboat\nBirchbark canoe; Birchbark; Birch bark\nBlockade-runner\nPropeller plane\nPropjet; Turboprop; Turbo-propeller plane\nTouring car; Phaeton; Tourer\nCamper trailer\nRoadster; Runabout; Two-seater\nHardtop\nBassinet\nFrigate\nGas guzzler\nScow\nBrilliant pebble\nRowing boat\nLoaner\nMackinaw; Mackinaw boat\nLuxury liner; Express luxury liner\nCargo liner\nCabin liner\nWindjammer\nDiesel-hydraulic locomotive; Diesel-hydraulic\nPontoon\nRecreational vehicle; RV; R.V.\nStanley Steamer\nTramp steamer\nBarrage balloon\nLuge\nSampan\nMinuteman\nInterceptor\nYawl\nGas-turbine ship\nLandau\nWheeled vehicle\nSteam locomotive\nElectric locomotive\nDiesel locomotive\nSulky\nSloop\nRigger\nLander\nFinisher\nKetch\nCorsair\nMinesweeper\nSharpie\nDoodlebug\nHansom; Hansom cab\nNonsmoker; Nonsmoking car\nPung\nSingle-rotor helicopter\nDray; Camion\nStanhope\nBarouche\nTandem trailer\nCabriolet\nPrivateer\nWherry; Norfolk wherry\nOutrigger canoe\nLugger\nPost chaise\nBrigantine; Hermaphrodite brig\nSelf-propelled vehicle\nMeteorological balloon\nFloatplane; Pontoon plane\nSubcompact; Subcompact car\nBoneshaker\nDreadnought; Dreadnaught\nSupertanker\nDhow\nScull\nSkyhook\nJetliner\nSloop of war\nJaunting car; Jaunty car\nHorseless carriage\nSquare-rigger\nWain\nBookmobile\nBloodmobile\nHackney; Hackney carriage; Hackney coach\nVelocipede\nCaisson\nMonoplane\nTumbrel; Tumbril\nMinicab\nApplecart\nTroopship\nShrimper\nKnockabout\nWhaleboat\nHydrofoil; Hydroplane\nOrthopter; Ornithopter\nAutogiro; Autogyro; Gyroplane\nOld Ironsides\nMultiengine airplane; Multiengine plane\nDumpcart\nDogcart\nSkidder\nAngledozer\nSno-cat\nHorsecar\nPantechnicon\nMinicar\nShunter\nChoo-choo\nEquipage\nTroika\nRemise\nGharry\nDroshky; Drosky\nCaroche\nGuard's van\nStockcar\nSkibob\nMANPAD\nExocet\nABM\nICBM\nUSS Cole\nWatercraft\nSternwheeler\nMinelayer\nLightship\nH.M.S. Bounty\nRaceabout\nCatboat\nIndiaman\nCarrack; Carack\nFelucca\nBarque\nMerrimac\nTrireme\nShip's boat; Pinnace\nSurfboat\nCoracle\nKeelboat\nFireboat\nBumboat\nDredger\nBareboat\nTwinjet\nGMC Yukon; Yukon\nToyota Camry; Camry\nBMW 3 Series; 3 Series\nBMW 7 Series; 7 Series\nChevrolet Corvette; Corvette\nFord Explorer; Explorer\nFord Mustang; Mustang\nHonda Accord; Accord\nHonda Civic; Civic\nHyundai Elantra; Elantra\nHyundai Sonata; Sonata\nLand Rover Range Rover; Range Rover\nLexus ES; ES\nLexus LS; LS\nNissan Sentra; Sentra\nSubaru Legacy; Legacy\nToyota 4Runner; 4Runner\nToyota Corolla; Corolla\nBMW 5 Series; 5 Series\nFord F150 Regular Cab; F150 Regular Cab\nFord F150 Super Cab; F150 Super Cab\nJeep Wrangler; Wrangler\nNissan Pathfinder; Pathfinder\nJeep Grand Cherokee; Grand Cherokee\nNissan Altima; Altima\nSubaru Impreza; Impreza\nMAZDA MX-5 Miata; MX-5 Miata\nNissan Maxima; Maxima\nMercedes-Benz C-Class; C-Class\nMercedes-Benz E-Class; E-Class\nChevrolet Tahoe; Tahoe\nToyota Land Cruiser; Land Cruiser\nVolkswagen Jetta; Jetta\nVolkswagen Passat; Passat\nMercedes-Benz S-Class; S-Class\nAudi A6; A6\nHonda Odyssey; Odyssey\nDodge Grand Caravan Passenger; Grand Caravan Passenger\nAudi A4; A4\nToyota RAV4; RAV4\nFord Taurus; Taurus\nHyundai Accent; Accent\nKia Sportage; Sportage\nToyota Avalon; Avalon\nGMC Savana 2500 Cargo; Savana 2500 Cargo\nGMC Savana 2500 Passenger; Savana 2500 Passenger\nGMC Savana 3500 Cargo; Savana 3500 Cargo\nGMC Savana 3500 Passenger; Savana 3500 Passenger\nLexus LX; LX\nChevrolet Malibu; Malibu\nFord Expedition; Expedition\nHonda CR-V; CR-V\nSubaru Forester; Forester\nJaguar XJ; XJ\nLexus GS; GS\nChevrolet Express 2500 Passenger; Express 2500 Passenger\nChevrolet Express 3500 Passenger; Express 3500 Passenger\nAudi A8; A8\nLincoln Navigator; Navigator\nNissan Frontier King Cab; Frontier King Cab\nToyota Sienna; Sienna\nAudi S4; S4\nChevrolet Camaro; Camaro\nDodge Durango; Durango\nChevrolet Express 2500 Cargo; Express 2500 Cargo\nChevrolet Express 3500 Cargo; Express 3500 Cargo\nChevrolet Silverado 1500 Regular Cab; Silverado 1500 Regular Cab\nGMC Sierra 1500 Regular Cab; Sierra 1500 Regular Cab\nLexus RX; RX\nChrysler Town & Country; Town & Country\nBMW M3; M3\nCadillac Escalade; Escalade\nChevrolet Silverado 2500 HD Regular Cab; Silverado 2500 HD Regular Cab\nFord F250 Super Duty Crew Cab; F250 Super Duty Crew Cab\nFord F250 Super Duty Regular Cab; F250 Super Duty Regular Cab\nFord F250 Super Duty Super Cab; F250 Super Duty Super Cab\nFord F350 Super Duty Crew Cab; F350 Super Duty Crew Cab\nFord F350 Super Duty Super Cab; F350 Super Duty Super Cab\nGMC Sierra 2500 HD Regular Cab; Sierra 2500 HD Regular Cab\nBMW X5; X5\nNissan Frontier Crew Cab; Frontier Crew Cab\nSubaru Outback; Outback\nVolkswagen Golf; Golf\nChevrolet Impala; Impala\nFord F350 Super Duty Regular Cab; F350 Super Duty Regular Cab\nChevrolet Silverado 2500 HD Crew Cab; Silverado 2500 HD Crew Cab\nFord Escape; Escape\nFord F150 SuperCrew Cab; F150 SuperCrew Cab\nHyundai Santa Fe; Santa Fe\nLexus IS; IS\nToyota Highlander; Highlander\nToyota Prius; Prius\nToyota Sequoia; Sequoia\nChevrolet Suburban 1500; Suburban 1500\nNissan Quest; Quest\nAudi TT; TT\nAcura MDX; MDX\nGMC Sierra 2500 HD Crew Cab; Sierra 2500 HD Crew Cab\nKia Rio; Rio\nToyota Tacoma Double Cab; Tacoma Double Cab\nVolvo S60; S60\nChevrolet Suburban 2500; Suburban 2500\nMercedes-Benz G-Class; G-Class\nCadillac Escalade ESV; Escalade ESV\nHonda Pilot; Pilot\nLexus GX; GX\nDodge Viper; Viper\nMitsubishi Eclipse; Eclipse\nMitsubishi Galant; Galant\nMitsubishi Mirage; Mirage\nMercedes-Benz SL-Class; SL-Class\nKia Sorento; Sorento\nMitsubishi Outlander; Outlander\nNissan Murano; Murano\nPorsche Cayenne; Cayenne\nVolvo XC90; XC90\nBMW X3; X3\nChevrolet Silverado 1500 Crew Cab; Silverado 1500 Crew Cab\nGMC Sierra 1500 Crew Cab; Sierra 1500 Crew Cab\nMAZDA MAZDA3; MAZDA3\nAcura NSX; NSX\nBMW M5; M5\nBuick Regal; Regal\nChevrolet Blazer; Blazer\nFord Crown Victoria; Crown Victoria\nFord Ranger Regular Cab; Ranger Regular Cab\nFord Ranger Super Cab; Ranger Super Cab\nLincoln Town Car; Town Car\nMercury Grand Marquis; Grand Marquis\nAcura TL; TL\nToyota Tacoma Regular Cab; Tacoma Regular Cab\nPorsche Boxster; Boxster\nKia Optima; Optima\nNissan Titan Crew Cab; Titan Crew Cab\nNissan Titan King Cab; Titan King Cab\nToyota Tundra Double Cab; Tundra Double Cab\nChevrolet Equinox; Equinox\nHyundai Tucson; Tucson\nJeep Cherokee; Cherokee\nChevrolet Express 1500 Passenger; Express 1500 Passenger\nGMC Savana 1500 Cargo; Savana 1500 Cargo\nGMC Savana 1500 Passenger; Savana 1500 Passenger\nJaguar XK; XK\nFord Focus; Focus\nKia Sedona; Sedona\nBMW Z4; Z4\nMAZDA MAZDA6; MAZDA6\nChevrolet Colorado Crew Cab; Colorado Crew Cab\nGMC Canyon Crew Cab; Canyon Crew Cab\nMINI Convertible; Convertible\nNissan Armada; Armada\nToyota Tacoma Access Cab; Tacoma Access Cab\nDodge Charger; Charger\nLand Rover Range Rover Sport; Range Rover Sport\nLexus SC; SC\nMAZDA B-Series Regular Cab; B-Series Regular Cab\nAudi S6; S6\nMercedes-Benz M-Class; M-Class\nMercedes-Benz SLK-Class; SLK-Class\nVolvo S80; S80\nToyota Tundra Regular Cab; Tundra Regular Cab\nMaserati Quattroporte; Quattroporte\nAcura RDX; RDX\nFord Edge; Edge\nGMC Acadia; Acadia\nJeep Compass; Compass\nLincoln Navigator L; Navigator L\nNissan Versa; Versa\nToyota Tundra CrewMax; Tundra CrewMax\nPontiac Grand Prix; Grand Prix\nVolkswagen GTI; GTI\nDodge Ram 1500 Regular Cab; Ram 1500 Regular Cab\nDodge Ram 2500 Regular Cab; Ram 2500 Regular Cab\nDodge Ram 3500 Regular Cab; Ram 3500 Regular Cab\nAcura RL; RL\nINFINITI QX; QX\nMercedes-Benz CL-Class; CL-Class\nHonda Insight; Insight\nAudi S8; S8\nCadillac CTS; CTS\nChevrolet Colorado Extended Cab; Colorado Extended Cab\nAudi A3; A3\nHonda Ridgeline; Ridgeline\nAudi Q7; Q7\nChevrolet Silverado 3500 HD Crew Cab; Silverado 3500 HD Crew Cab\nGMC Sierra 3500 HD Crew Cab; Sierra 3500 HD Crew Cab\nMAZDA CX-9; CX-9\nBMW X6; X6\nBuick Enclave; Enclave\nNissan Rogue; Rogue\nDodge Caravan Passenger; Caravan Passenger\nMercury Sable; Sable\nLand Rover Discovery; Discovery\nChrysler Sebring; Sebring\nChevrolet Express 1500 Cargo; Express 1500 Cargo\nNissan Xterra; Xterra\nMitsubishi Lancer; Lancer\nGMC Canyon Extended Cab; Canyon Extended Cab\nRolls-Royce Phantom; Phantom\nChevrolet Silverado 3500 HD Regular Cab; Silverado 3500 HD Regular Cab\nGMC Sierra 3500 HD Regular Cab; Sierra 3500 HD Regular Cab\nAudi A5; A5\nAudi S5; S5\nDodge Challenger; Challenger\nFord F450 Super Duty Crew Cab; F450 Super Duty Crew Cab\nMINI Clubman; Clubman\nAudi Q5; Q5\nChevrolet Traverse; Traverse\nJaguar XF; XF\nVolkswagen Tiguan; Tiguan\nLincoln Continental; Continental\nMitsubishi Montero; Montero\nHonda Passport; Passport\nVolvo C70; C70\nChevrolet Silverado 1500 Extended Cab; Silverado 1500 Extended Cab\nChevrolet Silverado 2500 HD Extended Cab; Silverado 2500 HD Extended Cab\nGMC Sierra 1500 Extended Cab; Sierra 1500 Extended Cab\nGMC Sierra 2500 HD Extended Cab; Sierra 2500 HD Extended Cab\nSuzuki Grand Vitara; Grand Vitara\nGMC Yukon XL 1500; Yukon XL 1500\nBMW 6 Series; 6 Series\nBuick LaCrosse; LaCrosse\nAston Martin Vantage; Vantage\nFord Fusion; Fusion\nGMC Terrain; Terrain\nKia Forte; Forte\nKia Soul; Soul\nVolvo XC60; XC60\nMINI Countryman; Countryman\nRam 1500 Crew Cab; 1500 Crew Cab\nBuick Century; Century\nBuick LeSabre; LeSabre\nBuick Park Avenue; Park Avenue\nCadillac DeVille; DeVille\nChevrolet Astro Cargo; Astro Cargo\nChevrolet Astro Passenger; Astro Passenger\nChevrolet Cavalier; Cavalier\nGMC Safari Cargo; Safari Cargo\nGMC Safari Passenger; Safari Passenger\nMAZDA MPV; MPV\nPontiac Bonneville; Bonneville\nPontiac Grand Am; Grand Am\nToyota Celica; Celica\nMercury Mountaineer; Mountaineer\nGMC Yukon XL 2500; Yukon XL 2500\nVolvo XC70; XC70\nBentley Continental; Continental\nLincoln MKZ; MKZ\nToyota Yaris; Yaris\nNissan GT-R; GT-R\nPorsche Panamera; Panamera\nMitsubishi Outlander Sport; Outlander Sport\nNissan LEAF; LEAF\nRam 1500 Quad Cab; 1500 Quad Cab\nCadillac Seville; Seville\nDodge Dakota Regular Cab; Dakota Regular Cab\nIsuzu Rodeo; Rodeo\nMAZDA B-Series Cab Plus; B-Series Cab Plus\nMitsubishi Diamante; Diamante\nOldsmobile Silhouette; Silhouette\nHUMMER H1; H1\nChevrolet Monte Carlo; Monte Carlo\nDodge Avenger; Avenger\nDodge Ram 1500 Quad Cab; Ram 1500 Quad Cab\nVolkswagen New Beetle; New Beetle\nVolvo V70; V70\nCadillac SRX; SRX\nChrysler Pacifica; Pacifica\nBMW M6; M6\nHonda Fit; Fit\nAudi R8; R8\nMaserati GranTurismo; GranTurismo\nBMW X6 M; X6 M\nMercedes-Benz Sprinter 2500 Cargo; Sprinter 2500 Cargo\nMercedes-Benz Sprinter 2500 Crew; Sprinter 2500 Crew\nMercedes-Benz Sprinter 2500 Passenger; Sprinter 2500 Passenger\nMercedes-Benz Sprinter 3500 Cargo; Sprinter 3500 Cargo\nRam 2500 Crew Cab; 2500 Crew Cab\nRam 3500 Crew Cab; 3500 Crew Cab\nAudi A7; A7\nLand Rover Range Rover Evoque; Range Rover Evoque\nTesla Model S; Model S\nAcura Integra; Integra\nBMW 8 Series; 8 Series\nChevrolet S10 Extended Cab; S10 Extended Cab\nChevrolet S10 Regular Cab; S10 Regular Cab\nGMC Sonoma Regular Cab; Sonoma Regular Cab\nMAZDA Protege; Protege\nOldsmobile Bravada; Bravada\nChrysler Concorde; Concorde\nDodge Intrepid; Intrepid\nDodge Stratus; Stratus\nDodge Ram 2500 Quad Cab; Ram 2500 Quad Cab\nDodge Ram 3500 Quad Cab; Ram 3500 Quad Cab\nMercedes-Benz CLK-Class; CLK-Class\nVolvo S40; S40\nCadillac Escalade EXT; Escalade EXT\nFord E350 Super Duty Cargo; E350 Super Duty Cargo\nFord E350 Super Duty Passenger; E350 Super Duty Passenger\nVolkswagen Touareg; Touareg\nScion tC; tC\nHyundai Azera; Azera\nLincoln MKX; MKX\nDodge Journey; Journey\nNissan 370Z; 370Z\nBMW X5 M; X5 M\nRolls-Royce Ghost; Ghost\nRam 2500 Mega Cab; 2500 Mega Cab\nRam 2500 Regular Cab; 2500 Regular Cab\nRam 3500 Mega Cab; 3500 Mega Cab\nRam 3500 Regular Cab; 3500 Regular Cab\nBMW X1; X1\nMAZDA CX-5; CX-5\nCadillac Eldorado; Eldorado\nFord Econoline E150 Cargo; Econoline E150 Cargo\nFord Econoline E250 Cargo; Econoline E250 Cargo\nFord Escort; Escort\nIsuzu Trooper; Trooper\nPontiac Firebird; Firebird\nSaturn S-Series; S-Series\nDodge Neon; Neon\nPontiac Sunfire; Sunfire\nHyundai Tiburon; Tiburon\nGMC Envoy; Envoy\nJeep Liberty; Liberty\nINFINITI FX; FX\nToyota Matrix; Matrix\nAcura TSX; TSX\nScion xB; xB\nAston Martin DB9; DB9\nMercedes-Benz CLS-Class; CLS-Class\nFord Expedition EL; Expedition EL\nJeep Patriot; Patriot\nFord Flex; Flex\nToyota Venza; Venza\nAcura ILX; ILX\nBuick Encore; Encore\nChevrolet Spark; Spark\nSubaru BRZ; BRZ\nAudi SQ5; SQ5\nBMW 2 Series; 2 Series\nBMW 4 Series; 4 Series\nGMC Sierra 1500 Double Cab; Sierra 1500 Double Cab\nINFINITI Q50; Q50\nJaguar F-TYPE; F-TYPE\nChevrolet Suburban; Suburban\nMINI Hardtop 2 Door; Hardtop 2 Door\nChevrolet Lumina; Lumina\nFord Thunderbird; Thunderbird\nGMC Jimmy; Jimmy\nHonda Prelude; Prelude\nMercury Cougar; Cougar\nSuzuki Swift; Swift\nToyota MR2; MR2\nMercury Villager; Villager\nToyota Tacoma Xtracab; Tacoma Xtracab\nVolvo S90; S90\nVolvo V90; V90\nToyota Solara; Solara\nHonda S2000; S2000\nKia Spectra; Spectra\nChrysler PT Cruiser; PT Cruiser\nMAZDA Tribute; Tribute\nPorsche Cayman; Cayman\nMercedes-Benz GL-Class; GL-Class\nVolkswagen Eos; Eos\nsmart fortwo; fortwo\nFord Transit Connect Cargo; Transit Connect Cargo\nFord Transit Connect Passenger; Transit Connect Passenger\nLincoln MKT; MKT\nHyundai Veloster; Veloster\nLamborghini Aventador; Aventador\nNissan NV1500 Cargo; NV1500 Cargo\nNissan NV2500 HD Cargo; NV2500 HD Cargo\nNissan NV3500 HD Cargo; NV3500 HD Cargo\nNissan NV3500 HD Passenger; NV3500 HD Passenger\nAudi S7; S7\nChevrolet Silverado 1500 Double Cab; Silverado 1500 Double Cab\nINFINITI QX50; QX50\nINFINITI QX60; QX60\nINFINITI QX80; QX80\nAcura TLX; TLX\nAudi Q3; Q3\nBMW X4; X4\nChevrolet Silverado 2500 HD Double Cab; Silverado 2500 HD Double Cab\nChevrolet Trax; Trax\nGMC Yukon XL; Yukon XL\nLand Rover Discovery Sport; Discovery Sport\nLexus NX; NX\nMINI Hardtop 4 Door; Hardtop 4 Door\nPorsche Macan; Macan\nRam ProMaster Cargo Van; ProMaster Cargo Van\nSubaru WRX; WRX\nVolkswagen Golf GTI; Golf GTI\nVolvo V60; V60\nChevrolet 3500 Crew Cab; 3500 Crew Cab\nDodge Caravan Cargo; Caravan Cargo\nFord Bronco; Bronco\nPlymouth Grand Voyager; Grand Voyager\nPlymouth Voyager; Voyager\nDodge Ram Van 1500; Ram Van 1500\nDodge Ram Van 2500; Ram Van 2500\nDodge Ram Van 3500; Ram Van 3500\nFord Windstar Cargo; Windstar Cargo\nFord Windstar Passenger; Windstar Passenger\nChevrolet Venture Passenger; Venture Passenger\nJaguar S-Type; S-Type\nAudi allroad; allroad\nFord Explorer Sport Trac; Explorer Sport Trac\nSaturn VUE; VUE\nDodge Grand Caravan Cargo; Grand Caravan Cargo\nHonda Element; Element\nChevrolet Colorado Regular Cab; Colorado Regular Cab\nGMC Canyon Regular Cab; Canyon Regular Cab\nLamborghini Gallardo; Gallardo\nMAZDA MAZDA5; MAZDA5\nFerrari California; California\nVolkswagen CC; CC\nBentley Mulsanne; Mulsanne\nChevrolet Cruze; Cruze\nChevrolet Volt; Volt\nFord Fiesta; Fiesta\nChevrolet Sonic; Sonic\nAudi RS 5; RS 5\nFreightliner Sprinter 2500 Cargo; Sprinter 2500 Cargo\nFreightliner Sprinter 2500 Crew; Sprinter 2500 Crew\nFreightliner Sprinter 2500 Passenger; Sprinter 2500 Passenger\nFreightliner Sprinter 3500 Cargo; Sprinter 3500 Cargo\nNissan NV200; NV200\nAudi RS 7; RS 7\nHonda Accord Hybrid; Accord Hybrid\nMaserati Ghibli; Ghibli\nBMW M4; M4\nJeep Renegade; Renegade\nLexus RC; RC\nRam ProMaster Window Van; ProMaster Window Van\nBuick Envision; Envision\nHonda HR-V; HR-V\nHyundai Sonata Hybrid; Sonata Hybrid\nMercedes-Benz GLA; GLA\nMercedes-Benz GLC; GLC\nMercedes-Benz GLE; GLE\nNissan TITAN XD Crew Cab; TITAN XD Crew Cab\nSubaru Crosstrek; Crosstrek\nTesla Model X; Model X\nGenesis G80; G80\nChevrolet 1500 Extended Cab; 1500 Extended Cab\nChevrolet 3500 Extended Cab; 3500 Extended Cab\nChevrolet 3500 Regular Cab; 3500 Regular Cab\nFord Econoline E350 Cargo; Econoline E350 Cargo\nFord F250 Regular Cab; F250 Regular Cab\nFord F250 Super Cab; F250 Super Cab\nGMC 3500 Crew Cab; 3500 Crew Cab\nGMC 3500 Regular Cab; 3500 Regular Cab\nGMC Suburban 1500; Suburban 1500\nGMC Suburban 2500; Suburban 2500\nMercury Tracer; Tracer\nMitsubishi 3000GT; 3000GT\nKia Sephia; Sephia\nLand Rover Defender 90; Defender 90\nDodge Ram Wagon 1500; Ram Wagon 1500\nDodge Ram Wagon 2500; Ram Wagon 2500\nDodge Ram Wagon 3500; Ram Wagon 3500\nMAZDA Millenia; Millenia\nOldsmobile Aurora; Aurora\nSuzuki Esteem; Esteem\nVolkswagen Cabrio; Cabrio\nMitsubishi Montero Sport; Montero Sport\nDodge Dakota Quad Cab; Dakota Quad Cab\nChevrolet TrailBlazer; TrailBlazer\nLincoln Aviator; Aviator\nPontiac Vibe; Vibe\nChevrolet Aveo; Aveo\nMAZDA RX-8; RX-8\nToyota FJ Cruiser; FJ Cruiser\nLand Rover LR2; LR2\nHyundai Genesis; Genesis\nLincoln MKS; MKS\nRam 1500 Regular Cab; 1500 Regular Cab\nToyota Prius c; Prius c\nVolkswagen Beetle; Beetle\nFIAT 500e; 500e\nINFINITI Q60; Q60\nAudi S3; S3\nGMC Sierra 2500 HD Double Cab; Sierra 2500 HD Double Cab\nRam ProMaster City; ProMaster City\nVolkswagen Golf R; Golf R\nMercedes-Benz CLA; CLA\nToyota Mirai; Mirai\nAlfa Romeo Giulia; Giulia\nCadillac XT5; XT5\nChrysler Pacifica Hybrid; Pacifica Hybrid\nGenesis G90; G90\nJaguar F-PACE; F-PACE\nKia Niro; Niro\nMercedes-Benz GLS; GLS\nMitsubishi Mirage G4; Mirage G4\nTesla Model 3; Model 3\nToyota Camry Hybrid; Camry Hybrid\nToyota Highlander Hybrid; Highlander Hybrid\nToyota RAV4 Hybrid; RAV4 Hybrid\nBuick Riviera; Riviera\nBuick Skylark; Skylark\nChevrolet 1500 Regular Cab; 1500 Regular Cab\nChevrolet 2500 Extended Cab; 2500 Extended Cab\nChevrolet 2500 Regular Cab; 2500 Regular Cab\nEagle Talon; Talon\nGMC 1500 Regular Cab; 1500 Regular Cab\nGMC 2500 Regular Cab; 2500 Regular Cab\nNissan 240SX; 240SX\nOldsmobile Achieva; Achieva\nPontiac Trans Sport; Trans Sport\nSuzuki Sidekick; Sidekick\nToyota Supra; Supra\nToyota Tercel; Tercel\nChrysler LHS; LHS\nPlymouth Neon; Neon\nBMW Z3; Z3\nChevrolet Tracker; Tracker\nChevrolet Venture Cargo; Venture Cargo\nPontiac Montana; Montana\nChrysler Voyager; Voyager\nLincoln LS; LS\nToyota Tundra Access Cab; Tundra Access Cab\nJaguar X-Type; X-Type\nMINI Cooper; Cooper\nDodge Sprinter 2500 Cargo; Sprinter 2500 Cargo\nHUMMER H2; H2\nNissan 350Z; 350Z\nMitsubishi Endeavor; Endeavor\nCadillac STS; STS\nLotus Elise; Elise\nMercury Mariner; Mariner\nVolvo V50; V50\nMercedes-Benz R-Class; R-Class\nChevrolet Avalanche; Avalanche\nChevrolet Silverado 3500 HD Extended Cab; Silverado 3500 HD Extended Cab\nGMC Sierra 3500 HD Extended Cab; Sierra 3500 HD Extended Cab\nSuzuki SX4; SX4\nFord E150 Cargo; E150 Cargo\nFord E250 Cargo; E250 Cargo\nScion xD; xD\nSubaru Tribeca; Tribeca\nHyundai Genesis Coupe; Genesis Coupe\nLand Rover LR4; LR4\nLexus CT; CT\nNissan JUKE; JUKE\nCadillac ATS; ATS\nCadillac XTS; XTS\nFord Fusion Energi; Fusion Energi\nAcura RLX; RLX\nBentley Flying Spur; Flying Spur\nBMW i3; i3\nFIAT 500L; 500L\nKia Cadenza; Cadenza\nRolls-Royce Wraith; Wraith\nChevrolet Silverado 3500 HD Double Cab; Silverado 3500 HD Double Cab\nGMC Sierra 3500 HD Double Cab; Sierra 3500 HD Double Cab\nLamborghini Huracan; Huracan\nBMW M2; M2\nFIAT 500X; 500X\nMercedes-Benz Mercedes-AMG CLA; Mercedes-AMG CLA\nMercedes-Benz Mercedes-AMG GLA; Mercedes-AMG GLA\nMercedes-Benz Mercedes-AMG GLE; Mercedes-AMG GLE\nMercedes-Benz Mercedes-AMG GLE Coupe; Mercedes-AMG GLE Coupe\nMercedes-Benz Mercedes-AMG GT; Mercedes-AMG GT\nAudi A4 allroad; A4 allroad\nChevrolet Bolt EV; Bolt EV\nHonda Civic Type R; Civic Type R\nHyundai Ioniq Hybrid; Ioniq Hybrid\nJeep Wrangler Unlimited; Wrangler Unlimited\nMercedes-Benz Sprinter 3500 XD Cargo; Sprinter 3500 XD Cargo\nNissan Rogue Sport; Rogue Sport\nPorsche 718 Boxster; 718 Boxster\nPorsche 718 Cayman; 718 Cayman\nToyota Prius Prime; Prius Prime\nAlfa Romeo Stelvio; Stelvio\nBMW X2; X2\nFord Expedition MAX; Expedition MAX\nHyundai Kona; Kona\nJaguar E-PACE; E-PACE\nKia Niro Plug-in Hybrid; Niro Plug-in Hybrid\nLand Rover Range Rover Velar; Range Rover Velar\nMitsubishi Outlander PHEV; Outlander PHEV\nNissan Kicks; Kicks\nVolkswagen Atlas; Atlas\nLexus UX; UX\nFord Aerostar Cargo; Aerostar Cargo\nFord Aerostar Passenger; Aerostar Passenger\nFord F350 Crew Cab; F350 Crew Cab\nFord F350 Regular Cab; F350 Regular Cab\nFord F350 Super Cab; F350 Super Cab\nFord Probe; Probe\nGeo Metro; Metro\nGeo Prizm; Prizm\nGeo Tracker; Tracker\nIsuzu Amigo; Amigo\nMAZDA MX-6; MX-6\nNissan King Cab; King Cab\nNissan Regular Cab; Regular Cab\nOldsmobile Cutlass Supreme; Cutlass Supreme\nSubaru SVX; SVX\nToyota Paseo; Paseo\nToyota Previa; Previa\nLand Rover Defender 110; Defender 110\nLincoln Mark VIII; Mark VIII\nToyota T100 Regular Cab; T100 Regular Cab\nVolkswagen Eurovan; Eurovan\nChrysler Cirrus; Cirrus\nFord Contour; Contour\nMercury Mystique; Mystique\nAcura CL; CL\nChevrolet Silverado 2500 Extended Cab; Silverado 2500 Extended Cab\nChevrolet Silverado 2500 Regular Cab; Silverado 2500 Regular Cab\nGMC Sierra 2500 Extended Cab; Sierra 2500 Extended Cab\nGMC Sierra 2500 Regular Cab; Sierra 2500 Regular Cab\nOldsmobile Alero; Alero\nSuzuki Vitara; Vitara\nFord Excursion; Excursion\nSaturn L-Series; L-Series\nToyota Echo; Echo\nChevrolet Silverado 3500 Crew Cab; Silverado 3500 Crew Cab\nChevrolet Silverado 3500 Extended Cab; Silverado 3500 Extended Cab\nChevrolet Silverado 3500 Regular Cab; Silverado 3500 Regular Cab\nGMC Sierra 3500 Crew Cab; Sierra 3500 Crew Cab\nGMC Sierra 3500 Extended Cab; Sierra 3500 Extended Cab\nGMC Sierra 3500 Regular Cab; Sierra 3500 Regular Cab\nSuzuki XL-7; XL-7\nBuick Rendezvous; Rendezvous\nSuzuki Aerio; Aerio\nDodge Sprinter 2500 Passenger; Sprinter 2500 Passenger\nDodge Sprinter 3500 Cargo; Sprinter 3500 Cargo\nFord E150 Passenger; E150 Passenger\nIsuzu Ascender; Ascender\nCadillac XLR; XLR\nKia Amanti; Amanti\nChevrolet Cobalt; Cobalt\nFord E150 Super Duty Passenger; E150 Super Duty Passenger\nPontiac G6; G6\nBuick Lucerne; Lucerne\nCadillac DTS; DTS\nChevrolet HHR; HHR\nFerrari 612 Scaglietti; 612 Scaglietti\nMercury Milan; Milan\nDodge Caliber; Caliber\nHyundai Veracruz; Veracruz\nMAZDA CX-7; CX-7\nAston Martin DBS; DBS\nBMW 1 Series; 1 Series\nINFINITI EX; EX\nVolvo C30; C30\nMINI Hardtop; Hardtop\nNissan cube; cube\nVolkswagen Routan; Routan\nFerrari 458 Italia; 458 Italia\nMercedes-Benz GLK-Class; GLK-Class\nHonda CR-Z; CR-Z\nHyundai Equus; Equus\nBuick Verano; Verano\nToyota Prius v; Prius v\nFord C-MAX Hybrid; C-MAX Hybrid\nHyundai Santa Fe Sport; Santa Fe Sport\nsmart fortwo electric drive; fortwo electric drive\nAcura RLX Sport Hybrid; RLX Sport Hybrid\nFIAT 500 Abarth; 500 Abarth\nFIAT 500c; 500c\nINFINITI Q70; Q70\nHyundai Elantra GT; Elantra GT\nKia Optima Hybrid; Optima Hybrid\nMAZDA CX-3; CX-3\nMercedes-Benz Metris Cargo; Metris Cargo\nMercedes-Benz Metris Passenger; Metris Passenger\nAudi RS 3; RS 3\nMaserati Levante; Levante\nMAZDA MX-5 Miata RF; MX-5 Miata RF\nMercedes-Benz CLS; CLS\nMercedes-Benz GLC Coupe; GLC Coupe\nMercedes-Benz Mercedes-AMG C-Class; Mercedes-AMG C-Class\nMercedes-Benz Mercedes-AMG GLC; Mercedes-AMG GLC\nMercedes-Benz Mercedes-AMG GLC Coupe; Mercedes-AMG GLC Coupe\nMercedes-Benz Mercedes-Maybach S-Class; Mercedes-Maybach S-Class\nToyota Avalon Hybrid; Avalon Hybrid\nKia Stinger; Stinger\nLexus LC; LC\nMitsubishi Eclipse Cross; Eclipse Cross\nToyota C-HR; C-HR\nAudi Q8; Q8\nBMW X7; X7\nCadillac XT4; XT4\nFord Ranger SuperCrew; Ranger SuperCrew\nGenesis G70; G70\nHyundai Kona Electric; Kona Electric\nJaguar I-PACE; I-PACE\nKia Niro EV; Niro EV\nLincoln Nautilus; Nautilus\nSubaru Ascent; Ascent\nToyota Corolla Hatchback; Corolla Hatchback\nVolkswagen Jetta GLI; Jetta GLI\nVolvo XC40; XC40\nCadillac CT5; CT5\nBuick Roadmaster; Roadmaster\nCadillac Fleetwood; Fleetwood\nChevrolet Beretta; Beretta\nChevrolet Corsica; Corsica\nChevrolet G-Series G30; G-Series G30\nChevrolet Sportvan G30; Sportvan G30\nChrysler New Yorker; New Yorker\nDodge Stealth; Stealth\nEagle Summit; Summit\nMitsubishi Mighty Max Regular Cab; Mighty Max Regular Cab\nNissan 300ZX; 300ZX\nEagle Vision; Vision\nHonda del Sol; del Sol\nAudi Cabriolet; Cabriolet\nChevrolet 2500 HD Extended Cab; 2500 HD Extended Cab\nIsuzu Hombre Regular Cab; Hombre Regular Cab\nPlymouth Breeze; Breeze\nCadillac Catera; Catera\nChevrolet Prizm; Prizm\nOldsmobile Intrigue; Intrigue\nGMC Sonoma Extended Cab; Sonoma Extended Cab\nChrysler 300M; 300M\nVolvo V40; V40\nChevrolet Silverado 1500 HD Crew Cab; Silverado 1500 HD Crew Cab\nGMC Sierra 1500 HD Crew Cab; Sierra 1500 HD Crew Cab\nPontiac Aztek; Aztek\nAcura RSX; RSX\nChevrolet Avalanche 1500; Avalanche 1500\nChevrolet Avalanche 2500; Avalanche 2500\nGMC Envoy XL; Envoy XL\nAudi RS 6; RS 6\nFord E150 Super Duty Cargo; E150 Super Duty Cargo\nFord E250 Super Duty Cargo; E250 Super Duty Cargo\nSaturn Ion; Ion\nChrysler Crossfire; Crossfire\nSuzuki Forenza; Forenza\nBentley Arnage; Arnage\nLand Rover LR3; LR3\nMAZDA B-Series Extended Cab; B-Series Extended Cab\nMercedes-Benz SLR McLaren; SLR McLaren\nSaab 9-7X; 9-7X\nDodge Ram 2500 Mega Cab; Ram 2500 Mega Cab\nDodge Ram 3500 Mega Cab; Ram 3500 Mega Cab\nHUMMER H3; H3\nJeep Commander; Commander\nDodge Nitro; Nitro\nFerrari 599 GTB Fiorano; 599 GTB Fiorano\nAcura ZDX; ZDX\nLotus Evora; Evora\nMercedes-Benz SLS-Class; SLS-Class\nFerrari FF; FF\nFerrari F12berlinetta; F12berlinetta\nFord C-MAX Energi; C-MAX Energi\nBMW i8; i8\nAlfa Romeo 4C Spider; 4C Spider\nFord Transit 150 Van; Transit 150 Van\nFord Transit 150 Wagon; Transit 150 Wagon\nFord Transit 250 Van; Transit 250 Van\nFord Transit 350 HD Van; Transit 350 HD Van\nFord Transit 350 Van; Transit 350 Van\nFord Transit 350 Wagon; Transit 350 Wagon\nKia K900; K900\nKia Soul EV; Soul EV\nLincoln MKC; MKC\nVolkswagen e-Golf; e-Golf\nVolkswagen Golf SportWagen; Golf SportWagen\nCadillac CT6; CT6\nMercedes-Benz Mercedes-AMG SL; Mercedes-AMG SL\nRolls-Royce Dawn; Dawn\nAston Martin DB11; DB11\nBentley Bentayga; Bentayga\nFreightliner Sprinter 3500XD Cargo; Sprinter 3500XD Cargo\nHyundai Ioniq Electric; Ioniq Electric\nMercedes-Benz Mercedes-AMG CLS; Mercedes-AMG CLS\nMercedes-Benz Mercedes-AMG E-Class; Mercedes-AMG E-Class\nMercedes-Benz Mercedes-AMG G-Class; Mercedes-AMG G-Class\nMercedes-Benz Mercedes-AMG GLS; Mercedes-AMG GLS\nFord EcoSport; EcoSport\nHyundai Ioniq Plug-in Hybrid; Ioniq Plug-in Hybrid\nHyundai NEXO; NEXO\nMercedes-Benz Sprinter 4500 Cargo; Sprinter 4500 Cargo\nRam 1500 Classic Crew Cab; 1500 Classic Crew Cab\nRam 1500 Classic Quad Cab; 1500 Classic Quad Cab\nVolkswagen Arteon; Arteon\nAudi A6 allroad; A6 allroad\nBMW X3 M; X3 M\nBuick Encore GX; Encore GX\nCadillac CT4; CT4\nCadillac XT6; XT6\nHyundai Palisade; Palisade\nHyundai Venue; Venue\nJeep Gladiator; Gladiator\nKia Telluride; Telluride\nLincoln Corsair; Corsair\nMAZDA CX-30; CX-30\nMercedes-Benz GLB; GLB\nPorsche 718 Spyder; 718 Spyder\nTesla Model Y; Model Y\nToyota Corolla Hybrid; Corolla Hybrid\nToyota GR Supra; GR Supra\nVolkswagen Atlas Cross Sport; Atlas Cross Sport\nGenesis GV80; GV80\nAcura Legend; Legend\nChevrolet G-Series G10; G-Series G10\nChevrolet G-Series G20; G-Series G20\nChevrolet Sportvan G20; Sportvan G20\nChrysler LeBaron; LeBaron\nDodge Spirit; Spirit\nHyundai Scoupe; Scoupe\nIsuzu Regular Cab; Regular Cab\nMAZDA MX-3; MX-3\nMitsubishi Expo; Expo\nOldsmobile Cutlass Ciera; Cutlass Ciera\nPlymouth Acclaim; Acclaim\nSuzuki Samurai; Samurai\nToyota Regular Cab; Regular Cab\nToyota Xtra Cab; Xtra Cab\nChevrolet Caprice Classic; Caprice Classic\nFord Aspire; Aspire\nNissan 200SX; 200SX\nToyota T100 Xtracab; T100 Xtracab\nAcura SLX; SLX\nIsuzu Oasis; Oasis\nIsuzu Hombre Spacecab; Hombre Spacecab\nChevrolet Metro; Metro\nNissan Frontier Regular Cab; Frontier Regular Cab\nDaewoo Lanos; Lanos\nDaewoo Leganza; Leganza\nDaewoo Nubira; Nubira\nFord Econoline E150 Passenger; Econoline E150 Passenger\nFord Econoline E350 Super Duty Cargo; Econoline E350 Super Duty Cargo\nFord Econoline E350 Super Duty Passenger; Econoline E350 Super Duty Passenger\nLand Rover Discovery Series II; Discovery Series II\nBMW Z8; Z8\nFord Explorer Sport; Explorer Sport\nChevrolet S10 Crew Cab; S10 Crew Cab\nGMC Sonoma Crew Cab; Sonoma Crew Cab\nHyundai XG350; XG350\nLand Rover Freelander; Freelander\nChevrolet SSR; SSR\nSubaru Baja; Baja\nBuick Rainier; Rainier\nFord Freestar Cargo; Freestar Cargo\nFord Freestar Passenger; Freestar Passenger\nMercury Monterey; Monterey\nChevrolet Uplander Cargo; Uplander Cargo\nChevrolet Uplander Passenger; Uplander Passenger\nDodge Magnum; Magnum\nSuzuki Reno; Reno\nFerrari F430; F430\nLamborghini Murcielago; Murcielago\nLotus Exige; Exige; Lotus Exige S; Exige S\nMitsubishi Raider Double Cab; Raider Double Cab\nMitsubishi Raider Extended Cab; Raider Extended Cab\nPontiac Solstice; Solstice\nPontiac Torrent; Torrent\nVolkswagen Rabbit; Rabbit\nKia Rondo; Rondo\nSaturn Outlook; Outlook\nLexus IS F; IS F\nSuzuki Equator Crew Cab; Equator Crew Cab\nSuzuki Equator Extended Cab; Equator Extended Cab\nSuzuki Kizashi; Kizashi\nMAZDA MAZDA2; MAZDA2\nChevrolet Captiva Sport; Captiva Sport\nHonda Crosstour; Crosstour\nMINI Coupe; Coupe\nMINI Roadster; Roadster\nMitsubishi i-MiEV; i-MiEV\nScion iQ; iQ\nToyota Prius Plug-in Hybrid; Prius Plug-in Hybrid\nDodge Dart; Dart\nMINI Paceman; Paceman\nScion FR-S; FR-S\nAston Martin Rapide S; Rapide S; Aston Martin Rapide; Rapide\nAston Martin Vanquish; Vanquish; Aston Martin Vanquish S; Vanquish S\nChevrolet SS; SS\nINFINITI QX70; QX70\nMercedes-Benz B-Class; B-Class\nAlfa Romeo 4C; 4C\nChevrolet City Express; City Express\nKia Forte5; Forte5\nBuick Cascada; Cascada\nCadillac ATS-V; ATS-V\nCadillac CTS-V; CTS-V\nChevrolet Suburban 3500HD; Suburban 3500HD\nFerrari 488 GTB; 488 GTB\nFerrari 488 Spider; 488 Spider\nHyundai Sonata Plug-in Hybrid; Sonata Plug-in Hybrid\nMcLaren 570S; 570S\nMercedes-Benz SL; SL\nNissan Versa Note; Versa Note\nAcura MDX Sport Hybrid; MDX Sport Hybrid\nFIAT 124 Spider; 124 Spider\nJaguar XE; XE\nKia Optima Plug-in Hybrid; Optima Plug-in Hybrid\nMercedes-Benz Mercedes-AMG S-Class; Mercedes-AMG S-Class\nMercedes-Benz Metris WORKER Cargo; Metris WORKER Cargo\nMercedes-Benz Metris WORKER Passenger; Metris WORKER Passenger\nMercedes-Benz SLC; SLC\nHonda Clarity Plug-in Hybrid; Clarity Plug-in Hybrid\nAudi e-tron; e-tron; Audi e-tron S; e-tron S\nFord F450 Super Duty Regular Cab; F450 Super Duty Regular Cab\nMercedes-Benz A-Class; A-Class\nMercedes-Benz Sprinter 1500 Cargo; Sprinter 1500 Cargo\nMercedes-Benz Sprinter 1500 Passenger; Sprinter 1500 Passenger\nMercedes-Benz Sprinter 3500 Crew; Sprinter 3500 Crew\nMercedes-Benz Sprinter 3500 XD Crew; Sprinter 3500 XD Crew\nMercedes-Benz Sprinter 4500 Crew; Sprinter 4500 Crew\nRam 1500 Classic Regular Cab; 1500 Classic Regular Cab\nFord Transit 250 Cargo Van; Transit 250 Cargo Van\nFord Transit 350 Passenger Van; Transit 350 Passenger Van\nFord Transit Connect Cargo Van; Transit Connect Cargo Van\nFord Transit Connect Passenger Wagon; Transit Connect Passenger Wagon\nHonda CR-V Hybrid; CR-V Hybrid\nPorsche Cayenne Coupe; Cayenne Coupe\nPorsche Taycan; Taycan\nAudi Q5 Sportback; Q5 Sportback\nAudi RS Q8; RS Q8\nAudi SQ5 Sportback; SQ5 Sportback\nAudi SQ7; SQ7\nAudi SQ8; SQ8\nBMW M8; M8\nFord Bronco Sport; Bronco Sport\nFord Mustang MACH-E; Mustang MACH-E\nJeep Grand Cherokee L; Grand Cherokee L\nKia K5; K5\nKia Seltos; Seltos\nKia Sorento Hybrid; Sorento Hybrid\nToyota RAV4 Prime; RAV4 Prime\nVolvo XC40 Recharge; XC40 Recharge\nKia Carnival; Carnival\nAcura Vigor; Vigor\nAlfa Romeo Spider; Spider\nAudi Quattro; Quattro\nChevrolet S10 Blazer; S10 Blazer\nDodge Colt; Colt\nDodge Ram Van B150; Ram Van B150\nDodge Ram Van B250; Ram Van B250\nDodge Ram Van B350; Ram Van B350\nDodge Ram Wagon B150; Ram Wagon B150\nDodge Ram Wagon B250; Ram Wagon B250\nDodge Ram Wagon B350; Ram Wagon B350\nDodge Shadow; Shadow\nFord Tempo; Tempo\nGMC Rally Wagon 2500; Rally Wagon 2500\nGMC Rally Wagon 3500; Rally Wagon 3500\nGMC Vandura 1500; Vandura 1500\nGMC Vandura 2500; Vandura 2500\nGMC Vandura 3500; Vandura 3500\nHyundai Excel; Excel\nIsuzu Spacecab; Spacecab\nMAZDA Navajo; Navajo\nMercury Capri; Capri\nMercury Topaz; Topaz\nMitsubishi Mighty Max Macro Cab; Mighty Max Macro Cab\nMitsubishi Precis; Precis\nPlymouth Colt; Colt\nPlymouth Colt Vista; Colt Vista\nPlymouth Laser; Laser\nPlymouth Sundance; Sundance\nPontiac Sunbird; Sunbird\nSubaru Justy; Justy\nSubaru Loyale; Loyale\nVolkswagen Corrado; Corrado\nMAZDA RX-7; RX-7\nVolkswagen Golf III; Golf III\nVolkswagen Jetta III; Jetta III\nChevrolet Lumina Cargo; Lumina Cargo\nChevrolet Lumina Passenger; Lumina Passenger\nChevrolet G-Series 1500; G-Series 1500\nChevrolet G-Series 2500; G-Series 2500\nSuzuki X-90; X-90\nOldsmobile Cutlass; Cutlass\nOldsmobile LSS; LSS\nPlymouth Prowler; Prowler\nVolvo S70; S70\nIsuzu VehiCROSS; VehiCROSS\nFord ZX2; ZX2\nIsuzu Rodeo Sport; Rodeo Sport\nIsuzu Axiom; Axiom\nPontiac GTO; GTO\nScion xA; xA\nSuzuki Verona; Verona\nVolkswagen Phaeton; Phaeton\nBuick Terraza; Terraza\nFord Five Hundred; Five Hundred\nFord Freestyle; Freestyle\nMercury Montego; Montego\nSaturn Relay; Relay\nBMW Z4 M; Z4 M\nDodge Ram 1500 Mega Cab; Ram 1500 Mega Cab\nLincoln Mark LT; Mark LT\nBentley Azure; Azure\nChrysler Aspen; Aspen\nPontiac G5; G5\nSaturn Aura; Aura\nSaturn SKY; SKY\nDodge Dakota Crew Cab; Dakota Crew Cab\nDodge Dakota Extended Cab; Dakota Extended Cab\nLexus HS; HS\nMcLaren MP4-12C; MP4-12C\nVolkswagen Jetta SportWagen; Jetta SportWagen\nFerrari 458 Spider; 458 Spider\nFord Focus ST; Focus ST\nRam C/V Tradesman; C/V Tradesman\nSubaru XV Crosstrek; XV Crosstrek\nChevrolet Impala Limited; Impala Limited\nChevrolet Spark EV; Spark EV\nNissan NV200 Taxi; NV200 Taxi\nAudi A3 Sportback e-tron; A3 Sportback e-tron\nFerrari GTC4Lusso; GTC4Lusso\nFIAT 500c Abarth; 500c Abarth\nINFINITI QX30; QX30\nMcLaren 570GT; 570GT\nMercedes-Benz Mercedes-AMG SLC; Mercedes-AMG SLC\nNissan TITAN Single Cab; TITAN Single Cab\nNissan TITAN XD King Cab; TITAN XD King Cab\nNissan TITAN XD Single Cab; TITAN XD Single Cab\nVolkswagen Golf Alltrack; Golf Alltrack\nBuick Regal Sportback; Regal Sportback\nBuick Regal TourX; Regal TourX\nFerrari 812 Superfast; 812 Superfast\nFreightliner Sprinter 1500 Cargo; Sprinter 1500 Cargo\nFreightliner Sprinter 1500 Passenger; Sprinter 1500 Passenger\nFreightliner Sprinter 3500 Crew; Sprinter 3500 Crew\nFreightliner Sprinter 3500 XD Crew; Sprinter 3500 XD Crew\nFreightliner Sprinter 4500 Cargo; Sprinter 4500 Cargo\nFreightliner Sprinter 4500 Crew; Sprinter 4500 Crew\nHonda Clarity Fuel Cell; Clarity Fuel Cell\nLamborghini Urus; Urus\nRolls-Royce Cullinan; Cullinan\nAston Martin DBX; DBX\nAudi e-tron Sportback; e-tron Sportback\nBMW X4 M; X4 M\nFord Escape Plug-in Hybrid; Escape Plug-in Hybrid\nFord Transit 150 Cargo Van; Transit 150 Cargo Van\nFord Transit 350 Cargo Van; Transit 350 Cargo Van\nFord Transit 350 HD Cargo Van; Transit 350 HD Cargo Van\nHyundai Santa Fe Hybrid; Santa Fe Hybrid\nJeep Wrangler Unlimited 4xe; Wrangler Unlimited 4xe\nMercedes-Benz Mercedes-AMG GLB; Mercedes-AMG GLB\nMercedes-Benz Mercedes-Maybach GLS; Mercedes-Maybach GLS\nPorsche Taycan Cross Turismo; Taycan Cross Turismo\nRivian R1S; R1S\nRivian R1T; R1T\nVolkswagen ID.4; ID.4\nAudi e-tron GT; e-tron GT\nAudi RS e-tron GT; RS e-tron GT\nBMW i4; i4\nBMW iX; iX\nFord E-Transit 350 Cargo Van; E-Transit 350 Cargo Van\nFord F150 Lightning; F150 Lightning\nFord Maverick; Maverick\nGenesis Electrified G80; Electrified G80\nGenesis GV60; GV60\nGenesis GV70; GV70\nHyundai IONIQ 5; IONIQ 5\nHyundai Santa Cruz; Santa Cruz\nHyundai Tucson Hybrid; Tucson Hybrid\nHyundai Tucson Plug-in Hybrid; Tucson Plug-in Hybrid\nINFINITI QX55; QX55\nJeep Grand Cherokee 4xe; Grand Cherokee 4xe\nJeep Grand Wagoneer; Grand Wagoneer\nJeep Wagoneer; Wagoneer\nKia EV6; EV6\nKia Sorento Plug-in Hybrid; Sorento Plug-in Hybrid\nMercedes-Benz Mercedes-EQ EQB; Mercedes-EQ EQB\nMercedes-Benz Mercedes-EQ EQS; Mercedes-EQ EQS\nTesla Cybertruck; Cybertruck\nToyota Corolla Cross; Corolla Cross\nToyota GR86; GR86\nVolkswagen Taos; Taos\nVolvo C40 Recharge; C40 Recharge\nCadillac Allante; Allante\nChevrolet APV Cargo; APV Cargo\nChevrolet Lumina APV; Lumina APV\nChevrolet Sportvan G10; Sportvan G10\nChrysler Fifth Ave; Fifth Ave\nChrysler Imperial; Imperial\nDodge D150 Regular Cab; D150 Regular Cab\nDodge D250 Regular Cab; D250 Regular Cab\nDodge D350 Regular Cab; D350 Regular Cab\nDodge Daytona; Daytona\nDodge Dynasty; Dynasty\nDodge Ram 50 Regular Cab; Ram 50 Regular Cab\nDodge Ramcharger; Ramcharger\nFord Festiva; Festiva\nGeo Storm; Storm\nGMC Rally Wagon 1500; Rally Wagon 1500\nIsuzu Stylus; Stylus\nMercedes-Benz 190 E; 190 E\nMercedes-Benz 300 CE; 300 CE\nMercedes-Benz 300 D; 300 D\nMercedes-Benz 300 E; 300 E\nMercedes-Benz 300 SD; 300 SD\nMercedes-Benz 300 SE; 300 SE\nMercedes-Benz 300 SL; 300 SL\nMercedes-Benz 300 TE; 300 TE\nMercedes-Benz 400 E; 400 E\nMercedes-Benz 500 E; 500 E\nMercedes-Benz 500 SEL; 500 SEL\nMercedes-Benz 500 SL; 500 SL\nMercedes-Benz 600 SEL; 600 SEL\nNissan NX; NX\nPontiac LeMans; LeMans\nVolkswagen Cabriolet; Cabriolet\nVolkswagen Fox; Fox\nOldsmobile Cutlass Cruiser; Cutlass Cruiser\nGMC Rally Wagon G3500; Rally Wagon G3500\nGMC Vandura G3500; Vandura G3500\nFord F250 Crew Cab; F250 Crew Cab\nChevrolet G-Series 3500; G-Series 3500\nOldsmobile Regency; Regency\nChevrolet 2500 Crew Cab; 2500 Crew Cab\nChevrolet 2500 HD Regular Cab; 2500 HD Regular Cab\nVolkswagen Jetta (New); Jetta (New)\nGMC Sierra (Classic) 2500 HD Extended Cab; Sierra (Classic) 2500 HD Extended Cab\nGMC Sierra (Classic) 2500 HD Regular Cab; Sierra (Classic) 2500 HD Regular Cab\nGMC Sierra (Classic) 3500 Crew Cab; Sierra (Classic) 3500 Crew Cab\nGMC Sierra (Classic) 3500 Extended Cab; Sierra (Classic) 3500 Extended Cab\nGMC Sierra (Classic) 3500 Regular Cab; Sierra (Classic) 3500 Regular Cab\nChrysler Prowler; Prowler\nMAZDA Protege5; Protege5\nMercury Marauder; Marauder\nChevrolet Classic; Classic\nGMC Envoy XUV; Envoy XUV\nPorsche Carrera GT; Carrera GT\nVolkswagen R32; R32\nFord GT; GT\nMaserati Coupe; Coupe\nMaserati GranSport; GranSport\nPanoz Esperante; Esperante\nPontiac Montana SV6; Montana SV6\nSaab 9-2X; 9-2X\nSubaru B9 Tribeca; B9 Tribeca\nAudi RS 4; RS 4\nBMW Alpina B7; Alpina B7\nHyundai Entourage; Entourage\nIsuzu i-290 Extended Cab; i-290 Extended Cab\nIsuzu i-370 Crew Cab; i-370 Crew Cab\nIsuzu i-370 Extended Cab; i-370 Extended Cab\nFerrari 430 Scuderia; 430 Scuderia\nFord Taurus X; Taurus X\nPontiac G8; G8\nVolkswagen GLI; GLI\nVolkswagen Touareg 2; Touareg 2\nBentley Brooklands; Brooklands\nDodge Ram 1500 Crew Cab; Ram 1500 Crew Cab\nHUMMER H3T; H3T\nPontiac G3; G3\nHonda Accord Crosstour; Accord Crosstour\nSRT Viper; Viper\nCadillac ELR; ELR\nFerrari 458 Speciale; 458 Speciale\nMercedes-Benz CLA-Class; CLA-Class\nNissan Rogue Select; Rogue Select\nHyundai Tucson Fuel Cell; Tucson Fuel Cell\nKia Forte Koup; Forte Koup\nMcLaren 650S; 650S\nFreightliner Sprinter WORKER Cargo; Sprinter WORKER Cargo\nLotus Evora 400; Evora 400\nMercedes-Benz Sprinter WORKER Cargo; Sprinter WORKER Cargo\nsmart fortwo electric drive cabrio; fortwo electric drive cabrio\nToyota Corolla iM; Corolla iM\nToyota Yaris iA; Yaris iA\nVolkswagen Tiguan Limited; Tiguan Limited\nMcLaren 720S; 720S\nAston Martin DBS Superleggera; DBS Superleggera\nCadillac CT6-V; CT6-V\nGMC Sierra 1500 Limited Double Cab; Sierra 1500 Limited Double Cab\nMercedes-Benz Mercedes-AMG A-Class; Mercedes-AMG A-Class\nBentley Continental GT; Continental GT\nFerrari 812 GTS; 812 GTS\nFerrari F8; F8\nFerrari Portofino; Portofino\nFerrari Roma; Roma\nFerrari SF90; SF90\nFord Transit 150 Crew Van; Transit 150 Crew Van\nFord Transit 150 Passenger Van; Transit 150 Passenger Van\nFord Transit 250 Crew Van; Transit 250 Crew Van\nFord Transit 350 Crew Van; Transit 350 Crew Van\nFord Transit 350 HD Crew Van; Transit 350 HD Crew Van\nAudi e-tron S Sportback; e-tron S Sportback\nAudi Q4 e-tron; Q4 e-tron\nAudi Q4 Sportback e-tron; Q4 Sportback e-tron\nChevrolet Bolt EUV; Bolt EUV\nGMC Hummer EV Pickup; Hummer EV Pickup\nHyundai Kona N; Kona N\nHyundai Santa Fe Plug-in Hybrid; Santa Fe Plug-in Hybrid\nLucid Air; Air\nMercedes-Benz Mercedes-AMG EQS; Mercedes-AMG EQS\nToyota Tundra Hybrid CrewMax; Tundra Hybrid CrewMax\nAlfa Romeo Tonale; Tonale\nBMW i7; i7\nCadillac LYRIQ; LYRIQ\nDodge Hornet; Hornet\nHyundai Elantra Hybrid; Elantra Hybrid\nJeep Grand Wagoneer L; Grand Wagoneer L\nJeep Wagoneer L; Wagoneer L\nKia Sportage Hybrid; Sportage Hybrid\nKia Sportage Plug-in Hybrid; Sportage Plug-in Hybrid\nLand Rover Defender 130; Defender 130\nLexus RZ; RZ\nLexus TX; TX\nMaserati Grecale; Grecale\nMAZDA CX-50; CX-50\nMAZDA CX-90; CX-90\nMercedes-Benz Mercedes-EQ EQE; Mercedes-EQ EQE\nMercedes-Benz Mercedes-EQ EQE SUV; Mercedes-EQ EQE SUV\nMercedes-Benz Mercedes-EQ EQS SUV; Mercedes-EQ EQS SUV\nToyota Corolla Cross Hybrid; Corolla Cross Hybrid\nToyota Crown; Crown\nVinFast VF 8; VF 8\nCadillac Brougham; Brougham\nChevrolet Caprice; Caprice\nDaihatsu Charade; Charade\nDaihatsu Rocky; Rocky\nDodge Monaco; Monaco\nEagle Premier; Premier\nIsuzu Impulse; Impulse\nJeep Comanche Regular Cab; Comanche Regular Cab\nLincoln Mark VII; Mark VII\nMercedes-Benz 400 SE; 400 SE\nNissan Stanza; Stanza\nOldsmobile Custom Cruiser; Custom Cruiser\nOldsmobile Toronado; Toronado\nToyota Cressida; Cressida\nCadillac Sixty Special; Sixty Special\nMercedes-Benz 400 SEL; 400 SEL\nMercedes-Benz 500 SEC; 500 SEC\nMercedes-Benz 600 SEC; 600 SEC\nMercedes-Benz 600 SL; 600 SL\nChevrolet 3500 HD Extended Cab; 3500 HD Extended Cab\nChevrolet 3500 HD Regular Cab; 3500 HD Regular Cab\nGMC Rally Wagon G2500; Rally Wagon G2500\nGMC Vandura G1500; Vandura G1500\nGMC Vandura G2500; Vandura G2500\nOldsmobile Ciera; Ciera\nGMC 2500 Crew Cab; 2500 Crew Cab\nGMC 2500 HD Extended Cab; 2500 HD Extended Cab\nGMC 2500 HD Regular Cab; 2500 HD Regular Cab\nGMC 3500 Extended Cab; 3500 Extended Cab\nVolkswagen Cabrio (New); Cabrio (New)\nVolkswagen Golf (New); Golf (New)\nVolkswagen GTI (New); GTI (New)\nChevrolet Tahoe (New); Tahoe (New)\nChrysler Grand Voyager; Grand Voyager\nGMC Sierra (Classic) 2500 Crew Cab; Sierra (Classic) 2500 Crew Cab\nGMC Yukon Denali; Yukon Denali\nHyundai XG300; XG300\nVolkswagen Passat (New); Passat (New)\nLincoln Blackwood; Blackwood\nChevrolet Silverado 2500 Crew Cab; Silverado 2500 Crew Cab\nFord F150 (Heritage) Regular Cab; F150 (Heritage) Regular Cab\nFord F150 (Heritage) Super Cab; F150 (Heritage) Super Cab\nGMC Sierra 2500 Crew Cab; Sierra 2500 Crew Cab\nNissan Pathfinder Armada; Pathfinder Armada\nVolvo S40 (New); S40 (New)\nIsuzu i-280 Extended Cab; i-280 Extended Cab\nIsuzu i-350 Crew Cab; i-350 Crew Cab\nLincoln Zephyr; Zephyr\nChevrolet Silverado (Classic) 1500 Crew Cab; Silverado (Classic) 1500 Crew Cab\nChevrolet Silverado (Classic) 1500 Extended Cab; Silverado (Classic) 1500 Extended Cab\nChevrolet Silverado (Classic) 1500 HD Crew Cab; Silverado (Classic) 1500 HD Crew Cab\nChevrolet Silverado (Classic) 1500 Regular Cab; Silverado (Classic) 1500 Regular Cab\nChevrolet Silverado (Classic) 2500 HD Crew Cab; Silverado (Classic) 2500 HD Crew Cab\nChevrolet Silverado (Classic) 2500 HD Extended Cab; Silverado (Classic) 2500 HD Extended Cab\nChevrolet Silverado (Classic) 2500 HD Regular Cab; Silverado (Classic) 2500 HD Regular Cab\nChevrolet Silverado (Classic) 3500 Crew Cab; Silverado (Classic) 3500 Crew Cab\nChevrolet Silverado (Classic) 3500 Extended Cab; Silverado (Classic) 3500 Extended Cab\nChevrolet Silverado (Classic) 3500 Regular Cab; Silverado (Classic) 3500 Regular Cab\nGMC Sierra (Classic) 1500 Crew Cab; Sierra (Classic) 1500 Crew Cab\nGMC Sierra (Classic) 1500 Extended Cab; Sierra (Classic) 1500 Extended Cab\nGMC Sierra (Classic) 1500 HD Crew Cab; Sierra (Classic) 1500 HD Crew Cab\nGMC Sierra (Classic) 1500 Regular Cab; Sierra (Classic) 1500 Regular Cab\nGMC Sierra (Classic) 2500 HD Crew Cab; Sierra (Classic) 2500 HD Crew Cab\nChevrolet Malibu (Classic); Malibu (Classic)\nLamborghini Murcielago LP640; Murcielago LP640\nSaturn Astra; Astra\nKia Borrego; Borrego\nBentley Azure T; Azure T\nDodge Ram 2500 Crew Cab; Ram 2500 Crew Cab\nDodge Ram 3500 Crew Cab; Ram 3500 Crew Cab\nFerrari 599 GTO; 599 GTO\nRam Dakota Crew Cab; Dakota Crew Cab\nRam Dakota Extended Cab; Dakota Extended Cab\nSaab 9-4X; 9-4X\nAston Martin Virage; Virage\nFisker Karma; Karma\nLexus LFA; LFA\nRam C/V; C/V\nINFINITI JX; JX\nRam ProMaster 1500 Cargo; ProMaster 1500 Cargo\nRam ProMaster 2500 Cargo; ProMaster 2500 Cargo\nRam ProMaster 3500 Cargo; ProMaster 3500 Cargo\nINFINITI Q40; Q40\nMercedes-Benz GLA-Class; GLA-Class\nMitsubishi Lancer Evolution; Lancer Evolution\nAston Martin DB9 GT; DB9 GT\nChevrolet Cruze Limited; Cruze Limited\nChevrolet Malibu Limited; Malibu Limited\nMcLaren 675LT; 675LT\nMercedes-Benz GLE Coupe; GLE Coupe\nMercedes-Benz Mercedes-AMG SLK; Mercedes-AMG SLK\nMercedes-Benz Mercedes-Maybach S 600; Mercedes-Maybach S 600\nMercedes-Benz SLK; SLK\nScion iA; iA\nScion iM; iM\nAudi A5 Sport; A5 Sport\nFreightliner Sprinter WORKER Passenger; Sprinter WORKER Passenger\nGMC Acadia Limited; Acadia Limited\nMercedes-Benz Sprinter WORKER Passenger; Sprinter WORKER Passenger\nsmart fortwo cabrio; fortwo cabrio\nChevrolet Silverado 1500 LD Double Cab; Silverado 1500 LD Double Cab\nHonda Clarity Electric; Clarity Electric\nHyundai Santa Fe XL; Santa Fe XL\nMcLaren 600LT; 600LT\nsmart fortwo EQ cabrio; fortwo EQ cabrio\nsmart fortwo EQ coupe; fortwo EQ coupe\nFord Fusion Plug-in Hybrid; Fusion Plug-in Hybrid\nToyota Yaris Hatchback; Yaris Hatchback\nFerrari 488 Pista; 488 Pista\nLotus Evora GT; Evora GT\nChevrolet Silverado 1500 Limited Crew Cab; Silverado 1500 Limited Crew Cab\nChevrolet Silverado 1500 Limited Double Cab; Silverado 1500 Limited Double Cab\nChevrolet Silverado 1500 Limited Regular Cab; Silverado 1500 Limited Regular Cab\nFerrari 296 GTB; 296 GTB\nFerrari 812 Competizione; 812 Competizione\nFerrari 812 Competizione A; 812 Competizione A\nGMC Sierra 1500 Limited Crew Cab; Sierra 1500 Limited Crew Cab\nGMC Sierra 1500 Limited Regular Cab; Sierra 1500 Limited Regular Cab\nHyundai Elantra N; Elantra N\nMaserati MC20; MC20\nMAZDA MX-30; MX-30\nNissan 400Z; 400Z\nNissan Ariya; Ariya\nSubaru Solterra; Solterra\nToyota bZ4X; bZ4X\nVinFast VF 9; VF 9\nAudi Q8 e-tron; Q8 e-tron\nAudi Q8 Sportback e-tron; Q8 Sportback e-tron\nAudi SQ8 e-tron; SQ8 e-tron\nAudi SQ8 Sportback e-tron; SQ8 Sportback e-tron\nBMW i5; i5\nBMW XM; XM\nBuick Envista; Envista\nCadillac Celestiq; Celestiq\nChevrolet Blazer EV; Blazer EV\nChevrolet Equinox EV; Equinox EV\nChevrolet Traverse Limited; Traverse Limited\nFisker Ocean; Ocean\nGenesis Electrified GV70; Electrified GV70\nGMC HUMMER EV SUV; HUMMER EV SUV\nGMC Sierra EV; Sierra EV\nHonda Prologue; Prologue\nHyundai IONIQ 6; IONIQ 6\nHyundai IONIQ 7; IONIQ 7\nJeep Recon; Recon\nJeep Wrangler 2 Door; Wrangler 2 Door\nJeep Wrangler 4 Door; Wrangler 4 Door\nJeep Wrangler 4xe; Wrangler 4xe\nKia EV9; EV9\nMAZDA CX-70; CX-70\nMAZDA CX-90 PHEV; CX-90 PHEV\nMercedes-Benz CLE; CLE\nMercedes-Benz eSprinter; eSprinter\nMercedes-Benz Mercedes-AMG EQE; Mercedes-AMG EQE\nMercedes-Benz Mercedes-AMG EQE SUV; Mercedes-AMG EQE SUV\nMercedes-Benz Mercedes-Maybach EQS SUV; Mercedes-Maybach EQS SUV\nPorsche Taycan Sport Turismo; Taycan Sport Turismo\nToyota GR Corolla; GR Corolla\nToyota Grand Highlander; Grand Highlander\nToyota Grand Highlander Hybrid; Grand Highlander Hybrid"},{"id":"things_that_melt","cat":"Everyday Life","q":"Name something that melts","level":1,"a":"Ice\nIce cream\nCheesecake\nSnow\nButter\nMargarine\nChocolate\nCheese\nCandle; Candles\nWax\nSnowman\nSnowflake\nPopsicle\nIcicle\nGlacier\nIceberg\nIce cube\nCrayons\nPlastic\nMetal\nGold\nSilver\nIron\nSteel\nLava\nRock\nGlass\nSugar\nCandy\nCaramel\nMarshmallow\nGummy bears\nJell-O\nLip balm; Chapstick\nLipstick\nCoconut oil\nLard\nShortening\nFrosting; Icing\nWhipped cream\nHot fudge\nMilkshake\nSlushie\nFrozen yogurt\nSorbet\nGelato\nFrozen pizza\nFrozen dinner\nSnow cone\nHail\nSleet\nGallium\nMercury\nZinc\nNickel\nBronze\nBrass\nPlatinum\nTitanium\nTungsten\nUranium\nBeeswax\nFrost\nPermafrost\nHershey's Kiss\nM&M's\nReese's\nKit Kat\nPolar ice caps; Ice Caps\nIce sculpture\nIce rink; Ice Skating Rink\nSlime\nDry Ice\nBread\nCrisco\nGhee\nIgloo\nFrozen pond\nCream Cheese\nFrozen lake\nChocolate chips\nCheese on a burger\nGrilled cheese\nIce Pack\nMozzarella\nCheddar\nFondue\nBrie\nVelveeta\nAmerican cheese\nQueso\nCotton candy\nHard candy\nLollipop\nRock candy\nToffee\nFudge\nPeanut butter\nNutella\nMayonnaise\nHoney\nSyrup\nJam\nSolder\nHot glue\nGlue stick\nLego\nResin\nAsphalt\nGlue\nTar\nRubber\nTires\nS'mores\nTruffles\nMints\nFace\nJolly Rancher\nVinyl\nRecords\nStyrofoam\nNylon\nPolyester\nWicked Witch\nFrosty the Snowman\nOlaf\nSunscreen\nDeodorant\nMakeup\nMascara\nNail polish\nSnow globe\nSand\nSalt\nCandle wax\nCopper\nLead\nTin\nAluminum\nBacon grease\nFat\nWax crayons\nSoap\nLotion\nCough Drop\nTablet\nFudgesicle\nCreamsicle\nGum\nJello\nGelatin\nPudding\nHearts\nPhone in the sun"},{"id":"with_wheels","cat":"Everyday Life","q":"Name something with wheels","level":1,"a":"Car; Cars\nBike; Bicycle\nSkateboard\nBus\nSchool Bus\nTruck\nTrain\nMotorcycle\nScooter\nRoller skates; Rollerskates; Skates\nWagon\nStroller\nWheelchair\nShopping cart; Cart\nSuitcase; Luggage\nTricycle\nAirplane; Plane\nWheelbarrow\nOffice chair; Chair\nTractor\nGolf cart\nGo-kart; Go kart\nUnicycle\nRollerblades; Inline skates\nHoverboard\nSegway\nMonster truck\nFire truck\nAmbulance\nPolice car\nTaxi\nVan\nLimo; Limousine\nRV; Camper\nTank\nBulldozer\nForklift\nDump truck\nGarbage truck\nCement mixer\nTow truck\nSemi; Semi truck; 18-wheeler\nTrolley\nMobile Home\nTram\nSubway\nMoped\nATV; Four wheeler; Quad\nDirt bike\nRace car\nToy car\nHot Wheels\nToy Train\nRemote control car; RC car\nLawn mower\nVacuum\nDolly; Hand truck\nHospital bed; Bed\nWalker\nCannon\nChariot\nCarriage\nStagecoach\nRickshaw\nPram\nBaby walker\nMars rover; Rover\nParade Float\nRobot\nRoomba\nServing Cart\nCooler\nTrash can\nGrill\nPiano\nTable\nHamster wheel\nFerris wheel\nPottery wheel\nSteering wheel\nRolling pin\nPizza cutter\nGarage Door\nDrawer\nSliding Door\nDesk chair\nTrailer\nWheel of Fortune\nDumpster\nScaffolding\nSpinning wheel\nWater wheel\nWindmill\nComputer mouse; Mouse; Scroll wheel\nHelicopter\nMatchbox car\nLego car\nPull toy\nTea cart\nKitchen cart; Kitchen island\nMicrowave cart\nTV stand\nBBQ grill; BBQ\nWheeled cooler\nLaundry cart\nLibrary cart\nFormula 1 car; F1 car\nDrag racer\nLawn tractor; Riding mower\nSnowblower\nTool chest\nRolling toolbox; Toolbox\nSewing machine\nWater mill; Mill\nHamster Cage\nClock\nSteam Engine\nWatch\nGears\nPulley\nColor wheel\nPrize wheel\nPaint roller\nLint roller\nPrinter stand\nGaming chair\nHospital cart; Crash cart\nTrolley bag\nHigh chair\nHeelys; Wheel shoes\nCuriosity rover; Curiosity\nMoon buggy\nDune buggy\nGolf caddy; Caddy\nKick scooter\nFixie\nVelocipede\nMinivan\nJeep\nCrane\nIce cream truck\nFood truck\nPedicab\nTuk-tuk; Tuk tuk; Auto rickshaw\nStreetcar\nRoller coaster\nLongboard\nPenny board\nRobot vacuum; Roomba\nGurney; Stretcher\nGrocery Cart\nMail cart\nRolling backpack\nRecycling bin\nTV cart\nBed frame\nCrib\nTrain set\nToy truck\nWheely bin; Wheelie bin\nGarbage can\nSkates\nCaster chair\nRolling chair\nComputer chair\nMechanic's creeper; Creeper\nPallet jack\nShopping trolley\nHand cart\nPush cart\nPushchair\nBaby carriage\nBuggy\nHorse and buggy\nCovered wagon\nOxcart\nSoap box car; Soapbox car; Soapbox Derby Car\nPinewood derby car\nF1 car\nNASCAR\nIndy car\nDragster\nHot Rod\nSports car\nConvertible\nSedan\nSUV\nPickup truck\nHatchback\nCoupe\nStation wagon\nHearse\nArmored car\nHumvee\nMotorhome\nCamper van\nPop-up camper\nHorse trailer\nBoat trailer\nU-Haul\nMoving truck\nBox truck\nDelivery truck\nMail truck\nSemi truck; Semi; 18-wheeler; Big rig\nLog truck\nCar carrier\nStreet sweeper\nSnowplow\nHay Wagon\nCombine harvester; Combine\nHovercraft\nFlatbed\nBackhoe\nSteamroller; Road roller\nExcavator\nSkid steer\nLoader\nGrader\nPaver\nCherry picker\nScissor lift\nBaggage cart\nAirport tug\nCable car\nMonorail\nLight rail\nMetro\nLocomotive\nFreight train\nCaboose\nBoxcar\nHandcar\nMine cart\nZipline trolley\nBumper car\nKiddie ride\nCarousel\nTea cups\nLunar rover\nRover\nRiding mower\nLeaf blower\nPressure washer\nGenerator\nAir compressor\nShop vac\nVacuum cleaner\nCarpet cleaner\nFloor buffer\nMop bucket\nJanitor cart\nIV pole\nRollator\nLorry\nCoach\nMobility scooter\nKnee scooter\nElectric scooter\nE-bike\nBMX bike\nMountain bike\nRoad bike\nTandem bike\nRecumbent bike\nBalance bike\nPenny-farthing\nCargo bike\nTrike\nQuad bike\nSide-by-side\nZamboni\nUTV\nSnowmobile\nSkateboard ramp\nPiano dolly\nFurniture dolly\nGrill cart\nPopcorn machine\nHot dog cart\nCoffee cart\nDessert cart\nBar cart\nRolling cart\nCooler with wheels\nRolling suitcase\nCarry-on\nDuffel bag with wheels\nGolf bag cart\nGolf trolley\nBeach cart\nGarden cart\nGarden hose reel\nHose reel\nArtillery\nSiege tower\nBattering ram\nTrebuchet\nCatapult\nToy wagon\nRadio Flyer\nFisher-Price car\nPower Wheels; Ride-on Toy\nCozy Coupe"},{"id":"round_things","cat":"Everyday Life","q":"Name something that's round","level":1,"a":"Ball\nSun\nMoon\nEarth; Planet; Globe\nMars\nJupiter\nStar\nWorld\nWheel; Tire\nPizza\nClock\nPlate\nCoin\nPenny\nQuarter\nDime\nNickel\nOrange\nDonut; Doughnut\nCookie\nBubble\nRing\nBasketball\nSoccer ball\nBaseball\nTennis ball\nGolf ball\nBowling ball\nBeach ball\nPing Pong Ball\nVolleyball\nMarble\nPancake\nWaffle\nBagel\nHamburger bun; Burger; Hamburger\nBun\nPie\nCake\nTortilla\nCd; CD; DVD\nRecord; Vinyl\nButton\nFrisbee\nHula hoop\nSteering wheel\nBowl\nCup\nLid\nPot\nPan\nBucket\nBarrel\nEye; Eyeball\nPupil\nHead\nBelly\nBelly button\nNose\nWreath\nHalo\nCrown\nHat\nSmiley Face\nEmoji\nSeed\nCannonball\nWrecking Ball\nPinball\nBall Bearing\nAtom\nCell\nWheel of Cheese\nTurtle Shell\nLadybug\nPufferfish\nNest\nWasher\nGear\nSushi Roll\nIce Cream Scoop; Scoop of Ice Cream\nBingo Ball\nPokeball\nYo-yo\nMagic 8 Ball; 8 Ball; Eight Ball\nCotton Ball\nPill\nBrussels Sprout\nPizza Cutter\nDrain\nPipe\nTunnel\nBottle Cap\nCrop Circle\nLifesaver; Life ring\nDartboard\nTarget\nBullseye\nStop Light\nCompass\nCoaster\nChecker\nWatch\nMirror\nPorthole\nManhole cover\nRoundabout\nSanta's Belly\nPool\nHot Tub\nWell\nFull Moon\nTree Stump\nSewer Cover\nSalami\nFerris wheel\nMerry-go-round\nMedal\nBall pit balls\nPearl\nBead\nEgg yolk\nPeas\nBlueberry\nPeach\nPlum\nGrape\nCherry\nApple\nTomato\nOnion\nMelon; Watermelon\nCantaloupe\nGrapefruit\nLemon\nLime\nCoconut\nPomegranate\nMeatball\nGumball\nJawbreaker\nM&M\nSkittles\nLollipop\nCheerio\nPolka dot\nDot\nPeriod\nZero; The number 0\nLetter O\nCircle\nSphere\nCylinder\nDoorknob\nKnob\nLight bulb\nLamp shade\nDrum\nTambourine\nTrampoline\nTable; Round Table\nRug\nCymbal\nHockey puck\nDiscus\nPringles can\nSoda can\nTree trunk\nBubble wrap\nSnowball\nCrystal Ball\nDisco Ball\nOrnament\nSnowman\nIgloo\nDome\nPlanet\nWedding ring\nPea\nCabbage\nPotato\nEgg\nBalloon\nGlobe\nBracelet\nTire\nDVD\nOlive\nNectarine\nLychee\nBeet\nRadish\nTurnip\nWatermelon\nPumpkin\nCheese wheel\nPepperoni\nMagnifying glass\nContact Lens\nLens"},{"id":"sticky_things","cat":"Everyday Life","q":"Name something sticky","level":2,"a":"Glue\nTape\nHoney\nGum; Chewing gum\nSyrup; Maple syrup\nSticky notes; Post-it notes; Post-it\nStickers\nTree sap; Sap\nSlime\nCandy\nCaramel\nChocolate\nPeanut butter\nJelly; Jam\nDuct tape\nBand-Aid; Bandage\nLollipop\nCotton candy\nMarshmallow\nTaffy\nGummy bears\nMolasses\nToffee\nSpider web; Cobweb\nSpit\nVelcro\nMud\nPaste\nGlue stick\nSuper glue\nHot glue\nRubber cement\nEpoxy\nCaulk; Silicone\nGrout\nSugar\nTack\nPutty\nSilly Putty\nPlay-Doh\nBlu Tack; Sticky Tack\nKinetic sand\nGak\nFly paper; Fly Trap\nLint roller\nDouble-sided tape\nPacking tape\nMasking tape\nPainter's tape\nElectrical tape\nScotch tape\nLabels\nPrice Tag\nBumper Sticker\nWallpaper\nEnvelopes\nStamps\nNail polish\nLip gloss\nLipstick\nHair gel\nHairspray\nLotion\nSunscreen\nVaseline; Petroleum jelly\nGlitter glue\nPaint\nWet paint\nCheese\nTar\nAsphalt\nResin\nMagnets\nWax\nChapstick\nPopsicle\nMelted ice cream\nSoda\nMelted chocolate\nChocolate Syrup\nRibs\nChicken Wings\nBaklava\nPancakes\nFly\nFudge\nIcing; Frosting\nGlaze\nBarbecue sauce; BBQ Sauce\nKetchup\nSoy Sauce\nAgave\nCorn Syrup\nCinnamon roll\nSticky rice\nMochi\nDates\nMango\nPineapple\nWatermelon\nCondensed Milk\nSweet and Sour Sauce\nEyelash Glue\nWasabi\nFigs\nRaisins\nFruit roll-up\nJolly Rancher\nFruit snacks\nGummy worms\nSour Patch Kids\nStarburst\nLaffy Taffy\nTootsie Roll\nBit-O-Honey\nSugar Daddy\nJuice spills\nSoda spills\nMovie theater floor\nKeyboard\nGecko feet\nTree Frog\nFrog tongue\nFrog\nHumidity\nSkin\nSnail slime\nSlug\nSnail\nOctopus suckers\nSuction Cup\nBurrs; Bur\nVenus Flytrap\nPine Sap\nSaliva\nMucus\nSticky hands toy\nWall climber toy\nMouse trap glue\nGorilla Glue\nElmer's\nSpider-Man\nRice Krispies Treat\nS'mores\nCandy Apple\nCaramel Apple\nSticky fingers\nDonut\nCookie Dough\nBread Dough\nOatmeal\nBatter\nBubble gum\nFluff; Marshmallow fluff\nGlue trap\nJuice\nClay\nDough\nSushi rice\nSweat\nSticky buns\nBar floor\nToddler hands; Kids' hands\nNutella"},{"id":"soft_things","cat":"Everyday Life","q":"Name something soft","level":1,"a":"Pillow\nBlanket\nTeddy bear; Stuffed animal\nBird\nCotton\nCotton balls\nFeathers\nKitten\nT-shirt\nDog\nPuppy\nBunny; Rabbit\nCloud\nMarshmallow\nBread\nFur\nWool\nFleece\nVelvet\nSatin\nSilk\nCashmere\nSuede\nTowel\nWashcloth\nBathrobe\nSlippers\nSocks\nSweater\nHoodie\nPajamas\nScarf\nHat\nGloves\nBed\nMattress\nCouch; Sofa\nCushion\nCarpet\nRug\nGrass\nMoss\nDirt\nMud\nSand\nSnow\nBaby's skin; Baby\nBaby Blanket\nCheeks\nHair\nLips\nButter\nIce cream\nPudding\nJell-O\nWhipped cream\nMashed potatoes\nCake\nCupcake\nMuffin\nPancake\nDonut\nCookie\nTofu\nAvocado\nTortilla\nTaco\nNoodles\nRice\nBanana\nPeach\nCheese\nCream Cheese\nBrie\nDough\nKleenex\nVelour\nMicrofiber\nMink\nFox\nSeal\nCheesecake\nTeddy\nPlay-Doh\nClay\nFoam\nMemory foam\nSponge\nStress ball\nJelly\nSquishmallow\nUgg Boots; Uggs\nQ-tip\nMakeup Brush\nPowder Puff; Powder\nMusic\nVoice; Soft Voice\nWhisper\nAir Mattress\nRecliner\nWater Bed; Waterbed\nNerf Ball; Nerf\nBeanie Baby\nBean bag\nPlush\nDown\nDuvet\nSheets; Bed Sheets\nSleeping Bag\nLotion\nSoap\nShaving Cream\nBubble Bath\nLeather\nGum\nGummy Bears\nMochi\nBrownie\nComforter\nQuilt\nFlannel\nFuzzy socks\nEggs; Scrambled Eggs\nFaux fur\nChenille\nJersey\nTerry cloth\nMinky\nFelt\nTissue\nPaper\nToilet paper\nPaper Towel\nNapkin\nCotton candy\nPillow pet\nLamb\nSheep\nChick\nDuckling\nChinchilla\nHamster\nGuinea pig\nAlpaca\nLlama\nKoala\nPanda\nCat\nPuffball\nDandelion fluff\nCattail\nLamb's ear\nLeaf\nWater\nPeeps\nRose petals; Flower Petal\nFlower\nEarlobe\nBelly\nEar\nHands\nPaws\nPom Pom\nYarn\nRobe\nSlime\nDown comforter\nBubbles\nKiwi\nEarmuffs"},{"id":"loud_things","cat":"Everyday Life","q":"Name something loud","level":1,"a":"Thunder\nFireworks\nFirecracker\nSiren\nAirplane; Plane; Jet\nJet Engine\nFighter Jet\nTrain\nTrain Whistle\nCar horn; Horn\nAlarm; Alarm clock\nBaby; Crying baby\nConcert\nDrums\nLawn mower\nVacuum; Vacuum cleaner\nMotorcycle\nCar\nFire alarm\nSmoke detector\nJackhammer\nConstruction; Construction Site\nPower Tools\nDog barking; Dog\nSpeakers\nMusic\nRock concert\nRock Band\nStadium\nCrowd\nLeaf blower\nChainsaw\nCannon\nExplosion\nVolcano\nRocket\nHelicopter\nTruck\nMonster truck\nRace car\nAmbulance\nFire truck\nPolice car\nTornado siren\nCar alarm\nSchool bell\nBell\nChurch bells\nDoorbell\nWhistle\nAir horn\nFoghorn\nVuvuzela\nMegaphone\nTrumpet\nTrombone\nTuba\nSaxophone\nCymbals\nGong\nPiano\nOrgan\nElectric guitar\nBagpipes\nAmplifier; Amp\nSubwoofer\nBlender\nGarbage truck\nBus\nEngine\nSnow blower\nGenerator\nCar Crash\nHair dryer\nWashing Machine\nDishwasher\nGarbage Disposal\nCoffee Grinder\nToilet\nPower drill\nSaw\nHammer\nLion roar; Lion\nElephant\nWhale\nRooster\nHowler monkey\nBlue whale\nSperm Whale\nBird\nCicadas\nCrickets\nFrogs\nGeese\nSeagulls\nDonkey\nGoose\nPeacock\nParrot\nKids; Children\nToddler\nToddler Tantrum\nTeacher\nMom\nAuctioneer\nChips; Chip Bag; Bag of Chips\nCoach\nReferee\nFootball game\nSports Game\nCheerleaders\nMarching band\nOpera Singer\nParade\nParty\nArcade\nMovie Theater\nCafeteria\nPlayground\nAirport\nGym\nSubway\nTraffic\nCity\nNew York\nTimes Square\nPopcorn popping\nBalloon popping; Balloon Pop; Balloon\nDropping Pots and Pans; Pots and Pans\nGlass Breaking\nSilence\nPhone\nRingtone\nTV\nRoller Coaster\nSnowmobile\nJet Ski\nBoat\nShip Horn\nTractor\nSlamming door\nSnoring\nSneezing\nBurp\nScream\nYelling\nShouting\nClapping\nApplause\nLaughing\nSonic boom\nPopcorn\nSnowplow\nDirt Bike\nEarthquake\nTornado\nAvalanche\nWaterfall\nNiagara Falls\nWind\nWaves\nHurricane\nStorm; Thunderstorm\nRain on a tin roof\nHail\nStomping\nLoudspeaker\nIntercom\nKettle; Tea Kettle\nWolf\nCoyote\nHyena\nAlarm System\nTable Saw\nBowling Alley\nTap Shoes\nHigh Heels\nLoud Shirt\nChalkboard; Nails on a Chalkboard\nNeighbors\nRocket launch"},{"id":"flying_things","cat":"Everyday Life","q":"Name something that flies","level":1,"a":"Bird; Birds\nAirplane; Plane; Planes\nHelicopter\nButterfly\nBee\nKite\nDrone\nRocket\nBat\nBatman\nVampire\nFly; Flies; Housefly\nSuperman\nSupergirl\nHot air balloon; Balloon\nEagle\nDragon\nMosquito\nDragonfly\nLadybug\nMoth\nOwl\nParrot\nPigeon\nSeagull\nHawk\nDuck\nGoose\nCrow\nHummingbird\nJet\nFighter jet\nGlider\nBlimp\nSpaceship; Space shuttle\nUFO\nPaper airplane\nFrisbee\nPeter Pan\nTinker Bell\nFairy\nAngel\nWitch on a broom; Witch\nSanta's sleigh; Santa; Santa Claus\nReindeer\nPegasus\nPhoenix\nGriffin\nIron Man\nWasp\nHornet\nFlying squirrel\nLizard\nFlying fish\nPterodactyl; Pteranodon\nBullet\nArrow\nBall\nBoomerang\nSeeds; Dandelion seeds\nLeaves\nFeather\nTime\nLeaf\nBubble\nSnowflake\nParachute\nParaglider\nHang glider\nSatellite\nMeteor\nComet\nAsteroid\nZeppelin\nFirefly\nGnat\nCicada\nLocust\nLanternfly\nGrasshopper\nAlbatross\nPelican\nFlamingo\nSwan\nStork\nCrane\nRobin\nBlue jay\nCardinal\nSparrow\nFalcon\nVulture\nCondor\nKingfisher\nWoodpecker\nToucan\nMacaw\nMagic carpet; Flying carpet\nGhost\nThe Wright Brothers; Wright Flyer\nModel airplane; Model plane\nFlying ants; Ants with wings; Winged ants\nTermites with wings; Swarmers\nWonder Woman\nBuzz Lightyear\nWoodstock\nTornado Debris\nCow\nHouse\nTrash\nSR-71 Blackbird; SR-71; Blackbird\nApache helicopter; Apache\nBlack Hawk helicopter; Black Hawk\nChinook helicopter; Chinook\nSmaug\nFalkor; The Luck Dragon\nDragonite\nHarry Potter\nQuidditch Player\nGolden Snitch; Snitch\nFlying car\nFord Anglia\nDeLorean\nChitty Chitty Bang Bang\nMillennium Falcon\nX-wing\nTIE fighter\nStarship Enterprise; Enterprise\nTARDIS\nAirwolf\nBatplane; Batwing\nInvisible Jet\nQuinjet\nHelicarrier\nFlying Dutchman\nPaper\nPlastic bag\nUmbrella\nHair\nCape\nPigs; When Pigs Fly\nEmbers\nFlying saucer\nAirship\nBiplane\nSeaplane\nCargo plane\nJumbo jet\nPrivate jet\nAirbus\nBoeing 747\nCessna\nOsprey\nFlying lemur; Colugo\nBeetle\nSugar glider\nMaple seed; Helicopter seed\nDust\nAsh\nSand\nFood\nInsect; Bug\nRumors\nMoney\nSparks\nSuperhero\nCannonball\nShuttlecock; Birdie\nGolf ball\nBaseball\nFootball\nJetpack\nWingsuit; Wingsuit Flyer\nSkydiver\nTrapeze Artist\nPaper plane\nKitesurfer\nPilot\nAstronaut\nFlight attendant\nPassenger\nSpacecraft\nStarship\nCapsule\nLunar module\nSpace station\nProbe\nWeather balloon\nParty balloon\nHelium balloon\nSky lantern\nChinese lantern\nFirework; Fireworks\nFlare\nConfetti\nGlitter\nPollen\nSpores\nSmoke\nSteam\nClouds; Cloud\nRain\nSnow\nHail\nWind\nToy plane\nModel rocket\nRC plane\nQuadcopter\nDart\nPaper dart\nJavelin\nFlag\nShot put\nDiscus\nBadminton birdie\nTennis ball\nVolleyball\nBasketball\nBeach ball\nWater balloon\nSoap bubble\nFlying disc\nAerobie\nGlider plane\nSailplane\nUltralight\nGyrocopter\nAutogyro\nTiltrotor\nHarrier jet\nF-16\nF-35\nSpitfire\nConcorde\nAir Force One\nWright Flyer\nSpirit of St. Louis\nHindenburg\nGoodyear Blimp\nRudolph\nFlying monkeys\nWinged monkeys\nHarpy\nGargoyle\nWyvern\nThunderbird\nRoc\nValkyrie\nCupid\nGenie\nCherub\nTooth fairy\nWitch on a broomstick\nNimbus 2000\nFirebolt\nHippogriff\nBuckbeak\nThestral\nHedwig\nToothless\nNight Fury\nAppa\nDumbo\nAladdin's carpet\nMary Poppins\nThor\nVision\nStorm\nHawkman\nGreen Lantern\nSilver Surfer\nGoku\nWendy\nTinkerbell\nMothra\nRodan\nGhidorah\nCharizard\nPidgey\nZubat\nRayquaza\nLugia\nHo-Oh\nArticuno\nZapdos\nMoltres\nAngry Birds\nFlappy Bird\nSwallow\nFinch\nStarling\nSwift\nMartin\nKestrel\nPeregrine falcon\nHeron\nEgret\nIbis\nSpoonbill\nCormorant\nGannet\nPuffin\nPeacock\nTern\nPetrel\nFrigatebird\nCockatoo\nParakeet\nBudgie\nLovebird\nDove\nMagpie\nRaven\nJackdaw\nRook\nBlackbird\nThrush\nNightingale\nWren\nLark\nOriole\nTanager\nWarbler\nGoldfinch\nBluebird\nMockingbird\nRoadrunner\nPheasant\nTurkey\nQuail\nGrouse\nPartridge\nChicken\nRooster\nFlying ant\nTermite swarm\nMayfly\nCrane fly\nHorsefly\nFruit fly\nHousefly\nMidge\nLacewing\nDamselfly\nMonarch butterfly\nLuna moth\nBumblebee\nHoneybee\nYellowjacket\nCarpenter bee\nLocust swarm\nFlying cockroach\nJune bug\nFlying gurnard\nFlying frog\nFlying snake\nFlying gecko\nDraco lizard\nFlying fox\nFlying Lizard\nFruit bat\nVampire bat\nPterosaur\nQuetzalcoatlus\nArchaeopteryx\nMicroraptor"},{"id":"things_with_holes","cat":"Everyday Life","q":"Name something that has holes","level":2,"a":"Swiss cheese; Cheese\nDonut\nBagel\nSponge\nStrainer; Colander\nNet\nSocks\nBelt\nShoes\nGolf course\nBowling ball\nButton\nSieve\nShower head\nSalt shaker\nPepper shaker\nCheese grater\nWiffle ball\nTarget\nLeaf\nApple\nWorm\nStory\nAlibi\nArgument\nFishing net\nBasketball hoop\nScreen door\nWindow\nWindow screen; Screen\nLace\nCrochet\nFishnet; Fishnets; Fishnet Stockings\nDoily\nSweater\nHat\nGloves\nFingerless Gloves\nBead\nPacifier\nBottle\nBaby Bottle\nSpeaker\nMicrophone\nHeadphone Jack\nCrocs\nJeans\nRipped jeans\nShirt\nFlute\nRecorder\nHarmonica\nGuitar\nViolin\nPiccolo\nWhistle\nOcarina\nClarinet\nSaxophone\nPiano roll\nPegboard\nBattleship\nConnect Four\nYarn\nTrumpet\nChinese checkers\nCribbage board; Cornhole\nPool Table\nSkee-Ball\nScissors\nPencil Sharpener\nSpaghetti Spoon\nSlotted Spoon\nPot\nFlower Pot\nDog Toy\nLite-Brite\nMancala\nHoley Moley\nMini golf\nBowling pins\nDoughnut\nLife Savers\nPolo Mint; Mint\nOnion Ring\nCheerios\nFroot Loops\nPretzels\nPasta\nMacaroni\nPenne\nRigatoni\nWaffles\nGum\nMatzo\nFootball\nButtonhole\nCrumpets\nEnglish muffin\nPineapple Ring\nOlive; Pitted Olive\nPancakes\nBread\nCoral\nLotus Pod; Lotus Seed Pod\nPumice\nBone\nLava rock\nBeehive\nHoneycomb\nAnthill\nAnt farm\nRabbit hole\nBurrow\nMole Hill\nPrairie Dog Town\nGopher\nTermite mound\nWoodpecker tree\nBird house\nCage\nFence\nWall\nGround\nRoad\nPothole\nCave\nTunnel\nMine\nWell\nVolcano\nChain-link fence\nLadder\nCrackers; Saltines\nRitz Cracker\nGrate\nDrain\nSink\nBucket\nToilet\nToilet Seat\nToilet Paper Roll\nTire\nWheel\nWasher\nNut\nCD\nDVD\nRecord\nFloppy Disk\nManhole\nSewer\nSandal\nMailbox\nPiggy Bank\nPen Cap\nShip\nBoat\nSubmarine\nGolf Green\nStencil\nLetter O\nNumber 8\nNumber 0\nTorus\nSnorkel\nBlowhole\nWhale\nDolphin\nOzone layer\nTree\nPhone\nCharger port\nOutlet; Power Outlet; Electrical Outlet\nKeyhole\nLock\nKey\nNeedle\nEarrings\nDartboard\nPunch Card\nEars\nMouth\nSkull\nFace\nBody\nSkin\nNose\nPierced ears\nMask\nSki Mask\nHockey Mask\nStraw\nPipe\nTube\nHose\nHole puncher\nNotebook Paper; Loose Leaf Paper\nPaper\nNotebook\nBinder paper\nRing\nHula Hoop\nThree-ring binder\nWatering can\nSprinkler\nShower\nTea bag\nShower Curtain\nPoncho\nCoffee filter\nMesh bag\nHammock\nPasta Strainer\nVent\nLaundry basket\nBasket\nWicker\nRattan chair\nGolf ball\nPlanet surface\nMoon; Crater\nBlack hole\nSpace"},{"id":"cold_things","cat":"Everyday Life","q":"Name something that's cold","level":1,"a":"Ice; Ice cube; Ice cubes\nSnow; Snowflake\nIce cream\nFreezer\nFridge; Refrigerator\nIce Box\nWinter\nAntarctica; South Pole\nNorth Pole; Arctic\nPopsicle; Ice pop; Freeze pop; Otter Pop\nBubble Tea\nSnowman\nSalad\nSushi\nPenguin; Penguins\nPolar bear\nReindeer\nGlacier\nIceberg\nIce water; Cold water\nKulfi\nSlushie; Slurpee; Icee\nFrozen yogurt; Froyo\nJello\nCereal\nLettuce\nMilkshake\nSmoothie\nIced coffee\nIced tea\nLemonade\nSoda; Cold soda; Pop\nIce pack\nAir conditioning; AC; Air conditioner\nFan\nIce rink; Ice skating rink; Skating Rink\nHockey rink\nIcicle; Icicles\nHail\nSleet\nBlizzard\nSnowstorm\nWind\nRain\nDecember\nJanuary\nFebruary\nFrost\nSnowball\nIgloo\nCooler\nIce chest\nFrozen pizza\nFrozen peas\nFrozen Vegetables\nGazpacho\nCold Soup\nLeftovers\nPizza; Cold pizza\nLeftover Pizza\nCold Cuts\nPasta Salad\nPotato Salad\nWhipped Cream\nFrozen food\nElsa; Frozen\nJack Frost\nOlaf\nMr. Freeze\nSilver\nAluminum\nIce Age\nWatermelon\nGrapes; Frozen Grapes\nAvalanche\nIceman\nSub-Zero\nSpace\nOuter Space\nPluto\nNeptune\nUranus\nMars\nMoon\nMount Everest\nAlaska\nSiberia\nGreenland\nIceland\nNorway\nFinland\nMinnesota\nChicago\nCanada\nRussia\nMountains; Mountain top\nNight; Cold night\nCold feet\nHands; Cold hands\nNose; Cold nose\nToes\nDog's nose\nPillow; Other side of the pillow\nMetal; Metal bench\nSteel\nToilet seat\nWindow\nTundra\nSweat\nCompress; Cold Compress\nSki Resort\nSnowboarding\nSkiing\nCar\nWinter Morning\nFall; Autumn\nVanilla Ice\nTile floor; Tile\nBasement\nCave\nMarble\nShower; Cold shower\nOcean; Ocean water\nLake\nRiver\nLake in winter\nPool; Swimming pool\nIce bath\nCold plunge\nIce sculpture\nIce hotel\nDry ice\nLiquid nitrogen\nSnow cone\nGelato\nSorbet\nSherbet\nItalian Ice\nShaved Ice\nMeat Locker\nWalk-in Freezer\nGrocery Store\nMovie Theater\nOffice\nHospital\nDoctor's Office\nStethoscope\nIce cream sandwich\nCucumber\nPudding\nMint; Peppermint\nFog\nTap Water\nChocolate Milk\nCold shoulder\nHelium\nAbsolute Zero; Zero\nSea\nNorth Sea\nCold case\nCold war\nCold heart\nGhost\nVampire\nSnake\nFish\nReptile\nFrog\nLizard\nRefrigerator\nIce cubes\nSouth Pole\nArctic\nCold drink\nIce pop\nCold pizza\nCold cereal milk\nJuice\nMountain top\nCold shower\nOcean water\nMetal in winter\nDoorknob\nFeet\nIce skates\nCryogenics; Cryogenic Chamber\nSnow globe\nPeppermint\nCold front\nCold Brew\nFrappuccino\nCoke\nCoca-Cola\nMilk"},{"id":"library_things","cat":"Everyday Life","q":"Name something you'd find in a library","level":1,"a":"Books\nNovel; Novels\nLibrarian\nShelves; Bookshelves\nComputers\nTables\nChairs\nLibrary card\nMagazines\nNewspapers\nDVDs; Movies\nCD\nAudiobooks\nE-reader; Kindle\nE-books\nEncyclopedias\nDictionaries\nAtlases\nThesaurus\nMaps\nGlobe\nDesk\nCheckout desk; Front Desk\nSelf Checkout\nStamp; Date Stamp\nBarcode scanner\nCard catalog\nDewey Decimal System\nCall numbers\nAisle\nFiction section\nNonfiction section\nChildren's section\nTeen section\nReference section\nReference Desk\nOld Books\nPoetry\nRomance Novel\nBiographies\nMysteries\nKeyboard\nMouse\nTelephone\nGraphic novels\nComic books\nManga\nPicture books\nBoard books\nTextbooks\nCookbook\nStudy rooms; Study Room; Rooms\nMeeting Room\nQuiet signs\nQuiet\nShh\nSilence\nWhispering\nStudents\nKids\nPeople\nReaders\nReading\nStory time\nBean bags\nReading nook\nCouches\nBeanbag Chair\nLamps\nReading Lamp\nLights\nPrinters\nCopier; Machine; Copy Machine; Photocopier\nScanner\nMicrofilm; Microfiche\nArchives\nYearbook\nJournal\nResearch Papers\nRare books\nBookmarks\nBook carts\nStep stool\nLadder\nPosters\nDisplays\nNew releases\nBestsellers\nEvents calendar\nDisplay Case\nBulletin board\nFlyers\nWi-Fi\nCharging outlets\nToys\nLaptops\nHeadphones\nPencils\nPaper\nPen\nScrap paper\nNotebook\nBackpack\nWhiteboard\nWater fountain\nBathroom\nElevator\nStairs\nWindows\nDoor\nCarpet\nRug\nClock\nPlants\nLate fees\nReceipt\nDust\nDue date\nHolds shelf\nInterlibrary loan\nLost and found\nSecurity gate\nTote Bag\nIndex\nMovies\nRecord; Records\nAutobiography\nFireplace\nArmchair\nTablet\nProjector\nGenealogy Records\nBook sale\nDonations box\nFriends of the Library\nPuppets\nCrayons\nRecorded Books\nHarry Potter\nLarge Print Books\nSticky Notes\nAuthor\nFire Extinguisher\nPuzzles\nGames\nBoard games\nBookends\nLegos\nVideo games\nChess; Chess Set\nSeed library\nMuseum passes\n3D printer\nPamphlet; Brochure\nTax Forms\nCubicle\nStudy Carrel\nMaker space\nSewing machine\nCoffee\nTutors\nVolunteers\nBook worm\nWheelchair Ramp\nTape\nGhost\nShelf Labels\nOwl statue\nArtwork\nPainting\nTrash Can\nFish Tank\nCat\nReading glasses\nCheckout; Checkout desk\nDate stamp; Date\nBookshelf; Shelf"},{"id":"beach_things","cat":"Everyday Life","q":"Name something you'd see at the beach","level":1,"a":"Sand\nWater; Ocean; Sea\nWaves\nSeashells; Shells\nSun\nUmbrella; Beach umbrella\nTowel; Beach towel\nSunscreen; Sunblock\nSeagulls; Seagull; Gulls\nLifeguard\nSandcastle; Sand castle\nCrabs; Crab\nSurfers; Surfboard; Surfing\nSwimsuit; Bathing suit; Swimsuits\nSunglasses\nBucket and spade; Bucket; Shovel; Pail\nBeach ball\nBoats; Boat\nPalm trees; Palm tree\nSeaweed\nJellyfish\nStarfish; Sea star\nDolphins\nSharks\nKites; Kite\nVolleyball; Beach volleyball\nFrisbee\nCooler\nChairs; Beach chair\nFlip flops; Sandals\nIce cream\nHot dog stand\nPier\nBoardwalk\nLighthouse\nRocks\nTide pools\nDriftwood\nSea glass\nSand dollar\nPelicans\nSandpipers\nTourists\nPeople; Crowds\nKids\nDogs\nLifeguard tower; Lifeguard stand\nJet ski\nKayak\nPaddle board\nSnorkel\nGoggles\nFlippers\nFloaties\nInflatable; Pool float\nHat; Sun hat\nTan; Sunburn\nSunset\nSunrise\nBonfire\nFootprints\nTrash\nPlastic bottles\nFishing rods; Fishermen\nSeals\nSea turtles; Turtles; Sea turtle\nCoconut\nHammock\nShack\nCabana\nSand dunes; Dunes\nCoral\nHorses\nClams; Clam\nBarnacles; Barnacle\nPebbles\nWind\nClouds\nHorizon\nShips\nYacht\nParasailing\nBuoys; Buoy\nFlags\nShower; Showers\nLockers\nSnack bar\nMetal detector\nSea oats; Beach grass\nShore; Seashore; Shoreline; Coast; Coastline\nIce cream truck\nVolleyball net; Net\nFins\nBirds\nLitter; Trash\nPlastic\nBottle\nMessage in a bottle\nShark Tooth\nTreasure\nPirate\nSand sculpture\nDrinks\nCoconut water\nFruit\nMusic\nSwim trunks\nBoard shorts\nSpeedo\nSwim diaper\nPaddle\nRaft\nFloat; Pool float\nSieve\nMoat\nTunnel\nHole\nSand wall\nSand fort\nHotel\nResort\nCondo\nOutdoor shower\nBathroom; Restroom\nScooter\nSkateboard\nRollerblades\nJoggers; Runners\nYoga\nBait\nFishing nets\nLobster trap\nCrab trap\nCoast Guard\nHelicopter\nPlane\nBanner plane\nBlimp\nBoogie board; Bodyboard; Body board\nDock\nRadio\nFishing pole\nFisherman\nDiving mask; Mask\nWindbreaker\nPicnic\nPicnic Basket\nCrab shack\nSea otter; Otter\nSand flea\nFlies\nMosquitoes\nSandcastle mold\nRed flag\nSea foam; Foam\nReef\nMermaid\nPirate ship\nBeach bag\nBeach blanket\nBeach tent\nBeach cart\nSand toys\nSkimboard\nWakeboard\nSnorkel gear\nWetsuit\nScuba Diver\nRash guard\nCover-up\nSnorkeler\nSarong\nAfter-sun lotion\nAloe vera\nLip balm\nShaved ice\nSnow cone\nLemonade\nIce\nPlover\nLife Preserver\nFunnel cake\nCotton candy\nSalt water taffy\nFish and chips\nLobster roll\nBeach house\nCornhole\nBocce ball\nPaddleball\nSpikeball\nBeach soccer\nSkim board\nSea urchin\nStingray\nOctopus\nHorseshoe crab\nHermit crab\nMussel; Mussels\nOyster; Oysters\nKelp\nSeagrass\nCliffs\nCave\nSandbar\nJetty\nBreakwater\nSurf shop\nLifeguard stand\nWhistle\nRescue buoy\nSunset cruise\nBanana boat\nGlass-bottom boat\nSnacks\nTide; Tide pools; High tide; Low tide\nPool noodle\nSpeaker; Bluetooth speaker\nSandals\nSun hat\nPaddleboard\nParasail\nInner tube\nLife jacket\nWater bottle\nSandwiches\nChips\nWatermelon\nPopsicles\nHot dogs\nSaltwater taffy\nTanning oil\nTan lines\nSailor\nAnchor\nShipwreck\nIsland\nFreckles\nSalt water\nSand in your shoes\nConch shell\nSea lion\nPenguin\nFish\nWhales\nSwimmers\nSunbathers\nRip current; Undertow\nSailboats\nCruise ship\nHeat\nBreeze\nBeach grass\nChanging room\nParking lot\nTrash Can\nSouvenir shop\nArcade\nCarousel\nMini golf\nFireworks\nCampfire\nS'mores\nStars\nMoon\nVacation\nSummer\nSpring break\nFamily\nFriends\nCamera\nPhotos\nBooks\nMagazines\nPhone\nCards\nPaddle ball\nFootball\nSoccer ball\nShade\nCanopy\nVolleyball Players\nSand Crab\nWagon\nCart\nRake"},{"id":"camping","cat":"Everyday Life","q":"Name something you'd bring camping","level":1,"a":"Tent\nSleeping bag\nFlashlight\nMarshmallows; S'mores\nWater; Water bottle\nFood; Snacks\nBug spray; Insect repellent\nMatches; Lighter\nFirewood; Wood\nPillow\nLantern\nCooler\nBucket\nIce\nFirst aid kit\nBand-Aids\nSunscreen\nHot dogs\nChairs; Camping chairs; Folding Chair\nMap\nCompass\nRope\nBlanket\nBackpack\nHiking boots; Boots\nJacket\nRaincoat\nRain jacket; Poncho\nHat\nSunglasses\nUmbrella\nToilet paper\nTowel; Towels\nToothbrush\nPhone\nCharger; Power bank\nBatteries\nHeadlamp\nCamp stove; Stove\nPots and pans; Pot\nPlates\nCups\nUtensils; Spork\nFork\nSpoon\nCoffee\nTarp\nHammock\nAir mattress\nSleeping pad\nFishing rod; Fishing pole\nCamera\nBinoculars\nGuitar\nCards; Playing cards\nBooks\nDuct tape\nTrash bags\nHand sanitizer\nWet wipes; Baby Wipes\nMedicine\nWhistle\nAxe; Hatchet\nShovel\nTablecloth\nGrill\nWater filter\nCanteen\nThermos\nMoney\nEar Plugs\nWagon\nGraham crackers\nChocolate\nTrail mix\nGranola bars\nBeef jerky\nBeans\nHot chocolate\nExtra socks; Socks\nPajamas\nSweatshirt; Hoodie\nGloves\nBear spray\nTent stakes\nMallet\nBandana\nGPS\nRadio\nWalkie talkies\nKayak\nCanoe\nBike\nDog\nFriends\nFamily\nKids\nGhost stories\nSkewers\nCast iron skillet\nFrying pan; Pan\nHammer\nFolding table; Table\nCanned beans\nRamen\nBacon\nPancake mix; Pancakes\nRV\nCamper\nTrailer\nTruck\nCar\nWool socks\nThermal underwear\nChange of clothes\nBiodegradable soap\nFerro rod\nCampfire supplies; Campfire\nCamp chair; Camping chair\nMultitool; Multi-tool\nSaw\nPropane\nPots\nSkillet\nCast iron pan; Cast iron\nDutch oven; Oven\nKettle\nMugs\nCan opener; Opener\nBottle Opener\nToothpaste\nSoap\nClothes\nWarm Clothes\nFleece\nRain gear\nBait\nTackle box\nBoard games\nBear canister\nWater purifier\nIodine tablets\nZip ties\nBungee cords\nClothesline\nBroom\nRug\nFan\nHeater\nGenerator\nParacord\nCarabiner\nFire starter\nFlint\nFlint and steel\nTinder\nKindling\nNewspaper\nHand warmers\nBeanie\nCanned food\nFreeze-dried meals; Freeze dried food\nMess kit\nCamping stove\nPortable stove\nJetboil\nFuel canister\nCharcoal\nRoasting sticks\nMarshmallow sticks\nHot dog sticks\nPie iron\nFoil\nAluminum foil\nZiploc bags\nPaper towels\nNapkins\nPaper plates\nPlastic cups\nCutting board\nSpatula\nOven Mitt\nChopping Board\nSalt\nKetchup\nTongs\nLadle\nCoffee pot\nPercolator\nFrench press\nInstant coffee\nTea\nWater jug\nCollapsible bucket\nWash basin\nDish soap\nSponge\nCamp sink\nCamp table\nCanopy\nPop-up canopy\nScreen tent\nGround cloth\nFootprint\nRain fly\nTent poles\nGuy lines\nSleeping bag liner\nCot\nCamping cot\nFoam pad\nInflatable pillow\nCamp pillow\nQuilt\nWool blanket\nEmergency blanket\nSpace blanket\nBivy sack\nHeadlight\nCamping lantern\nCandles\nFairy lights\nString lights\nGlow sticks\nSolar charger\nSolar panel\nPortable charger\nBluetooth speaker\nUkulele\nHarmonica\nDeck of cards\nUno\nFrisbee\nFootball\nKite\nSwimsuit\nWater shoes\nSandals\nFlip-flops\nCrocs\nQuick-dry towel\nShower bag\nSolar shower\nPortable toilet; Bucket Toilet\nCamp toilet\nPocketknife\nFolding saw\nWood\nLogs\nFire pit\nGrill grate\nEggs\nSausages\nBurgers\nChili\nPotatoes\nHamburgers\nJuice\nCorn\nFoil packets\nApples\nBananas\nOranges\nPeanut butter\nJelly\nBread\nTortillas\nCheese\nCrackers\nChips\nFruit\nSandwiches\nCookies\nIce packs\nSoda\nJuice boxes\nElectrolyte drinks\nSalt and pepper\nSpices\nOil\nCooking oil\nCitronella candle\nMosquito net\nBug net\nThermacell\nAfter Bite\nAloe vera\nLip balm\nMedication\nTweezers\nBandages\nMoleskin\nTrekking poles\nHiking poles; Walking Stick\nDeodorant\nShampoo\nDaypack\nHydration pack\nCamelbak\nWater bladder\nLifeStraw\nTrail map\nField guide\nGuidebook\nNotebook\nPencil\nPen\nTelescope\nJournal\nWatch\nStar chart\nCamera tripod\nFishing license\nFishing pole\nFishing net\nLures\nWorms\nLife jacket\nPaddle\nRaft\nInner tube\nInflatable boat\nSnorkel\nGoggles\nDog leash\nDog bowl\nTick remover\nBear bell\nAir horn\nSignal mirror\nFlare\nSatellite messenger\nPLB\nEmergency radio\nTwo-way radio\nCell phone\nCamping permit"},{"id":"amusement_park","cat":"Everyday Life","q":"Name something at an amusement park","level":1,"a":"Roller coaster\nFerris wheel\nCarousel; Merry-go-round\nBumper cars\nCotton candy\nFood Stand\nFood Court\nRestaurant\nFunnel cake\nWater slide\nBounce House\nLog flume\nDrop tower; Free fall\nTeacups; Spinning teacups\nHaunted house; House\nSwing ride; Swings\nPirate ship\nGo-karts\nGames; Carnival games\nPrizes; Stuffed animals\nLines; Long lines; Queue\nTickets\nTicket Booth\nChurros\nPopcorn\nCorn dog\nHot dogs\nPretzels; Soft Pretzel\nIce cream\nDippin' Dots\nLemonade\nSnow cone\nSlushie\nTurkey leg\nPizza\nFrench Fries\nBurgers\nFried Oreos\nMascots; Characters\nParade\nFireworks\nStage\nGift shop; Souvenirs\nT-shirt\nKeychain\nHat\nBalloons; Balloon\nPhoto Booth\nMap\nFast pass; Lightning Lane\nHeight requirement sign\nLockers\nSunscreen\nBackpack\nCamera\nWheelchair\nCrowds; Tourists\nScreaming\nStrollers\nRide photos; Ride photo\nWave pool\nBumper Boats\nLazy river\nSplash zone\nZipline\nBungee\nSlingshot; Bungee Jump\nRock climbing wall\nMirror maze; Hall of Mirrors\nUmbrella\nFun house\nArcade\nRing toss\nBalloon darts\nWhack-a-mole\nSkee-ball\nClaw Machine\nBasketball Game\nStrength tester; High striker; Strongman Game\nDunk tank\nDuck Pond\nGoldfish\nFortune Teller\nPetting zoo\nAnimals\nPony Ride\nAquarium\nMini Golf\nTrain; Park train\nMonorail\nTunnel of Love\nSky lift; Gondola\nCastle\nClown\nFace Painting; Face Painter\nCaricature; Caricature Artist\nMagician\nShow\nDisney World; Disneyland\nSix Flags\nCedar Point\nUniversal Studios\nKnott's Berry Farm\nKings Island\nBusch Gardens\nMickey Mouse\nPrincess\nMickey ears\nWristband\nSeason pass\nRain ponchos\nTrees\nFlowers\nPicnic Table\nHotel\nMotion sickness\nSecurity\nSecurity Guard\nFirst aid\nATM\nVending Machine\nMisters\nPlayground\nEmployees; Ride operators; Workers\nKids\nParents\nFamilies\nTeenagers\nBenches\nTrash cans\nParking Lot\nTurnstile\nGate\nBathrooms; Restroom\nWater fountains\nStatue\nShade\nSunburn\nFunhouse\nHouse of mirrors\nTilt-A-Whirl\nScrambler\nGravitron\nZipper\nCaramel apple\nKettle Corn\nSoda\nNachos\nStuffed animals\nHeight requirement; Height Chart\nSeat Belt\nSafety Bar\nSouvenirs\nMaps\nKiddie rides\nGiant Slide\nTrain ride\nSky ride; Chairlift\n4D Movie\nSimulator; Motion Simulator\nVR Ride\nRiver Rapids; Rapids Ride; Raft Ride\nObservation Tower\nShooting gallery\nDark ride\nIt's a Small World\nSpace Mountain\nSplash Mountain\nTrash\nSeagulls\nBirds\nMoney\nLaser Tag\nSunglasses\nFanny Pack\nLoop\nTrack\nLights\nMusic\nUpside-down"},{"id":"birthday_party","cat":"Everyday Life","q":"Name something at a birthday party","level":1,"a":"Cake; Birthday cake\nBalloons; Balloon\nPresents; Gifts\nCandles\nIce cream\nParty hats; Party hat\nPizza\nFriends\nGames; Party games\nCupcakes\nStreamers\nDecorations\nBanner; Happy Birthday banner\nConfetti\nGoodie bags; Party favors\nPiñata\nMusic\nFun\nWrapping paper\nCards; Birthday card\nSinging; Happy Birthday song\nJuice; Juice boxes\nPunch\nSoda\nChips\nCandy\nPlates; Paper plates\nNapkins\nCups\nForks\nTablecloth\nTable\nNoisemakers; Party blowers; Party Horns\nBounce house\nClown\nMagician\nPrincess\nSuperhero\nFace painting\nBalloon Animals\nMusical chairs\nInvitations\nPin the tail on the donkey\nLimbo\nHide and seek\nTag\nDuck duck goose\nFreeze dance\nHot potato\nTreasure hunt; Scavenger hunt\nGrill\nKaraoke\nDisco Ball\nLights\nHelium Tank\nHelium\nNachos\nTacos\nDancing\nDJ\nPhoto booth\nCamera\nPhotos; Pictures\nSleepover\nMovie\nPool party; Pool\nWater balloons\nSlip and Slide\nSprinklers; Sprinkler\nBubbles\nSparklers\nFireworks\nFamily; Parents\nGuests\nGrandma; Grandparents\nCousins\nDance Floor\nScreaming Kids\nCrying\nIce\nCooler\nHugs\nStraws\nLollipops\nBirthday kid; The birthday boy; The birthday girl\nCrown; Birthday crown; Tiara\nSash\nWishes; Making a wish\nLaughter\nSurprise\nCostume\nCake Topper\nSleeping Bags\nBlowing out candles\nCake smash\nParty poppers\nKazoo\nWhistle\nTattoos; Temporary Tattoos\nSlime\nCrafts\nBean Bag Toss\nGlow sticks\nStickers\nToys\nPetting Zoo\nPony\nGift card\nBlindfold\nBat\nTrash Bag\nName Tags\nCenterpiece\nThank You Cards\nAge; Number Balloon\nEgg and Spoon Race\nSack Race\nMoney; Cash\nHot dogs\nBurgers\nChicken nuggets\nFruit\nSandwiches\nCheese\nFruit Snacks\nLemonade\nWater\nChocolate\nDonuts\nFruit tray\nVeggie tray\nCookies\nBrownies\nPopcorn\nSnacks\nFood\nDrinks\nCotton candy\nSnow cones\nChuck E. Cheese\nTrampoline park\nLaser tag\nBowling\nRoller skating\nArcade\nParty favors\nParty blowers\nJuice boxes\nThe birthday song; Happy Birthday\nMaking a wish\nSprinkles\nFrosting\nLighter\nMatches\nPaper plates\nPlastic forks\nScavenger hunt\nBirthday sash\nNumber candles\nIce cream cake\nCake pops\nPie\nJello\nThank-you notes\nGift bags\nTissue paper\nBows\nRibbons"},{"id":"crafts","cat":"Art & Culture","q":"Name a craft or hobby you make things with","level":1,"a":"Knitting\nCrocheting; Crochet\nSewing\nPainting\nDrawing\nPottery; Ceramics\nOrigami\nScrapbooking\nWoodworking\nQuilting\nEmbroidery\nJewelry making; Beading\nFriendship bracelets\nArts and Crafts\nNeedle Felting\nFly Tying\nBonsai\nTopiary\nCandle making\nSoap making\nPaper mache; Papier-mache\nCollage\nFilm Making\nWriting\nPoetry\nMusic\nInstrument Making; Luthier\nSculpting; Sculpture\nClay\nPolymer Clay\nPlay-Doh\nSlime making; Slime\nColoring\nCalligraphy\nLettering; Hand lettering\nSnow Globe\nDream Catcher\nWeaving\nMacrame\nCross-stitch\nNeedlepoint\nFelting\nTie-dye\nBatik\nScreen printing\nPrintmaking\nBlock printing\nStamping\nCard making\nBookbinding\nPaper Making\nJournaling; Bullet journal\nZine; Zines\nStained glass\nGlassblowing\nMosaic\nRug Making; Rug Tufting; Tufting\nLeatherwork\nBasket weaving\nWood carving; Whittling\nCarpentry\nWood burning; Pyrography\nString Art\nMetalworking\nBlacksmithing\nWelding\nLego building; Lego\nModel building; Model kits; Models\nModel trains\nModel Airplanes\nDiorama\nDollhouse\nMiniatures; Mini Painting\nPuppet making\nKite Making\nRobotics\nElectronics\nBirdhouse; Birdhouses\nAnimation\nMask making\nCostume making; Cosplay\nFashion Design\nUpholstery\nFurniture Making\nEngraving\nDoll making\nPlushie making\nRug hooking\nLatch hook\nLace making\nTatting; Millinery\nNail Art\nMakeup\nCheese Making\nPerfume Making\nShoe Making\nToy Making\nShip in a Bottle\nSpinning yarn; Spinning\nDyeing\nPaper quilling; Quilling\nPaper cutting\nKirigami\nDecoupage\nCricut\nPressed flowers\nFlower arranging\nWreath making\nTerrarium\nGardening\nBaking\nCooking\nCake decorating\nCookie decorating\nGingerbread house\nPumpkin carving\nEgg decorating\nIce Sculpture; Ice Sculpting\nBalloon Animals\nSand art\nShell crafts\nRock painting\nSticker making\nKeychains\nVinyl\nShrinky Dinks\nResin art\nPour painting\nWatercolor\nSketching\nPhotography\nDigital art\n3D printing\nDiamond Painting; Diamond Art\nPaint by Numbers\nPerler beads\nRainbow loom\nLanyard; Gimp\nPom-poms\nPipe cleaners\nPopsicle stick crafts\nMacaroni art\nFinger painting\nButton Making\nChalk art\nCardboard\nAirbrushing\nSpray painting; Graffiti\nSilversmithing\nLapidary\nKintsugi\nSashiko\nPunch Needle"},{"id":"mythical_creatures","cat":"Literature & Myth","q":"Name a mythical creature","level":1,"a":"Dragon; Firedrake\nUnicorn\nMermaid\nPhoenix\nVampire\nWerewolf; Wolfman; Lycanthrope; Loup-garou\nBigfoot; Sasquatch\nYeti; Abominable Snowman\nLoch Ness Monster; Nessie; Loch Ness monster\nCentaur\nMinotaur\nPegasus\nGriffin; Gryphon\nMedusa\nCyclops\nFairy; Faerie\nElf\nDwarf\nGoblin\nTroll\nOgre\nGiant\nGhost\nZombie\nMummy\nKraken\nHydra\nSphinx\nChimera; Chimaera\nCerberus\nBanshee\nLeprechaun\nGnome\nPixie\nSprite\nImp\nAngel\nGenie; Djinn; Jinn\nGolem\nGargoyle\nBasilisk\nCockatrice\nManticore; Mantichora; Manticora; Mantiger\nHarpy\nSiren\nSatyr\nFaun\nNymph\nDryad\nNaiad\nNereid\nGorgon\nTitan\nHippogriff\nThunderbird\nWendigo\nChupacabra\nMothman\nJersey Devil\nJackalope\nSkinwalker\nKelpie\nSelkie\nBunyip\nYowie\nKitsune\nTanuki\nKappa\nTengu\nOni\nYokai\nKirin; Qilin\nBaku\nNue\nJorogumo\nRokurokubi\nYuki-onna\nTsuchinoko\nNaga\nGaruda\nRakshasa\nVetala\nMakara\nWyvern; Wivern\nWyrm\nDrake\nLindworm\nLeviathan\nBehemoth\nZiz\nRoc\nSimurgh\nHuma\nBennu\nAmmit\nGriffon\nLamia\nEmpusa\nEchidna\nTyphon\nScylla\nCharybdis\nLadon\nPython\nArgus\nTalos\nArion\nSleipnir\nFenrir\nJormungandr; Midgard Serpent\nNidhogg\nRatatoskr\nValkyrie\nDraugr\nHuldra\nNisse; Tomte\nNokken; Neck\nFossegrim\nKobold\nBrownie\nBoggart\nBogeyman; Boogeyman\nHobgoblin\nRedcap\nChangeling\nWill-o'-the-wisp\nBlack Shuck; Black Dog\nBarghest\nGrim\nDullahan\nHeadless Horseman\nPooka; Puca\nMerrow\nCu Sith\nCait Sith\nNuckelavee\nEach-uisge\nBaba Yaga\nFirebird\nRusalka\nLeshy\nDomovoi\nVodyanoy\nKoschei\nZmey\nAlkonost\nSirin\nStrigoi\nMoroi\nUpir\nNosferatu\nLich\nWraith\nSpecter\nPoltergeist\nPhantom\nRevenant\nGhoul\nWight\nKrampus\nTooth Fairy\nEaster Bunny\nSanta Claus\nSandman\nJack Frost\nGrinch\nElf on the Shelf\nHobbit\nEnt\nOrc\nBalrog\nNazgul\nDementor\nThestral\nNiffler\nBowtruckle\nHippocampus\nSea Serpent; Sea serpent\nMokele-mbembe\nOgopogo\nChamp\nKongamato\nGrootslang\nTikoloshe\nMngwa\nPopobawa\nAnansi\nAdze\nImpundulu\nTokoloshe\nEl Cucuy; Cucuy\nLa Llorona\nNahual\nAlebrije\nAhuizotl\nQuetzalcoatl\nFeathered Serpent\nCadejo\nBoitata\nCurupira\nEncantado\nMapinguari\nPishtaco\nTiyanak\nAswang\nManananggal\nTikbalang\nKapre\nDuwende\nPontianak\nToyol\nPenanggalan\nBake-kujira\nNian\nPixiu\nBai Ze\nFenghuang; Chinese Phoenix\nChinese Dragon\nJiangshi\nHuli Jing\nTaotie\nBulgasari\nHaetae\nGumiho\nDokkaebi\nDrop Bear\nHodag\nSnallygaster\nWampus Cat\nFresno Nightcrawler\nFlatwoods Monster\nLizard Man\nGoatman\nPukwudgie\nPiasa Bird\nMegalodon\nCthulhu\nSlender Man; Slenderman\nHelen; Helen of Troy\nJason\nHercules; Heracles; Herakles; Alcides\nGryphon; Griffin; Griffon\nHector\nAmazon\nPsyche\nPenelope\nAchilles\nSiegfried\nAgamemnon\nOrion\nOrestes\nYggdrasil; Ygdrasil\nElectra\nUlysses\nAjax\nRomulus\nLegendary creature\nOedipus; King Oedipus; Oedipus Rex\nDaedalus; Daedal\nMenelaus\nPandora\nNiobe\nMidas\nOrpheus\nPerseus\nMedea\nCassiopeia\nBrunhild; Brunnhilde; Brynhild\nPriam\nDoppelganger\nFafnir\nIcarus\nAbominable snowman; Yeti\nRemus\nAlcyone; Halcyon\nHalcyon\nOdysseus\nNarcissus\nMythical monster; Mythical creature\nPygmalion\nLeander\nAtreus\nTheseus\nSalamander\nLeda\nAegisthus\nClytemnestra\nPatroclus\nGalatea\nAeneas\nEurydice\nTiresias\nAntigone\nLaertes\nNibelung\nGanymede\nStentor\nGeryon\nMyrmidon\nLaius\nJocasta\nTantalus\nWayland; Wayland the Smith; Wieland\nSisyphus\nNemean lion\nGog and Magog\nPeleus\nLaocoon\nCreon\nIphigenia\nYmir\nVolund\nProcrustes\nHouri\nSita\nGilgamish\nEnkidu\nSigurd\nSarpedon\nBellerophon\nCepheus\nHyperborean\nDardanus\nEumenides; Erinyes\nTisiphone\nMegaera\nAlecto\nTyphoeus\nStheno\nChiron\nAmphisbaena\nArjuna\nAugeas"},{"id":"fairy_tales","cat":"Literature & Myth","q":"Name a fairy tale or nursery rhyme","level":2,"a":"Cinderella\nSnow White\nLittle Red Riding Hood; Red Riding Hood\nGoldilocks and the Three Bears; Goldilocks\nThe Three Little Pigs; Three Little Pigs\nHansel and Gretel\nJack and the Beanstalk\nSleeping Beauty\nRapunzel\nBeauty and the Beast; Beauty\nThe Little Mermaid\nRumpelstiltskin\nThe Frog Prince\nThe Gingerbread Man\nThe Princess and the Pea\nThe Ugly Duckling\nPinocchio\nThumbelina\nThe Emperor's New Clothes\nThe Snow Queen\nThe Tortoise and the Hare\nThe Boy Who Cried Wolf\nThe Little Red Hen\nChicken Little; Henny Penny\nThe Three Billy Goats Gruff\nPuss in Boots\nAladdin\nAli Baba and the Forty Thieves; Ali Baba\nSinbad the Sailor\nPeter Pan\nAlice in Wonderland\nThe Elves and the Shoemaker\nThe Pied Piper of Hamelin; Pied Piper\nBluebeard\nTom Thumb\nThe Steadfast Tin Soldier\nThe Little Match Girl\nThe Red Shoes\nThe Nightingale\nThe Golden Goose\nThe Twelve Dancing Princesses\nThe Brave Little Tailor\nThe Bremen Town Musicians; The Musicians of Bremen\nSwan Lake\nSnow White and Rose Red\nMother Holle\nThe Goose Girl\nThe Juniper Tree\nLittle Briar Rose\nDonkeyskin\nDiamonds and Toads\nThe Ant and the Grasshopper\nThe Fox and the Grapes\nThe Lion and the Mouse\nThe Town Mouse and the Country Mouse\nCity Mouse and Country Mouse\nThe Goose That Laid the Golden Eggs; Golden Egg\nHokey Pokey\nThe Crow and the Pitcher\nThe North Wind and the Sun\nThe Wolf in Sheep's Clothing\nStone Soup\nThe Magic Porridge Pot\nThe Enormous Turnip\nThe Little Engine That Could\nHumpty Dumpty\nJack and Jill\nMary Had a Little Lamb\nTwinkle Twinkle Little Star\nBaa Baa Black Sheep\nHickory Dickory Dock\nHey Diddle Diddle; The Cat and the Fiddle\nLittle Miss Muffet\nLittle Bo Peep\nLittle Boy Blue\nLittle Jack Horner\nOld Mother Hubbard\nOld King Cole\nMary, Mary, Quite Contrary\nRing a Ring o' Roses; Ring Around the Rosie\nLondon Bridge Is Falling Down; London Bridge\nPop Goes the Weasel\nItsy Bitsy Spider; Incy Wincy Spider\nRock-a-bye Baby\nThree Blind Mice\nJack Be Nimble\nPeter Piper\nPease Porridge Hot\nHot Cross Buns\nPat-a-Cake\nThis Little Piggy\nOne, Two, Buckle My Shoe\nSing a Song of Sixpence\nGeorgie Porgie\nDing Dong Bell\nLittle Tommy Tucker\nWee Willie Winkie\nSimple Simon\nThe Grand Old Duke of York\nOranges and Lemons\nPolly Put the Kettle On\nLucy Locket\nRub-a-Dub-Dub\nHush, Little Baby\nThe Muffin Man; Do You Know the Muffin Man\nThere Was an Old Woman Who Lived in a Shoe; The Old Woman in the Shoe\nPeter Peter Pumpkin Eater\nJack Sprat\nStar Light, Star Bright\nIt's Raining, It's Pouring\nFive Little Monkeys\nFive Little Ducks\nOld MacDonald; Old MacDonald Had a Farm\nThe Farmer in the Dell\nMulberry Bush\nRain Rain Go Away\nLadybird Ladybird\nLittle Robin Redbreast\nTweedledum and Tweedledee\nThe Queen of Hearts\nSolomon Grundy\nMonday's Child\nHickety Pickety\nDoctor Foster\nTo Market, To Market\nI'm a Little Teapot\nThe Owl and the Pussycat\nThe Velveteen Rabbit\nPeter Rabbit\nWinnie the Pooh\nPaul Bunyan\nJohn Henry\nJohnny Appleseed\nPecos Bill\nRip Van Winkle\nThe Legend of Sleepy Hollow\nRobin Hood\nKing Arthur\nBaba Yaga\nVasilisa the Beautiful\nThe Firebird\nMomotaro; Peach Boy\nUrashima Taro\nIssun-boshi\nThe Bamboo Cutter; The Tale of the Bamboo Cutter\nKaguya-hime\nAnansi the Spider\nThe Wolf and the Seven Young Goats\nBr'er Rabbit\nWhy the Sky Is Far Away\nThe Monkey and the Crocodile\nPanchatantra\nThe Blind Men and the Elephant\nMulan; The Legend of Mulan; Ballad of Mulan\nKing Midas\nLon Po Po\nThe Magic Paintbrush\nThe Weaver Girl and the Cowherd\nThe Selfish Giant\nShrek\nFrozen\nTangled\nDumbo\nBambi\nThe Happy Prince\nThe Snow Child\nHans My Hedgehog\nThe Six Swans\nIron John\nThe Wolf and the Seven Little Goats\nClever Gretel\nSweet Porridge\nThe Water of Life\nThe Three Feathers\nThe Golden Bird\nEast of the Sun and West of the Moon\nTatterhood\nThe Princess on the Glass Hill\nKate Crackernuts\nTam Lin\nMolly Whuppie\nTom Tit Tot\nMr. Fox\nThe Little Old Woman and Her Pig\nThe Three Wishes\nThe Monkey's Paw\nThe Nutcracker\nThumbling\nSleeping Beauty in the Wood\nThe Wonderful Wizard of Oz; The Wizard of Oz; Wizard of Oz\nJungle Book\nThe Snow Maiden\nThe Wild Swans\nThe White Cat\nRow, Row, Row Your Boat; Row Row Row Your Boat\nThe Wheels on the Bus; Wheels on the Bus\nBingo; B-I-N-G-O\nIf You're Happy and You Know It\nHead, Shoulders, Knees and Toes; Head Shoulders Knees and Toes\nFrère Jacques; Frere Jacques; Are You Sleeping\nLittle Bunny Foo Foo\nTom, Tom, the Piper's Son; Tom Tom the Piper's Son\nThere Was a Crooked Man\nLavender's Blue\nYankee Doodle\nThis Old Man\nThe Ants Go Marching\nBaby Shark\nThe Princess and the Frog; The Frog King\nThe Selkie; Selkie\nThe White Snake; Legend of the White Snake\nLa Llorona"},{"id":"nursery_rhymes","cat":"Literature & Myth","q":"Name a nursery rhyme","level":2,"a":"Twinkle Twinkle Little Star\nHumpty Dumpty\nMary Had a Little Lamb\nJack and Jill\nHey Diddle Diddle\nItsy Bitsy Spider; Incy Wincy Spider\nLucy Locket\nLittle Bunny Foo Foo\nEeny Meeny Miny Moe\nBaa Baa Black Sheep\nOld MacDonald Had a Farm; Old MacDonald\nRow Row Row Your Boat\nHickory Dickory Dock\nLittle Miss Muffet\nRock-a-bye Baby\nLondon Bridge Is Falling Down; London Bridge\nRing Around the Rosie\nThree Blind Mice\nLittle Bo Peep\nLittle Boy Blue\nJack Be Nimble\nPat-a-Cake\nThis Little Piggy\nWheels on the Bus\nThe Muffin Man; Do You Know the Muffin Man\nPop Goes the Weasel\nOld Mother Hubbard\nMary, Mary, Quite Contrary\nHot Cross Buns\nPeter Piper\nFive Little Monkeys\nHead, Shoulders, Knees and Toes\nMiss Mary Mack\nHokey Pokey\nIf You're Happy and You Know It\nTen in the Bed\nRain Rain Go Away\nIt's Raining, It's Pouring\nLittle Jack Horner\nGeorgie Porgie\nOld King Cole\nSing a Song of Sixpence\nSimple Simon\nPeter Peter Pumpkin Eater\nThe Grand Old Duke of York\nPolly Put the Kettle On\nLadybird Ladybird; Ladybug Ladybug\nLittle Robin Redbreast\nWee Willie Winkie\nJack Sprat\nDiddle Diddle Dumpling\nHush Little Baby\nOne, Two, Buckle My Shoe\nOne Two Three Four Five; Once I Caught a Fish Alive\nTeddy Bear, Teddy Bear\nFive Little Pumpkins\nI'm a Little Teapot\nThe Farmer in the Dell\nHere We Go Round the Mulberry Bush; Mulberry Bush\nOranges and Lemons\nDing Dong Bell\nTom, Tom, the Piper's Son\nLittle Tommy Tucker\nDoctor Foster\nThere Was a Crooked Man\nWynken Blynken and Nod\nAs I Was Going to St Ives\nTwo Little Dickie Birds\nBye Baby Bunting\nHorsey Horsey\nRound and Round the Garden\nChristmas is Coming\nFor Want of a Nail\nThe House That Jack Built\nLavender's Blue\nBingo\nFive Little Ducks\nFive Little Speckled Frogs\nDown by the Bay\nBaby Shark\nOld Woman Who Lived in a Shoe; There Was an Old Woman Who Lived in a Shoe\nHark Hark the Dogs Do Bark\nLittle Polly Flinders\nThe Queen of Hearts\nThis Old Man\nSolomon Grundy\nMonday's Child\nStar Light, Star Bright\nGoosey Goosey Gander\nPease Porridge Hot\nRub-a-Dub-Dub\nBobby Shafto\nCobbler Cobbler\nYankee Doodle\nA-Tisket, A-Tasket\nMiss Polly Had a Dolly\nDown by the Station\nThere Was an Old Lady Who Swallowed a Fly\nThe Ants Go Marching\nThe Bear Went Over the Mountain\nSkip to My Lou\nOats, Peas, Beans and Barley Grow\nPussycat Pussycat\nThree Little Kittens\nHey Ho Nobody Home\nFrere Jacques; Are You Sleeping\nAlphabet Song; ABC Song\nSally Go Round the Sun\nLittle Nancy Etticoat\nYou Are My Sunshine\nBetty Botter\nCurly Locks\nKookaburra"},{"id":"kids_songs","cat":"Music","q":"Name a kids' song or camp song","level":2,"a":"Baby Shark\nTwinkle Twinkle Little Star\nWheels on the Bus\nOld MacDonald Had a Farm; Old MacDonald\nItsy Bitsy Spider\nIf You're Happy and You Know It\nHappy Birthday\nThe ABC Song; ABC song; Alphabet song\nHead, Shoulders, Knees and Toes\nRow, Row, Row Your Boat\nMary Had a Little Lamb\nBingo\nFive Little Monkeys\nRing Around the Rosie\nLondon Bridge Is Falling Down\nHokey Pokey\nThe Ants Go Marching\nThis Old Man\nBaa Baa Black Sheep\nHickory Dickory Dock\nThree Blind Mice\nRock-a-bye Baby\nFrère Jacques; Are You Sleeping\nYou Are My Sunshine\nI'm a Little Teapot\nPop Goes the Weasel\nThe Farmer in the Dell\nDo Your Ears Hang Low\nDown by the Bay\nKumbaya\nThe Littlest Worm\nBlack Socks\nJohnny Appleseed\nHey Diddle Diddle\nIf All the Raindrops\nHow Much is That Doggie in the Window\nMr. Sun; Mister Sun\nMonster Mash\nHappy\nGangnam Style\nEverything is Awesome\nTry Everything\nBaby Beluga\nSkidamarink\nSing\nLean on Me\nGoing to the Zoo\nBig Rock Candy Mountain\nHam and Eggs\nMy Hat It Has Three Corners\nHickety Tickety Bumblebee\nAnimal Fair\nCrocodile Rock\nThree Little Fishies\nBananas in Pyjamas\nHey Ho Nobody Home\nEdelweiss\nMy Favorite Things\nFive Little Ducks\nTen in the Bed\nOld Lady Who Swallowed a Fly\nThere's a Hole in the Bucket\nOn Top of Spaghetti\nJohn Jacob Jingleheimer Schmidt\nMichael Row the Boat Ashore\nBoom Chicka Boom\nBaby Bumblebee\nLittle Bunny Foo Foo\nMiss Mary Mack\nThe Song That Never Ends; The Song That Doesn't End\nHerman the Worm\nFried Ham\nThe Other Day I Met a Bear\nLittle Cabin in the Woods\nOne Tin Soldier\nThe Bear Went Over the Mountain\nKookaburra\nAlouette\nDem Bones; Dry Bones\nSipping Cider Through a Straw\nMake New Friends\nTake Me Out to the Ball Game\nTaps\nCampfire's Burning; Fire's Burning\nCountry Roads\nPercy the Pale Faced Polar Bear\nPrincess Pat\nSay Say Oh Playmate\nDay-O\nDown by the Station\nShe'll Be Coming Round the Mountain\nHome on the Range\nI've Been Working on the Railroad\nOh Susanna\nClementine; Oh My Darling Clementine\nCamptown Races\nWho Stole the Cookie from the Cookie Jar; Who Stole the Cookies\nYankee Doodle\nSkip to My Lou\nLondon Bridge\nThis Land Is Your Land\nShake Your Sillies Out\nHot Potato\nClean Up song\nDays of the Week song\nThe Green Grass Grew All Around\n99 Bottles of Pop; 99 Bottles\nFound a Peanut\nGreat Green Gobs; Great Big Gobs of Greasy Grimy Gopher Guts\nMonths of the Year\nFive Little Speckled Frogs\nFive Green and Speckled Frogs\nMr. Golden Sun\nRain Rain Go Away\nIt's Raining, It's Pouring\nPat-a-Cake\nHere We Go Round the Mulberry Bush\nWaltzing Matilda\nHush Little Baby\nBrahms' Lullaby\nHot Cross Buns\nJingle Bells\nFrosty the Snowman\nRudolph the Red-Nosed Reindeer\nLet It Go\nHow Far I'll Go\nWe Don't Talk About Bruno\nBare Necessities\nCircle of Life\nI'm a Nut\nThe Cat Came Back\nOats Peas Beans and Barley Grow\nHakuna Matata\nYou've Got a Friend in Me\nDo-Re-Mi\nSupercalifragilisticexpialidocious\nA Spoonful of Sugar\nUnder the Sea\nA Whole New World\nInto the Unknown\nCocomelon songs\nJohny Johny Yes Papa\nFinger Family\nBath Song\nWash Your Hands song\nFive Little Pumpkins\nGummy Bear Song\nChicken Dance\nThe Macarena; Macarena\nCha Cha Slide\nCotton Eye Joe\nLollipop\nBanana Phone\nThe Name Game\nBanana Song\nPeanut Butter and Jelly\nGoing on a Bear Hunt\nFather Abraham\nThis Little Light of Mine\nHe's Got the Whole World in His Hands\nJesus Loves Me\nRise and Shine\nTooty Ta\nPenguin Song\nFreeze Dance\nThe Goldfish\nThree Little Birds\nPuff the Magic Dragon\nYellow Submarine\nOctopus's Garden\nRubber Duckie\nSesame Street; Sesame Street Theme\nC is for Cookie\nIt's a Small World\nRainbow Connection\nOver the Rainbow; Somewhere Over the Rainbow\nMy Bonnie Lies Over the Ocean\nElmo's Song\nThe Muffin Man\nHumpty Dumpty\nJack and Jill"},{"id":"weather","cat":"Science","q":"Name a type of weather or natural disaster","level":1,"a":"Rain; Rainy; Rainfall\nSnow; Snowfall\nTornado; Twister\nHurricane\nThunderstorm; Storm; Electrical storm; Electric storm\nLightning\nThunder\nHail\nSleet\nFog\nWind; Windy; Air current; Current of air\nSunshine; Sunny; Sun\nCloudy; Clouds\nEarthquake\nTsunami\nFlood\nDrought\nWildfire; Forest Fire\nVolcano; Volcanic Eruption\nBlizzard; Snowstorm\nHeat Wave; Heat wave\nAvalanche\nLandslide\nMudslide\nTyphoon\nCyclone\nMonsoon\nDrizzle; Mizzle\nRainbow\nFrost\nIce Storm; Ice storm; Silver storm\nFreezing Rain\nDust Storm; Dust storm; Duster; Sandstorm; Sirocco\nSandstorm\nHaboob\nMuddy\nDust Devil; Dust devil\nWaterspout\nMicroburst\nDerecho\nSquall\nGale\nBreeze; Zephyr; Gentle wind\nMist; Misty\nHaze\nSmog\nHumidity\nDew\nOvercast\nPartly Cloudy\nSun Shower\nWhiteout\nNor'easter\nPolar Vortex\nCold Snap\nCold Front; Cold front; Polar front\nWarm Front; Warm front\nPouring\nLow Pressure; Low pressure\nHigh Pressure; High pressure\nEl Nino\nLa Nina\nJet Stream; Jet stream\nSnowstorm\nFlurries; Flurry; Snow flurry\nGraupel\nBlack Ice\nHoarfrost\nRime\nIcicle\nHailstorm\nSupercell\nFunnel Cloud\nWall Cloud\nStorm Surge; Storm surge\nFlash Flood\nTidal Wave\nSinkhole\nRockslide\nMudflow\nLahar\nPyroclastic Flow\nLava Flow\nAsh Cloud\nGeyser\nAftershock\nFirestorm\nFire\nFire Tornado; Firenado; Fire tornado\nHeat Dome\nFamine\nPlague\nPandemic\nLocust Swarm\nMeteor Strike; Meteor strike; Meteor; Asteroid\nSolar Storm; Solar storm; Geomagnetic storm\nGeomagnetic Storm\nAurora\nBall Lightning; Ball lightning\nSheet Lightning\nHeat Lightning; Heat lightning\nSt. Elmo's Fire\nCumulus; Cumulus cloud\nStratus; Stratus cloud\nCirrus; Cirrus cloud\nNimbus; Nimbus cloud; Rain cloud\nCumulonimbus; Cumulonimbus cloud; Thundercloud\nAltostratus; Altostratus cloud\nAltocumulus; Altocumulus cloud\nStratocumulus\nCirrostratus; Cirrostratus cloud\nNimbostratus\nMammatus Clouds\nLenticular Clouds\nShelf Cloud\nHalo\nSun Dog\nFogbow\nMoonbow\nMirage\nChinook; Chinook wind; Snow eater\nSanta Ana Winds\nSirocco\nMistral\nFoehn\nBora\nTrade Winds; Trade wind\nDoldrums\nThaw; Thawing\nSnowmelt\nPermafrost\nGlacier\nIceberg\nIndian Summer; Indian summer\nDry Spell\nWet Season\nDry Season\nLake-Effect Snow; Lake-effect snow\nAtmospheric River; Atmospheric river\nPineapple Express\nTropical Storm\nTropical Depression\nEye of the Storm\nRain Shadow\nAcid Rain; Acid rain\nGlobal Warming\nClimate Change\nMeteor shower; Meteor stream\nSolar flare\nHot; Heat\nRaining Cats and Dogs\nPartly Sunny\nMostly Cloudy\nSubzero\nCold; Freezing\nCool\nWarm\nMuggy\nSlush\nHumid\nDry\nStormy; Storm\nSnowy\nFoggy\nChilly\nBreezy\nClear skies; Clear\nScorching\nSweltering\nLimnic eruption\nThundersnow\nSnow squall\nDust bowl\nFreeze\nIcy\nPermafrost thaw\nGlacier calving\nRip current\nRogue wave\nGloomy\nHeavy Rain\nKing tide\nHeat index\nWind chill\nPollen\nRainstorm\nWindstorm\nSleet storm\nSnow flurries\nShowers\nScattered showers\nSprinkle\nBrume\nLull; Quiet\nLow\nLight air\nWinter Storm\nWeather; Weather condition; Atmospheric condition\nStorm; Violent storm\nCalm air\nWest wind; Wester\nSouth wind; Souther; Southerly\nNorth wind; Northerly; Norther; Boreas\nHigh wind\nAir pocket; Air hole\nEast wind; Easterly\nRain shower\nChoppiness; Roughness; Rough water\nBad weather; Inclemency; Inclementness\nGood weather\nHot weather\nFair weather; Temperateness\nCold weather\nLine storm; Equinoctial storm\nMidnight sun\nElements\nThunderbolt; Bolt; Bolt of lightning\nCold wave\nPuff; Puff of air; Whiff\nAir mass\nForked lightning; Chain lightning\nBlue jet; Reverse lightning\nElves\nCloudiness; Cloud cover; Overcast\nStorm cloud\nNacreous cloud; Mother-of-pearl cloud\nCloud bank\nAurora australis; Southern lights\nRaw weather\nFine spray\nThermal\nStrong breeze\nFresh breeze\nGentle breeze\nLight breeze\nSea breeze\nTurbulence\nAurora borealis; Northern lights\nScattering; Sprinkle; Sprinkling\nSanta Ana\nPrecipitation; Downfall\nNorthwest wind; Northwester\nWhirlwind\nWhirlpool\nMildness; Clemency\nTempest\nGreenhouse effect; Greenhouse warming\nClear-air turbulence\nBalminess; Softness\nDraught\nGust\nStillness; Windlessness\nDownpour; Cloudburst; Deluge; Waterspout; Torrent; Pelter; Soaker\nSolar halo; Parhelic circle; Parhelic ring\nScorcher\nCondensation; Condensate\nAfterglow\nModerate breeze\nFug\nInversion\nThunderhead\nAtmospheric state\nAtmospheric electricity\nBluster\nLanguor\nPrevailing westerly; Westerly\nUpdraft\nAirstream\nPrevailing wind\nCrosswind\nOccluded front; Occlusion\nTailwind\nHeadwind\nCalmness\nFogginess; Murk; Murkiness\nLine squall\nSouthwester; Sou'wester\nSquall line\nContrail; Condensation trail\nSprites; Red sprites\nThundershower\nStorminess\nDowndraft\nSimoom; Simoon; Samiel\nNortheaster; Noreaster\nTempestuousness\nBreeziness; Windiness\nBoisterousness\nAnticyclone\nAntitrade wind; Antitrade\nAntitrades\nTramontane; Tramontana\nBise; Bize\nSandblast\nSoutheaster; Sou'easter\nLevanter\nKatabatic wind; Catabatic wind\nKhamsin\nFohn; Foehn\nHarmattan\nVirga\nSultriness\nSupertwister\nNebule\nMare's tail\nCirrocumulus; Cirrocumulus cloud"},{"id":"inventions","cat":"Science","q":"Name a famous invention","level":1,"a":"Light Bulb; Lightbulb; Light bulb\nTelephone; Phone\nWheel\nInternet\nComputer\nCar; Automobile\nAirplane; Aeroplane\nPrinting Press; Printing press\nTelevision; TV\nRadio\nElectricity\nSteam Engine; Steam engine\nSmartphone; iPhone\nFire\nCamera\nRefrigerator; Fridge\nMicrowave\nPenicillin\nVaccine\nTelescope\nMicroscope\nCompass\nPaper\nClock\nCalculator\nBicycle; Bike\nTrain; Locomotive\nRocket\nSatellite\nWashing Machine; Washing machine\nDishwasher\nVacuum Cleaner; Vacuum cleaner; vacuum\nAir Conditioning; Air Conditioner; Air conditioning\nBattery\nElectric Motor\nGenerator\nTransistor\nMicrochip\nLaser\nX-Ray; X-ray\nMRI\nPacemaker\nStethoscope\nThermometer\nGlasses; Eyeglasses; Glass\nContact Lenses; Contact lenses\nHearing Aid\nToilet; Flush Toilet\nPlumbing\nZipper\nVelcro\nSafety Pin; Safety pin\nButton\nPaper Clip\nStapler\nPencil\nPen; Ballpoint Pen\nEraser\nTypewriter\nSewing Machine; Sewing machine\nPlow; Plough\nTractor\nLawn Mower\nElevator\nEscalator\nSkyscraper\nBridge\nDam\nCanal\nLighthouse\nWindmill\nWater Wheel\nSolar Panel; Solar panel\nWind Turbine; Wind turbine\nElectric Car; Electric car\nHybrid Car\nHelicopter\nHot Air Balloon; Hot air balloon\nParachute\nJet Engine\nDiesel Engine\nSubmarine\nShip\nSailboat\nAnchor\nMotorcycle\nSkateboard\nRoller Skates; Roller skates\nTraffic Light; Traffic light\nSeat Belt\nAirbag\nWindshield Wipers\nGPS\nRadar\nSonar\nTelegraph\nMorse Code\nFax Machine\nPhotocopier\nEmail\nWorld Wide Web\nSearch Engine\nSocial Media; Social media\nVideo Game; Video games\nRobot\nDrone\n3D Printer; 3D printer\nVirtual Reality; VR\nArtificial Intelligence; AI; Artificial intelligence\nKite\nSilk\nSmartwatch\nTablet\nLaptop\nMouse; Computer Mouse\nKeyboard\nTouchscreen\nUSB\nGoogle\nFacebook\nWi-Fi; WiFi\nBluetooth\nBarcode\nQR Code\nCredit Card; Credit card\nATM\nMoney\nCoins\nAlphabet\nWriting\nCalendar\nAbacus\nSundial\nAqueduct\nHourglass\nPendulum Clock\nWristwatch; Watch\nGramophone; Phonograph\nRecord Player; Record player\nCassette Tape\nCD; Compact Disc\nDVD\nMP3 Player; MP3 player\niPod\nWalkman\nMovies\nHeadphones\nMicrophone\nLoudspeaker\nMovie Projector; Movie projector\nFilm\nPhotograph\nPolaroid Camera\nDigital Camera\nFilm Camera\nElectric Guitar\nPiano\nSaxophone\nSynthesizer\nMatches; Match\nLighter\nCandle\nOil Lamp\nGas Stove\nOven\nToaster\nBlender\nCoffee Maker\nKettle\nPressure Cooker\nSlow Cooker\nCan Opener\nMicrowave Oven\nTin Can\nPlastic\nNylon\nRubber\nVulcanized Rubber\nConcrete\nSteel\nBronze\nIron\nCement\nBrick\nNails\nScrew\nLever\nBow and Arrow\nPulley\nInclined Plane\nWedge\nHammer\nSaw\nDrill\nChainsaw\nCrane\nBulldozer\nDynamite\nCannon\nCrossbow\nCatapult\nSword\nArmor\nTank\nBarbed Wire\nFire Extinguisher; Fire extinguisher\nSmoke Detector; Smoke detector\nStairs\nLock\nDoor\nBed\nSyringe\nKey\nPadlock\nSafe\nUmbrella\nSunglasses\nJeans\nSunscreen\nToothbrush\nToothpaste\nSoap\nShampoo\nDeodorant\nRazor\nHair Dryer\nBand-Aid; Adhesive Bandage\nAspirin\nInsulin\nAnesthesia\nAntibiotics\nHeart Transplant\nProsthetic Limb; Prosthetic limb\nWheelchair\nBraille\nSign Language\nInsulin Pump\nDefibrillator\nUltrasound\nCT Scan\nThermostat\nLight Switch\nPower Outlet\nExtension Cord\nFlashlight\nNeon Sign\nLED\nFluorescent Light\nSticky Notes; Post-it Notes\nScotch Tape; Tape\nSuper Glue; Super glue\nBubble Wrap; Bubble wrap\nCardboard Box\nShopping Cart\nVending Machine\nMicrowave Popcorn; Microwave popcorn\nPotato Chips; Potato chips\nIce Cream\nChocolate Chip Cookie; Chocolate chip cookie\nIce Cream Cone; Ice cream cone\nPopsicle\nSandwich\nFrozen Food\nPasteurization\nRefrigeration\nCanning\nChewing Gum\nCoca-Cola\nFrisbee\nSlinky\nLego\nBasketball\nRubik's Cube\nMonopoly\nTrampoline\nJet Ski\nSnowboard\nSurfboard\nScuba Gear\nSpace Shuttle\nSpace Station\nHubble Telescope\nMars Rover\nKevlar\nBarometer\nSeismograph\nPizza\nPeanut butter\nSliced bread\nTea bag\nWheelbarrow\nNumbers\nZero\nCash register\nScissors\nMirror\nWindow\nHoverboard\nPost-it note; Sticky note\nToilet paper\nTeflon\nDuct tape\nSeatbelt\nSteamboat\nPhonograph\nLightning rod\nBifocals\nAssembly line\nAir fryer\nInstant Pot\nKeurig\nFidget spinner"},{"id":"ancient_egypt","cat":"History & People","q":"Name something from ancient Egypt","level":2,"a":"Pyramids; Pyramid; Great Pyramid\nPharaoh; Pharaohs\nMummy; Mummies\nSphinx; Great Sphinx\nKing Tut; Tutankhamun\nCleopatra\nNile; Nile River\nSand\nHieroglyphics; Hieroglyphs\nKhafre\nMenkaure\nNarmer\nMenes\nAmenhotep\nTefnut\nShu\nKhnum\nKhepri\nApep; Apophis\nTaweret\nBennu\nScorpion\nScorpion King\nSarcophagus\nScarab; Scarab beetle\nRa; Re\nAnubis\nOsiris\nIsis\nHorus\nEye of Horus\nAnkh\nPapyrus\nScroll; Scrolls\nCamels; Camel\nDesert; Sahara\nSun\nTomb; Tombs\nValley of the Kings\nRosetta Stone\nCanopic jars\nMask\nMummification\nEmbalming\nObelisk\nRamses II; Ramesses\nNefertiti\nThutmose\nHatshepsut\nKhufu\nGiza\nLuxor\nKarnak\nAbu Simbel\nThebes\nMemphis\nAlexandria\nCairo\nLighthouse of Alexandria; Lighthouse\nLibrary of Alexandria\nAfterlife\nScribe; Scribes\nPriests\nGods\nChariots\nCats; Cat\nBastet\nThoth\nSet; Seth\nHathor\nSobek\nPtah\nNut\nGeb\nAmun; Amun-Ra\nAten\nSekhmet\nMa'at\nNephthys\nKhonsu\nBes\nAmmit\nAkhenaten\nCrook and flail; Crook\nDouble crown\nNemes headdress\nThrone\nStatue; Statues\nKohl; Eyeliner; Makeup\nMuseum\nLinen\nCotton\nReed boats\nReeds\nShaduf\nOasis\nPalm Trees\nNile flood\nFarming\nWheat\nBarley\nDates\nHoney\nBread\nGold\nTurquoise\nLion\nBull\nApis Bull\nBaboon\nVulture\nGoose\nDonkey\nCattle\nPaintings\nMurals\nQueen\nKing\nMerchant\nSoldier\nViziers; Vizier\nPeasant\nLapis lazuli\nJewelry\nAmulets\nCartouche\nSun god\nCrocodiles; Crocodile\nHippos; Hippo\nCobra\nSnake\nAsp\nIbis\nFalcon\nJackal\nLotus\nIncense\nPerfume\nBandages\nTreasure\nPyramid of Djoser; Step pyramid\nBent Pyramid\nStele\nHyksos\nBow and Arrow\nSpear\nImhotep\nHoward Carter; Archaeologists\nCurse of the pharaohs; Mummy's curse; Curse\nTomb robbers\nGrave goods\nShabti; Ushabti\nMastaba\nTemple\nHypostyle hall\nSundial\nIrrigation\nCalendar\nToothpaste\nBoard game Senet; Senet\nMehen\nWigs\nSandals\nHieratic\nDemotic\nUpper Egypt\nLower Egypt\nNubia\nKush\nLimestone\nSandstone\nBricks; Mud Bricks\nOld Kingdom\nMiddle Kingdom\nNew Kingdom\nPtolemy\nMark Antony\nJulius Caesar\nMoses\nExodus\nPlagues\nPrince of Egypt"},{"id":"cp6_bounces","cat":"Everyday Life","q":"Name something that bounces","level":1,"a":"Ball; Bouncy Ball; Rubber Ball\nBasketball\nBouncy ball; Rubber ball\nTrampoline\nKangaroo\nTennis ball; Tennis Ball\nBounce house; Bounce House; Bouncy Castle; Moonwalk\nPogo stick; Pogo Stick\nRabbit; Bunny\nTigger\nJell-O\nKid; Kids; Child\nFrog\nSoccer ball; Soccer Ball; Football\nBeach ball; Beach Ball\nPing pong ball; Ping Pong Ball\nGolf ball; Golf Ball\nYoga ball; Exercise ball; Yoga Ball; Exercise Ball; Stability Ball\nSpring; Springs\nSlinky\nCheck; Bad check; Bad Check; Cheque\nHair; Curls\nCar on bumpy road\nBaby on a knee\nKickball\nRacquetball\nVolleyball\nBungee cord\nSpace hopper\nEmail\nBed\nPuppy\nWaterbed\nLight\nSound; Echo\nMoon shoes\nDodgeball\nJumping beans\nBunny; Rabbit\nSquash Ball\nBaseball\nSoftball\nSuper Ball\nHopper Ball; Space Hopper\nBalloon\nMattress\nRubber\nJello; Jelly\nDiving Board; Springboard\nCar; Lowrider\nCurls; Curly Hair; Hair\nEcho\nRadio Waves; Signal\nBungee Jumper; Bungee Cord\nTire\nWallaby\nGrasshopper\nCricket\nFlea\nTetherball\nMedicine Ball\nMarble\nBubble\nHockey Puck\nPinball\nStock Market\nDeer\nLamb\nGoat\nJack-in-the-box\nSeesaw\nGymnast\nCheerleader\nKnee; Leg\nCouch\nBowling Ball\nLacrosse Ball\nCricket Ball\nPickleball\nBobblehead\nFlubber\nPlayground Ball\nFour Square Ball\nRain\nHail\nRocking Horse\nRubber Band\nLaser\nSkipping Stone; Stone\nAstronaut\nBoxer\nDribble\nIdea\nSuspension\nTrampolinist"},{"id":"cp6_spins","cat":"Everyday Life","q":"Name something that spins","level":1,"a":"Top; Spinning top; Spinning Top\nCeiling fan; Fan\nEarth; Planet; Globe; World\nWheel\nFidget spinner; Fidget Spinner\nMerry-go-round; Carousel\nWashing machine; Washing Machine; Washer\nRecord; Record player; Vinyl; Vinyl Record\nTire\nHelicopter blades\nFerris wheel; Ferris Wheel\nBallerina; Dancer\nWindmill\nTeacups; Tea Cups\nDreidel\nClock hands\nDrill\nBlender\nMicrowave plate; Microwave Plate; Microwave\nBasketball on a finger\nOffice chair; Office Chair; Chair; Swivel Chair\nPinwheel\nTornado\nHurricane\nYo-yo\nGlobe\nIce skater\nBicycle wheel\nPropeller\nPrize wheel; Wheel of Fortune\nDisco ball; Disco Ball\nDJ\nSpin class\nSalad spinner; Salad Spinner\nHula hoop; Hula Hoop\nRevolving door; Revolving Door\nHead; Dizzy head\nLazy Susan\nSpinning wheel; Spinning Wheel\nFan; Ceiling Fan\nCD\nDVD\nDryer\nHelicopter; Helicopter Blades\nWind Turbine; Turbine\nFigure Skater; Ice Skater\nBasketball\nBall\nBowling Ball\nFootball\nFrisbee\nBeyblade\nWheel of Fortune; Prize Wheel\nCoin\nMixer\nGyroscope\nCentrifuge\nCyclone\nTilt-a-Whirl\nHamster Wheel\nRecord Player; Turntable\nPottery Wheel\nSpider\nMoon\nSun\nGalaxy\nBlack Hole\nGear; Gears; Cog\nClock; Clock Hands\nWeather Vane\nCompass\nBaton\nBoomerang\nLawn Mower; Lawnmower\nSaw; Circular Saw\nSprinkler\nRotisserie; Rotisserie Chicken\nWhirlpool\nWater Wheel\nCar\nBike; Bicycle\nBreakdancer\nGymnast\nHard Drive\nMotor\nEngine\nJet Engine\nDrum; Drumstick\nCement Mixer\nEggbeater\nFishing Reel\nSonic the Hedgehog; Sonic\nSatellite\nSpace Station\nBarber Pole\nBottle; Spin the Bottle\nGame Spinner; Spinner\nRoom\nPulsar\nAtom\nElectron\nSaturn\nSteering Wheel\nLathe\nMaple Seed\nDog chasing its tail; Dog\nRotor\nKey\nDoorknob\nScrew\nToilet Paper; Toilet Paper Roll\nDiscus\nDishwasher\nPoi\nWind Spinner\nMaypole\nIce Skates\nTumbleweed\nFork\nCotton Candy Machine\nAir Conditioner\nVortex"},{"id":"cp6_fuzzy","cat":"Everyday Life","q":"Name something that's fuzzy","level":1,"a":"Peach\nTeddy bear; Stuffed animal; Teddy Bear\nKiwi\nSlippers; Slipper\nSocks; Fuzzy socks\nBlanket\nKitten\nPuppy\nCaterpillar\nBumblebee\nPom-pom; Pom Pom\nDice; Fuzzy dice\nTennis ball; Tennis Ball\nSweater\nRug\nChick\nBunny; Rabbit\nPipe cleaner; Pipe Cleaner\nBathrobe; Robe\nMoss\nMold; Mould\nHat\nEarmuffs\nDandelion\nMittens\nTarantula\nBeard\nPillow\nHamster\nFur coat; Fur Coat\nElmo\nMuppets; Muppet\nSheep\nLint\nTV static; TV Static; Static\nMemory\nVision\nCotton ball; Cotton Ball\nCat tail\nBear\nCat\nDog\nDuckling\nCarpet\nBee; Bumblebee\nStuffed Animal; Plush; Plushie\nGuinea Pig\nLamb\nWool\nFleece\nFelt\nVelvet\nYarn\nCotton\nTowel\nCoat\nGloves\nScarf\nHair\nMustache\nEyebrows\nLeg; Hairy Legs\nKoala\nPanda\nMonkey\nLlama\nAlpaca\nChinchilla\nGerbil\nMouse\nSquirrel\nFox\nRaccoon\nOtter\nMoth\nSpider\nLamb's Ear\nCattail\nApricot\nCoconut\nPeach Fuzz\nOkra\nPicture\nLogic\nFuzzy Dice\nCookie Monster\nBig Bird\nFurby\nEwok\nChewbacca\nBigfoot; Sasquatch\nYeti\nSulley\nChia Pet\nVelcro\nPajamas; Pyjamas\nOnesie\nHoodie\nCouch\nDryer Lint\nDust Bunny\nToothbrush\nUggs; Boots\nSeal\nBaby Seal\nDuck\nBat\nWolf\nLion\nPony\nGoat\nHighland Cow; Cow\nPolar Bear\nEdamame\nRaspberry\nQuince\nTribble\nPaint Roller\nSanta Hat\nSanta's Beard\nTongue\nBath Mat\nSteering Wheel Cover\nCactus\nPoodle\nSherpa\nFlannel\nAfro\nLeaves\nKiwi Bird\nFuzzy Wuzzy\nWarm and fuzzies; Feeling"},{"id":"cp6_with_tail","cat":"Animals & Nature","q":"Name something that has a tail","level":1,"a":"Dog\nCat\nMonkey\nHorse\nMouse\nFish\nKite\nComet\nAirplane\nPig\nCow\nSquirrel\nLizard\nDinosaur\nRat\nFox\nLion\nTiger\nKangaroo\nPeacock\nMermaid\nDragon\nShark\nWhale\nScorpion\nBeaver\nSnake\nCrocodile; Alligator\nRaccoon\nSkunk\nCoin; Heads or tails\nTuxedo\nPonytail\nTadpole\nRabbit; Bunny\nBird\nSperm\nStory\nWolf\nLeopard\nCheetah\nJaguar\nPanther\nElephant\nGiraffe\nZebra\nWallaby\nOtter\nPossum; Opossum\nLemur\nGecko\nIguana\nChameleon\nAlligator\nDolphin\nChicken\nRooster\nTurkey\nDuck\nGoose\nParrot\nStingray\nSeahorse\nLobster\nShrimp\nCrayfish; Crawfish\nDonkey\nGoat\nSheep\nDeer\nMoose\nAntelope\nGazelle\nBuffalo\nBison\nCamel\nLlama\nAlpaca\nHamster\nGerbil\nChinchilla\nFerret\nWeasel\nMeerkat\nHyena\nCoyote\nBear\nPanda\nRed Panda\nPlatypus\nAnteater\nArmadillo\nNewt\nSalamander\nAxolotl\nTurtle\nTortoise\nT. rex; Tyrannosaurus\nStegosaurus\nPlane; Airplane\nHelicopter\nCoat\nShirt\nHippo; Hippopotamus\nRhino; Rhinoceros\nWarthog\nOx\nBull\nMule\nPony\nKomodo Dragon\nManatee\nSeal\nSea Lion\nWalrus\nBobcat\nLynx\nCougar; Mountain Lion; Puma\nBadger\nWolverine\nMongoose\nKitten\nPuppy\nSwan\nEagle\nPheasant\nLyrebird\nQuetzal\nMagpie\nLetter Q\nPin the tail on the donkey\nPikachu\nCentaur\nUnicorn\nPegasus\nGriffin\nRocket\nEel\nGoldfish\nTapir\nAardvark\nPangolin\nBaboon\nGibbon"},{"id":"cp6_wings","cat":"Animals & Nature","q":"Name something with wings","level":1,"a":"Bird\nAirplane; Plane\nButterfly\nBat\nBee\nAngel\nFly\nDragon\nDragonfly\nFairy\nEagle\nChicken\nPegasus\nMosquito\nMoth\nLadybug; Ladybird\nOwl\nDuck\nPenguin\nCupid\nWasp\nRed Bull\nJet\nGlider\nHospital; Hospital wing\nBuilding\nGriffin\nPterodactyl; Pteranodon\nOstrich\nParrot\nSeagull; Gull\nHummingbird\nBeetle\nSuperhero; Hawkman\nTooth fairy; Tooth Fairy\nBuffalo wings; Chicken wings\nDrone\nGargoyle\nPhoenix\nMansion\nPlane; Airplane; Aeroplane; Jet\nHornet\nEmu\nTurkey\nGoose\nSwan\nHawk\nFalcon\nCrow\nRaven\nPigeon\nDove\nPeacock\nFlamingo\nPelican\nRobin\nSparrow\nCardinal\nBlue Jay\nWoodpecker\nVulture\nCondor\nAlbatross\nPuffin\nToucan\nMacaw\nCockatoo\nStork\nHeron\nCrane\nKiwi\nRooster\nTinker Bell; Tinkerbell\nFirefly; Lightning Bug\nGrasshopper\nCricket\nCicada\nLocust\nTermite\nFlying Ant; Ant\nCockroach\nGnat\nMidge\nHouse\nMuseum\nCastle\nHang Glider\nBiplane\nBuffalo\nTheater; Theatre\nStage\nValkyrie\nHarpy\nBald Eagle\nKingfisher\nQuail\nPheasant\nPartridge\nMagpie\nFinch\nCanary\nParakeet; Budgie\nSwallow\nSwift\nWren\nLark\nHen\nRocket\nSpaceship\nSpace Shuttle\nSphinx\nChair; Wingback Chair\nFlying Fish\nManta Ray\nBuzz Lightyear\nHermes\nIcarus\nCar\nRace Car\nEyeliner\nWingsuit\nSeaplane\nWind Turbine\nWindmill\nWing Nut\nMothman\nBumblebee\nNightingale\nOsprey\nKite\nMayfly\nLacewing\nStick Insect\nPraying Mantis; Mantis"},{"id":"cp5_comes_in_pairs","cat":"Everyday Life","q":"Name something that comes in pairs","level":1,"a":"Socks\nShoes\nEarrings\nGloves\nEyes\nEars\nTwins\nChopsticks\nDice\nPants; Jeans; Trousers\nGlasses; Eyeglasses\nHands\nFeet\nBoots\nMittens\nLungs\nKidneys\nEarbuds; AirPods; Headphones\nSkis\nWings\nShoelaces; Laces\nScissors\nSalt and pepper; Salt and pepper shakers; Salt and Pepper; Salt and Pepper Shakers\nContact lenses; Contacts\nBinoculars\nCufflinks\nArms\nLegs\nDumbbells\nSpeakers\nSlippers\nPillows\nTickets\nParents\nJumper cables\nDrumsticks\nOars; Paddles\nKnees\nNostrils\nDoves; Lovebirds\nSunglasses\nJeans\nSandals\nFlip Flops; Flip-flops\nSneakers\nHigh Heels; Heels\nSki Poles\nSkates; Ice Skates\nRoller Skates\nRollerblades\nCrutches\nStilts\nHeadphones\nShorts\nUnderwear\nBoxers\nLeggings\nTights\nPajamas\nTweezers\nPliers\nTongs\nGoggles\nContacts; Contact Lenses\nHandcuffs\nBride and Groom\nCouple\nLips\nCheeks\nEyebrows\nElbows\nShoulders\nThumbs\nAnkles\nWrists\nHips\nEyelids\nBookends\nCurtains\nCymbals\nMaracas\nCastanets\nBallet Shoes\nSwim Fins; Flippers\nWalkie Talkies; Walkie-talkies\nKnitting Needles\nPom Poms; Pom-poms\nTwix\nKit Kat\nPopsicle\nPeanut Butter and Jelly\nMac and Cheese\nNunchucks; Nunchaku\nBoxing Gloves\nSuspenders\nOveralls\nClogs\nChromosomes\nElectrons\nShoulder Pads\nKnee Pads\nSwans\nLovebirds\nTango Dancers\nAnimals on Noah's Ark; Noah's Ark\nTonsils\nWindshield Wipers\nHeadlights\nPedals\nHandlebars\nTurtle Doves\nTennis Players\nCompasses\nShears\nClippers; Nail Clippers\nStockings\nKnee Socks\nEarmuffs\nMagnets\nSnowshoes\nMoccasins\nLoafers\nCleats\nCherries\nAces\nCards\nHorns\nAntlers\nAntennae\nTusks\nBatteries\nNightstands\nMama and Papa\nSpectacles\nSwimming Trunks\nCollarbones\nEar Plugs; Earplugs\nBongos; Bongo Drums\nShin Guards\nSaddlebags\nDentures\nBraids; Pigtails\nDimples\nBunny Ears\nTap Shoes\nSlacks\nKhakis\nShoe Inserts"},{"id":"furniture","cat":"Everyday Life","q":"Name a piece of furniture","level":1,"a":"Chair\nTable\nBed\nCouch\nSofa; Couch; Lounge\nDesk\nDresser\nBookshelf\nStool\nCabinet\nNightstand\nRecliner; Reclining chair; Lounger\nBench\nWardrobe\nFuton\nOttoman; Pouf; Pouffe; Hassock\nCoffee table\nBunk bed\nLoft Bed\nArmchair\nRocking chair; Rocker\nCrib; Cot\nHammock\nChest of drawers; Dresser\nBean bag\nLoveseat\nStudio couch; Day bed\nWater bed\nBaby bed; Baby's bed\nSettle; Settee\nHospital bed\nLower berth; Lower\nHigh table\nDinner table\nWorktable; Work table\nCard table\nBooth\nLove seat; Loveseat; Tete-a-tete; Vis-a-vis\nBox seat\nWindow seat\nMarriage bed\nCash bar\nSingle bed\nBreakfast table\nDouble bed\nTea table\nKitchen table\nWriting table; Escritoire; Secretaire\nCounter\nCot; Camp bed\nStraight chair; Side chair\nDeck chair; Beach chair\nCamp chair\nFighting chair\nChair of state\nEasy chair; Lounge chair; Overstuffed chair\nUpper berth; Upper\nPool table; Billiard table; Snooker table\nLectern; Reading desk\nMilk bar\nBuilt-in bed\nBerth; Built in bed\nWashstand; Wash-hand stand\nWet bar\nWall unit\nThrone\nMedicine chest; Medicine cabinet\nSpice Rack\nBath chair\nDressing table; Toilet table\nToilet seat\nTilt-top table; Tip-top table; Tip table\nCoat closet\nClothes closet; Clothespress\nLawn chair; Garden chair\nConference table; Council table; Council board\nMercy seat\nChina cabinet; China closet\nWheelchair\nAltar; Communion table; Lord's table\nWing chair\nBuffet; Sideboard\nSalad bar\nDrafting table; Drawing table\nOffice furniture\nBedroom furniture\nMorris chair\nMurphy bed\nMeat counter\nTable-tennis table; Ping-pong table; Pingpong table\nTable lamp\nReading lamp\nStudent lamp\nFloor lamp\nEntertainment center\nLawn furniture\nHighchair; Feeding chair\nDining table\nDining-room table\nDining-room furniture\nOperating table\nCradle\nReception desk\nTwin bed\nWorkbench; Work bench\nLab bench; Laboratory bench\nPew; Church bench\nPark bench\nFlat bench\nLadder-back; Ladder-back chair\nSnack bar; Snack counter\nPenalty box\nConsole table; Console\nFile cabinet; Filing cabinet\nSleeper\nYacht chair\nSoda fountain\nPier table\nPlatform bed\nFour-poster\nSofa bed\nPull-out Couch; Sleeper Sofa\nBarber chair\nDrop-leaf table\nCheckout; Checkout counter\nSushi bar\nMinibar; Cellaret\nBookcase\nStep stool\nMusic stool; Piano stool\nSheraton\nSleigh bed\nOyster bar\nCard index; Card catalog; Card catalogue\nVertical file\nGaming table\nCommissary\nFolding chair\nPlank-bed\nParsons table\nCredenza; Credence\nNotions counter\nSquab\nTablet-armed chair\nBassinet\nMilking stool\nWindsor chair\nPedestal table\nFootstool; Footrest; Ottoman; Tuffet\nPlatform rocker\nBoston rocker\nChaise longue; Chaise; Daybed\nChiffonier; Commode\nSectional\nChesterfield\nTrundle bed; Trundle; Truckle bed; Truckle\nSiege Perilous\nSettee\nSwivel chair\nArmoire\nDivan\nBedstead; Bedframe\nSickbed\nHighboy; Tallboy\nMotorized wheelchair\nCutty stool\nTrestle table\nDaybed; Divan bed\nBanquette\nLowboy\nTriclinium\nRefectory table\nKing Arthur's Round Table\nPlaten\nGueridon\nGateleg table\nTaboret; Tabouret\nCampstool\nShoofly\nEames chair\nMusnud\nCathedra; Bishop's throne\nFauteuil\nCaptain's chair\nPrie-dieu\nRolodex\nHallstand\nFitment\nEtagere\nCarrycot\nBar stool\nEnd table; Side table\nTV stand\nVanity\nChest\nHope chest\nHutch\nOffice chair\nGaming chair\nPatio furniture\nHeadboard\nMattress\nBox Spring\nShelf; Shelves\nCoat rack\nHat Rack\nShoe rack\nMirror\nLamp\nRug\nCurtains\nAccent chair\nWingback chair\nPapasan chair\nMassage Chair\nEgg chair\nDesk chair\nDining chair\nKitchen chair\nHigh chair\nBooster seat\nGlider\nPorch swing\nAdirondack chair\nBeach chair\nDirector's chair\nCanopy bed\nFour-poster bed\nWaterbed\nAir mattress\nChanging table\nToy chest; Toy box\nLoft\nPlaypen\nPicnic table\nFolding table\nStanding desk\nPodium\nEasel\nComputer desk\nSecretary desk\nGrandfather Clock\nRoll-top desk\nWriting desk\nKitchen island\nBar cart\nTea cart\nServing cart\nCurio cabinet\nDisplay case\nCupboard\nDog Bed\nCat Tree\nTrophy case\nMedia console\nTV cabinet\nMedicine cabinet\nLocker\nCubbies\nDresser drawers\nTallboy\nBookends\nMagazine rack\nUmbrella stand\nHall tree\nEntryway bench\nStorage bench\nBlanket chest\nTrunk\nPouf\nHassock\nTuffet\nBean bag chair\nFloor cushion\nChandelier\nCeiling fan\nRoom divider\nCoat stand\nPlant stand\nNesting tables\nTowel Rack\nClothes Rack\nFireplace\nMantle\nTV tray\nLap desk"}];
},
"cold.js": (module, require, __dirname, process) => {
module.exports = { attach: () => 0, on: () => false, find: () => undefined, row: () => null, rankFirst: () => 0, countFirst: () => 0, rankTag: () => 0, countTag: () => 0 };
},
"db.js": (module, require, __dirname, process) => {
module.exports = { getAnswerStats: () => ({ count: 0, total: 0 }), getTotal: () => 0, getTopAnswers: () => [], getLearned: () => null, recordAnswer() {}, notePending: () => 0, acceptLearned() {} };
},
"learn.js": (module, require, __dirname, process) => {
module.exports = { learnKeyOf: (q) => q.id, recordMiss() {}, canCheck: () => false };
},
"webcheck.js": (module, require, __dirname, process) => {
module.exports = {};
},
"ranked.js": (module, require, __dirname, process) => {
module.exports = { statsFor: () => { throw new Error('no ranks in the demo'); } };
},
"quality.js": (module, require, __dirname, process) => {
// Questions kept out of random play. They still load (so links, the Daily
// Dig, rare-answer counts and the answer bank are untouched), they just never
// get picked for a game.

// Map-name and scientific-name lists that pad the answer bank: nobody at a
// party can name "a US cemetery" or "a mollusk by its Latin name", so they
// only ever ended a round in silence.
const TOO_OBSCURE = [
  "us_buildings", "us_cemeteries", "us_churches", "us_coast", "us_dams", "us_hospitals", "us_locales",
  "us_mines", "us_parks", "us_rocks", "us_schools", "us_springs", "us_trails", "us_valleys", "us_wild",
  "sci_amphibians", "sci_animals", "sci_arachnids", "sci_birds", "sci_fish", "sci_fungi", "sci_insects",
  "sci_mammals", "sci_mollusks", "sci_plants", "sci_reptiles",
  "historical_markers", "nyc_restaurants", "recipes", "ultra_runners", "wine_labels",
];

// The same prompt asked by two topics (or a topic and another topic's subset).
// The fuller one stays; this one would only make a game repeat itself.
const DUPLICATES = [
  "musicians~band", "musicians~rapper", "musicians~rock", "body_parts~bone", "board_games~card",
  "historical_figures~explorer", "animals~farm", "animals~mammal", "animals~sea", "animals~africa",
  "animals~aus", "movies~horror", "movies~scifi", "movies~animated", "video_games~nintendo",
  "tv_shows~sitcom", "household_items~furniture", "household_items~bathroom", "household_items~bedroom",
  "drinks~soda", "sports~olympic", "rocks_minerals~gem", "space~moon",
  "sports_equipment", "bugs", "space_objects", "tv_networks", "chip_brands",
];

const HIDDEN = new Set([...TOO_OBSCURE, ...DUPLICATES]);

// True when a question (or the topic it belongs to) is kept out of games.
const hidden = (q) => HIDDEN.has(q.id) || HIDDEN.has(q.base);

module.exports = { HIDDEN, hidden };

},
"sequence.js": (module, require, __dirname, process) => {
// Picks questions deterministically from a seed, so a daily set or a challenge
// link gives every player exactly the same questions in the same order.
const { allQuestions } = require("./topics");
const { hidden } = require("./quality");

const LEVELS = ["Super easy", "Easy", "Medium", "Hard", "Very hard"];

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normOpts({ level = 3, cats = [] } = {}) {
  const lvl = Math.max(1, Math.min(5, Number(level) || 3));
  const catList = (Array.isArray(cats) ? cats : String(cats || "").split(","))
    .map((c) => String(c).trim())
    .filter(Boolean)
    .sort();
  return { level: lvl, cats: catList };
}

function poolFor(opts) {
  return allQuestions.filter((q) => {
    if (hidden(q)) return false;
    if (opts.cats.length && !opts.cats.includes(q.category)) return false;
    if (q.kind === "letter") {
      // Letter rounds are a seasoning, not the meal: skip them on the
      // easiest setting and drop the ones with too few answers to be fun.
      if (opts.level === 1) return false;
      if (q.total !== undefined && q.total < 25) return false;
    }
    return true;
  });
}

// Target question level for the k-th question at a difficulty setting.
function targetLevel(difficulty, k) {
  const start = [1, 1.5, 2, 3, 4][difficulty - 1];
  const ramp = [0.06, 0.08, 0.1, 0.1, 0.08][difficulty - 1];
  const cap = [2, 3, 4, 5, 5][difficulty - 1];
  return Math.min(cap, start + k * ramp);
}

const cache = new Map();

function buildSequence(seed, count, rawOpts) {
  const opts = normOpts(rawOpts);
  const cacheKey = `${seed}|${opts.level}|${opts.cats.join(",")}`;
  let entry = cache.get(cacheKey);
  if (entry && entry.ids.length >= count) return entry.ids.slice(0, count);

  const pool = poolFor(opts);
  if (!pool.length) return [];
  if (!entry) {
    entry = { ids: [], rng: mulberry32(hashString(cacheKey)) };
    cache.set(cacheKey, entry);
    if (cache.size > 500) cache.delete(cache.keys().next().value);
  }

  while (entry.ids.length < count) entry.ids.push(pickNext(entry, pool, opts));
  return entry.ids.slice(0, count);
}

// Picks the next question id for a sequence state { ids, rng }.
function pickNext(entry, pool, opts, avoid) {
  const k = entry.ids.length;
  const recent = entry.ids.slice(-8).map((id) => byId.get(id).group);
  const recentCats = entry.ids.slice(-2).map((id) => byId.get(id).category);
  const target = targetLevel(opts.level, k);
  const cap = [2, 3, 4, 5, 5][opts.level - 1];
  const fits = (q) => !recent.includes(q.group) && q.level <= cap && Math.abs(q.level - target) <= 1.01;
  let candidates = pool.filter(fits);
  // Skip topics these players saw in earlier games. "avoid" maps a topic
  // base to how recently it was seen (0 = most recent). When that leaves
  // too little, only the most recent half stays off-limits, and so on.
  if (avoid && avoid.size) {
    let keep = avoid.size;
    while (keep > 0) {
      const left = candidates.filter((q) => !(avoid.get(q.base) < keep));
      if (new Set(left.map((q) => q.base)).size >= 4) { candidates = left; break; }
      keep = Math.floor(keep / 2);
    }
  }
  if (candidates.length > 20 && opts.cats.length !== 1) {
    const varied = candidates.filter((q) => !recentCats.includes(q.category));
    if (varied.length > 10) candidates = varied;
  }
  if (!candidates.length) candidates = pool.filter((q) => !recent.includes(q.group));
  // A tiny category  fills out with the rest.
  if (!candidates.length) candidates = allQuestions.filter((q) => !hidden(q) && !recent.includes(q.group) && q.level <= cap && Math.abs(q.level - target) <= 1.01);
  if (!candidates.length) candidates = pool;

  // About a third of picks come from the crowd-pleasers ("ooh, I might know
  // that" prompts everyone can play), when one fits.
  // They suit every difficulty, since the rarity of an answer is the
  // challenge, so they skip the level window.
  const popShare = [0.45, 0.42, 0.38, 0.28, 0.15][opts.level - 1];
  if (entry.rng() < popShare) {
    const popular = pool.filter((q) => q.pop && !recent.includes(q.group) &&
      !recentCats.includes(q.category) && !(avoid && avoid.get(q.base) < 30));
    if (popular.length) candidates = popular;
  }

  // Two steps so big topics with many letter variants don't crowd out the
  // rest: first pick a topic, then pick which form of it to ask.
  // Families of generated topics (every "rhymes with" prompt, say) share one
  // slot, so word games stay a treat rather than taking over.
  const byGroup = new Map();
  for (const q of candidates) {
    if (!byGroup.has(q.group)) byGroup.set(q.group, new Set());
    byGroup.get(q.group).add(q.base);
  }
  const groupBase = new Map();
  for (const [g, set] of byGroup) {
    const list = [...set];
    groupBase.set(g, list[Math.floor(entry.rng() * list.length)]);
  }
  const byBase = new Map();
  for (const q of candidates) {
    if (groupBase.get(q.group) !== q.base) continue;
    if (!byBase.has(q.base)) byBase.set(q.base, []);
    byBase.get(q.base).push(q);
  }
  const bases = [...byBase.keys()];
  const baseWeights = bases.map((b) => {
    const best = Math.min(...byBase.get(b).map((q) => Math.abs(q.level - target)));
    // A topic that can only be asked as a letter round is rarely picked.
    const onlyLetters = byBase.get(b).every((q) => q.kind === "letter");
    return (1.6 - Math.min(1.5, best)) * (onlyLetters ? 0.12 : 1);
  });
  const base = bases[weightedIndex(entry.rng, baseWeights)];
  let forms = byBase.get(base);
  // Only about one in twelve picks becomes a "starts with X" round.
  const plain = forms.filter((q) => q.kind !== "letter");
  if (plain.length && plain.length < forms.length && entry.rng() >= 0.08) forms = plain;
  const kindShare = { base: 5, tag: 2, letter: 0.45 };
  const kindCounts = {};
  for (const q of forms) kindCounts[q.kind] = (kindCounts[q.kind] || 0) + 1;
  const formWeights = forms.map((q) => {
    const closeness = 1.6 - Math.min(1.5, Math.abs(q.level - target));
    return (kindShare[q.kind] / kindCounts[q.kind]) * closeness;
  });
  return forms[weightedIndex(entry.rng, formWeights)].id;
}

function weightedIndex(rng, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  let r = rng() * sum;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

const byId = new Map(allQuestions.map((q) => [q.id, q]));

function questionAt(seed, index, opts) {
  const ids = buildSequence(seed, index + 1, opts);
  return byId.get(ids[index]) || null;
}

function randomSeed() {
  return Math.random().toString(36).slice(2, 10);
}

module.exports = { LEVELS, pickNext, poolFor, buildSequence, questionAt, randomSeed, normOpts, hashString, mulberry32 };

},
"rooms.js": (module, require, __dirname, process) => {
// Live multiplayer rooms: everyone gets lives, wrong guesses are free while the
// clock runs, running out of time costs a life, and the last player standing wins.
const { judge, topAnswers, deepCuts } = require("./scoring");
const { pickNext, poolFor, normOpts, randomSeed, hashString, mulberry32 } = require("./sequence");
const webcheck = require("./webcheck");
const learn = require("./learn");
const topics = require("./topics");

const MAX_PLAYERS = 60;
const REVEAL_MS = 0; // reveals wait for players now (see readyUp)
// How long a dropped player keeps their seat (and keeps counting as "in the
// round") before the server treats them as gone. Covers page reloads, a phone
// locking for a moment, or a wifi blip without ending anyone's round early.
const DISCONNECT_GRACE_MS = 15000;
const MAX_ROUNDS = 250;
const HOST_SKIP_MS = 12000;

/** @type {Map<string, any>} */
const rooms = new Map();

function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
  let code;
  do {
    code = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
  } while (rooms.has(code));
  return code;
}

function cleanName(name, fallback) {
  return (typeof name === "string" ? name : "").replace(/\s+/g, " ").trim().slice(0, 18) || fallback;
}

function cleanSettings(s = {}, prev = {}) {
  const timer = Math.round(Number(s.timer ?? prev.timer ?? 15));
  const level = Math.round(Number(s.level ?? prev.level ?? 3));
  const lives = Math.round(Number(s.lives ?? prev.lives ?? 3));
  const cats = Array.isArray(s.cats) ? s.cats.map(String).slice(0, 20) : prev.cats || [];
  // Question limit: 0 means play until one player is left.
  const rawRounds = Math.round(Number(s.rounds ?? prev.rounds ?? 10));
  const rounds = rawRounds > 0 ? Math.max(3, Math.min(100, rawRounds)) : 0;
  const mode = (s.mode ?? prev.mode) === "turns" ? "turns" : "classic";
  const listed = !!(s.listed ?? prev.listed ?? false);
  // Ranked rooms play one fixed format so every ranked game is comparable.
  const ranked = !!(s.ranked ?? prev.ranked ?? false);
  if (ranked) return { mode: "classic", listed, ranked, rounds: 10, timer: 15, level: 3, lives: 3, cats: [] };
  return {
    ranked: false,
    mode,
    listed,
    rounds,
    timer: Math.max(3, Math.min(60, timer || 15)),
    level: Math.max(1, Math.min(5, level || 3)),
    lives: Math.max(1, Math.min(5, lives || 3)),
    cats,
  };
}

function newPlayer(token, socket, name, fallback) {
  return {
    token,
    id: socket.id,
    name: cleanName(name, fallback),
    score: 0,
    lives: 0,
    alive: false,
    connected: true,
    graceTimer: null,
    bestTier: -1,
    seen: [], // topic bases this device played before, oldest first
    rankId: null, // the device's long-lived player id, for ranked games
    played: 0, // questions played this game (for ranked scaling)
  };
}

function publicPlayerList(room) {
  return [...room.players.values()].map((p) => ({
    id: p.token,
    name: p.name,
    score: p.score,
    lives: p.lives,
    alive: p.alive,
    late: !!p.late,
    connected: p.connected,
    answered: room.state === "question" ? room.locked.has(p.token) : false,
  }));
}

function attach(socket, room, token) {
  socket.join(room.code);
  socket.data.playerToken = token;
  socket.data.roomCode = room.code;
}

function createRoom(socket, name, token, settings) {
  const code = makeCode();
  const room = {
    code,
    hostToken: token,
    players: new Map(),
    state: "lobby",
    round: 0,
    settings: cleanSettings(settings),
    seed: null,
    question: null,
    locked: new Map(),
    wrongCounts: new Map(),
    timer: null,
    startedWith: 0,
    lastReveal: null,
    lastFinal: null,
    played: [], // topic bases asked in this room, oldest first, across games
  };
  room.players.set(token, newPlayer(token, socket, name, "Host"));
  rooms.set(code, room);
  attach(socket, room, token);
  return room;
}

// After a server restart (every deploy, or a crash) rooms are gone from
// memory. The first player to reconnect sends the last room state they saw,
// and the room is rebuilt from it: same code, same players, scores and lives.
// A game in progress picks up with a fresh question a few seconds later.
function restoreRoom(io, socket, token, name, snap) {
  if (!snap || typeof snap !== "object") return { error: "Nothing to restore." };
  const code = String(snap.code || "").toUpperCase();
  if (!/^[A-Z2-9]{4}$/.test(code)) return { error: "Bad room code." };
  if (rooms.has(code)) return { exists: true, code };
  const list = Array.isArray(snap.players) ? snap.players.slice(0, MAX_PLAYERS) : [];
  if (!list.some((p) => p && String(p.id) === token)) return { error: "You weren't in that room." };
  const midGame = snap.state === "question" || snap.state === "reveal";
  const room = {
    code,
    hostToken: list.some((p) => String(p.id) === String(snap.hostId)) ? String(snap.hostId) : token,
    players: new Map(),
    state: midGame ? "reveal" : "lobby",
    round: midGame ? Math.max(0, Math.min(MAX_ROUNDS - 1, Math.round(Number(snap.round) || 0))) : 0,
    settings: cleanSettings(snap.settings || {}),
    seed: null,
    question: null,
    locked: new Map(),
    wrongCounts: new Map(),
    timer: null,
    startedWith: 0,
    lastReveal: null,
    lastFinal: null,
    played: [],
    restored: true,
  };
  for (const p of list) {
    const t = String(p.id || "");
    if (!t || room.players.has(t)) continue;
    const pl = newPlayer(t, socket, t === token ? name || p.name : p.name, "Player");
    pl.connected = t === token;
    pl.id = t === token ? socket.id : null;
    pl.score = Math.max(0, Math.min(1e7, Math.round(Number(p.score) || 0)));
    pl.lives = Math.max(0, Math.min(5, Math.round(Number(p.lives) || 0)));
    pl.alive = midGame ? !!p.alive : false;
    room.players.set(t, pl);
    if (!pl.connected) {
      // Anyone who doesn't come back within the grace period is let go.
      pl.graceTimer = setTimeout(() => {
        pl.graceTimer = null;
        if (rooms.get(code) === room && !pl.connected) removePlayer(io, room, t, { explicit: false });
      }, DISCONNECT_GRACE_MS * 2);
    }
  }
  rooms.set(code, room);
  attach(socket, room, token);
  if (midGame) {
    const opts = { level: room.settings.level, cats: room.settings.cats };
    room.seed = randomSeed();
    room.pool = poolFor(normOpts(opts));
    room.seq = { ids: [], rng: mulberry32(hashString(room.seed)) };
    room.avoid = buildAvoid(room);
    room.startedWith = room.players.size;
    room.timer = setTimeout(() => nextRound(io, room), 4000);
  }
  return { room, code };
}

function joinRoom(socket, code, name, token) {
  const room = rooms.get(code);
  if (!room) return { error: "Room not found. Check the code." };

  const existing = room.players.get(token);
  if (existing) {
    // Reconnect: same browser/token rejoining (page reload, dropped wifi, etc).
    clearTimeout(existing.graceTimer);
    existing.graceTimer = null;
    existing.id = socket.id;
    existing.connected = true;
    attach(socket, room, token);
    return { room, rejoined: true };
  }

  if (room.players.size >= MAX_PLAYERS) return { error: "Room is full." };
  // Joining mid-game is allowed: you watch the current question and jump in,
  // with full lives, when the next one starts.
  const p = newPlayer(token, socket, name, "Player");
  if (room.state !== "lobby" && room.state !== "final") p.late = true;
  room.players.set(token, p);
  attach(socket, room, token);
  return { room, spectating: room.state !== "lobby" && room.state !== "final" };
}

function leaveRoom(io, socket, code, { explicit } = {}) {
  const room = rooms.get(code);
  if (!room) return;
  const token = socket.data.playerToken;
  const player = room.players.get(token);
  if (!player) return;

  if (!explicit) {
    // A reload opens the new connection before the old one's disconnect
    // arrives. If this seat already belongs to a newer socket, this is that
    // stale disconnect: ignore it, or the reconnected player would be marked
    // offline for the rest of the game and skipped every round.
    if (player.id !== socket.id) return;

    // Hold the seat for a grace period instead of dropping it straight away.
    // The player still counts toward "everyone answered" until it runs out.
    clearTimeout(player.graceTimer);
    player.graceTimer = setTimeout(() => {
      player.graceTimer = null;
      if (rooms.get(code) !== room || player.id !== socket.id) return;
      removePlayer(io, room, token, { explicit: false });
    }, DISCONNECT_GRACE_MS);
    return;
  }

  clearTimeout(player.graceTimer);
  player.graceTimer = null;
  removePlayer(io, room, token, { explicit: true });
}

function removePlayer(io, room, token, { explicit }) {
  const code = room.code;
  const player = room.players.get(token);
  if (!player) return;

  if (room.state === "lobby" || room.state === "final" || explicit) {
    room.players.delete(token);
  } else {
    player.connected = false; // keep score and lives so they can come back mid-game
  }

  if (token === room.hostToken) {
    const next = [...room.players.values()].find((p) => p.connected && p.token !== token);
    if (next) {
      room.hostToken = next.token;
    } else {
      clearTimeout(room.timer);
      rooms.delete(code);
      io.to(code).emit("room:closed", { reason: "Everyone left the room." });
      return;
    }
  }

  if (![...room.players.values()].some((p) => p.connected)) {
    clearTimeout(room.timer);
    rooms.delete(code);
    return;
  }

  broadcastState(io, room);
  if (room.state === "question") maybeEndRound(io, room);
  if (room.state === "reveal") { emitReady(io, room); checkReady(io, room); }
}

function stateFor(room) {
  return {
    code: room.code,
    hostId: room.hostToken,
    state: room.state,
    round: room.round,
    settings: room.settings,
    players: publicPlayerList(room),
  };
}

function broadcastState(io, room) {
  io.to(room.code).emit("room:state", stateFor(room));
}

function updateSettings(io, socket, code, settings) {
  const room = rooms.get(code);
  if (!room) return { error: "Room not found." };
  if (socket.data.playerToken !== room.hostToken) return { error: "Only the host can change settings." };
  if (room.state !== "lobby" && room.state !== "final") {
    // Mid-game the host can still change the time per question; it applies
    // from the next question.
    if (settings.timer == null) return { error: "Game in progress." };
    room.settings = cleanSettings({ timer: settings.timer }, room.settings);
    broadcastState(io, room);
    return {};
  }
  room.settings = cleanSettings(settings, room.settings);
  broadcastState(io, room);
  return {};
}

function startGame(io, socket, code) {
  const room = rooms.get(code);
  if (!room) return { error: "Room not found." };
  if (socket.data.playerToken !== room.hostToken) return { error: "Only the host can start the game." };
  if (room.state === "question" || room.state === "reveal") return { error: "Already running." };

  const opts = { level: room.settings.level, cats: room.settings.cats };
  room.seed = randomSeed();
  room.pool = poolFor(normOpts(opts));
  if (!room.pool.length) return { error: "No questions for those topics." };
  room.seq = { ids: [], rng: mulberry32(hashString(room.seed)) };
  room.avoid = buildAvoid(room);

  // Drop anyone who left while on the final screen, reset everyone else.
  for (const [t, p] of room.players) {
    if (!p.connected) {
      room.players.delete(t);
      continue;
    }
    p.score = 0;
    p.lives = room.settings.lives;
    p.alive = true;
    p.late = false;
    p.bestTier = -1;
    p.played = 0;
  }
  room.rankedDone = false;
  room.startedWith = room.players.size;
  room.round = 0;
  room.lastReveal = null;
  room.lastFinal = null;
  nextRound(io, room);
  return {};
}

// Topics to steer away from: ones this room already played and ones any
// player's device remembers. Value = recency rank, 0 = most recent.
function buildAvoid(room) {
  const lists = [room.played, ...[...room.players.values()].map((p) => p.seen || [])];
  const avoid = new Map();
  for (const list of lists) {
    for (let i = list.length - 1, rank = 0; i >= 0; i--, rank++) {
      const prev = avoid.get(list[i]);
      if (prev === undefined || rank < prev) avoid.set(list[i], rank);
    }
  }
  return avoid;
}

function setSeen(room, token, seen) {
  const p = room && room.players.get(token);
  if (!p || !Array.isArray(seen)) return;
  p.seen = seen.filter((x) => typeof x === "string" && x.length <= 80).slice(-400);
}

function roundDuration(room) {
  // Clocks tighten as the game goes on, down to 60% of the host's setting.
  const base = room.settings.timer * 1000;
  const factor = Math.max(0.6, 1 - 0.025 * (room.round - 1));
  return Math.max(3000, Math.round(base * factor));
}

function questionPayload(room) {
  const q = room.question;
  return {
    round: room.round,
    category: q.category,
    prompt: q.prompt,
    level: q.level,
    kind: q.kind,
    topic: q.base,
    durationMs: room.roundDurationMs,
    remainingMs: Math.max(0, room.roundEndsAt - Date.now()),
    mode: room.settings.mode,
    turn: room.turn ? turnPayload(room) : null,
  };
}

// ---- Hot Seat (turns) mode ----
// Everyone shares one prompt and takes turns. Each answer can only be used
// once, so the easy ones go fast and later turns need deeper cuts. Freezing
// until your clock runs out costs a life and passes the turn.
function turnPayload(room) {
  const t = room.turn;
  const cur = t.order[t.idx];
  return {
    playerId: cur || null,
    name: (cur && room.players.get(cur)?.name) || "",
    turnNo: t.taken + 1,
    maxTurns: t.maxTurns,
    durationMs: t.durationMs,
    remainingMs: Math.max(0, t.endsAt - Date.now()),
    claimed: t.claimed.map(({ key, ...c }) => c),
  };
}

function turnLaps(n) {
  return n <= 2 ? 4 : n <= 3 ? 3 : n <= 6 ? 2 : 1;
}

function startTurns(io, room) {
  const order = [...room.players.values()].filter((p) => p.alive && p.connected).map((p) => p.token);
  // Rotate who goes first each round so nobody always gets the easy pick.
  const shift = order.length ? (room.round - 1) % order.length : 0;
  const rotated = order.slice(shift).concat(order.slice(0, shift));
  room.turn = { order: rotated, idx: 0, taken: 0, maxTurns: rotated.length * turnLaps(rotated.length), claimed: [], keys: new Set(), points: new Map(), lost: new Map(), durationMs: room.settings.timer * 1000, endsAt: 0 };
  beginTurn(io, room, false); // the question payload carries the first turn
}

function beginTurn(io, room, emit = true) {
  const t = room.turn;
  t.durationMs = room.settings.timer * 1000;
  t.endsAt = Date.now() + t.durationMs;
  room.wrongCounts = new Map();
  clearTimeout(room.timer);
  room.timer = setTimeout(() => turnTimeout(io, room), t.durationMs + 300);
  if (emit) io.to(room.code).emit("room:turn", turnPayload(room));
}

function turnTimeout(io, room) {
  if (room.state !== "question" || !room.turn) return;
  const t = room.turn;
  const token = t.order[t.idx];
  if (holdForWeb(room, token, t.endsAt)) {
    room.timer = setTimeout(() => turnTimeout(io, room), 250);
    return;
  }
  const p = room.players.get(token);
  if (p && p.alive) {
    p.lives -= 1;
    t.lost.set(token, (t.lost.get(token) || 0) + 1);
    if (p.lives <= 0) { p.lives = 0; p.alive = false; }
    const miss = { playerId: token, name: p.name, display: null, tier: -1, points: 0, out: !p.alive };
    t.claimed.push(miss);
    io.to(room.code).emit("room:claim", miss);
  }
  advanceTurn(io, room);
}

function advanceTurn(io, room) {
  const t = room.turn;
  t.taken += 1;
  broadcastState(io, room);
  const alive = [...room.players.values()].filter((p) => p.alive && p.connected);
  const enough = room.startedWith >= 2 ? alive.length <= 1 : alive.length === 0;
  if (t.taken >= t.maxTurns || enough) {
    clearTimeout(room.timer);
    room.timer = setTimeout(() => revealRound(io, room), 900);
    return;
  }
  // Next seat that's still in and still here.
  for (let k = 1; k <= t.order.length; k++) {
    const i = (t.idx + k) % t.order.length;
    const p = room.players.get(t.order[i]);
    if (p && p.alive && p.connected) { t.idx = i; break; }
  }
  beginTurn(io, room);
}

function guessTurn(io, room, token, player, answer, allowWeb, forceMiss, viaWeb, at = Date.now()) {
  const t = room.turn;
  if (t.order[t.idx] !== token) return { error: "Hold on, it's not your turn yet." };
  if (at > t.endsAt + 400) return { error: "Time's up." };
  const verdict = forceMiss ? { ok: false, reason: "not_on_list" } : judge(room.question, answer, token, { record: false });
  if (!verdict.ok && allowWeb && verdict.reason === "not_on_list" && learn.canCheck(room.question)) {
    return { needsWeb: true, question: room.question };
  }
  if (verdict.ok && t.keys.has(verdict.answerKey)) {
    const by = t.claimed.find((c) => c.key === verdict.answerKey);
    io.to(room.code).emit("room:attempt", { playerId: token, taken: verdict.display });
    return { ok: false, reason: "taken", display: verdict.display, by: by ? by.name : "" };
  }
  if (!verdict.ok) {
    room.wrongCounts.set(token, (room.wrongCounts.get(token) || 0) + 1);
    io.to(room.code).emit("room:attempt", { playerId: token, wrong: room.wrongCounts.get(token) });
    return { ok: false, reason: verdict.reason };
  }
  judge(room.question, verdict.display, token, { record: true, learn: false });
  const left = Math.max(0, t.endsAt - Date.now());
  const points = Math.round(verdict.points * (1 + 0.2 * (left / t.durationMs)));
  player.score += points;
  player.bestTier = Math.max(player.bestTier, verdict.tier);
  t.keys.add(verdict.answerKey);
  t.points.set(token, (t.points.get(token) || 0) + points);
  const claim = { playerId: token, name: player.name, display: verdict.display, tier: verdict.tier, points, key: verdict.answerKey, web: !!viaWeb };
  t.claimed.push(claim);
  io.to(room.code).emit("room:claim", { ...claim, key: undefined });
  clearTimeout(room.timer);
  advanceTurn(io, room);
  return { ok: true, result: { display: verdict.display, tier: verdict.tier, points, typed: verdict.corrected ? verdict.typed : null, web: !!viaWeb, turns: true } };
}

function turnResults(room) {
  const t = room.turn;
  const results = [];
  for (const p of room.players.values()) {
    if (!t.order.includes(p.token)) continue;
    const mine = t.claimed.filter((c) => c.playerId === p.token && c.display);
    const best = mine.slice().sort((a, b) => b.tier - a.tier)[0];
    const lost = t.lost.get(p.token) || 0;
    results.push({
      playerId: p.token,
      name: p.name,
      display: mine.length ? mine.map((c) => c.display).join(", ") : null,
      tier: best ? best.tier : -1,
      points: t.points.get(p.token) || 0,
      jinx: false,
      ms: 0,
      lostLife: lost > 0,
      lives: p.lives,
      out: !p.alive && lost > 0,
    });
  }
  return results.sort((a, b) => b.points - a.points);
}

function nextRound(io, room) {
  room.round += 1;
  if (room.round > MAX_ROUNDS) return endGame(io, room);
  const id = pickNext(room.seq, room.pool, normOpts({ level: room.settings.level, cats: room.settings.cats }), room.avoid);
  const q = id && topics.getQuestion(id);
  if (!q) return endGame(io, room);
  room.seq.ids.push(id);
  room.avoid.set(q.base, -1); // never the same topic twice in one game
  room.played.push(q.base);
  if (room.played.length > 400) room.played.splice(0, room.played.length - 400);
  room.question = q;
  for (const p of room.players.values()) {
    if (p.late && p.connected) { p.late = false; p.alive = true; p.lives = room.settings.lives; }
  }
  room.locked = new Map();
  room.wrongCounts = new Map();
  room.state = "question";
  room.roundDurationMs = roundDuration(room);
  room.roundStartedAt = Date.now();
  room.roundEndsAt = room.roundStartedAt + room.roundDurationMs;

  room.turn = null;
  if (room.settings.mode === "turns") {
    room.roundDurationMs = room.settings.timer * 1000;
    room.roundEndsAt = room.roundStartedAt + room.roundDurationMs;
    startTurns(io, room);
    broadcastState(io, room);
    io.to(room.code).emit("room:question", questionPayload(room));
    return;
  }

  broadcastState(io, room);
  io.to(room.code).emit("room:question", questionPayload(room));

  clearTimeout(room.timer);
  room.timer = setTimeout(() => revealRound(io, room), room.roundDurationMs + 250);
}

// How long the round's end waits for an online answer check that started in
// time, so a slow lookup on school wifi doesn't throw away a good answer.
const WEB_GRACE_MS = 5000;

async function guess(io, socket, code, answer) {
  const at = Date.now(); // when the guess arrived: the deadline is judged on this
  const first = guessNow(io, socket, code, answer, true, false, false, at);
  if (!first.needsWeb) return first;
  // Not on the list: check it online, then try again. The round holds its
  // ending for a few seconds while the check runs (see holdForWeb).
  const room = rooms.get(code);
  if (!room) return { error: "No active question." };
  const token = socket.data.playerToken;
  room.webPending = room.webPending || new Map();
  room.webPending.set(token, (room.webPending.get(token) || 0) + 1);
  let w = { ok: false };
  try { w = await learn.check(first.question, answer); } catch (_) { w = { ok: false }; }
  const left = (room.webPending.get(token) || 1) - 1;
  if (left > 0) room.webPending.set(token, left); else room.webPending.delete(token);
  if (w.ok && room.question === first.question) return guessNow(io, socket, code, answer, false, false, true, at);
  return guessNow(io, socket, code, answer, false, true, false, at);
}

// True when the round (or turn) should wait a moment longer because an online
// check is still running for a guess that came in before the clock ran out.
function holdForWeb(room, token, endsAt) {
  if (!room.webPending || !room.webPending.size) return false;
  if (Date.now() > endsAt + WEB_GRACE_MS) return false;
  return token ? room.webPending.has(token) : true;
}

function guessNow(io, socket, code, answer, allowWeb, forceMiss, viaWeb, at = Date.now()) {
  const room = rooms.get(code);
  if (!room || room.state !== "question") return { error: "No active question." };
  const token = socket.data.playerToken;
  const player = room.players.get(token);
  if (!player) return { error: "You're not in this room." };
  if (!player.alive) return { error: "You're out this game. Watch and cheer!" };
  if (room.turn) return guessTurn(io, room, token, player, answer, allowWeb, forceMiss, viaWeb, at);
  // A resend after a dropped reply: hand back the answer that already locked.
  const had = room.locked.get(token);
  if (had) return { ok: true, result: { display: had.display, tier: had.tier, points: had.points, typed: had.corrected ? had.typed : null, web: false, again: true } };
  if (at > room.roundEndsAt + 400) return { error: "Time's up." };

  const verdict = forceMiss ? { ok: false, reason: "not_on_list" } : judge(room.question, answer, token, { record: false });
  if (!verdict.ok && allowWeb && verdict.reason === "not_on_list" && learn.canCheck(room.question)) {
    return { needsWeb: true, question: room.question };
  }
  if (!verdict.ok) {
    room.wrongCounts.set(token, (room.wrongCounts.get(token) || 0) + 1);
    io.to(room.code).emit("room:attempt", { playerId: token, wrong: room.wrongCounts.get(token) });
    return { ok: false, reason: verdict.reason };
  }

  const ms = Date.now() - room.roundStartedAt;
  const lock = { ...verdict, ms };
  room.locked.set(token, lock);
  // Everyone sees THAT you locked in (and how fast), never WHAT: answers stay
  // secret until the reveal, so nobody can copy or dodge a jinx.
  io.to(room.code).emit("room:feed", { playerId: token, name: player.name, ms });
  broadcastState(io, room);
  maybeEndRound(io, room);
  return { ok: true, result: { display: verdict.display, tier: verdict.tier, points: verdict.points, typed: verdict.corrected ? verdict.typed : null, web: !!viaWeb } };
}

function maybeEndRound(io, room) {
  if (room.state !== "question") return;
  if (room.turn) {
    const cur = room.players.get(room.turn.order[room.turn.idx]);
    if (!cur || !cur.alive || !cur.connected) { clearTimeout(room.timer); advanceTurn(io, room); }
    return;
  }
  const waitingOn = [...room.players.values()].filter((p) => p.alive && p.connected && !room.locked.has(p.token));
  const anyoneAlive = [...room.players.values()].some((p) => p.alive && p.connected);
  if (anyoneAlive && waitingOn.length === 0) {
    clearTimeout(room.timer);
    // A short beat so the last answer's animation can land before the reveal.
    room.timer = setTimeout(() => revealRound(io, room), 700);
  }
}

function revealRound(io, room) {
  if (room.state !== "question") return;
  if (!room.turn && holdForWeb(room, null, room.roundEndsAt)) {
    clearTimeout(room.timer);
    room.timer = setTimeout(() => revealRound(io, room), 250);
    return;
  }
  room.state = "reveal";
  clearTimeout(room.timer);

  // Record the locked answers for crowd rarity now that the round is over.
  const keyCounts = new Map();
  for (const lock of room.locked.values()) {
    keyCounts.set(lock.answerKey, (keyCounts.get(lock.answerKey) || 0) + 1);
  }
  for (const [token, lock] of room.locked) {
    judge(room.question, lock.display, token, { record: true, learn: false });
  }

  const results = room.turn ? turnResults(room) : [];
  for (const p of room.turn ? [] : room.players.values()) {
    if (!p.alive) continue;
    p.played = (p.played || 0) + 1;
    const lock = room.locked.get(p.token);
    if (lock) {
      const jinx = keyCounts.get(lock.answerKey) > 1;
      // Speed bonus: up to +20% for a fast answer.
      const speed = Math.max(0, 1 - lock.ms / room.roundDurationMs);
      let points = Math.round(lock.points * (1 + 0.2 * speed));
      if (jinx) points = Math.round(points / 2);
      p.score += points;
      p.bestTier = Math.max(p.bestTier, lock.tier);
      results.push({
        playerId: p.token,
        name: p.name,
        display: lock.display,
        tier: lock.tier,
        points,
        jinx,
        ms: lock.ms,
        lostLife: false,
        lives: p.lives,
      });
    } else {
      p.lives -= 1;
      if (p.lives <= 0) {
        p.lives = 0;
        p.alive = false;
      }
      results.push({
        playerId: p.token,
        name: p.name,
        display: null,
        tier: -1,
        points: 0,
        jinx: false,
        lostLife: true,
        lives: p.lives,
        out: !p.alive,
      });
    }
  }
  results.sort((a, b) => b.points - a.points || a.ms - b.ms);

  const aliveCount = [...room.players.values()].filter((p) => p.alive).length;
  const outOfQuestions = room.settings.rounds > 0 && room.round >= room.settings.rounds;
  const isFinal = outOfQuestions || (room.startedWith >= 2 ? aliveCount <= 1 : aliveCount === 0);
  const shown = room.turn ? room.turn.claimed.filter((c) => c.display).map((c) => c.display) : results.filter((r) => r.display).map((r) => r.display);

  room.lastReveal = {
    round: room.round,
    prompt: room.question.prompt,
    results,
    topAnswers: topAnswers(room.question, 5),
    deepCuts: deepCuts(room.question, 3, shown),
    mode: room.settings.mode,
    claimed: room.turn ? room.turn.claimed.map(({ key, ...c }) => c) : null,
    players: publicPlayerList(room),
    isFinal,
    revealMs: REVEAL_MS,
  };
  broadcastState(io, room);
  io.to(room.code).emit("room:reveal", room.lastReveal);

  // No auto-advance: everyone presses Next (or Enter/Space) when they're done
  // looking, and the host can start without waiting for stragglers.
  room.ready = new Set();
  room.revealedAt = Date.now();
  emitReady(io, room);
}

function readyNeeded(room) {
  return [...room.players.values()].filter((p) => p.connected).map((p) => p.token);
}
function emitReady(io, room) {
  const need = readyNeeded(room);
  io.to(room.code).emit("room:readyState", { round: room.round, ready: need.filter((t) => room.ready && room.ready.has(t)), total: need.length });
}
function checkReady(io, room) {
  if (room.state !== "reveal" || !room.ready) return;
  const need = readyNeeded(room);
  if (need.length && need.every((t) => room.ready.has(t))) {
    clearTimeout(room.timer);
    if (room.lastReveal && room.lastReveal.isFinal) endGame(io, room);
    else nextRound(io, room);
  }
}
function readyUp(io, socket, code) {
  const room = rooms.get(code);
  if (!room || room.state !== "reveal") return;
  const token = socket.data.playerToken;
  if (!room.players.has(token)) return;
  if (!room.ready) room.ready = new Set();
  room.ready.add(token);
  emitReady(io, room);
  checkReady(io, room);
}

function advanceNow(io, socket, code) {
  const room = rooms.get(code);
  if (!room || socket.data.playerToken !== room.hostToken) return;
  if (room.state !== "reveal") return;
  // The host can only skip stragglers after they've had a fair look at the results.
  if (Date.now() - (room.revealedAt || 0) < HOST_SKIP_MS) return;
  clearTimeout(room.timer);
  if (room.lastReveal && room.lastReveal.isFinal) endGame(io, room);
  else nextRound(io, room);
}

function endGame(io, room) {
  clearTimeout(room.timer);
  room.state = "final";
  const standings = [...room.players.values()]
    .map((p) => ({
      id: p.token,
      name: p.name,
      score: p.score,
      lives: p.lives,
      alive: p.alive,
      bestTier: p.bestTier,
    }))
    .sort((a, b) => Number(b.alive) - Number(a.alive) || b.score - a.score);
  room.lastFinal = { standings, winner: standings[0] || null, rounds: room.round, ranked: !!room.settings.ranked };
  broadcastState(io, room);
  io.to(room.code).emit("room:final", room.lastFinal);
  recordRanked(io, room);
}

// A ranked room with at least two players counts as a ranked dig for everyone
// who played 3 or more questions. Each player gets their own result privately.
function recordRanked(io, room) {
  if (!room.settings.ranked || room.rankedDone || room.startedWith < 2) return;
  room.rankedDone = true;
  const ranked = require("./ranked");
  const list = [...room.players.values()].filter((p) => p.rankId && p.played >= 3);
  const receipts = ranked.recordRoom(list);
  for (const p of list) {
    const receipt = receipts.get(p.token);
    if (!receipt || !p.connected || !p.id) continue;
    io.to(p.id).emit("room:ranked", { receipt, after: ranked.statsFor(p.rankId), ...ranked.leaderboard(p.rankId, 0) });
  }
}

// Brings a reconnecting socket's screen up to date with whatever is live right
// now (mid-question, mid-reveal, or a finished game) instead of leaving them
// stranded on a stale lobby screen after a dropped connection.
function resumePlayer(io, socket, code) {
  const room = rooms.get(code);
  if (!room) return;
  const token = socket.data.playerToken;

  if (room.state === "question") {
    socket.emit("room:question", {
      ...questionPayload(room),
      alreadyAnswered: room.locked.has(token) ? room.locked.get(token).display : null,
      feed: [...room.locked].map(([t, l]) => ({
        playerId: t,
        name: room.players.get(t)?.name || "?",
        ms: l.ms,
      })),
    });
  } else if (room.state === "reveal" && room.lastReveal) {
    socket.emit("room:reveal", room.lastReveal);
    emitReady(io, room);
  } else if (room.state === "final" && room.lastFinal) {
    socket.emit("room:final", room.lastFinal);
  }
}

function backToLobby(io, socket, code) {
  const room = rooms.get(code);
  if (!room || socket.data.playerToken !== room.hostToken) return;
  if (room.state !== "final") return;
  room.state = "lobby";
  room.round = 0;
  for (const [t, p] of room.players) {
    if (!p.connected) room.players.delete(t);
    else {
      p.score = 0;
      p.alive = false;
      p.lives = 0;
      p.late = false;
    }
  }
  broadcastState(io, room);
}

// Rooms the host chose to list publicly, for the "Open rooms" list on the join screen.
function openRooms() {
  const out = [];
  for (const room of rooms.values()) {
    if (!room.settings.listed) continue;
    const here = [...room.players.values()].filter((p) => p.connected);
    if (!here.length || room.players.size >= MAX_PLAYERS) continue;
    const host = room.players.get(room.hostToken);
    out.push({ code: room.code, host: host ? host.name : "", players: here.length, state: room.state, mode: room.settings.mode, level: room.settings.level, ranked: !!room.settings.ranked, hostRank: host ? host.rankLabel || null : null, rating: host ? host.rating || 0 : 0 });
  }
  return out.sort((a, b) => Number(a.state !== "lobby") - Number(b.state !== "lobby") || b.players - a.players).slice(0, 20);
}

// The long-lived player id a device uses for ranked play, and its current rank
// (shown in open rooms so people can find a game at their level).
function setRankId(room, token, rankId) {
  const p = room && room.players.get(token);
  if (!p || !rankId) return;
  p.rankId = String(rankId).slice(0, 64);
  try {
    const st = require("./ranked").statsFor(p.rankId);
    p.rating = st.rating;
    p.rankLabel = st.rank.key === "unranked" ? null : `${st.rank.name} ${st.rank.division}`.trim();
  } catch (_) {}
}

module.exports = {
  setRankId,
  openRooms,
  rooms,
  createRoom,
  joinRoom,
  leaveRoom,
  broadcastState,
  stateFor,
  updateSettings,
  startGame,
  guess,
  advanceNow,
  readyUp,
  backToLobby,
  resumePlayer,
  setSeen,
  restoreRoom,
  DISCONNECT_GRACE_MS,
};

},
"room-sockets.js": (module, require, __dirname, process) => {
// Connects players to the live rooms in rooms.js: what each room event from a
// browser does. The all-ages demo runs this same file inside the page, with
// computer players (demo/rooms.js), so keep it free of server-only modules.
const roomsApi = require("./rooms");

// Quick emoji reactions, shown floating over everyone's screen.
const REACTS = ["😂", "🔥", "😮", "👏", "💀", "🤯", "😭", "🫡"];

function attach(io) {
  io.on("connection", (socket) => {
    socket.data.roomCode = null;
    socket.data.playerToken = null;

    // One seat per connection: switching to another room gives up the old seat
    // (and stops this socket hearing the old room's events).
    function leaveOther(nextCode) {
      const prev = socket.data.roomCode;
      if (!prev || prev === nextCode) return;
      socket.leave(prev); // first: leaving can end the round, and its results would pull them back in
      roomsApi.leaveRoom(io, socket, prev, { explicit: true });
      socket.data.roomCode = null;
    }

    socket.on("room:create", ({ name, token, settings, seen, rankId } = {}, ack) => {
      if (!token) return ack?.({ ok: false, error: "Missing player token." });
      leaveOther(null);
      const room = roomsApi.createRoom(socket, name, String(token), settings);
      roomsApi.setSeen(room, String(token), seen);
      roomsApi.setRankId(room, String(token), rankId);
      ack?.({ ok: true, code: room.code });
      roomsApi.broadcastState(io, room);
    });

    socket.on("room:join", ({ code, name, token, seen, rankId } = {}, ack) => {
      if (!token) return ack?.({ ok: false, error: "Missing player token." });
      const normalizedCode = String(code || "").trim().toUpperCase();
      if (roomsApi.rooms.has(normalizedCode)) leaveOther(normalizedCode);
      const result = roomsApi.joinRoom(socket, normalizedCode, name, String(token));
      if (result.error) return ack?.({ ok: false, error: result.error });
      roomsApi.setSeen(result.room, String(token), seen);
      roomsApi.setRankId(result.room, String(token), rankId);
      ack?.({ ok: true, code: normalizedCode, rejoined: !!result.rejoined, spectating: !!result.spectating });
      roomsApi.broadcastState(io, result.room);
      roomsApi.resumePlayer(io, socket, normalizedCode);
    });

    socket.on("room:restore", ({ token, name, snap, seen, rankId } = {}, ack) => {
      if (!token) return ack?.({ ok: false, error: "Missing player token." });
      leaveOther(String((snap && snap.code) || "").toUpperCase());
      const r = roomsApi.restoreRoom(io, socket, String(token), name, snap);
      if (r.error) return ack?.({ ok: false, error: r.error });
      if (r.exists) {
        const result = roomsApi.joinRoom(socket, r.code, name, String(token));
        if (result.error) return ack?.({ ok: false, error: result.error });
        roomsApi.setSeen(result.room, String(token), seen);
        roomsApi.setRankId(result.room, String(token), rankId);
        ack?.({ ok: true, code: r.code, rejoined: true });
        roomsApi.broadcastState(io, result.room);
        roomsApi.resumePlayer(io, socket, r.code);
        return;
      }
      roomsApi.setSeen(r.room, String(token), seen);
      roomsApi.setRankId(r.room, String(token), rankId);
      ack?.({ ok: true, code: r.code, restored: true });
      roomsApi.broadcastState(io, r.room);
    });

    socket.on("room:settings", (settings, ack) => {
      const r = roomsApi.updateSettings(io, socket, socket.data.roomCode, settings || {});
      ack?.(r.error ? { ok: false, error: r.error } : { ok: true });
    });

    socket.on("room:start", (_, ack) => {
      const r = roomsApi.startGame(io, socket, socket.data.roomCode);
      ack?.(r.error ? { ok: false, error: r.error } : { ok: true });
    });

    socket.on("room:guess", async ({ answer } = {}, ack) => {
      const r = await roomsApi.guess(io, socket, socket.data.roomCode, answer);
      ack?.(r.error ? { ok: false, error: r.error } : r);
    });

    // The client asks for a fresh copy of the room after its tab wakes up (a
    // phone unlocking), in case it missed something while asleep.
    socket.on("room:sync", (_, ack) => {
      const code = socket.data.roomCode;
      const room = code && roomsApi.rooms.get(code);
      if (!room || !room.players.has(socket.data.playerToken)) return ack?.({ ok: false });
      ack?.({ ok: true });
      socket.emit("room:state", roomsApi.stateFor(room));
      roomsApi.resumePlayer(io, socket, code);
    });

    socket.on("room:advanceNow", () => roomsApi.advanceNow(io, socket, socket.data.roomCode));
    socket.on("room:ready", () => roomsApi.readyUp(io, socket, socket.data.roomCode));
    socket.on("room:react", ({ e } = {}) => {
      const code = socket.data.roomCode;
      const room = code && roomsApi.rooms.get(code);
      if (!room || !REACTS.includes(e)) return;
      const now = Date.now();
      if (now - (socket.data.lastReact || 0) < 700) return;
      socket.data.lastReact = now;
      const p = room.players.get(socket.data.playerToken);
      if (!p) return;
      io.to(code).emit("room:react", { e, playerId: p.token, name: p.name });
    });
    socket.on("room:lobby", () => roomsApi.backToLobby(io, socket, socket.data.roomCode));

    socket.on("room:leave", () => {
      if (socket.data.roomCode) {
        socket.leave(socket.data.roomCode); // first, as in leaveOther
        roomsApi.leaveRoom(io, socket, socket.data.roomCode, { explicit: true });
        socket.data.roomCode = null;
      }
    });

    socket.on("disconnect", () => {
      if (socket.data.roomCode) roomsApi.leaveRoom(io, socket, socket.data.roomCode);
    });
  });
}

module.exports = { attach, REACTS };

},
"wordrules.js": (module, require, __dirname, process) => {
module.exports = { applies: () => false, check: () => ({ ok: false }), ruleFor: () => null, isWord: () => false };
},
"path": (module, require, __dirname, process) => {
module.exports = { join: (...p) => { const o = []; for (const s of p.join("/").split("/")) { if (s === "..") o.pop(); else if (s && s !== ".") o.push(s); } return o.join("/"); } };
},
"fs": (module, require, __dirname, process) => {
const F = {"common-words.txt":"you\nthe\nthat\nand\nwhat\nthis\nfor\nyour\ndon\nhave\nknow\nwas\nnot\ncan\nare\nall\nwith\njust\nget\nhere\nbut\nthere\nthey\nright\nlike\nout\nshe\nabout\nhim\ngot\nnow\ncome\none\nhow\nwell\nyeah\nher\nwant\nthink\ngood\nsee\nlet\ndid\nwhy\nwho\nhis\nwill\ngoing\nfrom\nwhen\nback\nokay\nyes\ngonna\ntime\nlook\ntake\nman\nwhere\nthem\nwould\nbeen\nsome\nhey\ntell\nhad\nwere\nsay\ncould\ndidn\nsomething\nreally\ndown\nthen\nlittle\nway\nour\nmake\ntoo\nnever\nover\nmore\nneed\nmean\nvery\noff\nsorry\ngive\nhas\nthank\nlove\nsaid\npeople\nplease\nsure\nany\nthing\nonly\nbecause\ntwo\nshould\ndoing\nmuch\nsir\nmaybe\nhelp\nanything\nthese\ngod\neven\nnight\ncall\ntalk\nnothing\ninto\nfirst\nfind\nwait\nput\ngreat\nthought\nday\nwork\nlife\nbefore\nbetter\nagain\nstill\nhome\nguy\nwon\nthose\nthan\naround\nother\naway\nnew\nlast\never\nstop\nkeep\ntold\nmust\nbig\nafter\nlong\ndoes\nalway\ntheir\neverything\nnice\nname\nmoney\ndoesn\nguys\nfeel\nbelieve\nold\nplace\nfine\nkind\nisn\nhello\nlot\nyear\nmade\nleave\ngirl\nhear\nfather\nthrough\nevery\nbad\nlisten\nremember\nthree\nboy\ncoming\nwrong\nmight\nstay\nhouse\nmay\nbaby\nanother\ndad\ngotta\nwanna\nwanted\nenough\ntalking\nhappened\nshow\ncourse\nbeing\ncare\ndone\ngetting\nmind\nleft\nask\ncar\nunderstand\nmother\nwhich\ntry\nmiss\ncame\nwouldn\nown\nworld\nguess\nnext\nelse\ntrying\nsomeone\nreal\nroom\nmorning\nhuh\nhold\nain\nwoman\nyourself\ntoday\nlooking\nwasn\nmom\nfriend\nmove\nsame\njob\ntonight\nwent\nson\nbest\nsaw\nfound\npretty\nready\nheard\nwhole\nseen\ntogether\nminute\nmen\nhead\nmatter\nhaven\nknew\nexcuse\nmany\nidea\nwithout\nplay\nfamily\nmeet\nmost\nrun\nwhile\nonce\nlive\nsomebody\neverybody\nused\nuse\nmyself\ntook\nyet\nstart\ncalled\ncouldn\nkid\ntomorrow\nhappy\nschool\nproblem\nwatch\nbring\nactually\nbusiness\nsays\nhope\nopen\nalready\nsince\nsit\nmrs\ncause\nalone\nhard\nstuff\nturn\ndays\nuntil\nfew\nkids\nhoney\ngone\nboth\ndoor\nlater\nsaying\nsuch\nkilled\nhaving\nface\nworry\nago\nfive\nsecond\nbrother\ncase\nthinking\nprobably\nbeautiful\nhand\ncheck\nforget\nhit\nlost\ncrazy\nlate\nphone\nnobody\nend\neasy\ndoctor\nshut\nunder\npart\ndeal\ndie\nsoon\nfour\nanyone\npay\nhappen\ntrue\neach\nsupposed\neat\njack\nmine\nworking\ntown\nafraid\ndrink\nexactly\nwhatever\nhurt\nheart\ngave\nyoung\neveryone\nchance\nread\nnumber\ntaking\nchange\nanyway\nweek\nmarried\npoint\npolice\nword\nfun\nwish\nbit\naren\ngame\nparty\nset\ncut\nsleep\nshot\nanybody\nstand\nwater\nboys\ntrouble\ndear\ncouple\ngets\nmaking\neyes\nbreak\nstory\nfar\nclose\nfunny\ngoes\nlady\nasked\nwalk\nfire\nhour\nhate\nrest\nperson\ninside\nwaiting\ndifferent\ncaptain\nleast\nimportant\nalso\nline\noffice\ndinner\nquite\nagainst\nfight\nside\nsix\nhalf\npick\nquestion\nahead\nmichael\ncool\nwomen\nbody\nhigh\nhusband\njohn\nreason\nalmost\ndog\nbuy\ntruth\nmet\ntelling\nhot\nanymore\nbehind\nstarted\nspeak\nbed\nmoment\ntried\nshall\ndaddy\nstupid\nalong\neither\nthough\nfront\nsister\nbye\nsend\nwelcome\nsometime\ntrust\nfree\nbook\nanswer\nbetween\nchildren\nwar\nhurry\nfact\nbrought\nclear\nbet\nits\nwhite\nglad\ndaughter\noutside\ncity\nfeeling\nblack\nseem\nfull\ntill\nsick\nlight\nshoot\nnews\nlose\nwonderful\nmonth\nsave\ncountry\njesu\nwow\nable\nfrank\nperfect\nshouldn\nrunning\nchild\nwhoa\ndied\norder\nliving\nsound\nalive\nfood\ngentlemen\nluck\nhair\ndrive\npromise\nmusic\npower\nsort\nspecial\nseriou\nstreet\nred\ndance\nhang\ntouch\nteam\nplaying\ncompany\ngeorge\npull\nplan\nsweet\nten\ncoffee\nlucky\nsafe\ndate\nleaving\nparent\npresident\nhimself\nair\ntaken\nyork\npicture\nlord\nsent\nfast\nperhap\ncatch\nride\nwin\nkidding\ntop\nscared\ndream\nsign\nmeeting\nsense\nbeat\ncontrol\ndrop\ncold\ndarling\nfigure\nking\npoor\nthrow\nasking\njoe\nwrite\ncannot\nsuppose\nsmall\nhuman\npiece\nboss\nhospital\nuncle\npast\ncalling\nknown\nfollow\nsam\nmovie\nstraight\nchristma\nweren\nclean\nkiss\nlooked\nfeet\nevening\nmillion\nlie\nfelt\nmoving\ncertainly\nstep\nlearn\nfall\nbill\nfinally\nclass\nquiet\nwonder\ngoodbye\nlaw\nbecome\ngeneral\nworked\nrather\npossible\ngoddamn\nunless\nmad\nabsolutely\ntired\nroad\nmike\neye\nexcept\nsomewhere\nexplain\ncharlie\nless\nnone\nloved\ngiving\nseeing\ntom\nsecret\nwear\nworth\nact\ncareful\nquick\nhandle\npass\nearly\nreport\nstate\nbusy\nturned\ntable\nwake\nbroke\nball\nmajor\nseven\nmouth\nmarry\nmeant\nfault\nlunch\nlieutenant\nexpect\nhmm\nmama\nfuture\npaper\nofficer\nhotel\nbuddy\nagent\ntalked\nblue\namerican\nmistake\ndavid\nones\nwedding\nclothe\nweird\nchanged\ncourt\nfloor\nwatching\nbuilding\nearth\ndude\nlonger\nforgot\nfinish\nship\nattention\neight\nworse\npain\nben\nsing\nblow\nchoice\nray\nbirthday\nstick\nrelax\nyesterday\nhonor\nsmart\ncolonel\nboat\nplane\nlovely\ngiven\ntrain\nfair\nworried\nooh\nneeded\nsitting\nsecurity\ncover\nacross\npaul\nbag\nterrible\ncaught\nsong\nspend\nhorse\nring\nsell\nreturn\npersonal\nmessage\nsystem\nafternoon\nbob\nhasn\nhappening\ntough\nchrist\npeter\nquit\ncount\nbox\nmissed\npresent\nkept\ncharge\ninformation\nfool\nsimple\nmiddle\ncalm\nsurprise\nforever\ndecided\ndark\nanywhere\nmile\nswear\nland\nmary\nmissing\ncute\nlying\nmaster\ndress\nstrong\nkey\nfix\ninteresting\nwearing\nstrange\njohnny\nvoice\nrock\ncop\nwindow\nbar\ntotally\ninterested\nappreciate\narmy\npaid\nshort\nrecord\nbought\ncard\ncertain\ncollege\nfly\nevidence\nbank\nbeside\ncompletely\nran\ncops\ntest\nhistory\nfinished\nborn\nproud\nfish\njoin\nlead\nsmell\nnear\napartment\nenjoy\nletter\nsituation\ntrip\nharry\nmark\nstore\namazing\nstar\ndanny\naccident\nimagine\ndoc\npleasure\nought\nlist\nrich\njimmy\nservice\nentire\ndifference\njudge\nice\nlawyer\nfat\nalright\ninstead\nage\nstation\nrealize\ngold\nseat\nliked\nhundred\nsummer\ndollar\nstanding\nangel\nmess\namerica\nchief\nradio\nhungry\nmarriage\nbrain\nsoul\nforgive\nhenry\ndeep\nfigured\ngirlfriend\nfolk\nslow\nprivate\nduring\nattack\ndefinitely\nstopped\npartner\nwalking\narea\ndangerou\noffer\nscene\nthird\nupset\nbus\nowe\nshoe\ndriving\nenglish\nrichard\ngroup\nkick\nevil\njoey\njoke\nfell\ntruck\nteach\nground\ngreen\ncash\nforward\nhonest\nboyfriend\npark\nsingle\nposition\nrespect\nbroken\ncrime\nwrote\npublic\nmax\nmommy\ncongratulation\ngrab\nfighting\nart\nfavor\nupstair\nwall\nforce\njail\npush\nprove\nnormal\nprotect\nmachine\nfield\nspent\nspeaking\nnamed\njump\nstarting\nsaved\nnose\nhide\nsun\nchurch\npeace\nprofessor\nbobby\nshare\nfrench\nsteve\nmoved\npicked\nthousand\npari\nholding\nbilly\nfear\nusing\ntape\ntony\nsuit\nholy\nputting\ninvolved\ngas\nrelationship\nneither\nnine\npop\nrule\nbother\nespecially\nnervou\nwhether\ndying\nstuck\nround\ndirty\ncat\nbreakfast\nidiot\nspace\nlived\nprison\ncarry\njame\ncry\nsmoke\narm\nfilm\ngovernment\ntree\nfoot\ncontact\nknock\nagree\npardon\ngift\nsouth\njim\nhat\nsake\nsweetheart\nboard\nseriously\nnorth\ndepartment\npatient\nawful\nsad\nwondering\nroll\nrobert\nbeginning\nusually\ngrand\nsergeant\nlaugh\nlistening\ndoubt\nupon\ndouble\ntwice\nwhose\noutta\nplenty\nguilty\njerry\npromised\nfired\nrace\nchicken\nbathroom\nspot\nreading\nweekend\ndetective\naction\nsheriff\neating\nglass\ntype\nexperience\nwest\nobviously\nluke\npress\ndifficult\nlots\nbrown\nnick\nrid\nsea\narms\nflight\nstaying\narrest\nneck\ngrow\nmention\nfavorite\nwind\nsleeping\nnotice\nadmit\nextra\nwithin\nlow\nimpossible\ngay\ncomputer\nangry\nbunch\nblame\npant\nvisit\nclock\ntea\nfellow\nkitchen\nlay\nhole\nguard\nlearned\nsmile\nfit\npal\nbear\noften\nwild\nsilly\ncamera\nbegin\nreach\nbeach\nlarry\nheaven\nlock\nleg\nquickly\nkelly\nworst\nshooting\nplayed\nbuck\nsuddenly\nwriting\ntrack\nteacher\nridiculou\nlegs\nriver\ndare\nburn\nraise\naunt\nshh\nrory\nsurprised\ndecision\ncross\ncost\nqueen\nfresh\ninnocent\nemergency\nmedical\ndancing\ncell\ngotten\nseemed\nbigger\nclosed\nwalked\nhanging\nnote\nshop\nsweetie\nnuts\nband\nlosing\nprice\nsteal\nwaste\nclient\nstole\ncrying\npressure\ncode\ndogs\nrose\naccept\nfurther\nexcellent\naah\nmagic\ndrinking\ncorner\nconsider\nourselve\nherself\nacting\nlocked\nlaughing\naddress\ncopy\nwarm\nsold\npregnant\nhall\ntreat\neverywhere\nvan\ncomplete\ncup\nways\nlevel\npassed\nwitness\ntaste\nhardly\ncamp\nkeeping\ncharle\nkeys\nyep\nbeg\nduty\ninterest\ntight\nhelping\nbottle\nsupport\nleo\nflying\ndecide\nunited\nmoon\nbottom\nhoping\nconversation\nsan\nhero\nasleep\nroger\nfinal\ncontinue\neast\nmatch\napologize\ntrial\nspirit\nwilling\nchair\nrisk\nstudy\namy\npossibly\nrain\nabove\ncousin\npulled\ncream\ndropped\nexcited\nmemory\nbreathe\nenemy\nhuge\nsearch\ngreatest\nbeauty\nlately\ntommy\nbuild\nchoose\nlee\nadvice\nimmediately\nteeth\nbecame\nvictim\nfriday\ncoach\nflower\nshowed\ncrew\nsaturday\ndriver\napparently\nheavy\ntrick\nempty\ncomfortable\ndestroy\nmission\nplus\napart\npool\ndumb\ndressed\nhelped\nchecked\nsanta\nrestaurant\nshirt\nfaith\nsimply\ngee\ndig\nsize\nlondon\nmovy\nnecessary\nthemselve\ncredit\nblind\ncenter\nbridge\npractice\ncloser\ndiscuss\ncars\nmister\ngrandma\ncook\nticket\nstrike\nstage\nanimal\nbird\nsight\nsomehow\nfollowing\nknowing\ncareer\nnature\nhowever\nprince\nresponsible\ncake\nfamou\nnurse\ncorrect\nbreath\nallowed\nsky\nbringing\nhearing\nsinging\naccount\ndue\ncommon\nafford\ntie\nchinese\nbright\nallow\nbelong\nconcerned\nescape\nsuspect\nwritten\nskin\nfile\njake\nmadam\nfill\noperation\ndesk\ntaught\naye\npack\nlied\nfaster\ndeserve\nted\ndanger\nmeat\ncommand\npaying\nhiding\nperfectly\nsunday\nwhoever\nbeyond\nsarah\ndave\nstudent\njane\ndry\njury\nform\nmain\nprogram\npapa\nmartin\nmilk\nfred\nheld\nhorrible\nkinda\nfeed\nnatural\ngrace\nbreaking\nbattle\nugly\nphoebe\ncoat\nalthough\nsettle\nopinion\nwashington\nterrific\naccording\nolder\ngentleman\nlucy\nnoticed\nloose\nlocal\nlonely\nshame\notherwise\nlarge\nvideo\nspeed\nmilitary\nchicago\nbuilt\nshower\noil\nopportunity\nchest\nbiggest\nthrew\nbite\neric\nwash\nstone\nblock\nindeed\ninvited\nturning\ndraw\nattorney\npretend\nhealth\nvega\nheat\nmanager\nguest\nloud\nitself\nfantastic\nshake\nlab\nprincess\nisland\neasier\ncolor\nearlier\nbell\nsuggest\nwet\npig\nletting\nnowhere\nmerry\nweli\ncheese\ndownstair\nsoldier\nmonster\nseveral\nplanet\ndean\ninsane\nfella\ncalifornia\nwalter\neggs\nspoke\nview\nopening\ninsurance\nsplit\npete\njealou\nbullet\narrived\ncharacter\nnational\nscreaming\nspeech\nairport\nhook\ncondition\ntarget\nfinding\nserve\nincredible\nsugar\nplayer\nsignal\nhelen\ntotal\nselling\nhill\nfootball\nscrew\npage\njustice\nrough\nproject\ncrowd\nmeaning\nplanning\npair\nscience\nusual\nsees\nadam\nemily\nsooner\ncommander\nordered\nsubject\nremind\nlies\nstrength\nmail\ndan\npaint\nfreak\nbedroom\nonto\nneighborhood\npersonally\nfinger\nspell\ntim\nghost\nmajesty\npeg\nsmith\nfake\nrelease\nweight\ncheap\nmarket\npray\nexpecting\nunit\nsigned\nfalling\nthroat\nlake\nnor\nsusan\nrealized\ndirector\nagreed\ntruly\nphil\nbrilliant\ncab\nprepared\ncandy\njunior\npocket\nlegal\nscott\naware\nroof\njason\nbabe\nbrian\nradar\nslept\nbud\nresponsibility\nmountain\nbase\nours\nfirm\nengland\nwhom\ntrade\nromantic\nliar\nfan\ntraining\npowerful\nwhenever\nsending\nlanguage\npurpose\nwhoo\nbelieved\nbless\nnope\narrested\nnoise\nsuck\nfancy\nexciting\ngeniu\nintroduce\nforgotten\nannie\nrent\nfamiliar\ncriminal\nproof\nvote\nrecognize\ncom\nstolen\nweather\nmedicine\nlift\nissue\nfollowed\nburied\nanna\nmood\nmale\namong\ntelevision\nregular\nopened\nsomeday\nstomach\nyellow\nate\ncounty\nnearly\ncrane\nscare\nvillage\nprepare\npizza\nmonkey\nsudden\nassume\nheading\ntoast\nears\njacket\nlane\nsocial\ntravel\nproperty\nmonday\nexpected\nremain\nsecretary\nfuneral\nsexual\nmagazine\nsenator\njerk\ndating\nresearch\nfreedom\narthur\nadd\ndamage\nrepeat\nhandsome\nhired\nprefer\nbuying\nsociety\nenergy\nalan\ncrack\nvacation\nchase\nmulder\ndivorce\ncarter\nstayed\njackson\nally\ndefense\nrat\ngrandpa\ngrant\npicking\nbegan\nchecking\ngoodness\npost\nconfused\nwilliam\nunfortunately\ntelephone\nsurgery\ncontract\nsafety\ntall\nfixed\nprofessional\nlesson\ntiny\nassistant\nfreeze\nunderstood\nruns\nthoma\nlicense\nmodel\ngate\nsoft\nmargaret\near\nriding\nstaff\nwarning\nengine\nplanned\ngerman\nmap\nswim\nharm\nsquare\nsilver\nsydney\nbrave\naccess\npositive\ncovered\nfemale\nsomeplace\nblew\nweak\nseason\nmatt\nrush\nawesome\nsnow\nspring\nspread\npound\nmayor\nbond\nwinner\nmadame\nlips\ntongue\nleader\nshowing\npermission\nbath\nmonsieur\nmexico\njone\nstorm\nspare\ndestroyed\ntour\nheaded\nends\nburning\nbone\nkicked\nappointment\nmentioned\npiper\nscore\nclaire\nangele\njohnson\nocean\nharder\nreality\nshape\nbrad\njeff\nkim\nsurvive\ngang\nsaving\ncos\nstyle\nfarm\nshopping\nclearly\nsexy\ngrowing\nexample\nlaid\ngosh\nalarm\nscrewed\nschedule\nfortune\nenter\nbleeding\npunch\nended\ninvite\nobviou\ntouched\ninterview\naffair\nrussian\nwherever\nunbelievable\nfocu\nchocolate\nsue\nborrow\ngrew\ngrade\nstatement\ninvestigation\nmate\ncole\nload\npainting\nthrowing\ncommunity\nross\nwaited\nloss\nbarely\nwood\ndetail\nyourselve\nexist\ntoilet\ndrove\nmeal\ndump\ndisappeared\nmember\nshock\ndiscovered\nfailed\npie\ncarol\ncrash\nmartha\nartist\nsat\ntheory\ndepend\nbags\njoy\nruin\npleased\ntraffic\nkissed\nwise\nnonsense\npink\ncarrying\nburned\nlaura\nmidnight\ndeliver\nbread\nbutton\ndealing\noriginal\nmac\nhated\nsource\neve\nreceived\nhung\nsubtitle\nswitch\ncharming\ndecent\nnah\nbelow\ntexa\nprocess\ndesert\nhollywood\nexpensive\nparticular\nhigher\nlower\nperiod\nbreathing\ngrandmother\npride\nwitch\ntip\njobs\nplant\nsurely\nsport\nbust\nincluding\nbirth\njoint\nlogan\nwire\nbull\ntoward\nrise\nboring\nkaren\nashamed\nsection\nclever\ncarl\nhonestly\nsuccess\ngarage\nfilled\nphysical\nconnection\ncomplicated\npulling\nregret\nloser\ncloset\ngiant\nwheel\nfrance\nparking\ntwenty\npolicy\ntear\nstranger\nfate\nmaggie\njuice\nlily\ngovernor\neurope\nknight\ntied\nawake\nfought\nkitty\ncoast\npilot\nmiracle\nlover\naboard\nbased\ndisgusting\ngrateful\nmighty\ngarden\nwatched\nwound\nsally\nalice\nlinda\nforced\ndrag\nfourth\nmarie\nscream\nevent\nwoke\nrow\nactor\ngrave\nchanging\nsenior\ncuriou\nflat\nwinter\nbadly\nshoulder\nscary\nsuper\npriest\nrick\ndisease\nsword\nchick\noffered\nclosing\nconcern\ntalent\ngarbage\nmostly\nattitude\nrecently\nfriendly\negg\nbasically\nquarter\nengaged\nthee\npassing\nswing\namen\navailable\nloui\nmarshall\nslip\nknee\nbike\nhunt\ncaused\ntaxi\nstood\nlikely\nobject\npercent\npierce\nraised\njapanese\ndesperate\ndirt\nnavy\nplate\nnegative\ncooking\ndistance\ndata\nrequest\nruined\nhire\nknowledge\ngolf\ncow\ndawn\nstock\nequipment\nconference\nrescue\nann\nsale\nclaim\nholme\nsilence\naudience\nwarn\nmercy\nhank\njesse\nproper\ncreate\nuniverse\nfrancisco\nbaseball\nharold\nsoup\nhercule\nbritish\noutfit\nslowly\nyard\ndrew\nduke\njackie\ngrown\nloving\nvalley\nrobin\npure\nrate\ndies\nbro\ncelebrate\nchina\npiano\nsimon\nuniform\npill\nstealing\nspending\nreturned\nlocation\nduck\ndoll\namount\nhealthy\ncentral\nreached\nknocked\npen\nyounger\nattractive\nfail\npath\npoison\nbeast\nwanting\nnaturally\nhappiness\nanytime\ngary\neventually\nbetty\nchannel\nelevator\nthy\nbelt\nsecure\ngrandfather\navoid\npenny\nthief\nbay\nbride\npathetic\nmirror\nthursday\ndozen\nellen\nkyle\ndirection\ngorgeou\ndirect\nodd\ntheater\nled\ncommitted\nmarch\nboston\nputs\nofficial\nmorgan\ntreated\neffect\nattacked\ntail\nvision\ndust\ntrap\nwide\nsharp\nhonour\naside\nstair\ndeck\nguts\nextremely\nunusual\nlousy\nnewspaper\ncourage\napple\ntuesday\nterribly\nfishing\nuniversity\ncarefully\nhitting\nwriter\npulse\nedge\nillegal\npity\nprotection\ncouch\nstaring\ncreated\nscreen\nappear\nwinning\npreciou\nstudio\nkissing\nrob\ngolden\nwilson\nfrightened\nsandy\nowner\nroyal\nintend\nconsidered\ncast\nprisoner\nfrasier\npopular\ndestiny\nrobbery\nsilent\nviolence\nfederal\nmystery\nnerve\ncircumstance\nlibrary\nbusted\nbecoming\npractically\nembarrassing\nphoto\ntower\nmiller\narmed\nshift\nfriendship\nmaid\nwallet\npackage\nrange\nbeating\nelizabeth\nresult\nsteady\ncheer\nrope\ncleaning\nexact\nimage\nbarbara\nmaria\nvehicle\nturkey\neasily\nnasty\njungle\nsensitive\npot\nsuffer\nremembered\ntrash\nthou\nambulance\nbehavior\nnightmare\nprize\nper\nsnake\ncancer\nterm\norange\nmedia\nforeign\ndonna\nwasting\nspanish\nmaterial\nexpert\ncharlotte\ncutting\nadvantage\nrude\nflesh\ndisappointed\ninspector\nguarantee\ncommittee\nterry\npunk\ndowntown\nsandwich\nunderstanding\ndaniel\nsweat\npolitical\npanic\ncent\nplain\nperformance\nboom\nunion\nparker\nfruit\ncable\nobjection\nmum\nseparate\nkong\nunderwear\nancient\nfox\nlewi\ncliff\nsetting\nrolling\ncastle\ndeliciou\nvalue\ncircle\nmiserable\nglory\nsquad\nchuck\nmanage\ncounting\nbowl\nzero\nvictory\nembarrassed\nwillie\ncreature\ndeny\nbasketball\nmixed\nroute\nbruce\nrare\nyelling\nnancy\nholiday\nhidden\nill\nandrew\ndirectly\nprogress\nremove\nwave\ngods\nauthority\nchain\nhighly\nwore\nemotional\nhunting\nshadow\njumped\nfalse\ngray\nskip\nestate\nhorn\nbasement\njess\npleasant\nrefuse\napproach\ndisappear\ndistrict\nbug\nrabbit\njeez\nchampion\nstopping\nproceed\ncompetition\nwatson\nanne\npresence\nleading\ncentury\ncure\nrita\ncapable\nconvinced\nswell\nwarrant\nwayne\nthreat\ntherefore\nzack\nbury\nruth\nshine\ndiamond\napril\nbat\nmonica\nalert\nchip\nedward\njenny\ntransfer\nthrown\nsentence\nfabulou\npushed\nnation\nbutter\nearl\nreporter\nbooth\npotter\njosh\nsuccessful\nlearning\npossibility\nawfully\nsand\ndesire\nbow\ncage\nwolf\nwing\nexchange\ntrapped\nthin\nbored\npet\nrip\nsery\ndrama\nhomework\ncarried\nentirely\nzone\nexplanation\nspy\nassure\nfailure\nhits\ncollect\nswimming\nbang\njoseph\nprint\nlaunch\nuseless\ndelivery\njourney\nfever\njordan\nchallenge\nloan\nshore\nbarry\nspoken\nroutine\nsoda\nteaching\ntrunk\nmask\nclark\nteli\npassion\npurse\nserved\nargue\nclimb\nseth\ncats\nbeef\nrecall\nbarney\nmental\ncabin\nscript\nsolid\narticle\nvic\neducation\nsalt\nsolve\nconfidence\nfrankly\nreceive\nmetal\nwounded\nsettled\nsuffering\nescaped\nanger\nagency\ntrace\npipe\nwins\nsupper\neffort\nspit\nstudying\nhug\ntreatment\ncommit\ndragon\nreputation\nintelligence\ntroop\ncustody\ngimme\nability\nsite\nfifth\ntrail\npalace\npushing\nhop\nboot\nowns\nattempt\nmouse\nhurting\nstronger\nease\nbout\nconsidering\nordinary\nchloe\nimpressed\nripped\ncustomer\nlaundry\ntreasure\nrevenge\nodds\nbravo\ncowboy\nrome\nmotion\nmall\nviru\nkirk\nforest\nreverend\nsounded\ntrained\njune\nnoel\nscratch\nvirgin\npotential\ntwelve\nfifty\ndefend\ncontest\nplastic\nfashion\nafrica\ncap\nmickey\ninterrupt\nlatest\nconvince\nlincoln\njoan\narrive\nchose\nsupply\nsurveillance\ncatherine\nignore\nnail\nleague\nvice\njoking\nthanksgiving\nalbert\nstanley\nloaded\ncoincidence\ncheating\nfavour\ncoke\nquality\ntitle\nimpression\nparticularly\nreasonable\ndivision\nbunny\nvincent\ntiger\ntherapy\nmuseum\nsteel\nminister\nbound\nstandard\nwishe\nyell\ndreaming\nanniversary\nflorida\nshy\nfiring\ncruel\nhunter\nbible\nseek\nchasing\ncancel\nprime\nlas\npat\nformer\nsmooth\nwednesday\nsock\nmodern\nsurface\njudy\nlifetime\nrole\ncurse\neaten\nchosen\ngym\nmotel\nenjoyed\ncollection\ndevice\nchristopher\nrussell\nheck\nnoon\nhong\npreviously\njersey\nblowing\nsons\nreward\ndegree\nlets\ngeorgia\nbothering\nbars\ndumped\niron\nmitch\nexpress\nsaint\ndevon\nsacrifice\ncooky\njanet\nassignment\ntunnel\nhighway\ninsist\nguide\nslide\nvictor\nspecific\nwrap\noscar\ncleaned\nwagon\nprom\nlack\npacked\nexercise\ndefendant\njean\ncheat\nkit\nmarshal\nbackground\nringing\nclue\ndamned\nassault\nwalt\nfifteen\nconcert\ntemple\nranch\ndorothy\ndesigned\nvampire\nfoolish\nagreement\ndarkness\nflag\ntent\ndaphne\nrotten\npacey\nalien\nprovide\ntouching\npatch\nsnap\ncooper\ndavi\nimagination\nbail\nactual\nincident\nreleased\nsonny\nmolly\ndisaster\nconnected\nfully\nmass\ncomfort\nsec\nsmiling\nthirty\nborder\nfuel\nfranci\nlegend\ncrossed\nelectric\ndemand\nopera\ndonald\ncircu\ncurrent\ntrauma\nturtle\nenjoying\nneighbor\nlaws\nsalad\nbundy\nargument\npeggy\ndescribe\nharper\nstarving\nimpressive\nfallen\nsink\ncouncil\nbackup\nsneak\nwipe\ntrigger\navenue\ntone\nnorman\ntoy\nmeg\nyouth\ncrush\nfactory\nfelicity\ntrusted\ninstance\nsearching\ngrass\ncampaign\njen\nbishop\nwasted\ngoal\nken\ndenni\nmessed\nasks\ngenerou\ncookie\nfairy\nviolent\nhumor\ncrisi\naverage\nliberty\nsuite\nharvey\nbenny\nslipped\nrats\nstake\nmanaged\nnephew\nthreatened\npolitic\nadmiral\noccasion\ngentle\nshirley\nunhappy\nnetwork\ncleared\njoined\nconfession\ncharity\nexplosion\nfinest\noffense\nwade\njudgment\nheadquarter\nshout\nfilthy\nsurgeon\ntube\nhon\nmath\noperator\nkidnapped\npin\npersonnel\nmix\nsucker\nalley\ndancer\ndealer\nhoped\nreaction\nchat\ndepressed\nunderneath\ncommercial\nmon\nbehave\nversion\nfantasy\nchill\nsteak\nglove\nworrying\ndropping\nstruck\ndesign\nhoneymoon\nexperiment\nidentify\nblast\narranged\nclassic\ndelivered\nprocedure\ncrystal\nbuster\ngoodnight\nperform\nresponse\ndivorced\njay\ndope\ngreater\nfence\nnormally\npowder\nlanding\nprotecting\ndrawing\nactress\nvietnam\ngear\nadvance\nsuspiciou\nlocker\nbuzz\ncivil\nsin\nbeth\nmeanwhile\nending\ntorture\nmarrying\nmiami\nblown\nselfish\npersonality\nchristian\nteddy\nfed\ndough\nwarned\nconfess\nwalker\ntrie\nsolution\nceremony\nclown\nrocky\nhighness\nhelicopter\nconnie\nprayer\nforth\napology\ndressing\ninvented\nhers\ncorporal\naccepted\nemma\nentrance\nboxe\nsinger\ngather\npearl\nconcentrate\nuncomfortable\ninstruction\nsatellite\ndeputy\ndaily\nnut\nstress\ntune\nvaluable\npretending\nkicking\nmerely\nsauce\nguitar\nsigh\nporter\nbasic\ncharm\nbelly\nexit\nnet\nsteven\nromance\npatrol\npitch\narrange\nsatisfied\njapan\nmakeup\nmatthew\nsurrender\nrub\nwhistle\nvisiting\nwive\nbum\nkingdom\nfort\nhip\nflew\nhood\nanthony\nling\ndreamed\npatience\njunk\ndiet\nearn\nflash\nlion\nralph\nfrozen\nrobbed\nhomicide\ngross\nuses\nbadge\nmel\noffering\nfinancial\nanswered\nofficially\nopposite\nsoap\nprivacy\nunknown\npainful\nrepresent\nanyhow\nreported\npour\nextraordinary\ntesting\nchamp\ntwin\nmeantime\nfascinating\nsqueeze\nfurniture\nrice\nbend\nvalentine\nbegging\nhost\nmysteriou\nsore\ntiming\nbalance\nshark\ntechnology\nsets\nangle\ndutch\nwondered\nguilt\ninvitation\nknocking\nurgent\naim\nmovement\nmud\nmorri\nreview\nheh\nchan\ninfluence\nmoron\nfreaking\nwarren\noliver\ntap\nscotch\nseal\nproduct\ntestimony\nbroad\nace\nstatu\nskull\nanderson\nchandler\nescort\nstretch\nterritory\nrecording\nlistened\nentered\naaron\nspin\nfavourite\nrelief\nnoble\nsample\nshouting\nskill\nhostage\ngene\ntax\nsticking\ndeaf\nport\nfoundation\ntechnically\nliterally\npatrick\nhabit\npattern\nfoul\nugh\nharri\noccurred\ncharged\nremoved\ndeeply\noption\nconfirm\nbean\nlad\ncoward\nyale\nbrief\nbenefit\nawkward\nadult\nliver\njumping\nflip\nward\ndiane\ncounsel\ndebt\ninternational\ngal\ncorn\ntraveling\ntestify\nshown\ncared\ntragedy\nchildhood\nfacility\ncotton\nadmire\nbrush\nself\ntowel\npro\nwally\njet\ncostume\nlightning\nmurphy\nprick\nbush\nanxiou\nrespond\nheadache\nframe\nharvard\nwashed\nvirginia\nmarine\nflie\nlouise\npalmer\npays\nanswering\nattend\ndessert\nsacred\nafterward\nrecommend\nrubber\nclinic\nthick\nremote\nskinny\ncave\nbrand\nelaine\npolite\nculture\nfans\ndalla\njonathan\npainted\nblonde\ntheme\ncounter\ndarn\nconscience\naid\nmason\ntyler\ntag\noxygen\nreligiou\nreligion\nclau\ngriffin\nconstruction\ncombat\ntranscript\naudition\nsherry\nblessed\nsweater\nlaughter\nsammy\ncommission\ntravi\nshave\ntemperature\njewish\ndame\nflow\ndrill\nprincipal\nsail\ngain\ngermany\npacking\ncrown\nbrooklyn\nbaker\ngranted\ntradition\nwreck\nunique\nspecy\nzoo\npoem\nlawrence\nbonnie\nsimilar\nbugs\ntenni\nmuscle\nchop\nleather\nbarn\ncherry\nmanny\ntooth\njam\ncheering\ntokyo\nemperor\nintelligent\nmoral\nconfirmed\nambassador\ndaisy\nlap\nbaron\nsteam\nblah\npunishment\nadventure\nsheep\nberlin\nexam\npeni\ngum\nsuitcase\nsarge\nstruggle\nequal\noperate\npoetry\nreplace\ngrabbed\nsmaller\nfreezing\npossession\ncitizen\nwestern\nthunder\nhalfway\nabandoned\nsession\nwicked\npigs\nstephen\nsurrounded\ndigging\nparadise\nburt\npalm\nmotive\nshove\nmagnificent\npit\ntoys\nshell\ncattle\nhut\nstink\nstable\nwaiter\npile\ntracking\nbasket\ndetermined\nwhip\nmotor\nmarvelou\nmusical\nsire\nrecent\nuseful\nhooked\ncomplex\nmonitor\nincredibly\norganization\nbackward\nstroke\njill\nprevent\naccused\nengagement\nmessing\ntemporary\nrap\ngoose\nchuckle\nhalloween\nlimit\nhowdy\ndespite\npropose\nsuperior\nappeal\ndrawer\nblade\ncried\nblanket\nidentity\neleven\nbernard\nmaintain\nrefused\nsurvived\ndelighted\ninche\nmob\nsack\nproperly\nclerk\nappropriate\nshaking\nresist\nactivity\nprofile\nparade\nscout\nlamp\naward\nrusty\ngloria\nstepped\nsuffered\ndrank\nexhausted\nheroe\nkenny\nmistaken\nminor\nfits\ncomment\ndive\nhatch\nlanded\napproaching\nhandled\nenvironment\nmedication\nhiya\nfighter\nexpression\nmanner\nbeloved\nstuart\nchamber\nhawk\ntask\nswallow\nsookie\ncatching\ncapital\nchin\ntub\nlobby\ntoe\nearned\nhighest\nstring\nempire\nedgar\neats\ndeveloped\ndescription\nnap\npump\nproduction\ninform\ndeeper\ncon\npasse\nrelated\ntwist\nbeard\ntypical\npole\nbid\nremarkable\nrealise\ncomplain\nentertainment\nbingo\nsoccer\ninsult\nphilip\napply\ntoes\nhappier\nkorea\nseattle\nabby\nacts\nslap\nsheet\nhammer\nproducer\ncatholic\ncolin\ntroy\nneat\nrehearsal\ncovering\nrear\nrailroad\nleonard\ninformed\nbattery\nacademy\neditor\ntoss\ndiner\nsailor\ntha\ninch\ntire\nbroadway\nbump\nlawn\ninvisible\npeanut\nrussia\nquietly\nfond\npurple\nphase\nconvention\nrevolution\ndana\nexcitement\nitem\nthus\nmanhattan\nhitler\nforgetting\nthirsty\nepisode\ncheated\npan\npassenger\ntend\nfooling\ncruise\ncoma\ncritical\ndevelopment\ndiego\nspike\ntragic\nmexican\ncommissioner\nattached\nplaced\nsharing\nhandy\ngraduate\nsuperman\nsuggestion\nadvise\nsignature\ndismissed\naccent\nlabor\nscientist\nhollow\nrobot\nbehalf\nentry\ndiscussion\nhelpful\npermanent\ngeneration\nservant\nassigned\ncaptured\nbrass\npermit\nwidow\nkidnapping\nterrorist\nupper\ndull\njuly\ndime\nretired\npsychiatrist\njoining\ndiscover\ncrawl\nkansa\nvault\nunderground\nlemon\nhail\nfoster\nmagnum\nbargain\nloyal\ntale\nclay\newing\nbeaten\nprecisely\ncombination\nluther\nemployee\nlog\ntattoo\nhawaii\nbasi\nlink\nallen\nneedle\njazz\npam\nbuffalo\nruby\nmarco\nchef\nmistress\nracing\ntreating\ndishe\nattracted\nbacon\npsychic\nchairman\nslim\nunfortunate\nchapter\nsunshine\nfarmer\nrocket\nthumb\nfrog\ncomedy\nintended\nwrapped\nhart\nfeeding\nthreatening\nowned\ntransferred\ncloud\nexplained\nshocked\ndated\ndining\npoliceman\npops\nundercover\nkennedy\ncohen\nhopefully\nmount\nserving\nindividual\nexistence\nhid\nfrie\npicnic\nindustry\nengineer\nboo\nchopper\nreckon\nlend\nloyalty\nsplendid\nworker\nshelter\ndebbie\njacob\nyup\nmanagement\ncarpet\ndivine\nsynchro\nspoil\nintroduced\nbeneath\nsouthern\nappearance\nlazy\nplot\nham\nreturning\nbetrayed\nmedal\ndragged\nreporting\nentering\nwaitress\nhockey\ndestruction\nford\nveronica\nentitled\nvisual\nfingerprint\neagle\nblake\nactive\ndish\ndenied\npuppy\nelectricity\ndiscovery\nunconsciou\ncuts\nperfume\ntemper\noperating\ntheatre\npillow\ntalented\nroommate\ngraham\nsafer\napprove\ndefeat\nscientific\nelephant\nhandling\nassumed\nalike\nasse\nphotograph\nchemical\ntrailer\nheal\ngreek\nabsolute\nstudied\npractical\nrage\nshrink\nserial\nshakespeare\ndiana\nslightly\npotato\napplause\nnecessarily\ngeez\nhalt\nraising\nwhale\nannouncer\nturner\nblanche\npeaceful\ncreep\nwarden\nrandy\ncomplaining\nimmediate\nstraighten\ngig\ntransport\ndentist\nwesley\ninclude\nlaying\naffect\nbitter\ncreepy\nhelpless\nreception\nbillion\nbureau\ngob\nages\nannoying\ntool\nluggage\nassuming\nsafely\ndisturb\nconduct\npotatoe\nnest\nwisdom\nfunction\nmassage\nthrilled\nproduce\nboarding\njewelry\narizona\npatty\ncharley\nanalysi\nnelson\ndelay\npsycho\nharbor\nlimited\nregister\nlatin\nseptember\nspain\nmurray\nreverse\nshed\nelection\nintention\nprofit\nouch\nfetch\nlick\ncolumn\nextreme\nassistance\nemotion\nverdict\nheather\nshawn\nlame\npromotion\nairplane\nherr\noops\nrhythm\neveryday\ncorp\nphoenix\nprotected\nhonored\nstubborn\nvon\nlance\ntorn\nsmarter\nconcept\nclothing\npumpkin\ngrief\ncomic\nsuggesting\ndignity\nsixth\ndeposit\nfranklin\nkay\ninstant\ncommitment\ngotcha\ncanada\nproved\nbits\njefferson\norlean\nstrictly\nacted\nfacing\nthroughout\nlip\ncreative\nsalary\nholly\nrequired\nmarked\neternal\ntissue\nbanana\nrod\ncathy\nguessing\nsubway\ncampu\npope\nlaughed\nbowling\narguing\nconfident\nparanoid\nhomeless\nhector\ndrawn\nrequire\nprivilege\nbarrel\nlamb\nwizard\nwong\nfund\ncarmen\ntwisted\nseparated\ndrown\nmultiple\ncapture\nlung\nstatue\ntraitor\nfleet\nconsequence\nforty\nphiladelphia\ndiscussed\nbegun\nkindly\nexposed\npayment\ndetroit\ncompared\nmeasure\nadorable\ntested\ngoat\npork\nbets\nelvi\neffective\ncandle\ncollar\nhouston\nmars\nshared\ninjured\nlecture\nroot\npublicity\npassport\nroman\nhans\nparked\nfixing\nblond\ndice\nparole\ncelebrating\nbelieving\nsalesman\nbothered\npaperwork\nbooked\nplug\ncrashed\nrumor\nrug\nnanny\nsidney\nunlike\nrode\ntellin\ncal\nfreaked\nlean\nnarrator\ncommunication\ncooperate\nbee\ncoop\nworthy\nwrist\ncaroline\nenormou\nobsessed\npunished\nmisery\nsunset\nconspiracy\nreservation\nsuggested\nannouncement\ncurtain\naustin\nnicky\nkane\ndriven\nlocate\nspecifically\nfooled\nidentified\nrelieved\njeep\nsharon\ncompliment\nstiff\nunable\nabuse\nnaughty\nsum\nballet\nskipper\nspotted\ntense\nrandom\nburger\nalbum\nhappily\ncorporate\ncaesar\nintense\nimpress\ninjury\npraying\naugust\nrembrandt\nslight\nquestioning\nraw\nborrowed\npriority\norganized\nstructure\nbrick\nleon\nfried\ncomplaint\nregistered\nleak\nsucked\nworm\nwarrior\nsurvival\nbleed\nlouder\nsober\ndocument\ndynamite\nspider\nworn\nbranch\nshortly\ndeserved\nrelative\nbudget\nenvelope\nnovel\nshotgun\nfraud\nshaw\novernight\nbucket\nexperienced\nnicely\nbelonged\nheel\napplication\nwarehouse\nexcellency\nstare\nsits\nmassive\nmenu\nskirt\nacid\nbutler\nsigning\ninner\nscholarship\nprovided\nconstant\nsolved\nvisitor\noctober\ncounselor\nkorean\ncollin\nimagined\nscum\ncentre\nfestival\ncleveland\npracticing\nscrewing\ncelebration\ndeadly\nexamine\noath\nbachelor\natlantic\nromeo\ndisturbed\npencil\nashe\ncausing\nconfusing\narrangement\nunfair\nfridge\ninternal\nties\nbounce\nshining\nburden\ncore\nheroin\nhumble\ndummy\ngraduation\nchampionship\nmummy\ncolumbo\nexplode\nappeared\nretire\ndramatic\nobserve\nraining\nroast\nsilk\nshooter\nwha\ndifferently\nannounce\nbartender\nransom\nsuspected\nsealed\ngut\ninvestment\nseventh\ntaxe\ndock\ncoin\nnecklace\nlit\nbait\nhats\nbald\ntarzan\nblessing\nabsurd\nblank\nhumanity\nreese\nfilling\nsworn\ngrip\nfee\nkidney\npunish\natmosphere\nbench\npolish\npacific\nape\nadded\ncracked\nconnect\nspray\npancake\ngathered\nfloating\nporch\ndevelop\nautopsy\nterrified\nquote\ndaylight\nburnt\npace\nmortal\nlynn\nenvy\nhallway\nrelation\nbenjamin\ninterfere\nbearing\nniece\nmill\ncooked\ndelicate\nscale\nsweep\nsmack\ntherapist\nlesbian\nalexander\npreviou\nretreat\nscheduled\ninvestigate\nawhile\nchart\nhelmet\nlouie\nsucceed\nstrategy\nstabbed\nfarewell\npraise\nphysic\nfog\naircraft\ndiscussing\nmoscow\nhudson\nsevere\ntons\nimpact\nscan\nsailing\ncows\nmaniac\nchao\ntriple\ncivilian\nburke\noldest\nowes\nflush\ncellar\nindependent\ndanced\nvessel\nalternative\nheight\nreveal\nhallelujah\nstella\nvolunteer\ndeed\nthompson\nupside\ngloriou\ndebate\ncalvin\nbrandon\nhanded\nfaint\nworthless\nstinking\nerror\namber\nladder\nphysically\ntelegram\nwhatsoever\nresource\narts\nweb\npoet\ngasp\nhint\ndelightful\namusing\nbonu\nstunt\ngrey\nash\nbree\nclosely\nfairly\nlocated\nhorror\nadmitted\ntips\njeremy\nrented\ninvestigating\nbetray\nsnack\nmadison\nconclusion\nfaithful\nwars\npopcorn\nphotographer\nalliance\nsomewhat\npopulation\nphrase\nmagical\nrecovery\nthieve\npenalty\ntournament\nreed\ndisturbing\ndamaged\nouter\ndale\ndescribed\nchew\ncrawling\nwashing\ndiscipline\ntakin\nrex\nprofession\ncart\nflame\nperimeter\nwax\nultimate\nkindness\ngently\nterror\nbarking\ncargo\nyankee\nhopper\nbret\nrecognized\nassociate\ncoroner\ncertificate\ndiary\nswamp\nclosest\npreparing\nlighter\nstall\nbroadcast\njock\nruss\nappetite\ncrowded\nvariou\nhopeless\nplanted\ntechnique\nobey\nfluid\nhostile\nritual\nbarbecue\ndug\nsins\nwhack\nmotorcycle\nnoah\ncontrary\nweakness\ncreek\nauction\ntender\noven\nspiritual\njournal\ndori\ndial\nstorage\nval\nadvanced\nmarilyn\nhelio\nconstantly\nembarrass\nrepair\nquitting\nfork\nreunion\nmelissa\naccidentally\nfiled\nlipstick\npepper\nunexpected\nrecovered\ncough\nproposal\nprotest\nwaking\nmankind\nstab\nnovember\nsupreme\ngoddess\nhurricane\nswore\nalmighty\ninfection\nwrestling\ncease\nbeam\nfortunately\ncrossing\nconflict\nprimary\ncolour\ncannon\nflu\nshrimp\ndeer\nohio\ncemetery\nsexually\nchemistry\nballoon\nstuffed\nharmless\nfame\ntin\nthrone\nrequested\nsetup\ndrain\nfold\nelectrical\nmorgue\nrig\npimp\ndistant\ntan\npetty\nviciou\nsymbol\nbriefcase\nevan\nclarence\nvulnerable\nbeds\nsleepy\ndel\nconvenient\nincrease\nforbid\ntension\nseated\nbanging\nsolo\nhack\nraid\ncomrade\ndisplay\nthreaten\nburst\ncuriosity\nslice\ntransmission\neli\ncommunicate\nbutcher\ncandidate\ngallery\ninvasion\nwee\nlunatic\nrank\nrobe\nlaser\ntil\nwoody\nregarding\nrolled\nspoiled\nspill\nreference\nscar\ncompete\nkiddo\ndrum\nlimo\nfisher\ndisappoint\nchased\ncrushed\ntremendou\nnickel\nmadness\naffection\nretirement\nresistance\narnold\ndizzy\nadopted\naustralia\nsoftware\ngranny\nrising\nthrill\nrecorded\nanonymou\nhaircut\nlads\ndetermine\napproval\nfry\nhorny\ninstinct\nsequence\ninn\nrefrigerator\ncourtroom\nharrison\ncompare\nsympathy\nceiling\nribs\nalibi\nwig\nnearby\nindicate\npointing\nbare\ncabinet\ncivilization\ndoorbell\ncane\ndelta\ngenerally\nformal\njar\nplague\nreminded\ntore\ntramp\nfelix\nmisunderstanding\narrival\nprior\nphilosophy\nfur\ninfected\nfootage\nsheila\nqualified\nreplaced\nresidence\nphony\ntossed\nsmash\nnative\nillusion\ndepth\ndenver\ncocaine\nwished\ntechnical\nconvicted\ncape\nbrook\nfortunate\nperspective\nsweating\nmature\nsang\ncongress\nradiation\nharmony\nyacht\nshelly\nlarger\ngenuine\nsixteen\nshield\ncanyon\nkent\nlori\ninsisted\nmademoiselle\nlan\ndedicated\njudging\nautograph\nmick\nestablished\nminimum\npresume\ntraditional\npad\ndoomed\ncocksucker\ncourtesy\neastern\nassociation\nscandal\npanty\nalpha\njuliu\nfletcher\nimprove\ncapacity\ninstrument\nabandon\nallergic\nconsciousness\nwhispering\npony\nski\nmissy\nenterprise\nweaver\nmccoy\nbelle\nandromeda\nneeding\nreaching\nhawkeye\nmomma\nversu\nhose\nmessenger\nmole\nsaunder\nbreeze\nstream\nrash\ntray\nviolet\nexception\nrecover\ndevoted\ndisgrace\npale\nidentification\nworship\nankle\nsurgical\ndefence\nmilo\nattacking\ndreadful\nmanual\nbubble\ntuna\npod\ncooperation\neternity\nsymptom\ngrandson\nrainbow\npassword\ndeb\nmae\nscaring\nexisted\nsearched\ndip\ntricky\ndepression\ntuck\nchapel\naggressive\nsickness\nforgiveness\nauthor\nmartini\npopped\nsmelled\nsneaking\nbusinessman\nwhitey\nfinishing\nfocused\nwandering\nwhisper\nkathy\nlargest\nclimbing\nproposition\nmethod\nwelfare\nhustle\nwiped\nmere\nditch\nlounge\nminu\nprosecution\nformula\nauntie\nabbott\naccurate\nassist\nforehead\nattic\nsis\narrow\nsal\ncynthia\ndefending\nsaddle\ngroom\napologise\nflattered\ndestroying\nthoughtful\nshiny\nexclusive\nkisse\ndisguise\nbracelet\nrack\ncue\nsoil\ngossip\ngrounded\nsustained\nhamburger\nsausage\nembassy\nvital\ncreating\ninstitution\nmaximum\ndodge\njoel\naddition\nbore\ngratitude\ngraduated\nprinciple\naspirin\nliquid\nrot\narriving\nadore\npoisoned\nblackmail\npierre\nbailey\nrisky\nexpense\ncorporation\nrider\nshaft\nmoore\nattempted\nreceiving\ninterrupting\nswitched\ncompleted\ncans\nsunny\nauto\ninsanity\ndrowned\nahem\ncuba\nperry\nimportance\ninspired\npassage\nterminal\ngroan\nmagician\nsub\nmona\ncontent\npickup\nzip\nunto\nspite\nlegally\nbelief\nhush\nrecipe\nspoon\nexhibit\npointed\nadministration\nstove\nforbidden\ndecember\nwired\nembrace\ndeclare\nseed\ncommunist\nkarate\nlizzie\nreact\nbold\npeculiar\nviolation\nprep\ngenetic\ntrophy\nbass\nprostitute\nrobinson\naccomplished\noffended\nlegitimate\nhunch\njenna\nnicer\nnearest\nincluded\nbacked\nton\nego\nskie\nink\nprotocol\njolly\neaster\numbrella\nchili\ngram\nfloat\ntortured\nmobile\ncarriage\ndammit\nstitch\njuan\napproximately\nobservation\noutstanding\nchess\npotion\nguessed\ndealt\noccur\ngesture\ncontacted\nracket\naisle\nreceipt\nconsent\nbathing\nconcrete\nhaunted\nadvertising\nshepherd\nranger\nbillie\nruining\nincome\nanchor\nscotland\njulian\nalison\ndistracted\nlogical\ncursed\ncolored\nsucking\nwealthy\nprescription\nguidance\nmonk\nwang\ntops\nregard\nbrutal\nfist\ntide\nfreshman\nolive\nvictoria\npirate\nhamilton\nrefer\nachieve\nowed\nideal\nspinning\npuzzle\nresident\nboob\nprecinct\nlobster\nperformed\nmisse\nsuspicion\nbreakdown\nsuspended\ncasual\nagenda\nbalcony\nmelt\ncasualty\nclaimed\nbizarre\ncanceled\ncelebrity\npanel\narmor\nsissy\nspencer\nalfred\nbegged\njammed\ndraft\nillness\ndistress\njoyce\nsandra\ndonny\nsamson\ncontinued\ngathering\nscheme\nfactor\nelected\nwhipped\nsalute\norgan\ntick\njewel\nboxing\nsylvia\nordering\nliable\nbackyard\nhonorable\ndorm\nabortion\nmutual\nbent\nhonesty\ndrowning\npresentation\nrally\nplatoon\nharriet\ninviting\nposted\nnailed\nannual\nnotify\nintegrity\nwooden\npublished\nscrambled\nchristine\nrely\nquicker\nreserve\nbounty\nprosecutor\nglen\nmoe\ntucker\nchad\ncheek\ngraciou\nsavage\ndougla\nants\ncraig\noccasionally\nfuss\namongst\njaw\nsubstance\nattending\ndisorder\nmose\nconfusion\nweigh\njelly\ncalendar\ncarnival\nmack\nlester\nharsh\nfatal\nhysterical\ninspiration\nmedium\nnorthern\ndearest\nbaltimore\nsubmarine\nchi\nhaul\nstrain\ncompound\nbam\nmeter\nridge\njin\nariel\nbuys\nexpose\nlifted\naha\ncooler\neuropean\ngag\nmemorial\nsector\nherd\nsoviet\napollo\nerin\ncaring\nnowaday\nsentimental\npursuit\nobjective\nfeds\nelder\nkatherine\nstrict\ncongratulate\nnarrow\nsmashed\ncompromise\nlength\nsting\ncord\nguardian\nmule\npaulie\nresting\nbeautifully\nsmoked\nplead\nfax\nlonesome\ncontrolled\nrelaxed\ncrie\nautomatic\ngrunt\nsimpson\nstepping\nsatisfaction\noriginally\nintimate\nshelf\nnun\ntolerate\nblaming\nemotionally\nsubtle\nhousehold\nvolume\ngrease\nstud\nvoted\nhobby\nmoonlight\nsemester\ntis\nvanessa\nbaldrick\nconvincing\ncleaner\nknive\ngeek\nfrankenstein\neugene\neleanor\ntoby\nexplaining\nopposed\nelement\nspeaker\nresort\npervert\nmyth\nfountain\ncommanding\nnevada\ncrab\nyah\nkang\ncurrently\ndomestic\nteenager\ngravity\nlabel\nrazor\npledge\nbolt\nyea\nvisited\neager\nmessy\nteenage\nslick\neighth\ndispatch\nelectronic\nsorrow\nclearance\nchow\necho\nclamp\ncollecting\nmaintenance\nmug\nshovel\nplea\nrio\nshorty\notto\navoiding\nhardware\nattraction\ncoordinate\nswan\nkerry\nsensible\nconsciou\npose\nnichola\nhan\nslightest\nsophisticated\nblocked\ntroubled\ncolleague\nnickname\nyay\naffected\nanxiety\nloop\nclassified\ngreeting\nafrican\nbart\nspreading\ntheft\nremaining\nobligation\nmed\npsych\npainter\nlottery\nsamuel\nmonroe\ntrey\nhorace\nreferring\ntraveled\npsychological\nproposed\ndriveway\nwoo\nrarely\nhardest\nswallowed\nstrongly\nconfidential\nlogic\nnegotiate\nonline\nfeast\nsponge\npreacher\nrabbi\npeyton\nhearst\nbaked\njanuary\nscissor\nlodge\nholland\npedro\ncovenant\nmiriam\ncircuit\npossessed\nleap\ncommonwealth\nhomer\nproven\nurge\nhumiliated\nguaranteed\nwishing\ndreamt\nenforcement\nbrake\nmississippi\ngalaxy\ndee\nbaxter\nming\ndisagree\nendless\ninappropriate\ngreedy\nvegetable\nfeather\ndot\ndisk\ngail\nrejected\nbicycle\nwithdraw\nfrequency\nmattress\ndemocracy\nmemo\nmelody\npolly\nandre\nvirgil\nrespected\npromising\nnotion\ninnocence\ncopper\ndexter\ndragging\nmice\ncoal\nconsideration\namateur\nneedn\ngown\nninth\nmarching\nsiren\npregnancy\npier\ninternet\nsalmon\natlanta\narchitect\nstarboard\numm\nsawyer\nskinner\ndeclared\nfourteen\nhike\nregistration\ngasoline\nsurvivor\nengineering\ndetention\nvain\ncancelled\nurine\nbeep\nvenice\nmari\npronounce\nclearing\nsignificant\napproved\nriot\nforgiven\nrobbing\nkidnap\nexplosive\nvows\nlaboratory\nrehab\nairline\nmorphine\nstewart\nsenate\nstark\nsloan\ninvolve\nlined\nchoke\nwardrobe\ngranddaughter\nnaive\nphoned\ngrowth\nmustard\nmansion\ncheerleader\nbeeping\ntiffany\nhappiest\nstew\nram\nbutch\nwinchester\nextend\ntearing\npursue\nwhereabout\naltogether\ndrift\noffensive\ndischarge\nclick\nginger\nquest\nstern\nluckily\npersuade\ncups\nhealing\nliterature\npsychotic\ncustom\ntech\ncanal\ncarrier\nangelu\nbullock\ninitial\nhereby\nperforming\npurchase\nregulation\nhay\ntribe\nearthquake\ncongressman\nspilled\nintact\nbacking\ndepressing\nfrighten\nwealth\nchap\ncereal\nbein\npeach\nconvict\nsurf\nrodney\ncounted\nestablish\noutrageou\nbreed\ncompanion\nlighting\nnursing\nbake\nunderwater\npond\nconnecticut\nabsence\ntasty\nfootstep\nhairy\nshipping\nshipment\nsettlement\nstripe\ncolorado\nwebster\ncrashing\ndeceased\nswiss\nglobal\ndiving\nprophecy\nramon\nfaced\nliking\ncharging\nwhew\nelegant\nbunk\nspark\nlease\nsyndrome\nbronx\nvelvet\nchester\nignorant\ndeliberately\ncompassion\nscenario\npuke\nauthorized\nbrace\ntimer\nantonio\nfiguring\novertime\ndefine\nstraw\ncoverage\nbaggage\nscrub\nsperm\nwillow\nscreech\nexplore\nreplacement\nbrat\nerase\nbreach\nbluff\ncavalry\nashore\nnapoleon\nassured\nunnecessary\nbedtime\nstruggling\novercome\nstain\nwheelchair\ncrib\npine\ncarolina\nhugh\nlasted\nelsewhere\nhottest\nshocking\ncivilized\ndistinguished\nincoming\ndental\nest\naccountant\ncamping\ndefinite\nstarve\napplied\nfare\nengage\npudding\ncountess\nyelled\nentertain\nswinging\nacknowledge\nelbow\nphysician\nscam\nplatform\nearring\nessay\ncarson\nheavily\nironic\npinch\nrendezvou\nden\nstadium\nyen\nstack\nunpleasant\nvast\ncloth\nbathtub\nlawsuit\ninvestigator\njournalist\ncharmed\nzeus\nmadeline\npositively\ncontain\nbumped\nisolated\npounding\ncreation\neighteen\nfiction\nchoru\ninvention\nketchup\ncorrectly\nprotective\nantique\nsunrise\nhips\ncomb\nbats\nnoodle\nencourage\ndirected\ncured\nbribe\ndash\nmusician\ngibson\nfrederick\nmontgomery\nsurprising\nluxury\nrushing\nahold\nding\nherman\ndepending\nprinted\npassionate\nexotic\ninsulted\nfuriou\nvoyage\ngarlic\ncarpenter\ndolly\nelk\ndickie\neliminate\nsincere\nsteer\ntrading\nposter\njuliet\ncinderella\nshade\nsupervisor\nscent\nconfessed\nstereo\ncompartment\nbuchanan\ndrake\nsark\nslipping\ncracking\nboil\nshook\nbehold\nconviction\nparlor\npeak\nmontana\nheller\npouring\nslack\nwit\npoisoning\nstamp\nflashlight\nspaghetti\nassassin\nwolve\nbanner\ncolony\nlighten\nreliable\nignored\nstir\nshallow\nnevertheless\ngrocery\nholler\nhandwriting\nmortgage\nrib\ntomato\npigeon\nplaza\nskate\nrandall\nvivian\nfayed\nadditional\nmodest\nshorter\nsloppy\nhumiliating\npals\ndestination\nhunger\ncycle\nbiological\nglue\ninspection\nammunition\nharassment\nmayday\nnewport\nwander\ndespair\nsofa\ndeadline\nuniversal\nprobation\narchie\nrevealed\nevidently\naccomplish\nshaving\ndivide\nfastest\nfeature\npoke\nrecognise\nmichigan\nhousekeeper\npentagon\nbattalion\ndocumentary\nbeau\ndesperately\npressed\nsour\nfuzzy\npajama\nmuffin\nslam\ndefinition\nseventeen\nbon\neconomy\nqueer\nvet\nmartial\npresented\nbusting\nremembering\nsweetest\nhilariou\nobliged\nstreak\nneighbourhood\ntow\nargh\nsenor\ngilbert\ntrusting\nfrightening\nvariety\nclassy\ntab\nvacuum\ncracker\ndisco\ncheque\ncurly\ntsk\nalma\ncollected\nquestioned\noccupied\ntasted\nblocking\nresent\nspine\nfacial\nglow\njealousy\nscored\nconsistent\nwheat\nroller\norphan\nswitzerland\nsuing\nhooray\ndam\nappreciated\nprettiest\nsticky\nbeware\njanitor\ncadillac\nnaval\nbodyguard\nhaye\nhandful\nnicest\nwitnessed\nexposure\ncuff\nmillionaire\nera\nflood\nautomobile\nmedic\ngabriel\nhugo\ndeline\nbrett\nbrewster\ncrooked\nattract\ntease\nresume\naccuse\nmentally\ndatabase\nclip\npets\nattaboy\ngenerator\ntoad\nsimmon\npressing\nfeared\nannounced\nspectacular\nlethal\ncollapsed\nobsession\ncafeteria\ninterrogation\nscoop\ncraft\ncrook\nonion\nintel\nexpedition\nlucille\nhyde\nsophia\nmerlin\nentertaining\ninevitable\ncozy\nseeking\nultimately\ndelight\nrespectable\nshack\norbit\nkirby\nblamed\nadjust\nessence\npreserve\nfarther\nfirework\nsuction\nchauffeur\ntomb\nriley\nsatisfy\ndeveloping\nsleeve\nintent\npromoted\nrelevant\nfade\nquarrel\nscope\noak\nevacuate\ndoom\nrepublic\nowl\ndifficulty\nfitting\nconsult\nfelony\nrubbish\nknot\npresidential\nhomecoming\nquantum\nencounter\nlisted\ntaller\nheartbeat\nrelieve\ndefeated\nframed\nlust\ncorridor\nvest\naudio\ntrainer\ndove\nstanford\nmisunderstood\ntransportation\nvanished\nissued\nstressed\ncollapse\nforeman\ngorilla\ndusty\nmadonna\nrodeo\nmia\nvera\nphylli\nvein\nloosen\npunched\neducated\nidentical\nconcentration\nsubmit\nmaiden\nheavenly\nconstitution\ngrid\nfreeway\nstrawberry\nmaine\nburglar\nghetto\nshuttle\nmoose\npinky\nblair\ncola\nruled\nsane\nchewing\nscumbag\nprey\nexamination\ntactical\nlemonade\norchestra\nbutterfly\nassassination\nbloom\nhah\noui\ncol\nsol\nunlock\npossess\nconfirmation\nsew\nbark\nweep\nfebruary\nartillery\nmonte\nmildred\nwarp\nhesitate\nhiring\nsidewalk\npsychology\nspying\ndismiss\nancestor\nwaltz\npuppet\nsquirrel\nbarber\nrunway\nimportantly\ndefensive\nslaughter\nreader\ngodfather\njoshua\njasmine\narcher\ndisappointment\nanyplace\nrang\nsixty\nmint\npolitician\nambush\nportrait\nhee\nroland\ntougher\nforcing\nchoosing\ndeserted\nrescued\ntourist\nhatred\nvengeance\nvow\nasian\nleopard\ngregory\nexamined\npopping\nfailing\nclumsy\nextension\ndeparture\nperfection\nbehaviour\npause\ndigital\nhanna\ninsulting\ndelayed\nequally\nhideou\nemployer\nthankful\nmock\nammo\nbin\nnegro\ntango\nflorence\ncampbell\ndwight\nambition\nacquaintance\noffence\nfinance\naddict\npeel\nethic\nsponsor\nrebel\ndonkey\norphanage\nferry\nant\nhelm\nerica\nrecommended\nspecialty\nemployment\npeek\nstray\nwrecked\ngraveyard\ncrank\nblouse\nlandlord\nkneel\nevolution\ngangster\nbees\nprophet\nwarner\nholt\ntopic\nunacceptable\ncorrupt\njurisdiction\nflirting\nheadach\nartery\nchoir\nappointed\nrepeating\nrepresentative\ndiaper\ndose\nasia\npartnership\ncottage\nspice\negypt\nnova\niris\nacceptable\nstalking\nbruise\nhumour\nmadman\neinstein\ngravy\nhistorical\nimpulse\nsherlock\natlanti\nrushed\nsole\ngreet\nproduced\nexpectation\ndenial\nthirteen\nlone\nbrazil\nkung\ntrance\ninterrupted\ndisrespect\ninterior\nadvised\ngutter\ndesigner\nrealised\ntext\ntribute\nmarker\nque\nshoo\ncarbon\nstripper\ncolt\nolivia\nchaplin\narrogant\nwaving\noffend\nglobe\nvibe\nheir\nkentucky\ngunfire\nmarble\ngoofy\nprecise\nrepay\nleaf\njunkie\nallowance\nboogie\ndont\ngained\nslower\nspecialist\nfugitive\nbuyer\nfracture\nuntie\nboulevard\nvideotape\nabraham\nchinatown\nana\narmstrong\ncaution\nhandcuff\nstrap\nfreezer\nprimitive\nthread\nvirtue\nhunk\nmode\ntrouser\ncondom\nrep\nbanquet\nslipper\ngolly\nvalet\ntumor\noverride\nbuddha\nhup\ndante\nfay\ncassie\nregardless\nsupposedly\nfragile\npanicked\nirrelevant\nwaist\nsecured\nhanged\nnarcotic\nsensor\nsobbing\nsaloon\nfanny\ndom\ntammy\nmarc\namazed\nappreciation\ndetect\nmajority\njuvenile\nhog\nbackstage\nwhistling\ndrip\nskeleton\nfranc\npeacock\nsecretly\nmotto\nsip\nunstable\nchoking\nplayground\nasset\nimmortal\npublish\nsyrup\ntransplant\nfatty\nvietnamese\nthorn\npremise\noverboard\nfireplace\nfunky\naltar\ntreason\namigo\nlyric\ngrunting\njade\nhilary\nunlikely\nunderestimate\npurely\ndried\nskipped\nreserved\nrecommendation\nblink\nmechanic\nads\ncafe\nribbon\nreno\njingle\nrosa\nraine\ngladly\nnoisy\nbuckle\nstash\nbluffing\nutter\nresign\npneumonia\npayroll\nhound\nflick\nmaxwell\nlynch\ntara\nreconsider\nreflection\njustify\nmainly\nregion\nsalvation\nrational\nlegacy\ncontempt\ncocoa\nspelling\ndiplomatic\ncamel\nyoungest\nclimbed\nfreaky\nfrustrated\nflavor\nloneliness\nparamedic\ntoothbrush\nsupermarket\nabducted\nnemo\npissing\ntorch\nconquer\nspeeding\nstoned\nstatic\ncanadian\nplasma\nherb\nlulu\nensure\ncrappy\nsmelling\nflipped\nefficient\nvisible\nrestore\nslapped\neconomic\nslug\npsst\npar\nrunner\ncolumbu\ntouchdown\nbirdie\naccusing\nupdate\nlifestyle\nsinking\nrecorder\nmustache\nrookie\nsketch\nquiz\nchronic\nindistinct\nseoul\nhath\nrosemary\nmemphi\nshanghai\nyang\ncordy\noverwhelming\nsnapped\ncareless\nlid\nsmiled\ncheaper\ntricked\ncompromised\nmaker\nreckless\nartistic\nmaps\nhumming\ncoughing\nlicence\nroosevelt\nskating\ndagger\nethel\nwalsh\nfinn\napache\nallowing\ntracked\nconcerning\nbiting\ndisposal\nchildish\nadjourned\nabroad\nblunt\nmechanical\nbiology\nweasel\ntoxic\nstrangled\nutah\ngale\ndistract\ninvolvement\nutterly\nsincerely\nheap\nselected\ndearly\nsensation\nnumb\nleadership\nbushe\nedition\ngoddamned\nciao\ncolumbia\naxe\nvenu\ncetera\nconsulate\nknox\nwolfram\nreduced\nmeaningless\nverify\nloading\nresponding\nsued\nseparation\nfuse\ncrop\nfaculty\nmerci\ncarlo\nbrent\nembarrassment\ndecade\nimagining\nscreamed\nsuitable\nresolve\nessential\npartial\nplumbing\nrestless\npension\nhence\nvalve\njockey\nlizard\nregiment\nvienna\narc\njudith\ndeepest\nseize\ntranslate\nartificial\nrental\nuptown\nhum\nracist\nbeaver\nnoted\npermanently\nvolunteered\nmild\nmerchandise\nconvenience\nfabric\ngreed\nreply\nmoaning\nassembly\ntickle\nchuckling\nfrost\ndigger\ndink\nwhining\npreliminary\ntipped\nalter\nfierce\ngrim\nsadness\nrag\nhomeland\nprinceton\npussycat\npageant\ncheyenne\npretended\nlongest\ndelivering\nambitiou\nthoroughly\nconfuse\nswept\nsufficient\nestimate\ndiscount\nbroom\ngrain\nprogrammed\nbanker\nmarketing\ndim\nquarterback\nvoodoo\nvanquish\npooh\nstrongest\nelaborate\naccompany\nelementary\nrelate\nburial\npsychiatric\nspecimen\nmoms\nmeds\nviolin\ncollier\nformed\nrubbing\nventure\ntactic\ninvest\nspooky\naffirmative\ngulf\nonboard\nsoftly\nkitten\nclap\nvoting\nhomosexual\nyearbook\nfuller\nnash\nthorough\nsadly\nsought\nsouvenir\npumping\nsewer\nopponent\ninstructor\nyank\nraft\nmarina\namelia\nprettier\ntranslation\nlosse\npennsylvania\nscarf\nrobber\nadoption\nspa\ntreaty\nbunker\nbatman\ncutter\ndeborah\nhanding\ninstructed\nhumiliation\nhotter\nprayed\nsubstitute\nlimb\ninventory\nchatter\nadopt\nacademic\nlens\nverse\nactivate\nrealm\nmafia\ntad\nbloke\nernest\nlilly\nmaya\ninterference\nirresponsible\nsupportive\nweekly\ntriumph\nsunk\nurban\npeas\nflock\nfritz\ngideon\nblackie\nsnuck\nstarved\ndecency\nsunlight\nbabysitter\nsolar\ndimension\nflank\nhamlet\nquack\nlin\nlightly\nungrateful\nrealistic\ncontained\ninvent\nunload\nathlete\ncurve\ncommence\nmidget\ntutor\npickle\nprogramme\nnotebook\nabort\nsupporting\ncrucial\nbugging\nheroic\nintellectual\nphenomenon\ncement\nschmuck\nbidding\nasylum\nacre\ncoconut\ncurfew\nsalon\nbonjour\npike\ndudley\nviolated\ngrasp\nsheer\nirony\nrepresenting\nrecognition\nfeminine\nrail\nindustrial\noversea\nflee\nbriefing\nspie\nsneaker\njoker\nbing\nalabama\ngarrison\ninstantly\ntemporarily\nchopped\nselection\nfiling\nflown\nhating\ncondemned\nmicrophone\nnipple\nintern\nbritain\nspear\nbulldog\nconsiderable\nacquainted\ncommitting\nhospitality\nvague\nlining\npinned\nabused\nfilth\ndoughnut\ndryer\npenthouse\naddicted\nmetro\nriddle\nrach\njasper\nimproved\nmatching\ninstalled\nboost\ndespise\nmonitoring\naccounting\nauthentic\nrehearse\nprotein\nfaking\nfreud\npublisher\nwisconsin\nexpelled\njuda\nsurfing\ngrowling\nproving\nenthusiasm\ngifted\nconcussion\nblasted\npins\nplumber\nharlem\ntrek\npanama\nkeen\nstrangely\ndared\ntapped\nsmartest\nacquired\nscratched\nwhoop\naltered\nloaf\nyummy\nhorizon\ngracia\nmarathon\nduchess\nsuzanne\nbalboa\nbarton\nsteele\ndivided\nwarmth\nshaved\nlookout\ngrill\norigin\npuff\nclassroom\ncherish\nguinea\nsurvey\nyoga\ncult\ncrow\njose\nquarantine\nhick\nwerewolf\nfleming\njosie\ninconvenience\nsweaty\ncontrolling\ngrudge\npeep\nvile\nbuffet\ndischarged\nclaw\nswine\nles\nlouisiana\nbarrack\ntrooper\nchang\nreferred\nslippery\npromote\nlowest\nendure\nhump\nrhyme\nvent\ncourthouse\ndoggy\nevaluation\nadvisor\nsupernatural\njets\nprobe\nblackout\noklahoma\nmissouri\npiggy\ngreece\nallah\nmarge\nstriking\nparticipate\nremark\nradiu\nfled\nsacrificed\nclassical\nparallel\ndandy\nmash\nrevolutionary\nvilla\nsquadron\ncontribution\nremained\nundo\nticking\nstrangle\nseas\nrapid\nscrap\norderly\nbosse\nsquash\nrocking\nalaska\nvermont\ncain\ncomforting\npoured\npermitted\nrequesting\ntraded\nfainted\nimaginary\ncaller\nbugger\nsuspension\nsushi\nmarvellou\nsniper\nportal\nmanning\nslater\nflint\nlifting\nportion\nexperiencing\ntripped\nimmune\npoverty\nbuzzing\nrays\nfisherman\npawn\ndoe\nposse\nantidote\nwah\norganize\napproached\ntraced\nchilly\nshutting\nhealed\noral\ncollector\ndisappearance\nactivated\norganic\ntomatoe\ntruce\nwebsite\nballroom\ngasping\nsanctuary\nnixon\nsander\ndoo\nhawkin\nhasting\nnotified\nlinked\njuicy\nachieved\nreduce\ntackle\ndine\nleash\ndiagnosi\ndrugstore\nmold\ncontainer\nbarbie\nmillennium\nsuperintendent\npastor\nmin\ngunther\nalec\nbannister\nupsetting\nconfront\nintroduction\nblend\ntrim\nradical\ngap\ntaped\nturf\npaycheck\nkin\niced\ncorruption\nspinal\nnuns\ntriangle\nmelon\nrichmond\ndemanding\nterrifying\ngreatly\nequipped\nlure\nleaning\nflowing\nbouncing\nseminar\nolympic\namsterdam\npablo\njerusalem\ncheng\nbetrayal\nsneaky\nreject\nfroze\ntemptation\nforged\ncanva\naccomplice\nplayboy\ndang\npasta\nvisa\nimmunity\nstepmother\napparent\ndevastated\ndisappearing\ninherited\nteasing\nfreely\nboiling\nhacked\nneutral\nsplash\nintercept\nmagnetic\nshampoo\nairborne\ninfant\ncondo\nflare\npetition\nchanting\ncuban\nhull\npadre\nronald\nherbert\nhurley\ncoco\nshipped\nshattered\nheadline\ncoolest\nrestored\ndaring\ncompetitive\ncanned\nchore\ngrandparent\nhandkerchief\ngardener\nops\nrube\ncoca\nautomatically\nhumiliate\nextended\nprofound\nrepresented\nexquisite\nripe\nreflect\nsentenced\nspontaneou\nitch\ngreatness\ntailor\ndork\nchimney\nchubby\ninformant\nbate\nclaiming\nbatch\nlocking\nbummer\ntenth\npriceless\ncasting\nweary\nmailbox\nmassachusett\nrye\ngroove\nvillain\nignition\nskiing\nbrotherhood\nmartinez\nsaigon\ncombined\nstroll\ndevotion\npostcard\nruthless\nsmelly\nmop\ncounseling\ninjection\nchunk\npuerto\noregon\nbandit\nbender\nsonar\ncastro\nscrape\npreferred\nsettling\npry\nestablishment\nfingernail\nretrieve\noccupation\nvanity\ncocky\nunlucky\nmorale\nsalvage\nchattering\ntrumpet\ncha\nchancellor\nvirtually\nstunning\ndestined\nqualify\nemployed\ncurb\nruling\nrestricted\nsecondary\nvoid\nelderly\ngivin\nchump\ncomedian\nteen\ngiggling\ncrate\nclan\namendment\nterrorism\napes\ndixie\ngerald\nferri\ndelilah\nincreased\nignoring\nhitch\ntighter\nkeeper\nalia\ndialogue\nlabs\ndonor\nblackjack\nphantom\ncardinal\nbubba\nangu\nhulk\nrom\nextent\ncomplication\ndiscreet\ncategory\npunching\ninsecure\nsteering\nlively\nhousing\ncunning\nwhacked\nnursery\nexhibition\nrunaway\ncompass\npanting\nyum\nwright\nrev\ncora\naccepting\nrisking\nimpatient\npreparation\nworthwhile\ndenying\ntoughest\nchallenged\nrichest\nuptight\njudged\nmanly\nounce\nrepublican\ntuition\nyield\ngeneva\nkidnapper\njupiter\nfink\ngen\njosephine\nnorma\ngareth\nproviding\nadding\nmatched\nsensational\ntoken\nlegendary\nroar\ntransmitter\npeasant\ntrout\nmilton\nmar\nfinch\ndomino\ncontinuing\nripping\neasiest\nattempting\ninvolving\noverheard\nportable\nerrand\nnorthwest\nindependence\nprank\ngrape\ntennessee\ndunno\nrating\njinx\npyramid\ncharleston\nreef\nreactor\ngoddam\nshelley\nsignor\nstumbled\nintroducing\npredict\nsplitting\nexpertise\nindicated\ntempted\ndumping\nwarming\nalleged\nnod\nliberal\nvanilla\ndonate\nformation\nduh\ndumpster\nusa\ndinosaur\negyptian\nhoo\nbatter\ntruman\nquincy\ngrabbing\nspitting\ncrawled\nexcused\ninvested\napiece\nbladder\ncultural\nvegetarian\ncardiac\nmassacre\nwager\naces\ncorny\neyewitness\nwrench\nmutt\nale\nastronaut\nbeethoven\ndes\ndolphin\nnana\npoppy\nmerger\nfowler\nunderstandable\nnewest\noverwhelmed\nmelted\nadds\noutcome\ndisturbance\nshortcut\nbuse\nwilderness\nbled\nsunglass\nbuzzer\nfiance\nrascal\nsemen\nflatter\ndetailed\nassociated\nflirt\ndislike\ndistraction\nclam\nrighteou\nbulb\nforensic\nlitter\nswedish\nerotic\nroyalty\nbookstore\nserver\nnaomi\noccasional\ngreasy\nbundle\nsnatch\nawait\nhangover\nwhiz\nfulfill\npostpone\nexperimental\nmicrowave\nvirginity\nerased\nhometown\nwrath\naddiction\npea\nminnesota\npicasso\nturkish\neden\nark\nmarian\nbehaving\nattended\nimprovement\nprivately\nexploded\nobserved\ngrandchildren\nidiotic\nhunted\nbarge\ninspire\nricher\nsewing\nmetaphor\nfilming\ntravelling\naltitude\nphotography\ncinema\nwage\ncarrot\ntoaster\nrudder\nlang\nkhan\nira\nreg\naspect\ncarved\nunarmed\nswift\nathletic\nsabotage\nmissu\npolicemen\nsummon\nbombed\nhazard\ncaribbean\ndye\nthrust\nbeacon\nasthma\ninmate\nrooster\ngrove\nfederation\nsanto\nscrooge\nnoticing\npitiful\nthigh\nconditioning\ngetaway\nfreight\ntestified\nvase\nboxer\nswat\nministry\nfez\nfei\nflattering\nrisked\npayback\nkindergarten\nlicked\nharvest\ncaviar\noperational\ntonic\nneighbour\nalas\nfury\njournalism\nmercury\nhare\nbeck\nneal\nwheeler\ndolore\nbryan\njohnnie\nsuccessfully\nchallenging\ncontribute\nswitching\nrigged\nunlocked\naddressed\nsimpler\nslit\nsympathetic\nthanked\nunreasonable\nyuck\nincompetent\nstalling\nitalian\nrainy\ncrusade\ntripping\npublishing\nmating\nsirs\ntreasury\nmatrix\nlionel\nsounding\naiming\nshoved\ngaining\nincidentally\nscenery\ndaytime\nprocessing\nrival\nautumn\nbuns\nmoustache\nintercourse\ngroovy\noyster\nberkeley\ncam\nelf\nschultz\nsurrounding\nreminder\npowerless\nawaiting\narresting\npercentage\nconservative\nalongside\ncompeting\nlaunched\nshan\ncartoon\npitching\ncritic\nmcdonald\npact\ndalton\ncarolyn\nsully\npoking\nagony\ninsensitive\nveteran\namusement\nmacho\nresignation\nsliding\nnon\nbiscuit\npaddle\nlangley\ncatcher\nserum\nnewton\njap\nlambert\nstraightened\nscattered\nlent\ngrind\npurchased\ncheerful\ngigantic\nmenace\nthirst\nfasten\nobtain\nmechanism\nfreed\nparalyzed\nstocking\nbums\nseizure\ndictionary\nshowtime\npub\nrogue\ntractor\ncathedral\nswimmer\nbumpy\ndonovan\nconducting\nextensive\ninfo\noverreacting\nscratching\nstunned\nrapidly\ntidy\nnotoriou\nguarding\nhostess\nmorality\nlayer\nblinded\njackpot\nboundary\nlace\njudgement\nhomo\npractise\namnesia\nbrunch\npremiere\nstalker\nahoy\npremonition\nhavana\nmonastery\nmink\njamaica\nedith\nsayid\nust\nhormone\nbitten\nmashed\nscalp\nprop\nrecruit\nmanifest\nfootprint\ngroaning\narch\nspaceship\nobserver\nhardy\npilgrim\npatsy\nlaurel\narchbishop\ntanner\ntyr\ncomparison\nrefreshing\nadmired\ndiscretion\nmachinery\ncynical\noverhead\nlimp\nunidentified\ndrugged\nconsultant\nantibiotic\ngallon\ncontinent\ndrummer\nplaintiff\nesther\nemmy\nlucia\nsucceeded\nconsolation\nsupported\nbreeding\nunemployed\nbetcha\nsailed\nintervention\ncurrency\nbackpack\nredhead\nscholar\nintruder\nloft\nheave\npatricia\nrufu\nsurviving\ncirculation\nhistoric\nswap\nwretched\nlogs\nstuffy\nfiddle\nfudge\nbroker\narena\nabduction\ncoyote\nmodeling\nfluffy\ngestapo\nwarlock\ngarfield\ncheung\ndix\ndory\nleaking\nrelaxing\nignorance\nwarmer\nstated\napplying\nassaulted\nauthorization\npupil\nnapkin\ncosmic\nblossom\nchute\nreform\nmini\ndakota\nzombie\ncasanova\ngator\nallan\nhutch\nconsul\neddy\ncommodore\nmilord\npointless\nstripped\nnumerou\ninterviewed\naged\napologized\nbulletin\nchalk\npsychologist\nbowel\nhowling\nreferee\nlasagna\nmutant\ntex\nvernon\nwen\npegged\nstarter\nlikewise\ndoubled\nsubstantial\ntuned\nhaunt\ndresser\ncinch\nslob\nprinting\nnutty\ndecoy\nstinky\nbypass\nburglary\ntoledo\ncanoe\nnat\nromano\nbowman\nneglected\nindication\nadmission\nshaped\nwherea\ninherit\nlump\nrehearsing\nsniff\ntags\nvitamin\nloot\npots\nsymphony\nbumper\ngoody\nunderworld\nmist\nzoom\nveal\ndemocratic\nportland\nconvoy\nensign\nselect\nvia\nalternate\nglowing\nresemblance\nclimate\nmasterpiece\nreschedule\ncountryside\nperception\nhousewife\nhash\nfling\ndent\ncountdown\nwink\ndeclaration\nbead\naft\npeck\nbrownie\njulio\nmeteor\ndavenport\nisabel\ncomplained\nbrag\nstool\ndisregard\nobnoxiou\nhotshot\neccentric\nunfinished\nfoam\nhasty\ndonation\nscram\nheartless\ncrunch\nrevoir\nbakery\nledge\nmozart\nmystique\ngamma\nmarsh\nrochelle\nhelena\nceleste\nyan\nexpand\nfascinated\nachievement\nsignificance\nlayout\nprospect\nspelled\ninfinite\nmat\nmerciful\nbrunette\ninquiry\npep\nsap\nsupposing\npor\nsung\nequation\nrecess\nalligator\nmentor\nyonder\npolo\nthug\nberry\nmitzvah\nelve\nheavyweight\nmace\nsox\ntally\ngenie\ncorky\npremature\nmanipulate\nsecrecy\ncommerce\ndetected\nwomb\ntummy\nbaking\nfaked\ndisabled\nlaptop\nanalyst\nbermuda\nminer\ncobb\nmixing\nwandered\nsoak\nmeaningful\npies\nseduce\nwrestle\nknuckle\nkarma\nobscene\ntux\nlava\nschoolteacher\nsingapore\nomaha\ndong\ncadet\ntimothy\nrichardson\nbucky\ndisappointing\nunpredictable\nglance\nmidst\nconsiderate\nresolved\nproudly\nchoked\nbreakthrough\nannoyed\njeopardy\npartly\nmourning\nsuperstitiou\nlicking\nintuition\npharmacy\nsouthwest\nindian\ntitty\nchevy\nsaline\nbeta\nsuperstar\nkeg\nmustang\nlam\ntriad\ntaiwan\nprecaution\nsniffing\npending\ndeceive\nkisser\nsolitary\nbeliever\nsundown\nepidemic\nenlisted\ndirecting\nnegotiation\ncockroach\nplum\nnam\nabdominal\nmanor\nthesi\nbygone\narab\narabic\nfin\nchung\ndum\npoe\noptimistic\ndedication\nmerit\nincapable\nmanaging\ncollateral\nspank\nsavior\nroam\nscreening\nlettuce\nterrace\nflyer\nbarrier\nopener\nhangar\nbueno\nsparky\navalanche\npartridge\nholden\nregularly\ndripping\ninc\nprivileged\nrebuild\ndoorstep\nrattle\nfortress\nresurrection\noverruled\nreindeer\nivy\nnay\nbeatrice\nmuhammad\nrhode\nabner\nglimpse\ncautiou\ntorturing\nemploy\ngenerosity\npotentially\ntoll\ncranky\nspecially\nchatting\nundoubtedly\nbind\ncrummy\nchained\ntit\nabdomen\nwallpaper\nhomey\nrestraining\nfraternity\njab\ngoldie\ncyru\nsweeping\npracticed\nassumption\nrighty\nthrilling\ninitiate\ncomeback\ncontagiou\nnotch\npoisonou\nriche\nvolcano\ngiggle\nknockout\nsuperhero\nconvent\nrover\nkaraoke\nplantation\nsummit\nnorm\ncobra\ninclined\nstrangest\nshaken\nstored\nspared\neligible\nnineteen\nsmashing\nspicy\nboiled\noatmeal\ndoggie\nflea\nprototype\npow\nevacuation\nshalt\nrosy\nfalcon\nambrose\nencouraged\nmisunderstand\ndigest\nmelting\neyebrow\nbandage\nsync\nadrenaline\nrejection\nlime\ndownload\ncoaching\nnerd\ncourier\ncontinental\ndemo\nping\ntoot\nyin\nfrequently\nguarded\nimmature\nstationed\nrefusing\nseldom\ndeciding\nvulgar\ncutest\nverge\nslaughtered\npresenting\neducational\nprobable\nsoutheast\nstatistic\nwindshield\nintimacy\nluncheon\ngoodwill\nfrontier\npint\nbash\nsweetness\ncashier\nenvironmental\nlaps\nfundamental\ngallant\ntelegraph\ncupcake\nparrot\nthai\nsleigh\nscarlet\ntalbot\nslammed\nsmallest\nrelatively\nexpressed\nrotting\ncope\noperated\nfractured\nessentially\ncruelty\neliminated\nhypocrite\ncredential\nlotion\ngals\noperative\nconvertible\ndetector\ncrust\ninstitute\nashtray\nlabour\nreel\nskunk\ndiabete\nforge\nmacaroni\nhawaiian\narmored\nreagan\nmayo\ncove\nwhitney\nsantiago\nezra\ndooley\nencouraging\nremoving\nanalyze\nunpack\nposing\nraging\nswollen\nmembership\ntyping\nstuffing\nskipping\nbattlefield\nnip\nslate\nnobel\nirresistible\npitcher\ninvestor\nrouge\nmaple\nlordship\nwarhead\nelle\ngarth\nremotely\nvalid\ndoorway\nconnecting\nnuisance\nstrapped\noverall\nnortheast\ntapping\nbouquet\nwacky\nreset\nbatting\nwedded\nratio\npup\ncincinnati\ncockpit\nsassy\nisaac\nsultan\nbriefly\nwhichever\nconducted\nflashing\ncolorful\nwitty\nstupidity\ncontext\ninjustice\ncredibility\nvanish\ncorrection\nprejudice\ntropical\nassemble\nanatomy\nforeigner\nbroadcasting\ncheeseburger\nprovince\nradioactive\nbrigade\nhen\nlever\nstallion\nbuffy\njimbo\nsofia\nbobbie\nmyrtle\nfern\npursuing\nsurprisingly\nsentiment\nappealing\nincreasing\ncondolence\nescaping\nconceived\nrenting\nruler\ndrifting\nweeping\nbrute\nweirdo\nfilter\ndoorman\nlearnt\necstasy\nparachute\narchitecture\ninheritance\nfunding\nhoover\ntransit\nmaryland\ncasket\ncruiser\nleery\nkiki\nabbey\ntelly\nbenedict\ndamon\nsardine\nren\ncourageou\nacceptance\ninvestigated\nraving\nevolved\nswelling\nwool\nworldwide\ncrisp\ndickhead\nrags\npads\nscalpel\nmining\nreinforcement\ncologne\nflour\nsnitch\ninsect\nstewardess\ntypewriter\nfunk\nquid\nmermaid\nfatso\nirene\ncarver\nares\nbanged\nroughly\noutrage\ndispose\ndispute\ndeception\ntouchy\nsquat\ncontractor\nbliss\nunemployment\nprogramming\ntoothpaste\nduct\npits\nheist\ntar\nfrat\ngospel\nban\nsamurai\nhera\nmem\nsoaked\npumped\ndisconnected\ntransition\nreign\nconvert\nwimp\nproposing\nallegiance\nsporting\nslimy\nadio\nbosom\ngirlie\nregional\nglamour\npaw\nracial\npropaganda\nphoney\nsculpture\ndebri\ncoaster\nviva\nraven\nheil\nholiness\ndarcy\ntucked\ntying\nfounded\ndefy\njumpy\nconsumed\nliability\ncarve\nmotivated\nnauseou\ndiversion\nisolation\nloner\nassessment\nbabbling\nmocking\nadjustment\nattendant\npatron\nsexuality\nclosure\ntaco\ntuxedo\nforfeit\ntavern\nhartford\nreaper\nlefty\ndane\nching\nmattered\nadmitting\ncircling\ndistribution\nmuffled\ntrench\ncellphone\ndwarf\ngoddammit\ntwinkle\ncounterfeit\nwand\nniagara\nlighthouse\nburton\ncomet\nshin\nlama\nsquire\nbertha\ntoa\nslowing\ninterfering\nproceeding\nsnooping\nexcess\nsurround\ninvade\npros\ninferior\nfiber\ndots\nwailing\nhonoured\ntwilight\nroaring\nkilometer\nmathematic\nchum\nbagel\nfoxy\nvin\nhardcore\nbyron\ntahiti\nhub\ntristan\nlew\ndistinct\nrecovering\npreposterou\nnegotiating\ncriticism\nhandshake\ntrespassing\nconventional\ncrude\nflaw\nmadly\ndeceived\nbonding\ndreamer\nneedy\nphilosopher\nopposition\ninfrared\nconductor\nhonking\ntenant\nbacteria\ngoldfish\nsolomon\nbrig\nstein\ngreta\npluto\ntempting\nreminding\nthanking\naccounted\nassembled\nseverely\nbelonging\nasap\nupright\ndesperation\npredictable\nsevered\nunite\ncertainty\nremorse\ntraveler\navenge\nbaloney\ntemp\ngerm\ninvincible\nsmuggling\nparish\nparticle\nmainland\nfrenchman\nfiancee\nmamma\nrodriguez\nturk\nabigail\nmara\nhooper\narmadillo\nvicinity\ninterviewing\nencountered\nflushed\naccidental\nstranded\nrecite\nweighed\naccusation\nsatisfactory\nsubs\nsnatched\nfaded\nmellow\nhousekeeping\ndisneyland\nmuddy\nbeatle\ndeposition\ncloak\nhebrew\narson\nder\nchimp\ncosmo\npreferably\nhopeful\nsuited\nfewer\nfrustration\nmonthly\nsecondly\npronounced\nbehaved\ninput\nscoot\nfearless\nresisting\ndecline\nkinky\nbanking\ncavity\nrelay\nsnowing\ndefender\ndrape\nwiggle\nscoundrel\ncinnamon\ncube\nrake\ninternship\nherring\nmaestro\nchino\nmarianne\nconstance\nshaky\nalarmed\ndigs\nconfined\nelite\nimported\nglamorou\nbounced\nadmirer\nsummoned\nstandby\nmotivation\ncaps\nvocal\narise\ncalf\ncharter\ncuckoo\nveil\nmedieval\nreceiver\nshrine\nthailand\nstepfather\nhustler\nmojo\ntai\nprof\nmarrow\nviola\nkrishna\nrewarded\nlays\ndoubted\ndistinction\nsnappy\nacute\nshred\nextract\nbrighter\npolitically\ntransaction\nslope\npierced\ncaffeine\nprecision\nresolution\nwarfare\ngent\nscanner\nsneeze\nunderpant\nshuffle\ndepot\njunction\njewellery\ntelescope\ninfirmary\nfellowship\nmeow\nrecital\nwagner\npappy\nvulcan\nbiff\njekyll\nexceptional\naccustomed\ndamp\neyeball\nvintage\nstale\nclinical\nflipping\nirrational\nplatter\npunishing\npopularity\nverbal\nlinen\ncatalog\ncone\nbreakup\nrotation\nrumour\nsorta\nfireman\nprotector\nyahoo\ncanary\npuss\nrecon\nlatrine\noutlaw\naloha\ncosta\ntrinity\nsled\nmarjorie\nbarker\nspence\nclem\nsuperficial\nspotlight\noverdue\nabnormal\nunderway\nsensitivity\nsocially\noverlook\nfunniest\nmemorize\nfolded\ncovert\ncabbage\ngrad\ndoggone\ndonut\namazon\ncactu\nmare\nnasa\nturbo\nwellington\nbeckett\njeopardize\nindulge\nplacing\nborrowing\nimplying\nsuperb\naccessory\nnecessity\ncutie\nisolate\nintercepted\nwrapping\nbravery\nmalfunction\nterminated\nsnoring\nbun\nimbecile\nmailman\npager\nthine\nramp\nallied\nlibrarian\nlassie\nperu\npenguin\npuck\nempress\nwitter\ncho\njonah\nfabian\nmentioning\nhomemade\nfurthermore\ntighten\nwits\nsarcasm\npenetrate\nreleasing\nconsulting\nmanhood\nhugging\nwithdrawal\nsophomore\ncork\npest\nfume\nthingy\nmerchant\ncappuccino\nmil\ntransmit\ndeuce\nneon\naustria\nstoke\ngaby\nche\ntibet\ngeisha\ndeacon\ncasper\nchucky\ncutler\nimpose\nsensed\npronto\ndeliberate\nfulfilled\nobserving\nlonging\ncellular\ncradle\npoodle\nmushroom\nlowa\neisenhower\ncaddy\nbaton\nmoss\nnightingale\npoland\nsicily\nstarship\ntwain\ngoodman\ndragonfly\nbailed\ndecorated\nmeasured\narrogance\ndarkest\nfees\npenitentiary\nzipper\nnosy\nprosecute\njumbo\nparagraph\nmystical\nrattling\nlimousine\nrocked\ncricket\nboiler\nlineup\ninfantry\ndemolition\ntox\nnewark\nbeeper\nbrowny\ncambridge\nweenie\nmalik\nconstable\nbowie\nslayer\ndrone\nmarqui\neclipse\nbobo\nslipstream\nconn\nrepeated\npredicted\nstarring\nbankrupt\ngender\nkettle\nstat\ninsight\nunlimited\npriz\nclicking\nmaneuver\nviewer\nworkshop\nfiend\naggression\ncramp\nfishy\nbronze\nclause\nmush\nprairie\nquadrant\nbollock\ncomm\ngrowl\nchurchill\nstile\ndavy\ntoto\nenthusiastic\ndetermination\ndwell\nfocusing\nrefill\nresigned\ncruising\nflooded\nfrying\nninety\nproducing\nfunctioning\npsychopath\nestimated\npaged\nrespiratory\nrebound\ndelusional\nsticker\ndairy\nmugged\nvelocity\ncreator\nvista\nbong\nstealth\natm\ncreaking\nvineyard\nleonardo\nkat\nadmiring\ndemanded\nworkout\nstashed\nidle\ndisgust\nthreshold\ninsert\nsuspend\nfright\nvertical\nwacko\nrefund\nslime\nenchanted\nidol\nrevolver\nmonopoly\nturd\nhoop\nimplant\naquarium\nsquid\nviking\nmorse\nminnie\nwoof\ngertrude\nlancelot\npaine\nsoaking\nforming\nfrequent\nsideway\nnewly\ninvaded\npartying\nrepaired\ndiagnosed\ninitiative\ndarker\ncaucasian\nterminate\nlicensed\nphotographed\nconquered\ncreeping\ncrotch\nrewrite\nunnatural\nshelve\nrevelation\nspook\nslumber\nresidue\nfeedback\noffender\nmanslaughter\nsquirt\nliter\nmagnet\natom\nfollower\nwitchcraft\ntug\nsteward\ncheerleading\npsyche\nsaucer\norb\nhandler\nvatican\nchristie\nserena\ngriff\ninspiring\nfinancially\nproportion\nsanity\nsmoothly\napologizing\ndevastating\ntossing\npushe\ncrushing\nefficiency\nfunctional\nrecruited\ntorment\nexploring\nethical\nhostility\nleverage\nimitation\nallergy\nhippie\ngrieving\ncaliber\neta\ntame\ngrub\nliaison\nsinatra\nhandicap\nheater\nrumble\nsermon\nvalium\nscooter\ngoliath\nmal\ncommentator\ntam\nmina\ntod\nquill\ntendency\ncelebrated\nresponded\nconfronted\ncompelled\nclearer\npeeled\nbogu\nmisplaced\nabide\nargued\nassign\nrubbed\nrained\ntraumatic\ndeparted\ngrin\ncertified\ntypically\ncardboard\npinched\nbabysitting\ninstall\nmasse\ndelusion\ndecoration\nanal\nfurnace\ncatering\nunity\nhola\nscottish\nwhirring\nmanchester\ntroll\nharding\ngibbon\npauline\npersuaded\nstretched\nbanned\nheating\nimply\npoetic\nreversed\nintimidated\nlesser\ndignified\nmingle\nimpulsive\nopposing\npsyched\ncollision\nsinner\nkosher\ncasa\nsidekick\nmanuscript\njunkyard\nhungarian\nnavigator\nness\ntofu\ngrail\nburgundy\ndora\nbongo\ndirk\nfester\ncamelot\nfirmly\nrealizing\ntrembling\nsustain\ndonated\nflexible\nharassing\nneurotic\nmisfortune\nblush\nparanoia\nlegit\nsly\nmatrimony\nconvey\napron\nhandicapped\noverdose\nsqueal\nstomp\ncontestant\nhydrogen\nlass\ntyre\ncairo\nscorpion\nbleep\nmodule\nneptune\nmessiah\nzorro\ncurt\nmilly\nrevealing\nacquire\nvacant\noverrated\nattendance\nicy\npisse\ndeploy\nflap\ndeliriou\nfragment\nhiking\nfore\nshush\nsaliva\npolar\ncognac\nwireless\nprovidence\nbooster\netc\nsear\ndiesel\nepi\nhemingway\nroach\nsoprano\nclive\nmaru\nlila\ntoro\nanticipated\navoided\nrealiz\nregain\ncorrected\nequivalent\ntrashed\ninsignificant\nclassmate\npictured\nshortage\npeed\ntacky\nparenting\nplaster\nwindy\nsubconsciou\npredator\nadapt\nawe\nblueprint\nexcellence\ngrande\nmolecular\nharp\nritz\njug\ntheodore\norchid\npaddy\nhandbag\nargentina\nelmer\nracer\nkelvin\nmaverick\nbaroness\nadmirable\npoorly\ndisguised\nstirring\nwelcoming\nhoot\nreviewed\namuse\ndilemma\nsarcastic\nbottled\nimmoral\ncheesy\nharness\nhassle\npatio\ncoup\nsweeter\nmend\nreborn\nspade\noriental\ningredient\njaws\nbridal\nsatin\npatriot\nvirtual\nappendix\nmadrid\nscreenplay\nfusion\nsparrow\ngrover\ngrinch\nsyke\npersistent\nwiser\nobscure\nmorbid\nshoving\nconverted\ndesignated\nheated\nfiner\nreplacing\nperish\ndishonest\nmounted\ndomain\nadequate\nexploding\nmartyr\nobstacle\nlug\ndescent\nmineral\ntattooed\ntechnician\nnearer\nstrategic\ndebut\ndunk\nholdup\nreap\nsobs\nwaffle\nalimony\ndyke\noxford\ngps\nmeatball\nhonolulu\nherald\ncounsellor\nmolecule\nsweden\ncrater\nginny\nlex\naxel\nmarguerite\nfreshen\nsprung\nearning\nsenseless\nspectacle\nextortion\nabsent\nloudly\nobligated\nupstate\naging\ndungeon\nrestraint\njogging\nspleen\nteller\nblueberry\npepperoni\nulcer\ndisc\ngaming\nninja\ncubicle\nechoing\nemerald\nmilady\npaso\ncommandant\npip\npanther\njuror\nattila\nabu\nbeaumont\ncortez\nmatilda\nmullen\nminding\nintriguing\ndistracting\naffecting\nuncovered\nups\nprominent\nnada\ntangled\nsedative\neverlasting\ninspect\ninterpretation\noffspring\nbulletproof\nflaming\nrebellion\ntolerance\ncrumb\nbugged\nliterary\ncontaminated\ndisney\nscreeching\nzen\nspinach\nsteroid\ndynasty\nfender\nbookie\nexaminer\ntaps\nmaze\npineapple\ntornado\ncapsule\nsteed\ntate\ncorpsman\nsaxon\npongo\nnonetheless\nsafest\nsatisfying\nanticipate\nexpressing\nunbearable\nintrude\nlacking\nvaguely\nmourn\nirregular\ntempt\nconceal\nhooking\nseized\neighty\nvoila\ncontaining\nqualification\nheritage\npens\ndiploma\ngaze\nmicroscope\nleisure\naerial\ntenderness\ncolon\nrave\nsway\narchive\nrumbling\nchateau\nviper\nref\ncreed\nreich\nclint\nfreeman\nmambo\nroxy\nfitch\nunderestimated\ndrastic\nannoy\nbathe\nfunnier\ndumbest\nreluctant\nexpired\nstressful\nagitated\npeeping\ngraduating\nprocessed\nforeplay\nteeny\ntheatrical\namused\nendangered\nextinct\ncling\ndread\nfelon\nminiature\nsynthetic\nnewborn\npayday\ncopied\npacket\ntitanic\nbrew\nimmigration\nlovebird\nscrewdriver\nsovereign\nrobbin\ncupid\ninning\npostman\nmarx\nzebra\nclone\nshaman\npenelope\ncasablanca\nmort\nwick\ngage\navalon\nstifler\nbattling\nrefresh\ndrooling\nanticipation\npaws\nconclude\nunreal\nache\nimperative\ncolder\nsordid\nwhiff\nwider\nforgiving\nprovoke\nbrink\nelevated\nleftover\nrepresentation\ntranslated\nimprovise\nannouncing\nintrusion\nsalty\nknack\nprecedent\nrust\nintensity\ncupboard\nbuff\nlandscape\nmute\nsnoop\nalphabet\ngurney\nwhimpering\nslogan\nclutch\nvillager\npoll\ntimber\nbuggy\npremier\ncomposer\nharbour\nalbuquerque\nbogey\nripper\ncedar\nbecker\ncesar\nrog\nclare\ntoddy\ntor\nchewed\nsupervision\ntriggered\nluckiest\nattach\nfrustrating\noccupy\nawarded\nmandatory\ndetained\njustified\nmixture\nvouch\ndownhill\nmeasuring\nexternal\ninsured\nindoor\ncatastrophe\nbozo\nbusinessmen\napocalypse\nassassinated\nencore\nextraction\ngem\ndefect\nbeggar\nindictment\ncher\nhairdresser\nsuture\ngrapefruit\nlumber\nparasite\npatent\nsodium\nmutiny\nlegion\nvaliant\nimperial\nwatchman\nsphere\nunicorn\nsiam\nexploit\nprofitable\nstoop\nrendered\nstartled\nundone\npeeking\nrestroom\nsteep\nadored\nhorribly\nlunchtime\ninterpret\nunimportant\ntesticle\ncombo\nfading\nfascist\nknob\nrefuge\nawaken\nmasculine\nhorrid\nrim\nbred\nenhance\npresidency\ntakeoff\nhypothetical\nwed\nfinale\nmaternity\nstump\npenicillin\nzap\nbridesmaid\nultrasound\nrunt\ntucson\ncaretaker\nhind\naurora\nburrow\nbartlett\nsims\ncassandra\ndowd\ndiffer\ncalmly\ncompensate\nmanufacture\nswearing\nwildest\ngenerate\nexcessive\ncompetent\ndedicate\ncomposition\nchipped\norientation\nundress\nabc\nicebox\nhonourable\nscatter\nworkplace\nhomeboy\ncurry\nportuguese\npolka\nzurich\ngadget\nora\ngong\ndiver\nole\nsandman\ndell\nquagmire\nlacey\nkatrina\nludwig\nkingston\ngant\nboomer\nprofessionally\nbrushed\nformerly\nuphold\nstirred\nweirdest\nobtained\nproductive\nstared\nloony\nundressed\nharmed\ninject\nplatinum\nimminent\nswam\nhomesick\nperformer\ngloomy\njog\ngardening\nlatte\nscramble\nflorist\nsquealing\nhoax\nrepent\nlair\ntoronto\nbrowning\nkwan\nbrock\ncosting\nsmug\nviolate\ndestructive\nsupplied\nnagging\nbending\nfurry\nreflex\nmonstrou\nobstruction\nhumility\ncollective\npompou\ndecaf\nslash\nsinned\ntart\ngrammar\nprostitution\ndiarrhea\nlaunching\nrevenue\nhonk\npreach\nantenna\ncapitol\nedison\nnomination\nwichita\ntaffy\nasher\ncommunicating\nordeal\nretain\nuncertain\ncountless\nadjusting\nskilled\nstupidest\nwillingly\ndownright\nweaker\nhopping\nbalanced\nexterior\npushy\nviable\ncondemn\npurity\noutsider\nvermin\nincision\nmugs\nbarefoot\nfranchise\nswab\nbien\nfilmed\nfishe\nomelet\nbankruptcy\nbuddhist\ndetonator\nmediterranean\noof\nnuke\nnebraska\nusher\nmuslim\nfrosty\njaguar\nlimbo\nsqueak\nloo\ncoral\nbuttercup\nkenya\njacqueline\nunaware\ncurl\ntransferring\ncalculated\nlasting\ntruthfully\nstimulating\nunfaithful\nretiring\nrinse\ntestament\npatriotic\nsuburb\ngrumpy\nhottie\nshady\ncompatible\nfrigging\nsquared\ndouche\nputz\nepic\ncheckbook\ninhale\nballistic\nsweatshirt\nmeth\ngoon\nmasked\nduel\nglide\nmorocco\nere\ngunner\nrand\nhurrah\nbaba\nbabylon\ngobble\njeremiah\npeabody\npinocchio\navenger\nhotch\nbarnaby\nimproving\nappearing\ntroubling\nindefinitely\nrightful\nbursting\nvocabulary\nmumbling\nburying\nbummed\ndrafted\nbeverage\nodor\npreference\ncalculation\nsimultaneously\nwedge\nwhim\ngraphic\nscanning\nhallucination\nchic\nthrottle\nwoe\npas\ncorral\nenglishman\norganisation\nboner\nundead\nmeatloaf\nnominated\nreds\nvenom\ntov\nvogue\ndarwin\ncobbler\nsemi\nufo\ncant\nmacbeth\nmorrow\nchristy\ndella\nmammy\nchug\nlina\nutmost\nbragging\ncraziest\ndescribing\nspeculation\nearliest\nreasonably\nditched\ngraceful\nremedy\nscraping\nsqueezed\nnightfall\ndecorate\nwiring\ncowardly\nphenomenal\ninjected\nsurrendered\nsoy\npluck\nretail\nunauthorized\ncomply\ndibs\nflop\nsiege\nliberation\nbaptist\nmilwaukee\nbleach\nairfield\nballerina\nregime\nhooter\ncheesecake\nkangaroo\nhampshire\namulet\njed\nbarb\nscroll\ncarole\nquestionable\ncornered\nheavier\nentertained\nbackseat\npeacefully\nconceive\nsling\nhallowed\npeeing\nswung\nmonument\ngeography\nsuburban\nduplicate\nforgave\nrecruiting\nschizophrenic\nbreaker\ndrilling\nfetish\nawol\ncongregation\njumper\ninventor\nmow\nkite\ngranddaddy\nmortar\ncsi\nathen\ndoth\nstockholder\nsera\nbombay\nmercer\ncheetah\njester\nlilith\njudah\nrepeatedly\nneedless\nslowed\neffectively\nconcealed\nitchy\nparting\npleading\nhors\ncaptive\njerking\nintersection\nownership\ntread\ncrispy\njukebox\nunborn\nweighing\nedgy\nfrantic\nhysteria\nbooking\nflair\njerky\nchant\nchaplain\nyogurt\nlense\nmeadow\nmoth\nbroccoli\ngangway\ncleopatra\nprague\nparamount\ncornell\ntong\nlars\nkemp\nbarlow\nberger\ncomfy\ndesired\nmemorable\nstaged\nderanged\nitching\nglued\nshouted\ndashing\npresently\nwithdrawn\nstabbing\nthinner\nsoothing\naffectionate\ncorrespondence\noffshore\nvulture\nawareness\nmoody\ntheoretically\nterrain\nmayonnaise\naluminum\ntrump\nknitting\ntranslator\ncrocodile\nperjury\nsoftball\nsimulation\noakland\nzomby\nzealand\nmilitia\nmormon\ncabaret\nspacecraft\nachille\nsanitarium\ndunne\nnietzschean\nwonderfully\nclarify\nsuspense\nviolating\ndependent\ninfamou\nbiblical\nmaintained\ndefended\nplunge\nstrung\nmesse\nprescribed\ntens\nstem\nconsole\ngrilled\nprobability\ntargeting\nutility\npretzel\ntremble\nsalami\ngranddad\nhabitat\nbali\ncod\ntang\nparliament\npipeline\nflora\nmas\noracle\nmacfarlane\nrested\ncombine\noverly\nstretching\nhousewive\noblige\ndecorating\ntilt\nclipped\nillegally\nadvocate\naroused\ndarned\nallegedly\npayoff\nstench\nshrapnel\nstretcher\nblinking\njacked\nlarceny\nsubpoena\npicket\nminority\nincorrect\ndiabetic\ncoupon\ndodger\nsterling\ngoof\nwiener\ncubs\nemerson\ntinker\nmidway\nsnail\njer\nthor\nhodge\nbilling\nunbelievably\ncomparing\nencouragement\nwarmed\nplugged\nlurking\ncharade\npuberty\nsolemn\nconcluded\nposed\nsolving\ntextbook\nintensive\nblacked\nfleeing\nwhipping\ngrieve\ndire\ngauge\nbrutality\nredemption\ncooling\ntransform\nrenaissance\nseller\nconstitutional\nderby\nthermometer\nfungu\nheartbreak\nthermal\ncons\nhums\nrefugee\nwatermelon\nraby\nsierra\nbangkok\nheadmaster\ngreenhouse\npharaoh\nduffy\naristocrat\nware\ncleve\nongoing\noverlooked\nloaned\nwiping\nvested\nexhausting\npersuasive\nquaint\nstruggled\ntreacherou\nrescuing\ngeniuse\nimport\ncustomary\ndrained\nsleazy\ntwisting\nconstructive\nsinister\nsterile\nbinding\ndads\ngourmet\nirritating\npassive\nunderage\nbrushing\npicky\nyike\nante\nsmear\nnoose\nholster\nsnob\neditorial\nrenew\ndiscrimination\nmelancholy\nabstract\nlawful\nperp\nfallout\nraisin\nundefeated\nskid\nphilippine\narcade\nwanker\nhuddle\ndanish\nnag\ncrucify\ndeported\nboar\ngrazie\ngarland\ncarmine\nmerrily\nmonsignor\nyuan\ngotham\nproteu\nstylish\nbrightest\ncrazier\npickin\nanalyzed\nexperimenting\ncriticize\ncushion\nformality\ntroublemaker\nuncommon\nminimal\noppose\ncloudy\nradiant\nsank\ndisposition\nfearful\ntargeted\nanguish\nroster\ndefective\nnausea\ncuddle\nhaunting\nspectrum\nunseen\nupgrade\ncivic\nhock\nconditioner\nallegation\ninterstate\npoof\naustralian\ncameraman\nvending\ndrool\nventilation\nmantle\ncorrespondent\nhijacked\nconey\ntee\nbailiff\nvie\nwyoming\nsioux\nneo\naccommodate\npursued\nsliced\ncatchy\nseparately\nspilling\nnaming\npartially\nexaggerating\nboredom\ncourtyard\nexcite\ntruthful\ncooperating\nintellect\nmemorized\nwatering\ncraving\nhauling\ndepart\nimplied\nblur\nridden\napplaud\nincomplete\ncontroversial\nviewing\nambushed\ncompensation\nseating\nmayhem\ntelephoned\ncompetitor\nsilverware\ndisarm\npans\nslay\nwrecking\ncabs\nspree\nexhaust\nauxiliary\ncrossroad\ndiplomat\noneself\nmissionary\nfiremen\ncheater\npersian\nsmiley\nbahama\ndew\nsalsa\ntwitch\ncivilisation\nlice\ngoo\nfreighter\nrink\nflier\nhamster\nozone\ntombstone\nuranium\ngran\nstrangler\nmicah\nintentionally\nenlighten\nconcentrating\nordinarily\nmarched\nseemingly\ntabs\nhygiene\ningeniou\nbodily\nopenly\nchopping\ninitiated\nfreelance\nhitched\nmentality\nplanting\nsighted\nfounder\noutnumbered\nsnot\nbrawl\ndense\nmackerel\nretainer\ncashed\nstairwell\ntile\nhypothetically\ncatalogue\ndeli\ntack\ndictator\nediting\nflute\nyouse\nlordy\ndocking\nsnip\nbarbershop\nthreesome\nhacker\narray\nether\npolk\nowls\npanda\nmam\nwoodward\nboon\nfielding\nstriker\nthorpe\nsumner\npiglet\ndiscovering\nmiraculou\nsorted\nexchanged\nadmiration\ndespicable\ninfluenced\nclarity\naddressing\ndynamic\noutdoor\nbruised\nlogged\nunanimou\nhosting\nphew\nprevail\ncrazed\ncheckup\ntrifle\nbeak\ndetour\ncontrast\ndecorator\nprosperity\nmischief\nbimbo\npowdered\nvine\ndicken\nmoan\nprojection\nblaze\ngoggle\npsychiatry\nyorker\nevacuated\nprinter\nintercom\ncub\nstride\ncontainment\ncrest\nmeasle\ncommunism\ndoodle\ninsulin\nalbany\nblacksmith\ncoronation\nweatherman\ndiem\nsocrate\nhoss\ngarret\nstarr\nsnowboarding\napach\nkahuna\nowning\nagreeing\nformally\nprevented\nuneasy\nguided\nboarded\ncommotion\nloathe\ncrave\nfoolishness\nfolding\nindex\nmailed\npreaching\nguiding\nthicker\nconception\nrooting\ncalculate\nawakened\nghastly\nwreckage\nimpotent\nunsolved\nconsumer\nnaw\nbargaining\ncaterer\nhaste\nnasal\ntrend\njunky\nlandlady\nmaggot\nquart\nsighing\ndetonate\nemail\nspec\nvoter\nmanure\npioneer\ngunman\ngrinding\nsafari\nboulder\nmoo\ncommunion\nplaque\nwale\nsmokey\nwilder\nrhino\nnan\njing\npetunia\naggie\noddly\nstinker\naccompanied\nconsume\ndisrespectful\naching\nmanpower\nprimarily\nweave\nimprisoned\ninitially\nremoval\nunavailable\nverified\napprehended\nauthorize\nmarital\nconfiscated\nparental\nlowlife\ntaping\nlimitation\nwaved\nfruitcake\nhoist\nseventy\ntransported\ncongressional\nnighttime\ndecay\nbiggie\nespresso\nsuperstition\nhowl\nbrazilian\nsleeper\ntestifying\noats\ndiaphragm\nwhooping\ncolonial\npeachy\npuli\nbeetle\npossum\nlunar\nava\nneela\ncaption\nwelcomed\neducate\nregarded\npromptly\nrefrain\nvivid\ncooperative\nfairness\nfraction\ncharitable\nappoint\nenchanting\npitched\ngruesome\nspooked\nassurance\nbabysit\ndues\nforum\npointy\nsurplu\noutline\npedal\nbudge\nportfolio\nunmarried\nfrown\nglitter\nwasher\nclapping\ngandhi\nfishermen\nhybrid\npractising\nbono\nhillbilly\npaging\norganism\nlavender\ncum\nplank\nfilmmaker\nonstage\npharmaceutical\nlotu\nmunich\nkraut\nsaul\nthatcher\nbale\nstarling\npublicly\nsqueezing\nstacked\nhomicidal\nreviewing\nwhispered\npavement\nrender\nsubmitted\nrefined\nvoluntary\nwrinkle\ncerebral\ndivert\nrepulsive\nfiery\nfrenzy\nseafood\naide\ncrock\ndistorted\nhovering\nglitch\ndishwasher\nhelper\nhumping\npelvi\nvibration\nchariot\ncosy\nanarchy\nlantern\nmeltdown\noutlook\nradiator\nmainframe\nradiology\ngraffiti\nguild\ncaveman\ntribune\nsalvador\nmidge\nstoner\ncartwright\nmadeleine\ncornwall\ntaft\nbateman\ncharacteristic\nsincerity\nstraightforward\npolished\nmeasurement\nmaturity\nsolitude\npostponed\nblushing\nrecogniz\nrugged\nsparkling\npreoccupied\ntransmitted\ncandid\nhateful\ndosage\nimmortality\noutlet\nsmuggle\narsenal\nteamwork\nblackmailing\nlivestock\nintro\ncot\nriviera\nsyndicate\ntutoring\nrustling\nsnuff\narkansa\nexterminator\npoo\nextraterrestrial\ncalamity\natta\nbach\ngenesi\ncougar\nwynn\nbirmingham\nbooker\ngeiger\nbismarck\nsimba\nremarkably\nparticipation\ncapability\nabsorb\nsteaming\ntransformed\ntickled\nbetraying\ncarving\nmanicure\nperceptive\nrecognised\nspan\ncoronary\nfidelity\noblivion\nwhatnot\ngall\nmileage\ngit\ndisability\nloco\nmessin\nroadblock\ntransformation\ngateway\nfreckle\nmythology\nsegment\nsqueaky\ncucumber\naneurysm\nanesthesia\nimpostor\nbuick\nhogs\nswimsuit\nhypnosi\nmein\njude\nmidterm\npods\naphrodite\npaco\nemory\ngalahad\nmoor\npollock\nlodged\npredicament\nstumble\nbloodshed\nexpanding\ngradually\nsteamed\nquoting\ndevote\norganizing\nincentive\nmargin\npersuasion\nspeedy\nacknowledged\nvoluntarily\nmilligram\ncleanup\nmorally\nridicule\nunforgivable\nlest\nmodified\nwinding\nprotesting\nchaperone\nmoi\nsibling\nfloss\nparalysi\nnightgown\nobedient\nbanished\ndome\nholocaust\nhatchet\nvanquished\nbarf\nforgery\ndart\ntopless\nfertilizer\naffidavit\nstakeout\nbah\nwalnut\narctic\nbaptized\nnotre\ncolombia\nneural\nplutonium\nbarcelona\nducky\nhula\ntyrone\ncecil\nplato\nsignora\ngalileo\ngonzo\nindy\ndesirable\nappalling\noutrun\nenjoyable\naimed\nbriefed\nexaggerate\ndeprived\npuddle\nhearty\ndefinitive\neyesight\nstaging\ncuisine\noeuvre\npainless\nconcentrated\ncontemporary\njars\nbeginner\nblasting\nmultiply\narthriti\ncuter\nclimax\nsyringe\nsupplier\ntransmitting\nadultery\ncranberry\nthud\nmarvel\nnets\nresidency\nturbulence\noutbreak\nouts\nserpent\nbologna\napprentice\nblizzard\ncontraction\noctopu\nindiana\nsonic\nthump\npansy\nurn\npetersburg\nwarsaw\ndea\nthankyou\nlevy\nchun\nwhit\nlora\nbedside\nfestive\nsupervise\nlikeness\nshameful\nmonitored\nrevolting\nworshipped\nholed\nuncover\nconfrontation\ncontinuou\ngenuinely\nengaging\nfirepower\nnavigate\nvolunteering\nbribed\ncomplexion\ncompulsive\ndigit\nhallucinating\nwildly\nexisting\nfashionable\nblackmailed\nrespectfully\nauditioning\ninterrogate\nobsolete\nsponsored\ndeluxe\nsow\nperil\ntyrant\nrotate\nwham\ndescend\nmercenary\npastry\nsalesmen\nlatch\nplacement\nlooky\nbillionaire\noasi\ncosmetic\nwildlife\ndecree\nmistletoe\nmuse\nsyphili\norchard\nunderstudy\nvaccine\nladdie\nfang\nvinny\nwormhole\ncox\npurdy\ncompelling\nbulk\nscrubbing\ncomposed\npreserved\nsensing\nsnag\ntravelled\ncorrupted\nrespectful\nparted\npretentiou\nshameless\nbolted\nbrochure\nflashy\nmuck\nphotographic\nconfide\nspouse\nunworthy\nknit\npollution\nreceptionist\nequality\nfundraiser\nstatute\nfertility\nmarshmallow\ncremated\nshag\npublicist\nexplorer\nmart\nchico\nleukemia\nsnowman\ncider\nskater\nhep\nliverpool\nlazaru\nluce\nemery\nslade\ngilly\nidentifying\ndistinctly\nexamining\ninterruption\naccomplishment\nlending\npatched\netiquette\nlisting\nprepped\npuncture\nrelish\ncarton\ncompanionship\ntagged\nwithholding\ncreativity\ngums\nindicted\ncasing\ncomplimentary\nconquest\nfrontal\ntraction\nchecker\nheadlight\nforecast\nschoolgirl\nassassinate\nplow\npostal\nstance\nanthem\ntreachery\nchem\nexploration\nraspberry\nelectromagnetic\nstutter\nbasin\nquo\nstun\ntuning\nintubate\nmilan\nscrabble\nsorority\naspen\nmontreal\ntulsa\npede\neminence\nkip\ndecker\ncypru\nbaja\nelijah\nunderlay\npegasu\nwatt\nridley\ncravat\narranging\nunusually\nplagued\nhumbly\ndrinker\nfret\nindicating\nemptied\nmeanest\nplainly\nprogressive\nunspeakable\ndeceit\nrigid\ninadequate\nruptured\nseduced\nbagged\nhammered\ndominate\nquantity\nrecreation\nvalued\nhorseback\nindigestion\nbiz\ndissolve\nprejudiced\nrite\ngibberish\nquota\nhumanitarian\npulitzer\nconfidentiality\nmigraine\ntheoretical\ncholesterol\nration\ntribal\nviolently\nfuzz\nfbi\nlobe\nmilky\nwaterfall\nexile\nflake\nwuss\nreservoir\ncelery\nspeck\nchemist\nnile\ncheckpoint\nfrisbee\narmory\ngrizzly\nsurrogate\nbonnet\ndearie\nconfederate\nnaple\namour\neiffel\nike\ncello\njigsaw\npeso\nheath\nbonny\nexorcism\nmach\ncurie\nexposing\ndipped\nmaintaining\nintruding\naloud\nbumping\nhectic\nadolescent\ntrustworthy\nhesitation\npun\nrequirement\ncasually\ncomprehend\ndisconnect\nclueless\ncontracted\nmidwest\nrevive\nconceited\neternally\nfoolproof\nliberated\nbrow\ncamouflage\nslid\nfoe\nmockery\nrepressed\ntorso\nconsumption\nhazardou\nsod\nslop\namend\nsurge\ntasting\ntrajectory\ndisposable\npepsi\nslab\ngeometry\nstrand\nlaker\ndelaware\nmortuary\npottery\nadieu\nboardwalk\nwan\nbrussel\nravine\nroscoe\ndalai\nnato\nbop\npretender\nbane\nmarcello\ndib\nwashe\naccordingly\nlowered\nmanipulated\nheartbroken\ndehydrated\nanalyzing\ntrivial\nample\noverweight\npulp\nblazing\ndetain\ndisgraceful\nplastered\nreasoning\nbuzzard\nimprisonment\nhumane\nmosquito\nspanking\nfaraway\nfatigue\nfeminist\namp\nbuttock\ncassette\nspur\nburner\ndegenerate\nchopstick\nchord\nstructural\nselfless\nwonderland\nprima\naura\nwilt\nafghanistan\ndetonation\nhandyman\nputty\nspawn\ndod\ngringo\nvinci\nell\nraffle\nhomie\ncarey\nreeve\ncrick\ncapricorn\nroper\njameson\nromero\nwebber\nbijou\nwalkout\nnaam\nstating\nexclusively\ndreary\npromoting\ntransparent\ndrifted\nkiddy\nmanufactured\npinpoint\nunattractive\nprone\nadjusted\nbrutally\nnumbered\niceberg\nmarking\ndescended\nemptiness\nheed\nimitate\nevasive\nmoist\ntrot\ncoloring\nimitating\nflunk\nrodent\nslain\nuteru\nincense\ntranquilizer\ngroin\nlogo\npecker\nrealtor\ncommandment\nmosquitoe\nrows\nbearer\nkeyboard\ndetonated\nfreshmen\nrods\nclot\ncyanide\nkilo\nmazel\nracetrack\npalp\ntainted\nsuede\nbarbarian\ncoalition\nchinaman\narmenian\nbrewery\nfranco\nsiegfried\nparson\nsparta\nwoodhouse\ncommend\ncompassionate\nincreasingly\ntalker\nalerted\namazingly\npainfully\ncongrat\ngenetically\nhag\ninhuman\nmanufacturer\ndemented\nreunited\ndistinguish\ndinnertime\ndisobeyed\nethnic\nindecent\nhernia\njuggling\noverload\nnegligence\nspiral\nbitty\ndisperse\ngiddy\nlovable\nresidential\ncriteria\ninterpreter\nhobo\nlollipop\ncowardice\nserenity\nwrestler\ngallow\ngramp\ntiara\nbouncy\nspringer\nolympu\ncheddar\nbristol\nleary\nnashville\nhogan\ncanister\naddison\nwhipper\njanu\nbarging\nintrigued\nrounding\nnonstop\nperverted\nrethink\nplotting\nstability\nperk\nprestigiou\nbuds\ncursing\ndisgusted\nmodesty\noutgoing\nflunked\nremarried\nsprayed\nunexpectedly\nnightcap\npublication\ntyped\nillinoi\nobsessive\nunethical\nscrewy\nredneck\nsedan\nfascination\nalgebra\nparlour\nmunicipal\nabyss\ncharcoal\ncheckmate\ndirective\ndung\ngala\nrue\ndelete\nrapper\nsequel\ncalcium\npyjama\ntroupe\ncaper\ntenure\namish\nthruster\nfranz\nvancouver\nwhiplash\nnormandy\nmecca\ndill\ncass\nscottie\nhiro\nyoure\nscamp\nfarrow\nsutter\ndictate\nfitted\nsolely\ntoenail\nspeechless\ndeceiving\nbows\ncapturing\nhollering\npainkiller\nthrive\napt\nrighteousness\nshifting\nballpark\ndeviou\nwad\nscoring\nstaircase\nrubble\nwhirl\nfounding\nrewind\nsinu\nhugs\nsexist\nsolemnly\nfantasize\npantry\nunloading\nbossy\nfarce\nvarsity\nfluke\nlistener\nnudity\ncrossword\neerie\nsage\nfitness\nbonfire\nbadger\nsqueaking\njag\nchemo\nalumni\nleech\nriverside\nwhitman\nlumpy\nharmonica\nmahjong\nscarecrow\npelican\nmulligan\nraphael\nkai\nliang\nbela\nhondo\nmavi\nvole\ntigger\ncoy\nunderstatement\nupcoming\ndepended\ndisposed\nemerge\nreacted\nyoungster\ndeployed\nriddance\nposture\nrearrange\ndefined\ndisciplined\ninvesting\nsums\nbio\nconstructed\nbloodstream\nhighlight\nblindfold\nmuttering\nreduction\ndisclose\ndumber\nexpansion\ninsomnia\nmeek\nwaive\nicon\npetrified\nsenile\nevaluate\npremium\nsandal\nslapping\nembedded\nendorse\nreconnaissance\nbidder\ndeadbeat\nvisualize\nblaring\nheterosexual\ninvalid\nlullaby\ncrowned\nseaweed\nmurmuring\nwrit\nhoof\nprehistoric\nwench\npore\nnorway\nvirtuou\nmutation\nracism\narmageddon\nfaker\nbugle\nturnip\nloch\nwop\nmartian\nlucifer\nhale\nfriar\nkris\nlupu\nmadge\nmuffy\npearce\npilar\nformidable\npolitely\nenlightened\nintimidate\nmysteriously\ndegrading\nscarce\ndemise\nsewed\nleaned\nsofter\nbravest\ndecipher\nmomentum\npraised\nastonishing\norgy\nshabby\nsimmer\nbaboon\nshuck\nintestine\nmindless\nunstoppable\nnavigation\nhemorrhage\nobedience\nsinful\npaste\nassisted\nsadistic\nhugged\nprovision\ndeduction\nstriped\nlowly\nespionage\nresemble\nchime\njig\npantyhose\natropine\nlax\nomen\nbondage\ncanteen\nsprout\nmasturbation\npouch\ninscription\nsquawk\nnegroe\nsilicon\nwisteria\nnicotine\nfeller\nnitro\ngabby\nlocket\nsorcerer\nwack\ndelegate\ngill\nstoker\ncontributed\nforemost\npeer\nshadowy\nenforce\nentrusted\nhopped\ninformal\nrelive\nspun\nmouthful\nresisted\nabandoning\nbloated\nconsulted\nneglect\nsaddest\nstalk\nfeeble\ninvading\nwrinkled\nsnapping\ntracing\nesteem\nsmacked\nupward\ninquire\npuking\nperpetrator\nrejoice\nroasted\nmanufacturing\nsturdy\ncanine\ncompact\nguideline\nvinegar\ndilated\nencrypted\nfleeting\nhustling\nwashroom\njamming\nbruising\nflooding\npotty\nvascular\nlard\npuffy\ngras\njive\nordinance\ntempo\nbullied\ndemocrat\nlouse\nplumb\nbusboy\nwhee\ndoorknob\npianist\narmour\nbenefactor\nentity\nrenounce\nrattlesnake\nfrisky\nsabbath\nchez\nhurray\ncanopy\ninfinity\nuna\nhark\nseaman\nsaxophone\nasteroid\ntracer\noaks\nthunderbolt\nsylvester\nmusketeer\nglasgow\nbuckaroo\nhoi\ntung\nrowan\nflan\nironically\naccommodation\nadminister\ndisastrou\nendanger\nhacking\nmisguided\ncalmed\ndependable\nrewarding\nwholesale\ninfiltrate\ntightly\nengraved\ninstruct\nrightfully\nerratic\ncommanded\nreflected\nretribution\nterritorial\nunreliable\nafloat\narticulate\nlash\nmagically\npresumably\nprovoked\nsedated\nunleash\nexploited\nfinancing\nnovelty\nruse\ndrying\noverrun\nbrainwashed\ncandlelight\nstature\ncircumstantial\ndos\nfringe\nsummary\nwrapper\nbreached\nthieving\nclattering\ndescending\ndetection\nflapping\nstrife\nsuccessor\nbackside\ncomp\nditto\nitinerary\nperky\nsparkle\nperv\nvoltage\nbathrobe\ncasserole\nimpound\npimple\nringer\ndisqualified\nfinder\nmalaria\nskateboard\nblender\nexhale\nlaceration\nlidocaine\nlifeguard\nprostate\nalzheimer\nbirthmark\nbuffer\nliza\nbethlehem\npinkie\nlotto\nregent\nlisbon\nsha\nmarlin\nkeeler\nalden\nangelica\ncabot\ntopper\ncisco\nfuhrer\nerika\naladdin\nroo\ngump\nzira\nadvertise\nslamming\nsuffice\nbackbone\nfanatic\nlargely\ntaxpayer\nrephrase\nswiped\nturnout\nversa\nproximity\nexercising\nsanctity\ncommodity\ndirectory\ndisobey\nfingertip\noverreacted\nrightly\nludicrou\ntexture\nnobility\npatriotism\nadministrator\nhombre\nraincoat\nweirder\ndialed\nentertainer\nmalt\ncomponent\ncredible\nhypocrisy\npotassium\nsayonara\ncommie\neminent\nmascot\nmango\nmeditation\neskimo\nhealer\ntriage\ncheerio\ngreenwich\nprimo\nburrito\ngraft\nbungalow\ntrapper\nore\neulogy\nstrauss\nabusive\nnarrowed\nconsiderably\ndangerously\nwhine\nassess\nswiftly\nvowed\ninconvenient\ninsisting\nrefreshment\nunhealthy\ndisgraced\ndoubtful\nescorted\nrounded\nwithstand\nalrighty\nfeaturing\ndebating\ndocumented\ncountrymen\nmanipulative\nwondrou\nengineered\nredeem\nconsecutive\nfaulty\nfiasco\nwarped\ncontroversy\nplausible\nprosecuted\ncaged\nevolve\nmakeover\nwretch\ngel\nstoreroom\naccord\ncourting\ning\nbub\ngigs\nmarketplace\nointment\ncrutch\nhymn\nfolder\nhype\nmanually\ntracker\ngland\ntestosterone\nmast\ntrojan\nencryption\nstork\nsurfer\ntransvestite\nairway\nlark\nrec\ngigolo\nbanjo\nplayoff\nladen\nconsensu\nferret\nbonanza\nmater\nshea\ncapone\ngizmo\nplanner\nnix\nvigilante\nfrau\ndutchman\nschneider\nserge\ncicero\nmoira\nchoy\nnostril\ndodging\nsocket\nstrengthen\ntimed\namaze\ninduce\ndeodorant\nexhaustion\nholder\noverdo\nprudent\nglare\nplaid\nsnore\ntakeout\nadministrative\neyelid\nfutile\nheinou\ninvestigative\nchilling\nconfirming\nfarming\nhandcuffed\nprovocative\nshivering\nswipe\nfouled\nrehabilitation\nwhoopee\nrelevance\ntimetable\ntyranny\nherbal\nimmense\npurge\nreconstruction\ncreamed\ndominant\ntipping\ndisciplinary\nbias\nmolested\ncoil\nbrothel\nharassed\npopsicle\nwallow\nhalo\nacapulco\nblowjob\nclubhouse\ncalve\ndisciple\nairspace\nhonky\ngalley\nmets\ngodmother\naphrodisiac\nquake\nsailboat\nmasquerade\nlac\ncompression\nfetu\nnorthwestern\nchowder\nbachelorette\ncoz\ntrenton\npong\nswish\nhade\nlupe\ntransporter\ntori\nspartan\nseder\nunification\nswifty\ndiscouraged\ndamaging\ninterfered\nswamped\nwisely\nstaggering\ndispatched\ninability\nmomentarily\nassisting\nborderline\nbuts\ncooped\nduration\nrecommending\nugliest\nimpeccable\nminion\nreacting\nstamina\nmuzzle\npillar\nredo\nwholesome\nyearning\nadaptation\nagreeable\nbids\ndiscomfort\nfrail\ninfluential\nphilosophical\npledged\nraping\nrooftop\nfamine\ncircular\ndiplomacy\nlatitude\nmangy\nmathematical\naccordance\nblooming\nfurs\nstairway\nshrinking\ncoordinator\nheathen\nafterlife\nreopen\nencyclopedia\ntailing\nyarn\nthaw\nvisitation\nhun\ngeese\nstag\ngranite\nsundae\nhearse\nplymouth\nminivan\naxis\nmic\nshaker\ngrit\ncitation\norient\nhighland\nstarlight\ndumpling\nwont\npolygraph\namos\nrenal\njackal\nlagoon\nhusky\npang\ntitan\nwildcat\nlevi\nvail\ntheta\nreb\nwhitfield\nstafford\nresulting\nspoiling\nmaliciou\nsitter\nhinge\nragged\nrecollection\nshortest\ntrailing\nunprecedented\ndeclined\npatronize\nearnest\nobsessing\nraided\nscrawny\nclientele\nrelaxation\ndreamy\nsmuggled\nbinocular\nfertile\nflawless\nhorrifying\nsprained\nauditorium\ngrotesque\nleaping\npanicking\nporcelain\ntitanium\ngloat\njiffy\nhideout\ncompose\nrecalled\nsever\neater\nrecycling\nstrut\nhammering\nheadphone\nbonded\nmisty\nphenomena\nenlist\nbamboo\nquartet\nrailway\ntrader\noccult\npta\ntakeover\ncylinder\npopeye\nbayonet\ncoloured\npetrol\nkaiser\nchronicle\npediatric\nsicilian\nclarinet\ngangsta\njun\nregina\npaolo\nplankton\nander\nprovolone\ndex\nsympathize\nimplication\noptimism\nrelentless\ncostly\ndistinctive\nroaming\nspat\nthereby\ncompletion\nravishing\nsymbolic\ncanceling\ndeparting\ndesigning\ndetached\ndistraught\nfussy\nmistook\npleasing\nscanned\nfreez\nmuscular\nreproduce\nrisen\nvandalism\ncalory\nfrisk\nmalpractice\nunfit\nuser\nyouthful\nshrunk\nstalked\ncarcass\nferociou\nleaked\nsighting\ntroublesome\nbehavioral\ntumble\nunexplained\nbranded\ndomination\nbeseech\nperpetual\nrevolt\nimmigrant\nirish\ndisable\nmirage\nonward\nhedge\ntwister\ngirdle\nhepatiti\nescrow\nfossil\nhitter\naerobic\nsoho\nbiker\nquad\ncritter\neggnog\nhotline\ncrucified\ngolfing\nleprechaun\ntenor\nhijack\nbiopsy\npython\nbudapest\nburma\nflo\nluau\nbirch\nquahog\nberg\nbanzai\nhaiti\nglover\nfarley\nhogg\nlilo\ndisagreement\nbravely\nunfamiliar\nbutchered\nunprepared\ngoner\noptimist\nsneaked\nabsorbed\nhellhole\nfeat\nlateral\nsesame\nsetback\nstalled\nswoop\nkleenex\nrestrain\nartwork\ndysfunctional\ngrownup\nploy\nchildbirth\ncontingency\nhonoring\nrenewed\nscrubbed\nsoar\nhopelessly\npasture\nstung\nundertaker\narithmetic\ngeneric\ntransfusion\ngrandchild\nscoff\naccessed\ndistributor\ninstrumental\nbritch\ncapitalist\nsolace\nprotestant\nshoplifting\nmichelangelo\nmag\nguru\njava\nvector\nacquitted\npropeller\nquarry\nscuba\nextinguisher\nfags\nsquawking\nshutter\nstalin\naorta\nhearsay\nshiver\npelvic\nsitcom\ngymnastic\nrut\npharmacist\nshilling\nbeanie\npinball\nblockade\nhamburg\nrem\nshaggy\ndiva\npoacher\nballard\nexcalibur\nleed\ncooley\nhuns\npicard\nclementine\nnorse\nbeulah\nheng\nsob\nlifelong\nhardship\nhorizontal\nintrigue\ntwerp\nmushy\nremainder\nsilently\nweakened\nworldly\npresiding\nsuffocate\nwhilst\nado\nhardworking\nhurrying\nmortality\nnibble\nsubjected\nunharmed\nforsaken\ntwos\nunprofessional\nadversary\nunsafe\ndownloaded\nedit\nhonorary\nfirewood\njudgmental\nsensual\neldest\napparatu\ncram\nexceptionally\npetal\ncockeyed\nexpendable\nfaithfully\nripple\ntimid\nslashed\nsham\ntouring\nvertebrae\nnorwegian\nsaturn\nwhimper\ninterface\nerr\norganised\ncorpu\ndaycare\nchallenger\ncashmere\ntic\ndis\nhaze\nmound\ndopamine\nduo\nnapalm\nelectron\nwerewolve\nedinburgh\ncontinuum\ndaffy\ndialysi\nsavannah\njailer\nlowe\nsheik\ncarr\npistachio\nparry\ncoomb\nbruiser\npetrie\nportia\nsoften\nconveniently\ncomfortably\npiled\nshifted\nwidely\ncheapest\npsychologically\nwoken\nearthly\nmuster\nunheard\nadministered\nresentment\nstamped\nuncanny\ndistribute\noccupational\nsuppress\nendeavor\nstabilize\ncommentary\naccuracy\nadvancing\nextinction\nlivelihood\npotent\nincompetence\nstripping\ntonsil\nconditioned\nmetropolitan\noppression\nprivy\nattire\nblaz\nhemisphere\nastray\njoyful\nblowout\nelectrician\ncoded\ndislocated\npersona\nframing\ngiraffe\nvat\npocketbook\nspanked\nteammate\nclowning\nduffel\npickled\nmandate\ncath\ngays\nammonia\narabia\nminneapoli\nsiamese\nvortex\ndas\nomega\nfireball\ntablet\ncipher\ndeadwood\ngrammy\nmano\nmayflower\ntartar\nannulment\nclarke\nsingh\ngroundhog\ndominique\nfraser\ntum\nzak\nspig\ndevised\nfulfilling\nbarren\ncomplicate\ncompromising\ncontacting\nenable\nfirsthand\nfixe\ntrademark\nbrilliance\nemerged\nesteemed\nsacrificing\nunclear\nconspicuou\ndisplayed\nstarvation\nsuffocating\ngodforsaken\nscouting\nsightseeing\nskeptical\nstricken\ntransporting\nhumorou\nperceived\nintentional\nmedically\nprying\nblinding\ncontraption\nenclosed\nflushing\nmaternal\nblasphemy\nassailant\ndominated\nitaly\nplump\nprune\ncontradiction\npathological\nrucku\nbiography\nironing\nlag\npoorer\nspringtime\nbadass\nrailing\nartifact\ndispatcher\neureka\npox\nsplinter\nmidtown\nuplink\nplayback\ncentimeter\nbarricade\nincorporated\nretro\ndowry\nshutdown\ncrosby\nmower\nreproduction\ntoyota\nsatchel\nquicksand\nfiji\nbewitched\nsmallpox\nvicar\ntyphoon\ngranger\nnebula\ngoober\nseer\nvale\ndeke\nborg\nmuller\njumba\nlured\nresearching\nunloaded\nendured\nresourceful\nswallowing\nundermine\nbeforehand\noversight\nsprinkle\nstaked\ngrinning\nhots\nprovider\nrundown\nsimplest\nbutting\noutburst\nredundant\nfolly\ngloss\nheartache\nsublime\nacquisition\nconstruct\nextravagant\nriled\nconfessing\nlitigation\nnewlywed\nrein\nuntrue\nenlightenment\nimagery\nimpersonating\nirritable\nlinger\npuny\nquoted\nsorting\ntiresome\ncleanse\nindestructible\nmarksman\nretract\ntampered\nextracurricular\nprescribe\ncorrectional\ndeleted\nstormy\nperceive\nchastity\njuggle\novercoat\npulmonary\nrummy\nshelling\nheroine\nlatex\nmystic\nsleepover\ntermite\nshalom\ncaravan\nguatemala\nstockade\ninvader\nnarc\nhos\njellyfish\nfriedman\nmanila\njiminy\nbaghdad\nmicrochip\ntalisman\nsloth\nlayaway\nisaiah\nfairbank\nbom\nhud\nmorpheu\ncrewe\nrebuilt\ninflicted\ncramped\ntolerated\nfamished\ninconsiderate\ndubiou\nestablishing\nmagnitude\ntrespass\nmanipulating\noverreact\npenetrated\nsnug\nurgency\ndensity\ngesundheit\nschooling\ntediou\ncoworker\ndetest\ninteract\nmisdemeanor\npreview\nsexiest\nvenue\napprehend\npathology\nquitter\nattacker\nhissing\npenance\nrestriction\npetting\nrated\ndyed\nfaucet\nsacramento\nautomated\ngauze\ntract\nbridegroom\npolaroid\nsiberia\neel\nrematch\ngazette\nburbank\ncarousel\nconcierge\nraccoon\ncannonball\ndismount\ngravel\nhijacking\ncamper\nglucose\nhelium\nthumping\nelm\naviation\npresley\nhepburn\nnewspaperman\nwasp\nalamo\ncluck\nyap\nchink\ngoalie\nwhistler\njamaican\nhobbit\nadder\nguinevere\nsyed\ngael\nhing\nmuir\npiling\nheartfelt\nlabeled\nlocating\nunorthodox\nbegs\nbitterness\nstained\nbailing\nducking\nelusive\nfatter\nhauled\nquickest\nreassuring\ncolossal\nlecturing\naccountable\ncommissioned\nshatter\ntrusty\nbelievable\ndeposited\nelect\nparameter\nrump\ntherapeutic\ndiagnostic\npassionately\ndopey\nregroup\nshrewd\nyippee\nbarbaric\nintervene\nparticipating\nfrosting\nhamper\nhorrified\nreassigned\nillustriou\npediatrician\nbloodbath\ntrough\npenetration\nwidower\nballad\nchihuahua\ninstallation\ntwas\nchandelier\nfluff\nloon\nmasseuse\nseptic\nevicted\ngynecologist\nnameless\nreptile\nenema\neject\ntrolley\ncrescent\nindia\nnietzsche\nplaywright\nbrit\ngopher\nsahara\nbronco\nhippo\ndover\nhyena\ncouncilman\nmarcel\nrosebud\nbbs\ngunfighter\nllama\norion\nchar\nsen\npardner\nsweetwater\nagamemnon\nfestivity\nintensely\nuninvited\nendlessly\nminded\nthoughtless\nnifty\nparticipated\npointer\nsipping\nstabilized\ndelicacy\nendorsement\nfreshly\nquieter\nrung\ntwit\nbreathed\nfeisty\nranking\nregretted\nsupervised\nunkind\nwept\ncircled\ndeemed\ndistressed\nivory\nmediocre\nsufficiently\nexplicit\nreclaim\ntetanu\nintimately\noutput\nbathed\ndelinquent\nfictional\nhatched\nnicked\nchilled\ncrumble\nfinesse\ngarment\nhospitalized\nreload\nfashioned\nfrigid\npeppermint\nicing\njugular\nparcel\npedestrian\nslang\narraignment\ncorned\nsnowball\nchunky\nhoming\nmilking\nwigs\nbrittle\ncrackling\naeroplane\nlaundromat\ngymnasium\nmerge\nave\nauf\ncuddly\nlifeboat\nslingshot\ngout\nhammock\nyak\nbrimstone\nwindsor\ntransponder\ncabbie\nrook\nchapman\nhue\napostle\nogre\nswede\nhallo\ndebby\nnimbu\nguzzler\nveda\nforthcoming\nmastered\nbickering\nscarcely\nmisjudged\nstartling\nstrained\nflattery\nhorrific\nnightly\nbrighten\nbubbly\nedible\nunwanted\nberserk\nintimidating\nkindest\npuzzled\nstatistically\nblurry\nflannel\nimaginative\njolt\nrabid\nlapse\nsentencing\nbanter\nceremonial\ncleavage\ncollapsing\nhaystack\njoys\nirritated\nunmarked\nblister\npiercing\nprude\nstimulation\ntriumphant\ndaybreak\nexpel\nmillimeter\npowered\nmanic\nmitt\nstimulate\nstationery\nseasick\nmajestic\nprestige\nfencing\npeninsula\ntootsie\ncurriculum\ndelegation\ndrought\nlaundering\nsentry\nshawl\nphat\nsmut\nmagistrate\nfrisco\ncensu\nhummer\ntram\ncrypt\nputter\ncambodia\nhickey\nguerrilla\nsyracuse\naqua\nbeirut\nthumper\nwatergate\nperiscope\nkeat\nodell\nebenezer\nkam\nspooner\noreste\nyggdrasil\nenjoyment\nshindig\nunthinkable\necstatic\nhurl\noverlooking\naroma\ncontemplating\ndocumentation\nduly\ninflict\npresumptuou\nsimplicity\nspiked\ncoarse\nliteral\nmanipulation\nrambling\ndraining\ndreaded\nhavoc\ninventing\njoyou\ntwig\nhemorrhaging\nintolerable\nuncertainty\nbillboard\nmeddling\nunfold\ncarefree\ndispense\ntasteful\nconcession\ncontradict\ncontusion\njudicial\noutward\nstarch\ncaress\ndisorderly\nintermission\nlockup\nneanderthal\nnylon\nscripture\nskinned\ntailed\nwaxed\nmastermind\noverthrow\nrips\ngeezer\nhanger\nhereafter\nsleepless\nbribery\nduds\nhitchhiking\npagan\nphysicist\nschizophrenia\ntemporal\nbanish\nentourage\noval\nsauna\nskis\nbeige\ninland\nschematic\nwholly\naccelerator\nfest\nadolf\npasadena\nbasil\ncolombian\nwinch\nbeneficiary\ncrease\njailhouse\nshank\ncorvette\ntrapeze\nalmond\nballot\nconservatory\nalto\npedophile\nnorfolk\nspringfield\nprudence\nsuitor\nhickory\nothello\nthriller\notter\ncotillion\nnicaragua\niceman\nwilton\nger\nfaintest\nmildly\noversee\ntiniest\nconsist\nfloated\nnationwide\nneatly\ntragically\nconned\noriginated\nrehearsed\nseam\ndefenseless\ndiscourage\nscarier\nceased\nendurance\nhumidity\nsecretive\nunholy\nwillingness\nadvising\nillegitimate\npolishing\nclaustrophobic\ndaft\nharass\ninitiation\nrelic\nstrangling\nadjacent\nclash\ngirly\nspecialize\ndwelling\nevident\nrandomly\nsubscription\nswarm\nrenegade\nsiding\ndribble\ngentry\noils\narterial\nreverence\nstandpoint\naversion\ndialect\nkiddie\nominou\nanesthetic\ntermination\nbrethren\ndangle\njest\nprospective\nhens\ndebutante\ncitizenship\nlint\nmetre\npsychosi\nstampede\namnesty\ncleaver\ngroupie\nspunk\nhalftime\nobituary\npear\nportugal\nwhup\nkamikaze\ndetox\ngreased\nquail\nspender\nvanquishing\ntrainee\nchamberlain\ndar\ndildo\nhast\nhornet\nwelch\nbayou\nabilene\nmedallion\npissant\nufos\ncantonese\nabel\nderrick\nhansel\nnewt\njacoby\nloren\npippin\nbai\nlao\ncleric\nbecket\nbrogan\nhagrid\npeddling\ncriticizing\ndeprive\ndusting\ngenerated\nhesitated\nscarred\ndistributed\nembraced\npleaded\ntoasted\nunannounced\nupdated\ngodspeed\npoked\ninsanely\nperfected\nrenowned","place-words.txt":""};
module.exports = { existsSync: () => false, readdirSync: () => ["demo.js"], readFileSync: (f) => { if (f in F) return F[f]; throw new Error("no file " + f); } };
},
  };
  function load(id) {
    if (cache[id]) return cache[id].exports;
    if (!mods[id]) throw new Error("Not in the demo: " + id);
    const m = (cache[id] = { exports: {} }), dir = id.split("/").slice(0, -1).join("/");
    mods[id](m, (p) => {
      if (p === "fs" || p === "path") return load(p);
      const f = load("path").join(p.startsWith(".") ? dir : "", p);
      return load([f, f + ".js", f + "/index.js"].find((x) => mods[x]) || f);
    }, dir, process);
    return m.exports;
  }
  return load;
})();
const RAREFY_CURATED = {"countries":{"add":[],"alias":{"columbia":"Colombia"}},"flowers":{"add":["Bee balm; monarda","Bluebonnet; texas bluebonnet; bluebonnets","Indian paintbrush; paintbrush","Heliconia; lobster claw","Redbud; eastern redbud","Forsythia","Cockscomb","Gomphrena; globe amaranth","Gloxinia","Christmas cactus","Osteospermum; african daisy","Liatris; blazing star","Pinks","Ylang-ylang; ylang ylang","Four o'clock; four oclock; four o clock"],"alias":{"orkid":"Orchid","orchid":"Orchid","orchide":"Orchid","hydranja":"Hydrangea","hydrangia":"Hydrangea","hydranga":"Hydrangea","lily of the nile":"Agapanthus"}},"dog_breeds":{"add":["Mudi","American Bully","Olde English Bulldogge","Caucasian Shepherd; caucasian ovcharka","Central Asian Shepherd; alabai","Estrela Mountain Dog","Finnish Lapphund; lapphund","Greenland Dog","German Pinscher","English Shepherd","Miniature American Shepherd; mini american shepherd","Berger Picard","Bergamasco","Catalan Sheepdog","Hovawart","Silken Windhound","Longdog"],"alias":{"newfie":"Newfoundland","newfy":"Newfoundland","dashund":"Dachshund","dashhund":"Dachshund","daschund":"Dachshund","dachsund":"Dachshund","doxie":"Dachshund","doxen":"Dachshund","chiuaua":"Chihuahua","chihuaua":"Chihuahua","chiwawa":"Chihuahua","chiwowa":"Chihuahua","amstaff":"American Staffordshire Terrier","am staff":"American Staffordshire Terrier","petit basset griffon vendeen":"Petit Basset Griffon Vendeen","pbgv":"Petit Basset Griffon Vendeen","lassie dog":"Collie","lassie":"Collie"}},"insects":{"add":["Grub; grubs","Larva; larvae","Sweat bee","Spotted lanternfly; lanternfly","Emerald ash borer","Mosquito larva; wriggler"],"alias":{"toe biter":"Giant water bug"}},"fruits":{"add":["Jambul; java plum; jamun","Kokum","Chokecherry","Jostaberry"],"alias":{"date palm fruit":"Date","cavendish":"Cavendish Banana"}},"vegetables":{"add":["Broccoflower","Kai lan; chinese broccoli; gai lan","Konjac; konnyaku","Water caltrop","Nagaimo; chinese yam","Ube; purple yam","Calabaza","Tindora; ivy gourd","Banana blossom; banana flower","Cipollini onion; cipollini"],"alias":{"purple cabbage":"Red Cabbage","morning glory":"Water Spinach","ong choy":"Water Spinach","kangkong":"Water Spinach","gobo":"Burdock root","burdock":"Burdock root","lotu":"Lotus Root","cactu":"Nopales","nopal":"Nopales","cactus paddle":"Nopales"}},"pizza_toppings":{"add":["Calabrese salami; calabrese"],"alias":{"cup and char pepperoni":"Pepperoni","cup n char":"Pepperoni","pepperoni cups":"Pepperoni"}},"ice_cream":{"add":["Heavenly hash","Fior di latte","Date","Malted milk; malt; malted; chocolate malt"],"alias":{"key lime":"Lime"}},"breakfast":{"add":["Hotcakes; hot cakes","Tamagoyaki; tamago","Pupusas; pupusa","Pikelets; pikelet","Egg bites; sous vide egg bites","Chai latte; chai; chai tea @common","Breakfast bar","Farina"],"alias":{"biscuits and gravy":"Biscuits and Gravy","sausage gravy":"Biscuits and Gravy","sausage and gravy":"Biscuits and Gravy"}},"sandwiches":{"add":["Sando; katsu sando","Triple decker; triple-decker","Slinger","Jucy Lucy; juicy lucy","Bao; gua bao; bao bun; bao buns","S'mores; smores; smore"],"alias":{"doner":"Doner kebab"}},"sports":{"add":["Canyoning","Mountaineering","Highlining","Moguls","Snowshoeing","Bowfishing","Falconry","Duathlon","Aquathlon","Tough Mudder","Lethwei","Footgolf","Cutting","Pato"],"alias":{"rugby 7s":"Rugby sevens","telemark":"Telemark skiing"}},"instruments":{"add":["Dizi","Quena","Khaen","Nadaswaram","Conch; conch shell","Cimbalom","Yangqin","Gayageum","Qanun; kanun","Esraj","Dilruba","Shruti box","Dholak","Pakhawaj","Ghatam","Kanjira","Khol","Kotsuzumi","Shime-daiko","Biwa","Sanshin","Kokyu","Gamelan","Angklung","Gong ageng","Kulintang","Vihuela","Guitarrón; guitarron","Requinto","Bajo sexto","Mandocello","Bağlama; baglama","Saz","Dutar","Dombra","Komuz","Morin khuur; horsehead fiddle","Igil","Nyckelharpa","Vielle","Arpeggione","Octobass","Rhodes piano; rhodes; fender rhodes","Wurlitzer; wurlitzer piano","Trautonium","Stylophone","Waterphone","Tingsha","Caxixi","Surdo","Repinique; repique","Tamborim","Pandeiro","Cuíca; cuica","Berimbau"],"alias":{}},"colors":{"add":["Magnolia","Zaffre","Smaragdine","Glaucous","Fallow","Fallow","Tomato; tomato red","Persimmon"],"alias":{}},"shapes":{"add":["Bowtie; bow tie","Spheroid","Dart","Superellipse","Pill; capsule shape","Smiley face; smiley"],"alias":{"dots":"Dot"}},"vehicles":{"add":["Maglev; maglev train","Pedal boat; paddle boat","Canal boat; narrowboat","Excavator; digger @common","Bulldozer @common","Sand rail","Chopper","Sportbike; sport bike; crotch rocket","Sidecar","Vespa","Onewheel","Penny board","Fixie; fixed gear bike","Tro tro","Dolmus","Songthaew","Minibus","Shinkansen","TGV","Amtrak","Funicular","Aerial tramway","Chairlift; chair lift","People mover","Paternoster","Cherry picker","Backhoe","Skid steer; bobcat","Front loader; wheel loader","Grader; motor grader","Paver","Concrete pump","U-Haul; uhaul; moving van","Big rig; eighteen wheeler","Ute","Campervan; camper van","Fifth wheel","Airstream","Boeing 747; 747; jumbo jet","Learjet","Cessna","Triplane","Crop duster","Tiltrotor; osprey; v-22","Gyrocopter","Soyuz","Boeing","Flying saucer; ufo","Snow cat; snowcat","Bumper cars; bumper car","Roller coaster","Jet pack; jetpack","Mobility scooter"],"alias":{"motorbike":"Motorcycle","pram":"Stroller","baby carriage":"Stroller"}},"mythical_creatures":{"add":["Witch; witches","Wizard; wizards","Alicorn","Cupid","Gremlin","Shapeshifter; shape shifter","Peryton","Nine-tailed fox","Flying Dutchman","Pegacorn","Three-headed dog","Giant squid","Werecat","Sylph","Wolpertinger","Squonk","Flying horse; winged horse","Reindeer; flying reindeer","Cherub; cherubs; cherubim","Grim Reaper; the grim reaper","Treant; ent","Bahamut","Anubis","Merman; mermen","Ifrit; efreet","Nixie; nix; nixies","Undine","Questing Beast","Tarasque","Ouroboros","Lóng; lung dragon; lung","Mare (nightmare spirit); mare; nightmare","Seraph; seraphim","Nephilim","Shapeshifter; shape shifter","Fetch","Tulpa","Skeleton; skeletons"],"alias":{"sea monster":"Sea Serpent"}},"weather":{"add":["Superstorm; super storm","Ice pellets","Diamond dust","Balmy","Brisk","Crisp","Dreary","Misty","Calm"],"alias":{"sun":"Sunshine","sunshine":"Sunshine","bushfire":"Wildfire","bush fire":"Wildfire","hailstone":"Hail"}}};
// Stands in for the game server in the all-ages demo: answers the same /api/
// calls app.js makes, right in the browser. The judging is the real thing
// (server/scoring.js); only the question picking is simpler.
(function () {
  const topics = __req("topics/index.js");
  const { judge, topAnswers, deepCuts, TIERS } = __req("scoring.js");
  // The Daily questions' hand-checked extra answers, as in server/daily.js.
  for (const [id, v] of Object.entries(RAREFY_CURATED)) {
    const q = topics.getQuestion(id);
    if (Object.keys(v.alias).length) q.aliasMap = new Map(Object.entries(v.alias));
    if (v.add.length) q.extra = topics.makeMini(id + "+daily", v.add.join("\n"));
    if (v.deny && v.deny.length) { q.deny = new Set(v.deny); q.denyNote = v.denyNote || "That one doesn't fit this question."; }
    q.generous = true;
  }
  const pub = (q) => ({ id: q.id, prompt: q.prompt, category: q.category, level: q.level, kind: q.kind });

  function rng(seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Every topic once in a seeded order, never two of a category in a row while
  // there's a choice, then round again in a new order.
  function questionAt(seed, i, cats) {
    let pool = topics.allQuestions.filter((q) => !cats.length || cats.includes(q.category));
    if (!pool.length) pool = topics.allQuestions;
    const next = rng(seed + "|" + cats.join(",") + "|" + Math.floor(i / pool.length));
    const left = pool.slice();
    let q = null;
    for (let k = 0; k <= i % pool.length; k++) {
      let from = left.filter((x) => !q || x.category !== q.category);
      if (!from.length) from = left;
      const pick = from[Math.floor(next() * from.length)];
      left.splice(left.indexOf(pick), 1);
      q = pick;
    }
    return q;
  }

  const today = () => new Date().toISOString().slice(0, 10);
  const NONE = { leaderboard: [], players: 0, you: null };
  const routes = {
    "/api/meta": () => ({
      categories: topics.CATEGORIES.filter((c) => topics.allQuestions.some((q) => q.category === c)),
      levels: ["Super easy", "Easy", "Medium", "Hard", "Very hard"], tiers: TIERS,
      questionCount: topics.allQuestions.length, answerCount: topics.totalAnswers, topicCount: topics.baseCount,
    }),
    "/api/version": () => ({}),
    "/api/daily": () => ({ date: today(), seed: "daily-" + today(), count: 7, level: 3, players: 0 }),
    "/api/daily/leaderboard": () => NONE,
    "/api/run/question": (p) => {
      const seed = (p.get("seed") || Math.random().toString(36).slice(2, 10)).slice(0, 40);
      const i = Math.max(0, Math.min(5000, parseInt(p.get("i"), 10) || 0));
      return { seed, i, question: pub(questionAt(seed, i, (p.get("cats") || "").split(",").filter(Boolean))) };
    },
    "/api/run/guess": (p, body) => {
      const q = topics.getQuestion(String(body.qid));
      if (!q) return null;
      const v = judge(q, String(body.answer || ""), null);
      if (!v.ok) return { ok: false, reason: v.reason, note: v.note };
      return {
        ok: true, display: v.display, tier: v.tier, points: v.points, share: v.share, learned: false,
        typed: v.corrected ? v.typed : null, web: false, topAnswers: topAnswers(q, 5), deepCuts: deepCuts(q, 3, [v.display]),
      };
    },
    "/api/run/hint": (p) => {
      const q = topics.getQuestion(p.get("qid") || "");
      const picks = q ? deepCuts(q, 6).filter((d) => d.length >= 3 && d.length <= 28) : [];
      if (!picks.length) return { mask: null };
      const d = picks[Math.floor(Math.random() * picks.length)];
      return { mask: d.split(" ").map((w) => [...w].map((c, i) => (i === 0 || !/[a-z0-9]/i.test(c) ? c : "_")).join(" ")).join("   ") };
    },
    "/api/run/reveal": (p) => {
      const q = topics.getQuestion(p.get("qid") || "");
      return q && { topAnswers: topAnswers(q, 5), deepCuts: deepCuts(q, 3) };
    },
  };

  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, opts) => {
    if (typeof url !== "string" || !url.startsWith("/api/")) return realFetch(url, opts);
    const u = new URL(url, "https://rarefy.invalid");
    const f = routes[u.pathname];
    const data = f && f(u.searchParams, opts && opts.body ? JSON.parse(opts.body) : {});
    return new Response(JSON.stringify(data || { error: "That isn't part of the demo." }), { status: data ? 200 : 404, headers: { "Content-Type": "application/json" } });
  };
  // Rooms and the Hideout need a name to show; the demo never asks for one.
  try { localStorage.setItem("rarefy.name", '"You"'); } catch (_) {}
  window.RAREFY_ADS = { sample: true };
})();

// Live rooms in the demo. There's no server here, so the real room code
// (server/rooms.js and server/room-sockets.js) runs inside the page and the
// other seats go to computer players. Their names all end in "Bot".
(function () {
  const roomsApi = __req("rooms.js");
  const topics = __req("topics/index.js");
  const { REACTS } = __req("room-sockets.js");
  const BOTS = [
    { name: "Pip Bot", skill: 0.75, miss: 0.1 },
    { name: "Juno Bot", skill: 1.25, miss: 0.14 },
    { name: "Moss Bot", skill: 0.95, miss: 0.16 },
    { name: "Opal Bot", skill: 1.6, miss: 0.18 },
  ];

  // ---- a socket.io stand-in: same calls, all in this page ----
  const all = new Map(); // id -> server-side socket
  let connectionHandler = null, nextId = 1;
  const io = {
    on(ev, fn) { if (ev === "connection") connectionHandler = fn; },
    to: (where) => ({ emit(ev, data) { for (const s of all.values()) if (s.id === where || s.in.has(where)) s.emit(ev, data); } }),
  };
  // Returns both ends of a new connection. Messages are copied and arrive a
  // moment later, like the real thing.
  function connect() {
    const up = {}, down = {};
    const copy = (d) => (d === undefined ? undefined : JSON.parse(JSON.stringify(d)));
    const run = (list, args) => (list || []).slice().forEach((f) => f(...args));
    const server = {
      id: "s" + nextId++, data: {}, in: new Set(),
      on(ev, fn) { (up[ev] = up[ev] || []).push(fn); },
      emit(ev, data) { const d = copy(data); setTimeout(() => run(down[ev], [d]), 0); },
      join(r) { this.in.add(r); }, leave(r) { this.in.delete(r); },
    };
    const client = {
      connected: true, id: server.id, io: { on() {} },
      on(ev, fn) { (down[ev] = down[ev] || []).push(fn); return client; },
      emit(ev, data, ack) { const d = copy(data); setTimeout(() => run(up[ev], [d, ack && ((r) => { const c = copy(r); setTimeout(() => ack(c), 0); })]), 0); return client; },
      connect() {}, disconnect() {},
      close() { run(up.disconnect, []); all.delete(server.id); },
      hear(ev) { setTimeout(() => run(down[ev], []), 0); },
    };
    all.set(server.id, server);
    connectionHandler(server);
    return client;
  }
  __req("room-sockets.js").attach(io);

  // ---- computer players ----
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const wait = (lo, hi) => lo + Math.random() * (hi - lo);
  function addBot(code, bot, delay) {
    const token = "bot-" + bot.name.split(" ")[0].toLowerCase();
    const s = connect();
    let timer = 0, gone = false;
    const later = (ms, fn) => { clearTimeout(timer); timer = setTimeout(() => { if (!gone) fn(); }, ms); };
    const leave = () => { if (gone) return; gone = true; clearTimeout(timer); s.emit("room:leave"); setTimeout(() => s.close(), 50); };
    // Better players look further down the list, where the rarer answers are.
    function answer(tries) {
      const room = roomsApi.rooms.get(code);
      if (gone || !room || !room.question) return;
      const list = room.question.answers.filter((a) => !a.tags.includes("trap"));
      const at = Math.floor(Math.min(list.length, 400) * Math.pow(Math.random(), 2.4 / bot.skill));
      s.emit("room:guess", { answer: list[Math.min(at, list.length - 1)].names[0] }, (r) => {
        if (r && !r.ok && r.reason && tries > 0) later(wait(400, 1200), () => answer(tries - 1));
      });
    }
    s.on("room:question", (q) => {
      if (q.mode === "turns") { takeTurn(q.turn); return; }
      if (Math.random() < bot.miss) return; // stuck: the clock runs out and it costs a life
      later(q.durationMs * wait(0.2, 0.75), () => answer(3));
    });
    const takeTurn = (t) => { if (t && t.playerId === token && Math.random() >= bot.miss) later(Math.min(t.durationMs * 0.7, wait(1800, 5000)), () => answer(4)); };
    s.on("room:turn", takeTurn);
    s.on("room:reveal", (rv) => {
      later(wait(1500, 3500), () => s.emit("room:ready"));
      const mine = rv.results.find((r) => r.playerId === token);
      const best = Math.max(...rv.results.map((r) => r.tier));
      if (Math.random() < 0.35) setTimeout(() => { if (!gone) s.emit("room:react", { e: mine && !mine.display ? pick(["😭", "💀"]) : best >= 4 ? pick(["🤯", "😮", "🔥"]) : pick(REACTS.slice(0, 4)) }); }, wait(600, 2200));
    });
    s.on("room:state", (st) => { if (!st.players.some((p) => !p.id.startsWith("bot-") && p.connected)) leave(); });
    s.on("room:closed", leave);
    setTimeout(() => s.emit("room:join", { code, name: bot.name, token }, (r) => { if (!r || !r.ok) leave(); }), delay);
  }

  // The page's own connection. Bots drop in whenever it opens a room.
  let page = null;
  window.io = () => {
    if (page) return page;
    page = connect();
    const emit = page.emit;
    let full = 0, held = 0; // when the last bot has sat down, and a Start waiting for that
    page.emit = (ev, data, ack) => {
      // Start pressed early waits for the bots, or the late ones sit the game out.
      if (/start|leave|create|restore/.test(ev)) clearTimeout(held);
      if (ev === "room:start" && Date.now() < full) { held = setTimeout(() => emit(ev, data, ack), full - Date.now()); return page; }
      if (ev !== "room:create" && ev !== "room:restore") return emit(ev, data, ack);
      return emit(ev, data, (r) => {
        if (ack) ack(r);
        if (!r || !r.ok) return;
        const gap = ev === "room:create" ? 400 : 0;
        BOTS.forEach((b, i) => addBot(r.code, b, gap * (i + 1)));
        full = Date.now() + gap * BOTS.length + 150;
      });
    };
    page.hear("connect");
    return page;
  };
})();

// The Hideout in the demo: the real block world (public/blox-core.js), running
// in this page for one player, with four computer neighbours. They walk
// around town, wave back, sell things on the trade board and accept fair trades.
(function () {
  const NAMES = [["Pip Bot", "mint"], ["Juno Bot", "wizard"], ["Moss Bot", "sunset"], ["Opal Bot", "party"]];
  const STOCK = [
    [["pastel_pink", 24], ["honeycomb", 16], ["lamp", 32], ["glint_block", 2]],
    [["starry", 12], ["neon_cyan", 10], ["stone_bricks", 64], ["galaxy", 3]],
    [["leafy", 64], ["mossy_bricks", 20], ["jade", 12], ["flowers", 48]],
    [["ice_crystal", 14], ["marble", 32], ["rainbow", 4], ["checker", 24]],
  ];

  // Each neighbour's plot is 16 x 16. y = 0 is the first block above the grass.
  function builds(BY) {
    const plot = (draw) => {
      const cells = new Map();
      draw((x, y, z, key) => { if (x >= 0 && x < 16 && z >= 0 && z < 16 && y >= -1) cells.set(x + 16 * (z + 16 * (y + 6)), BY[key].id); });
      return [...cells].sort((a, b) => a[0] - b[0]).map(([at, id]) => [at, 1, id]);
    };
    return [
      plot((put) => { // a cottage with a flower garden
        for (let x = 3; x <= 12; x++) for (let z = 4; z <= 11; z++) {
          put(x, -1, z, "planks");
          const edge = x === 3 || x === 12 || z === 4 || z === 11, corner = (x === 3 || x === 12) && (z === 4 || z === 11);
          if (edge) for (let y = 0; y < 4; y++) put(x, y, z, corner ? "log" : y === 0 ? "stone_bricks" : y < 3 && (x + z) % 3 === 0 ? "glass" : "birch_planks");
        }
        for (const z of [4, 11]) for (const y of [0, 1]) for (const x of [7, 8]) put(x, y, z, "glass");
        for (let k = 0; k <= 5; k++) for (let x = 2; x <= 13; x++) { put(x, 4 + k, 3 + k, "roof_red"); put(x, 4 + k, 12 - k, "roof_red"); if (x === 3 || x === 12) for (let z = 4 + k; z <= 11 - k; z++) put(x, 4 + k, z, "birch_planks"); }
        for (let y = 5; y < 11; y++) put(11, y, 6, "bricks");
        for (const [x, z] of [[1, 1], [14, 1], [1, 14], [14, 14]]) { put(x, 0, z, "log"); put(x, 1, z, "lamp"); }
        for (let x = 2; x < 14; x++) for (const z of [1, 14]) if (x < 6 || x > 9) put(x, 0, z, x % 2 ? "flowers" : "leafy");
        put(7, 2, 7, "lamp");
      }),
      plot((put) => { // a round tower with a blue roof
        for (let x = 0; x < 16; x++) for (let z = 0; z < 16; z++) {
          const d = Math.hypot(x - 7.5, z - 7.5);
          if (d < 5.2) put(x, -1, z, "smooth_stone");
          if (d >= 4.1 && d < 5.2) for (let y = 0; y < 11; y++) put(x, y, z, (y === 4 || y === 8) && (x + z) % 4 === 1 ? "lamp" : (x * 7 + y * 5 + z * 3) % 11 === 0 ? "mossy_bricks" : "stone_bricks");
          if (d >= 5.2 && d < 6.3) { put(x, 11, z, "stone_bricks"); if ((x + z) % 2) put(x, 12, z, "stone_bricks"); }
          for (let k = 0; k < 7; k++) if (d < 5.4 - k * 0.8 && d >= 4.2 - k * 0.8) put(x, 11 + k, z, "roof_blue");
        }
        put(7, 18, 7, "gold_bricks"); put(7, 19, 7, "starry");
        for (const y of [0, 1, 2]) for (const x of [7, 8]) { put(x, y, 3, y === 2 ? "dark_planks" : "glass"); put(x, y, 12, y === 2 ? "dark_planks" : "glass"); }
      }),
      plot((put) => { // a giant blossom tree with lanterns
        for (let y = 0; y < 9; y++) for (const [x, z] of [[7, 7], [8, 7], [7, 8], [8, 8]]) put(x, y, z, "log");
        for (const [x, z] of [[6, 7], [9, 8], [7, 9], [8, 6]]) { put(x, 0, z, "log"); put(x, 1, z, "log"); }
        for (let x = 0; x < 16; x++) for (let y = 6; y < 17; y++) for (let z = 0; z < 16; z++) {
          const d = Math.hypot(x - 7.5, (y - 11) * 1.35, z - 7.5) + ((x * 13 + y * 7 + z * 5) % 5) * 0.16;
          if (d < 6.9 && d > 4.6) put(x, y, z, (x + y * 2 + z) % 7 === 0 ? "pastel_lemon" : (x * 3 + y + z * 2) % 3 ? "pastel_pink" : "wool_white");
        }
        for (const [x, z] of [[4, 4], [11, 5], [4, 11], [11, 11]]) { put(x, 5, z, "lamp"); put(x, 6, z, "planks"); }
        for (let x = 2; x < 14; x++) for (let z = 2; z < 14; z++) if ((x * 5 + z * 3) % 7 === 0 && Math.hypot(x - 7.5, z - 7.5) > 3) put(x, -1, z, "pastel_pink");
      }),
      plot((put) => { // a floating crystal over a marble pool
        for (let x = 1; x < 15; x++) for (let z = 1; z < 15; z++) {
          const e = Math.max(Math.abs(x - 7.5), Math.abs(z - 7.5));
          put(x, -1, z, e > 5 ? "marble" : (x + z) % 2 ? "neon_cyan" : "starry");
          if (e > 6) put(x, 0, z, "marble");
        }
        for (const [x, z] of [[1, 1], [14, 1], [1, 14], [14, 14]]) { for (let y = 1; y < 5; y++) put(x, y, z, "marble"); put(x, 5, z, "gold_bricks"); put(x, 6, z, "lamp"); }
        for (let x = 0; x < 16; x++) for (let y = 2; y < 16; y++) for (let z = 0; z < 16; z++) {
          const d = Math.abs(x - 7.5) + Math.abs(z - 7.5) + Math.abs(y - 9) * 0.78;
          if (d < 5.4) put(x, y, z, d < 3.4 ? "prism_core" : (x + y + z) % 5 === 0 ? "rainbow" : "ice_crystal");
        }
      }),
    ];
  }

  function join(hub, C) {
    const { BLOCKS, BY, TOWN, PLAZA } = C;
    const bots = new Map(), pages = hub.out.one;
    const plans = builds(BY);
    hub.out.one = (id, ev, d) => { const b = bots.get(id); if (b) b.hear(ev, d); else pages(id, ev, d); };
    const everyone = hub.out.all;
    hub.out.all = (ev, d, except, v) => {
      everyone(ev, d, except, v);
      // someone said something or waved: the nearest neighbour answers
      const from = d && hub.byPub.get(d.id);
      if ((ev !== "chat" && ev !== "emote") || !from || bots.has(from)) return;
      const p = hub.players.get(from), near = [...bots.values()].sort((a, b) => Math.hypot(a.p.x - p.x, a.p.z - p.z) - Math.hypot(b.p.x - p.x, b.p.z - p.z))[0];
      setTimeout(() => near.act(ev === "emote" ? "emote" : "chat", ev === "emote" ? { e: d.e } : { k: [0, 5, 6, 9][Math.floor(Math.random() * 4)] }), 1100);
    };

    // Two walk loops: one inside the town square, one on the path around it.
    const x = TOWN.x0, z = TOWN.z0, loops = [
      [[4.5, 8.5], [15.5, 8.5], [16.5, 11.5], [4.5, 11.5]],
      [[-0.5, -0.5], [20.5, -0.5], [20.5, 20.5], [-0.5, 20.5]],
    ].map((l) => l.map(([a, b]) => [x + a, z + b]));

    NAMES.forEach(([name, look], i) => {
      const id = "demobot" + i;
      const inv = STOCK[i].map(([k, n]) => [BY[k].id, n]);
      hub.join({ id, name, look, inv, coins: 5000, base: plans[i] });
      const p = hub.players.get(id), loop = loops[i % 2];
      let leg = i >> 1 ? 2 : 0, rest = 0, offered = "";
      const act = (ev, d) => hub.handle(id, ev, d);
      [p.x, p.z] = loop[leg]; p.y = PLAZA; p.moved = true;
      // half of the first three stacks go up for sale
      STOCK[i].slice(0, 3).forEach(([k, n]) => act("list", { id: BY[k].id, n: n / 2, price: Math.round((n / 2) * C.value(BY[k]) * 0.8) }));

      const worth = (o) => o.coins + o.items.reduce((s, [v, n]) => s + C.value(BLOCKS[v]) * n, 0);
      function trade(t) {
        // pay coins for blocks, or hand over the best block that the coins cover
        const key = JSON.stringify(t.theirs), total = worth(t.theirs);
        if (!total) return;
        if (key !== offered) {
          offered = key;
          let coins = 0, items = [];
          if (t.theirs.items.length) coins = Math.min(p.coins, Math.round(total * 0.9));
          else {
            const s = p.inv.filter(Boolean).filter(([v]) => C.value(BLOCKS[v]) <= total).sort((a, b) => C.value(BLOCKS[b[0]]) - C.value(BLOCKS[a[0]]))[0];
            if (!s) return;
            items = [[s[0], Math.min(s[1], Math.floor(total / C.value(BLOCKS[s[0]])))]];
          }
          setTimeout(() => act("tradeOffer", { items, coins }), 900);
        } else if (!t.okMine && worth(t.mine)) setTimeout(() => act("tradeOk"), 700);
      }
      function hear(ev, d) {
        if (ev === "tradeAsk") setTimeout(() => { offered = ""; rest = Date.now() + 60000; act("tradeAnswer", { from: d.from, yes: true }); }, 1200);
        else if (ev === "trade") trade(d);
        else if (ev === "tradeEnd" || ev === "tradeDone") { rest = Date.now() + 2000; if (ev === "tradeDone") act("emote", { e: "cheer" }); }
      }
      function walk() {
        if (Date.now() < rest) return;
        const [tx, tz] = loop[leg], dx = tx - p.x, dz = tz - p.z, far = Math.hypot(dx, dz), step = Math.min(far, 0.42);
        if (far < 0.05) {
          leg = (leg + 1) % loop.length;
          rest = Date.now() + 1500 + Math.random() * 6000;
          if (Math.random() < 0.4) act("emote", { e: ["wave", "dance", "hop", "sit"][Math.floor(Math.random() * 4)] });
          return;
        }
        act("pos", { x: p.x + (dx / far) * step, y: PLAZA, z: p.z + (dz / far) * step, yaw: Math.atan2(-dx, -dz), pitch: 0, held: inv[0][0] });
      }
      bots.set(id, { p, hear, act });
      setInterval(walk, 150);
    });
  }

  const opened = Date.now();
  window.HideoutGuests = {
    join,
    clock: (day) => Date.now() - opened + day * 0.08,
    status: "4 computer neighbours",
    hello: "Your neighbours here are computer players.",
  };
})();

})(window.PortalClock);
