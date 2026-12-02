function canonicalSpelling(value) {
  return value.normalize('NFC')
    .toLowerCase()
    .replace(/[’‘ʻʼ`´]/g, "'")
    .replace(/[\u2010\u2011]/g, '-');
}

function normalizeSpelling(value) {
  return canonicalSpelling(value).trim()
    .replace(/\s+/g, ' ')
    .replace(/\s+([!?.])/g, '$1');
}

function searchSpelling(value) {
  return normalizeSpelling(value).normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('œ','oe')
    .replaceAll('æ','ae');
}

function answerSpelling(value, item) {
  return equivalentLetters(withoutOptionalEnd(normalizeSpelling(value), item), item);
}

function withoutOptionalEnd(value, item) {
  return value.replace(item.fr ? /[.!]$/ : /[.!?]$/, '');
}

function equivalentLetters(value, item) {
  return item.fr ? value.replaceAll('œ','oe').replaceAll('æ','ae') : value.replaceAll('ё','е');
}

function spellingSource(value, item) {
  const trimmed = value.trim();
  const leading = value.length - value.trimStart().length;
  const source = [];
  for (const match of trimmed.matchAll(/\s+|[^\s\p{M}]\p{M}*|\p{M}+/gu)) {
    const start = match.index;
    const end = start + match[0].length;
    const char = canonicalSpelling(match[0]);
    // Keep source offsets so an equivalent apostrophe or a decomposed accent
    // can be compared without changing what the learner typed.
    if (/^\s/u.test(char) && /^[!?.]/u.test(trimmed.slice(end, end + 1))) continue;
    const normalized = /^\s/u.test(char) ? ' ' : end === trimmed.length ? withoutOptionalEnd(char, item) : char;
    for (const letter of equivalentLetters(normalized, item)) {
      source.push({letter, start:leading + start, end:leading + end});
    }
  }
  return source;
}

function spellingDistances(source, target) {
  const width = target.length + 1;
  const distances = new Uint32Array((source.length + 1) * width);
  for (let j = 0; j < width; j++) distances[source.length * width + j] = target.length - j;
  for (let i = source.length - 1; i >= 0; i--) {
    distances[i * width + target.length] = source.length - i;
    for (let j = target.length - 1; j >= 0; j--) {
      const index = i * width + j;
      distances[index] = source[i].letter === target[j] ? distances[index + width + 1] :
        1 + Math.min(distances[index + width + 1], distances[index + width], distances[index + 1]);
    }
  }
  return distances;
}

function answerErrorRanges(value, item) {
  const source = spellingSource(value, item);
  if (!source.length) return [];
  let best;
  for (const option of item.accepted) {
    const target = Array.from(answerSpelling(option, item));
    if (best && Math.abs(source.length - target.length) >= best.distances[0]) continue;
    const distances = spellingDistances(source, target);
    if (!distances[0]) return [];
    if (!best || distances[0] < best.distances[0]) best = {target, distances};
  }
  if (!best) return [];
  const {target, distances} = best;
  const width = target.length + 1;
  const ranges = [];
  let i = 0, j = 0;
  while (i < source.length || j < target.length) {
    const unit = source[i];
    const hasTarget = j < target.length;
    if (unit && hasTarget && unit.letter === target[j]) {
      i++;
      j++;
      continue;
    }
    const index = i * width + j;
    const remaining = distances[index] - 1;
    let start, end;
    if (unit && hasTarget && distances[index + width + 1] === remaining) {
      ({start, end} = unit);
      i++;
      j++;
    } else if (unit && distances[index + width] === remaining) {
      ({start, end} = unit);
      i++;
    } else {
      start = end = unit?.start ?? source[source.length - 1].end;
      j++;
    }
    const previous = ranges[ranges.length - 1];
    const missing = start === end;
    if (previous && previous.end >= start && (previous.start === previous.end) === missing) {
      previous.end = Math.max(end, previous.end);
    } else ranges.push({start, end});
  }
  return ranges;
}

function evaluateAnswer(value, item) {
  const answer = answerSpelling(value, item);
  const accepted = item.accepted.map(option => answerSpelling(option, item));
  if (!answer) return 'empty';
  if (accepted.includes(answer)) return 'correct';
  if (item.question && !answer.endsWith('?') && accepted.includes(answer + '?')) {
    return 'question-mark';
  }
  if (item.fr && accepted.some(option => searchSpelling(option) === searchSpelling(answer))) {
    return 'accent';
  }
  if (item.fr && item.article && accepted.some(option => option.replace(/^(?:le |la |les |l'|un |une |des )/, '') === answer.replace(/^(?:le |la |les |l'|un |une |des )/, ''))) {
    return 'article';
  }
  if (item.fr && item.elision) {
    const expanded = option => option.replace(/\b(j|n|qu|m|t|s|d)'/g,'$1e ');
    if (accepted.some(option=>expanded(option)===answer || option.replace(/'/g,' ')===answer ||
      option.replace(/'/g,'')===answer)) return 'elision';
  }
  if (item.grammarMode==='full' && !item.negative) {
    if (answer.startsWith(item.aux + ' ')) return 'participle';
    if (answer.endsWith(' ' + item.participle)) return 'auxiliary';
  }
  if (item.negative && !/(^|\s)(ne |n')/.test(answer)) return 'negation';
  return 'incorrect';
}
