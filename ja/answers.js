import { entries } from './data.js?v=1';

const kana = value => value.replace(/[ァ-ヶ]/gu, char => String.fromCodePoint(char.codePointAt(0) - 0x60));
const japanese = value => value.normalize('NFKC').trim().replace(/[。！？.!?]+$/u, '').replace(/\s+/gu, ' ');
const meaning = value => value.normalize('NFKC').trim().toLowerCase()
  .replace(/[‘’ʻʼ`´]/gu, "'").replaceAll('ё','е').replace(/[.!?]+$/u, '').replace(/\s+/gu,' ');
export const forSearch = value => kana(meaning(value)).replace(/[\s'(),.·–—-]/gu, '');
export const normalizeGrammar = value => japanese(value).replace(/\s+/gu, '');

const grammarReadings = new Map([['誰の','だれの'],['違います','ちがいます'],['円','えん']]);
export const grammarReading = value => grammarReadings.get(value);
const equivalents = [
  ['牛乳','ミルク'], ['子ども','子供'], ['暑い','熱い'], ['早く','速く']
];
const homographs = new Set(['人','いいえ','そちら','から','あります']);
const kanaDictation = new Set(['ja-4-27','ja-9-21']);

export function spellingTask(word, language, type) {
  const reverse = type === 'translation';
  const dictated = type === 'dictation';
  const localized = word[language];
  const bare = localized.replace(/\s*\([^)]*\)/gu, '').trim();
  const related = equivalents.find((group,index)=>group.includes(word.forms[0]) && (index < 2 || dictated));
  const alternateForms = related ? entries.filter(entry=>related.includes(entry.forms[0]) &&
    (!dictated || entry.reading===word.reading)).flatMap(entry=>[...entry.forms,entry.reading]) : [];
  const kanaOnly = dictated && kanaDictation.has(word.id);
  const forms = kanaOnly ? [word.reading] : [...new Set([...word.forms, word.reading, ...alternateForms])];
  // Standard spelling and the full kana reading are valid beginner responses.
  return {
    word, type, reverse, strict: type === 'spelling',
    prompt: reverse ? homographs.has(word.forms[0]) ? word.forms[0] + ' · ' + word.reading + ' · ' + word.unit : word.forms[0] : dictated ? '' : localized,
    accepted: reverse ? [...new Set([localized, bare, ...bare.split(/\s*[/;,]\s*/u)])] : forms,
    instruction: kanaOnly ? {ru: 'Прослушай и запиши услышанное хираганой.', uz: 'Tingla va eshitganingni hiraganada yoz.'} : undefined,
    audio: dictated ? word.spoken : ''
  };
}

export function evaluate(task, value) {
  if (!value.trim()) return 'empty';
  const normalize = task.reverse ? meaning : japanese;
  const actual = normalize(value);
  const expected = task.accepted.map(normalize);
  if (expected.includes(actual)) return 'correct';
  if (task.reverse) return task.accepted.some(form => forSearch(form) === forSearch(value)) ? 'translation-orthography' : 'wrong';
  if (expected.some(form => form.replace(/ /gu, '') === actual.replace(/ /gu, ''))) {
    return task.strict ? 'spacing' : 'correct';
  }
  return /^[a-z\s'-]+$/iu.test(actual) ? 'keyboard' : 'wrong';
}
