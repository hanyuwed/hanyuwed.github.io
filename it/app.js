'use strict';

const {languageKey, readLanguage, readStored:saved, writeStored,
  practiceAmount, practiceCount, practiceAmountCount} = HanyuCourse;
const prefix = 'hanyuwed:it:';
const keys = {
  units: prefix + 'units:v1', deck: prefix + 'deck:v1', session: prefix + 'session:v1',
  mode: prefix + 'practice-mode:v1', oldAttempt: mode => prefix + 'session:v2:' + mode,
  attempt: (mode,units) => prefix + 'session:v3:' + mode + ':' + units.join(','),
  practiceMigration: prefix + 'practice-migration:v1',
  word: id => prefix + 'progress:v1:' + id
};
const $ = id => document.getElementById(id);
const content = $('content');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[c]));

const write = writeStored;

let lang = readLanguage();
const t = (ru,uz) => lang === 'uz' ? uz : ru;
const wordById = new Map(IT_WORDS.map(word => [word.id,word]));
const progress = new Map(IT_WORDS.map(word => [word.id,saved(keys.word(word.id),null)]));
const units = saved(keys.units);
const chosen = new Set(Array.isArray(units) ? units.filter(n => Number.isInteger(n) && IT_UNITS[n]) : [0]);
const selectedUnits = () => IT_UNITS.filter(unit=>chosen.has(unit.id)).map(unit=>unit.id);
const views = {
  topics: HanyuCourse.labels.units,
  cards: ['Карточки','Kartochkalar'],
  practice: ['Практика','Mashqlar'],
  dictionary: ['Словарь','Lug‘at']
};
const practiceModes = {
  translation: ['Перевод','Tarjima'],
  grammar: ['Грамматика','Grammatika'],
  dictation: ['Диктант','Diktant']
};
let view = 'topics';
let deck = restoreDeck();
let direction = 'to-it';
let wordAmount = '10';
let grammarAmount = 'all';
const originalSession = restoreSession(saved(keys.session));
const originalMode = originalSession?.mode || (originalSession?.questions[0].prompt === 'dictation' ? 'dictation' :
  originalSession && !originalSession.questions[0].wordId ? 'grammar' : 'translation');
const lastMode = saved(keys.mode,originalMode);
let mode = Object.hasOwn(practiceModes,lastMode) ? lastMode : 'translation';
migratePracticeSessions();
let session = readPracticeSession(mode);
restorePracticeSettings();
let query = '';
let dictUnit = 'all';
let dictHard = false;
let dictLimit = 35;
const pronunciation = HanyuPlayback.createPlayer();
const courseBase = new URL('./', location.href);
const audioDownload = document.createElement('div');
audioDownload.hidden = true;
audioDownload.innerHTML = '<button type="button" class="btn"></button><p class="meta" role="status"></p>';
const offlineAudio = HanyuCourse.initOfflineAudio(audioDownload,[],new URL('../',courseBase));
const grammar = HanyuGuided.grammar({
  prefix:'hanyuwed:it', language:'it', lessons:IT_LESSONS, questionsForUnit:drillQuestions,
  check:checkItalian, audio:phrase=>player(phrase),
  topics:[
    {id:'articles',unit:0,rule:1,words:['zaino','lo zaino','gli zaini','amica','l’amica','le amiche'],drills:[['zaino',1],['amica',2]]},
    {id:'introductions',unit:0,rule:2,words:['essere','avere','chiamarsi','come ti chiami?'],drills:[['essere',3],['avere',5],['chiamarsi',6]]},
    {id:'present',unit:1,rule:0,words:['lavorare','finire','prendere','dormire'],drills:[['lavorare',0],['finire',1],['prendere',2]]},
    {id:'modal-verbs',unit:2,rule:0,words:['potere','volere','dovere'],drills:[['potere',0],['volere',1],['dovere',2]]},
    {id:'combined-prepositions',unit:3,rule:0,words:['cinema','andare al cinema','pane','tavolo'],drills:[['tavolo',0],['cinema',1],['pane',2]]},
    {id:'there-is',unit:3,rule:1,words:['pacco','lettera','busta'],drills:[['plural',3],['singular',4]]}
  ]
});

function restoreSession(value) {
  if (!value || !Array.isArray(value.questions) || !value.questions.length ||
      !value.questions.every(q => Array.isArray(q.accepted) && typeof q.prompt === 'string') ||
      !Array.isArray(value.replies) || !Number.isInteger(value.index)) return null;
  value.index = Math.max(0,Math.min(value.index,value.questions.length-1));
  value.units = Array.isArray(value.units) ?
    value.units.filter(unit=>Number.isInteger(unit) && IT_UNITS[unit]) :
    [Number.isInteger(value.unit) && IT_UNITS[value.unit] ? value.unit : selectedUnits()[0] ?? 0];
  if (!['ru','uz'].includes(value.locale)) {
    const original = value.questions.find(q=>q.prompt==='from-it')?.language;
    value.locale = ['ru','uz'].includes(original) ? original : lang;
  }
  return value;
}

function migratePracticeSessions() {
  if (saved(keys.practiceMigration)) return;
  const currentScope = selectedUnits();
  let found = false;
  let stored = true;
  for (const mode of Object.keys(practiceModes)) {
    const attempt = saved(keys.oldAttempt(mode));
    const legacy = attempt ? restoreSession(attempt.session) : mode === originalMode ? originalSession : null;
    if (!legacy) continue;
    found = true;
    const scope = !Array.isArray(units) || legacy.units.every(unit=>chosen.has(unit)) ? currentScope : legacy.units;
    const key = keys.attempt(mode,scope);
    if (!saved(key)) stored = write(key,{session:legacy}) && stored;
  }
  if (found && stored) write(keys.practiceMigration,{version:1});
}

function readPracticeSession(mode) {
  return restoreSession(saved(keys.attempt(mode,selectedUnits()))?.session);
}

function restorePracticeSettings() {
  if (!session) return;
  if (mode === 'translation' && ['from-it','to-it'].includes(session.questions[0].prompt)) {
    direction = session.questions[0].prompt;
  }
}

function route() {
  stopAudio();
  const requested = location.hash === '#practice/dialogue' ? 'practice' : location.hash.slice(1);
  view = grammar.topicAt(location.hash) ? 'grammar' : Object.hasOwn(views,requested) ? requested : 'topics';
  render();
}

function go(destination) {
  if (location.hash === '#' + destination) {
    route();
    $('heading').focus();
  }
  else location.hash = destination;
}

function selectedWords() {
  return IT_WORDS.filter(word => word.sources.some(source => chosen.has(source.unit)));
}

function hardWords() {
  return selectedWords().filter(word => progress.get(word.id) === 'hard');
}

function shuffled(items) {
  const result = [...items];
  for (let i=result.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
}

function button(name, action, value = '', className = 'btn', attributes = '') {
  return '<button type="button" class="' + className + '" data-action="' + action + '" data-value="' +
    esc(value) + '" ' + attributes + '>' + esc(name) + '</button>';
}

function btn(ru,uz,action,value,className,attributes) {
  return button(t(ru,uz),action,value,className,attributes);
}

function it(text, classes = 'it-text') {
  return '<span lang="it" class="' + classes + '">' + esc(text) + '</span>';
}

function player(text, slow = false, hideText = false) {
  const label = hideText ? t('Прослушать задание','Topshiriqni tinglash') : t('Слушать · ','Tinglash · ') + text;
  return btn('▶ Слушать','▶ Tinglash','audio',text,'btn', 'aria-label="' + esc(label) + '"') +
    (slow ? btn('Медленнее','Sekinroq','audio-slow',text) : '');
}

function stopAudio() {
  pronunciation.stop();
}

function speak(text, slow, origin, onStart) {
  const src = Object.hasOwn(IT_AUDIO,text) ? new URL('audio/' + IT_AUDIO[text] + '.mp3',courseBase).href : undefined;
  pronunciation.play({src,slow,origin,onStart});
}

function render() {
  document.documentElement.lang = lang;
  document.title = 'LingUWED · ' + t('Итальянский','Italyan tili');
  $('locale').setAttribute('aria-label',t('Язык интерфейса','Interfeys tili'));
  $('navigation').setAttribute('aria-label',t('Разделы','Bo‘limlar'));
  $('home').textContent = t('Выбрать язык','Tilni tanlash');
  for (const element of $('locale').querySelectorAll('button')) {
    element.setAttribute('aria-pressed',String(element.dataset.language === lang));
  }
  $('heading').textContent = t(...(views[view] || ['Грамматика','Grammatika']));
  $('navigation').innerHTML = Object.entries(views).map(([id,names]) =>
    button(t(...(HanyuCourse.labels[id === 'topics' ? 'units' : id] || names)),
      'route',id,'',id === view ? 'aria-current="page"' : '')).join('');
  content.innerHTML = view === 'grammar' ? grammar.render(grammar.topicAt(location.hash)) :
    ({topics:renderTopics,cards:renderCards,practice:renderPractice,dictionary:renderDictionary})[view]();
  if (view === 'dictionary') updateDictionary();
  const downloadSlot = view === 'practice' && $('practice-audio');
  if (downloadSlot) {
    downloadSlot.append(audioDownload);
    offlineAudio?.setPaths((session?.units ?? selectedUnits()).flatMap(lessonAudio));
  }
}

function unitOptions(current) {
  return '<option value="all">' + t('Все темы','Barcha mavzular') + '</option>' +
    IT_UNITS.map(u => '<option value="' + u.id + '"' + (String(u.id) === String(current) ? ' selected' : '') +
    '>' + esc((u.id || '0') + ' · ' + u.title) + '</option>').join('');
}

function selectAllUnitsButton() {
  return btn('Выбрать все юниты','Barcha bo‘limlarni tanlash','select-all-units','','btn',
    'aria-disabled="' + (chosen.size === IT_UNITS.length) + '"');
}

function cardCount(count) {
  if (lang === 'uz') return count + ' ta kartochka';
  const lastTwo = count % 100;
  const last = count % 10;
  const noun = lastTwo >= 11 && lastTwo <= 14 ? 'карточек' :
    last === 1 ? 'карточка' : last >= 2 && last <= 4 ? 'карточки' : 'карточек';
  return count + ' ' + noun;
}

function renderTopics() {
  const list = IT_UNITS.map(unit => {
    const words = IT_WORDS.filter(word => word.sources.some(source => source.unit === unit.id));
    const count = words.filter(word => progress.get(word.id) === 'hard').length;
    const label = '<span class="tile-symbol" aria-hidden="true">' + unit.id + '</span><span><span class="tile-title it-text" lang="it">' +
      esc(unit.title) + '</span><span class="meta">' + esc(unit[lang]) + '</span><span class="meta">' +
      cardCount(words.length) + (count ? ' · '+count+t(' трудных',' ta qiyin') : '') +
      '</span></span><span class="tick" aria-hidden="true">' + (chosen.has(unit.id) ? '✓' : '') + '</span>';
    return '<button type="button" class="tile" data-action="unit" data-value="' + unit.id +
      '" aria-pressed="' + chosen.has(unit.id) + '">' + label + '</button>';
  }).join('');
  const disabled = !chosen.size ? 'disabled' : '';
  return '<section><div class="selection-tools">' +
    btn('Выбрать все','Barchasini tanlash','select-all-units','','text-button') +
    btn('Снять выбор','Tanlovni bekor qilish','clear-units','','text-button') +
    '</div><div class="tile-grid">' +
    list + '</div><div class="selection actions">' +
    btn('Карточки','Kartochkalar','begin','all','primary',disabled) +
    btn('Практика','Mashqlar','open-practice','','btn',disabled) + '</div></section>';
}

function beginDeck(hard, direction = deck?.direction || 'from-it') {
  deck = {hard,direction,entries:hard ? hardWords() : selectedWords(),index:0,opened:new Set()};
  saveDeck();
}

function restoreDeck() {
  const value = saved(keys.deck,null);
  if (!value || !Array.isArray(value.ids) || !Array.isArray(value.opened) || !Number.isInteger(value.index) ||
      !Array.isArray(value.units) || value.units.join() !== [...chosen].join()) return null;
  const entries = value.ids.map(id => wordById.get(id)).filter(Boolean);
  return {hard:value.hard === true,direction:value.direction === 'to-it' ? 'to-it' : 'from-it', entries,
    index:Math.max(0,Math.min(value.index,entries.length)),opened:new Set(value.opened)};
}

function saveDeck() {
  write(keys.deck, deck ? {units:[...chosen],hard:deck.hard,direction:deck.direction,index:deck.index,
    ids:deck.entries.map(word => word.id),opened:[...deck.opened]} : null);
}

function nounForms(word) {
  if (!word.forms) return '';
  const gender = word.forms.gender === 'f' ? t('ж. р.','muannas') : t('м. р.','muzakkar');
  return '<p class="forms">' + it(word.forms.singular) + ' (' + gender + ') → ' + it(word.forms.plural) +
    (word.forms.pluralGender ? ' (' + t('ж. р.','muannas') + ')' : '') + '</p>';
}

function renderCards() {
  if (!deck) beginDeck(false);
  const word = deck.entries[deck.index];
  const controls = '<div class="bar choices">' +
    button('IT → ' + lang.toUpperCase(),'direction','from-it','', 'aria-pressed="' + (deck.direction === 'from-it') + '"') +
    button(lang.toUpperCase() + ' → IT','direction','to-it','', 'aria-pressed="' + (deck.direction === 'to-it') + '"') +
    button(t('Трудные','Qiyinlar') + ' · ' + hardWords().length,'begin',deck.hard ? 'all' : 'hard','', 'aria-pressed="' + deck.hard + '"') + '</div>';
  if (!word) {
    const message = deck.hard && !hardWords().length ?
      t('Нет трудных слов в выбранных юнитах. Пометь нужные слова кнопкой «Ещё учу».','Tanlangan bo‘limlarda qiyin so‘zlar yo‘q. Keraklilarini «Hali o‘rganyapman» bilan belgilang.') :
      deck.entries.length ? t('Карточки пройдены.','Kartochkalar tugadi.') : t('Выбери хотя бы один юнит.','Kamida bitta bo‘limni tanlang.');
    return '<section>' + controls + '<div class="surface empty"><p>' + message + '</p><div class="actions">' +
      (deck.index > 0 ? btn('Назад','Oldingi','card-move','-1') : '') +
      btn('Выбрать юниты','Bo‘lim tanlash','route','topics') +
      btn('Повторить трудные','Qiyinlarini takrorlash','begin','hard','btn',hardWords().length ? '' : 'disabled') + '</div></div></section>';
  }
  const revealed = deck.opened.has(word.id);
  const fromItalian = deck.direction === 'from-it';
  const main = fromItalian ? it(word.it) : '<span class="meaning">' + esc(word[lang]) + '</span>';
  const back = fromItalian ? '<span class="meaning">' + esc(word[lang]) + '</span>' : it(word.it);
  const state = progress.get(word.id);
  return '<section>' + controls + '<p class="meta">' + (deck.index+1) + '/' + deck.entries.length +
    (state === 'hard' ? ' · ' + t('Ещё учу','Hali o‘rganyapman') : state === 'known' ? ' · ' + t('Знаю','Bilaman') : '') +
    '</p><button type="button" class="surface flash" data-action="flip" aria-expanded="' + revealed + '">' + main +
    (revealed ? back : '<small>' + t('Показать перевод','Tarjimani ko‘rsatish') + '</small>') + '</button>' +
    (revealed ? nounForms(word) : '') +
    (fromItalian || revealed ? '<div class="listen-controls">' + player(word.it,true) +
      (revealed && word.forms ? btn('Артикль + слово','Artikl + so‘z','audio',word.forms.singular) : '') + '</div>' : '') +
    '<div class="actions">' +
    btn('Ещё учу','Hali o‘rganyapman','grade','hard','btn',revealed ? '' : 'disabled') +
    btn('Знаю','Bilaman','grade','known','primary',revealed ? '' : 'disabled') +
    btn('Назад','Oldingi','card-move','-1','btn',deck.index ? '' : 'disabled') +
    btn('Вперёд','Keyingi','card-move','1') + '</div></section>';
}

function practiceType() {
  return mode === 'translation' ? direction : mode;
}

function renderPractice() {
  const modes = '<div class="practice-modes" role="group" aria-label="' + t('Тип практики','Mashq turi') + '">' +
    Object.entries(practiceModes).map(([id,labels]) => button(t(...labels),'practice-mode',id,'btn',
      'aria-pressed="' + (mode === id) + '"')).join('') + '</div>';
  const download = mode === 'dictation' && (chosen.size || session) ?
    '<div class="practice-download" id="practice-audio"></div>' : '';
  if (session) return '<section>' + modes + (session.done ? renderResults() : renderQuestion()) + download + '</section>';
  const selected = chosen.size === IT_UNITS.length ? t('Все юниты','Barcha bo‘limlar') :
    chosen.size ? t('Выбрано юнитов: ','Tanlangan bo‘limlar: ') + chosen.size :
      t('Юниты не выбраны','Bo‘limlar tanlanmagan');
  const scope = '<p class="meta practice-scope">' + selected + ' · <a href="#topics">' +
    t('Выбрать уроки','Darslarni tanlash') + '</a></p><div class="bar">' + selectAllUnitsButton() + '</div>';
  const directions = mode === 'translation' ? '<label class="field">' + t('Направление','Yo‘nalish') + '<select id="practice-direction">' +
    [['to-it',lang.toUpperCase()+' → IT'],['from-it','IT → '+lang.toUpperCase()]]
      .map(([id,label]) => '<option value="'+id+'"'+(direction===id?' selected':'')+'>'+label+'</option>').join('') + '</select></label>' : '';
  const available = practiceGroups(practiceType()).reduce((count,group)=>count+group.length,0);
  const requested = mode === 'grammar' ? grammarAmount : wordAmount;
  const count = practiceAmountCount('amount',requested,available);
  return '<section>' + modes + '<div class="surface practice-setup">' + scope +
    '<div class="practice-fields">' + directions + practiceAmount('amount',requested) +
    '</div><p class="meta" role="status">' + t('Заданий: ','Mashqlar: ') + count + ' / ' + available + '</p>' +
    btn('Начать','Boshlash','start','','primary',available?'':'disabled') + '</div>' + download + '</section>';
}

function drillQuestions(unit) {
  return IT_LESSONS[unit].drills.map(([ru,uz,frame,list,sound],drillIndex) => ({
    unit, drillIndex, prompts:{ru,uz}, prompt:ru, frame, accepted:list.split('|'), language:'it', sound:Boolean(sound)
  }));
}

function wordsForPractice(unit) {
  return IT_WORDS.filter(word => word.sources.some(source => source.unit === unit));
}

function dictationPool(unit) {
  const lesson = IT_LESSONS[unit];
  const leading = lesson.sounds || lesson.scene.map(([line]) => line);
  return [...new Set([...leading,...wordsForPractice(unit).map(word=>word.it)])].filter(line=>Object.hasOwn(IT_AUDIO,line));
}

function lessonAudio(unit) {
  const lesson = IT_LESSONS[unit];
  const words = wordsForPractice(unit).flatMap(word=>[word.it,word.forms?.singular,word.forms?.plural]);
  const phrases = [...dictationPool(unit),...words,...lesson.rules.flatMap(rule=>rule[4]),
    ...lesson.scene.map(([line])=>line),lesson.model[0],
    ...lesson.drills.flatMap(drill=>drill[3].split('|'))];
  return phrases.filter(text=>Object.hasOwn(IT_AUDIO,text)).map(text=>'audio/'+IT_AUDIO[text]+'.mp3');
}

function questionsForPractice(unit, type, randomize) {
  if (type === 'grammar') {
    const questions = drillQuestions(unit);
    return randomize && chosen.size > 1 ? shuffled(questions) : questions;
  }
  if (type === 'dictation') {
    let phrases = dictationPool(unit);
    if (randomize) {
      const lesson = IT_LESSONS[unit];
      const focus = new Set(lesson.sounds || lesson.scene.map(([line])=>line));
      const recordedFocus = shuffled(phrases.filter(line=>focus.has(line)));
      const priority = lesson.sounds ? recordedFocus.length : 2;
      const rest = shuffled(phrases.filter(line=>!focus.has(line)));
      phrases = [...recordedFocus.slice(0,priority),...rest,...recordedFocus.slice(priority)];
    }
    return phrases.map(text => ({unit,prompt:'dictation',audio:text,sound:true,accepted:[text],language:'it'}));
  }
  const words = wordsForPractice(unit);
  return (randomize ? shuffled(words) : words).map(word =>
    ({unit,prompt:type,wordId:word.id,language:type === 'to-it'?'it':lang,accepted:[word.it]}));
}

function practiceGroups(type, randomize = false) {
  const seen = new Set();
  const units = selectedUnits();
  return (randomize ? shuffled(units) : units).map(unit=>
    questionsForPractice(unit,type,randomize).filter(question=>{
      const identity = question.wordId ?? question.audio ??
        JSON.stringify([question.prompts.ru,question.prompts.uz,question.frame,question.accepted]);
      if (seen.has(identity)) return false;
      seen.add(identity);
      return true;
    }));
}

function newPracticeQuestions() {
  const type = practiceType();
  const groups = practiceGroups(type,true);
  const available = groups.reduce((count,group)=>count+group.length,0);
  const count = practiceCount(type === 'grammar' ? grammarAmount : wordAmount,available);
  const questions = [];
  for (let i = 0; questions.length < count; i++) {
    for (const group of groups) {
      if (group[i]) questions.push(group[i]);
      if (questions.length === count) break;
    }
  }
  return groups.length === 1 && type === 'dictation' ? shuffled(questions) : questions;
}

function questionForLocale(question) {
  const locale = session.locale;
  if (question.prompts) {
    const unit = question.unit ?? session.unit;
    const drills = IT_LESSONS[unit]?.drills || session.units.flatMap(unit=>IT_LESSONS[unit].drills);
    const matches = ([ru,,frame,answers]) =>
      ru===question.prompts.ru && frame===question.frame && answers.split('|')[0]===question.accepted[0];
    const indexed = drills[question.drillIndex];
    const drill = indexed && matches(indexed) ? indexed : drills.find(matches);
    return drill ? {...question,accepted:drill[3].split('|')} : question;
  }
  const word = wordById.get(question.wordId);
  if (!word) return question;
  if (question.prompt === 'from-it') {
    const target = word[locale];
    const meanings = target.split(/\s+\/\s+|\s+ yoki\s+/);
    return {...question,language:locale,accepted:[...new Set([target,...meanings,...(word.acceptedTranslations?.[locale] || [])])]};
  }
  const equivalents = IT_WORDS.filter(candidate => candidate[locale] === word[locale]);
  const accepted = equivalents.flatMap(candidate => [candidate.it, ...(candidate.forms ? [candidate.forms.singular] : [])]);
  return {...question,accepted:[...new Set(accepted)]};
}

function start(questions, locale = lang, units = selectedUnits()) {
  if (!questions.length) return;
  session = {index:0,done:false,units,mode,locale,questions,replies:[]};
  saveSession();
  render();
  $('answer')?.focus();
}

function saveSession() { write(keys.attempt(mode,selectedUnits()),{session}); }

function questionLabel(q) {
  if (q.prompts) return q.prompts[lang];
  if (q.prompt === 'dictation') return t('Прослушай запись и набери услышанное.','Audioni tinglang va eshitganingizni yozing.');
  if (q.prompt === 'to-it') return t('Напиши по-итальянски.','Italyancha yozing.');
  return q.language === 'ru' ? t('Переведи на русский.','Rus tiliga tarjima qiling.') :
    t('Переведи на узбекский.','O‘zbekchaga tarjima qiling.');
}

function replyKey(q) { return q.prompt === 'from-it' ? session.locale : 'it'; }

function reply() {
  const slot = session.replies[session.index] ||= {};
  const q = session.questions[session.index];
  const key = replyKey(q);
  return slot[key] ||= {text:'',attempts:0,result:'',assisted:false,solved:false};
}

const feedbacks = {
  correct:['Верно.','To‘g‘ri.'], empty:['Введи ответ.','Javobni yozing.'],
  accent:['Проверь ударение и знак над буквой.','Urg‘u va harf ustidagi belgini tekshiring.'],
  article:['Проверь артикль и его форму.','Artikl va uning shaklini tekshiring.'],
  apostrophe:['Проверь апостроф и пробел рядом с ним.','Tutuq belgisi va uning yonidagi bo‘shliqni tekshiring.'],
  double:['Проверь, одна согласная или две.','Bitta yoki ikkita undoshni tekshiring.'],
  agreement:['Согласуй окончание с родом и числом.','Qo‘shimchani jins va songa moslang.'],
  auxiliary:['Проверь вспомогательный глагол.','Yordamchi fe’lni tekshiring.'],
  placement:['Проверь положение местоимения.','Olmoshning o‘rnini tekshiring.'],
  wrong:['Ответ пока не совпал. Проверь форму и попробуй ещё раз.','Javob hali mos kelmadi. Shaklni tekshirib, yana urinib ko‘ring.'],
  shown:['Образец ответа','Javob namunasi']
};

function renderQuestion() {
  const q = questionForLocale(session.questions[session.index]);
  const a = reply();
  const word = wordById.get(q.wordId);
  const last = session.index === session.questions.length-1;
  const clue = q.frame ? it(q.frame) : word ? q.prompt === 'from-it' ? it(word.it) :
    '<span lang="' + session.locale + '">' + esc(word[session.locale]) + '</span>' : '';
  const locked = a.solved || a.assisted;
  const feedback = a.result ? t(...(feedbacks[a.result] || feedbacks.wrong)) : '';
  const tone = a.result === 'correct' ? 'good' : a.result === 'shown' ? 'shown' : 'bad';
  return '<section class="surface practice"><p class="meta">' + (session.index+1) + ' / ' + session.questions.length +
    '</p><progress class="progress" value="' +(session.index+1)+ '" max="' + session.questions.length +
    '" aria-label="' + t('Ход практики','Mashq jarayoni') + '"></progress>' +
    '<label for="answer">' + esc(questionLabel(q)) + '</label>' +
    (clue ? '<div class="prompt">' + clue + '</div>' : '') +
    (q.audio ? '<div class="listen-controls" data-question-audio>' + player(q.audio,true,true) + '</div>' : '') +
    '<input id="answer" lang="' + q.language + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' +
    esc(a.text) + '"' + (locked?' readonly':'') + '><p id="feedback" role="status" data-tone="' + tone + '">' + esc(feedback) + '</p>' +
    (a.assisted ? '<p>' + q.accepted.map(s=>q.language === 'it' ? it(s) : esc(s)).join(' · ') + '</p>' : '') +
    ((a.solved || a.assisted) && q.language === 'it' && Object.hasOwn(IT_AUDIO,q.accepted[0]) ?
      '<div class="audio-answer">' + player(q.accepted[0],true) + '</div>' : '') +
    '<div class="actions">' + (locked ? '' : btn('Проверить','Tekshirish','check','','primary',q.audio && !a.heard ? 'disabled' : '') +
    btn('Показать образец','Namunani ko‘rsatish','answer')) +
    btn('Назад','Oldingi','question-move','-1','btn',session.index ? '' : 'disabled') +
    button(q.audio && !locked ? t('Пропустить','O‘tkazish') :
      last ? t('Результат','Natija') : t('Вперёд','Keyingi'),'question-move','1') + '</div>' +
    btn('Новая попытка','Yangi urinish','practice-clear','','quiet') + '</section>';
}

function resultAt(index) {
  const q = session.questions[index];
  const a = session.replies[index]?.[replyKey(q)];
  if (a?.assisted) return 'assisted';
  if (a?.solved) return a.attempts === 1 ? 'first' : 'fixed';
  return a?.attempts ? 'wrong' : 'skipped';
}

function renderResults() {
  const stats = session.questions.map((_,i) => resultAt(i));
  const labels = {first:['С первого раза','Birinchi urinishda'],fixed:['После исправления','Tuzatishdan so‘ng'],
    assisted:['С образцом','Namuna bilan'],wrong:['Пока с ошибкой','Xato bilan'],skipped:['Пропущено','O‘tkazildi']};
  const totals = Object.entries(labels).map(([key,label]) => '<dt>'+t(...label)+'</dt><dd>' +
    stats.filter(s=>s===key).length+'</dd>').join('');
  const review = session.questions.map((question, index) => {
    const item = questionForLocale(question);
    const word = wordById.get(item.wordId);
    const userReply = session.replies[index]?.[replyKey(item)];
    const prompt = item.frame || (word ? (item.prompt === 'from-it' ? word.it : word[session.locale]) : questionLabel(item));
    return '<li><strong>' + esc(prompt) + '</strong> · ' + esc(t(...labels[stats[index]])) +
      '<p>' + t('Твой ответ','Javobingiz') + ': ' + esc(userReply?.text || '—') + '</p>' +
      '<p>' + t('Возможный ответ','Mumkin bo‘lgan javob') + ': ' + esc(item.accepted.join(' · ')) + '</p></li>';
  }).join('');
  return '<section class="surface practice"><h2>' + t('Результат','Natija') + '</h2><dl class="summary">' + totals +
    '</dl><details><summary>' + t('Посмотреть ответы','Javoblarni ko‘rish') + '</summary><ol>' + review +
    '</ol></details><div class="actions">' + btn('Повторить ошибки','Xatolarni takrorlash','retry','','primary',
      stats.every(s=>s==='first')?'disabled':'') +
    btn('Повторить трудные','Qiyinlarini takrorlash','begin','hard','btn',hardWords().length?'':'disabled') +
    btn('К последнему вопросу','Oxirgi savolga','question-move','-1') +
    btn('К настройкам','Sozlamalarga','practice-clear') + '</div></section>';
}

function verify() {
  const a = reply();
  if (a.solved || a.assisted) return;
  const q = questionForLocale(session.questions[session.index]);
  if (q.audio && !a.heard) return;
  const value = $('answer').value;
  const result = checkItalian(value,q);
  if (result !== 'empty' && a.last !== italianSpelling(value,q.language)) {
    a.attempts++;
    a.last = italianSpelling(value,q.language);
  }
  a.text = value;
  a.result = result;
  a.solved = result === 'correct';
  saveSession();
  render();
  if (a.solved) content.querySelector('[data-action="question-move"][data-value="1"]').focus();
  else $('answer').focus();
}

function renderDictionary() {
  return '<section><div class="dictionary-filters"><label>' + t('Поиск','Qidiruv') +
    '<input id="word-search" type="search" value="' + esc(query) + '" autocomplete="off" placeholder="' +
    t('Слово или выражение на IT, RU, UZ','IT, RU, UZ tilidagi so‘z yoki ibora') + '"></label><label>' +
    t('Тема','Mavzu') + '<select id="dict-unit">' + unitOptions(dictUnit) + '</select></label></div>' +
    '<div class="dictionary-toolbar"><p class="meta" id="word-results" role="status"></p>' +
    btn('Трудные','Qiyinlar','dict-hard','','btn','aria-pressed="' + dictHard + '"') +
    '</div><ul class="dictionary-list" id="word-list"></ul>' +
    btn('Показать ещё','Yana ko‘rsatish','dict-more','','btn','id="dict-more" hidden') + '</section>';
}

function updateDictionary() {
  const scope = IT_WORDS.filter(word => {
    if ((dictHard && progress.get(word.id) !== 'hard') ||
        (dictUnit !== 'all' && !word.sources.some(source => source.unit === Number(dictUnit)))) return false;
    return true;
  });
  const rows = HanyuCourse.rankedDictionary(scope, query,
    word => [word.it,word.ru,word.uz,word.forms?.singular,word.forms?.plural,...(word.aliases || [])],
    text => HanyuCourse.normalizeSearch(italianSearch(text)));
  $('word-results').textContent = t('Найдено: ','Topildi: ') + rows.length;
  $('dict-more').hidden = rows.length <= dictLimit;
  const empty = '<li class="dictionary-empty"><p>' +
    t('Слова не найдены.','So‘z topilmadi.') + '</p></li>';
  $('word-list').innerHTML = rows.length ? rows.slice(0,dictLimit).map(word => {
    const hard = progress.get(word.id) === 'hard';
    const listenLabel = t('Слушать · ','Tinglash · ') + word.it;
    const hardLabel = t('В трудные · ','Qiyinlarga · ') + word.it;
    return '<li class="word"><div class="dictionary-term"><strong>' + it(word.it) +
      '</strong></div><div class="dictionary-detail"><p>' + esc(word[lang]) + '</p>' +
      nounForms(word) + '</div><span class="dictionary-actions">' +
      button('♪','audio',word.it,'dictionary-icon','aria-label="' + esc(listenLabel) + '" title="' + esc(listenLabel) + '"') +
      button(hard ? '★' : '☆','word-hard',word.id,'dictionary-icon','aria-pressed="' + hard +
        '" aria-label="' + esc(hardLabel) + '" title="' + esc(hardLabel) + '"') + '</span></li>';
  }).join('') : empty;
}

function setProgress(id,status) {
  progress.set(id,status);
  write(keys.word(id),status);
}

document.addEventListener('click',event => {
  const toggle = event.target.closest('button[data-language]');
  if (toggle) {
    lang = toggle.dataset.language;
    HanyuCourse.writeText(languageKey,lang);
    render();
    return;
  }
  const target = event.target.closest('button[data-action]');
  if (!target) return;
  const {action,value} = target.dataset;
  if (action === 'audio' || action === 'audio-slow') {
    const answer = target.closest('[data-question-audio]') && reply();
    speak(value,action === 'audio-slow',target,answer ? ()=>{
      answer.heard = true;
      saveSession();
      const check = content.querySelector('[data-action="check"]');
      if (check) check.disabled = false;
    } : undefined);
    return;
  }
  if (action === 'route') { go(value); return; }
  if (action === 'practice-mode') {
    if (mode === value) return;
    stopAudio();
    mode = value;
    write(keys.mode,mode);
    session = readPracticeSession(mode);
    restorePracticeSettings();
    render();
    content.querySelector('.practice-modes [aria-pressed=true]').focus();
    return;
  }
  if (action === 'open-practice') { go('practice'); return; }
  if (action === 'unit' || action === 'select-all-units' || action === 'clear-units') {
    const unit = Number(value);
    if (action === 'select-all-units') {
      if (chosen.size === IT_UNITS.length) return;
      IT_UNITS.forEach(unit=>chosen.add(unit.id));
    } else if (action === 'clear-units') {
      if (!chosen.size) return;
      chosen.clear();
    } else if (chosen.has(unit)) chosen.delete(unit);
    else chosen.add(unit);
    stopAudio();
    deck = null;
    write(keys.units,[...chosen]);
    saveDeck();
    session = readPracticeSession(mode);
    restorePracticeSettings();
    render();
    const nextFocus = action === 'unit' ? '[data-action="unit"][data-value="' + unit + '"]' : '[data-action="' + action + '"]';
    (content.querySelector(nextFocus) || content.querySelector('.practice-modes [aria-pressed=true]'))?.focus();
    return;
  }
  if (action === 'begin' || action === 'direction') {
    beginDeck(action === 'begin' ? value === 'hard' : deck.hard,action === 'direction' ? value : undefined);
    go('cards');
    return;
  }
  if (action === 'flip') {
    const word = deck.entries[deck.index];
    if (deck.opened.has(word.id)) deck.opened.delete(word.id);
    else deck.opened.add(word.id);
  }
  if (action === 'card-move') {
    stopAudio();
    deck.index = Math.max(0,Math.min(deck.entries.length,deck.index + Number(value)));
  }
  if (action === 'grade') {
    const word = deck.entries[deck.index];
    setProgress(word.id,value);
    stopAudio();
    if (deck.hard && value === 'known') deck.entries.splice(deck.index,1);
    else deck.index++;
  }
  if (action === 'start') {
    start(newPracticeQuestions());
    return;
  }
  if (action === 'check') { verify(); return; }
  if (action === 'answer') {
    const a = reply();
    if (!a.solved) {
      a.assisted = true;
      a.result = 'shown';
      saveSession();
    }
  }
  if (action === 'question-move') {
    stopAudio();
    if (session.done) session.done = false;
    else if (session.index + Number(value) === session.questions.length) session.done = true;
    else session.index = Math.max(0,session.index + Number(value));
    saveSession();
    render();
    $('answer')?.focus();
    return;
  }
  if (action === 'retry') {
    start(session.questions.filter((_,i) => resultAt(i)!=='first'),session.locale,session.units);
    return;
  }
  if (action === 'practice-clear') {
    if (!session.done &&
      !window.confirm(t('Начать заново? Текущая попытка будет сброшена.','Qaytadan boshlaysizmi? Joriy urinish bekor qilinadi.'))) return;
    session = null;
    saveSession();
    stopAudio();
  }
  if (action === 'dict-hard') {
    dictHard = !dictHard;
    dictLimit = 35;
    target.setAttribute('aria-pressed',String(dictHard));
    updateDictionary();
    return;
  }
  if (action === 'dict-more') {
    const firstNew = dictLimit;
    dictLimit += 35;
    updateDictionary();
    $('word-list').querySelectorAll('.word')[firstNew]?.querySelector('button').focus();
    return;
  }
  if (action === 'word-hard') {
    setProgress(value,progress.get(value) === 'hard' ? null : 'hard');
    deck = null;
    saveDeck();
    updateDictionary();
    [...$('word-list').querySelectorAll('[data-action="word-hard"]')].find(button=>button.dataset.value===value)?.focus();
    if (document.activeElement===document.body) $('word-search').focus();
    return;
  }
  if (['flip','card-move','grade'].includes(action)) saveDeck();
  render();
  if (action === 'flip') content.querySelector('[data-action="flip"]')?.focus();
});

content.addEventListener('input',event => {
  if (event.target.id === 'word-search') {
    query = event.target.value;
    dictLimit = 35;
    updateDictionary();
  }
  if (event.target.id === 'answer') {
    const a = reply();
    a.text = event.target.value;
    if (a.last !== italianSpelling(a.text, questionForLocale(session.questions[session.index]).language)) {
      a.solved = false;
      a.result = '';
      $('feedback').textContent = '';
    }
    saveSession();
  }
});

content.addEventListener('change',event => {
  const {id,value} = event.target;
  if (id === 'dict-unit') { dictUnit = value; dictLimit = 35; updateDictionary(); }
  if (id === 'amount') {
    if (mode === 'grammar') grammarAmount = value;
    else wordAmount = value;
  }
  if (id === 'practice-direction') {
    direction = value;
    render();
    $(id)?.focus();
  }
});

content.addEventListener('keydown',event => {
  if (event.target.id === 'answer' && event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    verify();
  }
});

window.addEventListener('hashchange',() => {
  route();
  $('heading').focus();
});
window.addEventListener('pageshow',() => {
  const current = readLanguage();
  if (lang !== current) { lang = current; render(); }
});
window.addEventListener('storage',event => {
  if (event.key === languageKey) { lang = readLanguage(); render(); }
  if (event.key?.startsWith(prefix + 'progress:v1:')) {
    const id = event.key.slice((prefix+'progress:v1:').length);
    if (wordById.has(id)) progress.set(id,saved(keys.word(id),null));
    if (view !== 'practice') render();
  }
});
window.addEventListener('pagehide',stopAudio);
route();
if (document.documentElement.dataset.standalone === undefined && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('../sw.js').catch(() => {});
}
if (document.documentElement.dataset.standalone === undefined) HanyuCourse.initOfflineStatus({
  base:new URL('../',courseBase),paths:Object.values(IT_AUDIO).map(id=>'audio/'+id+'.mp3'),
  groups:IT_UNITS.map(unit=>({title:()=>t(unit.ru,unit.uz),paths:lessonAudio(unit.id)}))
});
