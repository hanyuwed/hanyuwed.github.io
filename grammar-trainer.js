// revision-6
import { previousTasks } from './previous-tasks.js';
import { shuffled } from './data.js?v=2';
import { compareAnswers } from './grammar-diff.js';
import { briefRule } from './grammar-brief.js';
export const formats = ['pick', 'build', 'write'];

export const normalizeAnswer = text => text.normalize('NFKC')
  .replace(/\s+/gu, '').replace(/[\u3002.!?！？]+$/u, '').replace(/、/gu, ',');

export const normalizeSpaced = text => text.normalize('NFKC').toLowerCase().trim()
  .replace(/[’‘]/gu, "'").replace(/\s+/gu, ' ').replace(/\s*([,;:])/gu, '$1')
  .replace(/[.!?]+$/u, '').trim();

export function planMixed(bank, ids, chosen, quota) {
  const available = (id, format) => bank[id]?.[format] ?? [];
  const valid = Number.isSafeInteger(quota) && quota > 0;
  const cells = ids.flatMap(id => chosen.map(format => ({
    id, format, count: available(id, format).length,
  })));
  const short = valid ? cells.filter(cell => cell.count < quota) : [];
  const limit = cells.reduce((min, cell) => Math.min(min, cell.count), Infinity);
  return { valid, short, limit, ready: valid && cells.length > 0 && short.length === 0 };
}

export function createQueue(bank, ids, chosen, quota = null, random = Math.random) {
  const available = (id, format) => bank[id]?.[format] ?? [];
  if (!ids.length || !chosen.length || (quota !== null && !planMixed(bank, ids, chosen, quota).ready)) return [];
  return formats.filter(format => chosen.includes(format)).flatMap(format => {
    const questions = ids.flatMap(topic => {
      const refs = available(topic, format).map((task, index) => ({ topic, format, index }));
      if (quota === null) return refs;
      if (format !== 'pick') return shuffled(refs, random).slice(0, quota);
      // Keep both instruction types represented whenever the quota allows it.
      const byType = [false, true].map(find => shuffled(refs.filter(ref =>
        Boolean(available(topic, format)[ref.index].find) === find), random));
      const groups = random() < .5 ? byType : byType.reverse();
      const selection = [];
      while (selection.length < quota) {
        for (const group of groups) if (group.length && selection.length < quota) selection.push(group.pop());
      }
      return selection;
    });
    return shuffled(questions, random).map(ref => {
      const task = available(ref.topic, ref.format)[ref.index];
      const items = task.options ?? task.parts ?? [];
      const original = items.map((item, i) => i);
      const order = shuffled(original, random);
      // A "build" task must never initially display the solution in order.
      if (ref.format === 'build' && order.length > 1 &&
          order.map(i => items[i]).join('') === items.join('')) {
        const different = order.findIndex(i => items[i] !== items[order[0]]);
        if (different > 0) [order[0], order[different]] = [order[different], order[0]];
      }
      return { ...ref, order, assembled: [], draft: '', last: '', wrong: [], correct: false };
    });
  });
}

const escape = value => String(value).replace(/[&<>"']/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const orderList = (order, values) => order.map(id => values[id]);
const status = ref => ref.correct ? (ref.wrong.length ? 'fixed' : 'first') : ref.wrong.length ? 'wrong' : 'skip';
const statuses = ['first', 'fixed', 'wrong', 'skip'];

const strings = {
  single: ['Одна тема', 'Bitta mavzu'], mixed: ['Несколько тем', 'Bir nechta mavzu'],
  pick: ['Выбери', 'Tanla'], build: ['Собери', 'Tuz'], write: ['Напиши', 'Yoz'],
  search: ['Поиск темы', 'Mavzuni qidirish'],
  placeholder: ['Название или номер юнита', 'Mavzu yoki dars raqami'],
  noTopics: ['По этому запросу тем нет.', 'Bu so‘rov bo‘yicha mavzu topilmadi.'],
  pickTopics: ['Отметь темы и выбери форматы.', 'Mavzularni belgila va mashq turlarini tanla.'],
  selectAll: ['Выбрать все', 'Barchasini tanlash'],
  clearSelection: ['Снять выбор', 'Tanlovni bekor qilish'],
  chooseFormats: ['Выбрать форматы', 'Mashq turlarini tanlash'],
  setup: ['Форматы тренировки', 'Mashq turlari'],
  quota: ['Заданий на каждую тему в каждом формате', 'Har bir mavzu va mashq turi uchun topshiriqlar soni'],
  badQuota: ['Введи целое число от 1.', '1 dan boshlab butun son kirit.'],
  noFormats: ['Выбери хотя бы один формат.', 'Kamida bitta mashq turini tanla.'],
  noAvailability: ['В одном из выбранных форматов нет заданий. Измени темы или форматы.',
    'Tanlangan turlardan birida mashq yo‘q. Mavzular yoki mashq turlarini o‘zgartir.'],
  theme: ['Тема', 'Mavzu'], total: ['Итого', 'Jami'], start: ['Начать', 'Boshlash'],
  back: ['Назад', 'Orqaga'], next: ['Вперёд', 'Oldinga'], finish: ['К итогам', 'Natijaga o‘tish'],
  pickGood: ['Выбери правильное предложение', 'To‘g‘ri gapni tanla'],
  pickBad: ['Найди неправильное предложение', 'Noto‘g‘ri gapni top'],
  buildTitle: ['Собери предложение', 'Gapni tuz'], writeTitle: ['Напиши предложение', 'Gapni yoz'],
  buildHint: ['Нажми на часть, чтобы добавить или убрать её. Стрелки меняют порядок.',
    'Qismni qo‘shish yoki olib tashlash uchun uni bos. Tartibni strelkalar bilan o‘zgartir.'],
  buildPool: ['Доступные части', 'Mavjud qismlar'], buildAnswer: ['Собранный ответ', 'Tuzilgan javob'],
  writeHint: ['Ответь иероглифами.', 'Iyerogliflarda javob yoz.'],
  answer: ['Твой ответ', 'Javobing'], check: ['Проверить', 'Tekshir'],
  seen: ['Образец открыт', 'Namuna ko‘rilgan'],
  right: ['Верно', 'To‘g‘ri'], wrongAnswer: ['Неверно', 'Noto‘g‘ri'],
  blank: ['Сначала дай ответ.', 'Avval javob ber.'],
  result: ['Итоги тренировки', 'Mashq natijalari'],
  first: ['Верно сразу', 'Birinchi urinishda to‘g‘ri'], fixed: ['Исправлено после ошибки', 'Xatodan keyin tuzatildi'],
  wrong: ['Ошибка', 'Xato'], skip: ['Пропущено', 'O‘tkazib yuborilgan'],
  noAnswer: ['Ответа нет', 'Javob berilmagan'], unchecked: ['Черновик без проверки', 'Tekshirilmagan qoralama'],
  earlier: ['Неверные попытки', 'Xato urinishlar'], correct: ['Правильный вариант', 'To‘g‘ri javob'],
  accepted: ['Ещё допустимо', 'Qabul qilinadigan boshqa javoblar'],
  expectedBad: ['Неправильное предложение, которое нужно было выбрать', 'Tanlash kerak bo‘lgan noto‘g‘ri gap'],
  correction: ['Как его исправить', 'Uni qanday tuzatish mumkin'],
  explanation: ['Объяснение', 'Izoh'], new: ['К выбору тем', 'Mavzularni tanlashga qaytish'],
  resume: ['Продолжить тренировку', 'Mashqni davom ettirish'],
  openResult: ['Открыть итоги', 'Natijalarni ochish'],
};

export function createCourseGrammar({
  root, unitInfo, grammarTopics, bank, previousBank, t, rerender, storageKey, lang = 'zh-Hans', dir = 'ltr',
  separator = '', normalize = normalizeAnswer, accept = null
}) {
  const clearGrading = ['zh-Hans', 'ko', 'ja', 'ar', 'fr'].includes(lang);
  const topicsById = new Map(grammarTopics.map(topic => [topic.id, topic]));
  const available = (id, format) => bank[id]?.[format] ?? [];
  // Индексы и части незавершённой сессии относятся к той версии, где она началась.
  const getTask = ref => (ref.revision === 5 && previousTasks[lang.split("-")[0]]?.[ref.topic]?.[ref.format]?.[ref.index]) ||
    (!ref.revision && previousBank?.[ref.topic]?.[ref.format]?.[ref.index]) || available(ref.topic, ref.format)[ref.index];
  const join = (parts, task) => parts.join(task.join ?? separator);
  const expected = (format, task) => format === 'pick' ? task.options[0]
    : format === 'build' ? join(task.parts, task) : task.answers[0];
  const zh = value => '<bdi lang="' + lang + '" dir="' + dir + '" class="cg-term">' + escape(value) + '</bdi>';
  const key = storageKey + ':formats-v1';
  const legacy = HanyuCourse.readStored(storageKey, {});
  const saved = HanyuCourse.readStored(key, legacy);
  const restoreIds = ids => Array.isArray(ids) ? ids.filter(id => topicsById.has(id)) : [];
  const restoredRun = saved !== legacy && saved.run?.queue?.length &&
    saved.run.queue.every(ref => getTask(ref) && Array.isArray(ref.order) && Array.isArray(ref.wrong));
  let run = restoredRun ? saved.run : null;
  let screen = saved !== legacy && (saved.screen === 'setup' || run && ['task', 'review'].includes(saved.screen))
    ? saved.screen : 'topics';
  let mode = saved.mode === 'mixed' ? 'mixed' : 'single';
  let query = '';
  let selected = new Set(restoreIds(saved.selected ?? saved.mixed));
  let single = topicsById.has(saved.single) ? saved.single : '';
  let chosen = new Set(formats.filter(format => (saved.chosen ?? formats).includes(format)));
  let quota = String(saved.quota ?? 2);
  let empty = false;

  const tr = name => t(...strings[name]);
  const label = name => escape(tr(name));
  const name = topic => t(...topic.title);
  const unitName = id => t('Юнит ' + id, id + '-dars');
  const language = pair => escape(t(...pair));
  const persist = () => HanyuCourse.writeStored(key, {
    screen, mode, selected: [...selected], single, chosen: [...chosen], quota, run,
  });
  const ids = () => grammarTopics.filter(topic => selected.has(topic.id)).map(topic => topic.id);
  const activeFormats = () => formats.filter(format => chosen.has(format));
  const taskTitle = (ref, task) => tr(ref.format === 'pick' ? task.find ? 'pickBad' : 'pickGood' : ref.format + 'Title');
  function button(action, content, { value = '', cls = 'btn', attrs = '' } = {}) {
    return '<button type="button" class="' + cls + '" data-cg-action="' + action + '" data-value="' +
      escape(value) + '" ' + attrs + '>' + content + '</button>';
  }
  const action = (id, text, options) => button(id, label(text), options);
  const field = (text, html) => '<p class="cg-field"><strong>' + label(text) + '</strong> ' + html + '</p>';
  const heading = text => '<h2 data-screen-heading tabindex="-1">' + escape(text) + '</h2>';
  const setScreen = next => { screen = next; empty = false; update('[data-screen-heading]'); };
  function update(focus) {
    persist();
    rerender();
    if (focus) {
      const element = root.querySelector(focus);
      if (element) {
        element.focus({ preventScroll: true });
        if (focus === '[data-screen-heading]') {
          (root.querySelector('[data-trainer-top]') ?? element).scrollIntoView({ block: 'nearest' });
        } else if (focus === '#cg-feedback') element.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function renderTopicResults() {
    const q = normalizeAnswer(query).toLowerCase().replace(/[№#]/gu, '');
    const number = q.match(/^(?:(?:юнит|урок|unit|yunit|dars))?0*(\d+)(?:-?(?:урок|dars|课))?$/u);
    const unit = number ? Number(number[1]) : null;
    const matches = grammarTopics.filter(topic => {
      if (unit !== null) return topic.unit === unit;
      const info = unitInfo.find(lesson => lesson.id === topic.unit) ?? {};
      return !q || [...topic.title, topic.term, info.title, info.uz]
        .some(value => value && normalizeAnswer(value).toLowerCase().includes(q));
    });
    if (mode === 'mixed') {
      matches.sort((a, b) => Number(selected.has(b.id)) - Number(selected.has(a.id)));
    }
    const cards = matches.map(topic => {
      const checked = mode === 'mixed' && selected.has(topic.id);
      const count = formats.reduce((sum, format) => sum + available(topic.id, format).length, 0);
      return button('topic', '<span class="cg-topic-text"><small class="meta">' + escape(unitName(topic.unit)) + '</small><strong>' +
        escape(name(topic)) + '</strong><small class="meta">' +
        escape(t('Заданий: ' + count, 'Mashqlar: ' + count)) + '</small></span>',
      { value: topic.id, cls: 'tile ' + (checked ? 'cg-checked' : ''),
        attrs: mode === 'mixed' ? 'aria-pressed="' + checked + '"' : '' });
    }).join('');
    const words = unit === null ? null : matches.find(topic => topic.words?.length)?.words;
    return glossaryBox(words) + '<div class="grammar-topics tile-grid" id="cg-topics">' +
      (cards || '<p class="section-note">' + label('noTopics') + '</p>') + '</div>';
  }

  function glossaryBox(words) {
    if (!words?.length) return '';
    return '<details class="cg-vocabulary"><summary>' + escape(t('Слова юнита', 'Yunit so‘zlari')) +
      '</summary><ul>' + words.map(([word,ru,uz]) => '<li>' + zh(word) + ' — ' + escape(t(ru,uz)) +
      '</li>').join('') + '</ul></details>';
  }

  function renderTopics() {
    return '<div data-screen-heading tabindex="-1" class="choices cg-modes" role="group" aria-label="' + label('theme') + '">' +
      ['single', 'mixed'].map(value => action('mode', value, { value, attrs: 'aria-pressed="' + (mode === value) + '"' })).join('') +
      '</div>' + (run ? '<div class="bar">' + action('resume', run.done ? 'openResult' : 'resume') + '</div>' : '') +
      '<label class="cg-search">' + label('search') + '<input id="cg-search" type="search" placeholder="' +
      label('placeholder') + '" value="' + escape(query) + '"></label>' +
      (mode === 'mixed' ? '<div class="cg-topic-controls"><p class="section-note">' + label('pickTopics') + '</p>' +
        action('toggle-all-topics', selected.size === grammarTopics.length ? 'clearSelection' : 'selectAll') + '</div>' : '') +
      '<div id="cg-topic-results">' + renderTopicResults() + '</div>' +
      (mode === 'mixed' ? '<div class="cg-selection">' +
        '<p aria-live="polite">' + escape(t('Тем выбрано: ' + ids().length, 'Tanlangan mavzular: ' + ids().length)) + '</p>' +
        action('setup', 'chooseFormats', { cls: 'primary', attrs: ids().length ? '' : 'disabled' }) + '</div>' : '');
  }

  function renderPlan() {
    const selectedIds = ids(), selectedFormats = activeFormats(), amount = Number(quota);
    const plan = planMixed(bank, selectedIds, selectedFormats, amount);
    const header = (text, scope = 'col') => '<th scope="' + scope + '">' + text + '</th>';
    let message = !selectedFormats.length ? label('noFormats') : !plan.valid ? label('badQuota') : '';
    if (plan.short.length) {
      message = '<ul>' + plan.short.map(cell => '<li>' + escape(name(topicsById.get(cell.id))) + ' · ' +
        label(cell.format) + ' · ' + escape(t('доступно ' + cell.count + ' из ' + amount,
          amount + ' tadan ' + cell.count + ' tasi mavjud')) + '</li>').join('') + '</ul>' +
        (plan.limit > 0 ? button('use-limit', escape(t('Взять по ' + plan.limit, plan.limit + ' tadan olish')),
          { value: plan.limit }) : label('noAvailability'));
    }
    const table = plan.valid && selectedFormats.length ? '<div class="cg-table"><table><thead><tr>' +
      header(label('theme')) + selectedFormats.map(f => header(label(f))).join('') + header(label('total')) +
      '</tr></thead><tbody>' + selectedIds.map(id => '<tr>' + header(escape(name(topicsById.get(id))), 'row') +
        selectedFormats.map(f => '<td>' + amount + '</td>').join('') + '<td>' +
        (amount * selectedFormats.length) + '</td></tr>').join('') + '</tbody><tfoot><tr>' +
      header(label('total'), 'row') + selectedFormats.map(() => '<td>' + selectedIds.length * amount + '</td>').join('') +
      '<td data-total>' + selectedIds.length * amount * selectedFormats.length + '</td></tr></tfoot></table></div>' : '';
    return table + '<div class="grammar-error" aria-live="polite">' + message + '</div>' +
      '<div class="cg-nav cg-nav-end">' + action('launch', 'start',
        { cls: 'primary', attrs: plan.ready ? '' : 'disabled' }) + '</div>';
  }

  function backToTopics() {
    return '<div class="cg-top" data-trainer-top>' +
      button('topics', '<span aria-hidden="true">←</span> ' + label('new'), { cls: 'btn cg-topics-link' }) + '</div>';
  }

  function renderSetup() {
    return '<div class="surface cg-panel">' + backToTopics() + heading(tr('setup')) + '<div class="cg-formats" role="group" aria-label="' +
      label('setup') + '">' + formats.map(format => action('format', format,
        { value: format, attrs: 'aria-pressed="' + chosen.has(format) + '"' })).join('') + '</div>' +
      '<label class="cg-quota">' + label('quota') + '<input id="cg-quota" type="number" min="1" step="1" inputmode="numeric" value="' +
      escape(quota) + '"></label><div id="cg-plan">' + renderPlan() + '</div></div>';
  }

  function target(ref, task) {
    const glossary = topicsById.get(ref.topic)?.words;
    let html = task.scene ? '<p class="cg-scene">' + language(task.scene) + '</p>' : '';
    if (task.meaning) html += '<p class="cg-meaning">' + language(task.meaning) + '</p>';
    if (task.construction && task.note) html += '<p class="meta">' + language(task.construction) + '</p>';
    else if (task.construction) html += '<p>' + escape(t('Используй', 'Qo‘llanadigan shakl')) + ' <strong>' +
      (Array.isArray(task.construction) ? language(task.construction) : escape(task.construction)) + '</strong></p>';
    html += glossaryBox(glossary);
    return html;
  }

  function acceptedAnswers(ref, task) {
    return ref.format === 'write' ? task.answers :
      [expected(ref.format, task), ...(task.alternatives ?? [])];
  }

  function answerFields(ref, task, mainAnswer = expected(ref.format, task)) {
    const find = ref.format === 'pick' && task.find;
    const main = field(find ? 'expectedBad' : 'correct', zh(mainAnswer));
    if (find) return main + field('correction', zh(task.correction));
    if (ref.format === 'pick') return main;
    const shown = new Set([normalize(mainAnswer)]);
    const alternatives = acceptedAnswers(ref, task).filter(answer => {
      const key = normalize(answer);
      if (shown.has(key)) return false;
      shown.add(key);
      return true;
    });
    return main + (alternatives.length ? field('accepted', alternatives.map(zh).join(' · ')) : '');
  }

  function explanationFields(ref, task, showPastAttempts = false) {
    const notes = new Set();
    if (ref.format === 'pick') {
      const answers = [...(showPastAttempts ? ref.wrong : []), ref.last];
      for (const answer of answers) {
        if (!answer) continue;
        const note = task.optionExplanations?.[task.options.indexOf(answer)];
        if (note) notes.add(language(note));
        else if (task.find && answer !== task.options[0]) notes.add(escape(t(
          'В выбранном предложении конструкция употреблена правильно.',
          'Tanlangan gapda grammatik qurilma to‘g‘ri ishlatilgan.'
        )));
      }
    }
    const rule = language(task.explanation);
    notes.delete(rule);
    return '<div class="cg-explanation"><strong>' + label('explanation') + '</strong><p>' + rule + '</p>' +
      [...notes].map(note => '<p>' + note + '</p>').join('') + '</div>';
  }

  function verdictIcon(ok) {
    const path = ok ? 'M4 10l4 4 8-9' : 'M5 5l10 10M15 5L5 15';
    return '<svg class="cg-verdict" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20">' +
      '<path d="' + path + '" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
  }

  function attemptTitle(ref, task) {
    const draft = ref.format === 'write' ? ref.draft.trim() : buildText(ref, task);
    return draft === ref.last ? tr('answer') : t('Прошлая попытка', 'Avvalgi urinish');
  }

  function highlighted(chunks) {
    return '<bdi class="cg-term" lang="' + lang + '" dir="' + dir + '">' +
      chunks.map(({ text, changed }) => changed ? '<mark>' + escape(text) + '</mark>' : escape(text)).join('') + '</bdi>';
  }

  function answerLine(type, title, content, attempt = false) {
    return '<div class="cg-line cg-line-' + type + '"><span' + (attempt ? ' data-attempt' : '') +
      '>' + escape(title) + '</span>' + content + '</div>';
  }

  function solution(ref, task, review) {
    const pick = ref.format === 'pick';
    const find = pick && task.find;
    const missed = ref.last && !ref.correct;
    const letter = pick ? ' · ' + 'ABCD'[ref.order.indexOf(0)] : '';
    const models = pick ? [] : [...acceptedAnswers(ref, task), ...(task.accepted ?? [])];
    let main = expected(ref.format, task);
    let html = '';
    if (review && !ref.last) html += field('answer', label('noAnswer'));
    if (review && pick && missed) html += answerLine('miss', tr('answer'), zh(ref.last));

    if (find) {
      const diff = compareAnswers(main, [task.correction], lang, normalize);
      if (missed && !review) {
        html += '<p class="cg-hint">' + escape(t('В твоём варианте ошибки нет.', 'Sen tanlagan gapda xato yo‘q.')) + '</p>';
      }
      const targetTitle = review ? tr('expectedBad') : t('Предложение с ошибкой', 'Xatoli gap');
      html += answerLine('target', targetTitle + letter + (review && ref.correct ? ' · ' + tr('answer') : ''), highlighted(diff.actual));
      html += answerLine('key', review ? tr('correction') : t('Как правильно', 'To‘g‘ri shakli'), highlighted(diff.expected));
      main = task.correction;
    } else if (pick) {
      if (!ref.correct || review) html += answerLine('key', tr(ref.correct ? 'answer' : 'correct') + letter, zh(main));
    } else if (missed) {
      const diff = compareAnswers(ref.last, models, lang, normalize);
      main = diff.expected.map(chunk => chunk.text).join('');
      html += answerLine('miss', review ? tr('answer') : attemptTitle(ref, task), highlighted(diff.actual), !review);
      html += answerLine('key', tr('correct'), highlighted(diff.expected));
    } else {
      if (ref.correct) main = ref.last;
      if (review) html += answerLine('key', ref.correct ? tr('answer') : tr('correct'), zh(main));
    }
    return html + ruleDetails(ref, task, main, review);
  }

  function ruleDetails(ref, task, main, review) {
    const brief = briefRule(task, t('ru', 'uz'), lang, ref.topic);
    const full = t(...task.explanation);
    const quoted = full.match(/^«([^»]+)»\s+/u);
    // Strip only a repeated answer, never a quoted part of a rule.
    const body = quoted && normalize(quoted[1]) === normalize(main) ? full.slice(quoted[0].length) : full;
    const rest = body.replace(brief, '').trim().replace(/ {2,}/gu, ' ');
    let extra = rest ? '<p>' + escape(rest) + '</p>' : '';
    if (ref.format === 'pick') {
      for (const answer of review ? ref.wrong : ref.correct ? [] : [ref.last]) {
        const id = task.options.indexOf(answer);
        const pair = task.optionExplanations?.[id];
        if (!pair) continue;
        const note = t(...pair);
        if (!note || note.includes(full) || note === brief) continue;
        const letter = 'ABCD'[ref.order.indexOf(id)];
        const title = t('Разбор варианта ' + letter, letter + ' variantining izohi');
        extra += '<p><span class="cg-note-title">' + escape(title) + '</span>' + escape(note) + '</p>';
      }
    }
    if (ref.format !== 'pick') {
      const shown = new Set([normalize(main)]);
      const others = acceptedAnswers(ref, task).filter(answer => {
        const key = normalize(answer);
        if (shown.has(key)) return false;
        shown.add(key);
        return true;
      });
      if (others.length) extra += field('accepted', others.map(zh).join(' · '));
    }
    return '<div class="cg-explanation"><p>' + escape(brief) + '</p>' +
      (extra ? '<details class="cg-more"><summary>' + escape(t('Подробнее', 'Batafsil')) + '</summary>' + extra + '</details>' : '') +
      '</div>';
  }

  function renderInput(ref, task) {
    const lock = ref.correct ? ' disabled' : '';
    if (ref.format === 'pick') return '<div class="grammar-options">' + ref.order.map((id, pos) => {
      const pressed = ref.last === task.options[id];
      const reveal = clearGrading && ref.last && id === 0;
      const attrs = 'aria-pressed="' + pressed + '"' + lock +
        (pressed || reveal ? ' data-graded="' + (reveal || ref.correct ? 'right' : 'wrong') + '"' : '');
      let badge = '';
      if (clearGrading && (pressed || reveal)) {
        const title = reveal ? (task.find ? t('С ошибкой', 'Xatoli gap') : tr('right')) : tr('answer');
        badge = '<span class="cg-badge">' + verdictIcon(reveal) + '<span>' + escape(title) + '</span></span>';
      }
      return button('option', '<span aria-hidden="true">' + 'ABCD'[pos] + '</span>' + zh(task.options[id]) + badge,
        { value: id, cls: 'btn cg-option', attrs });
    }).join('') + '</div>';

    if (ref.format === 'write') return '<label for="cg-answer" class="grammar-input-label">' + label('answer') + '</label>' +
      '<input id="cg-answer" class="grammar-answer" lang="' + lang + '" dir="' + dir + '" autocomplete="off" autocapitalize="off" spellcheck="false" ' +
      (ref.correct ? 'readonly ' : '') + 'value="' + escape(ref.draft) + '" maxlength="180">';

    const assembled = ref.assembled.map((id, index) => {
      const part = task.parts[id];
      const move = (dir, glyph, edge, text) => button(dir, glyph, { value: id, cls: 'btn cg-move',
        attrs: 'aria-label="' + escape(text + ' ' + part) + '"' + (edge || ref.correct ? ' disabled' : '') });
      return '<span class="cg-piece">' +
        button('remove', zh(part), { value: id, cls: 'btn cg-token',
          attrs: 'aria-label="' + escape(t('Убрать', 'Olib tashla') + ' ' + part) + '"' + lock }) +
        '<span class="cg-moves">' +
        move('left', dir === 'rtl' ? '→' : '←', index === 0, t('Сдвинуть к началу', 'Boshiga yaqinlashtir')) +
        move('right', dir === 'rtl' ? '←' : '→', index === ref.assembled.length - 1, t('Сдвинуть к концу', 'Oxiriga yaqinlashtir')) +
        '</span></span>';
    }).join('');
    const pool = ref.order.filter(id => !ref.assembled.includes(id)).map(id =>
      button('add', zh(task.parts[id]), { value: id, cls: 'btn cg-token', attrs: lock })).join('');
    return '<p class="meta">' + label('buildHint') + '</p><div class="cg-build" dir="' + dir + '" role="group" aria-label="' + label('buildAnswer') +
      '">' + assembled + '</div><div class="cg-pool" role="group" aria-label="' + label('buildPool') + '">' + pool + '</div>';
  }

  function feedback(ref, task) {
    if (!empty && !ref.last) return '';
    if (clearGrading && !empty) {
      return '<div id="cg-feedback" class="grammar-feedback cg-response' + (ref.correct ? '' : ' not-yet') +
        '" tabindex="-1" role="status"><strong>' + verdictIcon(ref.correct) + label(ref.correct ? 'right' : 'wrongAnswer') +
        '</strong>' + solution(ref, task, false) + '</div>';
    }
    return '<div id="cg-feedback" class="grammar-feedback' + (ref.correct ? '' : ' not-yet') +
      '" tabindex="-1" role="status"><strong>' + label(empty ? 'blank' : ref.correct ? 'right' : 'wrongAnswer') + '</strong>' +
      (empty ? '' : (!ref.correct ? field('answer', zh(ref.last)) : '') + explanationFields(ref, task) +
        (ref.correct ? answerFields(ref, task, ref.format === 'pick' ? undefined : ref.last) : '')) + '</div>';
  }

  function renderTask() {
    const { queue, index } = run;
    const ref = queue[index], task = getTask(ref), topic = topicsById.get(ref.topic);
    return '<div class="surface cg-panel grammar-quiz">' + backToTopics() + '<div class="cg-progress">' +
      '<span class="meta">' + escape(unitName(topic.unit) + ' · ' + name(topic)) + '</span><span>' +
      escape(t((index + 1) + ' из ' + queue.length, (index + 1) + ' / ' + queue.length)) + '</span></div>' +
      '<progress class="progress" value="' + (index + 1) + '" max="' + queue.length + '" aria-label="' +
      escape(t('Текущее задание', 'Hozirgi mashq')) + '"></progress>' +
      heading(taskTitle(ref, task)) + target(ref, task) + renderInput(ref, task) +
      (ref.format === 'pick' ? '' : '<div class="cg-actions">' + action('check', 'check',
        { cls: 'primary', attrs: ref.correct ? 'disabled' : '' }) + '</div>') + feedback(ref, task) +
      '<div class="cg-nav">' + action('prev', 'back', { attrs: index ? '' : 'disabled' }) +
      action('next', index === queue.length - 1 ? 'finish' : 'next', { cls: 'primary' }) + '</div></div>';
  }

  const buildText = (ref, task) => join(orderList(ref.assembled, task.parts), task);
  function reviewItem(ref, index) {
    const task = getTask(ref), topic = topicsById.get(ref.topic), result = status(ref);
    let prompt = target(ref, task);
    if (ref.format === 'pick') prompt += '<ol type="A" class="cg-review-parts">' +
      orderList(ref.order, task.options).map(option => '<li>' + zh(option) + '</li>').join('') + '</ol>';
    if (ref.format === 'build') prompt += '<p>' + orderList(ref.order, task.parts).map(zh).join(' · ') + '</p>';
    const draft = ref.format === 'write' ? ref.draft : ref.format === 'build' ? buildText(ref, task) : '';
    const oldAnswers = ref.wrong.filter(answer => answer !== ref.last);
    const answers = clearGrading ? solution(ref, task, true) : field('answer', ref.last ? zh(ref.last) : label('noAnswer'));
    return '<li><details class="cg-review-item" data-result="' + result + '"' +
      (result === 'wrong' || result === 'fixed' ? ' open' : '') + '><summary><span>' +
      escape(name(topic)) + ' · ' + label(ref.format) + '</span><strong>' + label(result) + '</strong>' +
      (ref.seen ? '<small>' + label('seen') + '</small>' : '') + '</summary><div class="cg-review-content"><h3>' +
      escape(taskTitle(ref, task)) + '</h3>' + prompt + answers +
      (normalizeAnswer(draft) && draft !== ref.last ? field('unchecked', zh(draft)) : '') +
      (oldAnswers.length ? '<p class="cg-field"><strong>' + label('earlier') + '</strong></p><ul>' +
        oldAnswers.map(answer => '<li>' + zh(answer) + '</li>').join('') + '</ul>' : '') +
      (clearGrading ? '' : answerFields(ref, task) + explanationFields(ref, task, true)) +
      button('jump', escape(t('К заданию ' + (index + 1), (index + 1) + '-mashqqa o‘tish')), { value: index }) +
      '</div></details></li>';
  }

  function renderReview() {
    const counts = Object.fromEntries(statuses.map(key => [key, 0]));
    for (const ref of run.queue) counts[status(ref)]++;
    return '<div class="surface cg-panel">' + backToTopics() + heading(tr('result')) + '<dl class="cg-results">' +
      statuses.map(key => '<div><dt>' + label(key) + '</dt><dd data-count="' + key + '">' + counts[key] + '</dd></div>').join('') +
      '</dl><ol class="cg-review-list">' + run.queue.map(reviewItem).join('') + '</ol><div class="cg-nav">' +
      action('review-back', 'back') + '</div></div>';
  }

  function grade(ref, option) {
    if (ref.correct) return;
    const task = getTask(ref);
    const value = ref.format === 'pick' ? task.options[option]
      : ref.format === 'build' ? buildText(ref, task) : ref.draft.trim();
    const normalized = normalizeAnswer(value);
    empty = !normalized;
    if (!empty) {
      ref.last = value;
      ref.correct = ref.format === 'pick' ? option === 0
        : (ref.format !== "build" || ref.assembled.length === task.parts.length || !ref.revision) && [...acceptedAnswers(ref, task), ...(task.accepted ?? [])].some(answer => normalize(answer) === normalize(value) || Boolean(accept?.(value, answer)));
      if (!ref.correct && !ref.wrong.includes(value)) ref.wrong.push(value);
    }
    update('#cg-feedback');
  }

  function start(topic) {
    const queue = topic ? createQueue(bank, [topic], formats) : createQueue(bank, ids(), activeFormats(), Number(quota));
    if (!queue.length) return;
    if (previousBank || storageKey.startsWith('linguwed-ready:')) queue.forEach(ref => { ref.revision = 6; });
    run = { queue, index: 0, done: false };
    setScreen('task');
  }

  function movePiece(ref, action, value) {
    if (ref.correct) return;
    const at = ref.assembled.indexOf(value);
    if (action === 'add') {
      if (at < 0) ref.assembled.push(value);
      update('[data-cg-action="remove"][data-value="' + value + '"]');
    } else if (action === 'remove') {
      if (at >= 0) ref.assembled.splice(at, 1);
      update('[data-cg-action="add"][data-value="' + value + '"]');
    } else {
      const next = at + (action === 'left' ? -1 : 1);
      if (at < 0 || next < 0 || next >= ref.assembled.length) return;
      [ref.assembled[at], ref.assembled[next]] = [ref.assembled[next], ref.assembled[at]];
      update('[data-cg-action="remove"][data-value="' + value + '"]');
    }
  }

  root.addEventListener('click', event => {
    const control = event.target.closest('button[data-cg-action]');
    if (!control || control.disabled) return;
    const { cgAction: command, value } = control.dataset;
    const ref = run?.queue[run.index];
    switch (command) {
      case 'mode':
        mode = value;
        update('[data-cg-action="mode"][data-value="' + value + '"]');
        break;
      case 'topic':
        if (mode === 'single') { single = value; start(single); }
        else {
          if (selected.has(value)) selected.delete(value);
          else selected.add(value);
          update('[data-cg-action="topic"][data-value="' + value + '"]');
        }
        break;
      case 'toggle-all-topics':
        if (mode !== 'mixed') break;
        if (selected.size === grammarTopics.length) selected.clear();
        else selected = new Set(topicsById.keys());
        update('[data-cg-action="toggle-all-topics"]');
        break;
      case 'setup':
        if (selected.size) setScreen('setup');
        break;
      case 'format':
        if (chosen.has(value)) chosen.delete(value);
        else chosen.add(value);
        update('[data-cg-action="format"][data-value="' + value + '"]');
        break;
      case 'use-limit':
        quota = value;
        update('#cg-quota');
        break;
      case 'launch':
        start();
        break;
      case 'topics':
        if (screen !== 'setup') { chosen = new Set(formats); quota = '2'; }
        setScreen('topics');
        break;
      case 'resume':
        setScreen(run.done ? 'review' : 'task');
        break;
      case 'prev':
        if (run.index > 0) { run.index--; setScreen('task'); }
        break;
      case 'next':
        if (run.index < run.queue.length - 1) { run.index++; setScreen('task'); }
        else { run.done = true; setScreen('review'); }
        break;
      case 'review-back':
      case 'jump':
        run.index = command === 'jump' ? Number(value) : run.queue.length - 1;
        run.done = false;
        setScreen('task');
        break;
      case 'option':
      case 'check':
        grade(ref, Number(value));
        break;
      case 'add':
      case 'remove':
      case 'left':
      case 'right':
        empty = false;
        movePiece(ref, command, Number(value));
        break;
    }
  });

  root.addEventListener('input', event => {
    const input = event.target;
    if (input.id === 'cg-search') {
      query = input.value;
      root.querySelector('#cg-topic-results').innerHTML = renderTopicResults();
    } else if (input.id === 'cg-quota') {
      quota = input.value;
      persist();
      root.querySelector('#cg-plan').innerHTML = renderPlan();
    } else if (input.id === 'cg-answer') {
      const ref = run.queue[run.index];
      ref.draft = input.value;
      if (clearGrading) {
        const caption = root.querySelector('#cg-feedback [data-attempt]');
        if (caption) caption.textContent = attemptTitle(ref, getTask(ref));
        if (empty && input.value.trim()) {
          empty = false;
          root.querySelector('#cg-feedback')?.remove();
        }
      }
      persist();
    }
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && event.target.id === 'cg-answer') {
      event.preventDefault();
      grade(run.queue[run.index]);
    }
  });

  return { render: () => '<div class="grammar cg' + (clearGrading ? ' cg-clear' : '') + '">' + ({
    topics: renderTopics, setup: renderSetup, task: renderTask, review: renderReview,
  })[screen]() + '</div>' };
}
