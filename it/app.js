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
  dictation: ['Диктант','Diktant'],
  grammar: ['Грамматика','Grammatika'],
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
let grammarAmount = saved(prefix+'grammar-count','all');
const grammarRuleMap = [[0,1,1,2,2,2,2],[0,0,0,1,1,2,2],[0,0,0,0,2,2,1,1],[0,0,0,1,1,1,2],
  [0,0,1,1,0,2,2],[0,0,1,1,2,2],[0,0,1,1,1,1,2,2],[0,0,0,1,0,0],
  [0,1,0,1,1,1],[0,0,0,1,1,0],[0,0,1,1,1,0],[0,0,0,1,1,1]];
const grammarTopics = IT_LESSONS.flatMap((lesson,unit)=>lesson.rules.map((rule,index)=>({unit,index,rule,id:unit+':'+index})));
const storedTopics = saved(prefix+'topics:v2',[]);
const pickedTopics = new Set(Array.isArray(storedTopics)?storedTopics.filter(id=>grammarTopics.some(topic=>topic.id===id)):[]);
let grammarUnit='all', grammarQuery='', grammarMixed=saved(prefix+'grammar-mixed',false)===true;
let grammarBrowse=false;
let practiceError='';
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
  view = grammar.topicAt(location.hash) ? 'guided' : requested==='practice' ? 'legacy' :
    Object.hasOwn(views,requested) ? requested : 'topics';
  const nextMode = view==='dictation'?'dictation':view==='grammar'?'grammar':mode;
  if(nextMode!==mode){mode=nextMode; session=readPracticeSession(mode); restorePracticeSettings();}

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

function button(name, action, value = '', className = 'btn', attributes = '', markup = false) {
  return '<button type="button" class="' + className + '" data-action="' + action + '" data-value="' +
    esc(value) + '" ' + attributes + '>' + (markup ? name : esc(name)) + '</button>';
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
  $('heading').textContent = t(...(views[view] || ['Практика','Mashqlar']));
  $('navigation').innerHTML = Object.entries(views).map(([id,names]) =>
    button(id==='dictionary'?esc(t(...names))+' <span id="wordCount">'+IT_WORDS.length+'</span>':t(...names),
      'route',id,'',id === view ? 'aria-current="page"' : '',id==='dictionary')).join('');
  content.innerHTML = view === 'guided' ? grammar.render(grammar.topicAt(location.hash)) :
    ({topics:renderTopics,cards:renderCards,legacy:renderPractice,dictation:renderPractice,grammar:renderPractice,dictionary:renderDictionary})[view]();
  if (view === 'dictionary') updateDictionary();
  const downloadSlot = view === 'dictation' && $('practice-audio');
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

const unitIcons=['✦','☀','♪','✉','☕','✈','♨','▣','◈','◇','▤','♫'];
function renderTopics() {
  const list=IT_UNITS.map(unit=>{
    const words=wordsForPractice(unit.id);
    const known=words.filter(word=>progress.get(word.id)==='known').length;
    const hard=words.filter(word=>progress.get(word.id)==='hard').length;
    const active=chosen.has(unit.id);
    return button('<span class="unit-symbol" aria-hidden="true">'+unitIcons[unit.id]+'</span><span class="unit-body">'+
      '<span class="unit-number">'+t('Юнит ','Yunit ')+unit.id+'</span><span class="unit-title">'+esc(unit[lang])+
      '</span><span class="unit-count">'+cardCount(words.length)+'</span><progress class="unit-track" max="'+words.length+'" value="'+known+
      '"></progress><span class="unit-stats">'+t('Помню: ','Esimda: ')+known+' · '+t('Ещё учу: ','Hali o‘rganyapman: ')+hard+
      '</span></span><span class="unit-check" aria-hidden="true">'+(active?'✓':'')+'</span>',
      'unit',unit.id,'unit-tile'+(active?' is-current':''),'aria-pressed="'+active+'"',true);
  }).join('');
  return '<section><div class="selection-tools">'+btn('Выбрать все','Barchasini tanlash','select-all-units','','text-button')+
    btn('Снять выбор','Tanlovni bekor qilish','clear-units','','text-button')+'</div><div class="unit-grid">'+list+
    '</div><div class="selection-action"><p>'+t('Выбрано карточек: ','Tanlangan kartochkalar: ')+selectedWords().length+'</p>'+
    btn('Перемешать и повторять ↝','Aralashtirib takrorlash ↝','begin','all','primary',chosen.size?'':'disabled')+'</div></section>';
}

function beginDeck(hard, direction = deck?.direction || 'from-it') {
  deck = {hard,direction,entries:shuffled(hard ? hardWords() : selectedWords()),index:0,opened:new Set()};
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
  const word=deck.entries[deck.index];
  const fromItalian=deck.direction==='from-it';
  const controls='<div class="filters"><a href="#topics" class="unit-change">'+t('Выбрать уроки','Darslarni tanlash')+' ⌄</a>'+
    button((fromItalian?'IT → '+lang.toUpperCase():lang.toUpperCase()+' → IT')+' ⇄','direction',fromItalian?'to-it':'from-it','text-button')+
    '</div><div class="session-tools"><div class="segments">'+btn('Все','Barchasi','begin','all',deck.hard?'':'selected')+
    button(t('Трудные ','Qiyinlar ')+hardWords().length,'begin','hard',deck.hard?'selected':'')+'</div>'+
    btn('↝ Перемешать','↝ Aralashtirish','begin',deck.hard?'hard':'all','text-button')+'</div>';
  if(!word) return controls+'<div class="empty"><h2>'+ (deck.entries.length?t('Круг завершён','Takrorlash tugadi'):
    deck.hard?t('Трудных слов пока нет','Hozircha qiyin so‘zlar yo‘q'):t('Выбери уроки','Darslarni tanlang'))+
    '</h2>'+btn('Начать новый круг','Yangi davra','begin','all','primary',chosen.size?'':'disabled')+
    btn('Повторить трудные','Qiyinlarini takrorlash','begin','hard','secondary',hardWords().length?'':'disabled')+'</div>';
  const reveal=deck.opened.has(word.id);
  const usage=italianUsage(word,lang);
  const unit=word.sources.find(source=>chosen.has(source.unit))?.unit ?? word.sources[0].unit;
  return '<section class="it-study">'+controls+'<div class="card-top"><span>Unità '+unit+'</span><span>'+
    (deck.index+1)+' / '+deck.entries.length+'</span></div><progress class="unit-track" max="'+deck.entries.length+'" value="'+deck.index+'"></progress>'+
    '<button type="button" class="flashcard'+(reveal?' revealed':'')+'" data-action="flip" aria-pressed="'+reveal+'">'+
    '<span class="corner" aria-hidden="true">IT</span><span class="it-head"'+(reveal||fromItalian?' lang="it"':'')+'>'+
    esc(reveal||fromItalian?word.it:word[lang])+'</span>'+
    (reveal?'<span class="translation">'+esc(word[lang])+'</span>'+
      (usage?'<span class="note">'+esc(usage)+'</span>':''):'')+
    '<span class="flip-hint">'+(reveal?t('Вернуться к вопросу','Savolga qaytish'):t('Нажми, чтобы проверить себя ↗','Javobni ko‘rish uchun bos ↗'))+'</span></button>'+
    (reveal?nounForms(word):'')+'<div class="under-card">'+(fromItalian||reveal?player(word.it,true):'')+'</div>'+
    (reveal?'<div class="assess">'+btn('↺ Ещё учу','↺ Hali o‘rganyapman','grade','hard','secondary')+
      btn('Помню ✓','Esimda ✓','grade','known','primary')+'</div>':
      '<div class="before-answer">'+t('Вспомни значение, затем открой ответ.','Ma’nosini esla, keyin javobni och.')+'</div>')+
    '<div class="deck-nav">'+button('←','card-move','-1','round','aria-label="'+t('Назад','Oldingi')+'"'+(deck.index?'':' disabled'))+
    button('→','card-move','1','round','aria-label="'+t('Вперёд','Keyingi')+'"')+'</div></section>';
}

function practiceType() {
  return mode === 'translation' ? direction : mode;
}

function renderPractice() {
  const modes = view!=='legacy' ? '' : '<div class="practice-modes" role="group" aria-label="' + t('Тип практики','Mashq turi') + '">' +
    Object.entries(practiceModes).map(([id,labels]) => button(t(...labels),'practice-mode',id,'btn',
      'aria-pressed="' + (mode === id) + '"')).join('') + '</div>';
  const download = mode === 'dictation' && (chosen.size || session) ?
    '<div class="practice-download" id="practice-audio"></div>' : '';
  if (session && !(mode==='grammar' && grammarBrowse)) return '<section>' + modes + (session.done ? renderResults() : renderQuestion()) + download + '</section>';
  if (mode==='grammar' && view==='grammar') return renderGrammarPicker();
  const selected = chosen.size === IT_UNITS.length ? t('Все юниты','Barcha bo‘limlar') :
    chosen.size ? t('Выбрано юнитов: ','Tanlangan bo‘limlar: ') + chosen.size :
      t('Юниты не выбраны','Bo‘limlar tanlanmagan');
  const scope = (mode==='grammar'?renderGrammarPicker():'')+'<p class="meta practice-scope">' + selected + ' · <a href="#topics">' +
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

function matchingGrammarTopics() {
  const search=HanyuCourse.normalizeSearch;
  return grammarTopics.filter(topic=>(grammarUnit==='all'||Number(grammarUnit)===topic.unit) &&
    [...topic.rule.slice(0,2),IT_UNITS[topic.unit].title,String(topic.unit)].some(label=>search(label).includes(search(grammarQuery))));
}

function grammarTiles() {
  return matchingGrammarTopics().map(({id,unit,rule,index})=>button(
    '<span class="tile-symbol">'+unit+'</span><span><small class="meta">'+t('Юнит ','Yunit ')+unit+'</small>'+
    '<span class="tile-title">'+esc(rule[lang==='uz'?1:0])+'</span><small class="meta">'+
    t('Заданий: ','Mashqlar: ')+drillQuestions(unit).filter(q=>q.ruleIndex===index).length+'</small></span>'+
    '<span class="tick">'+(pickedTopics.has(id)?'✓':'')+'</span>','grammar-topic',id,'tile',
    'aria-pressed="'+pickedTopics.has(id)+'"',true)).join('');
}

function grammarSelectedQuestions() {
  return IT_UNITS.flatMap(unit=>drillQuestions(unit.id).filter(q=>pickedTopics.has(q.unit+':'+q.ruleIndex)));
}

function renderGrammarPicker() {
  return '<section class="grammar it-grammar"><div class="bar"><div class="choices grammar-modes">'+
    btn('По теме','Mavzu bo‘yicha','grammar-style','single','btn','aria-pressed="'+!grammarMixed+'"')+
    btn('Перемешанный','Aralash','grammar-style','mixed','btn','aria-pressed="'+grammarMixed+'"')+'</div>'+
    (session&&!session.done?btn('Продолжить задания','Mashqlarni davom ettirish','grammar-resume'):'')+
    '</div><div class="controls grammar-filters"><label>'+t('Юнит','Yunit')+'<select id="grammar-unit">'+
    unitOptions(grammarUnit)+'</select></label><label>'+t('Поиск по юниту или теме','Yunit yoki mavzu bo‘yicha izlash')+
    '<input id="grammar-query" type="search" value="'+esc(grammarQuery)+'"></label></div>'+
    (grammarMixed?'<div class="bar">'+btn('Выбрать все','Barchasini tanlash','grammar-all')+
      btn('Снять выбор','Tanlovni bekor qilish','grammar-none')+'</div>':'')+
    '<div class="tile-grid grammar-topics" id="grammar-topics">'+grammarTiles()+'</div><div class="selection">'+
    '<p class="meta">'+t('Выбрано тем: ','Tanlangan mavzular: ')+pickedTopics.size+' · '+
    t('Заданий: ','Mashqlar: ')+grammarSelectedQuestions().length+'</p>'+
    (grammarMixed?'<label class="grammar-limit">'+t('Всего заданий','Jami mashqlar')+
      '<input id="grammar-count" type="number" min="1" step="1" value="'+esc(grammarAmount==='all'?10:grammarAmount)+'"></label>':'')+
    '<p role="status" class="grammar-error">'+esc(practiceError)+'</p>'+
    btn('Начать задания','Mashqlarni boshlash','start','','primary',grammarSelectedQuestions().length?'':'disabled')+'</div></section>';
}

function drillQuestions(unit) {
  const authored=IT_LESSONS[unit].drills.map(([ru,uz,frame,list,sound],drillIndex) => ({
    unit, drillIndex, ruleIndex:grammarRuleMap[unit][drillIndex]??0, prompts:{ru,uz}, prompt:ru, frame,
    accepted:list.split('|'), language:'it', sound:Boolean(sound)
  }));
  return [...new Map([...authored,...italianExtraQuestions(unit),...italianSeriesQuestions(unit)]
    .map(q=>[JSON.stringify([q.ruleIndex,q.frame,q.accepted]),q])).values()];
}

function wordsForPractice(unit) {
  return IT_WORDS.filter(word => word.sources.some(source => source.unit === unit));
}

function dictationPool(unit) {
  const lesson = IT_LESSONS[unit];
  const leading = lesson.sounds || lesson.scene.map(([line]) => line);
  return [...new Set([...leading,...lesson.scene.map(([line])=>line),...wordsForPractice(unit).map(word=>word.it)])]
    .filter(line=>Object.hasOwn(IT_AUDIO,line) && !/^(?:a|ha|o|ho|ai|hai|anno|hanno|e|è|ce|c’è|da|dà|di|dì|si|sì|li|lì|la|là|se|sé|ne|né)$/iu.test(line.trim()));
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
  if(view==='grammar') {
    const pool=grammarSelectedQuestions();
    if(!grammarMixed) return shuffled(pool);
    const amount=Number($('grammar-count').value);
    if(!Number.isSafeInteger(amount) || amount<1) {
      practiceError=t('Введи общее количество заданий.','Mashqlarning jami sonini kiriting.');
      return [];
    }
    grammarAmount=String(amount);
    const ids=[...new Set(pool.map(q=>q.unit))];
    const base=Math.floor(amount/ids.length);
    const extra=amount%ids.length;
    const groups=ids.map(unit=>({unit,items:pool.filter(q=>q.unit===unit)}))
      .sort((a,b)=>Number(b.items.length>base)-Number(a.items.length>base)||b.unit-a.unit);
    const quotas=groups.map((group,i)=>({...group,count:base+(i<extra?1:0)}));
    const short=quotas.filter(group=>group.items.length<group.count);
    if(short.length) {
      practiceError=t('Не хватает заданий. Уменьши число или измени темы. ','Mashqlar yetarli emas. Sonni kamaytiring yoki mavzularni o‘zgartiring. ')+
        short.map(group=>'Unità '+group.unit+' ('+group.items.length+'/'+group.count+')').join(', ');
      return [];
    }
    return shuffled(quotas.flatMap(group=>shuffled(group.items).slice(0,group.count)));
  }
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
  if (!questions.length) { render(); return; }
  grammarBrowse=false;
  session = {index:0,done:false,units,mode,locale,questions,replies:[]};
  saveSession();
  render();
  ($('italian-round') || $('answer'))?.focus();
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
  const locked = a.solved || a.assisted || mode==='grammar' && a.attempts>0;
  let feedback = a.result ? t(...(feedbacks[a.result] || feedbacks.wrong)) : '';
  if(q.audio && a.result==='accent') {
    const typed=Array.from(italianSpelling(a.text));
    const expected=Array.from(italianSpelling(q.accepted[0]));
    const missing=[...new Set(expected.filter((letter,index)=>/[àèéìòóù]/u.test(letter)&&letter!==typed[index]))];
    if(missing.length) feedback=t('Проверь ударение: ','Urg‘uni tekshiring: ')+missing.join(', ');
  }
  const tone = a.result === 'correct' ? 'good' : a.result === 'shown' ? 'shown' : 'bad';
  const ruleIndex=q.ruleIndex ?? grammarRuleMap[q.unit]?.[q.drillIndex] ?? 0;
  const rule=mode==='grammar' ? IT_LESSONS[q.unit]?.rules[ruleIndex] : null;
  const explanation=rule ? esc(rule[lang==='uz'?3:2]) : '';
  const sample=q.frame?.includes('___') ? q.frame.replace('___',q.accepted[0]) : q.accepted[0];
  return (rule?'<div class="row" id="italian-round" tabindex="-1"><strong>Unità '+q.unit+' · '+
    esc(rule[lang==='uz'?1:0])+'</strong>'+btn('К темам','Mavzularga','grammar-back','','secondary')+'</div>':'')+
    '<section class="surface practice"><p class="meta">' + (session.index+1) + ' / ' + session.questions.length +
    '</p><progress class="progress" value="' +(session.index+1)+ '" max="' + session.questions.length +
    '" aria-label="' + t('Ход практики','Mashq jarayoni') + '"></progress>' +
    '<label for="answer">' + esc(questionLabel(q)) + '</label>' +
    (clue ? '<div class="prompt">' + clue + '</div>' : '') +
    (q.audio ? '<div class="listen-controls" data-question-audio>' + player(q.audio,true,true) + '</div>' : '') +
    '<input id="answer" lang="' + q.language + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' +
    esc(a.text) + '"' + (locked?' readonly':'') + '>'+
    (q.audio&&!locked?'<div class="listen-controls">'+['à','è','é','ì','ò','ó','ù','’'].map(letter=>button(letter,'accent',letter,'secondary')).join('')+'</div>':'')+
    '<p id="feedback" role="status" data-tone="' + tone + '">' + esc(feedback) + '</p>' +
    (rule && (locked || a.attempts) ? '<div class="grammar-feedback"><strong lang="it">'+esc(sample)+'</strong><p>'+explanation+'</p></div>':'')+
    (a.assisted ? '<p>' + q.accepted.map(s=>q.language === 'it' ? it(s) : esc(s)).join(' · ') + '</p>' : '') +
    ((a.solved || a.assisted) && q.language === 'it' && Object.hasOwn(IT_AUDIO,q.accepted[0]) ?
      '<div class="audio-answer">' + player(q.accepted[0],true) + '</div>' : '') +
    '<div class="actions">' + (locked ? '' : btn('Проверить','Tekshirish','check','','primary',q.audio && !a.heard ? 'disabled' : '') +
    btn('Показать образец','Namunani ko‘rsatish','answer')) +
    btn('Назад','Oldingi','question-move','-1','btn',session.index ? '' : 'disabled') +
    button(!locked && (q.audio||rule) ? t('Пропустить','O‘tkazish') :
      last ? t('Результат','Natija') : t('Следующее задание','Keyingi mashq'),'question-move','1') + '</div>' +
    (!rule?btn('Новая попытка','Yangi urinish','practice-clear','','quiet'):'')+'</section>'+
    (rule?'<details class="surface grammar-rule"><summary>'+t('Правило','Qoida')+'</summary><p>'+explanation+'</p></details>':'');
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
      retryQuestions().length?'':'disabled') +
    btn('Повторить трудные','Qiyinlarini takrorlash','begin','hard','btn',hardWords().length?'':'disabled') +
    btn('К последнему вопросу','Oxirgi savolga','question-move','-1') +
    (mode==='grammar'?btn('К темам','Mavzularga','grammar-back'):btn('К настройкам','Sozlamalarga','practice-clear')) + '</div></section>';
}

function retryQuestions() {
  return session.questions.filter((q,index)=>resultAt(index)!=='first' &&
    (mode!=='dictation' || session.replies[index]?.[replyKey(q)]?.attempts>0));
}

function verify() {
  const a = reply();
  if (a.solved || a.assisted || mode==='grammar' && a.attempts>0) return;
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
  return '<section class="it-dictionary"><label class="search"><span aria-hidden="true">⌕</span>'+
    '<input id="word-search" aria-label="'+t('Поиск слова','So‘z qidirish')+'" type="search" value="' + esc(query) + '" autocomplete="off" placeholder="' +
    t('Слово или выражение на IT, RU, UZ','IT, RU, UZ tilidagi so‘z yoki ibora') + '"></label><label>' +
    '<span class="sr">'+t('Юнит','Yunit')+'</span><select id="dict-unit" class="dictionary-unit">' + unitOptions(dictUnit) + '</select></label>' +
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
  if(action==='accent') {
    const input=$('answer');
    if(input&&!input.readOnly){input.setRangeText(value,input.selectionStart,input.selectionEnd,'end');input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));}
    return;
  }
  if(action==='grammar-back'||action==='grammar-resume') {
    grammarBrowse=action==='grammar-back';
    render();
    ($(grammarBrowse?'grammar-unit':'italian-round'))?.focus();
    return;
  }
  if(['grammar-style','grammar-topic','grammar-all','grammar-none'].includes(action)) {
    if(action==='grammar-style') {
      grammarMixed=value==='mixed';
      if(!grammarMixed && pickedTopics.size>1) pickedTopics.clear();
      write(prefix+'grammar-mixed',grammarMixed);
    } else if(action==='grammar-none') pickedTopics.clear();
    else if(action==='grammar-all') matchingGrammarTopics().forEach(topic=>pickedTopics.add(topic.id));
    else if(pickedTopics.has(value)) pickedTopics.delete(value);
    else {
      if(!grammarMixed) pickedTopics.clear();
      pickedTopics.add(value);
    }
    write(prefix+'topics:v2',[...pickedTopics]);
    practiceError='';
    render();
    return;
  }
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
    start(retryQuestions(),session.locale,session.units);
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
  if(event.target.id==='grammar-query') {
    grammarQuery=event.target.value;
    $('grammar-topics').innerHTML=grammarTiles();
  }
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
  if(id==='grammar-unit') {grammarUnit=value; $('grammar-topics').innerHTML=grammarTiles();}
  if(id==='grammar-count') {grammarAmount=value;write(prefix+'grammar-count',value);}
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
