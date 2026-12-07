const pronouns = ['我','你','他','她','我们','你们','他们','她们','您'];
const identities = ['老师','学生','中国人','日本人','法国人','加拿大人'];
const objects = ['书','词典','地图','本子','笔'];
const family = ['爸爸','妈妈','哥哥','姐姐','弟弟','妹妹'];
const locations = ['银行','学校','书店','宿舍'];
const foods = ['米饭','饺子','包子','面条儿','面包'];
const drinks = ['茶','咖啡','啤酒'];
const digits = '零一二三四五六七八九';
const range = (from, to) => Array.from({length:to-from+1}, (_,i)=>i+from);
const pairs = (left,right,build) => left.flatMap(a=>right.map(b=>build(a,b)));
const row = (prompt, answer, ...options) => ({prompt, answers:[answer], options});
const reorder = (parts, order) => row('‹'+parts.join(' / ')+'›', order.map(i=>parts[i]).join(''));
const pick = (prompt, answer, options) => row(prompt,answer,...options.filter(value=>value!==answer));
const small = n => n<10 ? digits[n] : (n<20?'':digits[Math.floor(n/10)])+'十'+(n%10?digits[n%10]:'');
const large = n => {
  if (n>=10000) {
    const tail = n%10000;
    return small(Math.floor(n/10000))+'万'+(tail?(tail<1000?'零':'')+(tail<100?(tail>=10&&tail<20?'一':'')+small(tail):large(tail)):'');
  }
  const thousands = Math.floor(n/1000), hundreds = Math.floor(n/100)%10, tail = n%100;
  return (thousands?digits[thousands]+'千':'')+(hundreds?digits[hundreds]+'百':'')+
    (tail?(tail<10 || thousands&&!hundreds?'零':'')+(tail>=10&&tail<20?'一':'')+small(tail):'');
};
const fill = ['Заполни пропуск.','Bo‘sh joyni to‘ldir.'];
const order = ['Поставь части предложения в нужном порядке.','Gap qismlarini to‘g‘ri tartibda yoz.'];
const orderPhrase = ['Составь словосочетание из данных частей.','Berilgan qismlardan so‘z birikmasini tuz.'];
const translateNumber = ['Запиши число иероглифами.','Sonni iyerogliflarda yoz.'];
const date = ['Запиши месяц, число с 号 и день недели, если он указан.','Oyni, 号 bilan kunni va ko‘rsatilgan bo‘lsa hafta kunini yoz.'];
const time = ['Запиши время. Для :30 используй 半, для :15 — 一刻, для :45 — 三刻.','Vaqtni yoz. :30 uchun 半, :15 uchun 一刻, :45 uchun 三刻 ishlat.'];
const price = ['Запиши цену разговорными единицами 块、毛、分.','Narxni og‘zaki 块、毛、分 birliklarida yoz.'];

const topics = [];
function add(unit,id,term,title,rule,rows,cue=fill,extraRows=[]) {
  const unique = [...new Map(rows.map(item=>[item.prompt+'|'+item.answers[0],item])).values()];
  if(unique.length<20) throw new Error(id+' needs at least 20 questions');
  const selected = unique.length>24 ? Array.from({length:24},(_,i)=>unique[Math.floor(i*unique.length/24)]) : unique;
  const tasks = [...selected,...extraRows].map((item,i)=>({
    ...item, id:id+'-'+(i+1), topic:id, unit, cue:item.cue??cue, why:rule,
    kind:item.options.length && i%3!==2?'choice':'input',
    options:[...new Set([item.answers[0],...item.options])],
  }));
  topics.push({unit,id,term,title,rule,tasks});
}

add(1,'shi','是字句',['Утверждение и отрицание с 是','是 bilan tasdiq va inkor'],
  ['是 связывает подлежащее с существительным. Для отрицания поставь 不 перед 是.','是 ega bilan otni bog‘laydi. Inkor uchun 是 dan oldin 不 qo‘yiladi.'],
  pairs(pronouns,identities,(p,n)=>({...row(p+'___'+n+'。','是','不是','吗'),
    cue:['Составь утвердительное предложение.','Tasdiq gapni tuz.']}))
    .concat(pairs(pronouns,identities,(p,n)=>({...row(p+'___'+n+'。','不是','是','不'),
      cue:['Составь отрицательное предложение.','Inkor gapni tuz.']}))));

add(1,'ma','吗',['Общий вопрос с 吗','吗 bilan umumiy savol'],
  ['Добавь 吗 в конец утверждения, чтобы получить вопрос с ответом «да» или «нет».','Ha yoki yo‘q javobi uchun darak gap oxiriga 吗 qo‘yiladi.'],
  pairs(pronouns,identities,(p,n)=>row(p+'是'+n+'___？','吗','也','是')));

add(1,'ye','也',['Наречие 也','也 ravishi'],
  ['也 («тоже») ставится перед глаголом или перед 不 в отрицании.','也 («ham») fe’ldan yoki inkordagi 不 dan oldin keladi.'],
  pairs(pronouns,identities,(p,n)=>row('我是'+n+'，'+p+'___是'+n+'。','也','吗','不'))
    .filter(item=>!item.prompt.includes('，我___'))
    .concat(pairs(pronouns.slice(1),identities,(p,n)=>row('我不是'+n+'，'+p+'___不是'+n+'。','也','吗','是'))),
  ['Добавь «тоже».','«Ham» ma’nosini qo‘sh.']);

add(2,'de','的',['Принадлежность с 的','的 bilan egalik'],
  ['Владелец ставится перед 的, а предмет — после неё.','Egalik qiluvchi 的 dan oldin, buyum undan keyin keladi.'],
  pairs(pronouns,objects,(p,n)=>row('这是'+p+'___'+n+'。','的','吗','也')));

add(2,'you','有 / 没有',['有 и 没有: у кого что есть','有 va 没有: kimda nima bor'],
  ['有 выражает наличие или обладание. Перед названием предмета можно сказать 没有 или короче 没.','有 mavjudlik yoki egalikni bildiradi. Narsa nomidan oldin 没有 yoki qisqa shaklda 没 deyish mumkin.'],
  pairs(pronouns,objects,(p,n)=>row(p+'___'+n+'，也有地图。','有','没有','是')).filter(item=>!item.prompt.includes('___地图'))
    .concat(pairs(pronouns,objects,(p,n)=>({...row(p+'___'+n+'，也没有书。','没有','有','是'),answers:['没有','没']}))
      .filter(item=>!item.prompt.includes('___书'))),
  ['Продолжи мысль в том же ключе: «есть …, есть и …» или «нет …, нет и …».','Fikrni bir xil davom ettir: «bor …, … ham bor» yoki «yo‘q …, … ham yo‘q».']);

const counters = {书:'本',词典:'本',地图:'张',本子:'个',笔:'支',学生:'个',老师:'个'};
add(2,'measure','量词',['Счётные слова 个、支、本、张','个、支、本、张 hisob so‘zlari'],
  ['Между числом или 这 и существительным ставится счётное слово. Перед ним для числа 2 обычно говорят 两.','Son yoki 这 bilan ot orasiga hisob so‘zi qo‘yiladi. Hisob so‘zidan oldin 2 soni odatda 两 shaklida aytiladi.'],
  pairs(Object.keys(counters),['一','两','这'],(n,q)=>{
    if(n!=='本子') return pick(q+'___'+n,counters[n],['个','支','本','张']);
    const task=row(q+'___'+n,'个','支','张');
    task.answers.push('本');
    return task;
  }));

add(3,'interrogative','谁 / 什么 / 几',['Вопросительные слова 谁、什么、几','谁、什么、几 so‘roq so‘zlari'],
  ['Вопросительное слово занимает место ответа: 谁 — человек, 什么 — название или вид, 几 — число.','So‘roq so‘zi javob o‘rnida keladi: 谁 — odam, 什么 — nom yoki tur, 几 — son.'],
  family.map(p=>row('___是你'+p+'？','谁','什么','几'))
    .concat(pronouns.map(p=>row(p+'家有___口人？','几','谁','什么')),
      pronouns.map(p=>row(p+'做___工作？','什么','谁','几'))));

add(3,'personal','人称代词作定语',['Местоимения в роли определения','Olmosh aniqlovchi vazifasida'],
  ['Перед 家 и названиями близких родственников 的 часто опускается.','家 va yaqin qarindosh nomlaridan oldin 的 ko‘pincha tushiriladi.'],
  pairs(pronouns,['家',...family],(p,n)=>({...row('‹'+n+' / '+p+'›',p+n),answers:[p+n,p+'的'+n]})),orderPhrase);

add(4,'numbers-small','百以内',['Числа до 100','100 dan kichik sonlar'],
  ['Десятки ставятся перед 十, единицы — после. В 10–19 начальное 一 опускается.','O‘nlik 十 dan oldin, birlik keyin keladi. 10–19 da boshidagi 一 tushiriladi.'],
  [10,11,12,15,19,20,21,22,27,30,34,38,41,45,49,50,56,62,68,70,76,84,90,99]
    .map(n=>pick(String(n),small(n),[small(n-1),small(n===99?n-2:n+1)])),translateNumber);

add(4,'how-many','几 / 多少',['Сколько: 几 и 多少','Nechta: 几 va 多少'],
  ['几 обычно спрашивает о небольшом количестве и требует счётного слова. 多少 подходит и для больших чисел, а счётное слово можно опустить.','几 odatda kichik miqdorni so‘raydi va hisob so‘zini talab qiladi. 多少 katta sonlarga ham mos va hisob so‘zi tushirilishi mumkin.'],
  pairs(pronouns,['学生','老师','男生','女生','同学','朋友'],(p,n)=>row(p+'班有___'+n+'？','多少','几','什么'))
    .concat(pairs(pronouns,['口人','本书','支笔'],(p,n)=>row((n==='口人'?p+'家':p)+'有___'+n+'？ (1–5)','几','多少'))),
  ['Без счётного слова используй 多少. При явном диапазоне 1–5 выбери 几.','Hisob so‘zi bo‘lmasa 多少, 1–5 oralig‘i ko‘rsatilsa 几 ishlat.']);

add(5,'dates','月 / 号',['Месяц и число','Oy va kun'],
  ['Сначала месяц, затем число и день недели. В разговоре обычно используют 号. При отрицании даты ставят 不是.','Avval oy, keyin sana va hafta kuni keladi. So‘zlashuvda odatda 号 ishlatiladi. Sanani inkor qilishda 不是 qo‘yiladi.'],
  range(1,12).flatMap((m,i)=>[i+1,i+14].map(d=>pick(d+'.'+String(m).padStart(2,'0'),small(m)+'月'+small(d)+'号',
    [small(d)+'号'+small(m)+'月',small(m)+'月'+small(d+1)+'号'])))
    .concat([['понедельник','dushanba'],['вторник','seshanba'],['среда','chorshanba'],['четверг','payshanba'],['пятница','juma'],['суббота','shanba'],['воскресенье','yakshanba']].map(([day,uz],i)=>{
      const prefix='五月'+small(10+i)+'号';
      const weekday=i===6?'日':digits[i+1];
      const task=row((10+i)+'.05',prefix+'星期'+weekday);
      if(i===6) task.answers.push(prefix+'星期天');
      task.cue=['Запиши дату и день недели ('+day+').','Sana va hafta kunini yoz ('+uz+').'];
      return task;
    }),['今天','明天','昨天'].flatMap((day,i)=>[12+i,23+i].map(d=>({
      ...row(day+'___'+small(d)+'号。','不是','是','不'),
      cue:['Скажи, что указанная дата неверна.','Ko‘rsatilgan sana emasligini ayt.'],
    })))),date);

add(5,'adjective','形容词谓语句',['Прилагательное в роли сказуемого','Sifat kesim vazifasida'],
  ['В нейтральном утверждении перед прилагательным часто стоит 很. В отрицании используется 不. Связка 是 здесь не нужна.','Oddiy tasdiqda sifat oldidan ko‘pincha 很 keladi. Inkor uchun 不 ishlatiladi. Bu yerda 是 kerak emas.'],
  pairs(['我','你','他','她','我们','他们','你们','她们','老师','学生'],['高兴','好'],(p,a)=>row(p+'___'+a+'。','很','是'))
    .concat(['汉语','英语'].flatMap(n=>[row(n+'___难。','很','是'),row(n+'___难。 (−)','不','是')])),
  ['В утверждении вставь 很. Знак «−» обозначает отрицание.','Tasdiqda 很 ni qo‘y. «−» belgisi inkorni bildiradi.']);

function clockTask(h,m) {
  const prompt=h+':'+String(m).padStart(2,'0');
  const hour=(h===2?'两':small(h))+'点';
  if(m===55) return {
    ...row(prompt,'差五分'+(h===1?'两':small(h+1))+'点'),
    cue:['Скажи «без пяти», используя 差.','差 bilan keyingi soatga besh daqiqa qolganini ayt.'],
  };
  const suffix={0:'',5:'零五分',15:'一刻',25:'二十五分',30:'半',45:'三刻'}[m];
  const task=row(prompt,hour+suffix,hour+'十分',hour+'五十分');
  if(m===5) task.answers.push(hour+'五分');
  if(m===25) task.answers.push(hour+'二十五');
  return task;
}

add(6,'clock','点 / 分 / 刻 / 半',['Как сказать время','Vaqtni aytish'],
  ['Сначала часы с 点. Половина часа — 半, четверть — 一刻. Перед минутами от 1 до 9 можно сказать 零. В конструкции с 差 сначала назови, сколько минут осталось до следующего часа.','Avval soat 点 bilan aytiladi. Yarim soat — 半, chorak — 一刻. 1 dan 9 gacha daqiqa oldidan 零 aytish mumkin. 差 bilan keyingi soatgacha qolgan daqiqa avval aytiladi.'],
  pairs([1,2,7,8,9,10],[0,5,15,25,30,45,55],clockTask),time,pairs([15,30,55],[1,2],(m,h)=>clockTask(h,m)));

add(6,'time-order','时间词作状语',['Время перед действием','Vaqt harakatdan oldin'],
  ['Обстоятельство времени ставится перед глаголом. Оно может стоять и перед подлежащим.','Vaqt holi fe’ldan oldin keladi. U egadan oldin ham kelishi mumkin.'],
  pairs(['我','他','她','我们','他们','你们'],[['早上','起床'],['晚上','睡觉'],['上午','上课'],['下午','下课']],
    (p,[when,verb])=>({...reorder([verb,p,when],[1,2,0]),answers:[p+when+verb,when+p+verb]})),order);

add(7,'direction','方位词（一）',['Слова направления: 东边、南边 и другие','Yo‘nalish so‘zlari: 东边、南边 va boshqalar'],
  ['边 образует слова места: 东边 — восточная сторона, 前边 — передняя сторона и т. д.','边 joy so‘zini yasaydi: 东边 — sharq tomon, 前边 — old tomon va hokazo.'],
  pairs(locations,['东','西','南','北','前','后'],(p,d)=>reorder([d,'边',p],[2,0,1])),orderPhrase);

add(7,'position','在 + 地点',['Местоположение с 在','在 bilan joylashuv'],
  ['Чтобы сказать, где находится предмет или место, поставь 在 после подлежащего и перед указанием места.','Joylashuvni bildirish uchun 在 egadan keyin va joy ifodasidan oldin keladi.'],
  locations.flatMap((p,i)=>['东边','西边','南边','北边','前边','后边'].map(d=>row(p+'___'+locations[(i+1)%4]+d+'。','在','有','也'))));

const roomPositions = ['房间里','桌子上','椅子下边','柜子旁边','书架上','墙上'];
add(8,'exists','地点 + 有',['Что где находится: 有','Joyda nima bor: 有'],
  ['Для сообщения о наличии начни с места, затем поставь 有, затем назови предмет.','Mavjudlik uchun avval joyni, keyin 有 ni, so‘ng narsani ayt.'],
  pairs(roomPositions,['一本书','一张地图','一个本子','两支笔'],(p,n)=>row(p+'___'+n+'。','有','在','是')));

add(8,'locality','方位词（二）',['Внутри, снаружи, сверху, снизу, сбоку','Ichida, tashqarida, ustida, ostida va yonida'],
  ['Слово положения ставится после ориентира: 桌子上, 柜子旁边.','Joylashuv so‘zi mo‘ljaldan keyin keladi: 桌子上, 柜子旁边.'],
  pairs(['柜子','桌子','房间','书架'],['里','外边','上边','左边','右边','旁边','下边'],(p,d)=>row('‹'+d+' / '+p+'›',p+d)),orderPhrase);

add(9,'alternative','还是',['Вопрос с выбором: 还是','还是 bilan tanlov savoli'],
  ['还是 ставится между вариантами в вопросе с выбором. Частица 吗 в конце не нужна.','还是 tanlov savolida variantlar orasida keladi. Gap oxiriga 吗 qo‘yilmaydi.'],
  ['你','他','她','你们','他们'].flatMap(p=>foods.map((f,i)=>row(p+'吃'+f+'___'+foods[(i+1)%foods.length]+'？','还是','也','和'))
    .concat(drinks.map((d,i)=>row(p+'喝'+d+'___'+drinks[(i+1)%drinks.length]+'？','还是','也','和')))),
  ['Задай вопрос с выбором между двумя вариантами.','Ikki variantdan birini tanlash savolini tuz.']);
add(9,'affirmative-negative','正反疑问句',['Вопрос по схеме A不A и 有没有','A不A va 有没有 savollari'],
  ['Поставь рядом утвердительную и отрицательную формы: 喝不喝、是不是、有没有. Частица 吗 не нужна.','Tasdiq va inkor shakllarini yonma-yon qo‘y: 喝不喝、是不是、有没有. 吗 kerak emas.'],
  pairs(['你','他','她','你们','他们','她们'],[['吃','面包'],['喝','茶'],['是','老师'],['有','地图']],
    (p,[v,n])=>row(p+'___'+n+'？',v+(v==='有'?'没':'不')+v,v+'吗',v+'不'+(v==='有'?'有':'吗'))),
  ['Напиши утвердительную и отрицательную формы подряд.','Tasdiq va inkor shakllarini ketma-ket yoz.']);

add(10,'money','块 / 毛 / 分',['Цены: 块、毛、分','Narx: 块、毛、分'],
  ['块 соответствует 元, а 毛 — 角. Сначала назови юани, затем десятые доли с 毛 и сотые с 分. Последнюю единицу иногда опускают.','块 — 元, 毛 — 角. Avval yuan, keyin 毛 bilan o‘ndan bir, 分 bilan yuzdan bir qism aytiladi. Oxirgi birlik ba’zan tushiriladi.'],
  pairs([0,1,2,3,7,9],[[2,0],[5,2],[0,3],[3,6]],(y,[j,f])=>{
    const numeral=n=>n===2?'两':small(n);
    const head=y?numeral(y)+'块':'';
    const tenths=j?numeral(j)+'毛':y&&f?'零':'';
    const cents=f?numeral(f)+'分':'';
    const item=row(y+'.'+j+f,head+tenths+cents,head+'一毛',head+'八毛');
    if(f&&(y||j)) item.answers.push(head+tenths+digits[f]);
    else if(y&&j) item.answers.push(head+digits[j]);
    return item;
  }),price);

add(10,'ellipsis','呢',['Короткий встречный вопрос с 呢','呢 bilan qisqa javob savoli'],
  ['Если предыдущая реплика задаёт тему, добавь 呢 к новому предмету или человеку. Без контекста такой вопрос может означать «Где …?».','Oldingi gap mavzuni belgilasa, yangi buyum yoki odam nomiga 呢 qo‘sh. Kontekstsiz bunday savol «… qayerda?» ma’nosini berishi mumkin.'],
  pairs(['我喝茶','我吃米饭','我是学生','我吃面包','我有书'],['你','他','她','你们','他们'],
    (line,p)=>row(line+'，'+p+'___？','呢','不','也'))
    .concat(objects.map(object=>({...row('我的'+object+'___？','呢','不','也'),
      cue:['Коротко спроси, где твоя вещь.','Buyuming qayerdaligini qisqa so‘ra.']}))),
  ['Задай короткий встречный вопрос «А …?».','«…-chi?» shaklida qisqa savol ber.']);

add(11,'serial-purpose','连动句（一）',['Два глагола: движение и цель','Ikki fe’l: yo‘nalish va maqsad'],
  ['Сначала ставится глагол движения 去、来 или 回, затем место, если оно названо, и действие, ради которого идут.','Avval 去、来 yoki 回 harakat fe’li, keyin joy ko‘rsatilgan bo‘lsa, shu joy va harakatning maqsadi aytiladi.'],
  pairs(['我','他','她','我们','你们','他们'],[['去','银行','换钱'],['去','超市','买东西'],['回','宿舍','睡觉'],['来','','吃饺子']],
    (p,[movement,where,verb])=>where
      ? reorder([where,verb,p,movement],[2,3,0,1])
      : reorder([verb,p,movement],[1,2,0])),order);

add(11,'numbers-large','百 / 千 / 万',['Числа от 100: 百、千 и 万','100 dan boshlab: 百、千 va 万'],
  ['Пропущенный внутренний разряд обозначается 零. Перед 百 возможны 二 и 两. В устной речи последний разряд иногда сокращают: 一百一 — 110.','O‘rtada bo‘sh razryad 零 bilan belgilanadi. 百 oldidan 二 ham, 两 ham ishlatilishi mumkin. Og‘zaki nutqda oxirgi razryad qisqarishi mumkin: 一百一 — 110.'],
  [101,105,110,116,125,180,202,210,230,305,340,456,560,678,701,890,999,1005,1010,1025,1100,1200,1203,1456,2345,10000,10010,11206,23000]
    .map(n=>{
      const answer=large(n);
      const task=row(String(n),answer,large(n+2),large(n+10));
      if((n>=110 && n<1000 && n%10===0 && n%100!==0) ||
         (n>=1100 && n<10000 && n%100===0 && n%1000!==0)) task.answers.push(answer.slice(0,-1));
      for(const variant of [...task.answers]) {
        const spoken=variant.replace(/二(?=[百千万])/gu,'两');
        if(spoken!==variant) task.answers.push(spoken);
      }
      return task;
    }),translateNumber);

add(12,'serial-transport','连动句（二）',['Два глагола: транспорт и направление','Ikki fe’l: transport va yo‘nalish'],
  ['Сначала назови способ передвижения, затем направление: 骑自行车 + 去 + место.','Avval transport usuli, keyin yo‘nalish aytiladi: 骑自行车 + 去 + joy.'],
  pairs(['我','他','她','我们','他们','你们'],['骑自行车','坐公共汽车','坐出租车','走路'],
    (p,v)=>reorder([v,locations[pronouns.indexOf(p)%4],p,'去'],[2,0,3,1])),
  ['Составь фразу о том, как добираются до указанного места.','Ko‘rsatilgan joyga qanday borish haqida gap tuz.']);

export const grammarTopics = topics;
export const grammarTopicById = new Map(topics.map(topic=>[topic.id,topic]));
export const grammarTasks = new Map(topics.flatMap(topic=>topic.tasks.map(task=>[task.id,task])));
