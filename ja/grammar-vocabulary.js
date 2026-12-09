import { lessonVocabulary } from './data.js';

const grammarForms = [
  'は です か も の じゃありません ではありません',
  'そうです お 名前 何ですか',
  '',
  'に ね ます ません ました ませんでした 大変',
  'へ で よ',
  'を ましょう なん なに',
  '',
  'な くない くありません',
  '',
  'や など'
];

const particlesAndEndings = grammarForms.map(forms => forms.split(' ').filter(Boolean));
const number = /^[〇零一二三四五六七八九十百千万\d]+$/u;
const normalize = text => String(text).normalize('NFKC')
  .replace(/[\s、。！？!?「」『』…＿_~〜・.—]/gu, '');
const inflect = entry => {
  const output = [];
  for (const form of [...entry.forms,entry.reading]) {
    output.push(form);
    if (entry.forms[0] === '歩いて') output.push('歩き', 'あるき');
    if (form.endsWith('ます')) output.push(form.slice(0,-2));
    if (entry.unit === 8 && form.endsWith('い') && form.length > 1) output.push(form.slice(0,-1));
  }
  return output;
};

const vocabularyUnits = new Map();
for (const entry of lessonVocabulary) {
  for (const spelling of [...entry.forms,entry.reading].map(normalize)) {
    if (!vocabularyUnits.has(spelling)) vocabularyUnits.set(spelling,entry.unit);
  }
}

const learnedForms = grammarForms.map((_, index) => new Set([
  ...lessonVocabulary.filter(entry => entry.unit <= index+1).flatMap(inflect).map(normalize),
  ...particlesAndEndings.slice(0,index+1).flat(),
  'A', 'B', 'kitob'
].filter(Boolean)));

export function usesLearnedJapanese(unit, value) {
  const word = normalize(value);
  if (!word) return true;
  const allowed = learnedForms[unit-1];
  if (!allowed) return false;
  if (allowed.has(word)) return true;
  if ((vocabularyUnits.get(word) ?? 0) > unit) return false;
  const offsets = new Set([0]);
  const chars = [...word];
  for (let start=0; start<chars.length; start++) {
    if (!offsets.has(start)) continue;
    for (let end=start+1; end<=chars.length; end++) {
      const part=chars.slice(start,end).join('');
      if (allowed.has(part) || (unit>=3 && number.test(part))) offsets.add(end);
    }
  }
  return offsets.has(chars.length);
}
