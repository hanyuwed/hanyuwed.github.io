// revision-5
import { createCourseGrammar } from './grammar-trainer.js?v=73';
import { topics as grammarTopics } from './revised.js';
import { early } from './chinese-grammar-early.js';
import { middle } from './chinese-grammar-middle.js';
import { late } from './chinese-grammar-late.js';

import {bank} from './revised.js';
export {bank};
const previousBank = { ...early, ...middle, ...late };
export function createChineseGrammar(options) {
  return createCourseGrammar({ ...options, grammarTopics, bank, previousBank, normalize:normalizeChinese });
}

function normalizeChinese(s){return s.normalize('NFKC').replace(/[\s。、,.!?！？]/gu,'')}
