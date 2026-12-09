import { entries, units } from './data.js?v=2';
import { bareArabic, cleanArabic } from './answers.js?v=2';

const pair = (ru, uz) => [ru, uz];
const words = text => bareArabic(text.normalize('NFKC')).match(/\p{Script=Arabic}+/gu) ?? [];
const introduced = new Map();
function register(word, unit) {
  introduced.set(word, Math.min(introduced.get(word) ?? Infinity, unit));
}
function learn(text, unit) {
  for (const word of words(text)) {
    register(word, unit);
    const noun = word.startsWith('وال') ? word.slice(1) : word;
    if (noun.startsWith('ال') && noun.length > 3 && noun !== 'الله') {
      register(noun, unit);
      register(noun.slice(2), unit);
    }
  }
}
for (const entry of entries) learn(entry.ar, Math.min(...entry.units));
units.forEach(([title],i)=>learn(title,i+1));
// The original Arabic practice in this unit already taught «أُرِيدُ كُوبًا مِنَ الشَّايِ».
learn('أُرِيدُ',8);
// These closed-class forms are the grammar being taught. All lexical stems
// in the tasks (including distractors) come from the existing unit vocabulary.
[
  'أَنَا أَنْتَ أَنْتِ هُوَ هِيَ هَلْ مَنْ أَيْنَ مِنْ مَا فِي',
  'هَذَا هَذِهِ ال ـِي ـكَ ـهُ ـهَا ة ت',
  '',
  'نَحْنُ أَ يَ تَ نَ',
  'عَلَى عِنْدَ عِنْدِي عِنْدَكَ عِنْدَكِ عِنْدَهُ عِنْدَهَا',
  '',
  'إِلَى بِـ ـْنَا',
  'لَا',
  'ثَلَاثٌ ثَلَاثَةٌ أَرْبَعٌ أَرْبَعَةٌ خَمْسٌ خَمْسَةٌ سِتٌّ سِتَّةٌ سَبْعٌ سَبْعَةٌ ثَمَانِي ثَمَانِيَةٌ تِسْعٌ تِسْعَةٌ عَشْرٌ عَشَرَةٌ بِكَمْ',
  'عَنْ',
  'أَنْ',
  'الْوَاحِدَةُ الثَّانِيَةُ الثَّالِثَةُ الرَّابِعَةُ الْخَامِسَةُ السَّادِسَةُ السَّابِعَةُ الثَّامِنَةُ التَّاسِعَةُ الْعَاشِرَةُ الْحَادِيَةَ عَشْرَةَ الثَّانِيَةَ عَشْرَةَ ثُمَّ بَعْدَ قَبْلَ'
].forEach((forms, i) => words(forms).forEach(word => register(word, i + 1)));

// Keep a trace back to the base word when practising gender, case, possession
// or conjugation. A derived form cannot introduce an unrelated new stem.
function forms(base, ...variants) {
  const source = words(base);
  const unit = Math.max(...source.map(word => introduced.get(word) ?? Infinity));
  if (!source.length || !Number.isFinite(unit)) throw new Error('Unknown Manhaj base word: ' + base);
  for (const form of variants) for (const word of words(form)) register(word, unit);
  return variants.at(-1);
}
const uncase = value => value.replace(/\p{M}+$/u, marks => marks.replace(/[\u064B-\u0650\u0652]/gu, ''));
const caseEnd = (value, end) => /[اى]$/u.test(uncase(value)) ? uncase(value) : uncase(value) + end;
const def = (value, end = '') => {
  const stem = uncase(value);
  if (words(stem)[0]?.startsWith('ال')) return caseEnd(stem, end);
  const solar = /^[تثدذرزسشصضطظلن]/u.test(stem);
  const name = solar ? 'ال' + stem.replace(/^(.)(\p{M}*)/u, (_, first, marks) => first + 'ّ' + marks.replaceAll('ّ',''))
    : 'الْ' + stem;
  return forms(value, caseEnd(name, end));
};
const n = word => caseEnd(word, 'ٌ');
const g = word => caseEnd(word, 'ٍ');
const possessed = (word, suffix) => forms(word, uncase(word).replace(/ة$/u, 'ت') + suffix);
const attachedB = word => forms(word, 'بِ' + word);
const topicList = [];
const taskIndex = new Map();
function topic(unit, id, arabic, title, rule, create) {
  const tasks = [];
  function add(kind, prompt, cue, answer, other, why) {
    const answers = Array.isArray(answer) ? answer : [answer];
    const options = kind === 'choice' ? [...new Set([answers[0], ...other].map(cleanArabic))] : [];
    const item = {id:id + '-' + (tasks.length + 1), topic:id, unit, kind, prompt, cue, answers, options, why:why || rule};
    tasks.push(item);
    taskIndex.set(item.id,item);
  }
  create({
    pick:(p,c,a,options,why)=>add('choice',p,c,a,options,why),
    type:(p,c,a,why)=>add('input',p,c,a,[],why)
  });
  topicList.push({id,unit,arabic,title,rule,tasks});
}

const occupation = [
  ['طَالِبَة','студентка','talaba qiz',true], ['طَبِيب','врач','shifokor',false],
  ['مُعَلِّمَة','учительница','o‘qituvchi (ayol)',true], ['مُدِير','директор','direktor',false],
  ['صَدِيق','друг','do‘st (erkak)',false]
];
const studyNouns = [
  ['جَامِعَة','университет','universitet',true], ['مَدْرَسَة','школа','maktab',true],
  ['مَدِينَة','город','shahar',true], ['صَفّ','класс','sinf',false],
  ['مَكْتَبَة','библиотека','kutubxona',true], ['دَرْس','урок','dars',false],
  ['مُعْجَم','словарь','lug‘at',false], ['مَقْصَف','столовая','bufet',false],
  ['كُلِّيَّة','факультет','fakultet',true], ['مَوْعِد','время встречи','uchrashuv vaqti',false]
];
const person = [
  ['أَنَا','я','men'], ['أَنْتَ','ты (к мужчине)','sen (erkakka)'], ['أَنْتِ','ты (к женщине)','sen (ayolga)'],
  ['هُوَ','он','u (erkak)'], ['هِيَ','она','u (ayol)']
];

topic(1,'pronouns','الضَّمَائِرُ',pair('Личные местоимения','Kishilik olmoshlari'),
  pair('В настоящем времени «Я студентка» можно сказать без отдельного глагола «быть». Для «ты» есть две формы: أَنْتَ при обращении к мужчине и أَنْتِ при обращении к женщине.',
    'Hozirgi zamonda «Men talabaman» deyish uchun alohida «bo‘lmoq» fe’li kerak emas. Erkakka أَنْتَ, ayolga أَنْتِ deyiladi.'), ({pick,type}) => {
  occupation.forEach(([noun,ru,uz,f]) => {
    const text = '___ ' + n(noun) + '.';
    const [you,youRu,youUz] = person[f?2:1];
    const [other,otherRu,otherUz] = person[f?4:3];
    pick(text,pair('Подставь «'+youRu+'»: «'+ru+'».','«'+youUz+'» olmoshini qo‘y: «'+uz+'».'),you,
      [f?'أَنْتَ':'أَنْتِ','أَنَا',other]);
    pick(text,pair('Подставь «'+otherRu+'»: «'+ru+'».','«'+otherUz+'» olmoshini qo‘y: «'+uz+'».'),other,
      [f?'هُوَ':'هِيَ',you,'أَنَا']);
    type(text,pair('Подставь «я»: говорящий — '+ru+'.','«Men» olmoshini yoz: gapiruvchi — '+uz+'.'),'أَنَا');
  });
  const well = ['Ahvolim yaxshi', 'Ahvoling yaxshi', 'Ahvoling yaxshi', 'Ahvoli yaxshi', 'Ahvoli yaxshi'];
  person.forEach(([answer,ru,uz], i) => {
    pick('___ بِخَيْرٍ.',pair('«Всё хорошо»: подлежащее — '+ru+'.','«'+well[i]+'»: ega — '+uz+'.'),answer,
      person.map(([a])=>a).filter(a=>a!==answer).slice(0,3));
  });
  ['مَدْرَسَة','جَامِعَة'].forEach((place,i)=>{
    const meaning = i ? pair('я работаю в университете','men universitetda ishlayman') : pair('я работаю в школе','men maktabda ishlayman');
    type('___ أَعْمَلُ فِي '+def(place,'ِ')+'.',pair('Явно назови «я»: '+meaning[0]+'.','«Men» egasini yoz: '+meaning[1]+'.'),'أَنَا');
  });
});

topic(1,'questions','أَدَوَاتُ الِاسْتِفْهَامِ',pair('Как задать вопрос','So‘roq gap tuzish'),
  pair('أَيْنَ — «где?», مَنْ — «кто?», كَيْفَ — «как?». С مِنْ أَيْنَ спрашивают «откуда?». Вопрос с هَلْ допускает ответ «да» или «нет».',
    'أَيْنَ — «qayerda?», مَنْ — «kim?», كَيْفَ — «qanday?». مِنْ أَيْنَ «qayerdan?»ni bildiradi. هَلْ bilan boshlangan savolga «ha» yoki «yo‘q» deyiladi.'), ({pick,type}) => {
  const [where,who,how,yn,from] = ['أَيْنَ','مَنْ','كَيْفَ','هَلْ','مِنْ أَيْنَ'];
  const initialNouns = [...studyNouns.slice(0,3), ...occupation.slice(0,4)];
  initialNouns.forEach(([word,ru,uz],i) => {
    const ask = i<3?where:who;
    (i%2?type:(p,c,a)=>pick(p,c,a,[ask===where?who:where,how,yn]))('___ '+def(word,'ُ')+'؟',
      pair('Заполни начало вопроса: «'+(i<3?'где?':'кто?')+'». Объект: '+ru+'.','Savolni to‘ldir: «'+(i<3?'qayerda?':'kim?')+'». So‘z: '+uz+'.'),ask);
  });
  occupation.forEach(([word,ru,uz,f],i)=>{
    const pronoun = f?'هِيَ':'هُوَ';
    const action = i%2 ? type : (p,c,a)=>pick(p,c,a,[where,who,how]);
    action('___ '+pronoun+' '+n(word)+'؟',pair('Сделай вопрос «да/нет» с частицей هَلْ: '+ru+'?',
      'هَلْ yuklamasi bilan «ha/yo‘q» savolini tuz: '+uz+'?'),yn);
  });
  person.slice(1).forEach(([p,ru,uz],i)=>{
    (i%2?type:(q,c,a)=>pick(q,c,a,[where,who,yn]))('___ '+p+'؟',pair('Спроси «откуда?»: '+ru+'.','«Qayerdan?» deb so‘ra: '+uz+'.'),from);
  });
  const health = forms('حَالُكَ','حَالُكِ');
  const healthRu = ['Как у тебя дела?', 'Как у тебя дела?', 'Как у него дела?', 'Как у неё дела?'];
  const healthUz = ['Ahvoling qanday?', 'Ahvoling qanday?', 'Uning (erkak) ahvoli qanday?', 'Uning (ayol) ahvoli qanday?'];
  ['حَالُكَ',health,forms('حَالُكَ','حَالُهُ'),forms('حَالُكَ','حَالُهَا')].forEach((subject,i)=>{
    pick('___ '+subject+'؟',pair('Спроси о самочувствии: «'+healthRu[i]+'»','Ahvol haqida so‘ra: «'+healthUz[i]+'».'),how,[who,yn,where]);
  });
  ['مَدْرَسَة','جَامِعَة'].forEach((place,i)=>{
    type('___ أَعْمَلُ فِي '+def(place,'ِ')+'؟',pair('Начни вопрос «Я работаю в '+(i?'университете':'школе')+'?» с отдельной частицы هَلْ.',
      '«Men '+(i?'universitetda':'maktabda')+' ishlaymanmi?» savolini alohida yoziladigan هَلْ yuklamasi bilan boshla.'),yn);
  });
});

const familyContext = [...occupation, ...studyNouns.slice(0,3),
  ['تَوْأَم','близнец','egizak',false], ['مُمَرِّضَة','медсестра','hamshira (ayol)',true],
  ['شُرْطِيّ','полицейский','politsiyachi',false], ['طَبَّاخ','повар','oshpaz',false],
  ['تَاجِر','торговец','savdogar',false], ['زِيَارَة','визит','tashrif',true], ['عَائِلَة','семья','oila',true]
];
topic(2,'demonstratives','أَسْمَاءُ الْإِشَارَةِ',pair('Указательные слова «этот», «эта»','Ko‘rsatish olmoshlari: «bu»'),
  pair('هَذَا употребляется со словом мужского рода, هَذِهِ — со словом женского. В сочетании «этот врач» существительное с ال, а во фразе «это врач» — без ال.',
    'هَذَا muzakkar otga, هَذِهِ muannas otga mos keladi. «Bu shifokor» birikmasida ال bo‘ladi, «Bu — shifokor» gapida esa bo‘lmaydi.'), ({pick,type})=>{
  familyContext.forEach(([word,ru,uz,f],i)=>{
    const a = f?'هَذِهِ':'هَذَا', b=f?'هَذَا':'هَذِهِ';
    (i%3===1?type:(p,c,answer)=>pick(p,c,answer,[b]))('___ '+n(word)+'.',
      pair('Укажи на человека или предмет: «Это '+ru+'».','Odam yoki narsani ko‘rsat: «Bu — '+uz+'».'),a);
  });
  familyContext.filter(([word])=>word!=='زِيَارَة').slice(0,9).forEach(([word,ru,uz,f],i)=>{
    const a=f?'هَذِهِ':'هَذَا', b=f?'هَذَا':'هَذِهِ';
    pick(i%2?'هَلْ ___ '+n(word)+'؟':'___ '+def(word,'ُ'),
      i%2?pair('«Это '+ru+'?» — выбери форму.','«Bu '+uz+'mi?» — to‘g‘ri shaklni tanla.'):
        pair('Начни сочетание с «этот / эта»: '+ru+'.','«Bu» bilan birikma tuz: '+uz+'.'),a,[b]);
  });
});

topic(2,'possession','ضَمَائِرُ الْمِلْكِيَّةِ',pair('Мой, твой, его, её: окончания','Egalik qo‘shimchalari'),
  pair('Мой — ـِي, твой — ـكَ к мужчине или ـكِ к женщине, его — ـهُ, её — ـهَا. Перед суффиксом ة превращается в ت.',
    'Mening — ـِي, sening — erkakka ـكَ, ayolga ـكِ, uning — erkak uchun ـهُ, ayol uchun ـهَا. Qo‘shimchadan oldin ة harfi ت ga aylanadi.'), ({pick,type})=>{
  const suffixes = [
    ['ِي','мой / моя','mening'], ['ُكَ','твой / твоя (к мужчине)','sening (erkakka)'],
    ['ُكِ','твой / твоя (к женщине)','sening (ayolga)'], ['ُهُ','его','uning (erkak)'], ['ُهَا','её','uning (ayol)']
  ];
  familyContext.filter(([word])=>!['تَوْأَم','شُرْطِيّ','طَبَّاخ','تَاجِر','مُمَرِّضَة'].includes(word))
    .forEach(([word,ru,uz,f],i)=>{
      const generated = suffixes.map(([suffix])=>possessed(word,suffix));
      for (const index of [i%5,(i+2)%5,(i+3)%5]) {
        const cue = pair('«'+ru+'». Добавь суффикс «'+suffixes[index][1]+'».',
          '«'+uz+'». «'+suffixes[index][2]+'» ma’nosini bildiruvchi qo‘shimchani qo‘sh.');
        const expected = generated[index];
        if (index===1||index===2||i%2===0) pick((f?'هَذِهِ ':'هَذَا ')+'___.',cue,expected,
          [generated[(index+1)%5],generated[(index+4)%5],generated[(index+2)%5]]);
        else type('___  ‹ '+word+' ›',cue,[expected,...['َ','ِ'].map(mark=>
          expected.replace('ُه',mark+'ه').replace(/ِهُ$/u,'ِهِ'))]);
      }
    });
});

topic(3,'article','أَلْ التَّعْرِيفِ',pair('Определённый артикль ال','ال aniqlik artikli'),
  pair('ال показывает, что речь о конкретном предмете. Перед лунной буквой в ال слышно «л»; перед солнечной буквой «л» сливается с первым звуком слова.',
    'ال muayyan narsani bildiradi. Qamariy harf oldidan «l» eshitiladi; shamsiy harf oldida esa u keyingi tovushga qo‘shiladi.'),({pick,type})=>{
  const formsToDrill = [...studyNouns,...occupation.slice(0,4), ['تَاجِر','торговец','savdogar']];
  formsToDrill.forEach(([word,ru,uz],i)=>{
    const determined = def(word);
    const cue = pair('Добавь артикль ال к слову '+word+' («'+ru+'»).',
      word+' («'+uz+'») so‘ziga ال artiklini qo‘sh.');
    if (i%2===0) type('___  ‹ '+word+' ›',cue,determined);
    else pick('___',cue,determined,[n(word),word]);
  });
  const lunarSolar = [
    ['مَدْرَسَة','جَامِعَة'],['جَامِعَة','صَفّ'],['صَفّ','مَكْتَبَة'],['مَكْتَبَة','دَرْس'],
    ['طَبِيب','مُدِير'],['طَالِبَة','صَدِيق'],['صَدِيق','مُعَلِّمَة'],['مُعْجَم','تَاجِر'],
    ['تَاجِر','مَدِينَة'],['شُرْطِيّ','عَائِلَة']
  ];
  lunarSolar.forEach(([word,alt],i)=>{
    const article=def(word);
    const solar=/^[تثدذرزسشصضطظلن]/u.test(word);
    const choice=pair('Выбери форму с артиклем для слова '+word+'. Первая буква '+(solar?'солнечная.':'лунная.'),
      word+' so‘zining artiklli shaklini tanla. Birinchi harf '+(solar?'shamsiy.':'qamariy.'));
    pick('‹ '+word+' ›',choice,article,[word,alt, ...(i%2?[def(alt)]:[])]);
  });
});

topic(3,'idafa','الإِضَافَةُ',pair('Идафа: «директор школы»','Izofa: «maktab direktori»'),
  pair('В идафе первое слово стоит без ال и без танвина, а второе — в родительном падеже. Если второе слово определённое, вся группа определённая.',
    'Izofada birinchi so‘z ال va tanvinsiz, ikkinchi so‘z qaratqich holida keladi. Ikkinchi so‘z aniq bo‘lsa, butun birikma aniq bo‘ladi.'),({pick,type})=>{
  const chains = [
    ['مُدِير','مَدْرَسَة','директор школы','maktab direktori'],
    ['مُدِير','جَامِعَة','директор университета','universitet direktori'],
    ['مُعَلِّمَة','مَدْرَسَة','учительница школы','maktab o‘qituvchisi'],
    ['مَكْتَبَة','جَامِعَة','библиотека университета','universitet kutubxonasi'],
    ['مَكْتَبَة','مَدْرَسَة','библиотека школы','maktab kutubxonasi'],
    ['مَقْصَف','جَامِعَة','столовая университета','universitet bufeti'],
    ['مَقْصَف','مَدْرَسَة','столовая школы','maktab bufeti'],
    ['مُدِير','مَكْتَبَة','директор библиотеки','kutubxona direktori'],
    ['صَدِيق','طَالِبَة','друг студентки','talaba qizning do‘sti'],
    ['دَرْس','مُعَلِّمَة','урок учительницы','o‘qituvchining darsi'],
    ['مَوْعِد','دَرْس','время урока','dars vaqti'],
    ['مَوْعِد','زِيَارَة','время визита','tashrif vaqti']
  ];
  chains.forEach(([first,second,ru,uz],i)=>{
    const head=caseEnd(first,'ُ'), tail=def(second,'ِ');
    pick('___',pair('Выбери правильное сочетание: «'+ru+'».','To‘g‘ri birikmani tanla: «'+uz+'».'),head+' '+tail,
      [def(first,'ُ')+' '+tail, n(first)+' '+tail, tail+' '+head]);
    if (i%2) type(head+' ___',pair('«'+ru+'». Напиши второе слово с артиклем.','«'+uz+'». Ikkinchi so‘zni artikl bilan yoz.'),tail);
    else type('___ '+tail,pair('«'+ru+'». Напиши первое слово без артикля и танвина.',
      '«'+uz+'». Birinchi so‘zni artikl va tanvinsiz yoz.'),[head,caseEnd(first,'َ'),caseEnd(first,'ِ')]);
  });
});

topic(4,'gender','الْمُذَكَّرُ وَالْمُؤَنَّثُ',pair('Мужские и женские формы профессий','Kasblarning muzakkar va muannas shakllari'),
  pair('Для многих названий профессий женская форма образуется с ة. Подлежащее и название профессии должны подходить друг другу: هِيَ с женской формой, هُوَ — с мужской.',
    'Ko‘p kasb nomlarining muannas shakliga ة qo‘shiladi. هِيَ bilan muannas, هُوَ bilan muzakkar shakl keladi.'),({pick,type})=>{
  const jobs = [
    ['طَبِيب','врач','shifokor'], ['مُدِير','директор','direktor'],
    ['مُعَلِّم','преподаватель','o‘qituvchi','مُعَلِّمَة'], ['مُوَظَّف','сотрудник','xodim'],
    ['حَلَّاق','парикмахер','sartarosh'], ['فَلَّاح','земледелец','dehqon'], ['طَبَّاخ','повар','oshpaz'],
    ['تَاجِر','торговец','savdogar'], ['شُرْطِيّ','полицейский','politsiyachi']
  ];
  jobs.forEach(([m,ru,uz,base],i)=>{
    const f=uncase(m)+'َة';
    forms(base||m,m,f);
    pick('هِيَ ___.',pair('Она: '+ru+'.','U (ayol): '+uz+'.'),n(f),[n(m)]);
    pick('هُوَ ___.',pair('Он: '+ru+'.','U (erkak): '+uz+'.'),n(m),[n(f)]);
    const cue = i===2 ? pair('Образуй женскую форму от '+m+' («'+ru+'»).',
      m+' («'+uz+'») so‘zining muannas shaklini yoz.') :
      pair('Самостоятельно впиши профессию: '+ru+'.','Kasbni o‘zing yoz: '+uz+'.');
    type((i%2?'هُوَ':'هِيَ')+' ___.',cue,n(i%2?m:f));
  });
});

const present = [
  ['أَعْمَلُ','يَعْمَلُ','تَعْمَلُ','نَعْمَلُ','работать','ishlamoq'],
  ['أَزْرَعُ','يَزْرَعُ','تَزْرَعُ','نَزْرَعُ','сажать','ekmoq'],
  ['أَبْدَأُ','يَبْدَأُ','تَبْدَأُ','نَبْدَأُ','начинать','boshlamoq'],
  ['أُسَافِرُ','يُسَافِرُ','تُسَافِرُ','نُسَافِرُ','путешествовать','sayohat qilmoq'],
  ['أَزُورُ','يَزُورُ','تَزُورُ','نَزُورُ','посещать','tashrif buyurmoq'],
  ['أَسْتَيْقِظُ','يَسْتَيْقِظُ','تَسْتَيْقِظُ','نَسْتَيْقِظُ','просыпаться','uyg‘onmoq']
];
topic(4,'present','الْفِعْلُ الْمُضَارِعُ',pair('Настоящее время: я, он, она, мы','Hozirgi zamon: men, u, biz'),
  pair('В этих формах أَ / أُ обозначает «я», يَ / يُ — «он», تَ / تُ — «она», نَ / نُ — «мы». Гласную после приставки запоминают вместе с глаголом.',
    'Bu shakllarda أَ / أُ — «men», يَ / يُ — «u (erkak)», تَ / تُ — «u (ayol)», نَ / نُ — «biz». Old qo‘shimcha unlisi fe’l bilan yodlanadi.'),({pick,type})=>{
  present.forEach(([a,b,c,d,ru,uz],i)=>{
    const row=[a,b,c,d];
    forms(a,...row);
    ['أَنَا','هُوَ','هِيَ','نَحْنُ'].forEach((pronoun,k)=>{
      const cue=pair('Проспрягай «'+ru+'» в настоящем времени.','«'+uz+'» fe’lini hozirgi zamonda tusla.');
      if ((i+k)%2) type(pronoun+' ___.',cue,row[k]);
      else pick(pronoun+' ___.',cue,row[k],row.filter((_,j)=>j!==k));
    });
  });
});

const homeNouns = [
  ['شَقَّة','квартира','xonadon'], ['غُرْفَة','комната','xona'], ['خِزَانَة','шкаф','shkaf'],
  ['أَرِيكَة','диван','divan'], ['نَافِذَة','окно','deraza'], ['مِصْعَد','лифт','lift'],
  ['شُرْفَة','балкон','balkon'], ['حَيّ','район','mahalla'], ['أَثَاث','мебель','mebel'],
  ['صَالَة','зал','zal']
];

topic(5,'housing-location','حُرُوفُ الْجَرِّ',pair('Где находится: в, рядом с, выходит на','Joylashuv: ichida, yaqinida, tomonga qaragan'),
  pair('فِي обозначает «в, внутри». После قَرِيبٌ ставится مِنْ, после تُطِلُّ — عَلَى. После предлога существительное получает родительный падеж.',
    'فِي «ichida»ni anglatadi. قَرِيبٌ so‘zidan keyin مِنْ, تُطِلُّ dan keyin عَلَى keladi. Ko‘makchidan keyin ot qaratqich holida bo‘ladi.'),({pick,type})=>{
  const contexts=[
    ['تَقَعُ الشَّقَّةُ','حَيّ','Квартира находится в районе.','Xonadon mahallada joylashgan.',0],
    ['تَقَعُ الْجَامِعَةُ','مَدِينَة','Университет находится в городе.','Universitet shaharda joylashgan.',0],
    ['تَقَعُ الْمَدْرَسَةُ','حَيّ','Школа находится в районе.','Maktab mahallada joylashgan.',0],
    ['تَقَعُ الشَّقَّةُ','طَابِق','Квартира находится на этаже (внутри этажа).','Xonadon qavatda joylashgan.',0],
    ['أَسْكُنُ','شَقَّة','Я живу в квартире.','Men xonadonda yashayman.',0],
    ['أَسْكُنُ','مَدِينَة','Я живу в городе.','Men shaharda yashayman.',0],
    ['أَسْكُنُ','حَيّ','Я живу в районе.','Men mahallada yashayman.',0],
    ['الْمِصْعَدُ','صَالَة','Лифт в зале.','Lift zalda.',0],
    ['الْخِزَانَةُ','غُرْفَة','Шкаф в комнате.','Shkaf xonada.',0],
    ['الأَرِيكَةُ','صَالَة','Диван в зале.','Divan zalda.',0],
    ['الْحَيُّ قَرِيبٌ','جَامِعَة','Район рядом с университетом.','Mahalla universitetga yaqin.',1],
    ['الْحَيُّ قَرِيبٌ','مَدْرَسَة','Район рядом со школой.','Mahalla maktabga yaqin.',1],
    ['الْمِصْعَدُ قَرِيبٌ','صَالَة','Лифт рядом с залом.','Lift zalga yaqin.',1],
    ['الْمَطْبَخُ قَرِيبٌ','غُرْفَة','Кухня рядом с комнатой.','Oshxona xonaga yaqin.',1],
    ['الدُّكَّانُ قَرِيبٌ','مَدْرَسَة','Магазин рядом со школой.','Do‘kon maktabga yaqin.',1],
    ['الْمَقْصَفُ قَرِيبٌ','مَكْتَبَة','Столовая рядом с библиотекой.','Bufet kutubxonaga yaqin.',1],
    ['الْمَطْبَخُ قَرِيبٌ','صَالَة','Кухня рядом с залом.','Oshxona zalga yaqin.',1],
    ['تُطِلُّ الشُّرْفَةُ','مَدِينَة','С балкона открывается вид на город.','Balkon shaharga qaragan.',2],
    ['تُطِلُّ النَّافِذَةُ','حَيّ','Окно выходит на район.','Deraza mahallaga qaragan.',2],
    ['تُطِلُّ الْغُرْفَةُ','مَدْرَسَة','Из комнаты видна школа.','Xona maktab tomonga qaragan.',2],
    ['تُطِلُّ الصَّالَةُ','جَامِعَة','Зал выходит на университет.','Zal universitet tomonga qaragan.',2],
    ['تُطِلُّ الشُّرْفَةُ','مَدْرَسَة','Балкон выходит на школу.','Balkon maktab tomonga qaragan.',2],
    ['تُطِلُّ النَّافِذَةُ','أَرْض','Окно выходит на участок.','Deraza yer maydoniga qaragan.',2],
    ['تُطِلُّ الشَّقَّةُ','مَدِينَة','Квартира выходит на город.','Xonadon shaharga qaragan.',2]
  ];
  const relations=['فِي','مِنَ','عَلَى'];
  contexts.forEach(([subject,noun,ru,uz,i],index)=>{
    const prompt=subject+' ___ '+def(noun,'ِ')+'.';
    if (index%3===1) type(prompt,pair(ru,uz),relations[i]);
    else pick(prompt,pair(ru,uz),relations[i],relations.filter((_,k)=>k!==i));
  });
});

topic(5,'having','التَّعْبِيرُ عَنِ الْوُجُودِ وَالْمِلْكِ',pair('У меня есть / в комнате есть','Menda bor / xonada bor'),
  pair('عِنْدِي означает «у меня», عِنْدَهُ — «у него», عِنْدَهَا — «у неё». Когда важнее место, начни с فِي и назови предмет после места.',
    'عِنْدِي — «menda», عِنْدَهُ — «unda» (erkak), عِنْدَهَا — «unda» (ayol). Biror joyda nima borligini aytishda gapni فِي bilan boshla.'),({pick,type})=>{
  const owners = [
    ['عِنْدِي','У меня','Menda'],['عِنْدَهُ','У него','Unda (erkak)'],['عِنْدَهَا','У неё','Unda (ayol)']
  ];
  homeNouns.slice(0,7).forEach(([noun,ru,uz],i)=>{
    for (const j of [i%3,(i+1)%3]) {
      const [answer,ownerRu,ownerUz]=owners[j];
      const cue=pair(ownerRu+' есть '+ru+'.',ownerUz+' '+uz+' bor.');
      if ((i+j)%2===0) type('___ '+n(noun)+'.',pair(cue[0]+' Используй форму с عِنْدَ.',
        cue[1]+' عِنْدَ bilan tuzilgan shaklni ishlat.'),answer);
      else pick('___ '+n(noun)+'.',cue,answer,owners.filter((_,k)=>j!==k).map(([a])=>a));
    }
  });
  const scenes = [
    ['غُرْفَة','خِزَانَة','В комнате есть шкаф.','Xonada shkaf bor.'],
    ['صَالَة','أَرِيكَة','В зале есть диван.','Zalda divan bor.'],
    ['شَقَّة','شُرْفَة','В квартире есть балкон.','Xonadonda balkon bor.'],
    ['غُرْفَة','نَافِذَة','В комнате есть окно.','Xonada deraza bor.'],
    ['طَابِق','مِصْعَد','На этаже есть лифт.','Qavatda lift bor.'],
    ['شَقَّة','أَثَاث','В квартире есть мебель.','Xonadonda mebel bor.'],
    ['حَيّ','مَدْرَسَة','В районе есть школа.','Mahallada maktab bor.'],
    ['مَدِينَة','جَامِعَة','В городе есть университет.','Shaharda universitet bor.']
  ];
  scenes.forEach(([place,item,ru,uz],i)=>{
    const cue = item==='نَافِذَة' ? pair(ru+' Используй слово «окно» из словаря юнита 5.',
      uz+' 5-dars lug‘atidagi «deraza» so‘zini ishlat.') : pair(ru,uz);
    if (i%2) type('فِي '+def(place,'ِ')+' ___.',cue,n(item));
    else pick('___ '+def(place,'ِ')+' '+n(item)+'.',pair(ru,uz),'فِي',['عِنْدِي','عِنْدَهَا']);
  });
});

const nuances = [
  ['جَوّ','مُعْتَدِل',false,'умеренная погода','mo‘tadil ob-havo','Погода умеренная.','Ob-havo mo‘tadil.'],
  ['جَوّ','مُشْمِس',false,'солнечная погода','quyoshli ob-havo','Погода солнечная.','Ob-havo quyoshli.'],
  ['جَوّ','غَائِم',false,'облачная погода','bulutli ob-havo','Погода облачная.','Ob-havo bulutli.'],
  ['جَوّ','مُمْطِر',false,'дождливая погода','yomg‘irli ob-havo','Погода дождливая.','Ob-havo yomg‘irli.'],
  ['نَهَار','حَارّ',false,'жаркий день','issiq kun','День жаркий.','Kun issiq.'],
  ['لَيْل','بَارِد',false,'холодная ночь','sovuq tun','Ночь холодная.','Tun sovuq.'],
  ['صَالَة','وَاسِع',true,'просторный зал','keng zal','Зал просторный.','Zal keng.'],
  ['مَدِينَة','هَادِئ',true,'тихий город','osoyishta shahar','Город тихий.','Shahar osoyishta.'],
  ['غُرْفَة','جَاهِز',true,'готовая комната','tayyor xona','Комната готова.','Xona tayyor.'],
  ['حَيّ','مُزْدَحِم',false,'многолюдный район','gavjum mahalla','Район многолюдный.','Mahalla gavjum.'],
  ['شُرْفَة','وَاسِع',true,'просторный балкон','keng balkon','Балкон просторный.','Balkon keng.'],
  ['أَجْهِزَة','جَاهِز',true,'готовые приборы','tayyor jihozlar','Приборы готовы.','Jihozlar tayyor.']
];
const femaleAdj = adjective => forms(adjective,uncase(adjective)+'َة');
topic(6,'adjective','النَّعْتُ',pair('Прилагательное: согласование с именем','Sifatning ot bilan moslashishi'),
  pair('Прилагательное стоит после существительного и согласуется с ним по роду и определённости. Во множественном числе у неодушевлённых предметов здесь используется женская форма единственного числа.',
    'Sifat otdan keyin kelib, jins va aniqlikda unga moslashadi. Jonsiz narsalar ko‘plikda bo‘lsa, bu misollarda sifat birlik muannas shaklda keladi.'),({pick,type})=>{
  nuances.forEach(([noun,adj,f,ru,uz],i)=>{
    const feminine=femaleAdj(adj);
    const match=f?feminine:adj, wrong=f?adj:feminine;
    pick(n(noun)+' ___',pair('Согласуй прилагательное: «'+ru+'».','Sifatni otga mosla: «'+uz+'».'),n(match),[n(wrong),def(match,'ُ')]);
    if (i%2) type(def(noun,'ُ')+' ___',pair('«'+ru+'». Оба слова определённые: добавь ال и к прилагательному.',
      '«'+uz+'». Ikkala so‘z ham aniq: sifatga ham ال qo‘sh.'),def(match,'ُ'));
    else pick(def(noun,'ُ')+' ___',pair('«'+ru+'». Прилагательное относится к конкретному предмету.',
      '«'+uz+'». Sifat muayyan narsaga tegishli.'),def(match,'ُ'),[n(match),def(wrong,'ُ')]);
  });
});

topic(6,'predicate','الْجُمْلَةُ الاسْمِيَّةُ',pair('«Тихий город» или «Город тихий»','«Osoyishta shahar» yoki «Shahar osoyishta»'),
  pair('В сочетании «тихий город» со знакомым, конкретным городом оба слова с ال. В сообщении «город тихий» ال есть у названия города, а прилагательное-сказуемое в этих примерах стоит без ال.',
    'Muayyan «osoyishta shahar» birikmasida ikkala so‘zga ham ال qo‘shiladi. «Shahar osoyishta» degan xabarda otga ال qo‘shiladi, kesim vazifasidagi sifat esa artiklsiz bo‘ladi.'),({pick,type})=>{
  nuances.forEach(([noun,adj,f,phraseRu,phraseUz,ru,uz],i)=>{
    const match=f?femaleAdj(adj):adj, definite=def(match,'ُ'), plain=n(match);
    const place=def(noun,'ُ');
    pick(place+' ___ .',pair('Это предложение, а не название предмета: «'+ru+'»','Bu atama emas, to‘liq gap: «'+uz+'»'),plain,[definite]);
    if (i%4===3) type(place+' ___',pair('Напиши определённое сочетание «'+phraseRu+'».','«'+phraseUz+'» aniq birikmasini tugat.'),definite);
    else pick(place+' ___',pair('Это определённое сочетание: «'+phraseRu+'».','Bu aniq birikma: «'+phraseUz+'».'),definite,[plain]);
  });
});

const pastTravel = [
  ['وَصَلَ','وَصَلَتْ','وَصَلْتُ','وَصَلْنَا','прибыть','yetib kelmoq','وَصَلَ'],
  ['سَافَرَ','سَافَرَتْ','سَافَرْتُ','سَافَرْنَا','путешествовать','sayohat qilmoq','أُسَافِرُ'],
  ['رَكِبَ','رَكِبَتْ','رَكِبْتُ','رَكِبْنَا','сесть в транспорт','transportga chiqmoq','يَرْكَبُ'],
  ['وَضَعَ','وَضَعَتْ','وَضَعْتُ','وَضَعْنَا','положить','qo‘ymoq','يَضَعُ'],
  ['خَتَمَ','خَتَمَتْ','خَتَمْتُ','خَتَمْنَا','поставить печать','muhr bosmoq','يَخْتِمُ'],
  ['زَارَ','زَارَتْ','زُرْتُ','زُرْنَا','посетить','tashrif buyurmoq','أَزُورُ']
];
pastTravel.forEach(([a,b,c,d,,,base])=>forms(base,a,b,c,d));
topic(7,'travel-prepositions','مِنْ وَإِلَى وَبِـ',pair('Откуда, куда и на чём','Qayerdan, qayerga va nima bilan'),
  pair('مِنْ обозначает отправную точку, إِلَى — направление, а بِـ перед транспортом означает «на чём». بِـ пишется слитно со следующим словом.',
    'مِنْ boshlanish joyini, إِلَى yo‘nalishni, بِـ esa transport vositasini bildiradi. بِـ keyingi so‘zga qo‘shib yoziladi.'),({pick,type})=>{
  const destinations = [
    ['مَطَار','из аэропорта','в аэропорт','aeroportdan','aeroportga'],
    ['مَدِينَة','из города','в город','shahardan','shaharga'],
    ['عَاصِمَة','из столицы','в столицу','poytaxtdan','poytaxtga'],
    ['حَيّ','из района','в район','mahalladan','mahallaga'],
    ['جَامِعَة','из университета','в университет','universitetdan','universitetga'],
    ['مَدْرَسَة','из школы','в школу','maktabdan','maktabga'],
    ['فُنْدُق','из гостиницы','в гостиницу','mehmonxonadan','mehmonxonaga'],
    ['مَكْتَبَة','из библиотеки','в библиотеку','kutubxonadan','kutubxonaga']
  ];
  destinations.forEach(([noun,from,to,fromUz,toUz],i)=>{
    const location=def(noun,'ِ');
    const verb=i%2?'يُسَافِرُ':'وَصَلَ';
    pick(verb+' ___ '+location+'.',
      pair((i%2?'Он едет ':'Он прибыл ')+to+'.','U '+toUz+(i%2?' yo‘l olyapti.':' yetib keldi.')),'إِلَى',['مِنَ','فِي']);
    if (i<4) type('يُسَافِرُ ___ '+location+'.',pair('Он едет '+from+'.','U '+fromUz+' yo‘l olyapti.'),'مِنَ');
    else pick('يُسَافِرُ ___ '+location+'.',pair('Он едет '+from+'.','U '+fromUz+' yo‘l olyapti.'),'مِنَ',['إِلَى','فِي']);
  });
  const car=forms('السَّيَّارَاتِ','سَيَّارَة');
  [['طَائِرَة','на самолёте','samolyotda','полетел','uchib ketdi'],
    [car,'на машине','mashinada','поехал','yo‘lga chiqdi']].forEach(([vehicle,ru,uz,travelRu,travelUz])=>{
    const word=def(vehicle,'ِ'), answer=attachedB(word);
    const withB=pair(' Используй предлог بِـ слитно со словом.', ' بِـ ko‘makchisini so‘zga qo‘shib yoz.');
    const cue=pair('Он путешествует '+ru+'.'+withB[0],'U (erkak) '+uz+' sayohat qiladi.'+withB[1]);
    type('يُسَافِرُ ___.',cue,answer);
    ['وَصَلَ','سَافَرَ','وَصَلَتْ'].forEach((verb,i)=>{
      pick(verb+' ___.',
        pair((i===2?'Она прибыла ':i===1?'Он '+travelRu+' ':'Он прибыл ')+ru+'.'+withB[0],
          (i===2?'U (ayol) ':'U (erkak) ')+uz+' '+(i===1?travelUz:'yetib keldi')+'.'+withB[1]),answer,
        ['فِي '+word,'مِنَ '+word]);
    });
  });
});

topic(7,'past','الْفِعْلُ الْمَاضِي',pair('Прошедшее время: окончания глагола','O‘tgan zamon: fe’l qo‘shimchalari'),
  pair('В этих глаголах форма «она» заканчивается на ـَتْ, «я» — на ـْتُ, «мы» — на ـْنَا. «Он» — словарная форма прошедшего. В коротких глаголах вроде زَارَ основа может меняться.',
    'Bu fe’llarda «u (ayol)» — ـَتْ, «men» — ـْتُ, «biz» — ـْنَا bilan tugaydi. «U (erkak)» o‘tgan zamonning lug‘at shaklidir. زَارَ kabi fe’llarda o‘zak ham o‘zgarishi mumkin.'),({pick,type})=>{
  pastTravel.forEach(([a,b,c,d,ru,uz],i)=>{
    const row=[a,b,c,d];
    ['هُوَ','هِيَ','أَنَا','نَحْنُ'].forEach((p,j)=>{
      const cue=pair('«'+ru+'» в прошедшем времени.','«'+uz+'» fe’lini o‘tgan zamonda yoz.');
      if (j===3 || (j===0&&i%2===1)) type(p+' ___.',cue,row[j]);
      else pick(p+' ___.',cue,row[j],row.filter((_,k)=>k!==j));
    });
  });
});

const food = [
  ['الْحَسَاءُ','суп','sho‘rva'], ['الرُّزُّ','рис','guruch'], ['شَطِيرَة','бутерброд','sendvich'],
  ['الْفُطُورُ','завтрак','nonushta'], ['الْغَدَاءُ','обед','tushlik'], ['الْعَشَاءُ','ужин','kechki ovqat'],
  ['الْحِسَابُ','счёт','hisob']
];
const wants=forms('أُرِيدُ','يُرِيدُ','تُرِيدُ','نُرِيدُ');
topic(8,'want','طَلَبُ الطَّعَامِ',pair('Как сделать заказ: «я хочу»','Buyurtma: «men xohlayman»'),
  pair('أُرِيدُ — «я хочу». يُرِيدُ — «он хочет», تُرِيدُ — «она хочет», نُرِيدُ — «мы хотим». За глаголом можно сразу назвать блюдо.',
    'أُرِيدُ — «men xohlayman», يُرِيدُ — «u (erkak) xohlaydi», تُرِيدُ — «u (ayol) xohlaydi», نُرِيدُ — «biz xohlaymiz». Fe’ldan keyin taom nomini aytish mumkin.'),({pick,type})=>{
  const row=['أُرِيدُ','يُرِيدُ','تُرِيدُ',wants];
  const people=[
    ['أَنَا','Я хочу','Men xohlayman'],['هُوَ','Он хочет','U (erkak) xohlaydi'],
    ['هِيَ','Она хочет','U (ayol) xohlaydi'],['نَحْنُ','Мы хотим','Biz xohlaymiz']
  ];
  food.forEach(([noun,ru,uz],i)=>{
    for(const j of [i%4,(i+1)%4,(i+2)%4]) {
      const [p,subject,uzSubject]=people[j];
      const cue=pair(subject+' '+ru+'.','«'+uzSubject+'»: '+uz+'.');
      const prompt=p+' ___ '+def(noun,'َ')+'.';
      if ((i+j)%3===0) type(prompt,cue,row[j]);
      else pick(prompt,cue,row[j],row.filter((_,k)=>k!==j));
    }
  });
});

const mealtime = [
  ['آكُلُ','يَأْكُلُ','تَأْكُلُ','ем','yeyman'],
  ['أَطْبُخُ','يَطْبُخُ','تَطْبُخُ','готовлю','pishiraman'],
  ['أَتَنَاوَلُ','يَتَنَاوَلُ','تَتَنَاوَلُ','ем','iste’mol qilaman']
];
mealtime.forEach(([a,b,c])=>forms(a,a,b,c));
topic(8,'negation','النَّفْيُ بِـلَا',pair('Отрицание «не» в настоящем времени','Hozirgi zamonda لَا bilan inkor'),
  pair('Поставь لَا перед глаголом в настоящем времени: لَا آكُلُ — «я не ем». Форма глагола после لَا в таких простых сообщениях не меняется.',
    'Hozirgi zamon fe’lidan oldin لَا qo‘yiladi: لَا آكُلُ — «men yemayman». Bunday xabarlarda fe’l shakli o‘zgarmaydi.'),({pick,type})=>{
  food.slice(0,6).forEach(([noun,ru,uz],i)=>{
    for(const j of [0,1,2]) {
      const [base,verbM,verbF]=mealtime[(i+j)%mealtime.length];
      const verb=[base,verbM,verbF][j], subject=['أَنَا','هُوَ','هِيَ'][j];
      const cook=(i+j)%mealtime.length===1;
      const cue=pair('«'+['Я','Он','Она'][j]+' не '+(cook?['готовлю','готовит','готовит'][j]:['ем','ест','ест'][j])+' '+ru+'».',
        '«'+['Men','U (erkak)','U (ayol)'][j]+' '+uz+' '+(cook?(j?'pishirmaydi':'pishirmayman'):(j?'yemaydi':'yemayman'))+'».');
      const prompt=subject+' ___ '+verb+' '+def(noun,'َ')+'.';
      if ((i+j)%2) type(prompt,cue,'لَا');
      else pick(prompt,cue,'لَا',['هَلْ','مِنْ']);
    }
  });
  food.slice(0,5).forEach(([noun,ru,uz],i)=>{
    const cue=pair('Впиши «не хочу»: '+ru+'.','«Xohlamayman» shaklini yoz: '+uz+'.');
    if (i%2) type('أَنَا ___ '+def(noun,'َ')+'.',cue,'لَا أُرِيدُ');
    else pick('أَنَا ___ '+def(noun,'َ')+'.',cue,'لَا أُرِيدُ',['أُرِيدُ','لَا يُرِيدُ']);
  });
});

topic(9,'price','السُّؤَالُ عَنِ الثَّمَنِ',pair('Как спросить цену: كم / بكم','Narxni so‘rash: كم / بكم'),
  pair('كَمْ ثَمَنُ …؟ означает «Какова цена …?». بِكَمْ …؟ — «Почём …?». После ثَمَنُ название покупки ставится в родительный падеж.',
    'كَمْ ثَمَنُ …؟ «…ning narxi qancha?» degani. بِكَمْ …؟ — «… qancha turadi?». ثَمَنُ dan keyin mahsulot nomi qaratqich holida keladi.'),({pick,type})=>{
  const goods=[
    ['حَلِيب','молоко','молока','sut',false], ['خُبْز','хлеб','хлеба','non',false],
    ['مَاء','вода','воды','suv',false], ['قَارُورَة','бутылка','бутылки','butilka',true],
    ['عُلْبَة','упаковка','упаковки','quti',true], ['كِيس','пакет','пакета','paket',false],
    ['قُطْن','хлопок','хлопка','paxta',false], ['صُوف','шерсть','шерсти','jun',false],
    ['شَطِيرَة','бутерброд','бутерброда','sendvich',true], ['حَسَاء','суп','супа','sho‘rva',false],
    ['تَذْكِرَة','билет','билета','chipta',true], ['أَرِيكَة','диван','дивана','divan',true]
  ];
  goods.forEach(([noun,ru,gen,uz,f],i)=>{
    const cue=pair('Какова цена '+gen+'?','«'+uz+'»ning narxi qancha?');
    const full='___ ثَمَنُ '+def(noun,'ِ')+'؟';
    if(i%3===0) type(full,cue,'كَمْ');
    else pick(full,cue,'كَمْ',['أَيْنَ','مَنْ','هَلْ']);
    const cue2=pair('Спроси «почём?»: '+ru+'.','«'+uz+' qancha turadi?» deb so‘ra.');
    const shortcut='___ '+(f?'هَذِهِ ':'هَذَا ')+def(noun,'ُ')+'؟';
    if(i%3===1) type(shortcut,cue2,'بِكَمْ');
    else pick(shortcut,cue2,'بِكَمْ',['هَلْ','أَيْنَ','مِنْ أَيْنَ']);
  });
});

topic(9,'numbers','الْعَدَدُ وَالْمَعْدُودُ',pair('Числа 3–10 с существительными','3–10 sonlari otlar bilan'),
  pair('Для чисел 3–10 форма числительного противоположна роду существительного в единственном числе: с كِيسٌ — ثَلَاثَةُ, с عُلْبَةٌ — ثَلَاثُ. Сам предмет называют во множественном числе в родительном падеже.',
    '3–10 da son birlikdagi ot jinsiga teskari shaklda keladi: كِيسٌ bilan ثَلَاثَةُ, عُلْبَةٌ bilan ثَلَاثُ. Sanalgan ot ko‘plikda va qaratqich holida bo‘ladi.'),({pick,type})=>{
  const sacks=forms('كِيس','أَكْيَاسٍ'), boxes=forms('عُلْبَة','عُلَبٍ');
  const bottles=forms('قَارُورَة','قَوَارِيرَ'), tickets=forms('تَذْكِرَة','تَذَاكِرَ');
  const numeral=[
    ['ثَلَاثَةُ','ثَلَاثُ'],['أَرْبَعَةُ','أَرْبَعُ'],['خَمْسَةُ','خَمْسُ'],['سِتَّةُ','سِتُّ'],
    ['سَبْعَةُ','سَبْعُ'],['ثَمَانِيَةُ','ثَمَانِي'],['تِسْعَةُ','تِسْعُ'],['عَشَرَةُ','عَشْرُ']
  ];
  numeral.forEach(([m,f],i)=>{
    const number=i+3;
    pick('___ '+sacks,pair(number+' шт. «пакет». В единственном числе كِيسٌ — мужской род.',
      number+' ta paket. كِيسٌ birlikda muzakkar.'),m,[f,numeral[(i+1)%8][0]]);
    pick('___ '+boxes,pair(number+' шт. «упаковка». В единственном числе عُلْبَةٌ — женский род.',
      number+' ta quti. عُلْبَةٌ birlikda muannas.'),f,[m,numeral[(i+1)%8][1]]);
    const word=i%2?tickets:bottles;
    type('___ '+word,pair('Напиши число '+number+' словом: '+(i%2?'билеты':'бутылки')+'.',
      number+' sonini harflar bilan yoz: '+(i%2?'chiptalar':'butilkalar')+'.'),uncase(f));
  });
});

// «رَأْسِي» is already the body-part example in the original unit 10 exercise.
learn('رَأْس',10);
const bodyLocations=[
  ['رَأْس','голове'],[forms('يَدَاكَ','يَد'),'руке'],['أَسْنَان','зубах']
];
topic(10,'symptoms','وَصْفُ الأَلَمِ',pair('Жалобы: «болит» и «чувствую боль»','Shikoyat: og‘riqni aytish'),
  pair('«Я чувствую боль» — أَشْعُرُ بِأَلَمٍ: بِـ присоединяется к слову. С عِنْدِي предлог перед «боль» не нужен. Место, где болит, можно добавить после فِي.',
    '«Og‘riqni his qilyapman» — أَشْعُرُ بِأَلَمٍ: بِـ so‘zga qo‘shiladi. عِنْدِي dan keyin «og‘riq» oldidan ko‘makchi kerak emas. Og‘riq joyini فِي bilan aytish mumkin.'),({pick,type})=>{
  const pain=attachedB(g('أَلَم'));
  const experience=forms('أَشْعُرُ','تَشْعُرُ');
  const experienceM=forms('أَشْعُرُ','يَشْعُرُ');
  const ownerCases=[
    ['ِي','У меня','Menda','عِنْدِي','أَشْعُرُ','Я чувствую','His qilyapman','boshimda','qo‘limda','tishlarimda'],
    ['ِهِ','У него','Unda (erkak)','عِنْدَهُ',experienceM,'Он чувствует','U his qilyapti (erkak)','boshida','qo‘lida','tishlarida'],
    ['ِهَا','У неё','Unda (ayol)','عِنْدَهَا',experience,'Она чувствует','U his qilyapti (ayol)','boshida','qo‘lida','tishlarida']
  ];
  bodyLocations.forEach(([body,locationRu],i)=>{
    ownerCases.forEach(([tail,owner,ownerUz,own,verb,subject,subjectUz,...uz],j)=>{
      const location=possessed(body,tail);
      const text=' فِي '+location+'.';
      const loc=uz[i];
      const prompt=verb+' ___'+text;
      const cue=pair(subject+' боль в '+locationRu+'.','«'+subjectUz+'»: '+loc+' og‘riq.');
      if((i+j)%2) type(prompt,cue,pain);
      else pick(prompt,cue,pain,[n('أَلَم'),g('أَلَم')]);
      pick('___ '+n('أَلَم')+text,pair(owner+' боль в '+locationRu+'.',ownerUz+' '+loc+' og‘riq bor.'),
        own,ownerCases.filter((_,k)=>k!==j).map(row=>row[3]));
    });
  });
  ['حَرَارَة','أَلَم'].forEach((noun,i)=>{
    const label=i?'боль':'повышенная температура';
    const actual=i?n(noun):n(noun)+' '+n('مُرْتَفِعَة');
    type('___ '+actual+'.',pair('«У меня» + '+label+'.','«Menda» + '+(i?'og‘riq':'yuqori harorat')+'.'),'عِنْدِي');
    pick('هَلْ ___ '+actual+'؟',pair('«У тебя» (к мужчине) + '+label+'?','«Senda» (erkakka) + '+(i?'og‘riq':'yuqori harorat')+'?'),
      'عِنْدَكَ',['عِنْدَكِ','عِنْدِي']);
  });
});

topic(10,'imperative','فِعْلُ الأَمْرِ',pair('Совет и указание: повелительная форма','Maslahat va buyruq mayli'),
  pair('Для прямого указания используется повелительная форма. При обращении к одной женщине обычно появляется ـِي. В этом наборе глаголов начальную гласную нужно запомнить вместе с формой.',
    'Bevosita ko‘rsatma uchun buyruq mayli ishlatiladi. Bir ayolga murojaatda odatda ـِي qo‘shiladi. Bu fe’llarda bosh unlini shakl bilan birga yodla.'),({pick,type})=>{
  const advice = [
    ['أَتَنَاوَلُ','تَنَاوَلْ','تَنَاوَلِي','تَتَنَاوَلُ','دَوَاء','Прими лекарство.','Dorini qabul qil.'],
    ['يَحْجُزُ','اُحْجُزْ','اُحْجُزِي','تَحْجُزُ','مَوْعِد','Запишись на приём.','Qabulga yozil.'],
    ['يَدْفَعُ','اِدْفَعْ','اِدْفَعِي','تَدْفَعُ','حِسَاب','Оплати счёт.','Hisobni to‘la.'],
    ['يَفْحَصُ','اِفْحَصْ','اِفْحَصِي','تَفْحَصُ','مَرِيض','Осмотри пациента.','Bemorni tekshir.'],
    ['أَزُورُ','زُرْ','زُورِي','تَزُورُ','طَبِيب','Посети врача.','Shifokorga bor.'],
    ['يَبْتَعِدُ','اِبْتَعِدْ','اِبْتَعِدِي','تَبْتَعِدُ','مَاء','Держись подальше от загрязнённой воды.','Ifloslangan suvdan uzoqroq tur.']
  ];
  advice.forEach(([base,m,f,present,noun,ru,uz],i)=>{
    forms(base,m,f,present);
    const tail=i===5?' عَنِ '+def(noun,'ِ')+' '+def('مُلَوَّث','ِ'): ' '+def(noun,'َ');
    const cue=gender=>pair(ru+' '+(gender?'К женщине.':'К мужчине.'),uz+' '+(gender?'Ayolga.':'Erkakka.'));
    pick('___'+tail+'.',cue(false),m,[f,present]);
    pick('___'+tail+'.',cue(true),f,[m,present]);
    type('‹ '+present+' ›   ___'+tail+'.',pair('Переделай глагол в указание для мужчины: '+ru,
      'Fe’lni erkakka qaratilgan buyruqqa aylantir: '+uz),m);
    type('‹ '+m+' ›   ___'+tail+'.',pair('Переделай команду для женщины: '+ru,
      'Buyruqni ayolga qaratilgan shaklga aylantir: '+uz),f);
  });
});

const hobbies=[
  ['سِبَاحَة','плавание','suzish','хорошо плавает'],['تَزَلُّج','катание на лыжах','chang‘ida uchish','хорошо катается на лыжах'],
  ['مُلَاكَمَة','бокс','boks','хорошо боксирует'],['تَطْرِيز','вышивание','kashta tikish','хорошо вышивает'],
  ['جَرْي','бег','yugurish','хорошо бегает'],['رِيَاضَة','спорт','sport','преуспевает в спорте']
];
const love=forms('تُحِبُّ','أُحِبُّ');
const pursue=forms('يُمَارِسُ','أُمَارِسُ');
topic(11,'likes','أُحِبُّ وَأُحِبُّ أَنْ',pair('Люблю занятие / люблю заниматься','Mashg‘ulotni va mashg‘ul bo‘lishni yoqtirish'),
  pair('После أُحِبُّ можно поставить название занятия. Если дальше глагол, поставь أَنْ; у обычного глагола последняя краткая гласная в этих примерах меняется на ـَ.',
    'أُحِبُّ dan keyin mashg‘ulot nomi kelishi mumkin. Keyin fe’l bo‘lsa, أَنْ qo‘yiladi; bu misollarda fe’lning so‘nggi qisqa unlisi ـَ bo‘ladi.'),({pick,type})=>{
  const verbForms=[
    [pursue,'أُمَارِسَ','заниматься','shug‘ullanish'],
    ['أُسَافِرُ','أُسَافِرَ','путешествовать','sayohat qilish'],
    ['أَقْرَأُ','أَقْرَأَ','читать','o‘qish'],
    ['أَطْبُخُ','أَطْبُخَ','готовить','ovqat pishirish'],
    ['أَزُورُ','أَزُورَ','посещать','tashrif buyurish'],
    ['أَزْرَعُ','أَزْرَعَ','сажать','ekish']
  ];
  forms('يَقْرَأُ','أَقْرَأُ','أَقْرَأَ');
  hobbies.forEach(([noun,ru,uz],i)=>{
    const name=def(noun,'َ');
    pick(love+' ___.',pair('«Я люблю: '+ru+'». Выбери название занятия без глагола.',
      '«Men yoqtiraman: '+uz+'». Fe’lsiz mashg‘ulot nomini tanla.'),name,['أَنْ '+caseEnd(pursue,'َ'),pursue]);
    const cue=pair('«Я люблю заниматься: '+ru+'». Поставь частицу перед глаголом.',
      '«Men '+uz+' bilan shug‘ullanishni yoqtiraman». Fe’ldan oldin yuklamani qo‘y.');
    if(i%2) type(love+' ___ أُمَارِسَ '+name+'.',cue,'أَنْ');
    else pick(love+' ___ أُمَارِسَ '+name+'.',cue,'أَنْ',['لَا','فِي','إِلَى']);
  });
  verbForms.forEach(([plain,after,ru,uz])=>{
    pick(love+' أَنْ ___.',pair('«Я люблю '+ru+'». Отметь правильную огласовку глагола.',
      '«Men '+uz+'ni yoqtiraman». Fe’lning to‘g‘ri harakatini tanla.'),after,[plain,caseEnd(plain,'ْ')]);
    type(love+' ___  ‹ '+plain+' ›',pair('«Я люблю '+ru+'». Напиши частицу и глагол.',
      '«Men '+uz+'ni yoqtiraman». Yuklama va fe’lni yoz.'),'أَنْ '+after);
  });
});

topic(11,'hobby-preps','الْفِعْلُ وَحَرْفُ الْجَرِّ',pair('Занимаюсь спортом / хорошо умею','Sport bilan shug‘ullanish va mahorat'),
  pair('يُمَارِسُ соединяется с названием занятия напрямую. После مَاهِرٌ ставится فِي; для женщины — مَاهِرَةٌ فِي. После فِي название занятия получает касру.',
    'يُمَارِسُ dan keyin mashg‘ulot nomi bevosita keladi. مَاهِرٌ dan keyin فِي qo‘yiladi; ayol uchun مَاهِرَةٌ فِي. فِي dan keyingi mashg‘ulot nomiga kasra qo‘yiladi.'),({pick,type})=>{
  const good='مَاهِرٌ', goodF=n(femaleAdj('مَاهِر'));
  hobbies.forEach(([noun,ru,uz,skillRu],i)=>{
    const label=pair('«Он занимается: '+ru+'». Название занятия — без предлога.',
      '«U '+uz+' bilan shug‘ullanadi». Mashg‘ulotni ko‘makchisiz yoz.');
    const acc=def(noun,'َ'), gen=def(noun,'ِ');
    pick('هُوَ يُمَارِسُ ___.',label,acc,['فِي '+gen,'مِنَ '+gen]);
    const p=i%2?'هِيَ':'هُوَ';
    const phrase=(i%2?goodF:good);
    const cue=pair((i%2?'Она ':'Он ')+skillRu+'.',
      (i%2?'U (ayol) ':'U (erkak) ')+uz+'da mahoratli.');
    type(p+' '+phrase+' ___ '+gen+'.',cue,'فِي');
    pick(p+' ___ فِي '+gen+'.',cue,phrase,[i%2?good:goodF,'يُمَارِسُ']);
    pick(p+' '+phrase+' فِي ___.',pair('Выбери падеж после предлога: '+ru+'.',
      'Ko‘makchidan keyingi kelishikni tanla: '+uz+'.'),gen,[acc,def(noun,'ُ')]);
  });
});

topic(12,'time','السَّاعَةُ وَالأَعْدَادُ التَّرْتِيبِيَّةُ',pair('Который час / во сколько','Soat nechchi / nechchida'),
  pair('Для времени говорят السَّاعَةُ и используют женскую форму: السَّاعَةُ السَّابِعَةُ. «В семь часов» — فِي السَّاعَةِ السَّابِعَةِ.',
    'Vaqtni aytishda السَّاعَةُ va muannas shakl ishlatiladi: السَّاعَةُ السَّابِعَةُ. «Soat yettida» — فِي السَّاعَةِ السَّابِعَةِ.'),({pick,type})=>{
  const hours=['الْوَاحِدَةُ','الثَّانِيَةُ','الثَّالِثَةُ','الرَّابِعَةُ','الْخَامِسَةُ','السَّادِسَةُ',
    'السَّابِعَةُ','الثَّامِنَةُ','التَّاسِعَةُ','الْعَاشِرَةُ','الْحَادِيَةَ عَشْرَةَ','الثَّانِيَةَ عَشْرَةَ'];
  const routines=[
    ['أَسْتَيْقِظُ','просыпаюсь','uyg‘onaman'],['أَنَامُ','засыпаю','uxlayman'],
    ['أَبْدَأُ','начинаю','boshlayman'],['أَعْمَلُ','работаю','ishlayman'],
    ['أَتَوَضَّأُ','совершаю омовение','tahorat olaman'],['أَغْتَسِلُ','моюсь','yuvinaman']
  ];
  const asGen=(word)=>word.includes(' ')?word:caseEnd(word,'ِ');
  hours.forEach((hour,i)=>{
    const shown=(i+1)+':00';
    const opt=[hours[(i+1)%12],hours[(i+7)%12],hours[(i+5)%12]];
    pick('السَّاعَةُ ___.',pair('Который час? '+shown+'.','Soat nechchi? '+shown+'.'),hour,opt);
    const [verb,ru,uz]=routines[i%routines.length];
    const cue=pair('Я '+ru+' в '+shown+'.','Men '+shown+' da '+uz+'.');
    if(i%2===0) type(verb+' فِي السَّاعَةِ ___.',cue,asGen(hour));
    else pick(verb+' فِي السَّاعَةِ ___.',cue,asGen(hour),opt.map(asGen));
  });
});

topic(12,'routine','تَرْتِيبُ الأَفْعَالِ وَتَكْرَارُهَا',pair('Распорядок: потом, до, после и как часто','Kun tartibi: ketma-ketlik va takrorlanish'),
  pair('ثُمَّ связывает два действия по порядку и подразумевает промежуток между ними. بَعْدَ означает «после», قَبْلَ — «до». عَادَةً — «обычно», أَحْيَانًا — «иногда», غَالِبًا — «часто», كُلَّ يَوْمٍ — «каждый день».',
    'ثُمَّ o‘rtasida vaqt oralig‘i bor ikki ishni ketma-ket bog‘laydi. بَعْدَ — «keyin», قَبْلَ — «oldin». عَادَةً — «odatda», أَحْيَانًا — «ba’zan», غَالِبًا — «ko‘pincha», كُلَّ يَوْمٍ — «har kuni».'),({pick,type})=>{
  const sequence=[
    ['أَسْتَيْقِظُ','أَغْتَسِلُ','Просыпаюсь, потом моюсь.','Uyg‘onaman, keyin yuvinaman.'],
    ['أَتَوَضَّأُ','أَتَنَاوَلُ الْفُطُورَ','Совершаю омовение, потом завтракаю.','Tahorat olaman, keyin nonushta qilaman.'],
    ['أَطْبُخُ','آكُلُ','Готовлю, потом ем.','Ovqat pishiraman, keyin yeyman.'],
    ['أَغْتَسِلُ','أَنَامُ','Моюсь, потом ложусь спать.','Yuvinaman, keyin uxlayman.'],
    ['أُرَتِّبُ','أُسَاعِدُ','Навожу порядок, потом помогаю.','Tartibga keltiraman, keyin yordam beraman.'],
    ['أَتَنَاوَلُ الْعَشَاءَ','أَنَامُ','Ужинаю, потом ложусь спать.','Kechki ovqatni yeyman, keyin uxlayman.'],
    ['أَتَنَاوَلُ الْفُطُورَ','أَعْمَلُ','Завтракаю, потом работаю.','Nonushta qilaman, keyin ishlayman.'],
    ['أَغْسِلُ','أُنَظِّفُ','Мою, потом чищу.','Yuvaman, keyin tozalayman.']
  ];
  sequence.forEach(([a,b,ru,uz],i)=>{
    if(i%3===1) type(a+' ___ '+b+'.',pair(ru+' Используй союз «потом» из правила темы.',
      uz+' Mavzu qoidasidagi «keyin» ma’nosini bildiruvchi bog‘lovchini ishlat.'),'ثُمَّ');
    else pick(a+' ___ '+b+'.',pair(ru,uz),'ثُمَّ',['قَبْلَ','بَعْدَ']);
  });
  const activities=[
    ['أَغْتَسِلُ','الْفُطُورِ','Моюсь до завтрака.','Nonushtadan oldin yuvinaman.',false],
    ['أَسْتَيْقِظُ','شُرُوقِ الشَّمْسِ','Просыпаюсь после восхода солнца.','Quyosh chiqqandan keyin uyg‘onaman.',true],
    ['أَنَامُ','الْعَشَاءِ','Сплю после ужина.','Kechki ovqatdan keyin uxlayman.',true],
    ['أَطْبُخُ','الْغَدَاءِ','Готовлю до обеда.','Tushlikdan oldin ovqat pishiraman.',false],
    ['أَقْرَأُ','الْعَشَاءِ','Читаю после ужина.','Kechki ovqatdan keyin o‘qiyman.',true],
    ['أُرَتِّبُ','الْفُطُورِ','Навожу порядок до завтрака.','Nonushtadan oldin tartibga keltiraman.',false],
    ['أُسَاعِدُ','الْغَدَاءِ','Помогаю после обеда.','Tushlikdan keyin yordam beraman.',true],
    ['أَقْرَأُ','الْفُطُورِ','Читаю до завтрака.','Nonushtadan oldin o‘qiyman.',false]
  ];
  activities.forEach(([a,b,ru,uz,after],i)=>{
    const correct=after?'بَعْدَ':'قَبْلَ';
    if(i%3===0) type(a+' ___ '+b+'.',pair(ru,uz),correct);
    else pick(a+' ___ '+b+'.',pair(ru,uz),correct,[after?'قَبْلَ':'بَعْدَ','ثُمَّ']);
  });
  const frequencies=[
    ['عَادَةً','обычно','odatda'],['أَحْيَانًا','иногда','ba’zan'],['غَالِبًا','часто','ko‘pincha'],['كُلَّ يَوْمٍ','каждый день','har kuni']
  ];
  sequence.slice(0,8).forEach(([a],i)=>{
    const j=i%4, [answer,ru,uz]=frequencies[j];
    const cue=pair('Напиши выражение из правила темы: «'+ru+'».','Mavzu qoidasidagi iborani yoz: «'+uz+'».');
    if(i%3===0) type('___ '+a+'.',cue,answer);
    else pick('___ '+a+'.',cue,answer,frequencies.filter((_,k)=>k!==j).map(([value])=>value));
  });
});

export const grammarTopics = topicList;
export const grammarTasks = taskIndex;
export const grammarTopicById = new Map(grammarTopics.map(value=>[value.id,value]));

export function vocabularyIssues() {
  const issues = [];
  for (const task of grammarTasks.values()) {
    const used = new Set([task.prompt,...task.answers,...task.options,...task.cue,...task.why].flatMap(words));
    for (const token of used) {
      const first = introduced.get(token) ?? (token.startsWith('ال') ? introduced.get(token.slice(2)) : undefined);
      if (first === undefined || first > task.unit) issues.push({task:task.id,unit:task.unit,token,first});
    }
  }
  return issues;
}
