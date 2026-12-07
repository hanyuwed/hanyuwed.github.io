'use strict';

const TOPICS = {
  dialogue:['Rencontres et voyages','Знакомство и поездки','Tanishuv va sayohat'],
  family:['Ma famille','Семья','Oila'],
  jobs:['Les métiers','Профессии','Kasblar'],
  places:['Les lieux','Места и расположение','Joylar va joylashuv'],
  home:['Le logement','Жильё','Turar joy'],
  meetings:['Les rencontres','Встречи и занятия','Uchrashuvlar va darslar'],
  verbs:['Les verbes','Французские глаголы','Fransuzcha fe’llar'],
  present:['Le présent','Настоящее время','Hozirgi zamon'],
  past:['Le passé composé','Прошедшее время','O‘tgan zamon']
};
const SECTIONS = {
  present:['26 глаголов на -er','-er bilan tugaydigan 26 ta fe’l'],
  'family-members':['Члены семьи','Oila a’zolari'],
  'family-status':['Семейное положение','Oilaviy holat'],
  'family-actions':['Семейные занятия','Oilaviy mashg‘ulotlar'],
  jobs:['Профессии','Kasblar'], time:['Выражения времени','Vaqt iboralari'],
  'past-etre':['Глаголы с être','Être bilan keladigan fe’llar'],
  'past-avoir':['Глаголы с avoir','Avoir bilan keladigan fe’llar'],
  places:['Un endroit / un lieu','Un endroit / un lieu'], location:['Местоположение','Joylashuv'],
  meetings:['Встречи и занятия','Uchrashuvlar va darslar'], verbs:['Список из 58 глаголов','58 ta fe’l ro‘yxati'],
  dialogue:['Словарь Sylvie – Roger','Sylvie – Roger lug‘ati'],
  'home-housing':['Жильё','Turar joy'], 'home-location':['Расположение','Joylashuv'],
  'home-rooms':['Комнаты','Xonalar'], 'home-equipment':['Оборудование','Jihozlar'],
  'home-adjectives':['Прилагательные','Sifatlar'], 'home-rental':['Аренда и проживание','Ijara va yashash'],
  'home-reviews':['Отзывы','Sharhlar'], 'home-verbs':['Глаголы','Fe’llar'],
  'home-expressions':['Выражения','Iboralar'], 'home-instructions':['Инструкции','Ko‘rsatmalar']
};
const VIEWS = {
  topics:['Темы','Mavzular'], cards:['Карточки','Kartochkalar'],
  dictation:['Диктант','Diktant'], grammar:['Грамматика','Grammatika'], dictionary:['Словарь','Lug‘at']
};
const MODES = {
  writing:['Перевод','Tarjima'],
  present:['Présent','Présent'], past:['Passé composé','Passé composé'],
  context:['Грамматика в контексте','Kontekstda grammatika'],
  dictation:['Диктант','Diktant'], units:['По юнитам','Dossyelar bo‘yicha']
};
const CONTEXT_MODES = {
  article:['Артикли','Artikllar'], agreement:['Согласование','Moslashuv'], location:['Предлоги','Predloglar']
};
const CONTEXT_HINTS = {
  article:['Проверь род, число и первую букву существительного.','Otning jinsi, soni va birinchi harfini tekshiring.'],
  agreement:['Найди слово, от которого зависит форма в пропуске.','Bo‘sh joydagi shakl qaysi so‘zga bog‘liqligini toping.'],
  location:['Вспомни, как выражают это положение или какой предлог зависит от глагола.','Joylashuv ifodasini yoki fe’lga bog‘liq predlogni eslang.']
};
const PREFIX = typeof COURSE_STORAGE_PREFIX === 'string' ? COURSE_STORAGE_PREFIX : 'hanyuwed:fr:';
const languageKey = PREFIX === 'hanyuwed:fr:' ? HanyuCourse.languageKey : PREFIX + 'language';
const storage = {
  available:true,
  read(key, fallback) {
    return HanyuCourse.readStored(key,fallback);
  },
  write(key,value) {
    const saved = HanyuCourse.writeStored(key,value);
    if (!saved) this.available = false;
    return saved;
  }
};
function readLanguage() {
  return HanyuCourse.readLanguage(languageKey);
}
let lang = readLanguage();
const t = (ru, uz) => lang === 'uz' ? uz : ru;
const tr = pair => t(...pair);
const $ = id => document.getElementById(id);
const main = $('main');
const lessonIds = FR_DOSSIERS.flatMap((dossier,index) => dossier[3].map((_,lesson) => (index+1)+'.'+(lesson+1)));
const courseSections = [...COURSE.sections.map(s => s.id), ...lessonIds];
const savedSelection = storage.read(PREFIX + 'topics:v1', ['1.1','1.2','1.3']);
let selected = new Set(Array.isArray(savedSelection) ? savedSelection.filter(s => courseSections.includes(s)) : []);
const progress = Object.create(null);
const entries = COURSE.entries;
frenchCurriculum(entries);
const bookEntries = mergeFrenchGlossary(entries, FR_BOOK_LEXICON);
const keyFor = id => PREFIX + 'progress:v1:' + id;
for (const entry of entries) {
  const stored = storage.read(keyFor(entry.id), null);
  if (['known','hard'].includes(stored)) progress[entry.id] = stored;
}
let view = 'topics';
let cardDirection = 'from-fr';
let hardOnly = false;
let cardState = null;
let mode = 'writing';
let practice = null;
let wordQuery = '';
let dictFilter = 'all';
const defaultSettings = {direction:'to-fr', amount:'10', verb:'all', person:'all', form:'verb', pastAux:'all', pastForm:'full'};
const cardsKey = PREFIX + 'cards:v1';
let scopedVerb = '';
const practiceKey = forMode => PREFIX + 'practice:v1:' + forMode + (scopedVerb ? ':' + encodeURIComponent(scopedVerb) : '');
let settings = {...defaultSettings};
let voices = [];
const pronunciation = HanyuPlayback.createPlayer();
let soundStatus = '';
let dictionaryChoosing = false;

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => (
  {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]
));

function shuffle(list) {
  const array = [...list];
  for (let index = array.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [array[index], array[other]] = [array[other], array[index]];
  }
  return array;
}

function translation(entry, language = lang) {
  return [...new Set(entry.meanings.map(item => item[language]))].join(' · ');
}

function choices(value) {
  return value.split(/\s*[,/]\s*/).filter(Boolean).flatMap(part => {
    if (/\((?:o‘g‘il|qiz|erkak|ayol)\)$/.test(part)) return [part];
    const plain = part.replace(/\s+\([^)]*\)(?=\s*[.!?]?$)/, '');
    return plain === part ? [part] : [part,plain];
  });
}

function variants(fr) {
  const result = fr.split(' / ').flatMap(form => {
    if (form.includes('(e)')) return [form.replace('(e)',''),form.replace('(e)','e')];
    if (form.includes('(s)')) return [form.replace('(s)',''),form.replace('(s)','s')];
    return [form];
  });
  return result;
}

function selectedEntries() {
  return entries.filter(entry => (entry.bookLesson && selected.has(entry.bookLesson)) ||
    entry.sources.some(source => selected.has(source.section)));
}

function topicEntries(id) {
  return entries.filter(entry => entry.sources.some(source => source.topic === id));
}

function tagFor(entry) {
  const source = entry.sources.find(s => selected.has(s.section)) || entry.sources[0];
  const lesson = entry.bookLesson || entry.lessons.find(id => selected.has(id)) || entry.lessons[0];
  return lesson ? 'Dossier ' + lesson.split('.')[0] + ' · Leçon ' + lesson.split('.')[1] : tr(TOPICS[source.topic].slice(1));
}

function lexicalExample(entry) {
  return entry.example || EXAMPLES[entry.fr.toLowerCase()] || entry.curriculumExample || '';
}

function lexicalNote(entry) {
  if (entry.curriculumNote?.[lang === 'uz' ? 1 : 0]) return tr(entry.curriculumNote);
  const article = entry.fr.match(/^(un |une |le |la |les )/i)?.[0].trim().toLowerCase();
  if (article === 'un' || article === 'le') return t('Существительное мужского рода. Запоминай вместе с артиклем.', 'Muzakkar ot. Artikli bilan birga yodlang.');
  if (article === 'une' || article === 'la') return t('Существительное женского рода. Запоминай вместе с артиклем.', 'Muannas ot. Artikli bilan birga yodlang.');
  if (article === 'les') return t('Форма множественного числа с определённым артиклем les.', 'Les aniq artikli bilan kelgan ko‘plik shakli.');
  if (/^s[’']|^se /i.test(entry.fr)) return t('Возвратный глагол. Местоимение меняется вместе с подлежащим.', 'O‘zlik fe’li. Olmosh egaga mos ravishda o‘zgaradi.');
  const meanings = entry.meanings.map(meaning => meaning[lang]);
  return t('Значение в уроке: ', 'Darsdagi ma’nosi: ') + meanings.join(' / ');
}

const EXAMPLES = {
  'la mère':'Ma mère travaille en ville.', 'le père':'Mon père est chauffeur.',
  'le frère aîné':'Mon frère aîné habite à Québec.', 'le frère':'J’ai un frère.',
  'la sœur':'Ma sœur est étudiante.', 'une personne':'Je rencontre une personne.',
  'la femme':'Sa femme est médecin.', 'un logement':'Nous cherchons un logement.',
  'une annonce':'Elle a écrit une annonce.', 'le centre-ville':'Nous habitons dans le centre-ville.',
  'près de':'La maison est près du marché.', 'à côté de':'Le café est à côté de l’entrée.',
  'avoir lieu':'La rencontre a lieu à midi.', 'participer à':'Je participe à une rencontre.',
  'depuis':'Elle habite ici depuis deux ans.', 'le vol':'À quelle heure est le vol ?',
  's’asseoir':'Elle s’assoit sur la chaise.', 'un endroit / un lieu':'C’est un bel endroit.'
};
const ORIGINAL_EXAMPLES = [
  ['Ma famille','Ma sœur est étudiante. Nous passons du temps ensemble.','Моя сестра — студентка. Мы проводим время вместе.','Opam talaba. Biz birga vaqt o‘tkazamiz.'],
  ['Rencontre','Enchanté ! D’où venez-vous ? — Je viens de Québec.','Очень приятно! Откуда вы? — Я из Квебека.','Tanishganimdan xursandman! Qayerdansiz? — Men Kvebekdanman.'],
  ['Logement','C’est un bel appartement à côté du marché. La cuisine est équipée.','Это красивая квартира рядом с рынком. Кухня оборудована.','Bu bozor yonidagi chiroyli xonadon. Oshxona jihozlangan.']
];

function stopSpeech() {
  pronunciation.stop();
}

function updateVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = window.speechSynthesis.getVoices().filter(voice => /^fr(?:[-_]|$)/i.test(voice.lang));
}
if ('speechSynthesis' in window) {
  updateVoices();
  window.speechSynthesis.addEventListener('voiceschanged',() => {
    const hadVoice = voices.length > 0;
    updateVoices();
    if (hadVoice !== (voices.length>0) && view==='dictation' && !practice) render();
  });
}
const speechText = text => variants(text)[0].replaceAll('…','').trim();
const recordingKey = text => canonicalSpelling(text).replaceAll("'",'’');
const recordings = new Map(Object.entries(FR_LESSON_AUDIO));
for (const [text,path] of Object.entries(FR_AUDIO)) recordings.set(recordingKey(text),path);
const recordingFor = text => recordings.get(recordingKey(speechText(text)));
const hasFrenchVoice = () => voices.length && 'SpeechSynthesisUtterance' in window;

function say(text, origin, onStart) {
  updateVoices();
  pronunciation.play({
    src:recordingFor(text), origin, onStart,
    fallback:() => hasFrenchVoice() ? {
      text:speechText(text), voice:voices.find(voice=>voice.lang==='fr-FR') || voices[0]
    } : null
  });
}

function anchor(view, name, selection) {
  return '<a href="#' + view + '"' + (selection ? ' aria-current="page"' : '') + '>' + esc(name) + '</a>';
}

function actionButton(name, action, style = 'secondary', extra = '') {
  return '<button type="button" class="' + style + '" data-action="' + action + '" ' + extra + '>' + esc(name) + '</button>';
}

function sound(text, compact = false) {
  const label = t('Прослушать','Tinglash');
  return actionButton(compact ? '♪' : '♪ ' + label, 'sound', 'secondary' + (compact ? ' icon-btn' : ''),
    'aria-label="' + esc(label) + '" data-text="' + esc(text) + '"');
}

const soundRegion = () => '<p id="sound-status" role="status" class="detail">' + esc(soundStatus) + '</p>';
function selectionSummary() {
  const set = selectedEntries();
  return t('Выбрано · ' + set.length, 'Tanlangan · ' + set.length);
}

const selectionId = () => [...selected].sort().join(',');

function updateSelection() {
  storage.write(PREFIX + 'topics:v1', [...selected]);
  cardState = null;
  storage.write(cardsKey,null);
  for (const practiceMode of ['writing','dictation']) {
    const key = PREFIX + 'practice:v1:' + practiceMode;
    const saved = storage.read(key,null);
    if (saved) storage.write(key,{...saved,run:null});
    if (mode===practiceMode) practice = null;
  }
}

function topicsPage() {
  const tiles = FR_DOSSIERS.map(([,ru,uz,lessons],index) => {
    const unit = index + 1;
    const ids = lessons.map((_,lesson) => unit+'.'+(lesson+1));
    const group = bookEntries.filter(entry=>ids.includes(entry.bookLesson));
    const all = ids.every(id=>selected.has(id));
    const known = group.filter(entry=>progress[entry.id]==='known').length;
    const hard = group.filter(entry=>progress[entry.id]==='hard').length;
    return '<button type="button" class="unit-tile'+(all?' is-current':'')+'" data-action="dossier" data-id="'+unit+'" aria-pressed="'+all+'">'+
      '<span class="unit-symbol" aria-hidden="true">'+unit+'</span><span class="unit-body"><span class="unit-title">'+esc(t(ru,uz))+
      '</span><span class="unit-count">'+t('Карточек: ','Kartochkalar: ')+group.length+'</span><progress class="unit-track" max="'+
      group.length+'" value="'+known+'"></progress><span class="unit-stats">'+t('Помню: ','Esimda: ')+known+' · '+
      t('Ещё учу: ','Hali o‘rganyapman: ')+hard+'</span></span><span class="unit-check" aria-hidden="true">'+(all?'✓':'')+'</span></button>';
  }).join('');
  return '<section><p class="unit-intro">'+t('Отметь один или несколько юнитов.','Bir yoki bir nechta yunitni belgila.')+
    '</p><div class="selection-tools">'+actionButton(t('Выбрать все','Barchasini tanlash'),'select-all','text-button')+
    actionButton(t('Снять выбор','Tanlovni bekor qilish'),'select-none','text-button')+'</div><div class="unit-grid">'+tiles+
    '</div><div class="selection-action"><p role="status">'+esc(selectionSummary())+'</p>'+
    actionButton(dictionaryChoosing?t('Открыть словарь','Lug‘atni ochish'):t('Перемешать и повторять ↝','Aralashtirib takrorlash ↝'),
      'begin-cards','primary',selectedEntries().length?'':'disabled')+'</div></section>';
}

function hardEntries() {
  return selectedEntries().filter(entry => progress[entry.id] === 'hard');
}

function cardsStart() {
  const queue = hardOnly ? hardEntries() : selectedEntries();
  cardState = {queue:shuffle(queue), index:0, back:false};
  saveCards();
}

function saveCards() {
  if (!cardState) return;
  const {queue,index,back} = cardState;
  storage.write(cardsKey,{selection:selectionId(),ids:queue.map(entry => entry.id),index,back,cardDirection,hardOnly});
}

function restoreCards() {
  const saved = storage.read(cardsKey,null);
  if (!saved || saved.selection!==selectionId() || !Array.isArray(saved.ids)) return;
  const queue = itemsFromIds(entries,saved.ids,item => item.id);
  if (!queue || !Number.isInteger(saved.index) || saved.index<0 || saved.index>queue.length) return;
  cardState = {queue,index:saved.index,back:saved.back===true};
  cardDirection = saved.cardDirection==='to-fr' ? 'to-fr' : 'from-fr';
  hardOnly = saved.hardOnly===true;
}

function cardsPage() {
  if (!cardState) cardsStart();
  const {queue,index,back} = cardState;
  const entry = queue[index];
  const hardCount = hardEntries().length;
  const toFrench = cardDirection === 'to-fr';
  const units = [...new Set(selectedEntries().map(item=>item.bookLesson?.split('.')[0]).filter(Boolean))];
  const unitLabel = units.length===1 ? 'Dossier '+units[0] :
    units.length===8 ? t('Все юниты','Barcha dossyelar') : units.length ?
      t('Юниты: ','Dossyelar: ')+units.join(', ') : t('Выбрать уроки','Darslarni tanlash');
  const direction = toFrench ? lang.toUpperCase()+' → FR' : 'FR → '+lang.toUpperCase();
  const controls = '<div class="filters"><a href="#topics" class="unit-change">'+esc(unitLabel)+' <span aria-hidden="true">⌄</span></a>'+
    actionButton(direction+' ⇄','card-direction','text-button','aria-label="'+esc(t('Сменить направление','Yo‘nalishni almashtirish'))+'"')+
    '</div><div class="session-tools"><div class="segments">'+
    actionButton(t('Все','Barchasi'),'all-cards',hardOnly?'':'selected','aria-pressed="'+!hardOnly+'"')+
    actionButton(t('Трудные','Qiyin so‘zlar')+' '+hardCount,'hard',hardOnly?'selected':'','aria-pressed="'+hardOnly+'"')+
    '</div>'+actionButton(t('↝ Перемешать','↝ Aralashtirish'),'shuffle','text-button')+'</div>';
  if (!entry) {
    const heading = queue.length ? t('Круг завершён','Takrorlash yakunlandi') :
      hardOnly ? t('Трудных слов пока нет','Hozircha qiyin so‘zlar yo‘q') : t('Выбери уроки','Darslarni tanla');
    const detail = queue.length ? t('Карточек в круге: ','Davradagi kartochkalar: ')+queue.length :
      hardOnly ? t('После открытия ответа нажми «Ещё учу». Слово появится здесь для повторения.',
        'Javobni ochgach, «Hali o‘rganyapman» tugmasini bos. So‘z shu ro‘yxatga qo‘shiladi.') : '';
    return '<section class="fr-study">'+controls+'<div class="empty"><span aria-hidden="true">FR</span><h2>'+esc(heading)+'</h2>'+
      (detail?'<p>'+esc(detail)+'</p>':'')+
      (hardCount?actionButton(t('Повторить трудные','Qiyin so‘zlarni takrorlash'),'repeat-hard','primary'):'')+
      (queue.length?actionButton(t('Начать новый круг','Yana bir bor takrorlash'),'shuffle','secondary'):
        hardOnly?actionButton(t('Ко всем карточкам','Barcha kartochkalarga qaytish'),'all-cards','primary'):'')+
      '</div></section>';
  }
  const example = lexicalExample(entry);
  const frontIsTranslation = toFrench && !back;
  const word = frontIsTranslation ? translation(entry) : entry.fr;
  const grade = '<div class="assess"'+(back?'':' hidden')+'>'+
    actionButton(t('↺ Ещё учу','↺ Hali o‘rganyapman'),'grade-hard','','id="again"')+
    actionButton(t('Помню ✓','Esimda ✓'),'grade-known','','id="remember"')+'</div>';
  return '<section class="fr-study">'+controls+'<div class="card-top"><span>'+esc(tagFor(entry))+'</span><span>'+
    (index+1)+' / '+queue.length+'</span></div>'+
    '<progress class="progress" aria-label="'+t('Ход повторения','Takrorlash jarayoni')+'" max="'+queue.length+'" value="'+index+'"></progress>'+
    '<button type="button" class="flashcard'+(back?' revealed':'')+'" data-action="flip" aria-pressed="'+back+'">'+
    '<span class="corner" aria-hidden="true">FR</span><span class="card-content"><span class="'+
    (frontIsTranslation?'front-ru':'fr-word')+'"'+(frontIsTranslation?'':' lang="fr"')+'>'+esc(word)+'</span>'+
    (back?'<span class="translation">'+esc(translation(entry))+'</span><span class="note">'+esc(lexicalNote(entry))+'</span>':'')+
    (back && example?'<span class="card-example" lang="fr">'+esc(example)+'</span>':'')+'</span>'+
    '<span class="flip-hint">'+(back?t('Вернуться к вопросу','Savolga qaytish'):t('Нажми, чтобы проверить себя ↗','Javobni ko‘rish uchun bos ↗'))+'</span></button>'+
    '<div class="under-card">'+(back||!toFrench ? actionButton(t('♪ Произношение','♪ Talaffuz'),'sound','text-button','data-text="'+esc(entry.fr)+'"'):'')+'</div>'+
    grade+'<div class="before-answer"'+(back?' hidden':'')+'>'+t('Вспомни значение, затем открой ответ.','Ma’nosini esla, keyin javobni och.')+'</div>'+
    '<div class="deck-nav">'+actionButton('←','previous-card','round','aria-label="'+t('Назад','Oldingi')+'"'+(index===0?' disabled':''))+
    '<span>'+t('Без спешки — в своём темпе','Shoshilmay, o‘zingga qulay tezlikda')+'</span>'+
    actionButton('→','next-card','round','aria-label="'+t('Вперёд','Keyingi')+'"')+'</div>'+soundRegion()+'</section>';
}

const FORMS = {
  verb:['Только глагол','Faqat fe’l'], affirmative:['Утверждение','Tasdiq'],
  negative:['Отрицание','Inkor'], question:['Вопрос с est-ce que','Est-ce que bilan savol'],
  inversion:['Вопрос с инверсией','Inversiya bilan savol'], open:['Вопрос любым способом','Istalgan usulda savol'],
  mixed:['Разные формы','Aralash shakllar']
};
const PAST_FORMS = {
  full:['Вся форма','To‘liq shakl'], participle:['Базовая форма причастия','Sifatdoshning asosiy shakli'],
  aux:['Вспомогательный глагол','Yordamchi fe’l'], agreement:['Согласование с être','Être bilan moslashuv'],
  negative:['Отрицание','Inkor'], mixed:['Разные формы','Aralash shakllar']
};

function presentQuestion(entry, person, form) {
  const forms = presentForms(entry, person);
  const variants = {
    verb:[forms.verb], affirmative:[forms.affirmative], negative:[forms.negative], question:[forms.question],
    inversion:[forms.inversion], open:[forms.question,forms.intonation,forms.inversion].filter(Boolean)
  };
  const rule = form === 'verb' ? {
    manger:['В nous mangeons сохраняется e перед -ons.','Nous mangeons shaklida -ons oldidan e qoladi.'],
    voyager:['В nous voyageons сохраняется e перед -ons.','Nous voyageons shaklida -ons oldidan e qoladi.'],
    commencer:['В nous commençons пишется ç перед -ons.','Nous commençons shaklida -ons oldidan ç yoziladi.'],
    conjuguer:['В nous conjuguons основа сохраняет u.','Nous conjuguons shaklida asosdagi u qoladi.'],
    répéter:['Повтори чередование è и é в таблице.','Jadvaldagi è va é almashishini takrorlang.']
  }[entry.verb] : null;
  const instruction = {
    verb:['Впиши только форму глагола.','Faqat fe’l shaklini yozing.'],
    affirmative:['Напиши утвердительное предложение.','Tasdiq gapni yozing.'],
    negative:['Переделай предложение в письменное отрицание.','Gapni yozma inkor shakliga o‘tkazing.'],
    question:['Переделай предложение в вопрос с est-ce que.','Gapni est-ce que yordamida savolga aylantiring.'],
    inversion:['Переделай предложение в вопрос с инверсией.','Gapni inversiya yordamida savolga aylantiring.'],
    open:['Задай вопрос любым из трёх изученных способов.','O‘rganilgan uch usuldan biri bilan savol tuzing.']
  }[form];
  const subject = person === 'je' && requiresElision(forms.verb) ? 'j’___' : person + ' ___';
  const title = form === 'verb' ? subject + ' ' + OBJECTS[entry.verb] + '.' :
    form === 'affirmative' ? person + ' + ' + entry.verb + ' + ' + OBJECTS[entry.verb] : forms.affirmative;
  return {
    id:['present',entry.verb,person,form].join('-'), title, fr:true, promptFr:true,
    label:instruction, note:entry.verb + ' · ' + person, accepted:variants[form],
    elision:true, negative:form==='negative', question:['question','open','inversion'].includes(form),
    rule:rule || (form==='negative' ?
      ['В письменном отрицании нужны ne или n’ и pas.','Yozma inkor shaklida ne yoki n’ va pas kerak.'] : undefined),
    solution:form==='verb' ? forms.affirmative : variants[form][0]
  };
}

function reversePrompt(entry) {
  const tag = tagFor(entry);
  const plain = translation(entry);
  return {plain, tag};
}

function lexExercise(entry, toFrench) {
  const {plain,tag} = reversePrompt(entry);
  const direct = variants(entry.fr);
  const article = direct.every(text => /^(?:le |la |les |l[’']|un |une |des )/i.test(text));
  const answers = toFrench ? [...direct] : entry.meanings.flatMap(meaning => choices(meaning[lang]));
  if (!toFrench) answers.push(...entry.meanings.map(item => item[lang]));
  if (toFrench) {
    const labels = new Set(entry.meanings.flatMap(meaning => choices(meaning[lang])).map(normalizeSpelling));
    // Only accept dictionary synonyms when the prompt supplies no distinction.
    for (const candidate of entries) {
      if (candidate === entry || !candidate.meanings.some(meaning => normalizeSpelling(meaning[lang]) === normalizeSpelling(plain))) continue;
      const candidateForms = variants(candidate.fr);
      const expectedArticle = article && direct.every(value => /^(?:le |la |les |l[’'])/i.test(value)) ? 'def' : article ? 'indef' : null;
      const wordForms = candidateForms.filter(value =>
        expectedArticle === 'def' ? /^(?:le |la |les |l[’'])/i.test(value) :
        expectedArticle === 'indef' ? /^(?:un |une |des )/i.test(value) : true);
      if (labels.has(normalizeSpelling(candidate.meanings[0][lang])) || plain === candidate.meanings[0][lang]) answers.push(...wordForms);
    }
  }
  const definite = article && direct.every(value => /^(?:le |la |les |l[’'])/i.test(value));
  const indefinite = article && direct.every(value => /^(?:un |une |des )/i.test(value));
  if (toFrench) {
    const synonyms = {
      'pas loin de':['près de'], 'près de':['pas loin de'],
      'un endroit touristique':['un lieu touristique'],
      'un lieu touristique':['un endroit touristique']
    };
    answers.push(...(synonyms[entry.fr.toLowerCase()] || []));
  }
  const label = !toFrench ?
    ['Напиши перевод на русский.','O‘zbekcha tarjimasini yozing.'] :
    definite ? ['Напиши по-французски с определённым артиклем.','Fransuzcha aniq artikl bilan yozing.'] :
    indefinite ? ['Напиши по-французски с неопределённым артиклем.','Fransuzcha noaniq artikl bilan yozing.'] :
    ['Напиши по-французски.','Fransuzcha yozing.'];
  return {id:entry.id + '-' + (toFrench?'fr':lang), entry, title:toFrench?plain:entry.fr,
    note:tag, fr:toFrench,promptFr:!toFrench, label, article, elision:true,
    accepted:[...new Set(answers)], solution:toFrench?entry.fr:plain};
}

const DICTATION = [
  ['one','J’habite dans le centre-ville.','Я живу в центре города.','Men shahar markazida yashayman.'],
  ['two','Nous commençons le cours.','Мы начинаем урок.','Biz darsni boshlaymiz.'],
  ['three','Je n’écoute pas la radio.','Я не слушаю радио.','Men radio tinglamayman.'],
  ['four','La cuisine est équipée.','Кухня оборудована.','Oshxona jihozlangan.'],
  ['five','Elle est allée au marché.','Она сходила на рынок.','U bozorga bordi.'],
  ['six','Les enfants jouent aux échecs.','Дети играют в шахматы.','Bolalar shaxmat o‘ynayapti.'],
  ['seven','Nous voyageons souvent.','Мы часто путешествуем.','Biz tez-tez sayohat qilamiz.'],
  ['eight','Il a écrit une annonce.','Он написал объявление.','U e’lon yozdi.'],
  ['nine','Elles sont parties hier.','Они уехали вчера (о двух женщинах).','Ular kecha ketishdi (ayollar haqida).'],
  ['ten','C’est une belle maison.','Это красивый дом.','Bu chiroyli uy.'],
  ['only-child','Je suis enfant unique.','Я единственный ребёнок в семье.','Men oiladagi yagona farzandman.'],
  ['family','Ma sœur est étudiante. Nous passons du temps ensemble.','Моя сестра студентка. Мы проводим время вместе.','Singlim talaba. Biz birga vaqt o‘tkazamiz.'],
  ['apartment','C’est un bel appartement à côté du marché. La cuisine est équipée.','Это красивая квартира рядом с рынком. Кухня оборудована.','Bu bozor yonidagi chiroyli kvartira. Oshxona jihozlangan.'],
  ['visit','Il est bien situé.','Он удачно расположен.','U qulay joyda joylashgan.']
];

function selectedUnits() {
  return [...new Set([...selected].map(id => Number((FR_LEGACY_LESSONS[id] || id).split('.')[0])).filter(unit => unit >= 1 && unit <= 8))];
}

const DICTATION_LESSONS = {
  one:'3.2', two:'5.1', three:'1.3', four:'3.1', five:'6.3', six:'4.1', seven:'2.1',
  eight:'6.3', nine:'6.3', ten:'3.1', 'only-child':'4.2', family:'4.2', apartment:'3.1', visit:'3.1'
};

function dictationPool(includeLegacy = false) {
  const activeLessons = new Set(selectedEntries().flatMap(entry => entry.lessons.filter(lesson => selected.has(lesson))));
  for (const section of selected) if (FR_LEGACY_LESSONS[section]) activeLessons.add(FR_LEGACY_LESSONS[section]);
  if ([...selected].some(id => id.startsWith('home-'))) activeLessons.add('3.1');
  const phrases = new Map(FR_LEXICON.filter(row => row[6] && (includeLegacy || activeLessons.has(row[0])))
    .map(([lesson,word,,,,,example]) => [example,{id:'dictation-context:'+lesson+':'+word,fr:true,clip:example,accepted:[example]}]));
  for (const [id,fr,ru,uz] of DICTATION) {
    if (!includeLegacy && !activeLessons.has(DICTATION_LESSONS[id])) continue;
    phrases.set(fr,{id:'dictation-'+id,fr:true,clip:fr,accepted:[fr],transcripts:[ru,uz]});
  }
  return [...phrases.values()].map(item => ({...item, title:'', elision:true, question:item.clip.endsWith('?'),
    label:['Прослушай и запиши предложение.','Gapni tinglab, yozing.']}));
}

let grammarQuery = '';
const grammarChoiceKey = PREFIX + 'grammar-choice:v1';
const savedGrammarChoice = storage.read(grammarChoiceKey,null);
const grammarTopics = [...new Set(FR_UNIT_EXERCISES.map(item=>item.topic[0]))].map(id=>{
  const tasks = FR_UNIT_EXERCISES.filter(item=>item.topic[0]===id);
  return {id,unit:tasks[0].unit,labels:tasks[0].topic,tasks};
});
let grammarFilter = 0;
let grammarTopicsOpen = false;
let grammarStyle = savedGrammarChoice?.style==='mixed' ? 'mixed' : 'single';
let grammarPicked = new Set((Array.isArray(savedGrammarChoice?.topics) ? savedGrammarChoice.topics : [savedGrammarChoice?.topic])
  .filter(id=>grammarTopics.some(topic=>topic.id===id)));

function saveGrammarChoice() {
  storage.write(grammarChoiceKey,{style:grammarStyle,topics:[...grammarPicked]});
}

function grammarPool() {
  return grammarTopics.filter(topic=>grammarPicked.has(topic.id)).flatMap(topic=>topic.tasks);
}

function filteredGrammarTopics() {
  const query = searchSpelling(grammarQuery);
  return grammarTopics.filter(({unit,labels})=>(!grammarFilter || unit===grammarFilter) &&
    [...labels,'Dossier '+unit,t('Юнит ','Yunit ')+unit].some(label=>searchSpelling(label).includes(query)));
}

function grammarTiles() {
  const topics = filteredGrammarTopics().sort((a,b)=>Number(grammarPicked.has(b.id))-Number(grammarPicked.has(a.id)));
  return topics.length ? topics.map(({id,unit,labels,tasks})=>{
    const active = grammarPicked.has(id);
    return '<button type="button" class="tile" data-action="grammar-pick" data-id="'+esc(id)+'" aria-pressed="'+active+
      '"><span class="tile-symbol" aria-hidden="true">'+unit+'</span><span><small class="meta grammar-unit-label">'+
      t('Юнит ','Yunit ')+unit+'</small><span class="tile-title">'+esc(t(labels[1],labels[2]))+
      '</span><small lang="fr">'+esc(labels[0])+'</small><small class="meta">'+t('Заданий: ','Mashqlar: ')+tasks.length+
      '</small></span><span class="tick" aria-hidden="true">'+(active?'✓':'')+'</span></button>';
  }).join(''):'<p class="section-note">'+t('Темы не найдены.','Mavzular topilmadi.')+'</p>';
}

function exercisePool(restoring = false) {
  if (mode==='units') return restoring ? FR_UNIT_EXERCISES : grammarPool();
  if (mode==='writing') return selectedEntries().map(e => lexExercise(e,settings.direction==='to-fr'));
  if (mode==='present') {
    const matching = COURSE.present.filter(e => settings.verb==='all' || settings.verb===e.verb);
    const people = settings.person==='all' ? PERSONS : [settings.person];
    const forms = settings.form==='mixed' ? ['affirmative','negative','question'] : [settings.form];
    return matching.flatMap(entry=>people.flatMap(person=>forms.filter(form=>form!=='inversion'||person!=='je')
      .map(form=>presentQuestion(entry, person, form))));
  }
  if (mode==='past') {
    const list = COURSE.past.filter(e => (settings.verb==='all'||e.verb===settings.verb) && (settings.pastAux==='all'||e.aux===settings.pastAux));
    const form = settings.pastForm;
    const subjects = PAST_SUBJECTS.filter(subject => settings.person==='all' || subject.person===settings.person);
    const forms = form==='mixed' ? ['full','negative'] : [form];
    const questions = list.flatMap(entry => {
      if (form==='participle') return [pastExercise(entry,PAST_SUBJECTS[0],form)];
      if (form==='agreement' && entry.aux!=='être') return [];
      return subjects.flatMap(subject => forms.map(type => pastExercise(entry,subject,type)));
    });
    return [...new Map(questions.map(question => [question.id,question])).values()];
  }
  if (mode==='dictation') return dictationPool(restoring);
  return mode==='context' ? CONTEXT_EXERCISES : CONTEXT_EXERCISES.filter(item=>item.group===mode);
}

function itemsFromIds(pool, ids, idFor) {
  if (!Array.isArray(ids) || ids.length>pool.length || new Set(ids).size!==ids.length) return null;
  const index = new Map(pool.map(item => [idFor(item),item]));
  const items = ids.map(id => index.get(id));
  return items.every(Boolean) ? items : null;
}

const questionId = item => item.entry?.id || item.id;

function savePractice() {
  let run = null;
  if (practice) {
    const position = {index:practice.index,replies:practice.replies};
    run = {ids:practice.queue.map(questionId),position};
    if (mode==='units') run.topicsOpen = grammarTopicsOpen;
    if (mode==='writing') {
      practice.languageSessions.set(lang,position);
      run.languageSessions = Object.fromEntries(practice.languageSessions);
    }
  }
  storage.write(practiceKey(mode),{settings,run,selection:mode==='writing' ? selectionId() : null});
}

function restorePosition(saved, length, fallbackIndex = 0) {
  const index = Number.isInteger(saved?.index) && saved.index>=0 && saved.index<=length ? saved.index : fallbackIndex;
  const replies = Array.isArray(saved?.replies) ? saved.replies.slice(0,length).map(reply => {
    if (!reply || typeof reply!=='object') return null;
    return {
      draft:typeof reply.draft==='string' ? reply.draft : '',
      feedback:Object.hasOwn(MESSAGES,reply.feedback) ? reply.feedback : null,
      attempts:Number.isSafeInteger(reply.attempts) && reply.attempts>0 ? reply.attempts : 0,
      firstCorrect:reply.firstCorrect===true,correct:reply.correct===true,shown:reply.shown===true,
      hintUsed:reply.hintUsed===true,heard:reply.heard===true,grammarDone:reply.grammarDone===true,
      ruleOpen:reply.ruleOpen===true
    };
  }) : [];
  return {index,replies};
}

function restorePractice() {
  const legacy = scopedVerb ? storage.read(PREFIX + 'practice:v1:' + mode,null) : null;
  const saved = storage.read(practiceKey(mode),null) || (legacy?.settings?.verb===scopedVerb ? legacy : null);
  const options = {
    direction:['to-fr','from-fr'],
    verb:['all',...(mode==='past'?COURSE.past:COURSE.present).map(entry => entry.verb)],
    person:['all',...PERSONS], form:Object.keys(FORMS), pastAux:['all','être','avoir'], pastForm:Object.keys(PAST_FORMS)
  };
  settings = {...defaultSettings};
  settings.amount = HanyuCourse.normalizePracticeAmount(saved?.settings?.amount,defaultSettings.amount);
  for (const [key,values] of Object.entries(options)) {
    if (values.includes(saved?.settings?.[key])) settings[key] = saved.settings[key];
  }
  if (scopedVerb) {
    settings.verb = scopedVerb;
    settings.pastAux = 'all';
  }
  practice = null;
  const run = saved?.run;
  if (mode==='units') grammarTopicsOpen = run?.topicsOpen===true;
  if (!Array.isArray(run?.ids) || !run.ids.length || (mode==='writing' && saved.selection!==selectionId())) return;
  const queue = itemsFromIds(exercisePool(true),run.ids,questionId);
  if (!queue) return;
  const position = restorePosition(run.position,queue.length);
  const languageSessions = new Map();
  if (mode==='writing') {
    for (const language of ['ru','uz']) {
      if (run.languageSessions?.[language]) languageSessions.set(language,restorePosition(run.languageSessions[language],queue.length));
    }
  }
  const current = mode==='writing' ? languageSessions.get(lang) || {index:Math.min(position.index,queue.length-1),replies:[]} : position;
  practice = {queue,...current,languageSessions};
}

function availableExercises() {
  const pool = exercisePool();
  return mode==='dictation' && !hasFrenchVoice() ? pool.filter(item => recordingFor(item.clip)) : pool;
}

function practiceStart(items) {
  updateVoices();
  let queue = items;
  if (!queue && mode==='units') {
    const pool = grammarPool();
    const units = [...new Set(pool.map(item=>item.unit))];
    const amount = grammarStyle==='single' ? pool.length : Number(settings.amount);
    if (!units.length || !Number.isSafeInteger(amount) || amount < 1) {
      soundStatus = t('Выбери юниты и укажи общее число заданий.','Dossyelarni tanlang va topshiriqlar sonini kiriting.');
      return false;
    }
    const result = frenchGrammarRound(pool,units,amount,shuffle);
    if (result.shortages.length) {
      const details = result.shortages.map(({unit,quota,available}) => 'Dossier '+unit+' ('+available+'/'+quota+')').join(', ');
      soundStatus = t('Не хватает уникальных заданий: ','Noyob mashqlar yetarli emas: ')+details+'. '+
        t('Уменьши количество или измени выбор.','Sonini kamaytiring yoki tanlovni o‘zgartiring.');
      return false;
    }
    queue = result.queue;
  }
  if (!queue) {
    const pool = availableExercises();
    queue = shuffle(pool).slice(0,HanyuCourse.practiceCount(settings.amount,pool.length));
  }
  if (!queue.length) {
    if (mode==='dictation') soundStatus = t('Записи для диктанта недоступны. Попробуй письменное упражнение.','Diktant audiolari mavjud emas. Yozma mashqni sinab ko‘r.');
    return false;
  }
  practice = {queue,index:0,replies:[],languageSessions:new Map()};
  if (mode==='units') grammarTopicsOpen = false;
  savePractice();
  return true;
}

function selectField(name,title,options) {
  return '<label class="field"><span>' + esc(title) + '</span><select name="' + name + '" data-setting="' + name + '"' +
    (scopedVerb && ['verb','pastAux'].includes(name) ? ' disabled' : '') + '>' +
    options.map(([value,label])=>'<option value="' + esc(value) + '"' + (settings[name]===value?' selected':'') + '>' +
      esc(label) + '</option>').join('') + '</select></label>';
}

function grammarQuotaSummary(amount) {
  const pool = grammarPool();
  const units = [...new Set(pool.map(item=>item.unit))];
  const groups = frenchGrammarQuotas(pool,units,Number(amount));
  if (!groups.length) return '';
  const counts = groups.map(({unit,quota})=>t('Юнит ','Yunit ')+unit+' — '+quota).join(' · ');
  const shortages = groups.filter(({items,quota})=>items.length<quota)
    .map(({unit,items,quota})=>t('Юнит ','Yunit ')+unit+' ('+items.length+'/'+quota+')');
  return shortages.length ? counts+'. '+t('Не хватает заданий: ','Mashqlar yetarli emas: ')+shortages.join(', ')+'.' : counts;
}

function unitGrammarOptions() {
  const selected = grammarPool();
  const styles = [['single',t('По теме','Mavzu bo‘yicha')],['mixed',t('Перемешанный','Aralash')]];
  return '<section class="grammar fr-grammar"><div class="bar"><div class="choices grammar-modes" role="group" aria-label="'+
    t('Режим грамматики','Grammatika rejimi')+'">'+styles.map(([id,label])=>actionButton(label,'grammar-mode','',
    'data-id="'+id+'" aria-pressed="'+(grammarStyle===id)+'"')).join('')+'</div>'+
    (grammarTopicsOpen && practice && practice.index<practice.queue.length ?
      actionButton(t('Продолжить задания','Mashqlarni davom ettirish'),'grammar-resume','secondary'):'')+
    '</div><div class="controls grammar-filters">'+
    '<label>'+t('Юнит','Yunit')+'<select id="grammar-unit"><option value="0">'+t('Все юниты','Barcha yunitlar')+
    '</option>'+FR_DOSSIERS.map(([,ru,uz],index)=>'<option value="'+(index+1)+'"'+(grammarFilter===index+1?' selected':'')+
      '>'+(index+1)+' · '+esc(t(ru,uz))+'</option>').join('')+'</select></label><label>'+
    t('Поиск по юниту или теме','Yunit yoki mavzu bo‘yicha izlash')+'<input type="search" autocomplete="off" id="grammar-query" value="'+
    esc(grammarQuery)+'" placeholder="'+t('Например, артикли','Masalan, artikllar')+'"></label></div>'+
    (grammarStyle==='mixed'?'<div class="bar">'+actionButton(t('Выбрать все','Barchasini tanlash'),'grammar-all','secondary')+
      actionButton(t('Снять выбор','Tanlovni bekor qilish'),'grammar-clear','secondary')+'</div>':
      grammarFilter?'<div class="bar">'+actionButton(t('Все задания юнита','Yunitdagi barcha mashqlar'),'grammar-all-unit','secondary')+'</div>':'')+
    '<div class="tile-grid grammar-topics" id="grammar-topics">'+grammarTiles()+'</div><div class="selection">'+
    '<p class="meta" role="status">'+t('Выбрано тем: ','Tanlangan mavzular: ')+grammarPicked.size+' · '+
    t('Заданий: ','Mashqlar: ')+selected.length+'</p>'+
    (grammarStyle==='mixed'?'<label class="grammar-limit">'+t('Всего заданий','Jami mashqlar')+
      '<input id="practice-amount" type="number" min="1" step="1" inputmode="numeric" aria-describedby="grammar-quotas" value="'+
      esc(settings.amount)+'"></label><p class="meta" id="grammar-quotas" role="status">'+esc(grammarQuotaSummary(settings.amount))+'</p>':'')+
    soundRegion()+actionButton(t('Начать задания','Mashqlarni boshlash'),'start-practice','primary',selected.length?'':'disabled')+'</div></section>';
}

function practiceOptions() {
  if (mode==='units') return unitGrammarOptions();
  const all = t('Все','Hammasi');
  const fields = [];
  if (mode==='writing') fields.push(selectField('direction',t('Направление','Yo‘nalish'),[
    ['to-fr',lang.toUpperCase()+' → FR'],['from-fr','FR → '+lang.toUpperCase()]
  ]));
  if (mode==='present'||mode==='past') {
    const list = mode==='present'?COURSE.present:COURSE.past.filter(e=>settings.pastAux==='all'||e.aux===settings.pastAux);
    if (mode==='past') fields.push(selectField('pastAux',t('Вспомогательный','Yordamchi fe’l'),[['all',all],['être','être'],['avoir','avoir']]));
    fields.push(selectField('verb',t('Глагол','Fe’l'),[['all',all],...list.map(e=>[e.verb,e.verb])]));
    const options = mode==='present' ? FORMS : PAST_FORMS;
    fields.push(selectField(mode==='present'?'form':'pastForm',t('Что написать','Nimani yozish'),Object.entries(options).map(([k,v])=>[k,tr(v)])));
    if (mode==='present'||settings.pastForm!=='participle') {
      fields.push(selectField('person',t('Лицо','Shaxs'),[['all',all],...PERSONS.map(p=>[p,p])]));
    }
  }
  fields.push(HanyuCourse.practiceAmount('practice-amount',settings.amount));
  const empty = ['writing','dictation'].includes(mode) && !selectedEntries().length;
  const inversionJe = mode==='present' && settings.form==='inversion' && settings.person==='je';
  const agreementAvoir = mode==='past' && settings.pastForm==='agreement' && (
    settings.pastAux==='avoir' || COURSE.past.some(e=>e.verb===settings.verb&&e.aux==='avoir'));
  const missingDictation = mode==='dictation' && !hasFrenchVoice() && !dictationPool().some(item => recordingFor(item.clip));
  const notice = empty ? t('Сначала выбери темы.','Avval mavzularni tanlang.') : inversionJe ?
    t('Для je выбери вопрос с est-ce que.','Je bilan est-ce que shaklini tanlang.') : agreementAvoir ?
    t('Для этого упражнения выбери être.','Bu mashqda être ni tanlang.') : missingDictation ?
    t('Записи для диктанта недоступны.','Diktant audiolari mavjud emas.') : '';
  const available = availableExercises().length;
  const count = HanyuCourse.practiceAmountCount('practice-amount',settings.amount,available);
  const contextFilters = (mode==='context'||Object.hasOwn(CONTEXT_MODES,mode)) ?
    '<nav class="practice-modes" aria-label="'+t('Тема грамматики','Grammatika mavzusi')+'">'+
    Object.entries({context:['Все темы','Barcha mavzular'],...CONTEXT_MODES})
      .map(([id,label])=>anchor('practice/'+id,tr(label),mode===id)).join('')+'</nav>' : '';
  return '<section class="box practice-setup">' + contextFilters + (['writing','dictation'].includes(mode)?'<p class="practice-scope">'+esc(selectionSummary())+' · <a href="#topics">'+
    t('Изменить темы','Mavzularni o‘zgartirish')+'</a></p>':'') + '<div class="practice-fields">'+fields.join('')+'</div>'+
    '<p class="detail" role="status">'+t('Заданий: ','Mashqlar: ')+count+' / '+available+'</p>'+
    (notice?'<p class="detail">'+esc(notice)+'</p>':'')+
    '<div>'+
    actionButton(t('Начать','Boshlash'),'start-practice','primary',notice||!available?'disabled':'')+'</div>'+soundRegion()+'</section>';
}

function resultPage() {
  const labels = {
    first:['С первого раза','Birinchi urinishda'], corrected:['После исправления','Tuzatishdan so‘ng'],
    hint:['С подсказкой','Yordam bilan'], shown:['Ответ раскрыт','Javob ko‘rsatildi'],
    wrong:['С ошибкой','Xato bilan'], skipped:['Пропущено','O‘tkazib yuborildi']
  };
  const rows = practice.queue.map((item,index) => {
    const reply = practice.replies[index];
    const state = reply?.shown ? 'shown' : reply?.hintUsed ? 'hint' : reply?.firstCorrect ? 'first' :
      reply?.correct ? 'corrected' : reply?.attempts ? 'wrong' : 'skipped';
    return {item,reply,state};
  });
  const totals = Object.entries(labels).map(([id,label])=>'<dt>'+tr(label)+'</dt><dd>'+
    rows.filter(row=>row.state===id).length+'</dd>').join('');
  const needsReview = rows.filter(row=>row.state!=='first');
  const retryable = rows.filter(({reply}) => needsRetry(reply));
  const review = needsReview.map(({item,reply,state})=>'<li><strong>'+esc(item.title||tr(item.label))+
    '</strong> · '+tr(labels[state])+'<p>'+t('Твой ответ','Javobingiz')+' · '+esc(reply?.draft||'—')+'</p><p>'+
    t('Образец','Namuna')+' · '+esc(item.solution||item.accepted[0])+'</p>'+
    (item.rule?'<p class="detail">'+esc(tr(item.rule))+'</p>':'')+'</li>').join('');
  return '<section class="box stack"><h2>'+t('Результат','Natija')+'</h2><dl class="summary">'+totals+'</dl>'+
    (review?'<details><summary>'+t('Разбор заданий','Mashqlar tahlili')+'</summary><ol>'+review+'</ol></details>':'')+'<div class="row">'+
    actionButton(t('Назад','Oldingi'),'previous-question','secondary')+
    (retryable.length?actionButton(mode==='dictation' ? t('Повторить ошибки','Xatolarni takrorlash') : t('Повторить задания','Mashqlarni takrorlash'),'retry','primary'):'')+
    actionButton(t('Новый раунд','Yangi davra'),'new-round','primary')+
    (mode==='units' ? actionButton(t('К темам','Mavzularga'),'grammar-back','secondary') :
      actionButton(t('Настроить практику','Mashqni sozlash'),'practice-settings')+
      '<a href="#topics">'+t('Выбрать темы','Mavzularni tanlash')+'</a>')+'</div></section>';
}

function grammarQuestionPage(item, reply, last) {
  const unit = FR_DOSSIERS[item.unit-1];
  const done = reply?.grammarDone || reply?.correct || reply?.shown;
  const rule = esc(tr(item.rule));
  const choices = item.kind==='choice';
  const options = choices ? frenchGrammarChoices(item).map(option=>{
    const right = done && item.accepted.includes(option);
    const wrong = done && !right && reply.draft===option;
    return actionButton(option,'grammar-answer','secondary','lang="fr" data-text="'+esc(option)+'"'+
      (done?' disabled':'')+(right?' data-graded="right"':wrong?' data-graded="wrong"':''));
  }).join('') : '';
  const response = choices ? '<div class="options grammar-options" role="group" aria-label="'+
    t('Варианты ответа','Javob variantlari')+'">'+options+'</div>' :
    '<form id="grammar-write"><label class="grammar-input-label" for="grammar-answer-text">'+t('Твой ответ','Javobingiz')+'</label>'+
    '<input class="grammar-answer" id="grammar-answer-text" name="answer" type="text" lang="fr" value="'+esc(reply?.draft || '')+
    '" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="160"'+(done?' readonly':' required')+'>'+
    (done?'':'<button class="primary" type="submit">'+t('Проверить','Tekshirish')+'</button>')+'</form>';
  const status = reply?.correct ? t('Верно','To‘g‘ri') : reply?.attempts ?
    t('Правильный ответ','To‘g‘ri javob') : t('Пропущено','O‘tkazildi');
  return '<div class="grammar fr-grammar grammar-quiz"><div class="row fr-grammar-round" id="grammar-round" tabindex="-1"><div>'+
    '<strong class="grammar-quiz-unit">'+t('Юнит ','Yunit ')+item.unit+' · '+esc(t(unit[1],unit[2]))+
    '</strong><p class="meta">'+esc(t(item.topic[1],item.topic[2]))+'</p></div>'+
    actionButton(t('К темам','Mavzularga'),'grammar-back','secondary')+'</div>'+
    '<p class="meta">'+(practice.index+1)+' '+t('из','/ ')+' '+practice.queue.length+'</p>'+
    '<progress class="progress" max="'+practice.queue.length+'" value="'+(practice.index+(done?1:0))+
    '" aria-label="'+t('Выполнено заданий','Bajarilgan mashqlar')+'"></progress>'+
    '<section class="box surface grammar-question"><h2>'+(choices?t('Выбери ответ','Javobni tanla'):t('Введи ответ','Javobni yoz'))+'</h2>'+
    '<p class="grammar-cue">'+esc(tr(item.label))+'</p><p class="prompt grammar-prompt" lang="fr">'+esc(item.title)+'</p>'+
    response+
    (done ? '<div class="grammar-feedback'+(reply.correct?'':' not-yet')+'" id="grammar-feedback" role="status" tabindex="-1"><strong>'+
      status+'</strong><p lang="fr" class="grammar-solution">'+esc(item.solution)+'</p><p>'+rule+'</p></div>'+
      actionButton(last?t('Посмотреть итог','Natijani ko‘rish'):t('Следующее задание','Keyingi mashq'),'next-question','primary','id="next"') :
      actionButton(t('Пропустить','O‘tkazib yuborish'),'grammar-skip','secondary'))+
    '</section><details class="box surface grammar-rule" id="grammar-rule"'+(reply?.ruleOpen?' open':'')+'>'+
    '<summary>'+t('Правило','Qoida')+'</summary><p>'+rule+'</p></details></div>';
}

function questionPage() {
  const item = practice.queue[practice.index];
  const reply = practice.replies[practice.index];
  const last = practice.index === practice.queue.length - 1;
  if (mode==='units') return grammarQuestionPage(item,reply,last);
  const hint = mode==='dictation' ? null : item.transcripts || CONTEXT_HINTS[item.group];
  const detail = hint ? (reply?.hintUsed ? '<p class="detail">'+esc(tr(hint))+'</p>' :
    !reply?.correct && !reply?.shown ? actionButton(t('Подсказка','Yordam'),'practice-hint','text-button') : '') : '';
  return '<section class="box stack"><div class="row"><p class="detail">'+(practice.index+1)+' / '+practice.queue.length+
    (item.note?' · '+esc(item.note):'')+'</p>'+actionButton(t('Новая попытка','Yangi urinish'),'practice-settings','text-button')+'</div>'+
    '<progress class="progress" max="'+practice.queue.length+'" value="'+practice.index+'" aria-label="'+t('Ход практики','Mashq jarayoni')+'"></progress>'+
    '<p id="instruction">'+esc(tr(item.label))+'</p>'+(item.title?'<p class="prompt"'+(item.promptFr||!item.entry?' lang="fr"':'')+'>'+
      esc(item.title)+'</p>':'')+
    (item.hint?'<p class="detail" id="question-context">'+esc(tr(item.hint))+'</p>':'')+
    (item.clip ? '<div>' + actionButton(reply?.heard ? t('Послушать ещё раз','Yana tinglash') : t('Прослушать','Tinglash'),'dictation-audio','secondary',
      'data-text="' + esc(item.clip) + '"') + '</div>' : '')+detail+
    '<form id="answer-form" class="answer-form" novalidate><label class="field"><span>'+t('Твой ответ','Javobingiz')+
    '</span><input id="answer" type="text" lang="'+(item.fr?'fr':lang)+'" value="'+esc(reply?.draft || '')+
    '" aria-describedby="instruction '+(item.hint?'question-context ':'')+'feedback" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"></label>'+
    (mode==='dictation' ? frenchKeys() : '')+
    '<div id="feedback" class="feedback" role="status" aria-live="polite"></div><div class="row answer-actions"><button class="primary" id="check" type="submit">'+
    t('Проверить','Tekshirish')+'</button>'+actionButton(t('Показать ответ','Javobni ko‘rish'),'reveal','text-button','id="reveal"')+
    '</div></form><div class="row">'+
    actionButton(t('Назад','Oldingi'),'previous-question','secondary',practice.index===0 ? 'disabled' : '')+
    actionButton(last ? t('Результат','Natija') : t('Вперёд','Keyingi'),'next-question','secondary','id="next"')+
    '</div>'+soundRegion()+'</section>';
}

function frenchKeys() {
  const characters = new Set('éèêçœàù');
  for (const item of practice.queue) for (const char of item.clip.toLowerCase()) {
    if (/[àâäæçéèêëîïôöœùûüÿ]/u.test(char)) characters.add(char);
  }
  return '<div class="row french-keys">'+[...characters,'’'].map(char =>
    actionButton(char,'insert-letter','secondary','data-text="'+esc(char)+'"')).join('')+'</div>';
}

function needsRetry(reply) {
  return mode==='dictation' ? Boolean(reply?.attempts && !reply.firstCorrect) : !reply?.firstCorrect;
}

function practicePage() {
  const activeMode = Object.hasOwn(CONTEXT_MODES,mode) ? 'context' : mode;
  const tabs = Object.entries(MODES).filter(([id]) => !['writing','dictation'].includes(id)).map(([id,label])=>anchor(id==='writing'?'practice':'practice/'+id,tr(label),activeMode===id)).join('');
  const body = practice && !(mode==='units' && grammarTopicsOpen) ?
    (practice.index===practice.queue.length ? resultPage() : questionPage()) : practiceOptions();
  return '<section class="practice stack">'+(['dictation','writing','units'].includes(mode) ? '' : '<nav class="practice-modes" aria-label="'+
    t('Тип практики','Mashq turi')+'">'+tabs+'</nav>')+body+'</section>';
}

function dictionaryResults() {
  const scope = dictFilter==='selected' ? selectedEntries() : bookEntries;
  const words = HanyuCourse.rankedDictionary(scope, wordQuery,
    entry => [entry.fr,...entry.meanings.flatMap(row=>[row.ru,row.uz])], searchSpelling);
  const count = $('word-results');
  if (count) count.textContent = t('Найдено: ','Topildi: ') + words.length;
  const empty = '<div class="muted">'+t('Слова не найдены.','So‘zlar topilmadi.')+'</div>';
  return words.length ? words.map(entry=>{
    const example = lexicalExample(entry);
    const verb = entry.fr.toLowerCase();
    const grammar = [COURSE.present.some(e=>e.verb===verb)?'present':'', COURSE.past.some(e=>e.verb===verb)?'past':'']
      .filter(Boolean).map(where=>'<a href="#practice/'+where+'/'+encodeURIComponent(verb)+'" lang="fr">'+tr(MODES[where])+'</a>').join(' · ');
    const mark = progress[entry.id]==='hard' ? t('↺ Ещё учу','↺ Hali o‘rganyapman') :
      progress[entry.id]==='known' ? t('✓ Помню','✓ Esimda') : '';
    return '<div class="word"><div><span lang="fr" class="word-hanzi">'+esc(entry.fr)+'</span>' +
      (grammar?'<p>'+grammar+'</p>':'')+'</div><div><p class="word-ru">'+esc(translation(entry))+'</p>'+
      (example?'<p lang="fr" class="detail">'+esc(example)+'</p>':'')+
      (mark?'<p class="word-mark">'+esc(mark)+'</p>':'')+'</div>'+
      actionButton('♪','sound','','data-text="'+esc(entry.fr)+'" aria-label="'+
        esc(t('Прослушать '+entry.fr,entry.fr+' talaffuzini tinglash'))+'"')+'</div>';
  }).join('') : empty;
}

function dictionaryPage() {
  const units = selectedUnits();
  const label = dictFilter==='all' || units.length===8 ? t('Все юниты','Barcha yunitlar') :
    (units.length===1 ? t('Юнит ','Yunit ') : t('Юниты: ','Yunitlar: '))+units.join(', ');
  return '<section class="dictionary fr-dictionary"><label class="search"><span aria-hidden="true">⌕</span>'+
    '<input type="search" id="word-query" autocomplete="off" aria-label="'+t('Поиск слова','So‘z qidirish')+
    '" value="'+esc(wordQuery)+'" placeholder="'+t('Французское слово или перевод','Fransuzcha so‘z yoki tarjima')+
    '"></label>'+actionButton(label+' ⌄','dictionary-lessons','dictionary-unit')+
    '<p class="muted" id="word-results" role="status"></p>'+soundRegion()+'<div id="word-list"></div></section>';
}

function renderHints() {
  const examples = ORIGINAL_EXAMPLES.map(([title,fr,ru,uz])=>'<div><h3 lang="fr">'+esc(title)+'</h3><p lang="fr">'+esc(fr)+'</p><p class="detail">'+
    esc(t(ru,uz))+'</p>'+sound(fr)+'</div>').join('');
  const notes = [
    ['В vous сочетание ou даёт звук [u], а в beau eau звучит как [o]. В voir буквы oi передают [wa].',
     'Vous so‘zida ou [u], beau so‘zida eau [o], voir so‘zida esa oi [wa] kabi aytiladi.'],
    ['В enfant есть носовой гласный. В les enfants слышится связка [z]. Окончание -ent у ils parlent обычно не произносится.',
     'Enfant so‘zida burun unlisi bor. Les enfants birikmasida [z] bog‘lanishi eshitiladi. Ils parlent shaklidagi -ent odatda talaffuz qilinmaydi.'],
    ['У le père и la mère артикль показывает род. В l’entrée артикль сокращён, поэтому род полезно учить отдельно. Tu обычно обращено к одному знакомому, vous — к нескольким людям или вежливо к одному.',
     'Le père va la mère birikmalarida artikl rodni ko‘rsatadi. L’entrée da artikl qisqargan, rodni alohida yodlang. Tu odatda bir tanish kishiga, vous esa bir necha kishiga yoki bir kishiga hurmat bilan aytiladi.'],
    ['J’habite, je n’habite pas и est-ce qu’elle habite используют апостроф. После être профессия в простом представлении обычно идёт без артикля: elle est médecin.',
     'J’habite, je n’habite pas va est-ce qu’elle habite apostrof bilan yoziladi. Oddiy tanishtirishda être dan keyin kasb odatda artiklsiz keladi: elle est médecin.']
  ].map(pair=>'<p>'+esc(tr(pair))+'</p>').join('');
  return '<details class="box hint-list"><summary>'+t('Памятка по чтению и грамматике','Talaffuz va grammatika bo‘yicha eslatma')+
    '</summary>'+notes+'</details><details class="box stack"><summary>'+t('Дополнительные учебные примеры','Qo‘shimcha mashq misollari')+
    '</summary><div class="stack">'+examples+'</div>'+'</details>';
}

function render() {
  document.documentElement.lang = lang;
  document.title = t('LingUWED — Карточки французского', 'LingUWED — Fransuz tili kartochkalari');
  for (const button of document.querySelectorAll('[data-lang]')) button.setAttribute('aria-pressed',button.dataset.lang===lang);
  const headings = {
    topics:[HanyuCourse.labels.units,['Можно повторять одну тему или смешать несколько.','Bir yoki bir nechta mavzuni takrorlash mumkin.']],
    cards:[VIEWS.cards,[selectionSummary(),selectionSummary()]],
    grammar:[VIEWS.grammar,['Введи ответ и проверь себя.','Javobni yozib, tekshir.']],
    dictation:[VIEWS.dictation,['Слушай и записывай по-французски.','Tinglang va fransuzcha yozing.']],
    dictionary:[VIEWS.dictionary,['Французский, русский и узбекский.','Fransuz, rus va o‘zbek tillarida.']]
  };
  $('page-title').textContent = tr(headings[view][0]);
  $('page-subtitle').textContent = tr(headings[view][1]);
  $('course-picker').textContent = t('Выбрать язык','Tilni tanlash');
  $('brand-course').textContent = t('Французский по карточкам', 'Fransuz tili kartochkalarda');
  $('language-switch').setAttribute('aria-label',t('Язык обучения','O‘rganish tili'));
  $('help').setAttribute('aria-label',t('Как пользоваться','Qanday foydalaniladi?'));
  $('nav').innerHTML = Object.entries(VIEWS).map(([id,label]) => id==='dictionary'
    ? '<a href="#dictionary"'+(view===id?' aria-current="page"':'')+'>'+esc(tr(label))+
      ' <span id="wordCount">'+bookEntries.length+'</span></a>'
    : anchor(id,tr(id==='topics' ? HanyuCourse.labels.units : label),view===id)).join('');
  $('nav').ariaLabel = t('Разделы','Bo‘limlar');
  $('footer-detail').textContent = storage.available ?
    t('Прогресс хранится в этом браузере','Natijalar shu brauzerda saqlanadi') :
    t('Браузер не сохранил прогресс','Brauzer natijalarni saqlamadi');
  main.innerHTML = ({
    topics:topicsPage,
    cards:cardsPage,
    grammar:practicePage, dictation:practicePage,
    dictionary:dictionaryPage
  })[view]();
  if (view==='dictionary') $('word-list').innerHTML = dictionaryResults();
  if ($('answer') && ['grammar','dictation'].includes(view) && practice && practice.index<practice.queue.length) updateFeedback();
}

const MESSAGES = {
  empty:['Сначала впиши ответ.','Avval javob yozing.'],
  correct:['Верно.','To‘g‘ri.'],
  shown:['Образец ответа','Javob namunasi'],
  accent:['Почти. Проверь французские знаки и буквы.','Deyarli to‘g‘ri. Fransuzcha belgilar va harflarni tekshiring.'],
  article:['Проверь артикль.','Artiklni tekshiring.'],
  elision:['Проверь апостроф в сокращённой форме.','Qisqargan shakldagi apostrofni tekshiring.'],
  negation:['Добавь ne или n’ и поставь pas после глагола.','Ne yoki n’ ni qo‘shing va pas ni fe’ldan keyin yozing.'],
  'question-mark':['Поставь вопросительный знак.','So‘roq belgisini qo‘ying.'],
  participle:['Вспомогательный глагол выбран верно. Проверь причастие.','Yordamchi fe’l to‘g‘ri. Participe passé shaklini tekshiring.'],
  auxiliary:['Причастие верное. Проверь вспомогательный глагол.','Participe passé to‘g‘ri. Yordamchi fe’lni tekshiring.'],
  incorrect:['Попробуй ещё раз.','Yana urinib ko‘ring.']
};

function feedbackCue(text) {
  const cue = document.createElement('span');
  cue.className = 'feedback-cue';
  cue.lang = lang;
  cue.textContent = text;
  return cue;
}

function appendAnswerErrors(box, value, item) {
  const ranges = answerErrorRanges(value,item);
  if (!ranges.length) return;
  const comparison = document.createElement('p');
  comparison.className = 'answer-difference';
  comparison.lang = item.fr ? 'fr' : lang;
  let cursor = 0;
  for (const {start,end} of ranges) {
    comparison.append(value.slice(cursor,start));
    const marker = document.createElement('mark');
    if (start === end) {
      comparison.append(feedbackCue(t('Здесь пропуск. ', 'Bu yerda belgi tushib qolgan. ')));
      marker.dataset.error = 'missing';
      marker.setAttribute('aria-hidden','true');
      marker.textContent = '▯';
    } else {
      comparison.append(feedbackCue(t('Начало ошибки. ', 'Xato boshlanishi. ')));
      marker.dataset.error = 'text';
      marker.textContent = value.slice(start,end);
    }
    comparison.append(marker);
    if (start !== end) comparison.append(feedbackCue(t('Конец ошибки. ', 'Xato oxiri. ')));
    cursor = end;
  }
  comparison.append(value.slice(cursor));
  box.append(comparison);
}

function updateFeedback() {
  const reply = practice.replies[practice.index];
  const item = practice.queue[practice.index];
  const box = $('feedback');
  const status = reply?.feedback;
  const locked = reply?.correct || reply?.shown;
  const answer = $('answer');
  answer.readOnly = Boolean(locked);
  const incorrect = status && status !== 'empty' && !locked;
  if (incorrect) answer.setAttribute('aria-invalid','true');
  else answer.removeAttribute('aria-invalid');
  $('check').hidden = Boolean(locked);
  $('check').disabled = mode === 'dictation' && !reply?.heard;
  $('reveal').hidden = Boolean(locked);
  box.replaceChildren();
  delete box.dataset.state;
  if (mode==='dictation') {
    $('next').hidden = !locked;
  }
  if (mode==='dictation') {
    const listen = main.querySelector('[data-action="dictation-audio"]');
    if (reply?.heard) listen.textContent = t('Послушать ещё раз','Yana tinglash');
  }
  if (!status) return;
  box.dataset.state = ({correct:'ok',shown:'ok',accent:'near',empty:'near'})[status] || 'error';
  box.textContent = tr(MESSAGES[status]);
  if (mode==='dictation' && status==='accent') {
    const typed = Array.from(answerSpelling(reply.draft,item));
    const expected = Array.from(answerSpelling(item.accepted[0],item));
    const needed = [...new Set(expected.filter((char,index) => char!==typed[index] && /[àâäçéèêëîïôöùûüÿ]/u.test(char)))];
    if (needed.length) box.textContent = t('Не хватает акцента: ','Urg‘u belgisi yetishmayapti: ') + needed.join(', ');
  }
  if (locked) {
    const example = document.createElement('strong');
    example.lang = item.fr?'fr':lang;
    example.textContent = item.solution || item.accepted[0];
    box.append(example);
    if (item.rule) box.append(tr(item.rule));
  } else if (incorrect) appendAnswerErrors(box,reply.draft,item);
}

function replyRecord() {
  return practice.replies[practice.index] ||= {draft:'',feedback:null,attempts:0,firstCorrect:false,correct:false,shown:false};
}

function gradeGrammar(option) {
  const item = practice?.queue[practice.index];
  if (mode!=='units' || !item || (option && item.kind==='choice' && !frenchGrammarChoices(item).includes(option))) return;
  const reply = replyRecord();
  if (reply.grammarDone || reply.correct || reply.shown) return;
  const shouldKeepRule = $('grammar-rule')?.open;
  reply.grammarDone = true;
  reply.ruleOpen = shouldKeepRule;
  reply.draft = option;
  reply.attempts = option ? 1 : 0;
  reply.correct = evaluateAnswer(option,item)==='correct';
  reply.firstCorrect = reply.correct;
  if (option) saveReply(item,reply);
  savePractice();
  render();
  $('grammar-feedback')?.focus({preventScroll:true});
}

function saveReply(item, reply) {
  const old = storage.read(keyFor(item.id), {});
  storage.write(keyFor(item.id),{
    bestFirst:Boolean(old?.bestFirst || reply.firstCorrect), lastCorrect:reply.correct,
    attempts:(Number(old?.attempts)||0)+1, time:Date.now()
  });
  if (!storage.available) $('footer-detail').textContent = t('Браузер не сохранил прогресс','Brauzer natijalarni saqlamadi');
}

function check() {
  const current = practice?.queue[practice.index];
  if (!current) return;
  const reply = replyRecord();
  if (mode === 'dictation' && !reply.heard) return;
  if (reply.correct || reply.shown) return;
  reply.draft = $('answer').value;
  const result = evaluateAnswer(reply.draft,current);
  reply.feedback = result;
  if (result!=='empty') {
    const prior = reply.attempts;
    reply.attempts += 1;
    if (result==='correct') {
      reply.firstCorrect = prior===0 && !reply.hintUsed;
      reply.correct = true;
      saveReply(current,reply);
    }
  }
  updateFeedback();
  savePractice();
  if (result==='correct') $('next').focus();
}

function displayAnswer() {
  const item = practice.queue[practice.index];
  const reply = replyRecord();
  if (reply.correct || reply.shown) return;
  reply.shown = true;
  reply.feedback = 'shown';
  saveReply(item,reply);
  updateFeedback();
  savePractice();
  $('next').focus();
}

function moveQuestion(offset) {
  const index = practice.index + offset;
  if (index < 0 || index > practice.queue.length) return;
  clearSound();
  practice.index = index;
  savePractice();
  render();
  if (mode==='units' && $('grammar-round')) focusGrammarPanel('grammar-round');
  else $('answer')?.focus();
  if (!$('answer')) main.querySelector('[data-action="previous-question"]')?.focus();
}

function clearSound() {
  stopSpeech();
  soundStatus = '';
}

function updateRoute(focus = false) {
  const [target,targetMode,rawVerb] = location.hash.slice(1).split('/');
  const requested = target==='practice' ? (targetMode==='dictation'?'dictation':'grammar') : Object.hasOwn(VIEWS,target) ? target : 'topics';
  const requestedMode = requested==='dictation' ? 'dictation' : target==='grammar' ? 'units' :
    Object.hasOwn(MODES,targetMode)||Object.hasOwn(CONTEXT_MODES,targetMode) ? targetMode : 'writing';
  let nextVerb = '';
  if (target==='practice' && rawVerb) {
    try {
      const verb = decodeURIComponent(rawVerb);
      const list = requestedMode==='present'?COURSE.present:requestedMode==='past'?COURSE.past:[];
      if (list.some(e => e.verb===verb)) nextVerb = verb;
    } catch { /* Malformed hash: keep the current selection. */ }
  }
  if (['grammar','dictation'].includes(requested) && (requestedMode!==mode || nextVerb!==scopedVerb)) {
    mode = requestedMode;
    scopedVerb = nextVerb;
    restorePractice();
  }
  view = requested;
  if (view!=='topics') dictionaryChoosing = false;
  clearSound();
  render();
  if (focus) $('page-title').focus({preventScroll:true});
}
function go(route) {
  if (location.hash==='#'+route) updateRoute(true);
  else location.hash = route;
}
window.addEventListener('hashchange', () => updateRoute(true));
window.addEventListener('storage',event=>{
  if (event.key === languageKey) {
    setLanguage(readLanguage());
    return;
  }
  if (!event.key?.startsWith(PREFIX+'progress:v1:')) return;
  const id = event.key.slice(keyFor('').length);
  if (entries.some(e=>e.id===id)) progress[id] = storage.read(keyFor(id),null);
});
window.addEventListener('pageshow', () => setLanguage(readLanguage()));

function setLanguage(language) {
  if (language===lang) return;
  const previous = lang;
  lang = language;
  if (!HanyuCourse.writeText(languageKey,lang)) storage.available = false;
  if (practice && mode==='writing') {
    const previousIndex = practice.index;
    practice.languageSessions.set(previous,{index:previousIndex,replies:practice.replies});
    practice.queue = practice.queue.map(item=>lexExercise(item.entry,settings.direction==='to-fr'));
    const session = practice.languageSessions.get(lang);
    practice.index = session?.index ?? Math.min(previousIndex,practice.queue.length-1);
    practice.replies = session?.replies ?? [];
    savePractice();
  }
  clearSound();
  render();
}

document.addEventListener('click',event=>{
  const language = event.target.closest('[data-lang]');
  if (language) { setLanguage(language.dataset.lang); return; }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const {action,id,text} = button.dataset;
  if (action==='grammar-answer'||action==='grammar-skip') {
    gradeGrammar(action==='grammar-skip'?'':text);
    return;
  }
  if (action==='sound') {
    say(text,button);
    return;
  }
  if (action==='insert-letter') {
    const input = $('answer');
    if (input && !input.readOnly) {
      input.setRangeText(text,input.selectionStart,input.selectionEnd,'end');
      input.focus();
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }
    return;
  }
  if (action==='dictation-audio' && mode==='dictation' && practice) {
    const current = replyRecord();
    say(text,button,()=>{
      current.heard = true;
      savePractice();
      updateFeedback();
    });
    return;
  }
  if (action==='help') {
    const dialog = $('help-dialog');
    dialog.innerHTML = '<button type="button" class="close" data-action="close-help" aria-label="' +
      t('Закрыть','Yopish') + '">×</button><h2 id="help-title">' + t('Как пользоваться','Qanday foydalaniladi?') +
      '</h2><p>' + t('Выбери темы для карточек или открой «Практику» для письменных заданий.',
      'Kartochkalar uchun mavzularni tanla yoki yozma topshiriqlar uchun «Mashqlar»ni och.') +
      '</p><div class="help-content stack">' + renderHints() + '</div>';
    dialog.showModal();
    return;
  }
  if (action==='close-help') { clearSound(); $('help-dialog').close(); return; }
  if (action==='dossier') {
    const ids = lessonIds.filter(lesson => lesson.startsWith(id+'.'));
    for (const key of [...selected]) if (!lessonIds.includes(key)) selected.delete(key);
    const remove = ids.every(key=>selected.has(key));
    for (const key of ids) remove ? selected.delete(key) : selected.add(key);
    updateSelection();
    render();
    main.querySelector('[data-id="'+id+'"]').focus();
    return;
  }
  if (action==='select-all'||action==='select-none') {
    selected = new Set(action==='select-all'?lessonIds:[]);
    updateSelection();
  }
  if (action==='dictionary-lessons') {
    dictionaryChoosing = true;
    go('topics');
    return;
  }
  if (action==='begin-cards') {
    if (dictionaryChoosing) {
      dictionaryChoosing = false;
      dictFilter = 'selected';
      go('dictionary');
    } else {
      hardOnly=false;
      cardsStart();
      go('cards');
    }
    return;
  }
  if (action==='grammar-back'||action==='grammar-resume') {
    grammarTopicsOpen = action==='grammar-back';
    savePractice();
    render();
    focusGrammarPanel(grammarTopicsOpen ? 'grammar-unit' : 'grammar-round');
    return;
  }
  if (['grammar-mode','grammar-pick','grammar-all','grammar-clear','grammar-all-unit'].includes(action)) {
    if (action==='grammar-mode') {
      grammarStyle=id;
      if (id==='single') grammarPicked = new Set([...grammarPicked].slice(0,1));
    } else if (action==='grammar-clear') grammarPicked.clear();
    else if (action==='grammar-all-unit') grammarPicked = new Set(grammarTopics.filter(topic=>topic.unit===grammarFilter).map(topic=>topic.id));
    else if (action==='grammar-all') for (const topic of filteredGrammarTopics()) grammarPicked.add(topic.id);
    else if (grammarStyle==='single') grammarPicked = new Set([id]);
    else if (grammarPicked.has(id)) grammarPicked.delete(id);
    else grammarPicked.add(id);
    saveGrammarChoice();
    render();
    [...main.querySelectorAll('[data-action="'+action+'"]')].find(element=>element.dataset.id===id)?.focus();
    return;
  }
  if (action==='begin-writing') { go('practice'); return; }
  if (action==='flip') { cardState.back = !cardState.back; }
  if (action==='shuffle') cardsStart();
  if (action==='card-direction') { cardDirection = cardDirection==='to-fr'?'from-fr':'to-fr'; if (cardState) cardState.back=false; }
  if (['hard','repeat-hard','all-cards'].includes(action)) {
    const nextHardOnly = action!=='all-cards';
    if (nextHardOnly!==hardOnly || action==='repeat-hard' || !cardState.queue[cardState.index]) {
      hardOnly = nextHardOnly;
      cardsStart();
    }
  }
  if (action==='previous-card'||action==='next-card') {
    const offset = action==='previous-card' ? -1 : 1;
    const index = cardState.index + offset;
    if (index < 0 || index > cardState.queue.length) return;
    cardState.index = index;
    cardState.back = false;
  }
  if (action==='grade-hard'||action==='grade-known') {
    if (!cardState?.back) return;
    const entry = cardState.queue[cardState.index];
    if (!entry) return;
    const value = action==='grade-hard'?'hard':'known';
    progress[entry.id] = value;
    storage.write(keyFor(entry.id),value);
    cardState.index++;
    cardState.back = false;
  }
  if (action==='practice-settings') {
    if (practice.index < practice.queue.length &&
      !window.confirm(t('Начать заново? Текущая попытка будет сброшена.','Qaytadan boshlaysizmi? Joriy urinish bekor qilinadi.'))) return;
    practice = null;
    savePractice();
  }
  if (action==='practice-hint') {
    replyRecord().hintUsed = true;
    savePractice();
    render();
    $('answer')?.focus();
    return;
  }
  if (action==='start-practice'||action==='new-round') {
    if (mode==='units' && $('practice-amount')) settings.amount = $('practice-amount').value;
    if (!practiceStart()) {
      const status = $('sound-status');
      if (status) status.textContent = soundStatus || t('Выбери параметры с доступными заданиями.','Mashq mavjud parametrlarni tanlang.');
      return;
    }
  }
  if (action==='retry') {
    const wrong = practice.queue.filter((_,index)=>needsRetry(practice.replies[index]));
    if (wrong.length) practiceStart(wrong);
  }
  if (action==='reveal') { displayAnswer(); return; }
  if (action==='previous-question'||action==='next-question') {
    moveQuestion(action==='previous-question' ? -1 : 1);
    return;
  }
  if (action==='flip'||action==='card-direction'||action.endsWith('-card')||action.startsWith('grade-')) saveCards();
  clearSound();
  render();
  if (action==='flip'||action.startsWith('grade-')||action.endsWith('-card')) {
    main.querySelector('.flashcard')?.focus();
  }
  if (['start-practice','new-round','retry'].includes(action)) {
    if (mode==='units') focusGrammarPanel('grammar-round');
    else $('answer')?.focus();
  }
});

function focusGrammarPanel(id) {
  const panel = $(id);
  if (!panel) return;
  panel.focus({preventScroll:true});
  panel.scrollIntoView({block:'start',behavior:'instant'});
}

main.addEventListener('submit',event=>{
  if (event.target.id==='grammar-write') {
    event.preventDefault();
    const answer = $('grammar-answer-text').value.trim();
    if (answer) gradeGrammar(answer);
    return;
  }
  if (event.target.id!=='answer-form') return;
  event.preventDefault();
  check();
});
main.addEventListener('input',event=>{
  if (event.target.id==='grammar-answer-text' && !event.target.readOnly) {
    replyRecord().draft = event.target.value;
    savePractice();
  }
  if (event.target.id==='practice-amount' && mode==='units' && $('grammar-quotas')) {
    $('grammar-quotas').textContent = grammarQuotaSummary(event.target.value);
  }
  if (event.target.id==='answer' && practice && !event.target.readOnly) {
    const reply = replyRecord();
    reply.draft = event.target.value;
    reply.feedback = null;
    updateFeedback();
    savePractice();
  }
  if (event.target.id==='grammar-query') {
    grammarQuery = event.target.value;
    $('grammar-topics').innerHTML = grammarTiles();
  }
  if (event.target.id==='word-query') {
    wordQuery = event.target.value;
    $('word-list').innerHTML = dictionaryResults();
  }
});
main.addEventListener('change',event=>{
  const {target} = event;
  if (target.id==='grammar-unit') {
    grammarFilter = Number(target.value);
    render();
    $('grammar-unit').focus({preventScroll:true});
  }
  if (target.id==='practice-amount') {
    settings.amount = target.value;
    savePractice();
  }
  if (target.dataset.setting) {
    const key = target.dataset.setting;
    settings[key] = target.value;
    if (key==='pastAux') settings.verb='all';
    if (['verb','pastAux'].includes(key) && location.hash.split('/').length>2) {
      const suffix = settings.verb==='all' ? '' : '/' + encodeURIComponent(settings.verb);
      history.replaceState(null,'','#practice/' + mode + suffix);
    }
    savePractice();
    render();
    main.querySelector('[data-setting="'+key+'"]')?.focus();
  }
});
restoreCards();
restorePractice();
$('help-dialog').addEventListener('close',clearSound);
updateRoute();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
if (typeof FR_AUDIO === 'object') {
  const base=new URL('../',location.href);
  const paths=[...new Set(recordings.values())];
  HanyuCourse.initOfflineAudio($('offline-audio'),paths,base);
  HanyuCourse.initOfflineStatus({base,paths,groups:[
    ...Object.entries(TOPICS).map(([id,[,ru,uz]])=>({
      title:()=>t(ru,uz),paths:topicEntries(id).map(entry=>recordingFor(entry.fr))
    })),
    {title:()=>t('Диктант','Diktant'),paths:dictationPool(true).map(item=>recordingFor(item.clip))}
  ]});
}
