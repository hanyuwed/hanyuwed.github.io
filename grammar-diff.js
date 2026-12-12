// Presentation only. The course grader remains the authority on accepted answers.
const diffSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('und', { granularity: 'grapheme' }) : null;

function diffClusters(s) {
  return diffSegmenter
    ? Array.from(diffSegmenter.segment(s), part => part.segment)
    : s.match(/\P{M}\p{M}*|\p{M}+/gu) ?? [];
}

// Unwritten vowels are optional. A supplied vowel must belong to this letter.
function diffMatch(a, b, arabic) {
  if (a === b) return true;
  if (!arabic || !/[\u064b-\u0652]/u.test(b)) return false;
  const left = diffClusters(a), right = diffClusters(b);
  return left.length === right.length && left.every((part, i) =>
    part[0] === right[i][0] && [...part].every(c => right[i].includes(c)));
}

// Compare spellings before highlighting. Some exercises accept either a short
// insertion or a complete sentence, others allow more than one word order.
function diffDistance(a, b, arabic) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = row[0]++;
    for (let j = 1; j <= b.length; j++) {
      const cost = diffMatch(a[i - 1], b[j - 1], arabic) ? 0 : 1;
      const prev = row[j];
      row[j] = Math.min(prev + 1, row[j - 1] + 1, diag + cost);
      diag = prev;
    }
  }
  return row[b.length];
}

function diffTokens(s, lang, normalize) {
  const groupWords = lang === 'fr' || lang === 'ar';
  const tokens = [];
  for (const text of diffClusters(s)) {
    const last = tokens.at(-1);
    const word = groupWords && /^[\p{L}\p{N}\p{M}]/u.test(text);
    if (word && last?.word) last.text += text;
    else tokens.push({ text, word });
  }
  return tokens.map(({ text }, i) => {
    // An internal stop may matter even if the course ignores a final stop.
    let key = normalize(text);
    if (!key && !/^\s+$/u.test(text) && i < tokens.length - 1 && !/^\s*$/u.test(tokens[i + 1].text)) {
      key = normalize(text + 'x').slice(0, -1);
    }
    return { text, key, changed: Boolean(key) };
  });
}

function diffFragments(tokens) {
  const fragments = [];
  for (const {text, changed} of tokens) {
    const last = fragments.at(-1);
    if (last?.changed === changed) last.text += text;
    else fragments.push({ text, changed });
  }
  return fragments;
}

export function compareAnswers(actual, models, lang, normalize) {
  const arabic = lang === 'ar', input = normalize(actual);
  let model = models[0];
  if (models.length > 1) {
    const chars = diffClusters(input);
    let best = Infinity;
    for (const candidate of models) {
      const distance = diffDistance(chars, diffClusters(normalize(candidate)), arabic);
      if (distance < best) { model = candidate; best = distance; }
      if (distance === 0) break;
    }
  }
  if (input === normalize(model)) {
    return { actual: [{text:actual, changed:false}], expected: [{text:model, changed:false}] };
  }
  const source = diffTokens(actual, lang, normalize), target = diffTokens(model, lang, normalize);
  const a = source.filter(t => t.key), b = target.filter(t => t.key);
  // Longest common subsequence keeps moved words visible on both lines.
  const grid = Array.from({length:a.length+1}, () => new Uint16Array(b.length+1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      grid[i][j] = diffMatch(a[i].key, b[j].key, arabic)
        ? grid[i+1][j+1] + 1 : Math.max(grid[i+1][j], grid[i][j+1]);
    }
  }
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (diffMatch(a[i].key, b[j].key, arabic)) {
      a[i++].changed = b[j++].changed = false;
    } else if (grid[i+1][j] > grid[i][j+1]) i++;
    else j++;
  }
  // If only spacing differs, mark the two sides of each affected boundary.
  if (a.length === b.length && grid[0][0] === a.length && /\s/u.test(input + normalize(model))) {
    const hasSpace = (tokens, token) => /^\s+$/u.test(tokens[tokens.indexOf(token) + 1]?.text ?? '');
    for (let i = 0; i + 1 < a.length; i++) {
      if (hasSpace(source, a[i]) !== hasSpace(target, b[i])) {
        a[i].changed = a[i+1].changed = b[i].changed = b[i+1].changed = true;
      }
    }
  }
  return {actual: diffFragments(source), expected: diffFragments(target)};
}
