// Finds apps by name and forgives one small typing mistake.
const clean = text => text.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, '').trim();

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

export function matches(name, query) {
  const wanted = clean(query), text = clean(name);
  if (text.includes(wanted)) return true;
  if (wanted.length < 4) return false;  // too short to guess at
  // Compare with the start of the name and of each word, so mistakes are forgiven while still typing.
  return [text, ...text.split(/\s+/)].some(word =>
    [-1, 0, 1].some(extra => almostEqual(word.slice(0, wanted.length + extra), wanted)));
}
