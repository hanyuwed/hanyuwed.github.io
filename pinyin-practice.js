import {shuffled} from './data.js?v=2';

const toneMarks = ['\u0304', '\u0301', '\u030c', '\u0300'];
const separators = /[\s'‘’ʼ`·.…-]+/gu;
const zeroInitial = new Set('a ai an ang ao e ei en eng er ê o ou ya yan yang yao ye yi yin ying yong you yu yuan yue yun wa wai wan wang wei wen weng wo wu'.split(' '));
const finals = new Set('a ai an ang ao e ei en eng ê o ong ou i ia ian iang iao ie in ing iong iu u ua uai uan uang ue ui un uo ü üan üe ün'.split(' '));
const initial = /^(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/u;
const baseTones = new Map([
  ['bú xiè','bù xiè'], ['bú yòng','bù yòng'], ['bú kèqi','bù kèqi'],
  ['yì diǎnr','yī diǎnr'], ['yígòng','yīgòng'], ['hǎojiǔ bú jiàn','hǎojiǔ bù jiàn']
]);

function spellPinyin(value) {
  return value.normalize('NFKC').toLowerCase().replace(/u:|v/g, 'ü');
}

function isSyllable(letters) {
  const stem = letters === 'er' ? letters : letters.replace(/r$/u,'');
  const onset = initial.exec(stem)?.[0];
  return zeroInitial.has(stem) || Boolean(onset && finals.has(stem.slice(onset.length)));
}

function syllables(group) {
  const letters = group.match(/\P{M}\p{M}*/gu) ?? [];
  const shortest = [];
  shortest[letters.length] = [];
  for (let start=letters.length-1; start>=0; start--) {
    // Prefer complete syllables over a shorter split such as xu + e for xue.
    for (let end=letters.length; end>start; end--) {
      if (!shortest[end]) continue;
      const marked = letters.slice(start,end).join('');
      const decomposed = marked.normalize('NFD');
      const marks = [...decomposed].filter(char=>toneMarks.includes(char));
      const plain = [...decomposed].filter(char=>!toneMarks.includes(char)).join('').normalize('NFC');
      if (marks.length>1 || !isSyllable(plain)) continue;
      if (!shortest[start] || shortest[end].length+1<shortest[start].length)
        shortest[start] = [{marked,plain,tone:toneMarks.indexOf(marks[0])+1},...shortest[end]];
    }
  }
  return shortest[0] ?? null;
}

function matchesNumbered(value, groups) {
  let cursor = 0;
  for (const group of groups) {
    const parts = syllables(group);
    if (!parts) return false;
    for (const {marked,plain,tone} of parts) {
      if (tone && value.startsWith(marked,cursor)) {
        cursor += marked.length;
        continue;
      }
      if (tone && plain.endsWith('r') && plain!=='er' &&
          value.startsWith(plain.slice(0,-1)+tone+'r',cursor)) {
        cursor += plain.length+1;
        continue;
      }
      if (!value.startsWith(plain,cursor)) return false;
      cursor += plain.length;
      const digit = value[cursor];
      if (tone) {
        if (digit !== String(tone)) return false;
        cursor++;
      } else if (digit === '0' || digit === '5') cursor++;
    }
  }
  return cursor === value.length;
}

export function matchesPinyin(answer, expected) {
  const value = spellPinyin(answer).replace(separators,'').normalize('NFC');
  if (!value) return false;
  const options = expected.split('/').map(option=>option.trim())
    .flatMap(option=>baseTones.has(option)?[option,baseTones.get(option)]:[option]);
  return options.some(option=>{
    const groups = spellPinyin(option).split(separators).filter(Boolean);
    return value===groups.join('').normalize('NFC') ||
      (/[0-5]/u.test(value) && matchesNumbered(value,groups));
  });
}

export function createPinyinPractice(root, t) {
  const storageKey = 'hanyu-pinyin-v1';
  const input = root.querySelector('#pinyinAnswer');
  const check = root.querySelector('#pinyinCheck');
  const show = root.querySelector('#pinyinShow');
  const next = root.querySelector('#pinyinNext');
  const restart = root.querySelector('#pinyinRestart');
  const feedback = root.querySelector('#pinyinFeedback');
  const unit = root.querySelector('#pinyinUnitLabel');
  const count = root.querySelector('#pinyinCount');
  const position = root.querySelector('#pinyinPosition');
  const prompt = root.querySelector('#pinyinPrompt');
  const activity = root.querySelector('#pinyinActivity');
  const empty = root.querySelector('#pinyinEmpty');
  const complete = root.querySelector('#pinyinComplete');
  const filters = [...root.querySelectorAll('[data-pinyin-kind]')];
  const amount = root.querySelector('#pinyinAmount');
  const score = root.querySelector('#pinyinScore');
  const review = root.querySelector('#pinyinReview');

  let kind = 'all';
  let selection;
  let source = [];
  let pool = [];
  let queue = [];
  let index = 0;
  let result = '';
  let checkedAnswer = '';
  let missed = new Set();
  const preferenceKey = () => 'hanyu-pinyin-options-v2:' + selection;
  const sessionKey = () => 'hanyu-pinyin-session-v2:' + [selection,kind,amount.value].join(':');

  function save() {
    HanyuCourse.writeStored(preferenceKey(), {kind,amount:amount.value});
    HanyuCourse.writeStored(sessionKey(), {selection,kind,ids:queue.map(word=>word.id),index,result,draft:input.value,missed:[...missed]});
  }

  function restore() {
    const legacy = amount.value === 'all' ? HanyuCourse.readStored(storageKey) : null;
    const stored = HanyuCourse.readStored(sessionKey()) || (legacy?.kind === kind ? legacy : null);
    if (!stored || stored.selection !== selection || !Array.isArray(stored.ids) ||
        !['all','characters','words'].includes(stored.kind) || !Number.isInteger(stored.index) ||
        stored.index < 0 || stored.index > stored.ids.length) return false;
    const wordsById = new Map(source.map(word => [word.id, word]));
    if (!stored.ids.every(id => wordsById.has(id))) return false;
    queue = stored.ids.map(id => wordsById.get(id));
    missed = new Set(Array.isArray(stored.missed) ? stored.missed : []);
    index = stored.index;
    result = ['empty','correct','incorrect','revealed'].includes(stored.result) ? stored.result : '';
    input.value = typeof stored.draft === 'string' ? stored.draft : '';
    renderQuestion();
    return true;
  }

  function isAnswered() { return result === 'correct' || result === 'revealed'; }

  function renderQuestion() {
    const word = queue[index];
    const answered = isAnswered();
    activity.hidden = !word;
    empty.hidden = queue.length > 0;
    complete.hidden = queue.length === 0 || Boolean(word);
    if (!word) {
      const errors = queue.filter(item=>missed.has(item.id));
      score.textContent = t(`С первого раза ${queue.length-errors.length} из ${queue.length}`,
        `Birinchi urinishda ${queue.length} tadan ${queue.length-errors.length}`);
      review.replaceChildren(...errors.map(item=>{
        const line = document.createElement('li');
        line.textContent = item.hanzi + ' · ' + item.pinyin;
        return line;
      }));
      return;
    }

    position.textContent = `${index + 1} / ${queue.length}`;
    prompt.textContent = word.hanzi;
    // Keep the native control editable so mobile browsers retain the keyboard.
    if (answered) checkedAnswer = input.value;
    input.setAttribute('aria-readonly', String(answered));
    input.setAttribute('aria-invalid', String(result === 'incorrect'));
    check.hidden = answered;
    show.hidden = answered;
    next.hidden = !answered;
    feedback.dataset.result = result;
    const messages = {
      empty: t('Сначала введи пиньинь.', 'Avval pinyinni yoz.'),
      correct: t(`Верно! ${word.pinyin}`, `To‘g‘ri! ${word.pinyin}`),
      incorrect: t('Попробуй ещё раз. Проверь написание и тоны.', 'Qayta urinib ko‘r. Yozilishi va ohanglarini tekshir.'),
      revealed: t(`Ответ — ${word.pinyin}`, `Javob — ${word.pinyin}`),
    };
    feedback.textContent = messages[result] ?? '';
  }

  function resetAnswer() {
    result = '';
    input.value = '';
    renderQuestion();
    save();
  }

  function updatePool() {
    const filtered = source.filter(word => {
      if (kind === 'all') return true;
      const hanziCount = word.hanzi.match(/\p{Script=Han}/gu)?.length ?? 0;
      return kind === 'characters' ? hanziCount === 1 : hanziCount > 1;
    });
    pool = [...new Map(filtered.map(word => [`${word.hanzi}\0${word.pinyin}`, word])).values()];
  }

  function renderSettings() {
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.pinyinKind === kind));
    count.textContent = t(`Заданий: ${queue.length} из ${pool.length}`, `Mashqlar: ${queue.length} / ${pool.length}`);
  }

  function start() {
    queue = shuffled(pool).slice(0, HanyuCourse.practiceCount(amount.value, pool.length));
    missed = new Set();
    index = 0;
    resetAnswer();
  }

  for (const button of filters) {
    button.addEventListener('click', () => {
      if (kind === button.dataset.pinyinKind) return;
      kind = button.dataset.pinyinKind;
      updatePool();
      if (!restore()) start();
      else save();
      renderSettings();
    });
  }
  amount.addEventListener('change',()=>{
    if (!restore()) start();
    else save();
    renderSettings();
  });

  input.addEventListener('beforeinput', event => {
    if (isAnswered()) event.preventDefault();
  });
  input.addEventListener('input', () => {
    if (isAnswered()) {
      input.value = checkedAnswer;
      return;
    }
    result = '';
    renderQuestion();
    save();
  });
  for (const button of [check,show,next]) {
    button.addEventListener('mousedown', event => {
      if (event.button === 0 && document.activeElement === input) event.preventDefault();
    });
  }

  function checkAnswer() {
    const word = queue[index];
    if (check.hidden || !word) return;

    const answer = input.value.trim();
    if (!answer) result = 'empty';
    else result = matchesPinyin(answer, word.pinyin) ? 'correct' : 'incorrect';
    if (result === 'incorrect') missed.add(word.id);

    renderQuestion();
    save();
    if (result === 'correct' && document.activeElement !== input) next.focus();
    else input.focus();
  }
  function nextQuestion() {
    if (!isAnswered()) return;
    index += 1;
    // Focus while the tapped button is still visible and the gesture is active.
    if (queue[index]) input.focus();
    resetAnswer();
    if (!queue[index]) restart.focus();
  }

  check.addEventListener('click', checkAnswer);
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    if (event.repeat) return;
    if (isAnswered()) nextQuestion();
    else checkAnswer();
  });
  show.addEventListener('click', () => {
    missed.add(queue[index].id);
    result = 'revealed';
    renderQuestion();
    save();
    if (document.activeElement !== input) next.focus();
  });
  next.addEventListener('click', nextQuestion);
  restart.addEventListener('click', () => {
    start();
    input.focus();
  });

  return function render(words, unitTitle) {
    unit.textContent = unitTitle;
    const newSelection = words.map(word => word.id).join(',');
    if (selection !== newSelection) {
      selection = newSelection;
      source = words.filter(word => word.pinyin.trim());
      const legacy = HanyuCourse.readStored(storageKey);
      const options = HanyuCourse.readStored(preferenceKey()) ||
        (legacy?.selection === selection ? {kind:legacy.kind,amount:'all'} : {});
      kind = ['characters','words'].includes(options.kind) ? options.kind : 'all';
      HanyuCourse.setPracticeAmount(amount,HanyuCourse.normalizePracticeAmount(options.amount));
      updatePool();
      if (!restore()) start();
    } else {
      renderQuestion();
    }
    renderSettings();
  };
}
