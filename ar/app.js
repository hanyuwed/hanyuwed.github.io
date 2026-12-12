import { cardExamples } from './card-examples.js?v=2';
import { cardExampleTranslations } from './card-example-translations.js?v=1';
import { cardExampleUsage } from './card-example-usage.js?v=1';
import { entries, units } from './data.js?v=2';
import { searchArabic } from './answers.js?v=2';
import { recordings } from './speech-data.js?v=1';

import { createGrammar } from './grammar-formats.js?v=73';
const $ = id => document.getElementById(id);
const byId = new Map(entries.map(entry => [entry.id, entry]));
const solo = document.documentElement.hasAttribute('data-standalone');
const prefix = solo ? 'hanyuwed:ar:preview:' : 'hanyuwed:ar:manhaj-a1:';
const languageKey = solo ? prefix + 'language' : HanyuCourse.languageKey;
const settingsKey = prefix + 'settings:v1';
const studyKey = prefix + 'study:v1';
const cardsKey = () => prefix + 'cards:v2:' + selectionKey();
const markKey = id => prefix + 'marks:v1:' + id;
const unitIds = units.map((_, index) => index + 1);
let memoryOnly = false;

function read(key) {
  return HanyuCourse.readText(key);
}
function save(key, value) {
  return HanyuCourse.writeText(key,value);
}
function readSettings() {
  try { return JSON.parse(read(settingsKey)) ?? {}; }
  catch { return {}; }
}

let lang = read(languageKey) === 'uz' ? 'uz' : 'ru';
const t = (ru, uz) => lang === 'uz' ? uz : ru;
const readingEnabled = false;
const tabs = {
  units: HanyuCourse.labels.units,
  ...(readingEnabled ? {alphabet:['Чтение','O‘qish']} : {}),
  cards: HanyuCourse.labels.cards,
  grammar: ['Грамматика','Grammatika'], dictionary: HanyuCourse.labels.dictionary
};
const types = { all:['Все','Hammasi'], word:['Слова','So‘zlar'], phrase:['Выражения','Iboralar'] };
const saved = readSettings();
const selected = new Set((Array.isArray(saved.units) ? saved.units : [1]).filter(id => unitIds.includes(id)));
let kind = Object.hasOwn(types, saved.kind) ? saved.kind : 'all';
let decorated = saved.decorated !== false;
let reverse = saved.reverse === true;
const marks = new Map();
for (const entry of entries) {
  const state = read(markKey(entry.id));
  if (state === 'known' || state === 'hard') marks.set(entry.id, state);
}
let view = 'units';
let deck = null;
const legacyStudy = HanyuCourse.readStored(studyKey);
let filterUnit = 0;
let filterKind = 'all';
let filterHard = false;
let search = '';
const pronunciation = HanyuPlayback.createPlayer();
let alphabet = { answer:'', index:0, feedback:'', played:false };
const readingAudio = /^(?:alphabet|reading)-/u;
const audioUrls = Object.entries(recordings)
  .filter(([id]) => readingEnabled || !readingAudio.test(id))
  .map(([,path]) => new URL(path, import.meta.url).href);
const audioCache = 'hanyuwed-media:' + new URL('../', import.meta.url).pathname;
const audioDownload = { count:0, running:false, error:false, checked:false };

const alphabetQuestions = [
  { text:['Найди букву «та», две точки сверху.','«Ta» harfini top. Tepasida ikkita nuqta bor.'], options:['ب','ت','ث'], answer:'ت' },
  { text:['Найди букву «ха» без точки.','Nuqtasiz «ha» harfini top.'], options:['ج','ح','خ'], answer:'ح' },
  { text:['Какая буква прерывает соединение в слове بَاب?','بَاب so‘zida qaysi harf ulanishni to‘xtatadi?'], options:['ب','ا'], answer:'ا' },
  { text:['Выбери долгий слог «баа».','Cho‘ziq «baa» bo‘g‘inini tanla.'], options:['بَ','بَا','بُ'], answer:'بَا' },
  { text:['Послушай и выбери услышанную букву.','Tinglab, eshitgan harfingni tanla.'], audio:'alphabet-sad', options:['س','ص'], answer:'ص' },
  { text:['Какое слово означает «город»?','Qaysi so‘z «shahar» degani?'], options:['مَدْرَسَة','مَدِينَة','جَامِعَة'], answer:'مَدِينَة' }
];

function storeSettings() {
  save(settingsKey, JSON.stringify({ units:[...selected], kind, decorated, reverse }));
}
function setMark(id, state) {
  if (state === null) {
    marks.delete(id);
    save(markKey(id),null);
  } else {
    marks.set(id, state);
    save(markKey(id), state);
  }
}

function escape(text) {
  return String(text).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
}
function arabic(text, classes = 'small') {
  return '<bdi class="ar ' + classes + '" lang="ar" dir="rtl">' + escape(text) + '</bdi>';
}
const translation = entry => entry[lang][0];
const withMarks = text => decorated ? text : text.replace(/[\u064B-\u0652]/gu, '');
const shown = entry => withMarks(entry.ar);
const count = (index, total) => t(index + ' из ' + total, index + ' / ' + total);
const activePool = () => entries.filter(entry => entry.units.some(id => selected.has(id)) &&
  (kind === 'all' || entry.kind === kind));
const hardPool = () => activePool().filter(entry => marks.get(entry.id) === 'hard');
const selectionKey = () => [[...selected].sort((a,b)=>a-b).join(','),kind].join(':');
function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    [result[i], result[other]] = [result[other], result[i]];
  }
  return result;
}
function button(label, action, options = {}) {
  const { value = '', primary = false, disabled = false, pressed, raw = false, ariaLabel } = options;
  return '<button type="button" class="' + (primary ? 'primary' : 'btn') + '" data-action="' + action +
    '" data-value="' + escape(value) + '"' + (disabled ? ' disabled' : '') +
    (ariaLabel ? ' aria-label="' + escape(ariaLabel) + '"' : '') +
    (pressed === undefined ? '' : ' aria-pressed="' + pressed + '"') + '>' + (raw ? label : escape(label)) + '</button>';
}
function select(id, label, options, current) {
  return '<label>' + escape(label) + '<select id="' + id + '">' + options.map(([key, text]) =>
    '<option value="' + escape(key) + '"' + (String(key) === String(current) ? ' selected' : '') +
    '>' + escape(text) + '</option>').join('') + '</select></label>';
}
const controlOptions = values => Object.entries(values).map(([id, pair]) => [id, t(...pair)]);
const poolTypes = () => select('kind', t('Материал','Material'), controlOptions(types), kind);
const progress = (index, total) => '<div class="meta">' + count(index, total) +
  '</div><progress class="progress" value="' + index + '" max="' + total + '" aria-label="' + t('Прогресс','Jarayon') + '"></progress>';
function empty(note, action, label) {
  return '<div class="surface empty"><p>' + escape(note) + '</p>' + button(label, action, {primary:true}) + '</div>';
}

function downloadControls() {
  if (solo || !('caches' in window) || !('serviceWorker' in navigator)) return '';
  const complete = audioDownload.count === audioUrls.length;
  const label = audioDownload.running ? t('Загружается…','Yuklanmoqda…') :
    complete ? t('Аудио загружено','Audio yuklab olindi') :
    audioDownload.error ? t('Продолжить загрузку аудио','Audioni yuklashni davom ettirish') :
    t('Скачать аудио для работы без сети','Oflayn foydalanish uchun audioni yuklash');
  const detail = !audioDownload.checked ? t('Проверяем записи…','Audiolar tekshirilmoqda…') :
    t('Загружено записей: ','Yuklangan audiolar: ') + audioDownload.count + ' / ' + audioUrls.length;
  const error = audioDownload.error ? t(' Загрузка прервалась. Нажми кнопку, чтобы продолжить.',
    ' Yuklash to‘xtadi. Davom etish uchun tugmani bosing.') : '';
  return button(label,'download-audio',{disabled:audioDownload.running || complete || !audioDownload.checked}) +
    '<p class="meta" role="status">' + detail + error + '</p>';
}

function refreshAudioDownload() {
  const panel = $('audio-download');
  if (panel) panel.innerHTML = downloadControls();
}

async function checkAudioDownload() {
  if (solo || !('caches' in window) || !('serviceWorker' in navigator)) return;
  try {
    const cache = await caches.open(audioCache);
    const cached = new Set((await cache.keys()).map(request => request.url));
    audioDownload.count = audioUrls.filter(url => cached.has(url)).length;
  } catch {
    audioDownload.error = true;
  } finally {
    audioDownload.checked = true;
    refreshAudioDownload();
  }
}

async function downloadAudio() {
  if (audioDownload.running) return;
  audioDownload.running = true;
  audioDownload.error = false;
  refreshAudioDownload();
  try {
    await navigator.serviceWorker.register('../sw.js');
    await new Promise((resolve,reject) => {
      const timer = setTimeout(() => reject(new Error('Offline support unavailable')),45000);
      navigator.serviceWorker.ready.then(registration => {
        clearTimeout(timer);
        resolve(registration);
      },error => {
        clearTimeout(timer);
        reject(error);
      });
    });
    const cache = await caches.open(audioCache);
    for (let index = 0; index < audioUrls.length; index += 4) {
      const results = await Promise.allSettled(audioUrls.slice(index,index + 4).map(async url => {
        if (await cache.match(url)) return;
        const response = await fetch(url);
        if (!response.ok || !response.headers.get('Content-Type')?.startsWith('audio/')) throw new Error('Audio unavailable');
        await cache.put(url,response);
      }));
      const cached = new Set((await cache.keys()).map(request => request.url));
      audioDownload.count = audioUrls.filter(url => cached.has(url)).length;
      refreshAudioDownload();
      if (results.some(result => result.status === 'rejected')) throw new Error('Audio download interrupted');
    }
  } catch {
    audioDownload.error = true;
  } finally {
    audioDownload.running = false;
    refreshAudioDownload();
    HanyuCourse.notifyOfflineAudio();
  }
}

function renderUnits() {
  const tiles = units.map(([ar, ru, uz], index) => {
    const id = index + 1;
    const chosen = selected.has(id);
    const cards = entries.filter(entry => entry.units.includes(id)).length;
    return '<button type="button" class="tile" data-action="unit" data-value="' + id + '" aria-pressed="' +
      chosen + '"><span class="tile-symbol">' + id + '</span><span><span class="tile-title">' + escape(t(ru, uz)) +
      '</span>' + arabic(ar) + '<small class="meta">' + t('Карточек: ', 'Kartochkalar: ') + cards +
      '</small></span><span class="tick" aria-hidden="true">' + (chosen ? '✓' : '') + '</span></button>';
  }).join('');
  const readingIntro = readingEnabled ? '<p class="section-note">' + t('Если арабское письмо пока незнакомо, начни с букв. Уроки можно выбрать в любом порядке.',
    'Arab yozuvi bilan hali tanish bo‘lmasang, harflardan boshla. Darslarni istalgan tartibda tanlash mumkin.') +
    '</p><div class="wrap below">' + button(t('Начать с букв','Harflardan boshlash'), 'open-alphabet') +
    button(t('Перейти к урокам','Darslarga o‘tish'), 'focus-units') + '</div>' : '';
  return readingIntro +
    '<div id="audio-download" class="surface lesson-box">' + downloadControls() + '</div><div class="bar">' +
    button(t('Выбрать все','Hammasini tanlash'),'all-units') +
    button(t('Снять выбор','Tanlovni bekor qilish'),'clear-units') + '</div><div class="controls">' + poolTypes() +
    '</div><div class="tile-grid">' + tiles + '</div><div class="selection"><p class="meta" role="status">' +
    t('Карточек выбрано: ','Tanlangan kartochkalar: ') + activePool().length + '</p>' +
    button(t('Начать карточки','Kartochkalarni boshlash'),'start-cards',{primary:true,disabled:!activePool().length}) + '</div>';
}

function renderAlphabet() {
  const question = alphabetQuestions[alphabet.index];
  const lines = [
    [t('Буквы и точки','Harflar va nuqtalar'),t('В арабском 28 основных букв. Читай справа налево. Сравни число и положение точек в группах.','Arab alifbosida 28 ta asosiy harf bor. O‘ngdan chapga o‘qi. Nuqtalar soni va joyini solishtir.'),'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'],
    [t('Как соединяются буквы','Harflar qanday ulanadi'),t('Буквы ا د ذ ر ز و не соединяются со следующей буквой слева. В слове «дверь» вторая ب стоит отдельно.','ا د ذ ر ز و harflari keyingi chapdagi harfga ulanmaydi. «Eshik» so‘zida ikkinchi ب alohida yoziladi.'),'بَاب · بَ / ـبَـ / ـبَ'],
    [t('Краткие и долгие гласные','Qisqa va cho‘ziq unlilar'),t('Фатха, касра и дамма дают короткие звуки а, и, у. Сукун обозначает отсутствие гласного, шадда удваивает согласную, танвин добавляет звук н.','Fatha, kasra va damma qisqa a, i, u tovushlarini bildiradi. Sukun unli yo‘qligini, shadda undosh ikkilanishini, tanvin esa n tovushini bildiradi.'),'بَ بِ بُ · بَا بِي بُو · بْ بّ بً بٍ بٌ'],
    [t('Звуки и особые написания','Tovushlar va maxsus yozuvlar'),t('Сравни звучание похожих букв. В артикле ال буква ل остаётся на письме, даже когда сливается со следующим звуком.','O‘xshash harflarning talaffuzini solishtir. ال artiklidagi ل harfi keyingi tovushga qo‘shilsa ham yozuvda qoladi.'),'س ص · ت ط · ح ه · ع ء · ك ق · ة ه · ى ي · الشَّمْس وَالْقَمَر']
  ];
  const examples = [
    ['reading-letters','ب ت ث'], ['reading-door','بَاب'],
    ['reading-vowels','بَ بِ بُ · بَا بِي بُو'], ['reading-sun-moon','الشَّمْس وَالْقَمَر']
  ];
  const letterForms = [
    [t('Отдельно','Alohida'),'ب'], [t('В начале','Boshida'),'بـ'],
    [t('В середине','O‘rtasida'),'ـبـ'], [t('В конце','Oxirida'),'ـب']
  ].map(([label,form]) => '<span>' + escape(label) + ' ' + arabic(form) + '</span>').join(' · ');
  const notes = lines.map(([title,note,samples],index) => '<div class="surface lesson-box"><h2>' + escape(title) +
    '</h2><p>' + escape(note) + '</p><div dir="rtl">' + arabic(samples) + '</div>' +
    (index === 1 ? '<p>' + letterForms + '</p>' : '') +
    button(t('Прослушать','Tinglash') + ' · ' + arabic(examples[index][1]),'play',
      {value:examples[index][0],raw:true}) + '</div>').join('');
  const choices = question.options.map(option => button(arabic(option),'letter-option',{
    raw:true,value:option,pressed:alphabet.answer === option,disabled:!!question.audio && !alphabet.played
  })).join('');
  const sound = question.audio ? button(t('Прослушать','Tinglash'),'letter-audio') : '';
  const prompt = question.text[lang === 'ru' ? 0 : 1];
  return '<div id="study-alphabet">' + notes + '</div><div class="surface practice"><h2>' +
    t('Проверь себя','O‘zingni tekshir') + '</h2>' + progress(alphabet.index + 1, alphabetQuestions.length) +
    '<p>' + escape(prompt) + '</p>' + sound + '<div class="wrap letters" dir="rtl">' + choices +
    '</div><p id="feedback" role="status">' + escape(alphabet.feedback) + '</p><div class="actions">' +
    button(t('Назад','Orqaga'),'alphabet-prev',{disabled:alphabet.index===0}) +
    button(alphabet.index === alphabetQuestions.length - 1 ? t('К урокам','Darslarga') : t('Вперёд','Oldinga'),'alphabet-next') + '</div></div>';
}

function startDeck(hard = false) {
  const pool = hard ? hardPool() : activePool();
  deck = { queue:shuffle(pool.map(entry => entry.id)), index:0, revealed:new Set(), hard };
}
function renderCards() {
  if (!deck) startDeck();
  const controls = '<div class="wrap below">' +
    button(t('С арабского','Arabchadan'),'card-to-translation',{pressed:!reverse}) +
    button(t('На арабский','Arabchaga'),'card-to-arabic',{pressed:reverse}) +
    button(t('Огласовки','Harakatlar'),'toggle-marks',{pressed:decorated}) + '</div>' +
    '<div class="wrap below">' +
    button(t('Все карточки','Barcha kartochkalar'),'all-cards',{pressed:!deck.hard}) +
    button(t('Трудные','Qiyinlar') + ' · ' + hardPool().length,'hard-cards',{pressed:deck.hard}) + '</div>';
  const entry = byId.get(deck.queue[deck.index]);
  if (!entry) {
    const note = !deck.queue.length ? (deck.hard ? t('В выбранных уроках пока нет трудных карточек.',
      'Tanlangan darslarda hozircha qiyin kartochkalar yo‘q.') : t('Выбери уроки, чтобы начать.','Boshlash uchun darslarni tanla.')) :
      t('Карточки закончились.','Kartochkalar yakunlandi.');
    return controls + '<div class="surface empty"><p>' + escape(note) + '</p><div class="wrap">' +
      button(t('Повторить трудные','Qiyinlarini takrorlash'),'hard-cards',{primary:hardPool().length > 0,disabled:!hardPool().length}) +
      button(t('Повторить все','Hammasini takrorlash'),'all-cards',{disabled:!activePool().length}) +
      button(t('Назад','Orqaga'),'prev-card',{disabled:deck.index===0}) + '</div></div>';
  }
  const revealed = deck.revealed.has(deck.index);
  const ar = arabic(shown(entry), 'main-text');
  const gloss = '<span class="meaning">' + escape(translation(entry)) + '</span>';
  const [ru,uz] = cardExampleTranslations[entry.id];
  const usage = cardExampleUsage.get(entry.id);
  const note = t(ru,uz) + (usage ? ' ' + t(...usage) : '');
  const example = '<div class="below" id="card-example"><div id="card-example-text">' +
    arabic(withMarks(cardExamples[entry.id]),'note') + '</div><p class="note" id="card-example-note">' +
    escape(note) + '</p></div>';
  return controls + progress(deck.index + 1, deck.queue.length) + '<div class="surface">' +
    '<button type="button" class="flash btn" data-action="flip" aria-expanded="' + revealed + '" aria-controls="card-detail">' +
    (reverse ? gloss : ar) + '<small class="meta">' + (revealed ? t('Скрыть ответ','Javobni yashirish') :
      t('Открыть ответ','Javobni ochish')) + '</small></button><div class="card-detail">' +
    '<div id="card-detail"' + (revealed ? '' : ' hidden') + '>' + (reverse ? ar : gloss) + (revealed ? example : '') + '</div>' +
    (!reverse || revealed ? '<div class="wrap below">' + soundButton(entry) + '</div>' : '') +
    '</div></div><div class="actions">' +
    button(t('Ещё учу','Hali o‘rganyapman'),'grade-hard',{pressed:marks.get(entry.id)==='hard'}) +
    button(t('Помню','Esimda'),'grade-known',{primary:true,pressed:marks.get(entry.id)==='known'}) +
    '</div><div class="actions card-nav">' +
    button(t('Назад','Orqaga'),'prev-card',{disabled:deck.index===0}) +
    button(t('Вперёд','Oldinga'),'next-card') + '</div>';
}

function dictionaryResults() {
  const scope = entries.filter(entry => {
    if (filterUnit && !entry.units.includes(filterUnit)) return false;
    if (filterKind !== 'all' && entry.kind !== filterKind) return false;
    if (filterHard && marks.get(entry.id) !== 'hard') return false;
    return true;
  });
  const normalize = /\p{Script=Arabic}/u.test(search) ? searchArabic : HanyuCourse.normalizeSearch;
  return HanyuCourse.rankedDictionary(scope, search, entry => [entry.ar,...entry.ru,...entry.uz], normalize);
}
function updateDictionary() {
  const results = dictionaryResults();
  $('result-count').textContent = t('Найдено: ','Topildi: ') + results.length;
  $('word-list').innerHTML = results.length ? results.map(entry => {
    const hard = marks.get(entry.id) === 'hard';
    const lesson = entry.units.map(id => countUnit(id)).join(' · ');
    const sound = button('♪','play',{
      value:entry.id, ariaLabel:t(`Прослушать ${entry.ar}`,`${entry.ar} talaffuzini tinglash`)
    });
    return '<div class="dictionary-item"><details data-id="' + escape(entry.id) + '"><summary>' +
      arabic(entry.ar) + '<span>' + escape(translation(entry)) + '</span></summary><p class="meta">' +
      escape(lesson) + '</p><p>' + escape(entry[lang].join(' · ')) + '</p><div class="wrap below">' +
      button(hard ? t('Убрать из трудных','Qiyinlardan olib tashlash') : t('Ещё учу','Hali o‘rganyapman'),'dictionary-mark',
        {value:entry.id,pressed:hard}) + '</div></details>' + sound + '</div>';
  }).join('') : '<p>' + t('По этому запросу карточек нет.','Bu so‘rovga mos kartochka topilmadi.') + '</p>';
}
function countUnit(id) {
  return t('Урок ','Dars ') + id + ' · ' + t(units[id-1][1],units[id-1][2]);
}
function renderDictionary() {
  return '<label for="search">' + t('Поиск по арабскому, русскому и узбекскому','Arabcha, ruscha va o‘zbekcha qidiruv') +
    '</label><input id="search" type="search" dir="auto" autocomplete="off" value="' + escape(search) + '"><div class="controls below">' +
    select('filter-unit',t('Урок','Dars'),[[0,t('Все уроки','Barcha darslar')],...unitIds.map(id=>[id,countUnit(id)])],filterUnit) +
    select('filter-kind',t('Материал','Material'),controlOptions(types),filterKind) + '</div><div class="wrap">' +
    button(t('Только трудные','Faqat qiyinlar'),'filter-hard',{pressed:filterHard}) +
    '<span id="result-count" class="meta" role="status"></span></div><div id="word-list"></div>';
}

function soundButton(entry) {
  return button(t('Прослушать','Tinglash'),'play',{value:entry.id});
}
function stopAudio() {
  pronunciation.stop();
}
function playAudio(id, origin, onStart) {
  const clip = recordings[id];
  pronunciation.play({src:clip && new URL(clip,import.meta.url).href,origin,onStart});
}

const grammar = createGrammar({
  root:$('content'),t,escape,arabic,select,count,rerender:render,storageKey:prefix+'grammar:v1'
});
const views = {units:renderUnits,alphabet:renderAlphabet,cards:renderCards,grammar:grammar.render,dictionary:renderDictionary};
function showStatus() {
  const status = $('storage-message');
  status.textContent = memoryOnly ? t('Часть изменений сохранена только в этой вкладке.',
    'Ayrim o‘zgarishlar faqat shu varaqda saqlandi.') : '';
  status.hidden = !status.textContent;
}
function restoreFocus(previous) {
  if (!previous || previous === document.body) return;
  if (previous.id && $(previous.id)) return $(previous.id).focus({preventScroll:true});
  const { action, value } = previous.dataset ?? {};
  if (!action) return;
  const target = [...$('content').querySelectorAll('[data-action]')].find(node =>
    node.dataset.action === action && node.dataset.value === value && !node.disabled);
  target?.focus({preventScroll:true});
}
function render({ focus = false } = {}) {
  const previous = document.activeElement;
  document.documentElement.lang = lang;
  document.title = 'LingUWED · ' + t('Арабский', 'Arab tili');
  $('subtitle').textContent = t('Арабский · Manhaj A1','Arab tili · Manhaj A1');
  $('home').textContent = t('Выбрать язык','Tilni tanlash');
  $('locale').setAttribute('aria-label',t('Язык интерфейса','Interfeys tili'));
  for (const item of $('locale').querySelectorAll('button')) item.setAttribute('aria-pressed',item.dataset.language===lang);
  $('navigation').setAttribute('aria-label',t('Разделы','Bo‘limlar'));
  for (const item of $('navigation').querySelectorAll('button')) {
    item.textContent = t(...tabs[item.dataset.value]);
    if (item.dataset.value === view) item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  }
  $('heading').textContent = t(...tabs[view]);
  $('content').innerHTML = views[view]();
  if (view === 'dictionary') updateDictionary();
  showStatus();
  if (focus) $('heading').focus();
  else restoreFocus(previous);
}
function changeView(next) {
  stopAudio();
  view = next;
  if (location.hash !== '#' + next) history.pushState(null,'','#' + next);
  render({focus:true});
}
function applyLocation() {
  let key = location.hash.slice(1);
  if (key === 'practice') {
    key = 'grammar';
    history.replaceState(null,'','#grammar');
  }
  if (key === 'alphabet' && !readingEnabled) history.replaceState(null,'','#units');
  const next = Object.hasOwn(tabs,key) ? key : 'units';
  if (next === view) return;
  stopAudio();
  view = next;
  render({focus:true});
}
function changeLang(next) {
  if (!['ru','uz'].includes(next) || lang === next) return;
  stopAudio();
  lang = next;
  alphabet.feedback = '';
  render();
}
function resetPools() {
  restoreCards();
  storeSettings();
}

function saveCards() {
  if (deck) save(cardsKey(),JSON.stringify({...deck,revealed:[...deck.revealed]}));
}

function matchesLegacySelection() {
  return Array.isArray(legacyStudy?.units) && [...legacyStudy.units].sort((a,b)=>a-b).join() ===
    [...selected].sort((a,b)=>a-b).join() && legacyStudy.kind === kind;
}

function restoreCards() {
  const cards = HanyuCourse.readStored(cardsKey()) || (matchesLegacySelection() ? legacyStudy.cards : null);
  deck = null;
  if (Array.isArray(cards?.queue) && cards.queue.every(id => byId.has(id)) && Array.isArray(cards.revealed) &&
      Number.isInteger(cards.index) && cards.index >= 0 && cards.index <= cards.queue.length) {
    deck = {...cards, revealed:new Set(cards.revealed)};
  }
}

$('navigation').innerHTML = Object.keys(tabs).map(key => button('', 'view', {value:key})).join('');
if (solo) $('home').href = $('brand').href = 'https://hanyuwed.github.io/';
document.addEventListener('click', event => {
  const locale = event.target.closest('button[data-language]');
  if (locale) {
    save(languageKey,locale.dataset.language);
    return changeLang(locale.dataset.language);
  }
  const selectedButton = event.target.closest('button[data-action]');
  if (!selectedButton) return;
  const {action,value} = selectedButton.dataset;
  const actionCard = deck && byId.get(deck.queue[deck.index]);
  if (action === 'view') return changeView(value);
  if (action === 'open-alphabet') return changeView('alphabet');
  if (action === 'focus-units') return $('content').querySelector('[data-action=unit]').focus();
  if (action === 'download-audio') { void downloadAudio(); return; }
  if (action === 'play') return playAudio(value,selectedButton);
  if (action === 'letter-audio') {
    return playAudio(alphabetQuestions[alphabet.index].audio,selectedButton,() => {
      alphabet.played = true;
      render();
    });
  } else if (action === 'letter-option') {
    alphabet.answer = value;
    alphabet.feedback = value === alphabetQuestions[alphabet.index].answer ?
      t('Верно.','To‘g‘ri.') : t('Попробуй ещё.','Yana urinib ko‘r.');
  } else if (action === 'alphabet-prev' || action === 'alphabet-next') {
    stopAudio();
    const next = alphabet.index + (action === 'alphabet-prev' ? -1 : 1);
    if (next === alphabetQuestions.length) return changeView('units');
    alphabet = {index:next,answer:'',feedback:'',played:false};
  } else if (action === 'unit' || action === 'all-units' || action === 'clear-units') {
    if (action === 'unit') {
      const id = Number(value);
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
    } else {
      selected.clear();
      if (action === 'all-units') unitIds.forEach(id => selected.add(id));
    }
    resetPools();
  } else if (action === 'start-cards' || action === 'hard-cards' || action === 'all-cards') {
    startDeck(action === 'hard-cards');
    saveCards();
    return changeView('cards');
  } else if (['card-to-translation','card-to-arabic','toggle-marks'].includes(action)) {
    if (action === 'toggle-marks') decorated = !decorated;
    else {
      const next = action === 'card-to-arabic';
      if (reverse !== next) deck.revealed.clear();
      reverse = next;
    }
    storeSettings();
  } else if (action === 'flip') {
    if (deck.revealed.has(deck.index)) deck.revealed.delete(deck.index);
    else deck.revealed.add(deck.index);
  } else if (['next-card','prev-card','grade-hard','grade-known'].includes(action)) {
    stopAudio();
    if (action.startsWith('grade-') && actionCard) setMark(actionCard.id,action.slice(6));
    deck.index = Math.max(0,Math.min(deck.queue.length,deck.index+(action==='prev-card'?-1:1)));
  } else if (action === 'filter-hard') {
    filterHard = !filterHard;
  } else if (action === 'dictionary-mark') {
    setMark(value,marks.get(value)==='hard'?null:'hard');
    updateDictionary();
    const item = [...$('word-list').querySelectorAll('details')].find(details => details.dataset.id === value);
    if (item) {
      item.open = true;
      item.querySelector('[data-action=dictionary-mark]').focus();
    } else $('search').focus();
    return;
  }
  if (view === 'cards') saveCards();
  render();
  if (['prev-card','next-card','grade-hard','grade-known'].includes(action))
    $('content').querySelector('.flash')?.focus({preventScroll:true});
});
document.addEventListener('change', event => {
  const {id,value} = event.target;
  if (id === 'kind') {
    kind = value;
    resetPools();
  } else if (id === 'filter-unit') filterUnit = Number(value);
  else if (id === 'filter-kind') filterKind = value;
  else return;
  render();
});
document.addEventListener('input', event => {
  if (event.target.id === 'search') {
    search = event.target.value;
    updateDictionary();
  }
});
window.addEventListener('storage', event => {
  if (event.key === languageKey) changeLang(event.newValue);
  const markPrefix = markKey('');
  if (!event.key?.startsWith(markPrefix)) return;
  const id = event.key.slice(markPrefix.length);
  if (!byId.has(id)) return;
  if (['hard','known'].includes(event.newValue)) marks.set(id,event.newValue);
  else marks.delete(id);
  if (document.activeElement?.tagName !== 'INPUT') render();
});
window.addEventListener('pageshow', () => {
  const storedLanguage = read(languageKey);
  if (storedLanguage) changeLang(storedLanguage);
});
window.addEventListener('popstate',applyLocation);
window.addEventListener('hashchange',applyLocation);
window.addEventListener('pagehide',stopAudio);
restoreCards();
applyLocation();
render();
if (!solo && 'serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
if (!solo) HanyuCourse.initOfflineStatus({
  base:new URL('../',location.href),paths:audioUrls,
  groups:[
    ...(readingEnabled ? [{
      title:()=>t(...tabs.alphabet),
      paths:Object.entries(recordings).filter(([id])=>readingAudio.test(id)).map(([,file])=>file)
    }] : []),
    ...units.map(([,ru,uz],index)=>({
      title:()=>t(ru,uz),paths:entries.filter(entry=>entry.units.includes(index+1)).map(entry=>recordings[entry.id])
    }))
  ]
});
void checkAudioDownload();
