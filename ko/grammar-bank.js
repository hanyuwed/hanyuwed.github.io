// Unit order follows the SNU Korean 1A Student’s Book, Scope and Sequence.
// Use course vocabulary and the grammatical expressions introduced in that unit.
import { entries } from './data.js?v=3';

export const grammarTopics = [];
export const grammarTopicById = new Map();
export const grammarTasks = new Map();
const vocabulary = new Map();
for (const entry of entries.filter(word => word.unit <= 8)) {
  for (const form of entry.forms) if (!vocabulary.has(form)) vocabulary.set(form, entry.unit);
}
const words = text => text.split(' ');
const courseWords = (unit, list) => words(list).map(word => {
  if (!(vocabulary.get(word) <= unit)) throw new Error(`Korean unit ${unit}: ${word} is outside the vocabulary`);
  return word;
});
const hasBatchim = word => (word.charCodeAt(word.length - 1) - 0xac00) % 28 !== 0;
const ending = (word, consonant, vowel) => hasBatchim(word) ? consonant : vowel;
const subject = word => word + ending(word, '이', '가');
const copula = word => ending(word, '이에요', '예요');
const copulaAnswers = word => hasBatchim(word) ? '이에요' : ['예요', '이에요'];
const pair = (ru, uz) => [ru, uz];
const particle = pair('Вставь частицу.', 'Yuklamani qo‘y.');
const polite = pair('Используй вежливую форму на -요.', '-요 bilan tugaydigan odobli shaklni qo‘llang.');
const formal = pair('Используй официально-вежливую форму.', 'Rasmiy-odobli shaklni qo‘llang.');
const topicParticle = pair('Отметь тему предложения.', 'Gap mavzusini belgilovchi yuklamani qo‘y.');
const object = pair('Отметь прямое дополнение.', 'Vositasiz to‘ldiruvchini belgilang.');
const request = pair('Составь вежливую просьбу.', 'Odob bilan iltimos qil.');
const contrast = pair('Соедини части со значением «но».', 'Qismlarni «lekin» ma’nosida bog‘la.');
const join = pair('Соедини части со значением «и».', 'Qismlarni «va» ma’nosida bog‘la.');
const past = pair('Поставь глагол в прошедшее время.', 'Fe’lni o‘tgan zamonga qo‘y.');
const politeForms = ['아요','어요','여요'];
const oneBlank = (stem, after = '.') => `${stem}___${after}`;
const vocabularyHelp = [
  [/음악을/u, '음악', 'музыка', 'musiqa'],
  [/라디오를/u, '라디오', 'радио', 'radio'],
  [/창문을/u, '창문', 'окно', 'deraza'],
  [/선물을/u, '선물', 'подарок', 'sovg‘a'],
  [/복잡(?:하다|해요)/u, '복잡하다', 'здесь «многолюдно»', 'bu yerda «gavjum»'],
  [/맥주/u, '맥주', 'пиво', 'pivo'],
  [/눈사람을/u, '눈사람', 'снеговик', 'qordan yasalgan odam']
];

function addVocabularyHelp(prompt, cue) {
  const text = prompt + ' ' + cue[0];
  const relevant = vocabularyHelp.filter(([pattern]) => pattern.test(text));
  if (!relevant.length) return cue;
  return cue.map((line, language) => line + ' ' +
    relevant.map(([,word,ru,uz]) => word + ' — ' + (language === 0 ? ru : uz) + '.').join(' '));
}

function topic(unit, id, term, title, rule, build) {
  const tasks = [];
  const add = (kind, prompt, cue, answer, alternatives = [], why = rule) => {
    const answers = Array.isArray(answer) ? answer : [answer];
    const options = kind === 'choice'
      ? [answers[0], ...new Set(alternatives.filter(value => !answers.includes(value)))]
      : [];
    const item = {id: `${id}-${tasks.length+1}`, topic:id, unit, kind, prompt, cue:addVocabularyHelp(prompt, cue), answers, options, why};
    tasks.push(item);
    grammarTasks.set(item.id, item);
  };
  const pick = (prompt, cue, answer, options, why) => add('choice', prompt, cue, answer, options, why);
  const type = (prompt, cue, answer, why) => add('input', prompt, cue, answer, [], why);
  // Alternate formats within a topic. Rows may explicitly select a format when
  // a prompt evaluates a full phrase or has several valid forms.
  const drill = (rows, render) => rows.forEach((row, i) => render(row, i % 2 ? (prompt, cue, answer) => type(prompt, cue, answer) : pick, i));
  build({pick, type, drill});
  const entry = {unit, id, term, title, rule, tasks};
  grammarTopics.push(entry);
  grammarTopicById.set(id, entry);
}

const jobs = courseWords(1, '가수 군인 기자 선생님 요리사 의사 학생 회사원');
const countries = courseWords(1, '독일 미국 영국 일본 중국 프랑스 한국 호주');
const objects = courseWords(2, '가방 공책 볼펜 연필 의자 지우개 책 책상 모자 사전 시계 신문 안경 우산 카메라 휴대폰');
const places = courseWords(4, '학교 회사 공원 도서관 식당 극장 백화점 시장 커피숍 집 가게 공항 대사관 미용실 병원 약국 우체국 은행');
const days = courseWords(5, '월요일 화요일 수요일 목요일 금요일 토요일 일요일 주말');
const food = courseWords(6, '갈비탕 김밥 김치 김치찌개 냉면 라면 불고기 비빔밥 샌드위치 스파게티 피자 햄버거 귤 딸기 사과 수박');

// Each row pairs a unit 3 expression with its dictionary-form head, present,
// past, and request forms. The expressions are checked against the site lexicon.
const actions = [
  ['공부하다','공부하다','공부해요','공부했어요','공부하세요'],
  ['밥을 먹다','먹다','먹어요','먹었어요','먹으세요'],
  ['숙제를 하다','하다','해요','했어요','하세요'],
  ['영화를 보다','보다','봐요','봤어요','보세요'],
  ['옷을 사다','사다','사요','샀어요','사세요'],
  ['운동하다','운동하다','운동해요','운동했어요','운동하세요'],
  ['일하다','일하다','일해요','일했어요','일하세요'],
  ['자다','자다','자요','잤어요','자세요'],
  ['책을 읽다','읽다','읽어요','읽었어요','읽으세요'],
  ['친구를 만나다','만나다','만나요','만났어요','만나세요'],
  ['커피를 마시다','마시다','마셔요','마셨어요','마시세요'],
  ['태권도를 배우다','배우다','배워요','배웠어요','배우세요']
];
for (const [base] of actions) {
  if (vocabulary.get(base) !== 3) throw new Error(`Unknown Korean unit 3 expression: ${base}`);
}
const context = phrase => phrase.includes(' ') ? phrase.slice(0, phrase.lastIndexOf(' ')+1) : '';
const stemOf = word => word.slice(0,-1);
const presentCue = base => pair(`Поставь ${base} в форму на -요.`, `${base} fe’lini -요 shakliga qo‘y.`);
const fullActionForms = {
  공부하다: ['공부하여요','공부하였어요'],
  하다: ['하여요','하였어요'],
  보다: ['보아요','보았어요'],
  운동하다: ['운동하여요','운동하였어요'],
  일하다: ['일하여요','일하였어요'],
  마시다: ['마시어요','마시었어요'],
  배우다: ['배우어요','배우었어요']
};
const adjectivePairs = [
  ['책','좋다','좋아요'], ['영화','좋다','좋아요'], ['식당','복잡하다','복잡해요'],
  ['김치','맛있다','맛있어요'], ['냉면','맛있다','맛있어요'], ['불고기','맛있다','맛있어요'],
  ['라면','싸다','싸요'], ['김밥','싸다','싸요'], ['스파게티','비싸다','비싸요'],
  ['시계','비싸다','비싸요'], ['카메라','비싸다','비싸요'], ['우산','비싸다','비싸요'],
  ['사과','싸다','싸요'], ['연필','싸다','싸요'], ['사전','싸다','싸요'],
  ['가방','좋다','좋아요'], ['모자','좋다','좋아요'], ['책상','좋다','좋아요'],
  ['휴대폰','좋다','좋아요'], ['신문','싸다','싸요'], ['시장','복잡하다','복잡해요']
];

const greetingScenarios = [
  ['Утром впервые встречаешь преподавателя. Поздоровайся.','Ertalab ustoz bilan ilk marta uchrashding. Salom ber.', '안녕하세요'],
  ['Вечером приходишь к знакомому. Поздоровайся.','Kechqurun tanishingnikiga kelding. Salom ber.', '안녕하세요'],
  ['Днём ты встречаешь студента и говоришь «Здравствуйте».','Kunduzi talaba bilan uchrashib, salom ber.', '안녕하세요'],
  ['Зайди в кабинет и поприветствуй того, кто там сидит.','Xonaga kirib, ichkarida o‘tirgan kishiga salom ber.', '안녕하세요'],
  ['Учитель говорит тебе «Здравствуйте». Ответь тем же.','Ustoz senga salom berdi. Salomiga javob ber.', '안녕하세요'],
  ['Вы только представились друг другу. Скажи «Приятно познакомиться» с 만나서.','Bir-biringizga o‘zingizni tanishtirdingiz. «Tanishganimdan xursandman»ni 만나서 bilan ayt.', '만나서 반가워요'],
  ['Два студента впервые познакомились. Ответь на «Приятно познакомиться» с 만나서.','Ikki talaba ilk marta tanishdi. «Tanishganimdan xursandman»ga 만나서 bilan javob ber.', '만나서 반가워요'],
  ['Новый знакомый назвал своё имя. Скажи короткое «Рад знакомству».','Yangi tanishing ismini aytdi. «Tanishganimdan xursandman»ni qisqa ayt.', '반가워요'],
  ['Тебя представили новому одногруппнику. Скажи полное «Приятно познакомиться».','Seni yangi guruhdoshingga tanishtirishdi. «Tanishganimdan xursandman»ni to‘liq ayt.', '만나서 반가워요'],
  ['Тебе сказали 만나서 반가워요. Ответь короткой формой.','Senga 만나서 반가워요 deyishdi. Qisqa shaklda javob ber.', '반가워요'],
  ['Уходишь из аудитории. Преподаватель остаётся. Попрощайся.','Xonadan chiqyapsan. Ustoz qoladi. Xayrlash.', '안녕히 계세요'],
  ['Учитель выходит, а ты остаёшься. Попрощайся.','Ustoz chiqib ketyapti, sen qolasan. Xayrlash.', '안녕히 가세요'],
  ['Гость уходит, ты остаёшься дома. Попрощайся.','Mehmon ketyapti, sen uyda qolasan. Xayrlash.', '안녕히 가세요'],
  ['Уходишь из гостей. Хозяин остаётся дома. Попрощайся.','Mehmondan ketyapsan. Mezbon uyda qoladi. Xayrlash.', '안녕히 계세요'],
  ['Вы оба уходите в разные стороны. Что скажешь собеседнику?','Ikkalangiz ikki tomonga ketyapsiz. Suhbatdoshingga nima deysan?', '안녕히 가세요'],
  ['Собеседник остаётся, ты уходишь и слышишь 안녕히 가세요. Ответь.','Suhbatdoshing qoladi, sen ketyapsan va 안녕히 가세요 deb eshitasan. Javob ber.', '안녕히 계세요'],
  ['Собеседник уходит и говорит 안녕히 계세요. Ты остаёшься. Ответь.','Suhbatdoshing ketayotib 안녕히 계세요 dedi. Sen qolasan. Javob ber.', '안녕히 가세요'],
  ['Уходишь после собеседования. Сотрудник остаётся. Попрощайся.','Suhbatdan keyin ketyapsan. Xodim qoladi. Xayrlash.', '안녕히 계세요'],
  ['Новый знакомый уходит первым. Попрощайся с ним.','Yangi tanishing birinchi bo‘lib ketyapti. U bilan xayrlash.', '안녕히 가세요'],
  ['Закончился урок. Ты выходишь, учитель остаётся. Попрощайся.','Dars tugadi. Sen chiqyapsan, ustoz qoladi. Xayrlash.', '안녕히 계세요']
];

topic(1,'greetings','인사말',pair('Приветствия и прощания','Salomlashish va xayrlashish'),
  pair('При встрече говорят 안녕하세요, в официальной речи — 안녕하십니까. При знакомстве говорят 만나서 반가워요 или 반가워요, в официальной речи — 만나서 반갑습니다 или 반갑습니다. Уходящему говорят 안녕히 가세요, остающемуся — 안녕히 계세요.',
    'Uchrashganda 안녕하세요, rasmiy nutqda 안녕하십니까 deyiladi. Tanishganda 만나서 반가워요 yoki 반가워요, rasmiy nutqda 만나서 반갑습니다 yoki 반갑습니다 deyiladi. Ketayotgan kishiga 안녕히 가세요, qolayotgan kishiga 안녕히 계세요 deyiladi.'), ({pick,type}) => {
  const greetings = [...new Set(greetingScenarios.map(row => row[2]))];
  greetingScenarios.forEach(([ru,uz,answer], i) => {
    const cue = i < 10 ? pair(`${ru} Используй вежливую разговорную форму на -요.`,
      `${uz} -요 bilan tugaydigan odobli so‘zlashuv shaklini ishlat.`) : pair(ru,uz);
    if (i % 2) type('___',cue,answer);
    else pick('___',cue,answer,greetings.filter(value => value !== answer));
  });
  pick('___',pair('Официально поздоровайся перед тем, как представиться.','O‘zingni tanishtirishdan oldin rasmiy salom ber.'),
    '안녕하십니까',['안녕하세요','반갑습니다','안녕히 가세요']);
  type('___? 저는 스티븐입니다.',pair('Начни представление с официального приветствия.','Tanishtirishni rasmiy salom bilan boshla.'),'안녕하십니까');
  pick('___',pair('Официально скажи «Приятно познакомиться» с 만나서.','«Tanishganimdan xursandman»ni 만나서 bilan rasmiy ayt.'),
    '만나서 반갑습니다',['만나서 반가워요','안녕하십니까','안녕히 계세요']);
  type('___',pair('Ответь на официальное «Приятно познакомиться».','Rasmiy «Tanishganimdan xursandman»ga javob ber.'),
    ['반갑습니다','만나서 반갑습니다']);
});

topic(1,'topic-and-copula','은/는 · 이에요/예요',pair('Представление: частица темы и «быть»','Tanishtirish: mavzu yuklamasi va «bo‘lmoq»'),
  pair('После конечной согласной ставь 은, после гласной — 는. Связка 이에요 присоединяется к профессии или имени. После гласной её обычно сокращают до 예요.',
    'So‘z undosh bilan tugasa 은, unli bilan tugasa 는 qo‘yiladi. 이에요 bog‘lamasi kasb nomi yoki ismga qo‘shiladi. Unlidan keyin u odatda 예요 shakliga qisqaradi.'), ({pick,type}) => {
  [...jobs,'저','나나','마리코','스티븐'].forEach((word,i) => {
    const [who,role] = [word,jobs[(i+3)%jobs.length]];
    pick(`${who}___ ${role}${copula(role)}.`,topicParticle,ending(who,'은','는'),['은','는']);
    type(`저는 ${word}___.`,polite,copulaAnswers(word));
  });
});

topic(1,'formal-copula','입니다 · 입니까?',pair('Официальное утверждение и вопрос','Rasmiy darak va so‘roq'),
  pair('В официальной речи утверждение с существительным заканчивается на 입니다, вопрос — на 입니까. Конечная буква существительного форму не меняет.',
    'Rasmiy nutqda otli darak gapga 입니다, so‘roq gapga 입니까 qo‘shiladi. Otning oxirgi harfi shaklni o‘zgartirmaydi.'), ({pick,type}) => {
  [...jobs,...countries.slice(0,4).map(country => `${country} 사람`)].forEach(word => {
    pick(`저는 ${word}___.`,pair('Закончи официальное утверждение.','Rasmiy darak gapni tugat.'),'입니다',['입니까','이에요','예요']);
    type(`${word}___?`,pair('Закончи официальный вопрос.','Rasmiy so‘roq gapni tugat.'),'입니까');
  });
});

topic(1,'not-a-noun','이/가 아닙니다',pair('Отрицание с существительным','Ot bilan inkor'),
  pair('Чтобы сказать «не является», используй существительное с 이 после согласной или 가 после гласной, затем отдельно 아닙니다.',
    '«Emas» ma’nosida ot undosh bilan tugasa 이, unli bilan tugasa 가 qo‘shiladi. 아닙니다 alohida yoziladi.'), ({pick,type}) => {
  [...jobs,...countries.slice(0,4).map(country => `${country} 사람`)].forEach(word => {
    pick(`저는 ${word}___ 아닙니다.`,pair('Выбери форму из пары 이/가.','이/가 juftligidan mosini tanla.'),ending(word,'이','가'),['이','가']);
    type(`저는 ${subject(word)} ___.`,pair('Допиши отрицательную связку в официальном стиле.','Rasmiy uslubdagi inkor bog‘lamasini yoz.'),'아닙니다');
  });
});

topic(2,'existence','이/가 있어요 · 없어요',pair('Есть или нет предмета','Buyum bor yoki yo‘q'),
  pair('있어요 означает «есть», 없어요 — «нет». Перед ними у предмета ставится 이 после согласной и 가 после гласной.',
    '있어요 — «bor», 없어요 — «yo‘q». Buyum nomi undosh bilan tugasa 이, unli bilan tugasa 가 qo‘shiladi.'), ({pick,type}) => {
  objects.slice(0,12).forEach((word,i) => {
    const positive = i%3 !== 1;
    const form = positive ? '있어요' : '없어요';
    pick(`${word}___ ${form}.`,particle,ending(word,'이','가'),['이','가','을','를']);
    type(`${subject(word)} ___.`,positive ? pair('Скажи, что предмет есть.','Buyum borligini ayt.') : pair('Скажи, что предмета нет.','Buyum yo‘qligini ayt.'),form);
  });
});

const distanceCues = [
  pair('Предмет рядом с говорящим.','Buyum gapiruvchiga yaqin.'),
  pair('Предмет рядом с собеседником.','Buyum suhbatdoshga yaqin.'),
  pair('Предмет вдали от обоих.','Buyum ikkalasidan ham uzoqda.')
];
topic(2,'this-that-thing','이거는 · 그거는 · 저거는',pair('«Это» и «то» без существительного','Otsiz «bu», «shu» va «ana u»'),
  pair('이거는 указывает на предмет рядом с говорящим, 그거는 — рядом с собеседником, 저거는 — далеко от обоих. Разговорные сокращения: 이건, 그건, 저건.',
    '이거는 gapiruvchiga, 그거는 suhbatdoshga yaqin, 저거는 ikkalasidan uzoq narsani ko‘rsatadi. So‘zlashuvdagi qisqa shakllar: 이건, 그건, 저건.'), ({pick,type}) => {
  const full = ['이거는','그거는','저거는'];
  const short = ['이건','그건','저건'];
  objects.slice(0,12).forEach((word,i) => {
    const distance = i%3;
    pick(`___ ${word}${copula(word)}.`,distanceCues[distance],full[distance],full);
    type(`${full[distance]} ${word}___.`,polite,copulaAnswers(word));
  });
  distanceCues.forEach((cue,i) => type(`___ ${objects[i+12]}${copula(objects[i+12])}.`,cue,[full[i],short[i]]));
});

topic(2,'give-me','주세요',pair('Как попросить предмет','Buyumni so‘rash'),
  pair('К названию предмета добавь отдельно 주세요. С этим выражением просьба звучит вежливо.',
    'Buyum nomidan keyin 주세요 alohida yoziladi. Bu shakl iltimosni odobli ifodalaydi.'), ({pick,type}) => {
  objects.forEach((word,i) => {
    if (i%2) type(`${word} ___.`,request,'주세요');
    else pick(`${word} ___.`,request,'주세요',['있어요','없어요',copula(word)]);
  });
  objects.slice(0,6).forEach(word => {
    const entry = entries.find(item => item.unit===2 && item.hangul===word);
    type('___',pair(`Попроси этот предмет целой фразой: ${entry.ru}.`,`Shu buyumni to‘liq ibora bilan so‘ra: ${entry.uz}.`),
      [`${word} 주세요`,`${word}${ending(word,'을','를')} 주세요`]);
  });
});

topic(2,'noun-and','하고 · 과/와',pair('«И» между существительными','Otlar orasida «va»'),
  pair('하고 подходит после любого существительного. В паре 과/와 после конечной согласной пишется 과, после гласной — 와. Частица пишется слитно с первым словом.',
    '하고 istalgan otdan keyin ishlatiladi. 과/와 juftligida undoshdan keyin 과, unlidan keyin 와 keladi. Yuklama birinchi so‘zga qo‘shib yoziladi.'), ({pick,type}) => {
  objects.slice(0,12).forEach((word,i) => {
    const next = objects[(i+5)%objects.length];
    pick(`${word}___ ${next}`,pair('Выбери форму из пары 과/와.','과/와 juftligidan mosini tanla.'),ending(word,'과','와'),['과','와']);
    type(`${next}___ ${word}`,pair('Впиши разговорную частицу «и» на 하고.','So‘zlashuvdagi «va» yuklamasi 하고 ni yoz.'),'하고');
  });
});

function wrongForms(base, answer, endings) {
  const stem = stemOf(base);
  return [...new Set(endings.map(form => stem+form))].filter(value => value !== answer);
}

topic(3,'present-polite','-아요/어요',pair('Вежливое настоящее время','Odobli hozirgi zamon'),
  pair('Если последняя гласная основы — ㅏ или ㅗ, обычно добавляй -아요. С другими гласными используй -어요. 하다 меняется на 해요. Гласные часто сливаются: 보다 → 봐요, 마시다 → 마셔요.',
    'O‘zakning oxirgi unlisi ㅏ yoki ㅗ bo‘lsa, odatda -아요 qo‘sh. Boshqa unlilarda -어요 ishlatiladi. 하다 → 해요. Unlilar ko‘pincha qo‘shiladi: 보다 → 봐요, 마시다 → 마셔요.'), ({pick,type}) => {
  actions.forEach(([full,base,present]) => {
    const fullForm = fullActionForms[base]?.[0];
    const answers = fullForm ? [present,fullForm] : present;
    pick(context(full)+'___.',presentCue(base),answers,wrongForms(base,present,politeForms));
    type('저는 '+context(full)+'___.',presentCue(base),answers);
  });
});

topic(3,'object-marker','을/를',pair('Частица прямого дополнения','Vositasiz to‘ldiruvchi yuklamasi'),
  pair('У прямого дополнения ставь 을 после конечной согласной и 를 после гласной. Например, 책을 읽어요 и 커피를 마셔요.',
    'Vositasiz to‘ldiruvchi undosh bilan tugasa 을, unli bilan tugasa 를 keladi. Masalan, 책을 읽어요 va 커피를 마셔요.'), ({drill}) => {
  const rows = [
    ['밥','먹어요'],['숙제','해요'],['영화','봐요'],['옷','사요'],['책','읽어요'],['친구','만나요'],['커피','마셔요'],['태권도','배워요'],
    ['한국어','공부해요'],['신문','읽어요'],['책상','사요'],['우산','사요'],['가방','사요'],['의자','사요'],['연필','사요'],
    ['사전','사요'],['휴대폰','사요'],['모자','사요'],['공책','사요'],['볼펜','사요'],['안경','사요'],['카메라','사요']
  ];
  drill(rows, ([word,verb],add) => add(`${word}___ ${verb}.`,object,ending(word,'을','를'),['을','를','이','가']));
});

topic(3,'action-place','에서',pair('Место действия','Harakat sodir bo‘ladigan joy'),
  pair('Для места, где происходит действие, ставь 에서 после названия места. Например, 도서관에서 책을 읽어요.',
    'Harakat qayerda sodir bo‘lishini bildirish uchun joy nomiga 에서 qo‘sh: 도서관에서 책을 읽어요.'), ({drill}) => {
  const rows = [
    ['학교','공부해요'],['학교','친구를 만나요'],['회사','일해요'],['회사','밥을 먹어요'],['공원','운동해요'],['공원','친구를 만나요'],
    ['도서관','책을 읽어요'],['도서관','공부해요'],['식당','밥을 먹어요'],['식당','친구를 만나요'],['극장','영화를 봐요'],
    ['백화점','옷을 사요'],['백화점','친구를 만나요'],['시장','옷을 사요'],['시장','가방을 사요'],['커피숍','커피를 마셔요'],
    ['커피숍','숙제를 해요'],['집','자요'],['집','숙제를 해요'],['집','영화를 봐요'],['집','신문을 읽어요'],['학교','태권도를 배워요']
  ];
  drill(rows, ([place,verb],add) => add(`${place}___ ${verb}.`,pair('Укажи место действия.','Harakat joyini ko‘rsat.'),'에서',['을','를','이']));
});

topic(3,'short-negation','안 + V',pair('Короткое отрицание с 안','안 bilan qisqa inkor'),
  pair('안 пишется отдельно перед глаголом. В сочетании «существительное + 하다» можно поставить 안 перед 해요: 숙제를 안 해요, 운동을 안 해요.',
    '안 fe’ldan oldin alohida yoziladi. «Ot + 하다» birikmasida 안 ni 해요 oldiga qo‘yish mumkin: 숙제를 안 해요, 운동을 안 해요.'), ({pick,type}) => {
  for (const [full,base,present] of actions) {
    const noun = {공부하다:'공부를 ',운동하다:'운동을 ',일하다:'일을 '}[base];
    const head = noun ?? context(full);
    const verb = noun ? '해요' : present;
    const fullVerb = fullActionForms[noun ? '하다' : base]?.[0];
    const answers = fullVerb ? [`안 ${verb}`, `안 ${fullVerb}`] : `안 ${verb}`;
    pick(`${head}___ ${verb}.`,pair('Сделай короткое отрицание.','Qisqa inkor hosil qil.'),'안',['네','아니요']);
    type(`저는 ${head}___.`,pair(`Вырази отрицание с 안 и глаголом ${base}.`, `안 va ${base} fe’li bilan inkorni ifodala.`),answers);
  }
});

topic(4,'here-is','여기가 N이에요/예요',pair('«Здесь находится…»','«Bu yer…»'),
  pair('여기가 указывает на место, где находится говорящий. 거기가 указывает на место рядом с собеседником, а 저기가 — на видимое место вдали от обоих. К названию места добавь 이에요. После гласной форму обычно сокращают до 예요.',
    '여기가 gapiruvchi turgan joyni bildiradi. 거기가 suhbatdoshga yaqin joyni, 저기가 esa ikkalasidan uzoqda ko‘rinib turgan joyni bildiradi. Joy nomiga 이에요 qo‘sh. Unlidan keyin u odatda 예요 shakliga qisqaradi.'), ({pick,type}) => {
  places.forEach((place,i) => {
    if (i%2) type(`여기가 ${place}___.`,polite,copulaAnswers(place));
    else pick(`여기가 ${place}___.`,polite,copulaAnswers(place),['이에요','예요','입니다']);
  });
  places.slice(0,6).forEach(place => type(`___ ${place}${copula(place)}.`,pair('Начни со слова «здесь» и частицы из правила.','Gapni «bu yer» va qoidadagi yuklama bilan boshla.'),'여기가'));
  const forms = ['여기가','거기가','저기가'];
  pick('___ 은행이에요.',pair('Банк рядом с собеседником. Укажи на это место.','Bank suhbatdoshga yaqin. Shu joyni ko‘rsat.'),'거기가',forms);
  pick('___ 공항이에요.',pair('Аэропорт виден вдали от вас обоих. Укажи на него.','Aeroport ikkalangizdan uzoqda ko‘rinib turibdi. Uni ko‘rsat.'),'저기가',forms);
});

topic(4,'location','에 있어요 · 에 없어요',pair('Где находится предмет или человек','Buyum yoki kishi qayerdaligi'),
  pair('После места, где кто-то или что-то находится, ставится 에. 있어요 означает «находится», 없어요 — «его там нет».',
    'Kishi yoki narsa turgan joy nomiga 에 qo‘shiladi. 있어요 — «bor», 없어요 — «u yerda yo‘q». '), ({pick,type}) => {
  const pairs = [
    ['책','도서관'],['학생','학교'],['선생님','학교'],['의사','병원'],['회사원','회사'],['요리사','식당'],
    ['볼펜','집'],['가방','회사'],['신문','가게'],['사전','도서관'],['시계','백화점'],['카메라','집']
  ];
  pairs.forEach(([thing,place],i) => {
    const present = i%3!==1;
    const form = present ? '있어요' : '없어요';
    pick(`${subject(thing)} ${place}___ ${form}.`,pair('Отметь место, где кто-то или что-то находится.','Kishi yoki narsa turgan joyni belgila.'),'에',['에서','을','하고']);
    const cue = present ? pair('Скажи, что человек или предмет там находится.','Kishi yoki buyum u yerda borligini ayt.') : pair('Скажи, что его там нет.','U yerda yo‘qligini ayt.');
    const prompt = `${subject(thing)} ${place}에 ___.`;
    if (present && thing === '선생님') type(prompt,cue,[form,'계세요'],
      pair('있어요 означает «находится». О преподавателе можно также сказать 계세요, чтобы выразить уважение.',
        '있어요 «bor» degani. Ustoz haqida hurmat bilan aytganda 계세요 ham ishlatiladi.'));
    else type(prompt,cue,form);
  });
});

topic(4,'destination','에 가요 · 에 와요',pair('Куда идут или приходят','Qayerga borish yoki kelish'),
  pair('К месту назначения добавляй 에. 가요 описывает движение туда, 와요 — движение сюда или к собеседнику.',
    'Bormoqchi bo‘lgan joy nomiga 에 qo‘shiladi. 가요 — u yerga borish, 와요 — bu yerga yoki suhbatdosh tomonga kelish.'), ({pick,type}) => {
  places.slice(0,12).forEach((place,i) => {
    const coming = i%2!==0;
    const verb = coming ? '와요' : '가요';
    pick(`${place}___ ${verb}.`,pair('Укажи пункт назначения.','Boriladigan joyni ko‘rsat.'),'에',['에서','을','이']);
    type(`${place}에 ___.`,coming ? pair('Используй «приходить» (오다).','«Kelmoq» (오다) fe’lini ishlat.') : pair('Используй «идти» (가다).','«Bormoq» (가다) fe’lini ishlat.'),verb);
  });
});

topic(4,'spatial-relations','앞 · 뒤 · 옆 · 위 · 밑 · 아래 · 안',pair('Спереди, сзади, рядом и внутри','Oldida, orqasida, yonida va ichida'),
  pair('Сначала поставь ориентир, затем слово положения, затем 에: 책상 위에. 밑 и 아래 могут обозначать положение «под», а 안 — «внутри».',
    'Avval mo‘ljal bo‘lgan buyum, keyin joylashuv so‘zi, so‘ng 에 keladi: 책상 위에. 밑 va 아래 — «tagida», 안 — «ichida». '), ({drill}) => {
  const positions = {
    앞:pair('перед','oldida'),뒤:pair('позади','orqasida'),옆:pair('рядом','yonida'),위:pair('наверху','ustida'),
    밑:pair('под','tagida'),아래:pair('ниже','pastida'),안:pair('внутри','ichida')
  };
  const rows = [
    ['약국','병원','앞'],['가방','의자','뒤'],['시계','책상','옆'],['연필','책상','위'],['신문','책상','밑'],['가방','책상','아래'],['공책','가방','안'],
    ['도서관','학교','앞'],['은행','회사','뒤'],['식당','가게','옆'],['책','책상','위'],['안경','책상','밑'],['의자','시계','아래'],['지우개','가방','안'],
    ['친구','극장','앞'],['의자','책상','뒤'],['카메라','시계','옆'],['모자','책상','위'],['우산','책상','밑'],['책','의자','아래'],['볼펜','가방','안']
  ];
  drill(rows, ([thing,anchor,pos],add) => {
    const [ru,uz] = positions[pos];
    const equivalent = pos==='밑' || pos==='아래' ? ['밑','아래'] : [pos];
    const choices = Object.keys(positions).filter(item => !equivalent.includes(item)).slice(0,3);
    add(`${subject(thing)} ${anchor} ___에 있어요.`,pair(`Укажи положение «${ru}» относительно указанного места или предмета.`, `Ko‘rsatilgan narsaga nisbatan «${uz}» joylashuvini ayt.`),[pos,...equivalent.filter(item=>item!==pos)],choices);
  });
});

const sinoDigits = ['','일','이','삼','사','오','육','칠','팔','구'];
function sino(number) {
  if (number<10) return sinoDigits[number];
  return (number>=20?sinoDigits[Math.floor(number/10)]:'')+'십'+sinoDigits[number%10];
}
const monthName = number => number===6 ? '유월' : number===10 ? '시월' : sino(number)+'월';

topic(5,'calendar','월 · 일 · 요일',pair('Даты и дни недели','Sanalar va hafta kunlari'),
  pair('Месяц и число называют китайско-корейскими числительными. Месяц всегда идёт первым. Для июня используй 유월, для октября 시월. У названий дней недели окончание 요일.',
    'Oy va kun xitoycha kelib chiqishli sonlar bilan aytiladi, oy oldin keladi. Iyun — 유월, oktabr — 시월. Hafta kunlari 요일 bilan tugaydi.'), ({pick,type}) => {
  const dates = [[1,1],[2,3],[3,8],[4,11],[5,19],[6,4],[7,20],[8,16],[9,30],[10,6],[11,12],[12,25],[6,10],[10,31],[4,26],[12,24]];
  dates.forEach(([month,day],i) => {
    const prompt = `${month}월 ${day}일 → ___`;
    const cue = pair('Напиши чтение даты хангылем: месяц, затем число.','Sanani hangulda yoz: avval oy, keyin kun.');
    const answer = `${monthName(month)} ${sino(day)}일`;
    if (i%2===0 || month===6 || month===10) pick(prompt,pair('Выбери корейское чтение даты.','Sananing koreyscha o‘qilishini tanla.'),answer,
      [`${sino(month)}월 ${sino(day)}일`, `${sino(day)}일 ${monthName(month)}`, `${monthName(month)} ${sino(day===31?30:day+1)}일`]);
    else {
      const months = [monthName(month), sino(month) + ' 월'];
      const days = [sino(day) + '일', sino(day) + ' 일'];
      type(prompt,cue,months.flatMap(monthText => days.map(dayText => monthText + ' ' + dayText)));
    }
  });
  days.slice(0,7).forEach((day,i) => {
    const {ru,uz} = entries.find(item => item.hangul===day);
    if (i%2) type('___',pair(`Напиши день недели: ${ru}.`,`Hafta kunini yoz: ${uz}.`),day);
    else pick('___',pair(`Выбери день недели: ${ru}.`,`Hafta kunini tanla: ${uz}.`),day,days.slice(0,7).filter(item=>item!==day).slice(0,3));
  });
});

topic(5,'time-marker','시간 + 에',pair('Когда? Частица времени 에','Qachon? Vaqt yuklamasi 에'),
  pair('После дня недели, даты или 주말 ставь 에, если обозначаешь время действия. С 어제, 오늘, 내일 и 지금 эта частица обычно опускается.',
    'Harakat vaqtini bildirish uchun hafta kuni, sana yoki 주말 dan keyin 에 qo‘y. 어제, 오늘, 내일 va 지금 bilan odatda 에 ishlatilmaydi.'), ({pick,type}) => {
  const cues = ['친구를 만나요','공부해요','일해요','운동해요','영화를 봐요','책을 읽어요','옷을 사요','태권도를 배워요'];
  days.forEach((day,i) => {
    pick(`${day}___ ${cues[i]}.`,pair('Отметь время действия.','Harakat vaqtini belgila.'),'에',['에서','을','하고']);
    type(`${day}___ ${cues[(i+4)%cues.length]}.`,pair('Впиши частицу времени.','Vaqt yuklamasini yoz.'),'에');
  });
  [[1,1],[3,3],[4,14],[5,8],[8,25],[11,21]].forEach(([month,day],i) =>
    type(`${month}월 ${day}일___ ${cues[i]}.`,pair('Впиши частицу после даты.','Sanadan keyin yuklamani yoz.'),'에'));
  for (const [when,ru,uz] of [['어제','вчера','kecha'],['오늘','сегодня','bugun'],['내일','завтра','ertaga'],['지금','сейчас','hozir']]) {
    const end = when==='어제' ? '공부했어요' : '공부해요';
    pick(`___ ${end}.`,pair(`Как сказать «${ru}» в начале предложения?`,`Gap boshida «${uz}» qanday aytiladi?`),when,[when+'에',when+'에서']);
  }
});

topic(5,'past-tense','-았어요/었어요',pair('Прошедшее время','O‘tgan zamon'),
  pair('Если последняя гласная основы — ㅏ или ㅗ, для прошедшего времени добавляй -았어요. С другими гласными используй -었어요. 하다 даёт 했어요. При слиянии гласных 보다 даёт 봤어요, а 마시다 — 마셨어요.',
    'O‘zakning oxirgi unlisi ㅏ yoki ㅗ bo‘lsa, o‘tgan zamon uchun -았어요 qo‘sh. Boshqa unlilarda -었어요 ishlatiladi. 하다 → 했어요. Unlilar qo‘shilganda 보다 → 봤어요, 마시다 → 마셨어요.'), ({pick,type}) => {
  actions.forEach(([full,base,present,answer],i) => {
    const cue = pair(`Поставь ${base} в прошедшее время.`,`${base} fe’lini o‘tgan zamonga qo‘y.`);
    const fullForm = fullActionForms[base]?.[1];
    const answers = fullForm ? [answer,fullForm] : answer;
    pick(`${days[i%days.length]}에 ${context(full)}___.`,cue,answers,[present,...wrongForms(base,answer,['았어요','었어요','였어요'])]);
    type(`어제 ${context(full)}___.`,cue,answers);
  });
});

topic(5,'sequence','V-고',pair('Последовательность действий','Harakatlar ketma-ketligi'),
  pair('Чтобы связать действия, убери 다 из словарной формы первого глагола и присоедини 고. Время обычно видно по последнему глаголу.',
    'Harakatlarni bog‘lash uchun birinchi fe’lning lug‘at shaklidan 다 ni olib, 고 qo‘sh. Zamon odatda oxirgi fe’lda ifodalanadi.'), ({drill}) => {
  const next = ['밥을 먹었어요','공부했어요','영화를 봤어요','친구를 만났어요','책을 읽었어요','운동했어요','집에 갔어요','커피를 마셨어요', '숙제를 했어요','옷을 샀어요'];
  const combinations = actions.flatMap(([full,base,,previous],i) => [2,5].map(offset => {
    const index = (i+offset)%next.length;
    const end = next[index] === context(full)+previous ? next[(index+1)%next.length] : next[index];
    return [full,base,end];
  }));
  drill(combinations, ([full,base,end],add) => add(`${context(full)}___ ${end}.`,
    pair(`Первое действие: ${base}. Соедини его со вторым через -고.`,`Birinchi harakat: ${base}. Uni ikkinchisi bilan -고 yordamida bog‘la.`),
    stemOf(base)+'고',[stemOf(base)+'다',stemOf(base)+'고요']));
});

topic(6,'polite-request','-(으)세요',pair('Вежливая просьба с глаголом','Fe’l bilan odobli iltimos'),
  pair('После согласной обычно добавляется -으세요, после гласной — -세요. Например, 앉다 → 앉으세요 и 오다 → 오세요.',
    'Undoshdan keyin odatda -으세요, unlidan keyin -세요 keladi. Masalan, 앉다 → 앉으세요 va 오다 → 오세요.'), ({pick,type}) => {
  actions.forEach(([full,base,present,,answer]) => {
    const cue = pair(`Попроси вежливо выполнить действие ${base}.`, `${base} harakatini bajarishni odob bilan so‘ra.`);
    pick(context(full)+'___.',cue,answer,[present,...wrongForms(base,answer,['으세요','세요'])]);
    type(`여기에서 ${context(full)}___.`,cue,answer);
  });
  type('여기에 ___.',pair('Пригласи собеседника сюда. Используй 오다 («приходить»).','Suhbatdoshingni bu yerga taklif qil. 오다 fe’lini ishlat.'),'오세요');
  type('여기에 ___.',pair('Попроси собеседника сесть здесь. Используй 앉다 («садиться»).','Suhbatdoshingdan bu yerga o‘tirishini so‘ra. 앉다 fe’lini ishlat.'),'앉으세요');
});

const amounts = courseWords(6,'하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열');
const counterForms = ['한','두','세','네',...amounts.slice(4)];
topic(6,'counters','개 · 병 · 잔 · 그릇',pair('Счётные слова для предметов, бутылок, чашек и порций','Buyum, shisha, piyola va kosa uchun sanoq so‘zlari'),
  pair('Сначала предмет, затем исконно корейское число и счётное слово. Перед счётным словом 하나, 둘, 셋, 넷 меняются на 한, 두, 세, 네.',
    'Avval buyum, keyin sof koreyscha son va sanoq so‘zi keladi. Sanoq so‘zidan oldin 하나, 둘, 셋, 넷 shakllari 한, 두, 세, 네 ga o‘zgaradi.'), ({pick,type}) => {
  const rows = [
    ['사과','개',pair('штука','dona')],['맥주','병',pair('бутылки','shisha')],
    ['커피','잔',pair('чашки','piyola')],['냉면','그릇',pair('порции в миске','kosa')],
    ['귤','개',pair('штук','dona')],['물','병',pair('бутылок','shisha')],
    ['커피','잔',pair('чашек','piyola')],['갈비탕','그릇',pair('порций в миске','kosa')],
    ['피자','개',pair('целых пицц','dona')],['김치찌개','그릇',pair('порций в миске','kosa')]
  ];
  rows.forEach(([noun,counter,[ru,uz]],i) => {
    const n = i+1;
    const word = counterForms[i];
    const [ruHint,uzHint] = noun==='물' ? pair('물 — вода. ','물 — suv. ') : pair('','');
    pick(`${noun} ___ ${counter} 주세요.`,pair(`${ruHint}Вставь число ${n} словами.`,`${uzHint}${n} sonini harflar bilan yoz.`),word,
      [amounts[i],sino(n),counterForms[(i+1)%counterForms.length]]);
    type(`${noun} ${word} ___ 주세요.`,pair(`${ruHint}Количество — ${n} ${ru}. Впиши счётное слово.`,`${uzHint}${n} ${uz}. Sanoq so‘zini yoz.`),counter);
    if (i<4) type(`${noun} ___ 주세요.`,pair(`Количество — ${n} ${ru}. Допиши число и счётное слово.`,`${n} ${uz}. Son va sanoq so‘zini yoz.`),`${word} ${counter}`);
  });
});

topic(6,'adjective-subject','N이/가 A-아요/어요',pair('Описание предмета с 이/가','Buyumni 이/가 bilan tasvirlash'),
  pair('При нейтральном описании предмета ставь 이 после согласной и 가 после гласной, а прилагательное поставь в форму на -아요/어요.',
    'Buyumni tasvirlashda undoshdan keyin 이, unlidan keyin 가 qo‘sh. Sifatni -아요/어요 shakliga qo‘y.'), ({pick,type}) => {
  adjectivePairs.forEach(([noun,base,answer],i) => {
    if(i%2) type(`${subject(noun)} ___.`,pair(`Поставь ${base} в форму на -요.`,`${base} sifatini -요 shakliga qo‘y.`),answer);
    else pick(`${noun}___ ${answer}.`,pair('Отметь предмет, который описывают.','Tasvirlanayotgan buyumni belgila.'),ending(noun,'이','가'),['이','가','을','를']);
  });
});

topic(6,'also','도',pair('«Тоже» с существительным','Otga qo‘shiladigan «ham»'),
  pair('도 означает «тоже» и пишется слитно. В простой фразе оно занимает место частиц 은/는, 이/가 и 을/를. Например, 저는 김밥도 먹어요.',
    '도 «ham» ma’nosini beradi va qo‘shib yoziladi. Sodda gapda u 은/는, 이/가 yoki 을/를 o‘rniga keladi. Masalan, 저는 김밥도 먹어요.'), ({drill}) => {
  const rows = [
    ...food.slice(0,10).map(noun => [`저는 ${noun}`,'먹어요']),
    ['커피','마셔요'],['책','읽어요'],['신문','읽어요'],['사전','있어요'],['우산','있어요'],['안경','있어요'],
    ['가방','사요'],['모자','사요'],['학생','와요'],['선생님','와요'],['친구','와요'],['저','공부해요'],['회사원','먹어요'],['의사','와요']
  ];
  drill(rows, ([head,verb],add) => add(`${head}___ ${verb}.`,pair('Добавь «тоже» к выделенному пропуском слову.','Bo‘sh joydan oldingi so‘zga «ham» ma’nosini qo‘sh.'),'도',['은','가','를']));
});

const weather = [
  ['덥다','더워요','덥습니다'],['춥다','추워요','춥습니다'],['따뜻하다','따뜻해요','따뜻합니다'],
  ['시원하다','시원해요','시원합니다'],['흐리다','흐려요','흐립니다'],['맑다','맑아요','맑습니다']
];
const irregularB = [
  ['덥다','더워요','더웠어요','여름에는','어제는'],['춥다','추워요','추웠어요','겨울에는','어제는'],
  ['가볍다','가벼워요','가벼웠어요','모자가'],['무겁다','무거워요','무거웠어요','가방이'],
  ['쉽다','쉬워요','쉬웠어요','숙제가'],['어렵다','어려워요','어려웠어요','한국어가'],
  ['맵다','매워요','매웠어요','김치가']
];

topic(7,'irregular-b','ㅂ 불규칙',pair('Чередование ㅂ в прилагательных','Sifatlarda ㅂ almashinuvi'),
  pair('У этих слов ㅂ перед гласным окончанием меняется на 우: 덥다 → 더워요. Перед согласным окончанием ㅂ остаётся: 덥지만. Правило относится к словам с чередованием.',
    'Bu so‘zlarda unli qo‘shimchadan oldin ㅂ → 우 bo‘ladi: 덥다 → 더워요. Undoshdan oldin ㅂ saqlanadi: 덥지만. Qoida ㅂ almashadigan so‘zlarga tegishli.'), ({pick,type}) => {
  irregularB.forEach(([base,present,previous,head,pastHead = `어제 ${head}`]) => {
    const stem = stemOf(base);
    pick(`${head} ___.`,pair(`${base}: выбери форму на -요.`,`${base}: -요 shaklini tanla.`),present,[stem+'어요',stem+'아요',previous]);
    type(`${pastHead} ___.`,pair(`${base}: напиши форму прошедшего времени.`,`${base}: o‘tgan zamon shaklini yoz.`),previous);
    type(`${head} ___`,pair(`${base}: присоедини -지만.`,`${base} sifatiga -지만 qo‘sh.`),stem+'지만');
  });
});

const interestHints = {
  '재미있어요': pair('재미있다 — интересно. ', '재미있다 — qiziqarli. '),
  '재미없어요': pair('재미없다 — неинтересно. ', '재미없다 — qiziq emas. ')
};

topic(7,'but','-지만',pair('Противопоставление «но»','«Lekin» bilan qarama-qarshilik'),
  pair('Добавь -지만 к основе первой части. Следом поставь то, что ей противопоставляется. -지만 присоединяется к глаголам и прилагательным.',
    'Birinchi qismdagi fe’l yoki sifat o‘zagiga -지만 qo‘sh. Keyin unga qarama-qarshi fikrni ayt.'), ({drill}) => {
  const rows = [
    ['겨울에는','춥다','눈이 안 와요'],['여름에는','덥다','비가 안 와요'],['오늘은','흐리다','비는 안 와요'],['오늘은','맑다','추워요'],
    ['김치가','맵다','맛있어요'],['냉면이','맛있다','비싸요'],['가방이','무겁다','좋아요'],['카메라가','비싸다','좋아요'],
    ['한국어가','어렵다','재미있어요'],['숙제가','쉽다','재미없어요'],['모자가','싸다','좋아요'],['책이','비싸다','재미있어요'],
    ['오늘은','따뜻하다','내일은 추워요'],['오늘은','시원하다','여름에는 더워요'],['학교에','가다','도서관에는 안 가요'],
    ['책을','읽다','신문은 안 읽어요'],['공부를','하다','숙제는 안 해요'],['일을','하다','오늘은 안 해요'],
    ['시장에서 옷을','사다','가방은 안 사요'],['커피를','마시다','물은 안 마셔요'],['운동을','하다','태권도는 안 배워요'],['집에서','자다','회사에서는 안 자요']
  ];
  drill(rows, ([head,base,end],add) => {
    const [ru,uz] = interestHints[end] ?? pair('','');
    add(`${head} ___ ${end}.`,pair(`${ru}${contrast[0]} Используй ${base}.`,`${uz}${contrast[1]} ${base} ni ishlat.`),
      stemOf(base)+'지만',[stemOf(base)+'고',stemOf(base)+'다']);
  });
});

topic(7,'formal-predicate','-습니다/ㅂ니다 · -습니까/ㅂ니까',pair('Официальные окончания глаголов и прилагательных','Fe’l va sifatlarning rasmiy qo‘shimchalari'),
  pair('При согласной в основе используй -습니다 или -습니까. При гласной используй -ㅂ니다 или -ㅂ니까. У основ на ㄹ эта буква выпадает перед ㅂ.',
    'O‘zak undosh bilan tugasa -습니다 yoki -습니까 qo‘sh. Unli bilan tugasa -ㅂ니다 yoki -ㅂ니까 qo‘shiladi. ㄹ bilan tugagan o‘zakda ㅂ oldidan ㄹ tushadi.'), ({pick,type}) => {
  const rows = [...weather.map(([base,present,statement])=>['날씨가',base,present,statement]),
    ['밥을','먹다','먹어요','먹습니다'],['책을','읽다','읽어요','읽습니다'],['커피를','마시다','마셔요','마십니다'],
    ['회사에서','일하다','일해요','일합니다'],['집에','가다','가요','갑니다'], ['눈사람을','만들다','만들어요','만듭니다']];
  rows.forEach(([head,base,present,statement]) => {
    const question = statement.replace(/니다$/u,'니까');
    pick(`${head} ___.`,pair(`${formal[0]} Утверждение с ${base}.`,`${formal[1]} ${base} bilan darak gap.`),statement,[present,question,stemOf(base)+'습니다']);
    type(`${head} ___?`,pair(`${formal[0]} Вопрос с ${base}.`,`${formal[1]} ${base} bilan so‘roq gap.`),question);
  });
});

topic(7,'adjective-and','A/V-고',pair('Два признака или факта через -고','-고 bilan ikki belgi yoki dalil'),
  pair('Присоедини -고 к основе первого прилагательного или глагола, чтобы перечислить два признака или факта. Например, 따뜻하고 맑아요.',
    'Ikki belgi yoki dalilni sanash uchun birinchi sifat yoki fe’l o‘zagiga -고 qo‘sh. Masalan, 따뜻하고 맑아요.'), ({drill}) => {
  const rows = [
    ['날씨가','따뜻하다','맑아요'],['날씨가','맑다','시원해요'],['날씨가','흐리다','비가 와요'],['날씨가','덥다','비가 와요'],
    ['날씨가','춥다','눈이 와요'],['날씨가','시원하다','맑아요'],['여름에는','덥다','비가 와요'],['겨울에는','춥다','눈이 와요'],
    ['가을에는','시원하다','날씨가 맑아요'],['봄에는','따뜻하다','날씨가 좋아요'],['가방이','가볍다','싸요'],['책이','가볍다','재미있어요'],
    ['김치가','맵다','맛있어요'],['라면이','싸다','맛있어요'],['불고기가','맛있다','비싸요'],['카메라가','가볍다','좋아요'],
    ['신문이','싸다','재미있어요'],['사전이','무겁다','비싸요'],['숙제가','쉽다','재미있어요'],['한국어가','어렵다','재미있어요'],
    ['눈이','오다','날씨가 추워요'],['비가','오다','날씨가 흐려요'],['책을','읽다','공부해요'],['공원에서 운동을','하다','친구를 만나요']
  ];
  drill(rows, ([head,base,end],add) => {
    const [ru,uz] = interestHints[end] ?? pair('','');
    add(`${head} ___ ${end}.`,pair(`${ru}${join[0]} Используй ${base}.`,`${uz}${join[1]} ${base} ni ishlat.`),
      stemOf(base)+'고',[stemOf(base)+'지만',stemOf(base)+'다']);
  });
});

const leisure = [
  ['게임을 하다','하다','할까요','하네요'],['골프를 치다','치다','칠까요','치네요'],['기타를 치다','치다','칠까요','치네요'],
  ['농구를 하다','하다','할까요','하네요'],['당구를 치다','치다','칠까요','치네요'],['스케이트를 타다','타다','탈까요','타네요'],
  ['스키를 타다','타다','탈까요','타네요'],['자전거를 타다','타다','탈까요','타네요'],['축구를 하다','하다','할까요','하네요'],
  ['테니스를 치다','치다','칠까요','치네요'],['피아노를 치다','치다','칠까요','치네요'],['낮잠을 자다','자다','잘까요','자네요'],
  ['노래방에 가다','가다','갈까요','가네요'],['찜질방에 가다','가다','갈까요','가네요'],['등산을 하다','하다','할까요','하네요'],
  ['산책을 하다','하다','할까요','하네요'],['여행을 하다','하다','할까요','하네요']
];
for (const [base] of leisure) {
  if (vocabulary.get(base) !== 8) throw new Error(`Unknown Korean unit 8 expression: ${base}`);
}

topic(8,'suggestion','-(으)ㄹ까요?',pair('Предложение «Давай…?»','«…qilamizmi?» taklifi'),
  pair('Для предложения добавь -을까요? после согласной и -ㄹ까요? после гласной. Если в конце основы уже есть ㄹ, вторую ㄹ не добавляй: 만들다 → 만들까요?',
    'Taklif uchun undoshdan keyin -을까요?, unlidan keyin -ㄹ까요? qo‘sh. O‘zak allaqachon ㄹ bilan tugagan bo‘lsa, yana ㄹ qo‘shilmaydi: 만들다 → 만들까요?'), ({drill,type}) => {
  const rows = [...leisure,
    ['영화를 보다','보다','볼까요'], ['밥을 먹다','먹다','먹을까요'], ['책을 읽다','읽다','읽을까요'],
    ['친구를 만나다','만나다','만날까요'],['커피를 마시다','마시다','마실까요']];
  drill(rows, ([full,base,answer],add) => add(`${context(full)}___?`,
    pair(`Предложи выполнить действие ${base}.`,`${base} harakatini taklif qil.`),answer,
    [stemOf(base)+'을까요',stemOf(base)+'고','같이 '+stemOf(base)+'다']));
  type('눈사람을 ___?',pair('Предложи слепить снеговика. Используй 만들다.','Qorbobo yasashni taklif qil. 만들다 fe’lini ishlat.'),'만들까요');
});

topic(8,'irregular-d','ㄷ 불규칙',pair('Чередование ㄷ в глаголах','Fe’llarda ㄷ almashinuvi'),
  pair('У 듣다 и 걷다 ㄷ превращается в ㄹ перед гласным окончанием. Перед -고 остаётся ㄷ. У 닫다 и 받다 ㄷ сохраняется и перед гласной.',
    '듣다 va 걷다 fe’llarida unli oldidan ㄷ → ㄹ bo‘ladi. -고 oldidan ㄷ qoladi. 닫다 va 받다 da unli oldidan ham ㄷ saqlanadi.'), ({pick,type}) => {
  const rows = [
    ['음악을','듣다','들어요','들었어요','들을까요','слушать','tinglamoq'],
    ['공원에서','걷다','걸어요','걸었어요','걸을까요','идти пешком','piyoda yurmoq'],
    ['라디오를','듣다','들어요','들었어요','들을까요','слушать','tinglamoq'],
    ['창문을','닫다','닫아요','닫았어요','닫을까요','закрывать','yopmoq'],
    ['선물을','받다','받아요','받았어요','받을까요','получать','olmoq']
  ];
  rows.forEach(([head,base,present,previous,proposal,ru,uz]) => {
    const stem = stemOf(base);
    pick(`${head} ___.`,pair(`Выбери форму ${base} («${ru}») на -요.`,`${base} («${uz}») fe’lining -요 shaklini tanla.`),present,[stem+'어요',stem+'아요',previous]);
    type(`어제 ${head} ___.`,pair(`${base} («${ru}»): ${past[0]}`,`${base} («${uz}»): ${past[1]}`),previous);
    type(`${head} ___?`,pair(`Предложи действие ${base} («${ru}»).`,`${base} («${uz}») harakatini taklif qil.`),proposal);
    type(`${head} ___`,pair(`Присоедини -고 к ${base} («${ru}»).`,`${base} («${uz}») fe’liga -고 qo‘sh.`),stem+'고');
  });
});

topic(8,'demonstrative-noun','이 · 그 · 저 + N',pair('«Этот» и «тот» перед существительным','Otdan oldin «bu», «shu» va «ana u»'),
  pair('Перед существительным ставь 이 для предмета рядом с говорящим, 그 — рядом с собеседником, 저 — вдали от обоих. Указательное слово пишется отдельно: 이 책.',
    'Otdan oldin gapiruvchiga yaqin narsaga 이, suhbatdoshga yaqin narsaga 그, ikkalasidan uzoq narsaga 저 qo‘yiladi. Alohida yoziladi: 이 책.'), ({drill,pick,type}) => {
  const forms = ['이','그','저'];
  const rows = [...objects.map((word,i) => `${subject(word)} ${i%3===0?'있어요.':'없어요.'}`),
    '사과를 먹어요.','김밥을 먹어요.','자전거를 타요.','피아노를 쳐요.',
    '모자를 사요.','책을 읽어요.','사전을 봐요.','우산을 사요.'];
  drill(rows, (sentence,add,i) => add(`___ ${sentence}`,distanceCues[i%3],forms[i%3],forms));
  type('어제 영화를 봤어요. ___ 영화가 재미있었어요.',pair('재미있었어요 — было интересно. Укажи фильм, который уже упоминался.','재미있었어요 — qiziqarli edi. Oldin tilga olingan filmni ko‘rsat.'),'그');
  pick('월요일에 사전을 샀어요. ___ 사전이 좋아요.',pair('Речь о словаре из первой фразы.','Birinchi gapda aytilgan lug‘at nazarda tutilgan.'),'그',forms);
});

topic(8,'observation','-네요',pair('Реакция и новое наблюдение','Yangi kuzatuv va munosabat'),
  pair('Добавь -네요 к основе прилагательного или глагола, чтобы показать, что ты только сейчас что-то заметил. Например, 오늘 춥네요. В прошлом времени можно использовать -았네요/었네요. ㄹ перед -네요 выпадает: 만들다 → 만드네요.',
    'Hozirgina sezgan narsangni aytish uchun sifat yoki fe’l o‘zagiga -네요 qo‘sh. Masalan, 오늘 춥네요. O‘tgan zamonda -았네요/었네요 shakli ishlatiladi. ㄹ tushib qoladi: 만들다 → 만드네요.'), ({drill}) => {
  const rows = [
    ...weather.map(([base,present]) => ['날씨가',base,stemOf(base)+'네요',present]),
    ...leisure.slice(0,12).map(([full,base,,answer]) => [context(full).trim(),base,answer,stemOf(base)+'고']),
    ...adjectivePairs.slice(0,6).map(([noun,base,present]) => [subject(noun),base,stemOf(base)+'네요',present])
  ];
  drill(rows, ([head,base,answer,other],add) => add(`${head} ___.`,
    pair(`Ты только сейчас это заметил. Используй ${base} с -네요.`,`Buni hozirgina payqading. ${base} fe’li yoki sifatiga -네요 qo‘sh.`),answer,[other,stemOf(base)+'다']));
  const earlier = [
    ['눈이','오다','왔네요'],['비가','오다','왔네요'],['김치가','맵다','매웠네요'],['오늘 날씨가','춥다','추웠네요'],
    ['가방이','무겁다','무거웠네요'],['책을','읽다','읽었네요'],['커피를','마시다',['마셨네요','마시었네요']],['숙제를','하다',['했네요','하였네요']]
  ];
  drill(earlier, ([head,base,answer],add) => add(`${head} ___.`,
    pair(`Ты только сейчас узнал о прошлом событии. Используй ${base} с -았네요/었네요.`,
      `O‘tgan voqea haqida hozir bilding. ${base} so‘ziga -았네요/었네요 qo‘sh.`),answer,[stemOf(base)+'네요',stemOf(base)+'다']));
});
