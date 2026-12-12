import { startVocabularyCourse } from '../vocabulary-course.js?v=4';
import { entries, units } from './data.js?v=1';
import { evaluate, forSearch, spellingTask } from './answers.js?v=1';
import { JA_AUDIO } from './audio-index.js';
import { createGrammar } from './grammar-formats.js?v=73';
import { cardExampleNote } from './card-example-note.js?v=1';

startVocabularyCourse({
  entries: entries.map(word=>({...word, exampleNote:cardExampleNote(word)})),
  units, evaluate, forSearch, spellingTask, audioIndex: JA_AUDIO, createGrammar,
  targetLanguage: 'ja', coursePrefix: 'hanyuwed:ja:minna1:',
  title: ['LingUWED · Японский', 'LingUWED · Yapon tili'],
  intro: ['Minna no Nihongo I · уроки 1–10', 'Minna no Nihongo I · 1–10-darslar'],
  writingSide: ['На карточке · японский', 'Kartochkada · yaponcha'],
  answerInstructions: {
    meaning: ['Напиши слово или выражение по-японски.', 'So‘z yoki iborani yaponcha yoz.'],
    spelling: ['Напиши по-японски без лишних пробелов.', 'Yaponcha yoz, ortiqcha bo‘sh joy qoldirma.'],
    dictation: ['Прослушай и запиши по-японски.', 'Tingla va yaponcha yozib ol.']
  },
  keyboardFeedback: ['Введи ответ японской раскладкой.', 'Javobni yapon klaviaturasida yoz.'],
  voiceNotice: ['Для диктанта нужна запись или японский голос устройства.',
    'Diktant uchun audioyozuv yoki qurilmada yaponcha ovoz kerak.']
});
