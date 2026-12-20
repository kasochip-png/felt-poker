// Usernames: block explicit, hateful or sexual names (checked at sign-up, on restore, and swept at boot).
// Names are folded (leetspeak, spaces, dots, dashes, repeats) before matching, so "F.U_C-K" and "fuuuck" are caught.
const WORDS = ['fuck', 'fuk', 'fck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'penis', 'vagina', 'boob', 'tits', 'titty', 'porn', 'sex', 'nude', 'naked',
  'horny', 'cum', 'jizz', 'semen', 'anal', 'anus', 'butthole', 'blowjob', 'handjob', 'rimjob', 'dildo', 'vibrator', 'orgasm', 'erect', 'milf', 'hentai', 'rape',
  'molest', 'pedo', 'incest', 'slut', 'whore', 'hoe', 'nigg', 'niga', 'nigr', 'fag', 'retard', 'tranny', 'kike', 'spic', 'chink', 'wetback', 'coon', 'nazi',
  'hitler', 'kkk', 'heil', 'asshole', 'wank', 'twat', 'bollock', 'testicle', 'deez', 'ligma', 'sugma', 'kys', 'killyourself', 'thot', 'pornhub', 'onlyfans', 'xxx'];
// milder: refused for new names, but existing accounts are not deleted for these
const MILD = ['bastard', 'arse', 'prick', 'douche', 'balls', 'nut', 'suicide', 'cocaine', 'meth', 'weed', 'stfu', 'gtfo', 'wtf', '69', '420'];
// a few clean words that contain a blocked piece
const OK = ['scunthorpe', 'cocktail', 'peacock', 'hancock', 'dickens', 'shitake', 'assess', 'class', 'pass', 'grass', 'bass', 'glass', 'mass', 'sussex', 'essex',
  'hoedown', 'shoe', 'hoey', 'phoenix', 'cumbia', 'cucumber', 'document', 'circum', 'cumul', 'scum', 'analy', 'canal', 'banal', 'spice', 'spick', 'raccoon', 'cocoon',
  'tycoon', 'nutmeg', 'donut', 'peanut', 'walnut', 'coconut', 'butter', 'peanut', 'hello', 'arsenal', 'parse', 'sparse', 'therapist', 'grape', 'drape', 'rapes', 'scrape',
  'sexton'];
const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i', '|': 'l' };
function fold(name, leet) {
  let s = String(name || '').toLowerCase().replace(/[ _.\-]/g, '');
  if (leet) s = s.replace(/[0134578@$!|]/g, c => LEET[c]);
  return s.replace(/(.)\1+/g, '$1$1');
}
function hit(s, list) {
  let t = s; for (const w of OK) t = t.split(w).join('#');
  return list.some(w => t.includes(w) || (w.length > 3 && t.replace(/(.)\1/g, '$1').includes(w)));
}
function test(name, list) { const raw = fold(name, false), lt = fold(name, true); return hit(raw, list) || (lt !== raw && hit(lt.replace(/\d/g, ''), list)); }
// badName: not allowed for a new account. explicitName: bad enough that an existing account is removed.
const badName = name => test(name, WORDS.concat(MILD)), explicitName = name => test(name, WORDS);
// names that would pass for the owner or staff (checked when a player changes their name): Kason, admin, mod, owner...
const RESERVED = ['kason', 'admin', 'moderator', 'owner', 'staff', 'official', 'system'];
function reservedName(name) {
  const words = String(name || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (words.some(w => /^m[o0]ds?$/.test(w))) return true;
  const raw = fold(name, false), lt = fold(name, true);
  return RESERVED.some(w => raw.includes(w) || lt.includes(w) || lt.replace(/(.)\1/g, '$1').includes(w));
}
module.exports = { badName, explicitName, reservedName };
