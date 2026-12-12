// revision-5
const contexts = [
  ['На знакомстве и при заполнении анкеты.', 'Tanishuvda va so‘rovnomani to‘ldirishda.'],
  ['На языковой встрече разговор идёт о странах и языках.', 'Til uchrashuvida mamlakatlar va tillar haqida gap ketmoqda.'],
  ['В городе ты объясняешь, куда пойти и что находится рядом.', 'Shaharda qayerga borish va yaqin atrofda nima borligini tushuntiryapsan.'],
  ['Разговор с друзьями об увлечениях, семье и планах.', 'Do‘stlar bilan qiziqishlar, oila va rejalar haqida suhbat.'],
  ['Вы договариваетесь о встрече и обсуждаете распорядок дня.', 'Siz uchrashuvni kelishyapsiz va kun tartibini muhokama qilyapsiz.'],
  ['Ты обсуждаешь поездку с попутчиками.', 'Hamrohlaring bilan sayohatni muhokama qilyapsan.'],
  ['За столом или на приёме у врача нужно объяснить, что происходит.', 'Dasturxon atrofida yoki shifokor qabulida vaziyatni tushuntirish kerak.'],
  ['Вы готовитесь к встрече и делитесь новостями.', 'Siz uchrashuvga tayyorlanyapsiz va yangiliklarni bo‘lishyapsiz.'],
];

const taskContexts = {
  'Articles indéfinis': ['Назови то, что увидел или услышал, впервые.', 'Ko‘rgan yoki eshitgan narsangni birinchi marta tilga ol.'],
  'Se présenter': ['На знакомстве назови имя указанного человека.', 'Tanishuvda ko‘rsatilgan kishining ismini ayt.'],
  'Avoir au présent': ['У собеседника спрашивают о возрасте.', 'Suhbatda yosh haqida so‘rashmoqda.'],
  'Quel et quelle': ['Нужные данные ещё неизвестны. Задай вопрос.', 'Kerakli ma’lumot hali noma’lum. Savol ber.'],
  'Verbes en -ger': ['Расскажи от имени группы или уточни, кто выполняет действие.', 'Guruh nomidan gapir yoki ishni kim bajarayotganini aniqlashtir.'],
  'Pays et prépositions': ['На встрече уточняют, кто из какой страны и где работает.', 'Uchrashuvda kim qayerdan ekani va qayerda ishlashini aniqlashyapti.'],
  'Oui et si': ['Собеседник сомневается. Подтверди сам факт.', 'Suhbatdosh ikkilanmoqda. Holatning o‘zini tasdiqla.'],
  'Accord de beau': ['Ты делишься впечатлением о том, что увидел в городе.', 'Shaharda ko‘rgan narsang haqidagi taassurotingni aytyapsan.'],
  'Passé récent et futur proche': ['Вы обсуждаете, что только что произошло или вот-вот случится.', 'Hozirgina yuz bergan yoki yaqinda yuz beradigan voqeani muhokama qilyapsiz.'],
  'Impératif': ['Подскажи попутчику или группе следующий шаг.', 'Hamrohingga yoki guruhga keyingi qadamni ko‘rsat.'],
  'Pronom y': ['Место уже назвали. Ответь, не повторяя его.', 'Joyning nomi aytildi. Uni takrorlamay javob ber.'],
  'Articles partitifs': ['Расскажи, что подали или что обычно едят.', 'Nima tortilganini yoki odatda nima yeyilishini ayt.'],
  'Avoir mal à': ['На приёме уточняют, что именно болит.', 'Shifokor qabulida aynan qayer og‘riyotganini aniqlashyapti.'],
  'Quantité et négation': ['Обсуди, чего много или чего нет на кухне.', 'Oshxonada nima ko‘pligi yoki yo‘qligini ayt.'],
  'Impératif pronominal': ['Дай совет человеку, которому нужен отдых.', 'Dam olishga muhtoj odamga maslahat ber.'],
  'Mettre au présent': ['Вы распределяете действия по рецепту.', 'Retseptdagi ishlarni o‘zaro taqsimlayapsiz.'],
  'Compléments directs': ['Собеседник уже знает, о каком предмете или человеке речь.', 'Suhbatdosh qaysi buyum yoki odam haqida gap ketayotganini biladi.'],
  'Compléments indirects': ['Уточни, кому адресовано действие, не повторяя имени.', 'Ismni takrorlamay, ish kimga qaratilganini aniqlashtir.'],
};

const prefixTopics = new Set(['Articles indéfinis','Articles démonstratifs','Accord de beau','Possessifs']);
const pluralPossessive = /\b(?:mes|tes|ses|nos|vos|leurs)\b/iu;
const sentencePrefix = (topic, template, sample) => {
  if (!prefixTopics.has(topic) || /[.!?]\s*$/u.test(template)) return '';
  return /^(?:ces|des)\b/iu.test(sample) || pluralPossessive.test(sample) ? 'Ce sont ' : 'C’est ';
};
const sentence = value => /[.!?]$/u.test(value) ? value : value + '.';
const normalize = text => text.trim().replace(/\s+/gu, ' ');
const fill = (template, answer) => sentence(normalize(template.replace('___', answer).replace(/\s*\([^()]*\)/gu, '')));
const parts = text => text.split(/\s+(?![?!;:])/u);
const phrasalErrors = {
  'Articles indéfinis': {un:'une', une:'un', des:'un'},
  'Être au présent': {suis:'es', es:'suis', est:'sommes', sommes:'êtes', êtes:'sont', sont:'est'},
  'Avoir au présent': {ai:'as', as:'ai', a:'avons', avons:'avez', avez:'ont', ont:'a'},
  'Quel et quelle': {Quel:'Quelle', Quelle:'Quel'},
  'Articles démonstratifs': {ce:'cette', cet:'cette', cette:'cet', ces:'cet'},
  'Accord de beau': {beau:'belle', bel:'belle', belle:'bel'},
  'Mettre au présent': {mets:'mettons', met:'mettez', mettons:'met', mettez:'mettent', mettent:'mettez'},
  'Choisir au présent': {choisis:'choisissons', choisit:'choisissez', choisissons:'choisit', choisissez:'choisissent', choisissent:'choisissez'},
  'Oui et si': {Oui:'Si', Si:'Oui'},
};

// Pair each incorrect example with one grammatical correction from the same lesson.
// A duplicated slot is ungrammatical even when another form would merely change the meaning.
function makeSample(item, topic) {
  const answer = item.accepted[0];
  const prefix = sentencePrefix(topic, item.title, item.solution);
  const frame = prefix + item.title;
  const correction = fill(frame, answer);
  const wrongForm = phrasalErrors[topic]?.[answer] ?? (answer + ' ' + answer);
  return { frame, correction, wrong: fill(frame, wrongForm), wrongForm, answer, item };
}

function explanation(sample) {
  const [ru, uz] = sample.item.rule;
  return [
    ru + ' В этом задании нужна форма «' + sample.answer + '».',
    uz + ' Bu mashqda «' + sample.answer + '» shakli kerak.',
  ];
}

function incorrectForm(sample) {
  if (sample.wrongForm === sample.answer + ' ' + sample.answer) {
    return [
      'Форма «' + sample.answer + '» по ошибке поставлена дважды. Здесь достаточно одного употребления.',
      '«' + sample.answer + '» shakli xato qilib ikki marta qo‘yilgan. Bu yerda bir marta ishlatish yetarli.',
    ];
  }
  return [
    'В этой фразе «' + sample.wrongForm + '» нужно заменить на «' + sample.answer + '».',
    'Bu gapda «' + sample.wrongForm + '» o‘rniga «' + sample.answer + '» ishlatiladi.',
  ];
}

function meanings(sample) {
  const instruction = sample.item.label.map(text => text
    .replace(/^(?:Впиши|Вставь|Добавь|Запиши) /u, 'Используй ')
    .replace(/(ni yozing|ni yoz|ni qo‘ying)\./u, 'ni qo‘lla.'));
  const frame = sample.frame.replace('___', '…');
  return instruction.map(text => text + ' ' + frame);
}

function previousFrenchBank(exercises, definitions) {
  const grammarTopics = definitions.map(([unit, id, ru, uz]) => ({ id, unit, term: id, title: [ru, uz] }));
  const bank = Object.fromEntries(grammarTopics.map(({ id, unit }) => {
    const samples = exercises.filter(item => item.topic[0] === id).map(item => makeSample(item, id));
    // Separate the examples for recognition, word order and written production.
    const pickSamples = samples.slice(0, 8);
    const pick = pickSamples.map((sample, i) => {
      const find = i >= 4;
      const others = [...pickSamples.slice(i + 1), ...pickSamples.slice(0, i)];
      const optionSet = new Map();
      for (const other of others) {
        const text = find ? other.correction : other.wrong;
        if (optionSet.size < (find ? 3 : 2) && text !== sample.correction && text !== sample.wrong && !optionSet.has(text)) {
          optionSet.set(text, other);
        }
      }
      return {
        find, options: find ? [sample.wrong, ...optionSet.keys()] : [sample.correction, sample.wrong, ...optionSet.keys()],
        optionExplanations: find ? [incorrectForm(sample), null, null, null] :
          [null, incorrectForm(sample), ...[...optionSet.values()].map(incorrectForm)],
        ...(find ? { correction: sample.correction } : {}),
        ...(id === 'Oui et si' ? { scene: taskContexts[id] } : {}),
        explanation: explanation(sample),
      };
    });
    const contextual = sample => ({
      scene: taskContexts[id] ?? contexts[unit - 1],
      meaning: meanings(sample),
      explanation: explanation(sample),
    });
    const build = samples.slice(8, 16).map(sample => {
      const tokens = parts(sample.correction);
      return {
        ...contextual(sample),
        ...(tokens.length > 1 ? {parts:tokens} : {parts:sample.correction.split(/(?<=-)/u), join:''}),
      };
    });
    const write = samples.slice(16, 24).map(sample => ({
      ...contextual(sample), answers: [sample.correction], construction: id,
    }));
    return [id, { pick, build, write }];
  }));
  return { bank, grammarTopics };
}

import {bank,topics} from './revised.js';
export function createFrenchBank(...args) {return {bank, grammarTopics:topics,previousBank:previousFrenchBank(...args).bank}}
