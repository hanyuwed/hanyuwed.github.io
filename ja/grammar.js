import { balancedGrammarQueue, createGrammarPractice, grammarQueue } from '../grammar-practice.js';
import { units } from './data.js?v=1';
import { kanaAudio } from './kana.js';
import { forSearch, grammarReading, normalizeGrammar } from './answers.js?v=1';
import { grammarTopics, grammarTopicById, grammarTasks } from './grammar-bank.js?v=1';

const escape = text => String(text).replace(/[&<>"']/gu, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);

export function findGrammarTopics(query, unit = 0) {
  const text = forSearch(query.replace(/[№#・]/gu, '').normalize('NFKC'));
  const exactUnit = text.match(/^(?:(?:юнит|урок|unit|yunit|dars|bob|第))?0*(\d+)(?:юнит|урок|unit|yunit|dars|bob|課)?$/u);
  return grammarTopics.filter(topic => {
    if (unit && topic.unit !== unit) return false;
    if (exactUnit) return topic.unit === Number(exactUnit[1]);
    const labels = [...units[topic.unit - 1].slice(1), ...topic.title, topic.term];
    return !text || labels.some(label => forSearch(label.replaceAll('・','')).includes(text));
  });
}

export function checkGrammarAnswer(task, answer) {
  const value = normalizeGrammar(answer);
  return Boolean(value) && task.answers.some(expected => normalizeGrammar(expected) === value || (task.kind === 'input' && grammarReading(expected) === value));
}

export function createGrammar(options) {
  return createGrammarPractice({
    ...options, escape, units, grammarTopicById, grammarTasks, findGrammarTopics, checkGrammarAnswer,
    grammarQueue: (ids, mixed, limit) => mixed
      ? balancedGrammarQueue(grammarTopics, ids, limit)
      : grammarQueue(grammarTopics, ids, false),
    formatTerm: value => '<bdi class="ja-term" lang="ja" dir="ltr">'+escape(value)+'</bdi>',
    topicTerm: topic => topic.term, lang: 'ja', dir: 'ltr', blank: '＿＿',
    wordPattern: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+/gu,
    select: (id, label, choices, current) => '<label>'+escape(label)+'<select id="'+id+'">'+
      choices.map(([value, name]) => '<option value="'+value+'"'+(value===current?' selected':'')+'>'+escape(name)+'</option>').join('')+'</select></label>',
    count: (index, total) => options.t(index+' из '+total, index+' / '+total),
    emptyAnswer: value => !normalizeGrammar(value),
    searchExample: ['Например, 5 или частица','Masalan, 5 yoki yuklama'],
    answerLabel: ['Ответ по-японски','Yaponcha javob'],
    answerHint: ['Для ввода включи японскую раскладку.','Javob yozish uchun yapon klaviaturasini yoq.'],
    keyboard: [...kanaAudio, ...'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽぁぃぅぇぉゃゅょっー'],
    keyboardLabel: ['Клавиатура хираганы','Hiragana klaviaturasi'],
    keepFeedback: true,
    allowMixedLimit: true
  });
}
