import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import vm from 'node:vm';
import {words as chinese} from '../data.js';
import {matchesPinyin} from '../pinyin-practice.js';
import {grammarTopics as zhTopics, grammarTasks as zhTasks} from '../chinese-grammar-bank.js';
import {checkGrammarAnswer as checkChineseGrammar} from '../chinese-grammar.js';
import {balancedGrammarQueue} from '../grammar-practice.js';
import {cardExamples as arExamples} from '../ar/card-examples.js';
import {cardExampleTranslations as arExampleTranslations} from '../ar/card-example-translations.js';
import {cardExampleUsage as arExampleUsage} from '../ar/card-example-usage.js';
import {cardExampleTranslations as jaExampleTranslations} from '../ja/card-example-translations.js';
import {cardExamples as koExamples} from '../ko/card-examples.js';
import {cardExampleTranslations} from '../ko/card-example-translations.js';

import {entries as arabic} from '../ar/data.js';
import {recordings as arAudio} from '../ar/speech-data.js';
import {grammarTasks, grammarTopics, vocabularyIssues} from '../ar/grammar-bank.js';
import {checkGrammarAnswer, findGrammarTopics, grammarQueue} from '../ar/grammar.js';
import {entries as korean} from '../ko/data.js';
import {spellingTask as koreanTask, evaluate as evaluateKorean} from '../ko/answers.js';
import {KO_AUDIO as koAudio} from '../ko/audio-index.js';
import {grammarTasks as koTasks, grammarTopics as koTopics} from '../ko/grammar-bank.js';
import {checkGrammarAnswer as checkKoreanGrammar} from '../ko/grammar.js';

import {entries as japanese, lessonVocabulary as jaLessonVocabulary, units as jaUnits} from '../ja/data.js';
import {JA_AUDIO as jaAudio} from '../ja/audio-index.js';
import {kanaAudio} from '../ja/kana.js';
import {grammarTasks as jaTasks, grammarTopics as jaTopics} from '../ja/grammar-bank.js';
import {checkGrammarAnswer as checkJapaneseGrammar, findGrammarTopics as findJapaneseGrammar} from '../ja/grammar.js';
import {usesLearnedJapanese} from '../ja/grammar-vocabulary.js';
import {spellingTask as japaneseTask, evaluate as evaluateJapanese} from '../ja/answers.js';

for (const [translations, ids] of [
  [cardExampleTranslations, Object.keys(koExamples)],
  [arExampleTranslations, Object.keys(arExamples)],
  [jaExampleTranslations, jaLessonVocabulary.map(word=>word.id)]
]) {
  assert.deepEqual(Object.keys(translations).sort(), ids.sort());
  for (const [id, translation] of Object.entries(translations)) {
    assert.equal(translation.length, 2, id);
    assert.match(translation[0], /\p{Script=Cyrillic}/u, id);
    assert.match(translation[1], /\p{Script=Latin}/u, id);
  }
}
for (const [id, [ru,uz]] of arExampleUsage) {
  assert(Object.hasOwn(arExamples,id),id);
  assert.match(ru,/\p{Script=Cyrillic}/u,id);
  assert.match(uz,/\p{Script=Latin}/u,id);
}

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const readData = (path, variable) => vm.runInNewContext(`${read(path)}\n${variable}`, {}, {filename:path});
const french = readData('fr/course-data.js', 'COURSE').entries;
const italian = readData('it/course-data.js', 'IT_WORDS');
const spanish = readData('es/course-data.js', 'ES_WORDS');
const frAudio = readData('fr/audio-index.js', 'FR_AUDIO');
const itAudio = readData('it/audio-index.js', 'IT_AUDIO');
const esAudio = readData('es/audio-index.js', 'ES_AUDIO');
const esSizes = readData('es/audio-index.js', 'ES_AUDIO_BYTES');
const esLessons = readData('es/grammar.js', 'ES_LESSONS');
const checkFrench = readData('fr/answers.js','evaluateAnswer');
assert.equal(checkFrench('soeur',{fr:true,accepted:['sœur']}),'correct');
assert.equal(checkFrench('ecole',{fr:true,accepted:['école']}),'accent');

function populated(value) {
  return Array.isArray(value) ? value.length > 0 && value.every(populated) : typeof value === 'string' && value.trim().length > 0;
}

function translations(label, entries, original) {
  const ids = new Set();
  for (const entry of entries) {
    assert(entry.id && !ids.has(entry.id), `${label}: missing or duplicate ID ${entry.id}`);
    ids.add(entry.id);
    assert(populated(entry[original]), `${label}/${entry.id}: missing original`);
    assert(populated(entry.ru) && populated(entry.uz), `${label}/${entry.id}: missing RU or UZ translation`);
  }
  console.log(`${label}: ${ids.size} cards with IDs and both translations`);
}

function verifyAudio(course, paths) {
  for (const path of new Set(paths)) {
    const file = new URL(`../${course ? course + '/' : ''}${path}`, import.meta.url);
    assert(statSync(file).size > 100, `Invalid MP3: ${file.pathname}`);
  }
}

translations('Chinese', chinese, 'hanzi');
translations('French', french.map(entry => ({...entry,
  ru:entry.meanings.map(item => item.ru), uz:entry.meanings.map(item => item.uz)})), 'fr');
translations('Korean', korean, 'hangul');
for (const [course, words, examples] of [['Korean',korean,koExamples],['Arabic',arabic,arExamples]]) {
  assert.equal(Object.keys(examples).length,words.length,course);
  assert(words.every(word=>populated(examples[word.id])),course+' flashcard examples');
}
translations('Japanese', japanese, 'forms');
const japaneseUnitIds = Array.from({length:10},(_,i)=>i+1);
assert.equal(jaUnits.length,10);
assert.deepEqual(japaneseUnitIds.map(unit=>japanese.filter(word=>word.unit===unit).length),
  [40,45,50,57,62,52,46,62,56,48]);
for (const [word,unit] of [['学校',5],['新聞',2],['紅茶',6],['箱',10]]) {
  assert.equal(usesLearnedJapanese(unit-1,word),false,word);
  assert.equal(usesLearnedJapanese(unit,word),true,word);
}
assert.equal(usesLearnedJapanese(6,'紅茶を飲みませんか。'),true);
assert.equal(usesLearnedJapanese(6,'紅茶を借ります。'),false);
assert.deepEqual([...new Set(japanese.map(word=>word.unit))],japaneseUnitIds);
assert.deepEqual([...new Set(jaTopics.map(topic=>topic.unit))],japaneseUnitIds);
assert.equal(new Set(japanese.map(entry=>entry.unit + '/' + entry.forms[0])).size,japanese.length);
for (const word of japanese) {
  assert(jaAudio[word.spoken] && populated(word.reading) && populated(word.example),word.id);
  const checkedExample = word.example.replace(/\d+(?=歳)/gu, '')
    .replace('こちらはAさんです','こちらは～さんです');
  assert(usesLearnedJapanese(word.unit,checkedExample), `${word.id}: example exceeds lesson ${word.unit}`);
  let offset = 0;
  for (const segment of word.forms[0].split('～').filter(Boolean)) {
    const index = word.example.indexOf(segment,offset);
    assert(index >= 0,`${word.id}: example is missing ${segment}`);
    offset = index + segment.length;
  }
  for (const [locale,mode] of [['ru','translation'],['uz','translation'],['ru','meaning'],['uz','dictation']]) {
    const task = japaneseTask(word,locale,mode);
    assert(task.accepted.every(answer=>evaluateJapanese(task,answer)==='correct'),word.id);
  }
}
const milk = japanese.find(word=>word.forms[0]==='牛乳');
assert.equal(evaluateJapanese(japaneseTask(milk,'ru','meaning'),'ミルク'),'correct');
for (const id of ['ja-6-24','ja-6-30']) {
  const word = japanese.find(entry=>entry.id===id);
  for (const locale of ['ru','uz']) {
    const task = japaneseTask(word,locale,'meaning');
    for (const answer of ['牛乳','ぎゅうにゅう','ミルク','みるく'])
      assert.equal(evaluateJapanese(task,answer),'correct',id+' '+locale);
  }
  const dictation = japaneseTask(word,'ru','dictation');
  const wrongReading = word.forms[0]==='牛乳' ? 'みるく' : 'ぎゅうにゅう';
  assert.equal(evaluateJapanese(dictation,wrongReading),'wrong',id);
}
for (const id of ['ja-4-27','ja-9-21']) {
  const word = japanese.find(entry=>entry.id===id);
  const task = japaneseTask(word,'ru','dictation');
  assert.match(task.instruction.ru,/хираганой/u,id);
  assert.equal(evaluateJapanese(task,'じ'),'correct',id);
  assert.equal(evaluateJapanese(task,word.forms[0]),'wrong',id);
}
for (const [id, kanji, kana] of [
  ['clock-and-time-5','半','はん'],['clock-and-time-17','分','ふん'],
  ['clock-and-time-19','分','ふん'],['clock-and-time-21','分','ふん']
]) {
  assert(checkJapaneseGrammar(jaTasks.get(id),kanji),id);
  assert(!checkJapaneseGrammar(jaTasks.get(id),kana),id);
}
const cat = japanese.find(word=>word.forms[0]==='猫');
assert.equal(cat.romanized,'neko');
assert.equal(evaluateJapanese(japaneseTask(cat,'ru','translation'),'кот'),'correct');
const possession = jaTopics.find(topic=>topic.id==='possession').tasks.find(task=>task.kind==='input' && task.answers.includes('誰の'));
assert(checkJapaneseGrammar(possession,'だれの'));
assert(kanaAudio.every(symbol=>jaAudio[symbol]));
assert(findJapaneseGrammar('урок 10').every(topic=>topic.unit===10));
assert.equal(findJapaneseGrammar('dars 11').length,0);
for (const topic of jaTopics) {
  assert(topic.tasks.length >= 20 && populated(topic.title) && populated(topic.rule),topic.id);
  assert.equal(new Set(topic.tasks.map(task=>JSON.stringify([task.prompt,task.cue]))).size,topic.tasks.length,topic.id);
  assert(topic.tasks.some(task=>task.kind==='choice') && topic.tasks.some(task=>task.kind==='input'),topic.id);
  for (const task of topic.tasks) {
    assert(jaTasks.get(task.id)===task && task.unit===topic.unit && task.topic===topic.id,task.id);
    assert(task.prompt.split('___').length===2 && populated(task.cue) && populated(task.why),task.id);
    assert(populated(task.answers) && task.answers.every(answer=>checkJapaneseGrammar(task,answer)),task.id);
    if (task.tokens) assert.equal(task.tokens.join(''),task.prompt,task.id);
    for (const japanese of [task.prompt,...(task.tokens || []),...task.answers,...task.options]) {
      assert(usesLearnedJapanese(task.unit,japanese),`${task.id}: ${japanese} contains vocabulary after unit ${task.unit}`);
    }
    if (task.kind==='choice') assert.equal(task.options.filter(answer=>checkJapaneseGrammar(task,answer)).length,1,task.id);
  }
}
console.log('Japanese grammar: '+jaTopics.length+' topics, '+jaTasks.size+' checked exercises');
translations('Arabic', arabic, 'ar');
translations('Italian', italian, 'it');
translations('Spanish', spanish, 'es');
assert.deepEqual(vocabularyIssues(),[], 'Arabic grammar uses vocabulary from a later or unknown unit');
assert.deepEqual([...new Set(grammarTopics.map(topic=>topic.unit))],Array.from({length:12},(_,i)=>i+1));
for (const topic of grammarTopics) {
  assert(topic.tasks.length>=20 && populated(topic.title) && populated(topic.rule), topic.id);
  assert.equal(new Set(topic.tasks.map(q=>JSON.stringify([q.prompt,q.cue]))).size,topic.tasks.length,topic.id);
  assert(topic.tasks.some(q=>q.kind==='choice') && topic.tasks.some(q=>q.kind==='input'),topic.id);
  for (const q of topic.tasks) {
    assert.equal(q.unit,topic.unit,q.id);
    assert.equal(q.topic,topic.id,q.id);
    assert((q.prompt.includes('___') || q.prompt.includes('‹')) && populated(q.cue) && populated(q.why),q.id);
    for (const answer of q.answers) assert(checkGrammarAnswer(q,answer),q.id);
    if(q.kind==='choice') {
      assert(q.options.length>=2 && q.options.length<=4,q.id);
      assert.equal(q.options.filter(answer=>checkGrammarAnswer(q,answer)).length,1,q.id);
    } else {
      assert(checkGrammarAnswer(q,q.answers[0].replace(/[\u064b-\u0652]/gu,'')),q.id);
      assert(!checkGrammarAnswer(q,' '),q.id);
    }
  }
}
for (const query of ['5','юнит 5','٥','Turar joy','السكن']) {
  assert.deepEqual(findGrammarTopics(query).map(t=>t.unit),[5,5],query);
}
const pool=['housing-location','want'];
const ordered=grammarQueue(pool,false);
const mixed=grammarQueue(pool,true,()=>0);
assert.notDeepEqual(ordered,mixed);
assert.deepEqual(new Set(ordered),new Set(mixed));
assert(checkGrammarAnswer(grammarTasks.get('imperative-7'),'احجز'));
assert(checkGrammarAnswer(grammarTasks.get('imperative-8'),'احجزي'));
for (const q of grammarTasks.values()) {
  assert(![q.prompt,...q.answers,...q.options].some(text=>text.includes('الرُّزَُّ')),q.id);
}
console.log('Arabic grammar: '+grammarTopics.length+' topics, '+grammarTasks.size+' checked exercises');

assert.deepEqual(Array.from({length:8},(_,i)=>koTopics.filter(topic=>topic.unit===i+1).length),Array(8).fill(4));
for (const topic of koTopics) {
  assert(topic.tasks.length>=20 && populated(topic.title) && populated(topic.rule),topic.id);
  assert(topic.tasks.some(q=>q.kind==='choice') && topic.tasks.some(q=>q.kind==='input'),topic.id);
  for (const q of topic.tasks) {
    assert.equal(q.unit,topic.unit,q.id);
    assert.equal(q.topic,topic.id,q.id);
    assert(q.prompt.includes('___') && populated(q.cue) && populated(q.why),q.id);
    assert(q.answers.length && q.answers.every(answer=>checkKoreanGrammar(q,answer)),q.id);
    if (q.kind==='choice') {
      assert(q.options.length>=2,q.id);
      assert.equal(q.options.filter(answer=>checkKoreanGrammar(q,answer)).length,1,q.id);
    }
  }
}
for (const [id,full] of [['present-polite-7','보아요'],['past-tense-7','보았어요']]) {
  const choice = koTasks.get(id);
  const input = koTasks.get(id.replace(/7$/, '8'));
  assert(checkKoreanGrammar(choice,full) && checkKoreanGrammar(input,full),id);
  assert(!choice.options.includes(full),id);
}
for (const [id,answer] of [
  ['calendar-2','이 월 삼 일'],['short-negation-8','안 보아요'],
  ['short-negation-22','안 마시어요'],['short-negation-24','안 배우어요'],['location-6','계세요']
]) assert(checkKoreanGrammar(koTasks.get(id),answer),id);
for (const word of korean.filter(entry=>entry.unit===11)) {
  const task = koreanTask(word,'ru','dictation');
  assert.match(task.instruction.ru,/без цифр/u,word.id);
  assert.equal(evaluateKorean(task,word.spoken),'correct',word.id);
  assert.notEqual(evaluateKorean(task,word.forms[0]),'correct',word.id);
}
console.log('Korean grammar: '+koTopics.length+' topics, '+koTasks.size+' checked exercises');

assert.deepEqual([...new Set(zhTopics.map(topic=>topic.unit))],Array.from({length:12},(_,i)=>i+1));
for (const topic of zhTopics) {
  assert(topic.tasks.length>=20 && populated(topic.title) && populated(topic.rule),topic.id);
  assert.equal(new Set(topic.tasks.map(q=>JSON.stringify([q.prompt,q.cue]))).size,topic.tasks.length,topic.id);
  for (const q of topic.tasks) {
    assert(zhTasks.get(q.id)===q && q.unit===topic.unit && q.topic===topic.id,q.id);
    assert(populated(q.cue) && populated(q.why) && populated(q.answers),q.id);
    assert(q.answers.every(answer=>checkChineseGrammar(q,answer)),q.id);
    if(q.kind==='choice') assert.equal(q.options.filter(answer=>checkChineseGrammar(q,answer)).length,1,q.id);
  }
}
console.log('Chinese grammar: '+zhTopics.length+' topics, '+zhTasks.size+' checked exercises');

for (const [word, accepted, rejected] of [
  ['怎么样',['zen3meyang4','zen3 me yang4','zen3me0yang4','zen3me5yang4','zěnme yang4'],['zen3me2yang4','zen2meyang4','zen3me5yang3']],
  ['还是',['hai2shi','hai2shi0','hái shi5'],['haishi2','hai2shi2','hai1shi']],
  ['便宜',['pian2yi','pian2yi5'],['pianyi2','pian2yi2']],
  ['日本',['ri4ben3','rìběn'],['ri4ben4','riben3']],
  ['学习',['xue2xi2','xué xi2'],['xu0e2xi2','xue2xi3']],
  ['面条儿',['mian4tiao2r','mian4tiaor2'],['mian4tiaor3']],
  ['好久不见',['hao3jiu3bu2jian4','hao3jiu3bu4jian4'],['hao3jiu3bu5jian4']],
]) {
  const expected=chinese.find(entry=>entry.hanzi===word).pinyin;
  assert(accepted.every(answer=>matchesPinyin(answer,expected)),word);
  assert(rejected.every(answer=>!matchesPinyin(answer,expected)),word);
}

for (const [id, accepted, rejected] of [
  ['you-15',['没有','没'],['有']],
  ['clock-6',['两点五分','两点零五分'],['两点六分']],
  ['clock-18',['九点五分','九点零五分'],['九点五十分']],
  ['clock-25',['一点一刻'],['一点半']],
  ['clock-27',['一点半'],['一点一刻']],
  ['clock-29',['差五分两点'],['差五分三点']],
  ['money-3',['三分钱'],['三钱']],
  ['money-6',['一块五毛二分'],['一块五毛三分','一块五毛二钱']],
  ['money-9',['两块二毛钱'],['两块三毛钱','两块二钱']],
  ['time-order-1',['早上，我起床'],['我起床，早上']],
  ['dates-21',['五月十六号，星期日','五月十六号，星期天'],['五月十七号，星期日']],
  ['shi-1',['是'],['是，老师']],
]) {
  const task=zhTasks.get(id);
  assert(accepted.every(answer=>checkChineseGrammar(task,answer)),id);
  assert(rejected.every(answer=>!checkChineseGrammar(task,answer)),id);
}
assert(!zhTasks.get('numbers-small-24').options.some(option=>option.includes('undefined')));

function verifyDistribution(topics,tasks,ids,total,key,expected) {
  const queue=balancedGrammarQueue(topics,ids,total,()=>0.25);
  assert.equal(queue.length,total);
  assert.equal(new Set(queue).size,total);
  assert(queue.every(id=>ids.includes(tasks.get(id).topic)));
  const sizes=Object.values(Object.groupBy(queue,id=>tasks.get(id)[key])).map(group=>group.length);
  assert.deepEqual(sizes.sort((a,b)=>a-b),expected);
}
verifyDistribution(zhTopics,zhTasks,['shi','ma','de','dates'],30,'unit',[10,10,10]);
verifyDistribution(zhTopics,zhTasks,['shi','ma'],23,'topic',[11,12]);
verifyDistribution(grammarTopics,grammarTasks,['housing-location','want'],23,'unit',[11,12]);
verifyDistribution(koTopics,koTasks,['past-tense','greetings'],23,'unit',[11,12]);


assert(chinese.every(word => populated(word.note) && populated(word.noteUz)), 'Missing Chinese example');
assert(arabic.every(entry => arAudio[entry.id]), 'Missing Arabic recording');
assert(korean.every(entry => koAudio[entry.spoken.trim()]), 'Missing Korean recording');
assert(french.every(entry => frAudio[entry.fr.split(' / ')[0].replace('(e)', '').replace('(s)', '').replaceAll('…', '').trim()]), 'Missing French recording');
verifyAudio('',chinese.map(word => `audio/${word.id}.mp3`));
verifyAudio('fr',Object.values(frAudio));
verifyAudio('ko',Object.values(koAudio));
verifyAudio('ja',Object.values(jaAudio));
verifyAudio('ar',Object.values(arAudio));
verifyAudio('it',Object.values(itAudio).map(id => `audio/${id}.mp3`));
verifyAudio('es',Object.values(esAudio).map(id => `audio/${id}.mp3`));
const spanishTexts = [
  ...spanish.flatMap(word=>[word.es,...(word.aliases || [])]),
  ...esLessons.flatMap(lesson=>[...lesson.rules.flatMap(rule=>rule[4]),...lesson.scene.map(line=>line[0]),
    lesson.model[0],...lesson.drills.map(drill=>drill[4])])
];
for (const text of new Set(spanishTexts)) {
  assert(Object.hasOwn(esAudio,text), `Missing Spanish recording for ${text}`);
  const id = esAudio[text];
  assert.match(id,/^[a-f0-9]{20}$/u);
  assert.equal(esSizes[id],statSync(new URL(`../es/audio/${id}.mp3`,import.meta.url)).size,
    `Stale Spanish audio size for ${text}`);
}

const shell = vm.runInNewContext(`${read('sw.js')}\nASSETS`, {
  self:{registration:{scope:'https://check.local/'},addEventListener() {}}, URL
}, {filename:'sw.js'});
const shellUrls = new Set(shell);
for (const url of shell) {
  const path = new URL(url).pathname.slice(1);
  const file = path.endsWith('/') || path === '' ? path + 'index.html' : path;
  assert(statSync(new URL('../' + file, import.meta.url)).isFile(), `${file} missing in offline shell`);
}
for (const url of shell.filter(url => url.endsWith('.html'))) {
  for (const match of read(new URL(url).pathname.slice(1)).matchAll(/<script[^>]+src="([^"]+)"|<link[^>]+rel="(?:stylesheet|manifest|(?:apple-touch-)?icon)"[^>]+href="([^"]+)"/gu)) {
    const dependency = match[1] || match[2];
    assert(shellUrls.has(new URL(dependency,url).href), `${dependency} was omitted from the offline shell`);
  }
}
for (const url of shell) {
  const file = new URL(url).pathname.slice(1);
  if (!file.endsWith('.js') && !file.endsWith('.css')) continue;
  for (const [,dependency] of read(file).matchAll(/(?:^import\s.*?\sfrom\s|^@import\s)["'](\.[^"']+)["']/gmu)) {
    assert(shellUrls.has(new URL(dependency,url).href), `${file} imports uncached ${dependency}`);
  }
}
console.log('Audio references, sizes and offline dependencies verified');
