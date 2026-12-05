import { entries } from './data.js';
import { forSearch } from './answers.js';

const scenes = [
  ['初めまして。私は学生です。｜私は教師です。どうぞよろしくお願いします。','Приятно познакомиться. Я студент.｜Я преподаватель. Рад знакомству.','Tanishganimdan xursandman. Men talabaman.｜Men o‘qituvchiman. Tanishganimdan xursandman.'],
  ['これは英語の辞書ですか。｜いいえ、日本語の辞書です。','Это словарь английского языка?｜Нет, японского.','Bu ingliz tili lug‘atimi?｜Yo‘q, yapon tili lug‘ati.'],
  ['すみません。靴の売り場はどちらですか。｜あちらです。','Извините, где отдел обуви?｜Вон там.','Kechirasiz, poyabzal bo‘limi qayerda?｜Ana u tomonda.'],
  ['図書館は何時からですか。｜午前九時からです。','Со скольких работает библиотека?｜С девяти утра.','Kutubxona soat nechadan ishlaydi?｜Ertalab soat to‘qqizdan.'],
  ['何で学校へ行きますか。｜地下鉄で行きます。','На чём вы едете в школу?｜На метро.','Maktabga nimada borasiz?｜Metroda boraman.'],
  ['一緒にお茶を飲みませんか。｜ええ、飲みましょう。','Выпьем вместе чаю?｜Да, давай.','Birga choy ichamizmi?｜Ha, ichaylik.'],
  ['もう年賀状を書きましたか。｜いいえ、まだです。','Вы уже написали новогоднюю открытку?｜Нет, пока нет.','Yangi yil tabriknomasini yozdingizmi?｜Yo‘q, hali yozmadim.'],
  ['その町はどうですか。｜静かですが、便利です。','Как вам этот город?｜Тихий, но удобный.','U shahar sizga qanday?｜Tinch, lekin qulay.'],
  ['どんな音楽が好きですか。｜ジャズが好きです。','Какая музыка вам нравится?｜Мне нравится джаз.','Qanday musiqani yoqtirasiz?｜Jazni yoqtiraman.'],
  ['電池はどこにありますか。｜机の上の箱の中にあります。','Где батарейки?｜В коробке на столе.','Batareyalar qayerda?｜Stol ustidagi quti ichida.']
];

const reference = [
  ['カナダ · オーストラリア · ロシア語','Канада, Австралия, русский язык','Kanada, Avstraliya, rus tili'],
  ['これ／それ／あれ','предмет у говорящего, у собеседника или вдали от обоих','so‘zlovchiga yaqin, suhbatdoshga yaqin yoki ikkisidan uzoq'],
  ['一階（いっかい）・三階（さんがい）','первый и третий этаж','birinchi va uchinchi qavat'],
  ['一分（いっぷん）・二分（にふん）','одна и две минуты','bir va ikki daqiqa'],
  ['ついたち · ふつか · はつか','первое, второе и двадцатое число','birinchi, ikkinchi va yigirmanchi sana'],
  ['牛肉（ぎゅうにく）・りんご','говядина и яблоко','mol go‘shti va olma'],
  ['祖父（そふ）・両親（りょうしん）・お兄さん（おにいさん）','дедушка, родители, старший брат','bobo, ota-ona, katta aka'],
  ['甘い（あまい）・酸っぱい（すっぱい）・黄色（きいろ）','сладкий, кислый, жёлтый цвет','shirin, nordon, sariq rang'],
  ['よく · 少し · 全然','хорошо, немного, совсем не','yaxshi, biroz, umuman'],
  ['玄関（げんかん）・台所（だいどころ）・寝室（しんしつ）','прихожая, кухня, спальня','dahliz, oshxona, yotoqxona']
];

export function initStudyMaterials() {
  const t=(ru,uz)=>HanyuCourse.readLanguage()==='uz'?uz:ru;
  const list=document.getElementById('lesson-models');
  scenes.forEach(([ja,ru,uz],index)=>{
    const scene=document.createElement('details');
    const title=document.createElement('summary');
    title.textContent=`Урок ${index+1}`;
    title.dataset.uz=`${index+1}-dars`;
    scene.append(title);
    for (const [lineIndex,line] of ja.split('｜').entries()) {
      const phrase=document.createElement('p');
      phrase.lang='ja';
      phrase.textContent=line;
      const translation=document.createElement('p');
      translation.textContent=ru.split('｜')[lineIndex];
      translation.dataset.uz=uz.split('｜')[lineIndex];
      scene.append(phrase,translation);
    }
    const [terms,ruTerms,uzTerms]=reference[index];
    const japanese=document.createElement('p');
    japanese.lang='ja';
    japanese.textContent=terms;
    const gloss=document.createElement('p');
    gloss.textContent=ruTerms;
    gloss.dataset.uz=uzTerms;
    scene.append(japanese,gloss);
    list.append(scene);
  });
  const answer=document.getElementById('reading-answer');
  const feedback=document.getElementById('reading-feedback');
  const prompt=document.getElementById('reading-word');
  const retry=document.getElementById('retry-reading');
  const mistakes=new Set();
  let current;
  let review=false;
  let graded=false;
  function next() {
    const ids=[...document.querySelectorAll('#unit-grid button[aria-pressed=true]')]
      .map(button=>Number(button.id.split('-').at(-1)));
    const eligible=entries.filter(word=>ids.includes(word.unit) && !word.forms[0].includes('～') && (!review || mistakes.has(word.id)) && (review || word!==current));
    current=eligible[Math.floor(Math.random()*eligible.length)];
    graded=false;
    prompt.textContent=current?.forms[0] || '';
    answer.value='';
    feedback.textContent=current?'':review?t('Ошибок в выбранных уроках больше нет.','Tanlangan darslarda xato qolmadi.'):t('Выбери уроки.','Darslarni tanla.');
  }
  document.getElementById('reading-practice').addEventListener('toggle',event=>{
    if (event.target.open) next();
  });
  document.getElementById('unit-grid').addEventListener('click',()=>{
    if (document.getElementById('reading-practice').open) next();
  });
  document.getElementById('next-reading').onclick=next;
  retry.onclick=()=>{
    review=!review;
    retry.textContent=review?t('Все слова','Barcha so‘zlar'):t('Повторить ошибки','Xatolarni takrorlash');
    next();
  };
  document.getElementById('check-reading').onclick=()=>{
    if (!current || graded || !answer.value.trim()) return;
    const input=forSearch(answer.value);
    const correct=[current.reading,current.romanized].some(value=>forSearch(value)===input);
    graded=true;
    if (correct) mistakes.delete(current.id);
    else mistakes.add(current.id);
    retry.hidden=!review && !mistakes.size;
    feedback.textContent=correct
      ? t('Верно!','To‘g‘ri!') : t('Чтение · ','O‘qilishi · ')+current.reading+' / '+current.romanized;
  };
}
