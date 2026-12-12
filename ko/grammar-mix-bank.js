// revision-5
import { grammarTopics } from './grammar-bank.js?v=1';
import { entries } from './data.js?v=3';
import { adaptCourseTopics, sentenceParts } from '../grammar-from-course.js';

const scenes = {
  greetings: ['Ты разговариваешь с новым знакомым.', 'Yangi tanishing bilan gaplashyapsan.'],
  'topic-and-copula': ['На встрече участники представляются и говорят о своей работе.', 'Uchrashuvda qatnashchilar tanishib, kasbini aytishyapti.'],
  'formal-copula': ['На официальной встрече уточняют, кто пришёл.', 'Rasmiy uchrashuvda kimlar kelganini aniqlashtirishyapti.'],
  'not-a-noun': ['Организатор ошибся, записывая данные о гостях.', 'Tashkilotchi mehmonlar haqidagi ma’lumotni yozishda adashdi.'],
  existence: ['Вы проверяете, какие вещи уже на месте.', 'Qaysi buyumlar joyida ekanini tekshiryapsiz.'],
  'this-that-thing': ['Два человека обсуждают разложенные рядом вещи.', 'Ikki kishi atrofdagi buyumlar haqida gaplashyapti.'],
  'give-me': ['Ты стоишь у прилавка и просишь нужную вещь.', 'Peshtaxta oldida kerakli buyumni so‘rayapsan.'],
  'noun-and': ['Вы вместе составляете список вещей.', 'Birga buyumlar ro‘yxatini tuzyapsiz.'],
  'present-polite': ['Ты рассказываешь новому знакомому о повседневных делах.', 'Yangi tanishingga kundalik ishlaringni aytyapsan.'],
  'object-marker': ['Ты объясняешь, чем занят.', 'Nima bilan band ekaningni tushuntiryapsan.'],
  'action-place': ['Собеседник спрашивает, где можно заниматься привычными делами.', 'Suhbatdoshing odatdagi ishlar qayerda bajarilishini so‘raydi.'],
  'short-negation': ['Друг ошибся, описывая твои привычки.', 'Do‘sting odatlaringni tasvirlashda adashdi.'],
  'here-is': ['Ты показываешь гостю окрестности.', 'Mehmonga atrofni ko‘rsatyapsan.'],
  location: ['Вас попросили проверить, где лежат вещи.', 'Buyumlar qayerda ekanini tekshirishni so‘rashdi.'],
  destination: ['Вы обсуждаете маршрут на сегодня.', 'Bugungi yo‘nalishni muhokama qilyapsiz.'],
  'spatial-relations': ['Друг ищет место по твоей подсказке.', 'Do‘sting maslahatingga qarab joyni izlayapti.'],
  calendar: ['Обсуждаете дату встречи и сверяете календарь.', 'Uchrashuv sanasini muhokama qilib, taqvimni tekshiryapsiz.'],
  'time-marker': ['Вы договариваетесь, когда заняться делами.', 'Ishlarni qachon qilishni kelishib olyapsiz.'],
  'past-tense': ['Собеседник спрашивает о том, что уже произошло.', 'Suhbatdoshing bo‘lib o‘tgan voqealar haqida so‘rayapti.'],
  sequence: ['Ты описываешь, как прошло время.', 'Vaqting qanday o‘tganini tasvirlayapsan.'],
  'polite-request': ['Тебе нужно вежливо попросить человека о помощи.', 'Odamdan odob bilan yordam so‘rashing kerak.'],
  counters: ['Ты заказываешь еду или напитки у прилавка.', 'Peshtaxta oldida ovqat yoki ichimlik buyurtma qilyapsan.'],
  'adjective-subject': ['Вы делитесь впечатлениями о том, что видите.', 'Ko‘rayotgan narsalaringiz haqida taassurot bo‘lishyapsiz.'],
  also: ['Собеседник уже назвал один пример. Добавь к нему другой.', 'Suhbatdoshing bir misol keltirdi. Yana bir misol qo‘sh.'],
  'irregular-b': ['Вы обсуждаете погоду или впечатления от вещей и еды.', 'Ob-havo yoki narsa va taomlardan olgan taassurotingizni muhokama qilyapsiz.'],
  but: ['Собеседник услышал лишь одну сторону. Ты добавляешь противоположный факт.', 'Suhbatdoshing faqat bir tomonni eshitdi. Qarama-qarshi fikrni qo‘sh.'],
  'formal-predicate': ['Ты говоришь на официальной встрече.', 'Rasmiy uchrashuvda gapiryapsan.'],
  'adjective-and': ['Ты рассказываешь о двух признаках или двух событиях.', 'Ikki belgi yoki ikki voqea haqida gapiryapsan.'],
  suggestion: ['У вас с другом появилось свободное время. Предложи занятие.', 'Do‘sting bilan bo‘sh vaqtingiz bor. Biror mashg‘ulotni taklif qil.'],
  'irregular-d': ['Вы рассказываете друг другу о разных делах.', 'Bir-biringizga turli ishlar haqida gapiryapsiz.'],
  'demonstrative-noun': ['Ты обсуждаешь вещи, на которые можно указать или о которых уже говорили.', 'Ko‘rsatish mumkin bo‘lgan yoki oldin tilga olingan narsalarni muhokama qilyapsan.'],
  observation: ['Ты только что узнал или заметил что-то новое.', 'Hozirgina yangi narsani bilding yoki payqading.'],
};

const forms = entries.flatMap(entry => entry.forms.map(form => ({form, entry})))
  .sort((a, b) => b.form.length - a.form.length);
const meanings = {
  없어요: ['нет', 'yo‘q'], 있어요: ['есть', 'bor'], 주세요: ['пожалуйста, дайте', 'iltimos, bering'],
  가요: ['идти', 'bormoq'], 와요: ['приходить', 'kelmoq'], 갔어요: ['пошёл', 'bordi'],
  아니요: ['нет', 'yo‘q'], 안: ['не', 'emas'], 아닙니다: ['не является', 'emas'],
  해요: ['делать', 'qilmoq'], 했어요: ['сделал', 'qildi'],
  이거는: ['это рядом со мной', 'menga yaqin bu narsa'], 그거는: ['это рядом с тобой', 'senga yaqin shu narsa'], 저거는: ['это вдали', 'uzoqdagi ana u narsa'],
  앞에: ['перед', 'oldida'], 뒤에: ['позади', 'orqasida'], 옆에: ['рядом', 'yonida'],
  위에: ['сверху', 'ustida'], 밑에: ['снизу', 'ostida'], 아래에: ['снизу', 'ostida'], 안에: ['внутри', 'ichida'],
  한: ['один', 'bir'], 두: ['два', 'ikki'], 세: ['три', 'uch'], 네: ['четыре', 'to‘rt'],
};

function lexicalParts(word, _entries, unit) {
  const gloss = meanings[word];
  if (gloss) return [{ru: gloss[0], uz: gloss[1], unit}];
  const exact = forms.find(({form, entry}) => entry.unit <= unit && form === word);
  if (exact) return [exact.entry];
  const partial = forms.find(({form, entry}) => entry.unit <= unit && form.length > 1 &&
    (word.startsWith(form) || (form.endsWith('다') && word.startsWith(form.slice(0,-1)))));
  return partial ? [partial.entry] : [];
}

function sentencePartsInKorean(sentence) {
  const parts = sentenceParts(sentence.trim().split(/\s+/u));
  if (parts.length < 2) {
    const segments = parts[0]?.match(/^(.+?)(안녕하세요|하십니까|하세요|계세요|가세요|갑습니다|워요|어요|아요|이에요|예요|입니다|입니까|었어요|았어요|해요|고요)$/u);
    if (segments) return {parts: segments.slice(1), join: ''};
  }
  return {parts, join: ' '};
}

function complete(value, topic, task) {
  if (topic === 'noun-and') return value + ' 있어요.';
  if (topic === 'calendar') return value + '이에요.';
  if (topic === 'irregular-b' && task.answers[0].endsWith('지만')) return value + ' 좋아요.';
  if (topic === 'irregular-d' && task.answers[0].endsWith('고')) return value + ' 공부해요.';
  if (topic === 'greetings' && (value === '안녕하십니까' || value === '안녕하십니까요')) return value + '?';
  return value;
}

function clean(text) {
  return text.replace(/[\p{Script=Hangul}]+(?:\s+[\p{Script=Hangul}]+)*/gu,'')
    .replace(/\(\s*\)/gu, '').replace(/(^|\s)[-—]+(?=\s|[.,]|$)/gu,' ')
    .replace(/\s+([.,:!?])/gu,'$1').replace(/\s+/gu,' ').trim();
}

export const previousBank = adaptCourseTopics(grammarTopics, entries, {
  scenes,
  clean,
  lexicalParts,
  additional: {
    suggestion: [
      {prompt: '학교에 ___?', answers: ['갈까요'], options: ['가을까요','갈을까요','갑을까요'],
        cue: ['Предложи другу пойти в школу.','Do‘stingga maktabga borishni taklif qil.']},
      {prompt: '도서관에서 ___?', answers: ['공부할까요'], options: ['공부하을까요','공부할을까요','공부합을까요'],
        cue: ['Предложи заниматься в библиотеке.','Kutubxonada shug‘ullanishni taklif qil.']},
    ],
  },
  cue: task => {
    const date = task.prompt.match(/^(\d+)월 (\d+)일 → ___$/u);
    if (!date) return null;
    const [,month,day] = date;
    return [`Скажи, что сегодня ${day}.${month}. Запиши дату буквами.`,`Bugun ${day}.${month} ekanini ayt. Sanani harflar bilan yoz.`];
  },
  words: answer => answer.replace(/[.!?,]/gu,' ').split(/\s+/u).filter(Boolean),
  prompt: task => task.prompt.includes(' → ') ? '___' : task.prompt,
  parts: sentencePartsInKorean,
  complete,
  stop: '.',
  normalize: answer => answer.trim().replace(/[.!?]+$/u,'').replace(/\s+/gu,' '),
  invalid: (answer, topic) => {
    const combinations = topic.unit >= 4 ? ['에를', '이을', '가가']
      : topic.unit >= 3 ? ['를을', '이을', '가가'] : ['은는', '이가가', '는는'];
    return combinations.map(ending => answer + ending);
  },
  reply: answer => /없어요|아닙니다|\b안 /u.test(answer) ? '아니요, ' : '네, ',
  replyParts: (reply, {parts, join}) => ({
    parts: [join ? reply.trimEnd() : reply, ...parts], join,
  }),
  findScene: ['В черновике есть одна грамматическая ошибка. Найди предложение с ошибкой.',
    'Qoralamada bitta grammatik xato bor. Xato gapni top.'],
  replyScene: ['Тебе задали вопрос. Начни ответ с «да» или «нет» и поясни.',
    'Senga savol berishdi. «Ha» yoki «yo‘q» bilan javob berib, izohla.'],
  defaultCue: ['Передай указанный смысл одной фразой.', 'Berilgan ma’noni bitta gapda ifodala.'],
});

export {bank as korean} from './revised.js';
