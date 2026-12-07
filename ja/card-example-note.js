import { cardExampleTranslations } from './card-example-translations.js?v=1';

const wordNotes = {
  先生: ['Так обращаются к преподавателю или говорят о нём. О своей профессии обычно говорят 教師.', 'O‘qituvchiga murojaat qilganda yoki u haqida gapirganda 先生 deyiladi. O‘z kasbi haqida odatda 教師 ishlatiladi.'],
  教師: ['Так можно назвать свою профессию. Для обращения к преподавателю подходит 先生.', 'Bu so‘z bilan o‘z kasbingizni aytishingiz mumkin. O‘qituvchiga murojaatda 先生 ishlatiladi.'],
  あなた: ['В беседе часто опускают あなた, если понятно, к кому обращаются.', 'Suhbatda kimga murojaat qilinayotgani aniq bo‘lsa, あなた ko‘pincha tushirib qoldiriladi.'],
  どなた: ['Вежливый вариант вопроса 誰 «кто?».', '誰 «kim?» savolining odobli shakli.'],
  あの方: ['方 в этом выражении читается かた. あの方 звучит вежливее, чем あの人.', 'Bu iborada 方 かた deb o‘qiladi. あの方 iborasi あの人 ga qaraganda odobliroq.'],
  さん: ['さん ставят после имени другого человека. К своему имени его обычно не добавляют.', 'さん boshqa kishining ismidan keyin qo‘yiladi. O‘z ismingizga odatda qo‘shilmaydi.'],
  ちゃん: ['Ласковое обращение, часто после имени ребёнка.', 'Erkalash ma’nosidagi murojaat shakli ko‘pincha bolaning ismidan keyin qo‘yiladi.'],
  おいくつ: ['Вежливый способ спросить о возрасте вместо 何歳.', 'Yoshni so‘rashda 何歳 o‘rnida ishlatiladigan odobli shakl.'],
  'どうぞよろしくお願いします': ['Формула знакомства. Её часто произносят после того, как представились.', 'Tanishuv iborasi. Ko‘pincha o‘zingizni tanishtirganingizdan keyin aytiladi.'],
  'こちらは～さんです': ['Подставь имя человека перед さん, когда представляешь его собеседнику.', 'Suhbatdoshingizga kishini tanishtirish uchun uning ismini さん dan oldin ayting.'],
  これ: ['Самостоятельное «это» для предмета рядом с говорящим. Перед названием предмета используй この.', 'So‘zlovchiga yaqin narsa uchun mustaqil «bu». Narsaning nomi oldidan この ishlatiladi.'],
  それ: ['Самостоятельное «это» для предмета рядом с собеседником. Перед названием предмета используй その.', 'Suhbatdoshga yaqin narsa uchun mustaqil «bu». Narsaning nomi oldidan その ishlatiladi.'],
  あれ: ['Самостоятельное «вон то» для предмета вдали от обоих. Перед названием предмета используй あの.', 'Ikkala suhbatdoshdan uzoq narsa uchun mustaqil «ana u». Narsaning nomi oldidan あの ishlatiladi.'],
  この: ['この ставится прямо перед названием предмета: この本 «эта книга».', 'この narsaning nomidan oldin keladi: この本 «bu kitob».'],
  その: ['その ставится перед названием предмета, который находится рядом с собеседником.', 'その suhbatdoshga yaqin narsaning nomidan oldin keladi.'],
  あの: ['あの ставится перед названием предмета или человека вдали от обоих собеседников.', 'あの ikkala suhbatdoshdan uzoq narsa yoki kishi nomidan oldin keladi.'],
  そうですか: ['Здесь это спокойная реакция на новую информацию: «Понятно».', 'Bu yerda yangi ma’lumotga sokin javob: «Tushunarli».'],
  お手洗い: ['Вежливое обозначение туалета, удобно, когда спрашиваешь дорогу.', 'Hojatxonaning odobli nomi. Yo‘l so‘raganda ishlatish qulay.'],
  どちら: ['В примере お国はどちらですか — вежливый вопрос о том, из какой страны собеседник.', 'Misoldagi お国はどちらですか suhbatdosh qaysi mamlakatdan ekanini odob bilan so‘raydi.'],
  'いらっしゃいませ': ['Так сотрудники встречают посетителей магазина или ресторана.', 'Do‘kon yoki restoran xodimlari mijozlarni shu ibora bilan kutib oladi.'],
  '見せてください': ['見せて — форма от 見せる «показывать». ください превращает её в вежливую просьбу.', '見せて — 見せる «ko‘rsatmoq» fe’lining shakli. ください uni odobli iltimosga aylantiradi.'],
  半: ['半 после часов означает ещё 30 минут. 八時半 — 8:30.', 'Soatdan keyingi 半 yana 30 daqiqani bildiradi. 八時半 — 8:30.'],
  分: ['В 五分 читается ふん, а в 一分 — ぷん с удвоением: いっぷん.', '五分 da ふん, 一分 da esa ぷん ishlatiladi: いっぷん.'],
  午前: ['Перед временем 午前 означает «до полудня».', 'Vaqt oldidan 午前 «tushgacha» degani.'],
  午後: ['Перед временем 午後 означает «после полудня». 午後三時 — 15:00.', 'Vaqt oldidan 午後 «tushdan keyin» degani. 午後三時 — 15:00.'],
  一昨日: ['おととい обозначает день за два дня до сегодняшнего.', 'おととい — bugundan ikki kun oldingi kun.'],
  明後日: ['あさって обозначает день через два дня после сегодняшнего.', 'あさって — bugundan ikki kun keyingi kun.'],
  一人で: ['Здесь で входит в выражение «в одиночку». Сравни 友達と «с другом».', 'Bu yerda で «yolg‘iz» ma’nosidagi iboraning tarkibida. 友達と «do‘st bilan» iborasi bilan solishtiring.'],
  二十日: ['Двадцатое число месяца читается はつか.', 'Oyning yigirmanchi kuni はつか deb o‘qiladi.'],
  月: ['После номера месяца в календаре: 五月 читается ごがつ. Для длительности используют か月.', 'Taqvimda oy raqamidan keyin: 五月 ごがつ deb o‘qiladi. Davomiylik uchun か月 ishlatiladi.'],
  'そうですね': ['В этом диалоге выражение подтверждает сказанное собеседником: «Да, верно».', 'Bu suhbatda ibora suhbatdoshning gapiga qo‘shilishni bildiradi: «Ha, shunday».'],
  書きます: ['書きます — «писать», как в примере с письмом. Для «рисовать» с тем же чтением используют 描きます.', '書きます — «yozmoq», xat misolidagidek. «Chizmoq» uchun o‘qilishi bir xil bo‘lgan 描きます ishlatiladi.'],
  牛乳: ['牛乳 — коровье молоко. ミルク в бытовых фразах тоже может означать молоко.', '牛乳 — sigir suti. Kundalik gaplarda ミルク ham sutni anglatishi mumkin.'],
  'じゃ、また明日': ['明日 уточняет «завтра». じゃ、また без него означает «ну, до встречи».', '明日 «ertaga» deb aniqlik kiritadi. じゃ、また iborasi yolg‘iz ishlatilsa «mayli, ko‘rishguncha» degani.'],
  あげます: ['母に — получатель подарка. Вещь или подарок обозначается частицей を.', '母に sovg‘ani kim olishini bildiradi. Narsa yoki sovg‘adan keyin を keladi.'],
  もらいます: ['С もらいます частицы に и から могут обозначать, от кого что-то получили.', 'もらいます bilan に va から biror narsa kimdan olinganini bildirishi mumkin.'],
  貸します: ['貸します — дать на время. 借ります — взять на время.', '貸します — vaqtincha bermoq. 借ります — vaqtincha olmoq.'],
  借ります: ['借ります — взять на время. 貸します — дать на время.', '借ります — vaqtincha olmoq. 貸します — vaqtincha bermoq.'],
  父: ['父 — о своём отце в разговоре с другими. О чужом отце вежливо говорят お父さん.', '父 — boshqalar bilan suhbatda o‘z otangiz haqida. Boshqa kishining otasi haqida odob bilan お父さん deyiladi.'],
  母: ['母 — о своей матери в разговоре с другими. О чужой матери вежливо говорят お母さん.', '母 — boshqalar bilan suhbatda o‘z onangiz haqida. Boshqa kishining onasi haqida odob bilan お母さん deyiladi.'],
  'いただきます': ['Говорит тот, кто приступает к еде. Формула выражает благодарность за еду.', 'Ovqatlanishni boshlayotgan kishi aytadi. Ovqat uchun minnatdorlikni bildiradi.'],
  'ごちそうさまでした': ['Так благодарят за угощение после еды.', 'Ovqatdan keyin taom uchun shunday rahmat aytiladi.'],
  きれい: ['Хотя кандзи 綺麗 читаются きれい, это прилагательное на な: きれいな部屋 «чистая комната».', '綺麗 kanjisi きれい deb o‘qilsa ham, bu な sifatidir: きれいな部屋 «toza xona».'],
  いい: ['いい и よい означают «хороший». При изменении формы используется よ: よくない «нехороший».', 'いい va よい «yaxshi» degani. Shakl o‘zgarganda よ ishlatiladi: よくない «yaxshi emas».'],
  よい: ['よい и いい означают «хороший». よい чаще встречается в письменной речи.', 'よい va いい «yaxshi» degani. よい yozma nutqda ko‘proq uchraydi.'],
  暑い: ['暑い описывает жаркую погоду. Для горячего чая используют 熱い с тем же чтением.', '暑い issiq ob-havoni ifodalaydi. Issiq choy uchun o‘qilishi bir xil bo‘lgan 熱い ishlatiladi.'],
  熱い: ['熱い описывает горячий предмет, еду или напиток. Для погоды используют 暑い.', '熱い issiq buyum, ovqat yoki ichimlikni ifodalaydi. Ob-havo uchun 暑い ishlatiladi.'],
  'けっこうです': ['После предложения напитка это вежливый отказ. Смысл зависит от ситуации.', 'Ichimlik taklifidan keyin bu odobli rad javobi. Ma’nosi vaziyatga bog‘liq.'],
  '残念ですが': ['ですが связывает «жаль» с последующим объяснением. Фраза смягчает отказ.', 'ですが «afsus»ni keyingi izoh bilan bog‘laydi. Ibora rad javobini yumshatadi.'],
  'ちょっと…': ['После приглашения пауза может означать мягкий отказ без прямого «нет».', 'Taklifdan keyingi pauza «yo‘q» demasdan muloyim rad etishni bildirishi mumkin.'],
  早く: ['Здесь 早く — «рано». 速く с тем же чтением означает «быстро», как в 速く歩きます.', 'Bu yerda 早く «erta» degani. O‘qilishi bir xil 速く esa «tez»: 速く歩きます.'],
  速く: ['Здесь 速く описывает скорость. 早く в 早く起きます означает «рано».', 'Bu yerda 速く tezlikni bildiradi. 早く起きます iborasidagi 早く «erta» degani.'],
  '～や～など': ['や перечисляет примеры, а など показывает, что список можно продолжить.', 'や misollarni sanaydi, など esa ro‘yxatni davom ettirish mumkinligini bildiradi.']
};

const exampleNotes = [
  [/から来ました。/u, 'После места частица から обозначает, откуда приехали.', 'Joy nomidan keyingi から qayerdan kelganini bildiradi.'],
  [/誰のですか。/u, '誰の означает «чей?». Название предмета можно не повторять, если оно уже названо.', '誰の «kimniki?» degani. Narsaning nomi aytilgan bo‘lsa, uni takrorlash shart emas.'],
  [/は私のです。/u, '私の заменяет «мой предмет», который уже назван в начале фразы.', '私の gap boshida aytilgan narsaning sizga tegishli ekanini bildiradi.'],
  [/円です。/u, '円 читается えん и ставится после числа. 三百円 читается さんびゃくえん.', '円 えん deb o‘qiladi va sondan keyin keladi. 三百円 さんびゃくえん deb o‘qiladi.'],
  [/時からです。/u, 'Частица から указывает, во сколько что-то начинается или открывается.', 'から biror narsa qachon boshlanishi yoki ochilishini bildiradi.'],
  [/時までです/u, 'Частица まで указывает, до какого часа что-то работает.', 'まで biror joy yoki ish soat nechagacha davom etishini bildiradi.'],
  [/時に(?:起き|寝|終わ|帰り)/u, 'Частица に после часа обозначает точное время действия.', 'Soatdan keyingi に harakatning aniq vaqtini bildiradi.'],
  [/^(?:飛行機|船|電車|地下鉄|バス|自転車|新幹線|タクシー|急行|特急)で/u, 'Частица で после транспорта отвечает на вопрос «на чём едут?».', 'Transport nomidan keyingi で «nimada boradi?» savoliga javob beradi.'],
  [/へ(?:行き|来|帰り)/u, 'После места частица へ обозначает направление и читается え.', 'Joy nomidan keyingi へ yo‘nalishni bildiradi va え deb o‘qiladi.'],
  [/一緒に.+ませんか/u, 'Здесь ませんか — вежливое приглашение, а 一緒に означает «вместе».', 'Bu yerda ませんか odobli taklif, 一緒に esa «birga» degani.'],
  [/(?:手|箸|はさみ|スプーン|ナイフ|フォーク|パソコン|ケータイ)で/u, 'Частица で показывает, каким инструментом или устройством пользуются.', 'で qaysi asbob yoki qurilmadan foydalanilayotganini bildiradi.'],
  [/(?:に|から).+もらい/u, 'С もらいます частицы に и から могут обозначать, от кого что-то получили.', 'もらいます bilan に va から biror narsa kimdan olinganini bildirishi mumkin.'],
  [/もう.+ました/u, 'С прошедшим временем もう означает «уже».', 'O‘tgan zamon bilan もう «allaqachon» degani.'],
  [/(?:静か|便利|有名|にぎやか|すてき)な/u, 'な соединяет такое прилагательное с существительным, например 静かな町 «тихий город».', 'な bunday sifatni ot bilan bog‘laydi, masalan, 静かな町 «tinch shahar».'],
  [/あまり.+ない/u, 'あまり с отрицанием означает «не очень».', 'あまり inkor bilan «unchalik … emas» degani.'],
  [/全然.+ません/u, '全然 с отрицанием усиливает его: «совсем не».', '全然 inkorni kuchaytiradi: «umuman … emas».'],
  [/が(?:好き|嫌い|上手|下手)です/u, 'Здесь が ставится после того, что нравится, не нравится или хорошо получается.', 'Bu yerda が yoqadigan, yoqmaydigan yoki yaxshi bajariladigan narsa nomidan keyin keladi.'],
  [/がいます。/u, 'В конструкции «место + に … がいます» います указывает на человека или животное.', '«Joy + に … がいます» qolipida います odam yoki hayvon borligini bildiradi.'],
  [/が(?:あります。|ありますか。)/u, 'あります обозначает наличие вещи, времени или дела.', 'あります narsa, vaqt yoki ish borligini bildiradi.'],
  [/は.+にいます。/u, 'Начинаем с того, кого ищем. に указывает, где он находится.', 'Gap kim yoki nimani izlayotganimizdan boshlanadi. に uning qayerdaligini bildiradi.'],
  [/は.+にあります。/u, 'Начинаем с предмета, а に указывает, где он находится.', 'Gap buyum nomidan boshlanadi, に esa uning qayerdaligini bildiradi.']
];

const cardNotes = {
  'ja-1-24': ['После названия страны 人 читается じん: 中国人 — человек из Китая.', 'Mamlakat nomidan keyin 人 じん deb o‘qiladi: 中国人 — xitoylik.'],
  'ja-8-54': ['В этом шаблоне между もう и ですね стоит время. もう означает «уже», а ね приглашает собеседника согласиться.', 'Bu qolipda もう va ですね orasiga vaqt qo‘yiladi. もう «allaqachon», ね esa suhbatdoshni fikrga qo‘shilishga undaydi.'],
  'ja-8-56': ['В ответ на благодарность いいえ может значить «не за что», особенно с どういたしまして.', 'Minnatdorchilikka javobda いいえ «arzimaydi» degani bo‘lishi mumkin, ayniqsa どういたしまして bilan.'],
  'ja-9-25': ['何にしますか — вопрос о выборе. Здесь спрашивают, какой напиток вы выберете.', '何にしますか tanlov haqidagi savol. Bu yerda qaysi ichimlikni tanlashingiz so‘raladi.'],
  'ja-10-19': ['AとBの間 — «между A и B». Частица に обозначает место, где находится парк.', 'AとBの間 — «A bilan B orasida». に bog‘ qayerda ekanini bildiradi.']
};

export function cardExampleNote(word) {
  const [ru,uz] = cardExampleTranslations[word.id];
  const exampleNote = exampleNotes.find(([pattern])=>pattern.test(word.example))?.slice(1);
  const note = cardNotes[word.id] ?? wordNotes[word.forms[0]] ?? exampleNote;
  return {ru:note ? `${ru} ${note[0]}` : ru, uz:note ? `${uz} ${note[1]}` : uz};
}
