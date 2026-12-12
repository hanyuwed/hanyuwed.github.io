// revision-5
import { createCourseGrammar } from '../grammar-trainer.js?v=73';
import { units } from './data.js?v=1';
import {topics as grammarTopics} from './revised.js';
import { japanese, previousBank } from './grammar-mix-bank.js';
import { normalizeGrammar, grammarReading } from './answers.js?v=1';

const unitInfo = units.map(([,ru,uz],i) => ({ id:i+1, title:ru, uz }));
for(const topic of grammarTopics) if(!unitInfo.some(u=>u.id===topic.unit))unitInfo.push({id:topic.unit,title:topic.title[0],uz:topic.title[1]});
export function createGrammar(options) {
  return createCourseGrammar({ ...options, previousBank, lang:'ja', grammarTopics, bank:japanese, unitInfo,
    normalize:value=>normalizeGrammar(value).replace(/[、,。]/gu,''), accept:(value,answer)=>normalizeGrammar(value) === grammarReading(answer) });
}
