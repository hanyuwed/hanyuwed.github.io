import { additionalRows } from './grammar-exercises.js?v=1';

// Grammar sequence from Minna no Nihongo Shokyu I (2nd ed.), units 1–10.
// Explanations, practice sentences and feedback are written for LingUWED.
export const grammarTopics = [];
export const grammarTopicById = new Map();
export const grammarTasks = new Map();

const fill = ['Восстанови пропуск.', 'Bo‘sh joyni to‘ldir.'];
const reasonFormCues = new Set([2,4,6,8,10,12,14]);

function topic(unit, id, term, title, rule, rows, newRows = []) {
  const exercises = [...rows, ...(additionalRows.get(id) || []), ...newRows];
  const tasks = exercises.map(([prompt, correct, cueRu, cueUz, distractors = [], tokens, explanation], index) => {
    const answers = Array.isArray(correct) ? correct : [correct];
    const cue = id === 'reason' && reasonFormCues.has(index + 1)
      ? [`${cueRu} Используй ${correct}.`, `${cueUz} ${correct} ni ishlat.`]
      : cueRu ? [cueRu, cueUz] : fill;
    const task = {
      id: `${id}-${index + 1}`, topic: id, unit,
      kind: distractors.length ? 'choice' : 'input',
      prompt, cue, answers,
      options: distractors.length ? [answers[0], ...distractors] : [],
      why: explanation ?? rule, tokens
    };
    grammarTasks.set(task.id, task);
    return task;
  });
  const item = {id, unit, term, title, rule, tasks};
  grammarTopics.push(item);
  grammarTopicById.set(id, item);
}

topic(1,'copula','は・です・か',['Именное предложение','Ot kesimli gap'],
  ['は обозначает тему и здесь читается わ. です делает утверждение вежливым. Отрицание — じゃありません или более формальное ではありません. Конечное か превращает фразу в вопрос.',
    'は gap mavzusini bildiradi va bu yerda わ deb o‘qiladi. です tasdiqni odobli qiladi. Inkor shakli じゃありません yoki rasmiyroq ではありません. Oxirgi か gapni so‘roqqa aylantiradi.'],[
  ['私は学生___。','です','Я студент.','Men talabaman.',['ですか','じゃありません']],
  ['私は研究者___。',['じゃありません','ではありません'],'Я не исследователь.','Men tadqiqotchi emasman.'],
  ['あの方は医者です___。','か','Тот человек — врач?','Anavi kishi shifokormi?',['も','の']]
]);
topic(1,'also-affiliation','も・の・さん',['Тоже, принадлежность и обращение','Ham, mansublik va murojaat'],
  ['も значит «тоже». В сочетании 大学の先生 частица の связывает преподавателя с университетом. さん добавляют к имени собеседника или другого человека.',
    'も «ham» degani. 大学の先生 birikmasida の o‘qituvchini universitet bilan bog‘laydi. さん suhbatdosh yoki boshqa odamning ismiga qo‘shiladi.'],[
  ['私___会社員です。','も','Я тоже работаю в компании.','Men ham kompaniya xodimiman.',['か','の']],
  ['私は大学___教師です。','の','Я преподаватель университета.','Men universitet o‘qituvchisiman.'],
  ['B___は学生です。','さん','Добавь вежливое обращение после имени B.','B ismidan keyin odobli murojaat qo‘sh.']
]);

topic(2,'objects','これ・それ・あれ',['Указание на предмет','Buyumni ko‘rsatish'],
  ['これ, それ и あれ употребляются самостоятельно. この, その и あの ставятся перед существительным. こ- указывает на близкое к говорящему, そ- на близкое к собеседнику, あ- на далёкое от обоих.',
    'これ, それ va あれ mustaqil ishlatiladi. この, その va あの otdan oldin keladi. こ- so‘zlovchiga yaqin, そ- suhbatdoshga yaqin, あ- ikkisidan ham uzoq narsani ko‘rsatadi.'],[
  ['___は辞書です。','これ','Это словарь у меня в руке.','Qo‘limdagi bu narsa lug‘at.',['この','それ']],
  ['___傘は私のです。','その','Тот зонт рядом с тобой — мой.','Yoningdagi soyabon meniki.',['それ','あの']],
  ['___は机です。','あれ','Вон то, далеко от нас обоих, — стол.','Ikkimizdan uzoqdagi anavi narsa stol.']
]);
topic(2,'possession','の',['Чей предмет и какого он типа','Buyumning egasi va turi'],
  ['の связывает два существительных. Если предмет уже назван, после владельца можно оставить только の. Например, 私の значит «мой» или «моё».',
    'の ikkita otni bog‘laydi. Buyum oldin aytilgan bo‘lsa, egasidan keyin faqat の qolishi mumkin. 私の «meniki» degani.'],[
  ['これは日本語___本です。','の','Это книга по японскому.','Bu yapon tili kitobi.',['は','も']],
  ['このノートは私___です。','の','Эта тетрадь моя.','Bu daftar meniki.']
]);
topic(2,'answers-and-alternatives','そうです・か・お',['Подтверждение и выбор','Tasdiqlash va tanlov'],
  ['そうです подтверждает сказанное, そうですか выражает реакцию «вот как». В вопросе с выбором か ставится после каждого варианта. Вежливый префикс お встречается в слове お名前.',
    'そうです aytilgan fikrni tasdiqlaydi, そうですか esa «shunaqami» degan munosabatni bildiradi. Tanlov so‘rog‘ida har bir variantga か qo‘shiladi. お名前 so‘zida odobli お old qo‘shimchasi bor.'],[
  ['はい、___。','そうです','Да, верно.','Ha, to‘g‘ri.',['そうですか','何ですか']],
  ['雑誌です___、新聞ですか。','か','Это журнал или газета?','Bu jurnalmi yoki gazetami?'],
  ['___名前は何ですか。','お','Как вас зовут? Добавь вежливый префикс.','Ismingiz nima? Odobli old qo‘shimchani qo‘ying.']
]);

topic(3,'places','ここ・そこ・あそこ・どこ',['Места и направления','Joy va yo‘nalish'],
  ['ここ, そこ, あそこ указывают на место, どこ спрашивает «где». Более вежливые варианты — こちら, そちら, あちら и どちら.',
    'ここ, そこ, あそこ joyni ko‘rsatadi, どこ «qayerda» degan savolni bildiradi. Odobliroq shakllari こちら, そちら, あちら va どちら.'],[
  ['受付は___ですか。',['どこ','どちら'],'Где стойка регистрации?','Qabulxona qayerda?',['そこ','あそこ']],
  ['___は教室です。',['ここ','こちら'],'Здесь аудитория.','Bu yerda auditoriya.'],
  ['受付は___です。','こちら','Стойка регистрации здесь. Покажи дорогу вежливо.','Qabulxona bu tomonda. Yo‘lni odob bilan ko‘rsating.',['どちら','あちら']]
]);
topic(3,'origin-price','の・いくら・お',['Происхождение и цена','Kelib chiqish va narx'],
  ['日本の時計 — часы из Японии. Цену спрашивают с いくら, а страну собеседника вежливо уточняют выражением お国はどちらですか.',
    '日本の時計 Yaponiyadan keltirilgan soat degani. Narx いくら bilan, suhbatdoshning mamlakati esa odob bilan お国はどちらですか deb so‘raladi.'],[
  ['これは日本___時計です。','の','Эти часы из Японии.','Bu soat Yaponiyadan.'],
  ['この靴は___ですか。','いくら','Сколько стоит эта обувь?','Bu poyabzal qancha turadi?',['どこ','どちら']],
  ['___国はどちらですか。','お','Из какой вы страны? Добавь вежливый префикс.','Qaysi mamlakatdansiz? Odobli old qo‘shimchani qo‘ying.']
]);

topic(4,'clock-and-time','時・分・に',['Время по часам','Soat va daqiqa'],
  ['時 обозначает часы, 分 — минуты, 半 — половину часа. Чтение 分 зависит от числа. 五分 читается ごふん, 十分 — じゅっぷん. Точный момент действия отмечают に. С относительными словами вроде 今日 частица обычно опускается.',
    '時 soatni, 分 daqiqani, 半 yarim soatni bildiradi. 分 ning o‘qilishi songa bog‘liq. 五分 ごふん, 十分 じゅっぷん deb o‘qiladi. Ish-harakatning aniq vaqti に bilan belgilanadi. 今日 kabi nisbiy vaqt so‘zlaridan keyin yuklama odatda tushiriladi.'],[
  ['今、午前七時___です。','半','Сейчас половина восьмого утра.','Hozir ertalab soat yetti yarim.',['まで','から']],
  ['毎日、六時___起きます。','に','Каждый день я встаю в шесть.','Har kuni soat oltida turaman.'],
  ['今、三時十分___。','です','Сейчас три часа десять минут.','Hozir soat uchdan o‘n daqiqa o‘tdi.']
]);
topic(4,'verb-tense','ます・ません・ました・ませんでした',['Время и отрицание глагола','Fe’l zamoni va inkori'],
  ['ます — утвердительная непрошедшая форма, ません — её отрицание. Для прошлого используют ました и ませんでした.',
    'ます o‘tgan bo‘lmagan zamonning tasdiq shakli, ません uning inkori. O‘tgan zamonda ました va ませんでした ishlatiladi.'],[
  ['毎日、働き___。','ます','Я работаю каждый день.','Har kuni ishlayman.',['ました','ません']],
  ['昨日、勉強し___。','ました','Вчера я занимался.','Kecha o‘qidim.'],
  ['昨日、働き___。','ませんでした','Вчера я не работал.','Kecha ishlamadim.',['ません','ました']]
]);
topic(4,'range','から・まで・と・ね',['От и до, перечисление и согласие','Dan va gacha, sanash va tasdiq'],
  ['から указывает начало, まで — конец. と соединяет существительные при полном перечислении. Конечное ね приглашает собеседника согласиться.',
    'から boshlanishni, まで oxirni bildiradi. と to‘liq sanashda otlarni bog‘laydi. Gap oxiridagi ね suhbatdoshdan tasdiq kutadi.'],[
  ['銀行は九時___三時までです。','から','Банк открыт с девяти до трёх.','Bank soat to‘qqizdan uchgacha ochiq.',['と','に']],
  ['休みは土曜日___日曜日です。','と','Выходные — суббота и воскресенье.','Dam olish kunlari shanba va yakshanba.'],
  ['大変です___。','ね','Трудно, правда?','Qiyin, shundaymi?']
]);

topic(5,'motion','へ・で・と',['Куда, на чём и с кем','Qayerga, nimada va kim bilan'],
  ['へ читается え и обозначает направление. で обозначает транспорт, と — спутника. «Пешком» выражается словом 歩いて.',
    'へ え deb o‘qiladi va yo‘nalishni bildiradi. で transportni, と hamrohni bildiradi. «Piyoda» ma’nosi 歩いて bilan ifodalanadi.'],[
  ['学校___行きます。',['へ','に'],'Я иду в школу.','Maktabga boraman.',['で','と']],
  ['電車___帰ります。','で','Я возвращаюсь на электричке.','Elektr poyezdda qaytaman.'],
  ['友達___日本へ行きます。','と','Я поеду в Японию с другом.','Do‘stim bilan Yaponiyaga boraman.']
]);
topic(5,'travel-questions','どこへも・いつ・よ・そうですね',['Вопросы и ответы о поездке','Safar haqida savol-javob'],
  ['どこへも с отрицанием значит «никуда». いつ спрашивает «когда». よ подчёркивает сообщаемую информацию. そうですね может выражать согласие или паузу для размышления.',
    'どこへも inkor bilan «hech qayerga» degani. いつ «qachon» deb so‘raydi. よ aytilayotgan ma’lumotni ta’kidlaydi. そうですね rozilikni yoki o‘ylash uchun tanaffusni bildirishi mumkin.'],[
  ['昨日、どこへ___行きませんでした。','も','Вчера я никуда не ходил.','Kecha hech qayerga bormadim.'],
  ['___日本へ行きますか。','いつ','Когда вы поедете в Японию?','Yaponiyaga qachon borasiz?',['どこ','いくら']],
  ['この電車は新大阪へ行きます___。','よ','Сообщи собеседнику, что поезд идёт до Син-Осаки.','Suhbatdoshga poyezd Shin-Osakaga borishini ayt.']
]);

topic(6,'object-and-action','を・で・何',['Дополнение и место действия','To‘ldiruvchi va harakat joyi'],
  ['を читается お и ставится при прямом дополнении, в том числе перед します. Место действия обозначается で. В 何をしますか слово 何 читается なに, а в 何ですか — なん.',
    'を お deb o‘qiladi va vositasiz to‘ldiruvchidan keyin, jumladan します oldidan keladi. Harakat joyi で bilan belgilanadi. 何をしますか gapida 何 なに, 何ですか gapida なん deb o‘qiladi.'],[
  ['水___飲みます。','を','Я пью воду.','Suv ichaman.',['で','に']],
  ['食堂___ご飯を食べます。','で','Я ем в столовой.','Oshxonada ovqatlanaman.'],
  ['何を___か。','します','Что ты будешь делать?','Nima qilasan?'],
  ['「何を」の「何」は___と読みます。','なに','Как читается 何 перед を?','を dan oldin 何 qanday o‘qiladi?',['なん','いつ']]
]);
topic(6,'invitations','ませんか・ましょう',['Приглашение и совместное действие','Taklif va birgalikdagi harakat'],
  ['Форма на ませんか предлагает собеседнику сделать что-то вместе. ましょう выражает «давай» и может быть ответом на приглашение. В коротком ответе вопросительное か может выражать удивление или уточнение.',
    'ませんか suhbatdoshga birga biror ish qilishni taklif etadi. ましょう «keling» ma’nosini bildiradi va taklifga javob bo‘lishi mumkin. Qisqa javobdagi か ajablanish yoki aniqlashtirishni bildirishi mumkin.'],[
  ['一緒にお茶を飲み___。','ませんか','Не выпьешь со мной чаю?','Birga choy ichmaymizmi?',['ましたか','ません']],
  ['ええ、飲み___。','ましょう','Да, давай выпьем.','Ha, ichaylik.']
]);

topic(7,'means','で・何語',['Инструмент и язык','Asbob va til'],
  ['で показывает инструмент или язык действия. 日本語で значит «по-японски». 何語で спрашивает, на каком языке.',
    'で ish-harakat asbobini yoki tilini bildiradi. 日本語で «yapon tilida» degani. 何語で qaysi tilda ekanini so‘raydi.'],[
  ['箸___ご飯を食べます。','で','Я ем рис палочками.','Guruchni tayoqcha bilan yeyman.',['に','を']],
  ['「kitob」は日本語___何ですか。','で','Как будет kitob по-японски?','Kitob yapon tilida nima deyiladi?'],
  ['___で手紙を書きますか。', ['何語','なにご'],'На каком языке ты пишешь письмо?','Xatni qaysi tilda yozasan?']
]);
topic(7,'exchange','に・から',['Кому дают и от кого получают','Kimga berish va kimdan olish'],
  ['С あげます частица に обозначает получателя. С 送ります адресата можно обозначить に или へ. С もらいます источник обозначают に или から. С организацией как источником употребляют から.',
    'あげます bilan に qabul qiluvchini bildiradi. 送ります bilan qabul qiluvchini に yoki へ bildirishi mumkin. もらいます bilan manba に yoki から orqali ko‘rsatiladi. Manba tashkilot bo‘lsa, から ishlatiladi.'],[
  ['友達___花をあげます。','に','Я подарю цветы другу.','Do‘stimga gul beraman.',['から','を']],
  ['先生___本をもらいました。',['に','から'],'Я получил книгу от учителя.','Ustozdan kitob oldim.'],
  ['会社___プレゼントをもらいました。','から','Я получил подарок от компании.','Kompaniyadan sovg‘a oldim.']
]);
topic(7,'already','もう・まだ',['Уже и ещё нет','Allaqachon va hali yo‘q'],
  ['もう с ました сообщает, что действие уже завершено. Краткий ответ いいえ、まだです значит «нет, ещё нет». В разговоре очевидную из контекста частицу иногда опускают.',
    'もう ました bilan ish allaqachon bitganini bildiradi. いいえ、まだです qisqa javobi «yo‘q, hali» degani. Suhbatda kontekstdan tushunarli yuklama ba’zan tushiriladi.'],[
  ['___宿題をしました。','もう','Я уже сделал домашнее задание.','Uy vazifasini allaqachon bajardim.',['まだ','いつ']],
  ['いいえ、___です。','まだ','Нет, пока ещё нет.','Yo‘q, hali yo‘q.']
],[
  ['もう手紙を送りましたか。— ___。','手紙送りました','Повтори ответ без частицы を, как в разговоре.','Suhbatdagidek, を yuklamasini tushirib javob ber.',
    ['手紙に送りました','手紙で送りました'],undefined,
    ['Дополнение 手紙 понятно из вопроса, поэтому を можно опустить.','手紙 to‘ldiruvchisi savoldan tushunarli, shuning uchun を tushirilishi mumkin.']],
  ['もう紙を切りましたか。— ___。','紙切りました','Повтори ответ без частицы を, как в разговоре.','Suhbatdagidek, を yuklamasini tushirib javob ber.',
    ['紙に切りました','紙で切りました'],undefined,
    ['を опущена после 紙. В нейтральной письменной фразе частицу обычно сохраняют.','紙 dan keyingi を tushirilgan. Neytral yozma gapda yuklama odatda saqlanadi.']]
]);

topic(8,'adjective-predicate','な・い・です',['Прилагательное в сказуемом','Kesim vazifasidagi sifat'],
  ['Перед です у な-прилагательного нет な. い-прилагательное сохраняет い. Вежливые отрицательные формы 静か — 静かじゃありません и 静かではないです, формы 大きい — 大きくないです и 大きくありません, формы いい — よくないです и よくありません.',
    'です oldidan な turidagi sifatda な kelmaydi. い turidagi sifat い ni saqlaydi. 静か ning odobli inkori 静かじゃありません yoki 静かではないです. 大きい ning inkori 大きくないです yoki 大きくありません. いい ning inkori よくないです yoki よくありません.'],[
  ['この町は静か___。','です','Этот город тихий.','Bu shahar tinch.',['なです','くないです']],
  ['この部屋は大き___。',['くないです','くありません'],'Эта комната небольшая.','Bu xona katta emas.'],
  ['ここは便利___。',['じゃありません','ではありません','じゃないです','ではないです'],'Здесь неудобно.','Bu yer qulay emas.']
]);
topic(8,'adjective-modifier','な・い・どう・どんな',['Определение и вопросы о свойствах','Aniqlovchi va xususiyat haqida savollar'],
  ['Перед существительным な-прилагательное получает な, а い-прилагательное присоединяется напрямую. どうですか оценивает названный предмет. どんな ставится перед существительным.',
    'Ot oldida な turidagi sifatga な qo‘shiladi, い turidagi sifat esa bevosita ulanadi. どうですか aytilgan narsaning holatini so‘raydi. どんな otdan oldin keladi.'],[
  ['静か___町です。','な','Это тихий город.','Bu tinch shahar.',['の','に']],
  ['___町ですか。','どんな','Что это за город?','Bu qanday shahar?'],
  ['日本の生活は___ですか。','どう','Как вам жизнь в Японии?','Yaponiyadagi hayot qanday?']
]);
topic(8,'degree-contrast','とても・あまり・が・そうですね',['Степень признака и противопоставление','Belgi darajasi va qarama-qarshilik'],
  ['とても усиливает признак. あまり употребляется с отрицанием и значит «не очень». が связывает контрастные части фразы. そうですね может помочь начать ответ после короткой паузы.',
    'とても belgini kuchaytiradi. あまり inkor bilan «unchalik emas» ma’nosini beradi. が qarama-qarshi qismlarni bog‘laydi. そうですね qisqa o‘ylab javob boshlashga yordam beradi.'],[
  ['この本は___おもしろいです。','とても','Эта книга очень интересная.','Bu kitob juda qiziqarli.',['あまり','まだ']],
  ['この靴は___新しくないです。','あまり','Эта обувь не очень новая.','Bu poyabzal unchalik yangi emas.'],
  ['小さいです___、便利です。','が','Маленький, но удобный.','Kichik, lekin qulay.']
]);

topic(9,'preferences','が・どんな',['Нравится, умею, понимаю','Yoqtirish, uddalash va tushunish'],
  ['После названия того, что нравится, имеется, понятно или хорошо получается, употребляют が. どんな перед существительным уточняет вид, например どんな映画.',
    'Yoqadigan, bor, tushunarli yoki yaxshi uddalanadigan narsa が bilan belgilanadi. Ot oldidagi どんな turning qandayligini so‘raydi: どんな映画.'],[
  ['私は映画___好きです。','が','Мне нравится кино.','Men kinoni yoqtiraman.',['を','で']],
  ['日本語___分かります。','が','Я понимаю японский.','Yapon tilini tushunaman.'],
  ['___音楽が好きですか。','どんな','Какая музыка тебе нравится?','Qanday musiqani yoqtirasan?'],
  ['料理___上手です。','が','Хорошо готовит.','Ovqatni yaxshi pishiradi.']
]);
topic(9,'extent','よく・だいたい・たくさん・少し・あまり・全然',['Наречия степени и количества','Daraja va miqdor ravishlari'],
  ['よく — «хорошо» или «часто», だいたい — «в общих чертах», たくさん — «много», 少し — «немного». あまり分かりません и よく分かりません передают «не очень хорошо понимаю». С отрицанием 全然 значит «совсем не».',
    'よく «yaxshi» yoki «tez-tez», だいたい «asosan», たくさん «ko‘p», 少し «biroz» degani. あまり分かりません va よく分かりません «unchalik yaxshi tushunmayman» degan ma’noni bildiradi. 全然 inkor bilan «umuman» degani.'],[
  ['漢字が___分かります。',['少し','すこし'],'Я немного понимаю кандзи.','Kanjini biroz tushunaman.',['全然','たくさん']],
  ['漢字が___分かりません。',['全然','ぜんぜん'],'Совсем не понимаю кандзи.','Kanjini umuman tushunmayman.'],
  ['時間が___あります。','たくさん','У меня много времени.','Vaqtim ko‘p.',['あまり','全然']]
]);
topic(9,'reason','どうして・から',['Причина и следствие','Sabab va natija'],
  ['どうして спрашивает о причине. から после первой части предложения значит «поскольку» и вводит причину.',
    'どうして sababni so‘raydi. Birinchi gapdan keyin から «chunki» ma’nosida sababni ko‘rsatadi.'],[
  ['___映画を見ませんでしたか。','どうして','Почему вы не посмотрели фильм?','Nega filmni ko‘rmadingiz?',['どんな','いつ']],
  ['時間がありません___、行きません。','から','Не пойду, потому что нет времени.','Vaqtim yo‘qligi uchun bormayman.']
]);

topic(10,'existence','あります・います・に・が・は',['Что есть и где находится','Nima bor va qayerda joylashgan'],
  ['あります употребляется для предметов и растений, います — для людей и животных. Место отмечается に. Новое для собеседника существительное отмечается が, а уже названная тема — は.',
    'あります buyumlar va o‘simliklar, います odamlar va hayvonlar bilan keladi. Joy に bilan belgilanadi. Yangi narsa が, gapning mavzusi esa は bilan ko‘rsatiladi.'],[
  ['公園に猫が___。','います','В парке есть кошка.','Parkda mushuk bor.',['あります','いきます']],
  ['机の上に本が___。','あります','На столе есть книга.','Stol ustida kitob bor.'],
  ['その本___机の上にあります。','は','Эта книга лежит на столе.','O‘sha kitob stol ustida.'],
  ['犬は箱の隣___います。','に','Собака находится у коробки.','It qutining yonida.',['で','を']]
]);
topic(10,'position','の・上・下・中・隣・間',['Положение относительно ориентира','Mo‘ljalga nisbatan joylashuv'],
  ['Ориентир соединяется со словом положения через の. Например, 箱の中 — внутри коробки. В сочетании AとBの間 названы оба ориентира.',
    'Mo‘ljal joylashuv so‘zi bilan の orqali birikadi. Masalan, 箱の中 — qutining ichi. AとBの間 birikmasida ikkala mo‘ljal ham aytiladi.'],[
  ['鍵は箱___中にあります。','の','Ключ находится внутри коробки.','Kalit qutining ichida.',['と','や']],
  ['猫は椅子の___にいます。',['下','した'],'Кошка под стулом.','Mushuk stul tagida.'],
  ['銀行と学校の___に公園があります。',['間','あいだ'],'Между банком и школой есть парк.','Bank bilan maktab orasida park bor.']
]);
topic(10,'examples-and-confirmation','や・など・ですか',['Неполный список и уточнение','To‘liq bo‘lmagan ro‘yxat va aniqlashtirish'],
  ['や перечисляет примеры из более длинного списка, など означает «и тому подобное». В ответной реплике существительное с ですか может уточнять предмет разговора.',
    'や uzunroq ro‘yxatdan misollar keltiradi, など «va boshqalar» degani. Javobda otga ですか qo‘shib suhbat mavzusini aniqlashtirish mumkin.'],[
  ['箱に本___雑誌などがあります。','や','В коробке есть книги, журналы и другие вещи. Используй や для перечисления примеров.','Qutida kitob, jurnal va boshqa narsalar bor. Misollarni sanash uchun や yuklamasini ishlat.',['と','に']],
  ['机の上に本や新聞___があります。','など','На столе лежат книги, газеты и тому подобное.','Stol ustida kitob, gazeta va boshqa narsalar bor.'],
  ['郵便局___。','ですか','Переспроси: «Почта?»','Qayta so‘ra: «Pochta bo‘limimi?»']
]);
