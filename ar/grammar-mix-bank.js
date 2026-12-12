// revision-5
import {grammarTopics} from './grammar-bank.js?v=2';
import {bareArabic, cleanArabic} from './answers.js?v=2';

const pair = (ru, uz) => [ru,uz];
const split = text => cleanArabic(text).split(' ');
const mark = (text, ending = '.') => cleanArabic(text) + ending;
const withoutEnding = word => word.replace(/[\u064B-\u0650\u0652]+$/u,'');
const startsWithArticle = value => bareArabic(value).startsWith('ال');
const quoted = value => value.match(/[«“]([^»”]+)[»”]/u)?.[1];
const last = parts => parts.at(-1);

const context = {
  pronouns: [pair('Знакомство на встрече.','Uchrashuvda tanishuv.'),pair('Рассказываешь о человеке из группы.','Guruhdagi odam haqida gapiryapsan.'),pair('Обмениваешься новостями со знакомым.','Tanishing bilan yangilik almashyapsan.')],
  questions: [pair('Нужно заполнить пробел в сведениях.','Yetishmayotgan ma’lumotni bilishing kerak.'),pair('Разговор с участником встречи.','Uchrashuvdagi ishtirokchi bilan suhbat.'),pair('Уточняешь информацию у собеседника.','Suhbatdoshingdan ma’lumotni aniqlashtiryapsan.')],
  demonstratives: [pair('Объясняешь, кто перед тобой.','Qarshingdagi odam kimligini aytyapsan.'),pair('Показываешь объекты на схеме.','Sxemadagi joylarni ko‘rsatyapsan.'),pair('Указываешь на часть фотографии.','Suratning bir qismiga ishora qilyapsan.')],
  possession: [pair('Показываешь человеку, к кому он относится.','Biror kishining kimga aloqasi borligini ko‘rsatyapsan.'),pair('Уточняешь подпись к фотографии.','Surat izohiga aniqlik kirityapsan.'),pair('Поясняешь, кому принадлежит или с кем связано показанное.','Ko‘rsatilgan narsa kimniki yoki kimga aloqali ekanini tushuntiryapsan.')],
  article: [pair('Вы уже обсуждали этот объект.','Bu obyekt haqida oldin gaplashgansiz.'),pair('На схеме ищете конкретное место.','Sxemadan muayyan joyni qidiryapsiz.'),pair('В разговоре оба знают, о ком или о чём речь.','Suhbatda ikkovingiz gap kim yoki nima haqida ekanini bilasiz.')],
  idafa: [pair('Указываешь, к какому учреждению относится объект.','Obyekt qaysi muassasaga tegishli ekanini aytyapsan.'),pair('Уточняешь запись в расписании.','Jadvaldagi yozuvga aniqlik kirityapsan.'),pair('Отличаешь нужного человека от других.','Kerakli kishini boshqalardan ajratyapsan.')],
  gender: [pair('Представляешь участника встречи по профессии.','Uchrashuv ishtirokchisini kasbi bo‘yicha tanishtiryapsan.'),pair('Заполняешь подпись о человеке.','Kishi haqidagi izohni to‘ldiryapsan.'),pair('Объясняешь собеседнику, кем работает знакомый.','Suhbatdoshingga tanishingning kasbini aytyapsan.')],
  present: [pair('Описываешь действие в настоящем времени.','Harakatni hozirgi zamonda aytyapsan.'),pair('Составляешь заметку о привычном занятии.','Odatiy ish haqida eslatma tuzyapsan.'),pair('Записываешь рассказ от лица указанного человека.','Ko‘rsatilgan shaxs nomidan hikoya yozyapsan.')],
  'housing-location': [pair('Помогаешь найти нужное место на плане.','Rejadan kerakli joyni topishga yordam beryapsan.'),pair('Описываешь, где живёшь.','Qayerda yashashingni tasvirlayapsan.'),pair('Уточняешь расположение по объявлению.','E’londagi joylashuvni aniqlashtiryapsan.')],
  having: [pair('Рассказываешь, что есть у человека.','Kishida nima borligini aytyapsan.'),pair('Перечисляешь, что есть в помещении.','Xonada nima borligini sanayapsan.'),pair('Отвечаешь на вопрос об обстановке жилья.','Uy jihozlari haqidagi savolga javob beryapsan.')],
  adjective: [pair('Добавляешь описание к названию.','Nomga tavsif qo‘shyapsan.'),pair('Подписываешь строку в описании.','Tavsifdagi qatorga nom yozyapsan.'),pair('Уточняешь признак предмета в заметке.','Eslatmada buyum belgisini aniqlashtiryapsan.')],
  predicate: [pair('Пишешь короткое сообщение с описанием.','Tavsifli qisqa xabar yozyapsan.'),pair('Уточняешь, требуется заголовок или отдельное сообщение.','Sarlavha kerakmi yoki alohida xabarmi, aniqlashtiryapsan.'),pair('Сообщаешь, какое впечатление осталось.','Qanday taassurot qolganini aytyapsan.')],
  'travel-prepositions': [pair('Уточняешь пункт назначения.','Manzilni aniqlashtiryapsan.'),pair('Записываешь сведения о поездке.','Safar ma’lumotlarini yozyapsan.'),pair('Объясняешь, откуда или на чём едет человек.','Kishi qayerdan yoki nimada ketayotganini tushuntiryapsan.')],
  past: [pair('Рассказываешь о завершившемся действии.','Tugagan harakat haqida gapiryapsan.'),pair('Заполняешь дневник поездки.','Safar kundaligini to‘ldiryapsan.'),pair('Уточняешь, кто выполнил действие.','Harakatni kim bajarganini aniqlashtiryapsan.')],
  want: [pair('Официант принимает заказ.','Ofitsiant buyurtma olyapti.'),pair('Передаёшь чужой заказ на кухню.','Boshqa kishining buyurtmasini oshxonaga aytyapsan.'),pair('Сверяешь выбор за столом.','Stol atrofida tanlovni aniqlashtiryapsan.')],
  negation: [pair('В разговоре уточняешь пищевые привычки.','Suhbatda ovqatlanish odatiga aniqlik kirityapsan.'),pair('На кухне поправляешь предположение о блюде.','Oshxonada taom haqidagi taxminni tuzatyapsan.'),pair('Объясняешь, чего человек не делает.','Kishi nima qilmasligini tushuntiryapsan.')],
  price: [pair('Ценника у товара нет. Спроси продавца.','Mahsulotda narx yozilmagan. Sotuvchidan so‘ra.'),pair('Уточняешь цену перед оплатой.','To‘lashdan oldin narxni aniqlashtiryapsan.'),pair('Сравниваешь стоимость товаров.','Mahsulotlar narxini solishtiryapsan.')],
  numbers: [pair('Считаешь покупки.','Xaridlarni sanayapsan.'),pair('Проверяешь количество по списку.','Ro‘yxatdagi miqdorni tekshiryapsan.'),pair('Записываешь число товаров словами.','Mahsulot sonini so‘zlar bilan yozyapsan.')],
  symptoms: [pair('Передаёшь жалобу врачу.','Shifokorga shikoyatni aytyapsan.'),pair('Уточняешь, что беспокоит пациента.','Bemorni nima bezovta qilayotganini aniqlashtiryapsan.'),pair('Описываешь самочувствие на приёме.','Qabulda ahvolni tasvirlayapsan.')],
  imperative: [pair('В учебном диалоге даёшь короткое указание.','O‘quv suhbatida qisqa ko‘rsatma beryapsan.'),pair('Меняешь обращение с мужчины на женщину или наоборот.','Murojaatni erkakdan ayolga yoki aksincha o‘zgartiryapsan.'),pair('Пишешь прямое указание адресату.','Kishiga bevosita ko‘rsatma yozyapsan.')],
  likes: [pair('Рассказываешь о занятиях в свободное время.','Bo‘sh vaqtdagi mashg‘ulotlaring haqida gapiryapsan.'),pair('Заполняешь анкету о предпочтениях.','Qiziqishlar haqidagi anketani to‘ldiryapsan.'),pair('Объясняешь, какое занятие любишь.','Qaysi mashg‘ulotni yoqtirishingni aytyapsan.')],
  'hobby-preps': [pair('Рассказываешь о секции или кружке.','To‘garak haqida gapiryapsan.'),pair('Различаешь занятие и умение.','Mashg‘ulot bilan mahoratni farqlayapsan.'),pair('Рекомендуешь участника команды.','Jamoa ishtirokchisini tavsiya qilyapsan.')],
  time: [pair('Отвечаешь, который час.','Soat nechchi ekanini aytyapsan.'),pair('Указываешь время в расписании.','Jadvalda vaqtni ko‘rsatyapsan.'),pair('Рассказываешь, во сколько выполняешь привычное действие.','Odatiy ishni qaysi vaqtda bajarishingni aytyapsan.')],
  routine: [pair('Рассказываешь, в каком порядке идут дела.','Ishlar qanday tartibda bo‘lishini aytyapsan.'),pair('Уточняешь время одного дела относительно другого.','Bir ish qachon bo‘lishini boshqa ishga nisbatan aniqlashtiryapsan.'),pair('Объясняешь, как часто делаешь это.','Bu ishni qanchalik tez-tez bajarishingni aytyapsan.')],
};

const choiceRows = {
  pronouns:[1,4,8,11,13,16,21,22],questions:[1,5,8,13,15,17,19,21],
  demonstratives:[1,4,6,9,11,17,21,23],possession:[1,4,7,13,17,19,22,29],
  article:[1,2,4,5,7,8,12,13],idafa:[1,3,5,7,9,11,15,17],
  gender:[1,2,4,8,10,13,16,20],present:[1,3,8,10,13,16,19,22],
  'housing-location':[1,3,8,11,14,18,20,24],having:[1,2,4,7,15,16,19,21],
  adjective:[3,4,10,11,13,16,17,21],predicate:[1,4,9,10,13,16,17,24],
  'travel-prepositions':[1,3,6,9,14,17,20,22],past:[1,2,4,5,7,10,13,16],
  want:[1,3,4,6,8,10,13,17],negation:[1,2,5,8,11,15,18,22],
  price:[1,2,3,6,9,11,13,16],numbers:[1,2,4,5,10,11,16,17],
  symptoms:[1,2,5,7,12,16,19,20],imperative:[1,2,5,9,14,17,18,22],
  likes:[1,2,3,6,8,11,15,17],'hobby-preps':[1,2,5,6,9,10,13,14],
  time:[1,4,7,10,13,16,21,24],routine:[1,3,6,9,10,14,17,20],
};
const based = {
  'أَنَا':pair('я','men'), 'هُوَ':pair('он','u (erkak)'),
  'هِيَ':pair('она','u (ayol)'), 'نَحْنُ':pair('мы','biz'),
};
const articleNouns = [
  pair('университет','universitet'), pair('школа','maktab'), pair('город','shahar'),
  pair('класс','sinf'), pair('библиотека','kutubxona'), pair('урок','dars'),
  pair('словарь','lug‘at'), pair('столовая','bufet'), pair('факультет','fakultet'),
  pair('время встречи','uchrashuv vaqti'), pair('студентка','talaba qiz'),
  pair('врач','shifokor'), pair('учительница','o‘qituvchi ayol'),
  pair('директор','direktor'), pair('торговец','savdogar'),pair('школа','maktab'),
  pair('университет','universitet'),pair('класс','sinf'),pair('библиотека','kutubxona'),
  pair('врач','shifokor'),pair('студентка','talaba qiz'),pair('друг','do‘st'),
  pair('словарь','lug‘at'),pair('торговец','savdogar'),pair('полицейский','politsiyachi'),
];

function rowData(topic, task, index) {
  let template = task.prompt.replace(/‹[^›]*›/gu,'').trim();
  const ending = template.endsWith('؟') ? '؟' : '.';
  let answers = task.answers.map(value => cleanArabic(template.includes('___') ? template.replace('___',value).replace(/\s+([.؟])/gu,'$1') : value));
  let meaning = task.cue;
  let scene = context[topic.id][index % 3];
  let focus = task.answers[0];
  let construction;
  if (topic.id === 'present' || topic.id === 'past') {
    const subject = based[split(template)[0]];
    meaning = pair('Действие: «'+quoted(meaning[0])+'». Подлежащее: '+subject[0]+'.',
      'Harakat: «'+quoted(meaning[1])+'». Ega: '+subject[1]+'.');
    construction = topic.title.map(value=>value.split(':')[0]);
  } else if (topic.id === 'article') {
    const time = bareArabic(answers[0]) === 'الموعد';
    const lead = time ? 'مَا' : 'أَيْنَ';
    answers = answers.map(value=>lead + ' ' + value);
    meaning = articleNouns[index].map((noun,locale)=>time
      ? locale ? 'Uchrashuv vaqti qachon?' : 'На какое время назначена встреча?'
      : locale ? 'Qayerda: «'+noun+'»?' : 'Где находится «'+noun+'»?');
    construction = 'ال';
  } else if (topic.id === 'idafa') {
    meaning = meaning.map(quoted);
    construction = pair('Идафа','Izofa');
  } else if (topic.id === 'possession') {
    if (split(answers[0]).length === 1) {
      const female = /(?:جامعة|مدرسة|مدينة|عائلة|زيارة|طالبة|معلمة)/u.test(bareArabic(task.prompt));
      const demonstrative = female ? 'هَذِهِ' : 'هَذَا';
      answers = [demonstrative + ' ' + task.answers[0]];
    }
    construction = pair('Суффикс принадлежности','Egalik qo‘shimchasi');
    meaning = meaning.map((value,locale)=>{
      const [noun,owner] = [...value.matchAll(/«([^»]+)»/gu)].map(match=>match[1]);
      return locale ? '«Bu — ...»: '+noun+'. Egasi: '+owner+'.' : '«Это ...»: '+noun+'. Владелец: '+owner+'.';
    });
  } else if (topic.id === 'adjective' || topic.id === 'predicate') {
    meaning = meaning.map(quoted);
    construction = pair('Согласование с существительным','Ot bilan moslashuv');
  } else if (topic.id === 'imperative') {
    const female = bareArabic(focus).endsWith('ي');
    construction = pair('Повелительная форма','Buyruq mayli');
    scene = female ? pair('Дай указание женщине.','Ayolga ko‘rsatma ber.') : pair('Дай указание мужчине.','Erkakka ko‘rsatma ber.');
    meaning = meaning.map(value => value.includes(': ') ? value.split(': ').at(-1) : value.split('. ')[0]+'.');
  } else if (topic.id === 'price') {
    construction = focus;
  } else if (topic.id === 'pronouns') {
    construction = pair('Личное местоимение','Kishilik olmoshi');
  } else if (topic.id === 'having') {
    construction = bareArabic(answers[0]).startsWith('عند') ? 'عِنْدَ' : 'فِي';
  } else if (topic.id === 'negation') {
    construction = 'لَا';
  }
  if (['present','past','negation','want'].includes(topic.id)) {
    const [subject,...rest] = split(answers[0]);
    if (Object.hasOwn(based,subject) && rest.length) answers.push(rest.join(' '));
  }
  return {scene, meaning, answers:[...new Set(answers)], ending, focus, construction, explanation:task.why};
}

function full(row, topic, index) {
  const value = row.answers[0];
  if (topic.id === 'article') return mark(value,'؟');
  if (topic.id === 'idafa') {
    const first = bareArabic(split(value)[0]);
    const when = first === 'الموعد' || first === 'موعد';
    return mark((when ? 'مَا ' : 'أَيْنَ ') + value,'؟');
  }
  if (topic.id === 'numbers') return mark('عِنْدِي ' + value);
  if (topic.id === 'adjective' || topic.id === 'predicate') {
    const [noun] = split(value);
    const isPhrase = topic.id === 'adjective' || !grammarTopics.find(item=>item.id===topic.id).tasks[index].prompt.trim().endsWith('.');
    if (isPhrase) {
      const female = /(?:ة|أجهزة)$/u.test(bareArabic(noun));
      const pointer = female ? 'هَذِهِ' : 'هَذَا';
      const subject = female ? 'هِيَ' : 'هُوَ';
      return startsWithArticle(noun)
        ? mark('هَلْ ' + pointer + ' ' + subject + ' ' + value, '؟')
        : mark(pointer + ' ' + value);
    }
  }
  return mark(value,row.ending);
}

function corruptions(sentence, row, topic) {
  const words = split(sentence);
  const core = split(row.focus);
  const position = words.findIndex((word,i)=>core.every((part,j)=>part===words[i+j]));
  const target = position < 0 ? words.length - 1 : position;
  const count = position < 0 ? 1 : core.length;
  const focus = words.slice(target,target+count);
  const before = words.slice(0,target), after = words.slice(target+count);
  const replace = (...insert) => mark([...before,...insert,...after].join(' '), sentence.at(-1));
  const repeat = replace(...focus,...focus);
  const recorded = [];
  if (topic.id === 'pronouns') {
    const conflicting = words[0] === 'أَنَا' ? 'هُوَ' : 'أَنَا';
    recorded.push(mark([words[0],conflicting,...words.slice(1)].join(' ')));
    if (!words.some(word=>bareArabic(word).startsWith('اعمل'))) {
      recorded.push(mark([words[0],'فِي','مِنْ',...words.slice(1)].join(' ')));
    }
  }
  if (topic.id === 'having') {
    recorded.push(mark(['فِي','مِنْ',...words].join(' ')));
    if (bareArabic(words[0]).startsWith('عند')) recorded.push(mark([words[0], 'مِنْ',...words.slice(1)].join(' ')));
  }
  if (topic.id === 'gender') {
    const [person, occupation] = words;
    if (occupation && ['هُوَ','هِيَ'].includes(person)) {
      recorded.push(mark((person==='هُوَ' ? 'هِيَ ' : 'هُوَ ') + occupation));
    }
  }
  if (topic.id === 'numbers') {
    const number = words[1];
    const stem = withoutEnding(number);
    const opposite = stem.endsWith('ة') ? stem.slice(0,-1)+'ُ' : stem+'َةُ';
    recorded.push(mark([words[0],opposite,...words.slice(2)].join(' ')));
  }
  if (topic.id === 'idafa') {
    const [lead, first, second] = words;
    recorded.push(mark([lead,first.replace(/[َُِ]$/u,'ٌ'),second].join(' '),'؟'));
  }
  if (topic.id === 'article') {
    const [lead, word] = words;
    recorded.push(mark(lead + ' ' + withoutEnding(word) + 'ٌ','؟'));
  }
  if (topic.id === 'questions' || topic.id === 'price') {
    const particle = words[0] === 'هَلْ' ? 'أَيْنَ' : 'هَلْ';
    recorded.push(mark(particle + ' ' + words.join(' '),'؟'));
  }
  if (topic.id === 'demonstratives' && focus.length === 1 && ['هَذَا','هَذِهِ'].includes(focus[0])) {
    recorded.push(replace(focus[0] === 'هَذَا' ? 'هَذِهِ' : 'هَذَا'));
  }
  if (['present','past','want'].includes(topic.id) && target > 0) {
    const person = ['هُوَ','هِيَ'].includes(words[0]) ? 'أَنَا' : 'هُوَ';
    recorded.push(mark([person,...words.slice(1)].join(' '),sentence.at(-1)));
  }
  if (topic.id === 'imperative') {
    recorded.push(mark('هُوَ ' + words.join(' ')));
  }
  if (topic.id === 'likes') {
    if (words.includes('أَنْ')) recorded.push(mark(words.flatMap(word=>word==='أَنْ' ? [word,'فِي'] : [word]).join(' ')));
    else recorded.push(mark([words[0],'أَنْ',...words.slice(1)].join(' ')));
  }
  if (topic.id === 'negation') {
    recorded.push(replace('مِنْ',...focus));
  }
  if (topic.id === 'hobby-preps') {
    const position = words.indexOf('فِي');
    if (position >= 0) {
      recorded.push(mark([...words.slice(0,position),'فِي','مِنْ',...words.slice(position+1)].join(' ')));
    }
  }
  if (topic.id === 'time' && words.includes('فِي')) {
    recorded.push(mark(words.flatMap(word=>word==='فِي' ? [word,'مِنْ'] : [word]).join(' ')));
  }
  if (topic.id === 'routine' && ['ثُمَّ','قَبْلَ','بَعْدَ'].includes(focus[0])) {
    recorded.push(replace(focus[0],'مِنْ'));
  } else if (topic.id === 'routine') {
    recorded.push(mark([words[0],'فِي','مِنْ',...words.slice(1)].join(' ')));
  }

  const extras = [
    repeat,
    replace(...focus,...(after.length ? [after[0]] : before.slice(-1))),
    mark([words[0],...words].join(' '),sentence.at(-1)),
    mark([...words,last(words)].join(' '),sentence.at(-1))
  ];
  return [...new Set([...recorded,...extras])].filter(value=>value!==sentence).slice(0,3);
}

function practiceRow(row, format) {
  const base = {scene:row.scene, meaning:row.meaning, explanation:row.explanation};
  return format === 'build' ? {...base, parts:split(row.answers[0])} :
    {...base, answers:row.answers, construction:row.construction};
}

function buildTopic(topic) {
  const source = topic.tasks.map((task,i)=>rowData(topic,task,i));
  const selected = choiceRows[topic.id].map(i=>i-1);
  const sentences = selected.map(i=>full(source[i],topic,i));
  const pick = selected.map((i,n)=>{
    const row = source[i], correct = sentences[n];
    const wrong = corruptions(correct,row,topic);
    if (n % 2) {
      const good = sentences.filter(v=>v!==correct);
      return {find:true,options:[wrong[0],...good.slice(n%4,n%4+3)],correction:correct,explanation:row.explanation};
    }
    return {find:false,options:[correct,...wrong],scene:row.scene,explanation:row.explanation};
  });
  // Alternate early and late rows so each format practises more than one pattern.
  const byPriority = source.map((row,i)=>({row,i})).filter(({i})=>!selected.includes(i));
  byPriority.push(...selected.map(i=>({row:source[i],i})));
  if (topic.id === 'imperative') {
    const compound = [
      ['زُرْ الطَّبِيبَ وَتَنَاوَلْ الدَّوَاءَ','Сходи к врачу и прими лекарство.','Shifokorga bor va dorini ich.',false],
      ['اُحْجُزِي الْمَوْعِدَ وَادْفَعِي الْحِسَابَ','Запишись на приём и оплати счёт.','Qabulga yozil va hisobni to‘la.',true],
      ['اِفْحَصِ الْمَرِيضَ وَاحْجُزِ الْمَوْعِدَ','Осмотри пациента и запиши его на приём.','Bemorni tekshir va qabulga yoz.',false],
      ['زُورِي الطَّبِيبَ وَادْفَعِي الْحِسَابَ','Посети врача и оплати счёт.','Shifokorga bor va hisobni to‘la.',true],
    ];
    byPriority.push(...compound.map(([answer,ru,uz,female],index)=>({
      i:source.length+index,
      row:{...source[0],answers:[answer],meaning:[ru,uz],
        scene:female ? pair('Дай указание женщине.','Ayolga ko‘rsatma ber.') :
          pair('Дай указание мужчине.','Erkakka ko‘rsatma ber.')},
    })));
  }
  const distinct = [...new Map(byPriority.reverse().map(entry=>[entry.row.answers[0],entry])).values()].reverse();
  const hasParts = distinct.filter(({row})=>split(row.answers[0]).length>1);
  const buildRows = hasParts.filter((_,i)=>i%2===0).slice(0,8);
  buildRows.push(...hasParts.filter(({i})=>!buildRows.some(entry=>entry.i===i)).slice(0,8-buildRows.length));
  const writes = distinct.filter(({i})=>!buildRows.some(entry=>entry.i===i)).slice(0,8);
  writes.push(...byPriority.filter(({i})=>!writes.some(entry=>entry.i===i)).slice(0,8-writes.length));
  return {pick,build:buildRows.map(entry=>practiceRow(entry.row,'build')),write:writes.map(entry=>practiceRow(entry.row,'write'))};
}

export const previousBank = Object.fromEntries(grammarTopics.map(topic=>[topic.id,buildTopic(topic)]));

export {bank as arabic} from './revised.js';
