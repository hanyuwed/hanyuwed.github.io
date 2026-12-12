// revision-5
import { grammarTopics } from './grammar-bank.js?v=1';
import { lessonVocabulary } from './data.js?v=1';
import { normalizeGrammar } from './answers.js?v=1';
import { adaptCourseTopics, sentenceParts } from '../grammar-from-course.js';

const scenes = {
  copula: ['Идёт знакомство. Назови профессию или уточни сведения о человеке.', 'Tanishuv bo‘lyapti. Kasbni ayt yoki odam haqidagi ma’lumotni aniqlashtir.'],
  'also-affiliation': ['Вы выясняете, кто где учится или работает.', 'Kim qayerda o‘qishi yoki ishlashini aniqlayapsiz.'],
  objects: ['Ты с собеседником рассматриваешь вещи в комнате.', 'Suhbatdoshing bilan xonadagi buyumlarni ko‘ryapsan.'],
  possession: ['После занятия осталось несколько вещей. Сверьте, чьи они.', 'Darsdan keyin buyumlar qoldi. Kimniki ekanini tekshiring.'],
  'answers-and-alternatives': ['Собеседник не уверен и ждёт уточнения.', 'Suhbatdoshing ishonchi komil emas va aniqlik kutyapti.'],
  places: ['Гость ориентируется в незнакомом здании.', 'Mehmon notanish binoda yo‘l topyapti.'],
  'origin-price': ['У прилавка обсуждают цену и происхождение вещей.', 'Peshtaxta yonida buyumlarning narxi va kelib chiqishi haqida gaplashishyapti.'],
  'clock-and-time': ['Вы сверяете часы и обсуждаете расписание.', 'Soatni tekshirib, jadval haqida gaplashyapsiz.'],
  'verb-tense': ['Собеседник сравнивает обычный распорядок с прошедшим днём.', 'Suhbatdoshing odatdagi kun tartibini o‘tgan kun bilan solishtiryapti.'],
  range: ['Ты сверяешь расписание и часы работы.', 'Jadval va ish vaqtini tekshiryapsan.'],
  motion: ['Ты объясняешь, куда, как и с кем едешь.', 'Qayerga, qanday va kim bilan ketayotganingni tushuntiryapsan.'],
  'travel-questions': ['Вы обсуждаете, кто и когда куда отправляется.', 'Kim qayerga qachon ketishini gaplashyapsiz.'],
  'object-and-action': ['Другу интересно, что ты делаешь и где.', 'Do‘sting nima qilishing va qayerdaligingni bilmoqchi.'],
  invitations: ['У тебя с другом появилось свободное время.', 'Do‘sting bilan bo‘sh vaqtingiz bor.'],
  means: ['Объясни, чем пользуешься или на каком языке говоришь.', 'Nimadan foydalanishing yoki qaysi tilda gapirishingni ayt.'],
  exchange: ['Вы выясняете, кто кому что передал.', 'Kim kimga nima berganini aniqlashyapsiz.'],
  already: ['Тебя спрашивают, закончил ли ты одно из дел.', 'Ishlardan birini tugatgan-tugatmaganingni so‘rashdi.'],
  'adjective-predicate': ['Ты рассказываешь, какое впечатление произвёл предмет или место.', 'Narsa yoki joy qanday taassurot qoldirganini aytyapsan.'],
  'adjective-modifier': ['Собеседнику нужно описать предмет, чтобы тебя поняли.', 'Suhbatda seni tushunishlari uchun buyumni ta’riflash kerak.'],
  'degree-contrast': ['Вы сравниваете впечатления о вещах и местах.', 'Buyumlar va joylar haqidagi taassurotlaringizni taqqoslayapsiz.'],
  preferences: ['На встрече вы обсуждаете то, что вам нравится и что вы понимаете.', 'Uchrashuvda nimani yoqtirish va tushunishingizni muhokama qilyapsiz.'],
  extent: ['Собеседнику важно знать, насколько хорошо ты знаком с предметом разговора.', 'Suhbatdoshing mavzuni qanchalik yaxshi bilishingni aniqlashtirmoqchi.'],
  reason: ['Объясни причину поступка или попроси объяснить её.', 'Ishning sababini tushuntir yoki sababini so‘ra.'],
  existence: ['Вы проверяете, что есть в комнате или поблизости.', 'Xonada yoki yaqin atrofda nimalar borligini tekshiryapsiz.'],
  position: ['Укажи, где искать нужную вещь.', 'Kerakli narsani qayerdan izlashni ayt.'],
  'examples-and-confirmation': ['Друг просит привести примеры или уточнить сказанное.', 'Do‘sting misol keltirishingni yoki aytilgan fikrni aniqlashtirishingni so‘raydi.'],
};

const forms = lessonVocabulary.flatMap(entry => entry.forms.map(form => ({form, entry})))
  .sort((a,b) => b.form.length - a.form.length);
const particles = /^[はがのをにでとねよかもへい]$/u;
const boundaries = /[、，,。！？.!?=＝:：；;「」―—]/u;

function lexicalAt(sentence, unit) {
  return forms.find(({form, entry}) => entry.unit <= unit && !particles.test(form) && sentence.startsWith(form));
}

function lexicalParts(sentence, _, unit) {
  const found = [];
  let working = sentence;
  while (working.length) {
    const match = lexicalAt(working, unit);
    if (match) {
      working = working.slice(match.form.length);
      found.push(match.entry);
    } else {
      working = working.slice(1);
    }
  }
  return found;
}

function parts(answer, task, topic) {
  if (task.tokens?.length) {
    const slot = answer.slice(task.prompt.indexOf('___'), answer.length - task.prompt.split('___')[1].length);
    const chunks = task.tokens.map(token => token.replace('___', slot));
    if (chunks.join('') === answer) return {parts: sentenceParts(chunks)};
  }
  const chunks = [];
  let working = answer;
  while (working.length) {
    const match = lexicalAt(working, topic.unit);
    if (match) {
      working = working.slice(match.form.length);
      chunks.push(match.form);
    } else {
      if (particles.test(working[0]) || boundaries.test(working[0]) || !chunks.length) chunks.push(working[0]);
      else chunks[chunks.length - 1] += working[0];
      working = working.slice(1);
    }
  }
  return {parts: sentenceParts(chunks)};
}

function clean(text) {
  return text.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー・]+/gu,'')
    .replace(/\(\s*\)/gu,'').replace(/[«»](?=[«»])/gu,'')
    .replace(/\s+([.,:!?])/gu,'$1').replace(/\s+/gu,' ').trim();
}

export const previousBank = adaptCourseTopics(grammarTopics, lessonVocabulary, {
  scenes, clean, lexicalParts, parts,
  words: answer => answer.split(boundaries).filter(Boolean),
  prompt: task => task.prompt,
  complete: value => value.replace(/。\s*[—―]\s*/gu,'。'),
  stop: '。',
  normalize: normalizeGrammar,
  invalid: (answer, topic) => {
    const combinations = topic.unit >= 6 ? ['をが', 'へを', 'がが']
      : topic.unit >= 5 ? ['へはも', 'もも', 'かかは'] : ['はも', 'もも', 'かかは'];
    return combinations.map(ending => answer + ending);
  },
  reply: answer => /(?:ありません|ません|ないです)(?:。|$)/u.test(answer) ? 'いいえ、' : 'はい、',
  replyParts: (reply, {parts}) => ({parts: [reply, ...parts]}),
  findScene: ['Ты проверяешь черновик перед сдачей.', 'Topshirishdan oldin qoralamani tekshiryapsan.'],
  replyScene: ['Тебе задали вопрос. Начни ответ с «да» или «нет» и поясни.',
    'Senga savol berishdi. «Ha» yoki «yo‘q» bilan javob berib, izohla.'],
  defaultCue: ['Передай указанный смысл одной фразой.', 'Berilgan ma’noni bitta gapda ifodala.'],
});

export {bank as japanese} from './revised.js';
