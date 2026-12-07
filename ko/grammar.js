import { balancedGrammarQueue, createGrammarPractice, grammarQueue } from '../grammar-practice.js';
import { units as courseUnits } from './data.js?v=3';
import { forSearch } from './answers.js?v=4';
import { grammarTopics, grammarTopicById, grammarTasks } from './grammar-bank.js?v=1';

const units = courseUnits.slice(0, 8);
const escape = text => String(text).replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);

export function findGrammarTopics(query, unit = 0) {
  const text = forSearch(query.replace(/[№#]/gu, '').normalize('NFKC'));
  const exactUnit = text.match(/^(?:(?:юнит|урок|unit|yunit|dars|bob))?0*(\d+)(?:юнит|урок|unit|yunit|dars|bob|과)?$/u);
  return grammarTopics.filter(topic => {
    if (unit && topic.unit !== unit) return false;
    if (exactUnit) return topic.unit === Number(exactUnit[1]);
    const labels = [...units[topic.unit - 1].slice(1), ...topic.title, topic.term];
    return !text || labels.some(label => forSearch(label).includes(text));
  });
}

const normalize = text => String(text).normalize('NFC').trim().replace(/\s+/gu, ' ').replace(/[.!?]+$/u, '').trim();
export function checkGrammarAnswer(task, answer) {
  const value = normalize(answer);
  return Boolean(value) && task.answers.some(expected => normalize(expected) === value);
}

export function createGrammar(options) {
  return createGrammarPractice({
    ...options, escape, units, grammarTopicById, grammarTasks, findGrammarTopics, checkGrammarAnswer,
    grammarQueue: (ids, mixed, limit) => mixed
      ? balancedGrammarQueue(grammarTopics, ids, limit)
      : grammarQueue(grammarTopics, ids, false),
    formatTerm: value => '<bdi class="ko-term" lang="ko" dir="ltr">'+escape(value)+'</bdi>',
    topicTerm: topic => topic.term, lang: 'ko', dir: 'ltr', blank: '＿＿',
    wordPattern: /[\p{Script=Hangul}]+(?:\s+[\p{Script=Hangul}]+)*/gu,
    select: (id, label, choices, current) => '<label>'+escape(label)+'<select id="'+id+'">'+
      choices.map(([value, name]) => '<option value="'+value+'"'+(value===current?' selected':'')+'>'+escape(name)+'</option>').join('')+'</select></label>',
    count: (index, total) => options.t(index+' из '+total, index+' / '+total),
    emptyAnswer: value => !normalize(value),
    searchExample: ['Например, 5 или прошедшее время','Masalan, 5 yoki o‘tgan zamon'],
    answerLabel: ['Ответ на корейском','Koreyscha javob'],
    answerHint: ['Для ввода включи корейскую раскладку.','Javob yozish uchun koreys klaviaturasini yoq.'],
    keepFeedback: true,
    allowMixedLimit: true
  });
}
