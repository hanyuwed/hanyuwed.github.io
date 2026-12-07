import { balancedGrammarQueue, createGrammarPractice, grammarQueue as makeGrammarQueue } from '../grammar-practice.js';
import { units } from './data.js?v=1';
import { approvedAnswer, cleanArabic, searchArabic } from './answers.js?v=2';
import { grammarTopics, grammarTopicById, grammarTasks } from './grammar-bank.js?v=1';

const latinSearch = text => String(text ?? '').normalize('NFC').toLowerCase()
  .replaceAll('ё','е').replace(/['‘’ʻʼ]/gu,'').replace(/\s+/gu,' ').trim();
const normalizeSearch = text => latinSearch(searchArabic(String(text ?? '')));
const numeral = value => value.replace(/[٠-٩۰-۹]/g, char => String(char.charCodeAt(0) % 16));

export function findGrammarTopics(query, unit = 0) {
  const text = numeral(normalizeSearch(query));
  const exact = text.match(/^(?:(?:юнит|урок|unit|yunit|dars|bob|الوحدة|وحدة)\s*[-№#]?\s*)?0*(\d+)(?:\s*[- ]?\s*(?:юнит|урок|unit|yunit|dars|bob))?$/u);
  return grammarTopics.filter(topic => {
    if (unit && topic.unit !== unit) return false;
    if (exact) return topic.unit === Number(exact[1]);
    return !text || [topic.arabic,...topic.title,...units[topic.unit-1],
      'юнит '+topic.unit,'урок '+topic.unit,'unit '+topic.unit,'dars '+topic.unit
    ].some(value=>normalizeSearch(value).includes(text));
  });
}

export function grammarQueue(ids, mixed, random = Math.random, limit = Infinity) {
  return mixed
    ? balancedGrammarQueue(grammarTopics, ids, limit, random)
    : makeGrammarQueue(grammarTopics, ids, false);
}

export function checkGrammarAnswer(task, answer) {
  const value = String(answer).normalize('NFKC');
  if (!cleanArabic(value)) return false;
  return task.kind === 'choice'
    ? task.answers.some(expected=>cleanArabic(expected) === cleanArabic(value))
    : approvedAnswer(value,task.answers,true) === 'correct';
}

const keyboard = 'ض ص ث ق ف غ ع ه خ ح ج ش س ي ب ل ا ت ن م ك ط ئ ء ؤ ر ى ة و ز ظ ذ د أ إ آ'.split(' ');
export function createGrammar({ arabic, ...options }) {
  return createGrammarPractice({
    ...options, units, grammarTopicById, grammarTasks, findGrammarTopics, checkGrammarAnswer,
    grammarQueue: (ids, mixed, limit) => grammarQueue(ids, mixed, Math.random, limit),
    formatTerm: arabic, topicTerm: topic => topic.arabic,
    lang: 'ar', dir: 'rtl', blank: 'ــــ',
    wordPattern: /[\u0621-\u065f]+(?:\s+[\u0621-\u065f]+)*/gu,
    emptyAnswer: answer => !cleanArabic(answer),
    searchExample: ['Например, 5 или жильё','Masalan, 5 yoki turar joy'],
    answerLabel: ['Ответ по-арабски','Arabcha javob'],
    answerHint: ['Огласовки можно не вводить.','Harakatlarni yozmasang ham bo‘ladi.'],
    keyboard, keyboardLabel: ['Арабская клавиатура','Arabcha klaviatura'],
    allowMixedLimit: true,
  });
}
