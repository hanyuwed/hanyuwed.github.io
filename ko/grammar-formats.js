// revision-5
import { createCourseGrammar, normalizeSpaced } from '../grammar-trainer.js?v=73';
import { units } from './data.js?v=3';
import {topics as grammarTopics} from './revised.js';
import { korean, previousBank } from './grammar-mix-bank.js';


const unitInfo = units.slice(0,8).map(([,ru,uz],i) => ({ id:i+1, title:ru, uz }));
export function createGrammar(options) {
  return createCourseGrammar({ ...options, previousBank, lang:'ko', grammarTopics, bank:korean, unitInfo,
    separator:' ', normalize:normalizeSpaced });
}
