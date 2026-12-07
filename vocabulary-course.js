export function startVocabularyCourse({
  entries, units, mainUnits = units.length, evaluate, forSearch, spellingTask, audioIndex, createGrammar,
  targetLanguage, coursePrefix, previewPrefix, legacyKey, alternateAudio, title, intro, writingSide,
  answerInstructions, keyboardFeedback, voiceNotice, referenceLayout = false
}) {
  const $ = id => document.getElementById(id);
  const allUnitIds = units.map((_, index) => index + 1);
  const standalone = document.documentElement.hasAttribute('data-standalone');
  const prefix = standalone ? previewPrefix : coursePrefix;
  const settingsKey = prefix + 'settings:v1';
  const cardsKey = prefix + 'cards:v1';
  const practiceKey = prefix + 'practice:v1';
  const languageKey = standalone ? prefix + 'language' : HanyuCourse.languageKey;
  const markKey = id => prefix + 'marks:v1:' + id;

  function load(key) {
    return HanyuCourse.readText(key);
  }
  function json(key) {
    try { return JSON.parse(load(key)); } catch { return null; }
  }
  function save(key, value) {
    return HanyuCourse.writeText(key,value);
  }
  function migrate() {
    if (!legacyKey || load(prefix + 'migration:v1')) return;
    const legacy = json(legacyKey);
    if (!legacy || typeof legacy !== 'object') return;
    let ok = true;
    entries.forEach(({id}, index) => {
      const mark = legacy.marks?.[index];
      if (!load(markKey(id)) && ['known','hard'].includes(mark)) {
        ok = save(markKey(id), mark) && ok;
      }
    });
    if (!load(settingsKey) && Array.isArray(legacy.selected)) {
      ok = save(settingsKey, JSON.stringify(allUnitIds.filter(id => legacy.selected.includes(id)))) && ok;
    }
    if (!load(languageKey) && ['ru','uz'].includes(legacy.language)) {
      ok = save(languageKey, legacy.language) && ok;
    }
    if (ok) save(prefix + 'migration:v1', 'done');
  }
  migrate();
  const saved = json(settingsKey);
  let language = load(languageKey) === 'uz' ? 'uz' : 'ru';
  let selected = new Set(Array.isArray(saved) ? allUnitIds.filter(id => saved.includes(id)) : allUnitIds);
  const marks = new Map(entries.map(word => [word.id, load(markKey(word.id))])
    .filter(([, mark]) => ['known','hard'].includes(mark)));
  let view = 'units';
  let draftUnits = new Set(selected);
  let unitDestination = 'cards';
  let cardMode = 'all';
  let cardReverse = false;
  let showReading = false;
  let cards = null;
  let practiceMode = 'meaning';
  let practiceDirection = 'hangul';
  let practice = null;
  let practiceSettingsOpen = false;
  const practiceModes = [...$('practice-modes').querySelectorAll('[data-practice-mode]')];

  const t = (ru, uz) => language === 'uz' ? uz : ru;
  const nameFor = id => t(units[id - 1][1], units[id - 1][2]);
  const chosen = () => entries.filter(word => selected.has(word.unit));
  const selectionTitle = () => selected.size === units.length
    ? t('Все уроки', 'Barcha darslar')
    : selected.size === 1
      ? labelFor([...selected][0]) || nameFor([...selected][0])
      : t('Уроки: ', 'Darslar: ') + [...selected].sort((a, b) => a - b).join(', ');
  const text = (id, value) => { $(id).textContent = value; };
  const show = (id, yes) => { $(id).hidden = !yes; };
  const pressed = (element, yes) => element.setAttribute('aria-pressed', String(yes));
  const labelFor = id => id <= mainUnits ? t(`Урок ${id}`, `${id}-dars`) : '';
  const countFor = count => t(`Карточек: ${count}`, `Kartochkalar: ${count} ta`);
  const positionFor = (index, length) => `${index + 1} / ${length}`;
  const displayWord = word => word.forms.join(' · ');

  function node(tag, className, value) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = value;
    return element;
  }
  function randomOrder(list) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function setProgress(id, value, total) {
    $(id).max = total;
    $(id).value = value;
  }
  const pronunciation = HanyuPlayback.createPlayer();
  function stopAudio() {
    pronunciation.stop();
  }
  function courseVoice() {
    return window.speechSynthesis?.getVoices().find(item => item.lang.toLowerCase().split(/[-_]/u)[0] === targetLanguage);
  }
  function speak(value, origin, onStart) {
    const path = audioIndex[value.trim()];
    pronunciation.play({
      src:path && new URL(path,location.href).href, origin, onStart,
      fallback:() => {
        const voice = courseVoice();
        return voice && window.SpeechSynthesisUtterance ? {text:value,voice} : null;
      }
    });
  }

  window.speechSynthesis?.addEventListener('voiceschanged', () => {
    if (view === 'practice' && practiceMode === 'dictation') renderPractice();
  });

  $('practice-amount-slot').outerHTML = HanyuCourse.practiceAmount('practice-limit');
  const localized = [...document.querySelectorAll('[data-uz]')].map(element => [element, element.textContent]);
  const attributes = ['aria-label', 'placeholder', 'title'].flatMap(attribute =>
    [...document.querySelectorAll(`[data-uz-${attribute}]`)].map(element => [element, attribute, element.getAttribute(attribute)])
  );
  function localize() {
    document.documentElement.lang = language;
    document.title = t(...title);
    for (const [element, ru] of localized) element.textContent = t(ru, element.dataset.uz);
    for (const [element, attribute, ru] of attributes) element.setAttribute(attribute, t(ru, element.getAttribute(`data-uz-${attribute}`)));
    for (const button of $('languages').querySelectorAll('button')) pressed(button, language === button.dataset.language);
  }
  let offlineSelection;
  function updateSelection(ids, focusId) {
    if (referenceLayout) {
      draftUnits = new Set(ids);
      renderUnits();
      if (focusId) $(`unit-${focusId}`).focus({preventScroll:true});
      return;
    }
    selected = new Set(ids);
    localize();
    cards = practice = null;
    cardMode = 'all';
    save(settingsKey, JSON.stringify([...selected]));
    persistCards();
    loadPracticeSetup();
    navigate('units', false);
    offlineSelection?.setPaths(chosen().map(word=>audioIndex[word.spoken]).filter(Boolean));
    if (focusId) $(`unit-${focusId}`).focus({preventScroll:true});
  }
  function renderUnits() {
    const selection = referenceLayout ? draftUnits : selected;
    $('unit-grid').replaceChildren();
    $('extra-grid')?.replaceChildren();
    units.forEach(([symbol], index) => {
      const id = index + 1;
      const checked = selection.has(id);
      const list = entries.filter(word => word.unit === id);
      const known = list.filter(word => marks.get(word.id) === 'known').length;
      const button = node('button', referenceLayout ? 'unit-tile' : 'tile', '');
      if (referenceLayout) button.classList.toggle('is-current', checked);
      button.type = 'button';
      button.id = `unit-${id}`;
      pressed(button, checked);
      const mark = node('span', referenceLayout ? 'unit-check' : 'tick', checked ? '✓' : '');
      mark.setAttribute('aria-hidden', 'true');
      const emblem = node('span', referenceLayout ? 'unit-symbol' : 'tile-symbol', symbol);
      emblem.setAttribute('aria-hidden', 'true');
      const details = node('span', referenceLayout ? 'unit-body' : '', '');
      if (referenceLayout) {
        const hard = list.filter(word => marks.get(word.id) === 'hard').length;
        const track = node('span', 'unit-track', '');
        const bar = node('span', '', '');
        bar.style.width = `${known / list.length * 100}%`;
        track.append(bar);
        details.append(node('span', 'unit-number', (labelFor(id) || t('Дополнительно', 'Qo‘shimcha')).toUpperCase()),
          node('span', 'unit-title', nameFor(id)), node('span', 'unit-count', countFor(list.length)), track,
          node('span', 'unit-stats', t(`Помню: ${known} · Ещё учу: ${hard}`, `Esimda: ${known} · Hali o‘rganyapman: ${hard}`)));
        button.append(emblem, details, mark);
        button.onclick = () => updateSelection(checked ? [...selection].filter(item => item !== id) : [...selection, id], id);
        $('unit-grid').append(button);
        return;
      }
      if (labelFor(id)) details.append(node('span', 'meta', labelFor(id)));
      details.append(node('span', 'tile-title', nameFor(id)),
        node('span', 'meta', `${countFor(list.length)} · ${t('Помню', 'Esimda')} ${known}`));
      button.append(emblem, details, mark);
      button.onclick = () => updateSelection(checked ? [...selected].filter(item => item !== id) : [...selected, id], id);
      $(id <= mainUnits ? 'unit-grid' : 'extra-grid').append(button);
    });
    if (referenceLayout) {
      const words = entries.filter(word => selection.has(word.unit));
      text('selection-count', selection.size
        ? t(`Выбрано уроков: ${selection.size}`, `Tanlangan darslar: ${selection.size}`) + ' · ' + countFor(words.length)
        : t('Выбери хотя бы один урок', 'Kamida bitta darsni tanla'));
      $('select-all').disabled = selection.size === units.length;
      $('clear-units').disabled = $('start').disabled = !selection.size;
      text('start', unitDestination === 'cards' ? t('Начать карточки','Kartochkalarni boshlash')
        : t('Применить выбор','Tanlovni qo‘llash'));
      offlineSelection?.setPaths(words.map(word => audioIndex[word.spoken]).filter(Boolean));
      return;
    }
    text('selection-count', selected.size
      ? t(`Выбрано ${selected.size} из ${units.length} · ${countFor(chosen().length)}`, `${units.length} tadan ${selected.size} ta tanlandi · ${countFor(chosen().length)}`)
      : t('Выбери хотя бы один раздел', 'Kamida bitta bo‘limni tanla'));
    $('select-all').disabled = selected.size === units.length;
    $('clear-units').disabled = $('start').disabled = !selected.size;
    text('start', cards?.queue[cards.index] && cardMode === 'all'
      ? t('Продолжить карточки', 'Kartochkalarni davom ettirish')
      : t('Начать карточки', 'Kartochkalarni boshlash'));
  }

  function selectedSignature() {
    return allUnitIds.filter(id => selected.has(id)).join(',');
  }
  function clearSession(key) {
    HanyuCourse.writeText(key,null);
  }
  let toastTimer;
  function announce(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 3300);
  }

  function persistCards() {
    if (!cards) return clearSession(cardsKey);
    save(cardsKey, JSON.stringify({
      selection:selectedSignature(),
      mode:cardMode,
      reverse:cardReverse,
      reading:showReading,
      revealed:cards.revealed,
      queue:cards.queue.map(word => word.id),
      index:cards.index,
      ...(referenceLayout && {graded: [...cards.graded]})
    }));
  }
  function restoreCards() {
    const session = json(cardsKey);
    if (session?.selection !== selectedSignature() || !Array.isArray(session.queue) ||
        !['all','hard'].includes(session.mode) || !validPosition(session.index, session.queue.length)) return;
    const words = new Map(chosen().map(word => [word.id, word]));
    const queue = session.queue.map(id => words.get(id));
    if (queue.some(word => !word)) return;
    cardMode = session.mode;
    cardReverse = session.reverse === true;
    showReading = session.reading === true;
    cards = {queue,index:session.index,revealed:session.revealed === true};
    if (referenceLayout) cards.graded = new Set(Array.isArray(session.graded)
      ? session.graded.filter(id => session.queue.includes(id)) : []);
  }
  function validPosition(index, length) {
    return Number.isInteger(index) && index >= 0 && index <= length;
  }
  function newCards(random = true) {
    const list = chosen().filter(word => (cardMode === 'all' || marks.get(word.id) === 'hard') &&
      (!deckKind?.value || isExpression(word)===(deckKind.value==='expression')));
    cards = {queue:random ? randomOrder(list) : list, index:0, revealed:false};
    if (referenceLayout) cards.graded = new Set();
    persistCards();
  }
  function renderCards() {
    if (!cards) newCards();
    const hard = chosen().filter(word => marks.get(word.id) === 'hard').length;
    const known = chosen().filter(word => marks.get(word.id) === 'known').length;
    const word = cards.queue[cards.index];
    if (referenceLayout) {
      const locale = language === 'ru' ? 'РУ' : 'UZ';
      text('card-direction', cardReverse ? locale + ' → 한' : '한 → ' + locale);
      pressed($('direction'), cardReverse);
      text('selectedUnit', selectionTitle());
      text('hardCount', hard);
      show('beforeAnswer', !cards.revealed);
    } else {
      text('hard-mode', `${t('Трудные', 'Qiyinlar')} ${hard}`);
      pressed($('card-direction'), cardReverse);
      text('card-direction', cardReverse ? t('На карточке · перевод', 'Kartochkada · tarjima') : t(...writingSide));
    }
    for (const button of $('card-modes').querySelectorAll('button')) pressed(button, button.dataset.mode === cardMode);
    text('card-summary', t(`Помню ${known} из ${chosen().length} · Ещё учу ${hard}`, `${chosen().length} tadan ${known} ta esimda · ${hard} tasini hali o‘rganyapman`));
    if (referenceLayout) text('card-summary', t(
      `Отмечено «Помню»: ${known} из ${chosen().length} · Ещё учу: ${hard}`,
      `Esimda: ${chosen().length} tadan ${known} ta · Hali o‘rganyapman: ${hard}`));
    show('deck', Boolean(word));
    show('card-end', !word);
    $('shuffle').disabled = !referenceLayout && cards.queue.length < 2;
    if (!word) {
      text('card-end-title', cards.queue.length ? t('Круг завершён', 'Kartochkalar tugadi') : t('Трудных слов пока нет', 'Hozircha qiyin so‘zlar yo‘q'));
      text('card-end-summary', cards.queue.length ? '' : t('Отметь слово кнопкой «Ещё учу», чтобы повторить его здесь.', 'So‘zni bu yerda takrorlash uchun «Hali o‘rganyapman»ni bos.'));
      if (referenceLayout) {
        const finished = cards.queue.length > 0;
        text('card-end-symbol', finished ? '좋아요!' : '좋아요');
        text('card-end-title', finished ? t('Круг завершён', 'Takrorlash yakunlandi') : t('Трудных слов пока нет', 'Hozircha qiyin so‘zlar yo‘q'));
        text('card-end-summary', finished
          ? t(`В этом круге оценено ${cards.graded.size} из ${cards.queue.length} карточек. Трудных слов в выбранных уроках: ${hard}.`,
            `Bu safar ${cards.queue.length} ta kartochkadan ${cards.graded.size} tasini belgilading. Tanlangan darslarda ${hard} ta qiyin so‘z bor.`)
          : t('После открытия ответа нажми «Ещё учу». Слово появится здесь для повторения.',
            'Javobni ochgach, «Hali o‘rganyapman» tugmasini bos. So‘z shu ro‘yxatga qo‘shiladi.'));
        text('repeat-all', finished ? t('Начать новый круг', 'Yana bir bor takrorlash')
          : t('Ко всем карточкам', 'Barcha kartochkalarga qaytish'));
        $('repeat-all').className = finished ? 'secondary' : 'primary';
      }
      show('repeat-hard', hard > 0);
      return;
    }
    text('card-unit', referenceLayout && labelFor(word.unit)
      ? labelFor(word.unit) + ' · ' + nameFor(word.unit) : nameFor(word.unit));
    text('card-position', positionFor(cards.index, cards.queue.length));
    setProgress('card-progress', cards.index + 1, cards.queue.length);
    const wordVisible = !cardReverse || cards.revealed;
    show('card-word', wordVisible);
    show('card-reading', wordVisible && (cards.revealed || showReading));
    show('card-translation', cardReverse || cards.revealed);
    text('card-word', displayWord(word));
    $('card-word').lang = targetLanguage;
    text('card-reading', word.reading);
    text('card-translation', word[language]);
    if (referenceLayout) {
      $('card-translation').className = cardReverse && !cards.revealed ? 'front-ru' : 'translation';
      $('cardContent').prepend($('card-word'));
      $('card-word').after($('card-reading'));
    }
    if ($('card-example')) {
      if (word.exampleNote) {
        text('card-example-note', word.exampleNote[language]);
        text('card-example-text', word.example);
      } else {
        text('card-example', word.example || '');
      }
      show('card-example', cards.revealed && Boolean(word.example));
    }
    $('flash').setAttribute('aria-expanded', String(cards.revealed));
    text('flip-hint', cards.revealed ? t('Скрыть ответ', 'Javobni yashirish') : t('Открыть ответ', 'Javobni ochish'));
    if (referenceLayout) {
      $('flash').classList.toggle('revealed', cards.revealed);
      text('flip-hint', cards.revealed ? t('Нажми, чтобы скрыть ответ', 'Javobni yashirish uchun bos') :
        t('Нажми, чтобы проверить себя ↗', 'Javobni ko‘rish uchun bos ↗'));
    }
    show('grades', cards.revealed);
    if (targetLanguage==='ja') {
      const template = word.forms[0].includes('～');
      text('card-audio',template ? t('Послушать шаблон','Qolipni tinglash') : t('Прослушать','Tinglash'));
    }
    show('card-audio', referenceLayout || wordVisible);
    if (alternateAudio) show('other-audio', wordVisible && word.forms[0] === alternateAudio[0]);
    show('toggle-reading', !cardReverse);
    text('toggle-reading', showReading ? t('Скрыть чтение', 'O‘qilishini yashirish') : t('Показать чтение', 'O‘qilishini ko‘rsatish'));
    if (referenceLayout) text('toggle-reading', showReading ? t('Чтение: видно', 'O‘qilishi ko‘rinadi')
      : t('Чтение: скрыто', 'O‘qilishi yashirilgan'));
    $('previous-card').disabled = cards.index === 0;
  }
  function moveCard(offset, grade) {
    const word = cards.queue[cards.index];
    if (grade) {
      if (referenceLayout) cards.graded.add(word.id);
      marks.set(word.id, grade);
      save(markKey(word.id), grade);
    }
    stopAudio();
    cards.index += offset;
    cards.revealed = false;
    persistCards();
    renderCards();
    (cards.queue[cards.index] ? $('flash') : $('repeat-all')).focus({preventScroll:true});
  }
  function changeCardMode(mode, random = true) {
    cardMode = mode;
    stopAudio();
    newCards(random);
    renderCards();
  }

  const feedbackMessages = {
    correct: ['Верно!', 'To‘g‘ri!'],
    empty: ['Введи ответ.', 'Javob yoz.'],
    wrong: ['Попробуй ещё раз.', 'Yana urinib ko‘r.'],
    'meaning-spacing': ['Выражение верное. Посмотри, где нужен пробел.', 'Ibora to‘g‘ri. Bo‘sh joy qayerda kerakligini ko‘r.'],
    spacing: ['Проверь границы слов.', 'So‘zlar orasidagi bo‘sh joyni tekshir.'],
    format: ['Значение верное. Используй формат из задания.', 'Ma’nosi to‘g‘ri. Topshiriqdagi shakldan foydalan.'],
    system: ['Это число относится к другой системе счёта.', 'Bu son boshqa sanoq tizimiga tegishli.'],
    month: ['У этого месяца особое название на хангыле.', 'Bu oyning hangulda maxsus nomi bor.'],
    sound: ['Ты записал звучание. Проверь написание слова.', 'Talaffuzni yozding. So‘zning imlosini tekshir.'],
    'dictionary-form': ['Смысл верный. Нужна словарная форма на -다.', 'Ma’nosi to‘g‘ri. Lug‘atdagi -다 shaklini yoz.'],
    'translation-orthography': ['Проверь апострофы и пробелы в переводе.', 'Tarjimadagi tutuq belgisi va bo‘sh joylarni tekshir.'],
    keyboard: keyboardFeedback,
    unfinished: ['Собери буквы в слоговые блоки.', 'Harflarni bo‘g‘in bloklariga yig‘.'],
    shown: ['Ответ', 'Javob']
  };
  const instructions = {
    ...answerInstructions
  };
  let composing = false;
  let compositionJustEnded = false;

  function currentTask() {
    return practice?.queue[practice.index];
  }
  function practiceTasks(locale = language) {
    const mode = practiceMode;
    const maxMainUnit = referenceLayout ? Math.max(0, ...[...selected].filter(id => id <= mainUnits)) : 0;
    const words = referenceLayout ? entries.filter(word => word.unit <= maxMainUnit || selected.has(word.unit)) : chosen();
    const type = mode === 'meaning' ? practiceDirection === 'translation' ? 'translation' :
      $('practice-strict').checked ? 'spelling' : 'meaning' : mode;
    return words.filter(word=>targetLanguage!=='ja' || type!=='dictation' || !word.forms[0].includes('～'))
      .map(word => spellingTask(word, locale, type));
  }
  function taskKey(task) {
    return `${task.word.id}:${task.type}`;
  }
  function setupKey() {
    const mode = practiceMode;
    const option = mode === 'meaning' ? practiceDirection + ($('practice-strict').checked && practiceDirection === 'hangul' ? ':strict' : '') : '';
    return [practiceKey,selectedSignature(),mode,$('practice-limit').value,option].join(':');
  }
  function persistPractice() {
    const settings = {
      selection:selectedSignature(),
      controls:[practiceMode,$('practice-limit').value,'all'],
      direction:practiceDirection,
      strict:$('practice-strict').checked
    };
    if (!practice) return save(practiceKey,JSON.stringify(settings));
    const record = JSON.stringify({
      ...settings,
      locale:practice.locale,
      queue:practice.queue.map(taskKey),
      index:practice.index,
      outcomes:practice.report.map(item => item.outcome),
      answers:practice.report.map(item => item.answer),
      result:practice.result,
      hadMistake:practice.hadMistake,
      completed:practice.completed,
      heard:practice.heard === true,
      draft:$('answer').value
    });
    save(practiceKey,record);
    save(setupKey(),record);
  }
  function restorePractice(session = json(practiceKey)) {
    if (session?.selection !== selectedSignature() || !Array.isArray(session.controls) || session.controls.length !== 3) return;
    const [savedMode,amount] = session.controls;
    const amountControl = $('practice-limit');
    HanyuCourse.setPracticeAmount(amountControl,HanyuCourse.normalizePracticeAmount(amount,amountControl.value));
    const legacyStrict = savedMode === 'spelling';
    if (legacyStrict) practiceMode = 'meaning';
    else if (practiceModes.some(button=>button.dataset.practiceMode===savedMode)) practiceMode = savedMode;
    else return;
    $('practice-strict').checked = legacyStrict || session.strict === true;
    practiceDirection = !legacyStrict && session.direction === 'translation' ? 'translation' : 'hangul';
    if (!Array.isArray(session.queue) || !validPosition(session.index,session.queue.length) ||
        !Array.isArray(session.outcomes)) return;
    const locale = ['ru','uz'].includes(session.locale) ? session.locale : language;
    const tasks = new Map();
    for (const task of practiceTasks(locale)) {
      tasks.set(taskKey(task),task);
      if (task.legacyPrompt) tasks.set(task.legacyPrompt,task);
    }
    const queue = session.queue.map(key => tasks.get(key));
    const completed = session.completed === true && session.index < queue.length;
    if (queue.some(task => !task) || session.outcomes.length !== session.index + Number(completed) ||
        session.outcomes.some(outcome => !['first','fixed','shown','skipped'].includes(outcome))) return;
    practice = {
      queue,index:session.index,completed,locale,heard:session.heard===true,
      report:session.outcomes.map((outcome,index) => ({task:queue[index],outcome,answer:session.answers?.[index] || ''})),
      result:Object.hasOwn(feedbackMessages,session.result) ? session.result : '',
      hadMistake:session.hadMistake === true
    };
    $('answer').value = typeof session.draft === 'string' ? session.draft : '';
    persistPractice();
  }
  function loadPracticeSetup() {
    stopAudio();
    practice = null;
    $('answer').value = '';
    restorePractice(json(setupKey()));
    if (!practice) persistPractice();
  }
  function newPractice(queue, locale = language) {
    if (!queue) {
      const tasks = practiceTasks();
      if (targetLanguage === 'ja') {
        const groups = randomOrder(Object.values(Object.groupBy(tasks, task=>task.word.unit)).map(randomOrder));
        queue = [];
        for (let index=0; groups.some(group=>index<group.length); index++) {
          for (const group of groups) if (group[index]) queue.push(group[index]);
        }
      } else {
        queue = randomOrder(tasks);
      }
      queue = queue.slice(0,HanyuCourse.practiceCount($('practice-limit').value,queue.length));
    }
    practice = {queue,locale,index:0,report:[],result:'',hadMistake:false,completed:false,heard:false};
    practiceSettingsOpen = false;
    $('answer').value = '';
    persistPractice();
  }

  function renderPractice() {
    const mode = practiceMode;
    if (referenceLayout && !practice && practiceTasks().length) newPractice();
    for (const button of practiceModes) pressed(button,button.dataset.practiceMode===mode);
    show('practice-setup',referenceLayout || !practice || practiceSettingsOpen);
    show('practice-tools',!referenceLayout && Boolean(practice) && !practiceSettingsOpen);
    const task = currentTask();
    const available = practiceTasks().length;
    const count = HanyuCourse.practiceCount($('practice-limit').value,available);
    text('practice-scope',selected.size ? t(`Выбрано уроков: ${selected.size}`,`Tanlangan darslar: ${selected.size}`) :
      t('Уроки не выбраны','Darslar tanlanmagan'));
    text('practice-count', referenceLayout ? t(`Заданий: ${count} из ${available}`, `Mashqlar: ${available} tadan ${count} ta`)
      : t('Заданий: ','Mashqlar: ')+count+' / '+available);
    if (referenceLayout) text('practice-scope', selectionTitle());
    show('start-practice',!referenceLayout && !practice && count>0);
    show('continue-practice',!referenceLayout && Boolean(practice));
    const voiceAvailable = mode !== 'dictation' || !task || Object.hasOwn(audioIndex,task.audio.trim()) || Boolean(courseVoice());
    text('to-hangul', language.toUpperCase()+' → '+targetLanguage.toUpperCase());
    text('to-translation', targetLanguage.toUpperCase()+' → '+language.toUpperCase());
    $('practice-direction').value = practiceDirection;
    show('practice-directions', !referenceLayout && mode === 'meaning');
    show('practice-strict-option', !referenceLayout && mode === 'meaning' && practiceDirection === 'hangul');
    show('question', Boolean(task) && !practiceSettingsOpen);
    show('practice-end', !task && !practiceSettingsOpen && (practice?.queue.length ?? 0) > 0 && voiceAvailable);
    const notice = !voiceAvailable
      ? t(...voiceNotice)
      : !available
        ? t('В выбранных уроках нет заданий этого типа. Выбери другие уроки или вид задания.', 'Tanlangan darslarda bu turdagi mashqlar yo‘q. Boshqa dars yoki mashq turini tanla.')
        : '';
    show('practice-notice', Boolean(notice));
    text('practice-notice', notice);
    if (!practice) return;
    if (!task) {
      const n = outcome => practice.report.filter(item => item.outcome === outcome).length;
      if (referenceLayout) {
        text('practice-score', t(`С первого раза ${n('first')} из ${practice.queue.length}`,
          `Birinchi urinishda ${practice.queue.length} tadan ${n('first')} ta`));
        $('practice-review-list').replaceChildren(...practice.report.filter(item => item.outcome !== 'first')
          .map(({task}) => node('li', '', [task.prompt, ...task.accepted].filter(Boolean).join(' · '))));
        return;
      }
      text('practice-score', t(
        `С первой попытки ${n('first')} · Исправлено ${n('fixed')} · Ответ показан ${n('shown')} · Пропущено ${n('skipped')}`,
        `Birinchi urinishda ${n('first')} · Tuzatildi ${n('fixed')} · Javob ko‘rsatildi ${n('shown')} · O‘tkazildi ${n('skipped')}`));
      $('retry-practice').disabled = practice.report.every(item => item.outcome === 'first');
      const review = practice.report.filter(item=>item.outcome!=='first').map(({task,answer}) => {
        const line = node('li','','');
        line.append(node('strong','',task.prompt||t('Диктант','Diktant')),
          node('p','meta',t('Твой ответ','Javobing')+' · '+(answer||'—')),
          node('p','',t('Образец','Namuna')+' · '+task.accepted.join(' · ')));
        if (task.hint) line.append(node('p','meta',task.hint[language]));
        return line;
      });
      $('practice-review-list').replaceChildren(...review);
      show('practice-review',Boolean(review.length));
      return;
    }
    const [ru,uz] = task.reverse
      ? practice.locale === 'ru' ? ['Напиши перевод по-русски.','Tarjimani ruscha yoz.'] :
        ['Напиши перевод по-узбекски.','Tarjimani o‘zbekcha yoz.']
      : instructions[task.type];
    text('question-unit', nameFor(task.word.unit));
    text('question-count', positionFor(practice.index, practice.queue.length));
    if (referenceLayout) {
      const reading = mode !== 'dictation' && !task.reverse;
      text('reading-hint', reading ? t('Подсказка: ', 'Yordam: ') + task.word.reading : '');
      show('reading-hint', reading);
      text('question-unit', '');
      text('question-count', positionFor(practice.index, practice.queue.length));
    } else setProgress('question-progress', practice.index + 1, practice.queue.length);
    $('prompt').lang = task.reverse ? targetLanguage : language;
    text('prompt', task.prompt);
    show('prompt', Boolean(task.prompt));
    show('listen-question', Boolean(task.audio));
    $('answer').lang = task.reverse ? practice.locale : targetLanguage;
    show('practice-keyboard',!task.reverse);
    text('answer-label', task.instruction?.[language] ?? t(ru,uz));
    $('answer').readOnly = !referenceLayout && practice.completed;
    if (referenceLayout) {
      $('answer').setAttribute('aria-readonly', String(practice.completed));
      $('answer').setAttribute('aria-invalid', String(Boolean(practice.result && practice.result !== 'empty' && !practice.completed)));
    }
    const result = practice.result;
    const translated = feedbackMessages[result];
    text('feedback', translated ? t(...translated) : '');
    if (referenceLayout) $('feedback').dataset.result = result === 'shown' ? 'revealed'
      : practice.completed ? 'correct' : result && result !== 'empty' ? 'incorrect' : result;
    $('feedback').dataset.tone = result === 'shown' ? 'shown' : practice.completed ? 'good' : result ? 'bad' : '';
    const showSolution = ['shown','meaning-spacing'].includes(result);
    text('solution', showSolution ? task.accepted.slice(0, 4).join(' · ') : '');
    $('solution').lang = task.reverse ? practice.locale : targetLanguage;
    show('solution', showSolution);
    show('check', !practice.completed);
    $('check').disabled = mode === 'dictation' && !practice.heard;
    show('skip-question',!referenceLayout && mode === 'dictation' && !practice.completed);
    show('show', !practice.completed);
    show('next-question', practice.completed);
  }

  function finishAnswer(outcome) {
    practice.completed = true;
    practice.report.push({task:currentTask(),outcome,answer:$('answer').value});
    persistPractice();
    renderPractice();
    $('next-question').focus();
  }

  function checkAnswer() {
    const task = currentTask();
    if (!task || practice.completed || composing || compositionJustEnded) return;
    if (practiceMode === 'dictation' && !practice.heard) return;
    const result = evaluate(task, $('answer').value);
    practice.result = result;
    if (result === 'correct') {
      finishAnswer(practice.hadMistake ? 'fixed' : 'first');
      return;
    }
    if (result !== 'empty') practice.hadMistake = true;
    persistPractice();
    renderPractice();
    $('answer').focus();
  }

  function restartPractice() {
    stopAudio();
    if (referenceLayout) practiceDirection = 'hangul';
    newPractice();
    renderPractice();
  }

  const dictionaryUnit = $('dictionary-unit');
  const dictionaryKind = $('dictionary-kind');
  const dictionaryHard = $('dictionary-hard');
  const isExpression = word=>word.expression === true;
  const deckKind = $('deck-kind');
  if (deckKind) deckKind.value = json(prefix+'deck-kind:v1') || '';
  if (deckKind) deckKind.onchange = () => {
    save(prefix+'deck-kind:v1',JSON.stringify(deckKind.value));
    cards = null;
    persistCards();
    renderUnits();
  };
  if (dictionaryUnit) {
    for (const id of allUnitIds) {
      const option = node('option','',''+id);
      option.value = id;
      dictionaryUnit.append(option);
    }
    for (const control of [dictionaryUnit,dictionaryKind,dictionaryHard]) control.onchange = renderDictionary;
  }

  function renderDictionary() {
    const pool = !dictionaryUnit ? chosen() : entries.filter(word=>
      (!dictionaryUnit.value || word.unit===Number(dictionaryUnit.value)) &&
      (!dictionaryKind.value || isExpression(word)===(dictionaryKind.value==='expression')) &&
      (!dictionaryHard.checked || marks.get(word.id)==='hard'));

    const list = HanyuCourse.rankedDictionary(pool, $('search').value,
      word => [word.hangul ?? word.forms[0],word.reading,word.ru,word.uz,...word.forms,...(word.romanized ? [word.romanized] : [])], forSearch);
    text('search-count', referenceLayout ? t(`Найдено: ${list.length}`, `Topildi: ${list.length}`) : t(`Найдено ${list.length} из ${pool.length}`, `${pool.length} tadan ${list.length} ta topildi`));
    const fragment = document.createDocumentFragment();
    for (const word of list) {
      const row = node('div', 'word', '');
      const hangul = node('div', referenceLayout ? 'word-hanzi' : 'hangul', displayWord(word));
      hangul.lang = targetLanguage;
      const parts = node('div', 'word-parts', '');
      const mark = marks.get(word.id);
      parts.append(node('div', referenceLayout ? 'word-py' : 'reading meta', word.reading),
        node('div', referenceLayout ? 'word-ru' : '', word[language]));
      if (mark) parts.append(node('div', referenceLayout ? 'word-mark' : 'meta', mark === 'known'
        ? (referenceLayout ? '✓ ' : '') + t('Помню', 'Esimda')
        : (referenceLayout ? '↺ ' : '') + t('Ещё учу', 'Hali o‘rganyapman')));
      const audio = node('button', 'btn', '♪');
      audio.type = 'button';
      audio.setAttribute('aria-label', t(`Прослушать ${word.hangul ?? word.forms[0]}`, `${word.hangul ?? word.forms[0]} talaffuzini tinglash`));
      audio.onclick = () => speak(word.spoken,audio);
      const soundGroup = node('div', '', '');
      if (targetLanguage!=='ja' || !word.forms[0].includes('～')) soundGroup.append(audio);
      if (dictionaryUnit) {
        parts.append(node('div','meta',t(`Урок ${word.unit}`,`${word.unit}-dars`)));
        const flag=node('button','btn',t('Трудное','Qiyin'));
        flag.type='button';
        flag.setAttribute('aria-pressed',String(mark==='hard'));
        flag.onclick=()=>{
          if (marks.get(word.id)==='hard') {
            marks.delete(word.id);
            save(markKey(word.id),null);
          } else {
            marks.set(word.id,'hard');
            save(markKey(word.id),'hard');
          }
          renderDictionary();
        };
        soundGroup.append(flag);
      }
      if (word.forms[0] === alternateAudio?.[0]) {
        audio.textContent = '♪ ' + alternateAudio[0];
        const other = node('button', 'btn', '♪ ' + alternateAudio[1]);
        other.type = 'button';
        other.lang = targetLanguage;
        other.onclick = () => speak(alternateAudio[1],other);
        soundGroup.append(other);
      }
      row.append(hangul, parts, referenceLayout && soundGroup.childElementCount === 1 ? audio : soundGroup);
      fragment.append(row);
    }
    $('word-list').replaceChildren(fragment);
  }
  const navigation = [...document.querySelectorAll('[data-view]')];
  const views = {units:renderUnits, cards:renderCards, practice:renderPractice, grammar:renderGrammar, dictionary:renderDictionary};
  const grammar = createGrammar({root:$('grammar'), t, rerender:renderGrammar, storageKey:prefix+'grammar:v1'});
  function renderGrammar() {
    $('grammar').innerHTML = grammar.render();
  }
  function navigate(nextView, scroll = true, writeHistory = true) {
    if (referenceLayout && nextView === 'units' && view !== 'units') {
      draftUnits = new Set(selected);
      unitDestination = ['practice','dictionary'].includes(view) ? view : 'cards';
    }
    view = nextView;
    if (writeHistory && location.hash !== `#${view}`) history.pushState(null, '', `#${view}`);
    stopAudio();
    for (const button of navigation) {
      const isCurrent = button.dataset.view === view;
      show(button.dataset.view, isCurrent);
      button.disabled = !referenceLayout && !['units','grammar',...(dictionaryUnit?['dictionary']:[])].includes(button.dataset.view) && !selected.size;
      if (isCurrent) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    const headings = {
      units:t(...HanyuCourse.labels.units),
      cards:t('Карточки', 'Kartochkalar'),
      practice:referenceLayout ? t('Хангыль', 'Hangul') : t(...HanyuCourse.labels.practice),
      grammar:t('Грамматика', 'Grammatika'),
      dictionary:t('Словарь', 'Lug‘at')
    };
    text('heading', headings[view]);
    text('intro', view === 'units' ? t(...intro) : referenceLayout
      ? selectionTitle() + ' · ' + countFor(chosen().length)
      : t(`В выбранных разделах ${chosen().length} карточек`, `Tanlangan bo‘limlarda ${chosen().length} ta kartochka`));
    if (referenceLayout) {
      text('wordCount', view === 'units' ? entries.length : chosen().length);
      text('dictionaryScope', selectionTitle() + t(' · Сменить', ' · O‘zgartirish'));
    }
    show('intro',view !== 'practice' && view !== 'grammar');
    views[view]();
    if (scroll) window.scrollTo(0, 0);
  }

  for (const button of navigation) button.onclick = () => {
    navigate(button.dataset.view);
    $('heading').focus({preventScroll:true});
  };
  function changeLanguage(next) {
    if (next === language) return;
    language = next;
    if (practice && !practice.queue.some(task=>task.reverse)) {
      const localizeTask = task => spellingTask(task.word, language, task.type);
      practice.queue = practice.queue.map(localizeTask);
      practice.report = practice.report.map(item => ({...item, task:localizeTask(item.task)}));
      practice.locale = language;
      persistPractice();
    }
    localize();
    navigate(view, false);
  }
  for (const button of $('languages').querySelectorAll('button')) {
    button.onclick = () => {
      const next = button.dataset.language;
      save(languageKey, next);
      changeLanguage(next);
    };
  }
  window.addEventListener('pageshow', () => {
    const preference = load(languageKey);
    if (preference) changeLanguage(preference);
  });
  window.addEventListener('storage', event => {
    if (event.key === languageKey && event.newValue) changeLanguage(event.newValue);
    if (!event.key?.startsWith(prefix + 'marks:v1:')) return;
    const id = event.key.slice((prefix + 'marks:v1:').length);
    if (['known','hard'].includes(event.newValue)) marks.set(id, event.newValue);
    else marks.delete(id);
    if (view === 'units') renderUnits();
    if (view === 'cards') renderCards();
    if (view === 'dictionary') renderDictionary();
  });

  $('select-all').onclick = () => updateSelection(allUnitIds);
  $('clear-units').onclick = () => updateSelection([]);
  if (referenceLayout) {
    for (const id of ['changeUnit','practice-unit','dictionaryScope']) $(id).onclick = () => navigate('units');
  }
  $('start').onclick = () => {
    if (referenceLayout) {
      if (!draftUnits.size) return;
      if (draftUnits.size !== selected.size || [...draftUnits].some(id => !selected.has(id))) {
        selected = new Set(draftUnits);
        save(settingsKey, JSON.stringify([...selected]));
        cardMode = 'all';
        newCards();
        loadPracticeSetup();
      }
      navigate(unitDestination);
      $('heading').focus({preventScroll:true});
      return;
    }
    if (cardMode !== 'all' || !cards?.queue[cards.index]) {
      cardMode = 'all';
      newCards();
    }
    navigate('cards');
    $('heading').focus({preventScroll:true});
  };
  $(referenceLayout ? 'direction' : 'card-direction').onclick = () => {
    cardReverse = !cardReverse;
    cards.revealed = false;
    stopAudio();
    persistCards();
    renderCards();
  };
  $('toggle-reading').onclick = () => {
    showReading = !showReading;
    persistCards();
    renderCards();
  };
  $('shuffle').onclick = () => {
    changeCardMode(cardMode);
    if (referenceLayout) announce(t('Карточки перемешаны', 'Kartochkalar aralashtirildi'));
  };
  for (const button of $('card-modes').querySelectorAll('button')) button.onclick = () => changeCardMode(button.dataset.mode, !referenceLayout || button.dataset.mode === 'hard');
  $('flash').onclick = () => {
    cards.revealed = !cards.revealed;
    persistCards();
    renderCards();
  };
  $('card-audio').onclick = event => {
    if (referenceLayout && cardReverse && !cards.revealed) {
      announce(t('Сначала открой ответ, чтобы услышать слово.', 'So‘zni tinglash uchun avval javobni och.'));
      return;
    }
    speak(cards.queue[cards.index].spoken,event.currentTarget);
  };
  if (alternateAudio) $('other-audio').onclick = event => speak(alternateAudio[1],event.currentTarget);
  for (const button of document.querySelectorAll('[data-read]')) {
    button.onclick = () => speak(button.dataset.read,button);
  }
  $('previous-card').onclick = () => moveCard(-1);
  $('next-card').onclick = () => moveCard(1);
  if (referenceLayout) document.addEventListener('keydown', event => {
    if (view !== 'cards' || !cards.queue[cards.index] ||
        document.activeElement.matches('input, select, button, audio')) return;
    if (event.code === 'Space') {
      event.preventDefault();
      $('flash').click();
    }
    if (event.key === 'ArrowRight') moveCard(1);
    if (event.key === 'ArrowLeft' && cards.index > 0) moveCard(-1);
  });
  $('again').onclick = () => moveCard(1, 'hard');
  $('remember').onclick = () => moveCard(1, 'known');
  $('repeat-all').onclick = () => changeCardMode(referenceLayout && cards.queue.length ? cardMode : 'all');
  $('repeat-hard').onclick = () => changeCardMode('hard');
  for (const button of practiceModes) {
    button.onclick = () => {
      const next = button.dataset.practiceMode;
      if (next === practiceMode) return;
      practiceMode = next;
      if (referenceLayout) practiceDirection = 'hangul';
      loadPracticeSetup();
      practiceSettingsOpen = false;
      renderPractice();
    };
  }
  $('practice-direction').onchange = event => {
    practiceDirection = event.target.value;
    loadPracticeSetup();
    renderPractice();
  };
  for (const id of ['practice-limit','practice-strict']) $(id).onchange = () => {
    loadPracticeSetup();
    renderPractice();
  };
  $('practice-settings').onclick = () => {
    stopAudio();
    practiceSettingsOpen = true;
    renderPractice();
    $('practice-limit-number').focus({preventScroll:true});
  };
  $('continue-practice').onclick = () => {
    practiceSettingsOpen = false;
    renderPractice();
    $(currentTask() ? 'answer' : 'restart-practice').focus({preventScroll:true});
  };
  $('start-practice').onclick = () => {
    restartPractice();
    $('answer').focus();
  };
  $('answer-form').onsubmit = event => {
    event.preventDefault();
    checkAnswer();
  };
  $('answer').addEventListener('compositionstart', () => { composing = true; });
  $('answer').addEventListener('compositionend', () => {
    composing = false;
    compositionJustEnded = true;
    setTimeout(() => { compositionJustEnded = false; }, 0);
  });
  $('answer').addEventListener('keydown', event => {
    if (event.key === 'Enter' && (composing || compositionJustEnded || event.isComposing || event.keyCode === 229)) {
      event.preventDefault();
    }
  });
  $('answer').addEventListener('input', () => {
    if (composing || !practice) return;
    if (practice.completed) {
      if (referenceLayout) $('answer').value = practice.report.at(-1)?.answer ?? '';
      return;
    }
    practice.result = '';
    persistPractice();
    renderPractice();
  });
  $('listen-question').onclick = event => {
    const task = currentTask();
    if (!task?.audio) return;
    speak(task.audio,event.currentTarget,()=>{
      if (task!==currentTask()) return;
      practice.heard = true;
      persistPractice();
      renderPractice();
    });
  };
  $('skip-question').onclick = () => {
    if (!practice || practice.completed) return;
    stopAudio();
    finishAnswer('skipped');
  };
  $('show').onclick = () => {
    if (practice.completed) return;
    practice.result = 'shown';
    finishAnswer('shown');
  };
  $('next-question').onclick = () => {
    if (!practice.completed) return;
    stopAudio();
    practice.index++;
    practice.result = '';
    practice.hadMistake = practice.completed = practice.heard = false;
    $('answer').value = '';
    persistPractice();
    renderPractice();
    (currentTask() ? $('answer') : $('restart-practice')).focus();
  };
  $('restart-practice').onclick = restartPractice;
  if (!referenceLayout) $('retry-practice').onclick = () => {
    const queue = practice.report.filter(item => item.outcome !== 'first').map(item => item.task);
    newPractice(queue,practice.locale);
    renderPractice();
    $('answer').focus();
  };
  $('search').oninput = renderDictionary;
  localize();
  restoreCards();
  restorePractice();
  function routeFromHash() {
    const destination = route();
    navigate(Object.hasOwn(views,destination) ? destination : 'units', false, false);
    $('heading').focus({preventScroll:true});
  }
  window.addEventListener('hashchange', routeFromHash);
  function route() {
    const hash = location.hash.slice(1);
    return referenceLayout ? ({study:'cards',hangul:'practice'})[hash] ?? hash : hash;
  }
  const initialView = Object.hasOwn(views,route()) ? route() : 'units';
  if (!location.hash) history.replaceState(null, '', `#${initialView}`);
  HanyuCourse.keepHeaderOnEntry();
  navigate(initialView, false, false);
  if (!standalone && 'serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
  if (!standalone) {
    const groups=allUnitIds.map(id=>({
      title:()=>nameFor(id),
      paths:entries.filter(word=>word.unit===id).map(word=>audioIndex[word.spoken.trim()]).filter(Boolean)
    }));
    const extraReadings = [...document.querySelectorAll('[data-read]')].map(button=>button.dataset.read);
    const paths=[...new Set([...groups.flatMap(group=>group.paths),
      ...[alternateAudio?.[1],...extraReadings].map(value=>audioIndex[value])])].filter(Boolean);
    const base=new URL('../',location.href);
    if (targetLanguage==='ja' || referenceLayout) {
      offlineSelection = HanyuCourse.initOfflineAudio($('offline-audio'),chosen().map(word=>audioIndex[word.spoken]).filter(Boolean),base);
    } else {
      HanyuCourse.initOfflineAudio($('offline-audio'),paths,base);
    }
    HanyuCourse.initOfflineStatus({base,paths,groups});
  }
}
