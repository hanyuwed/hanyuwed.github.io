// revision-5
import { createCourseGrammar } from '../grammar-trainer.js?v=73';
import { units } from './data.js?v=2';
import {topics as grammarTopics} from './revised.js';
import { arabic, previousBank } from './grammar-mix-bank.js';
import { approvedAnswer, cleanArabic, graphemes } from './answers.js?v=2';

const unitInfo = units.map(([,ru,uz],i) => ({ id:i+1, title:ru, uz }));
const topics = grammarTopics.map(topic => ({ ...topic, term:topic.term ?? topic.arabic }));
export function createGrammar(options) {
  return createCourseGrammar({ ...options, previousBank, lang:'ar', grammarTopics:topics, bank:arabic, unitInfo,
    dir:'rtl', separator:' ', normalize:cleanArabic, accept:(value, answer)=>validForm(value,answer) });
}

function validForm(text, model) {
  if(approvedAnswer(text,[model],true)!=='correct')return false;
  const end=graphemes(model).at(-1) ?? '';
  return [...(graphemes(text).at(-1) ?? '')].filter(x=>/[ً-ِ]/u.test(x)).every(x=>end.includes(x));
}
