import {entries as vocabulary, units} from './data.js?v=3';
import {evaluate, forSearch, spellingTask} from './answers.js?v=4';
import {KO_AUDIO} from './audio-index.js?v=2';
import {createGrammar} from './grammar-formats.js?v=73';

import { cardExamples } from './card-examples.js?v=1';
import { cardExampleNote } from './card-example-note.js?v=1';
import { startVocabularyCourse } from '../vocabulary-course.js?v=4';

const entries = vocabulary.map(word => {
  const example = cardExamples[word.id];
  return {...word, example, exampleNote: cardExampleNote(word.id, example)};
});

startVocabularyCourse({
  entries, units, evaluate, forSearch, spellingTask, audioIndex: KO_AUDIO, createGrammar,
  targetLanguage: 'ko', referenceLayout: true, mainUnits: 8,
  coursePrefix: 'hanyuwed:ko:snu1a:', previewPrefix: 'hanyuwed:ko:preview:',
  legacyKey: 'hanyuwed-ko-snu1a-v1', alternateAudio: ['영','공'],
  title: ['LingUWED · Корейский', 'LingUWED · Koreys tili'],
  intro: ['Выбери один или несколько уроков.', 'Bitta yoki bir nechta darsni tanla.'],
  writingSide: ['На карточке · хангыль', 'Kartochkada · hangul'],
  answerInstructions: {
    meaning: ['Введи хангыль', 'Hangulda yoz'],
    spelling: ['Напиши хангылем и проверь пробелы.', 'Hangulda yoz va bo‘sh joylarni tekshir.'],
    dictation: ['Прослушай и напиши хангылем.', 'Tingla va hangulda yoz.']
  },
  keyboardFeedback: ['Введи ответ корейской раскладкой.', 'Javobni koreys klaviaturasida yoz.'],
  voiceNotice: ['Для диктанта нужен корейский голос устройства. Выбери письменное упражнение или включи корейский голос.',
    'Diktant uchun qurilmada koreyscha ovoz kerak. Yozma mashqni tanla yoki koreyscha ovozni yoq.']
});
