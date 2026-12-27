// Finds apps by name, best match first, and forgives one small typing mistake.
const clean = text => text.toLowerCase().normalize('NFD').replace(/\p{Mn}|['’]/gu, '').trim();
const wordsOf = text => text.split(/[\s.]+/).filter(Boolean);

// How well a text fits; lower is better.
const EXACT = 0, START = 1, WORD_START = 2, ALL_WORDS = 3, INSIDE = 4, MISTYPED = 5, OTHER_WORD = 6, NO_MATCH = Infinity;

// True when the words differ by at most one added, missing, changed or swapped letter.
function almostEqual(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const restA = a.slice(start), restB = b.slice(start);
  return restA.slice(1) === restB.slice(1)
    || restA.slice(1) === restB
    || restA === restB.slice(1)
    || (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2));
}

function mistyped(text, wanted) {
  if (wanted.length < 4) return false;  // too short to guess at
  // Compare with the start of the name and of each word, so mistakes are forgiven while still typing.
  return [text, ...wordsOf(text)].some(word =>
    [-1, 0, 1].some(extra => almostEqual(word.slice(0, wanted.length + extra), wanted)));
}

export function closeness(name, query) {
  const wanted = clean(query), text = clean(name);
  if (text === wanted) return EXACT;
  if (text.startsWith(wanted)) return START;
  if (wordsOf(text).some(word => word.startsWith(wanted))) return WORD_START;
  if (wordsOf(wanted).every(part => wordsOf(text).some(word => word.startsWith(part)))) return ALL_WORDS;
  if (text.includes(wanted)) return INSIDE;
  return mistyped(text, wanted) ? MISTYPED : NO_MATCH;
}

export const matches = (name, query) => closeness(name, query) < NO_MATCH;

// The best `limit` items. `textsOf(item)` gives { names, words }: words are other things people may type for it.
// Equally good items keep their order.
export function best(items, query, textsOf, limit) {
  const wanted = clean(query);
  const score = item => {
    const { names, words = '' } = textsOf(item);
    const byName = Math.min(...names.map(name => closeness(name, query)));
    if (byName < NO_MATCH) return byName;
    const all = wordsOf(clean(`${names[0]} ${words}`));
    return wordsOf(wanted).every(part => all.some(word => word.startsWith(part))) ? OTHER_WORD : NO_MATCH;
  };
  return items.map(item => ({ item, score: score(item) })).filter(({ score }) => score < NO_MATCH)
    .sort((a, b) => a.score - b.score).slice(0, limit).map(({ item }) => item);
}
