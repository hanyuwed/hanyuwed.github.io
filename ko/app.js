import {entries as vocabulary, units} from './data.js?v=2';
import {evaluate, forSearch, spellingTask} from './answers.js?v=3';
import {KO_AUDIO} from './audio-index.js?v=2';
import {createGrammar} from './grammar.js';

import { cardExamples } from './card-examples.js';
import { startVocabularyCourse } from '../vocabulary-course.js';

const entries = vocabulary.map(word => ({...word, example: cardExamples[word.id]}));

startVocabularyCourse({
  entries, units, evaluate, forSearch, spellingTask, audioIndex: KO_AUDIO, createGrammar,
  targetLanguage: 'ko', mainUnits: 8,
  coursePrefix: 'hanyuwed:ko:snu1a:', previewPrefix: 'hanyuwed:ko:preview:',
  legacyKey: 'hanyuwed-ko-snu1a-v1', alternateAudio: ['영','공'],
  title: ['LingUWED · Корейский', 'LingUWED · Koreys tili'],
  intro: ['8 уроков SNU Korean 1A и дополнительные слова', 'SNU Korean 1A darsligidan 8 ta dars va qo‘shimcha so‘zlar'],
  writingSide: ['На карточке · хангыль', 'Kartochkada · hangul'],
  answerInstructions: {
    meaning: ['Напиши слово или выражение хангылем.', 'So‘z yoki iborani hangulda yoz.'],
    spelling: ['Напиши хангылем и проверь пробелы.', 'Hangulda yoz va bo‘sh joylarni tekshir.'],
    dictation: ['Прослушай и напиши хангылем.', 'Tingla va hangulda yoz.']
  },
  keyboardFeedback: ['Введи ответ корейской раскладкой.', 'Javobni koreys klaviaturasida yoz.'],
  voiceNotice: ['Для диктанта нужен корейский голос устройства. Выбери письменное упражнение или включи корейский голос.',
    'Diktant uchun qurilmada koreyscha ovoz kerak. Yozma mashqni tanla yoki koreyscha ovozni yoq.']
});
