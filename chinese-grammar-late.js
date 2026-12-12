const bi = (ru, uz) => [ru, uz];

function choose(scene, options, explanation) {
  return { scene, options, explanation, find: false };
}

function find(scene, options, correction, explanation) {
  return { scene, options, correction, explanation, find: true };
}

function build(scene, meaning, parts, explanation, alternatives) {
  return { scene, meaning, parts: parts.split('|'), explanation, alternatives };
}

function write(scene, meaning, answers, explanation, construction) {
  return { scene, meaning, answers: answers.split('|'), explanation, construction };
}

const either = bi('Вопрос предлагает два варианта. Поставь 还是 между ними и закончи вопрос без 吗.', 'Savolda ikkita variant bor. Ularning o‘rtasiga 还是 qo‘y; savol oxirida 吗 kerak emas.');
const eitherActions = bi('Когда меняется всё действие, поставь 还是 между двумя действиями.', 'Harakatning o‘zi o‘zgarsa, ikki harakat orasiga 还是 qo‘y.');
const eitherPlaces = bi('Сначала назови того, о ком спрашиваешь, затем поставь 还是 между двумя местами.', 'Avval kim haqida so‘rayotganingni ayt, keyin ikki joy orasiga 还是 qo‘y.');

const alternative = {
  pick: [
    choose(bi('Гостю предлагают чай или кофе.', 'Mehmonga choy yoki qahva taklif qilishyapti.'), ['您喝茶还是咖啡？','您喝茶还是吗咖啡？','您喝还是茶咖啡？','您还是喝茶咖啡？'], either),
    find(bi('Друзья решают, что заказать на обед.', 'Do‘stlar tushlikka nima buyurtma berishni hal qilishyapti.'), ['咱们还是吃米饭包子？','咱们吃米饭还是包子？','你吃饺子还是面条儿？','你们吃面包还是包子？'], '咱们吃米饭还是包子？', bi('Вопрос о выборе между рисом и булочками. Связка 还是 должна разделять эти блюда.', 'Savol guruch va bug‘da pishgan bulochka o‘rtasidagi tanlov haqida. 还是 shu ikki taom orasida turadi.')),
    choose(bi('Уточни, в банке сейчас мама или папа.', 'Hozir bankda onangmi yoki otangmi, shuni aniqlashtir.'), ['妈妈还是爸爸在银行？','妈妈爸爸还是在银行？','妈妈还是在爸爸银行？','还是妈妈爸爸在银行？'], bi('Меняется подлежащее: поставь 还是 между 妈妈 и 爸爸. Общее сказуемое 在银行 стоит после вариантов.', 'Ega o‘zgaradi: 还是 ni 妈妈 va 爸爸 orasiga qo‘y. Ikkalasiga tegishli 在银行 kesimi variantlardan keyin keladi.')),
    find(bi('Однокурсники спрашивают о времени занятий.', 'Kursdoshlar dars vaqti haqida so‘rashyapti.'), ['你上午还是下午吗上课？','你上午还是下午上课？','你今天还是明天上课？','你上午八点上课还是九点上课？'], '你上午还是下午上课？', bi('После двух вариантов времени ставится общее действие 上课. В вопросе с 还是 частица 吗 не нужна.', 'Vaqtning ikki variantidan keyin umumiy harakat 上课 keladi. 还是 savolida 吗 kerak emas.')),
    choose(bi('Спроси, учит собеседник китайский или английский.', 'Suhbatdoshing xitoy tilini o‘rganadimi yoki ingliz tilinimi, so‘ra.'), ['你学汉语还是英语？','你还是汉语英语学？','你汉语英语还是学？','你学还是汉语英语？'], bi('Варианты — целые слова 汉语 и 英语. Поставь 还是 между ними после 学.', 'Variantlar — 汉语 va 英语 so‘zlari. 学 dan keyin 还是 ni shu ikki so‘z orasiga qo‘y.')),
    find(bi('Гостю предлагают выбрать напиток.', 'Mehmonga ichimlik tanlashni taklif qilishyapti.'), ['您喝咖啡茶还是？','您喝咖啡还是茶？','你喝茶还是啤酒？','你们喝茶还是喝咖啡？'], '您喝咖啡还是茶？', bi('После 还是 обязательно должен быть второй вариант. Здесь это 茶.', '还是 dan keyin ikkinchi variant kelishi kerak. Bu gapda ikkinchi variant 茶.')),
    choose(bi('Уточни, сейчас он обедает или уже занимается.', 'U hozir ovqatlanyaptimi yoki darsdami, shuni aniqlashtir.'), ['他现在吃米饭还是上课？','他还是现在吃米饭上课？','他现在还是上课吃米饭？','他现在吃还是米饭上课？'], eitherActions),
    find(bi('В общежитии уточняют, где оставили вещи.', 'Yotoqxonada buyumlar qayerda qoldirilganini so‘rashyapti.'), ['词典还是在上桌子在书架上？','词典在桌子上还是在书架上？','地图在房间里还是在房间外边？','书在柜子里还是在桌子上？'], '词典在桌子上还是在书架上？', bi('Варианты места идут после 在. Наречие 上 следует за 桌子, а 还是 разделяет два места.', 'Joy variantlari 在 dan keyin keladi. 上 so‘zi 桌子 dan keyin keladi; 还是 ikki joyni ajratadi.')),
  ],
  build: [
    build(bi('Ты встречаешь подругу за завтраком.', 'Dugonangni nonushtada uchratding.'), bi('Ты ешь хлеб или паровую булочку?', 'Non yeysanmi yoki bug‘da pishgan bulochkami?'), '你|吃|面包|还是|包子', either),
    build(bi('Вы договариваетесь, когда встретиться перед уроком.', 'Darsdan oldin qachon uchrashishni kelishyapsiz.'), bi('У тебя урок сегодня или завтра?', 'Darsing bugunmi yoki ertagami?'), '你|今天|还是|明天|上课', either),
    build(bi('Гостям предлагают напитки.', 'Mehmonlarga ichimlik taklif qilishyapti.'), bi('Вы пьёте чай или пиво?', 'Choy ichasizlarmi yoki pivomi?'), '你们|喝|茶|还是|啤酒', either),
    build(bi('На полке пусто. Коллега мог убрать предмет.', 'Javon bo‘sh. Hamkasbing buyumni olib qo‘ygan bo‘lishi mumkin.'), bi('Ручка в шкафу или на столе?', 'Ruchka shkaf ichidami yoki stol ustidami?'), '笔|在|柜子里|还是|在|桌子上', eitherPlaces, ['笔在柜子里还是桌子上']),
    build(bi('Вы выясняете, где сейчас одногруппница.', 'Guruhdoshingiz hozir qayerdaligini aniqlayapsiz.'), bi('Она в школе или в общежитии?', 'U maktabdami yoki yotoqxonadami?'), '她|在|学校|还是|在|宿舍', eitherPlaces, ['她在学校还是宿舍']),
    build(bi('Друзья обсуждают занятия двух ребят.', 'Do‘stlar ikki bolaning mashg‘uloti haqida gaplashishyapti.'), bi('Китайский учит старший брат или младший брат?', 'Xitoy tilini akasi o‘rganadimi yoki ukasi?'), '哥哥|还是|弟弟|学|汉语', either),
    build(bi('Группа вместе выбирает обед.', 'Guruh tushlikka birga taom tanlayapti.'), bi('Мы едим лапшу или пельмени?', 'Lag‘mon yeymizmi yoki chuchvarami?'), '咱们|吃|面条儿|还是|饺子', either),
    build(bi('Вы договариваетесь, когда начинать занятие.', 'Mashg‘ulot qachon boshlanishini kelishyapsiz.'), bi('Вы начинаете урок в девять или в половине десятого?', 'Darsni soat to‘qqizdami yoki to‘qqiz yarimdami boshlaysiz?'), '你们|九点|还是|九点半|上课', either),
  ],
  write: [
    write(bi('Ты подаёшь напитки пожилому гостю.', 'Yoshi katta mehmonga ichimlik tutyapsan.'), bi('Спроси вежливо: «Вы будете пить кофе или пиво?»', 'Odob bilan so‘ra: «Qahva ichasizmi yoki pivomi?»'), '您喝咖啡还是啤酒|您喝咖啡还是喝啤酒|喝咖啡还是啤酒|喝咖啡还是喝啤酒', either, '还是'),
    write(bi('Друг не знает, где искать словарь.', 'Do‘sting lug‘atni qayerdan qidirishni bilmayapti.'), bi('Словарь на полке или в шкафу?', 'Lug‘at javon ustidami yoki shkaf ichidami?'), '词典在书架上还是柜子里|词典在书架上还是在柜子里|词典在书架上边还是柜子里边|词典在书架上边还是在柜子里边', eitherPlaces, '还是'),
    write(bi('Ты спрашиваешь о расписании знакомого.', 'Tanishingning jadvalini so‘rayapsan.'), bi('Когда ты встаёшь, в шесть или в семь?', 'Soat oltidami yoki yettidami turasan?'), '你六点还是七点起床|你六点起床还是七点起床|六点还是七点起床|六点起床还是七点起床', either, '还是'),
    write(bi('Ты проверяешь дату праздника.', 'Bayram sanasini aniqlashtiryapsan.'), bi('Твой день рождения сегодня или завтра?', 'Tug‘ilgan kuning bugunmi yoki ertagami?'), '你的生日是今天还是明天|你生日是今天还是明天|你的生日今天还是明天|你生日今天还是明天', either, '还是'),
    write(bi('В столовой вместе решаете, что заказать.', 'Oshxonada birga nima buyurtma qilishni hal qilyapsiz.'), bi('Мы едим рис или лапшу?', 'Guruch yeymizmi yoki lag‘monmi?'), '咱们吃米饭还是面条儿|我们吃米饭还是面条儿|咱们吃米饭还是吃面条儿|我们吃米饭还是吃面条儿|吃米饭还是面条儿|吃米饭还是吃面条儿', either, '还是'),
    write(bi('Ты уточняешь, кто из сестёр врач.', 'Opa-singillardan qaysi biri shifokorligini aniqlayapsan.'), bi('Врач — старшая сестра или младшая сестра?', 'Shifokor opasimi yoki singlisi?'), '姐姐还是妹妹是大夫|是姐姐还是妹妹做大夫|是姐姐还是妹妹', either, '还是'),
    write(bi('У тебя два адреса, нужно найти книжный магазин.', 'Ikki manziling bor. Kitob do‘konini topishing kerak.'), bi('Книжный магазин к северу или к югу от банка?', 'Kitob do‘koni bankning shimolidami yoki janubidami?'), '书店在银行北边还是南边|书店在银行北边还是在银行南边|书店在银行的北边还是南边|书店在银行的北边还是在银行的南边', eitherPlaces, '还是'),
    write(bi('Ты предлагаешь друзьям выбрать одно из двух дел.', 'Do‘stlaringga ikki ishdan birini tanlashni taklif qilyapsan.'), bi('Мы учим китайский или пьём чай?', 'Xitoy tilini o‘rganamizmi yoki choy ichamizmi?'), '咱们学汉语还是喝茶|我们学汉语还是喝茶|学汉语还是喝茶', eitherActions, '还是'),
  ],
};

const yesNo = bi('Для вопроса со схемой «да или нет» поставь 不 между двумя вхождениями глагола или прилагательного и не добавляй 吗.', '«Ha yoki yo‘q» savolida 不 ni ikki bir xil fe’l yoki sifat orasiga qo‘y va 吗 ni qo‘shma.');
const have = bi('Для 有 используется отрицательная форма 没有. В вопросе получается 有没有.', '有 ning inkori 没有 bo‘ladi. Savolda 有没有 ishlatiladi.');
const longYesNo = bi('Глагол из двух иероглифов можно повторить целиком или сократить первую часть: 学不学习.', 'Ikki iyeroglifli fe’lni to‘liq takrorlash yoki birinchi qismini qisqartirish mumkin: 学不学习.');

const affirmativeNegative = {
  pick: [
    choose(bi('Гостю предлагают чай. Уточни, будет он пить или нет.', 'Mehmonga choy taklif qilishyapti. Ichadimi, so‘ra.'), ['您喝不喝茶？','您喝喝不茶？','您不喝茶喝？','您不不喝茶？'], yesNo),
    find(bi('В классе выясняют, у кого есть нужные вещи.', 'Sinfda kerakli buyumlar kimda borligini so‘rashyapti.'), ['你有不有词典吗？','你有没有词典？','你们有没有笔？','她有没有地图？'], '你有没有词典？', have),
    choose(bi('В анкете уточняют профессию мамы.', 'Anketada onaning kasbini aniqlashtirishyapti.'), ['你妈妈是不是老师？','你妈妈是是不老师？','你妈妈不老师是是？','你妈妈是不是吗老师？'], bi('Форма 是不是 целиком заменяет 是 перед названием профессии.', 'Kasb nomidan oldin 是 o‘rnida to‘liq 是不是 shakli keladi.')),
    find(bi('Ребята спрашивают друг друга об учёбе.', 'Bolalar o‘qish haqida bir-biridan so‘rashyapti.'), ['你学不学吗英语？','你学不学英语？','你学不学习汉语？','你上不上课？'], '你学不学英语？', yesNo),
    choose(bi('Коллега спрашивает, трудно ли учить китайский.', 'Hamkasbing xitoy tilini o‘rganish qiyinmi, deb so‘rayapti.'), ['学汉语难不难？','学汉语难难不？','学汉语难不难吗？','学汉语不吗难？'], bi('Прилагательное можно использовать по той же схеме: 难不难.', 'Sifat ham shu qolipda ishlatilishi mumkin: 难不难.')),
    find(bi('Знакомые проверяют, кто где находится.', 'Tanishlar kim qayerdaligini aniqlashtiryapti.'), ['她在不学校在？','她在不在学校？','你们在不在宿舍？','老师在不在房间里？'], '她在不在学校？', bi('Форма 在不在 идёт перед названием места.', 'Joy nomidan oldin 在不在 shakli keladi.')),
    choose(bi('Решите, подходит ли предложение.', 'Taklif ma’qulmi, aniqlashtiring.'), ['行不行？','行行不？','不不行？','行不行吗？'], yesNo),
    find(bi('Друзья в столовой уточняют, кто что будет есть.', 'Oshxonada do‘stlar kim nima yeyishini so‘rashyapti.'), ['你吃面包不吃面包吗？','你吃不吃面包？','你吃不吃包子？','你们吃不吃米饭？'], '你吃不吃面包？', yesNo),
  ],
  build: [
    build(bi('Друг хочет одолжить у тебя карту.', 'Do‘sting xaritangdan foydalanmoqchi.'), bi('У тебя есть карта?', 'Xaritang bormi?'), '你|有|没有|地图', have),
    build(bi('Ты предлагаешь коллеге выпить кофе.', 'Hamkasbingga qahva taklif qilyapsan.'), bi('Будешь пить кофе?', 'Qahva ichasanmi?'), '你|喝|不|喝|咖啡', yesNo),
    build(bi('Сегодня особое расписание.', 'Bugun jadval boshqacha.'), bi('У вас сегодня будут занятия?', 'Bugun darsingiz bo‘ladimi?'), '你们|今天|上|不|上课', yesNo),
    build(bi('Спросите, можно ли застать преподавателя.', 'O‘qituvchini topish mumkinmi, so‘rayapsiz.'), bi('Учитель в общежитии?', 'O‘qituvchi yotoqxonadami?'), '老师|在|不|在|宿舍', yesNo),
    build(bi('Ты уточняешь отношение группы к заданию.', 'Guruh bu vazifani qanday baholashini aniqlayapsan.'), bi('Английский трудный?', 'Ingliz tili qiyinmi?'), '英语|难|不|难', yesNo),
    build(bi('Знакомый говорит о своём старшем брате.', 'Tanishing akasi haqida gapiryapti.'), bi('Твой старший брат врач?', 'Akang shifokormi?'), '你|哥哥|是|不|是|大夫', yesNo),
    build(bi('У друзей разные вкусы.', 'Do‘stlarning didi har xil.'), bi('Они пьют пиво?', 'Ular pivo ichishadimi?'), '他们|喝|不|喝|啤酒', yesNo),
    build(bi('На кафедре ищут подмогу. Ты уточняешь, готовы ли помочь.', 'Kafedrada yordam kerak. Ishni qilisharmikan, deb so‘rayapsan.'), bi('Вы делаете эту работу?', 'Bu ishni qilasizlarmi?'), '你们|做|不|做|这|个|工作', yesNo),
  ],
  write: [
    write(bi('У входа в книжный задают короткий вопрос о наличии.', 'Kitob do‘koniga kirishda bor-yo‘qligi haqida qisqa savol berishyapti.'), bi('Спроси, есть ли здесь словарь.', 'Bu yerda lug‘at bormi, so‘ra.'), '这儿有没有词典|有没有词典', have, '有没有'),
    write(bi('Гость пробует обед в столовой.', 'Mehmon oshxonada tushlikni tatib ko‘ryapti.'), bi('Спроси, ест ли он пельмени.', 'Chuchvara yeydimi, so‘ra.'), '你吃不吃饺子|您吃不吃饺子|吃不吃饺子', yesNo, 'A不A'),
    write(bi('Ты знакомишься с соседкой.', 'Qo‘shning bilan tanishyapsan.'), bi('Спроси, учит ли она китайский.', 'Undan xitoy tilini o‘rganadimi, deb so‘ra.'), '你学不学汉语|你学不学习汉语|你学习不学习汉语|学不学汉语|学不学习汉语|学习不学习汉语', longYesNo, 'A不A'),
    write(bi('Нужно решить, искать папу дома или в другом месте.', 'Otani uyda yoki boshqa joyda qidirishni hal qilish kerak.'), bi('Папа дома?', 'Dada uydami?'), '爸爸在不在家', yesNo, 'A不A'),
    write(bi('Ты спрашиваешь хозяина, что можно заказать.', 'Mezbon nima taklif qilishini so‘rayapsan.'), bi('У вас есть кофе?', 'Sizda qahva bormi?'), '您有没有咖啡|你有没有咖啡|你们有没有咖啡|有没有咖啡', have, '有没有'),
    write(bi('Одногруппник предложил время для занятия.', 'Guruhdoshing dars uchun vaqt taklif qildi.'), bi('Подходит или нет?', 'To‘g‘ri keladimi?'), '行不行', yesNo, 'A不A'),
    write(bi('Родители обсуждают, сколько спит школьник.', 'Ota-ona bola qancha uxlashini muhokama qilyapti.'), bi('Он спит в полдень?', 'U tushda uxlaydimi?'), '他中午睡不睡觉|他中午睡不睡|他中午睡觉不睡觉|他中午睡不睡觉', bi('Для 睡觉 можно повторить только глагол 睡 перед 不: 睡不睡觉.', '睡觉 dan savol yasashda 不 dan oldin faqat 睡 ni takrorlash mumkin: 睡不睡觉.'), 'A不A'),
    write(bi('Ты впервые видишь группу на уроке.', 'Bu guruhni darsda birinchi marta ko‘ryapsan.'), bi('Вы студенты?', 'Sizlar talabamisiz?'), '你们是不是学生|你们都是不是学生|你们是不是都是学生', yesNo, 'A不A'),
  ],
};

const moneyOrder = bi('Назови сначала юани с 块, затем десятые доли с 毛 и сотые с 分.', 'Avval 块 bilan yuan, keyin 毛 bilan o‘ndan bir, oxirida 分 bilan yuzdan bir qismni ayt.');
const moneyZero = bi('Если есть юани и фэни, а мао нет, между ними поставь 零.', 'Yuan va fen bor-u, mao bo‘lmasa, yuan bilan fen orasiga 零 qo‘y.');
const moneyShort = bi('Последнюю единицу в разговоре часто опускают, когда её можно понять из предыдущей.', 'Og‘zaki nutqda oldingi birlikdan anglashilsa, oxirgi birlik ko‘pincha tushirib qoldiriladi.');
const moneyWhole = bi('Целые юани можно назвать как с 块, так и с 块钱.', 'Butun yuan miqdorini 块 yoki 块钱 bilan aytish mumkin.');

const money = {
  pick: [
    choose(bi('На ценнике за один цзинь яблок указано 5,30 юаня. Как это сказать?', 'Bir jin olma narxi 5,30 yuan. Buni qanday aytasan?'), ['一斤苹果五块三毛。','一斤苹果三块五毛。','一斤苹果五块三分。','一斤苹果五毛三分。'], bi('На ценнике пять целых юаней и три десятых юаня. Три десятых — 三毛.', 'Narx besh butun yuan va uchdan bir emas, uch o‘ndan bir yuan. Uch o‘ndan bir — 三毛.')),
    find(bi('Продавец и покупатели называют цены. Найди фразу с нарушением порядка единиц.', 'Sotuvchi va xaridorlar narx aytyapti. Birliklari noto‘g‘ri tartibda turgan gapni top.'), ['一斤香蕉五毛三块。','一个苹果两块。','一斤苹果四块八毛。','一斤香蕉三块五毛。'], '一斤香蕉三块五毛。', moneyOrder),
    choose(bi('У покупателя спрашивают, сколько денег ему надо дать в качестве сдачи. Ответ — 0,08 юаня.', 'Xaridorga qancha qaytim berishni so‘rashyapti. Javob — 0,08 yuan.'), ['找您八分。','找您八毛。','找您八块。','找您八分钱毛。'], bi('Восемь сотых юаня — восемь фэней, 八分.', 'Yuzdan sakkiz yuan — sakkiz fen, 八分.')),
    find(bi('Сверяете фразы для покупки. Найди фразу, где 钱 ошибочно вставлено внутрь суммы.', 'Xaridga oid gaplarni tekshiryapsiz. 钱 pul miqdorining ichiga noto‘g‘ri qo‘yilgan gapni top.'), ['这两斤苹果六钱块。','这两斤苹果六块钱。','一斤香蕉三块。','一个苹果两块钱。'], '这两斤苹果六块钱。', bi('В обозначении целой суммы 钱 можно поставить после 块. 六块钱 означает «шесть юаней».', 'Butun narxda 钱 so‘zi 块 dan keyin kelishi mumkin. 六块钱 — «olti yuan».')),
    choose(bi('Сложили две покупки и получили 8,05 юаня. Найди точную разговорную запись суммы.', 'Ikki xarid jami 8,05 yuan bo‘ldi. Shu miqdorning aniq og‘zaki ifodasini top.'), ['一共八块零五分。','一共八块五。','一共八块五毛。','一共八毛五分。'], moneyZero),
    find(bi('Кассир отрабатывает фразы о сдаче. Найди фразу с перепутанным порядком единиц.', 'Kassir qaytimga oid gaplarni mashq qilyapti. Birliklar tartibi almashgan gapni top.'), ['找你两分一毛。','找你一毛两分。','找您两块三毛。','找您五毛。'], '找你一毛两分。', moneyOrder),
    choose(bi('За чай просят 2,60 юаня. Как передать эту цену в разговоре?', 'Choy 2,60 yuan turadi. Bu narxni og‘zaki qanday aytasan?'), ['茶两块六毛。','茶两块六分。','茶六块两毛。','茶两分六毛。'], bi('Два целых юаня — 两块; шесть десятых — 六毛.', 'Ikki butun yuan — 两块; olti o‘ndan bir — 六毛.')),
    find(bi('Сверяете три записи цены и одну ошибку. Везде выдерживайте порядок от большей единицы к меньшей.', 'Narx yozuvlarini tekshiryapsiz. Birliklar tartibi kattasidan kichigiga qarab bo‘lishi kerak.'), ['面包三块五分两毛。','面包三块两毛五分。','咖啡九块。','茶四块五毛。'], '面包三块两毛五分。', moneyOrder),
  ],
  build: [
    build(bi('Продавец взвесил яблоки и называет цену за один цзинь.', 'Sotuvchi olmani tortdi va bir jin narxini aytyapti.'), bi('Один цзинь яблок стоит четыре юаня.', 'Bir jin olma to‘rt yuan turadi.'), '一斤|苹果|四|块|钱', moneyWhole),
    build(bi('Вы смотрите на общую сумму в чеке.', 'Chekdagi jami summaga qarayapsiz.'), bi('Итого шесть юаней и семь фэней.', 'Jami olti yuan-u yetti fen.'), '一共|六块|零|七分', moneyZero),
    build(bi('В лавке спрашивают цену двух цзиней бананов.', 'Do‘konda ikki jin banan narxini so‘rashyapti.'), bi('Два цзиня бананов — семь юаней и пять мао.', 'Ikki jin banan yetti yuan-u besh mao.'), '两斤|香蕉|七|块|五|毛', moneyOrder),
    build(bi('Ты возвращаешь покупателю сдачу.', 'Xaridorga qaytim beryapsan.'), bi('Ваша сдача — два мао и три фэня.', 'Qaytimingiz — ikki mao-yu uch fen.'), '找|您|两毛|三分', moneyOrder),
    build(bi('Возле кассы ты отвечаешь, сколько стоит кофе.', 'Kassa yonida qahva narxini aytyapsan.'), bi('Кофе стоит девять юаней и два мао.', 'Qahva to‘qqiz yuan-u ikki mao turadi.'), '咖啡|九块|两|毛', moneyOrder),
    build(bi('У хлеба на ценнике три значащие цифры.', 'Non narxida uchta noldan farqli raqam bor.'), bi('Хлеб стоит четыре юаня, один мао и пять фэней.', 'Non to‘rt yuan-u bir mao va besh fen turadi.'), '面包|四块|一毛|五分', moneyOrder),
    build(bi('Ты называешь цену одного яблока без юаней.', 'Bitta olma narxini yuan birligisiz aytyapsan.'), bi('Одно яблоко стоит пять мао.', 'Bitta olma besh mao turadi.'), '一个|苹果|五|毛', moneyOrder),
    build(bi('Цена булочки чуть выше двух юаней.', 'Bulochka narxi ikki yuandan sal qimmat.'), bi('Паровая булочка стоит 2,06 юаня.', 'Bug‘da pishgan bulochka 2,06 yuan turadi.'), '包子|两块|零|六分', moneyZero),
  ],
  write: [
    write(bi('Кассир сообщает общую сумму, написанную на чеке.', 'Kassir chekda yozilgan jami narxni aytyapti.'), bi('Всего 12,40 юаня.', 'Jami 12,40 yuan.'), '一共十二块四毛|一共十二块四', moneyShort, '块 / 毛'),
    write(bi('Покупатель спрашивает, сколько стоит одно яблоко. Ответь полной фразой.', 'Xaridor bitta olma narxini so‘rayapti. To‘liq gap bilan javob ber.'), bi('Одно яблоко стоит 0,50 юаня.', 'Bitta olma 0,50 yuan turadi.'), '一个苹果五毛|一个苹果五毛钱', moneyOrder, '毛'),
    write(bi('Ты называешь покупателю сдачу.', 'Xaridorga qaytimni aytyapsan.'), bi('Ваша сдача — 6,02 юаня.', 'Qaytimingiz — 6,02 yuan.'), '找您六块零两分|找您六块零二分|找你六块零两分|找你六块零二分', moneyZero, '块 / 分'),
    write(bi('Продавец указал цену чая только целыми юанями.', 'Sotuvchi choy narxini butun yuanda ko‘rsatgan.'), bi('Чай стоит три юаня.', 'Choy uch yuan turadi.'), '茶三块|茶三块钱', moneyWhole, '块'),
    write(bi('Ты отвечаешь на вопрос о цене лапши.', 'Lag‘mon narxi haqida berilgan savolga javob beryapsan.'), bi('Лапша стоит 7,32 юаня.', 'Lag‘mon 7,32 yuan turadi.'), '面条儿七块三毛两分|面条儿七块三毛二分|面条儿七块三毛二|面条儿七块三毛两', moneyShort, '块 / 毛'),
    write(bi('У тебя на ладони горсть мелких монет. Назови сумму по-разговорному.', 'Kaftingda bir nechta mayda tanga bor. Miqdorini og‘zaki ayt.'), bi('Двадцать три фэня (0,23 юаня).', 'Yigirma uch fen (0,23 yuan).'), '两毛三分|二毛三分|两毛三|二毛三|二十三分', moneyShort),
    write(bi('На прилавке написали цену за один цзинь бананов.', 'Rastada bir jin banan narxi yozilgan.'), bi('Один цзинь бананов стоит 3,80 юаня.', 'Bir jin banan 3,80 yuan turadi.'), '一斤香蕉三块八毛|一斤香蕉三块八|香蕉一斤三块八毛|香蕉一斤三块八', moneyShort, '块 / 毛'),
    write(bi('Ты спрашиваешь цену обеда. В ответ назвали только сумму.', 'Tushlik narxini so‘rading. Javobda faqat summa aytildi.'), bi('Пятнадцать юаней и один фэнь.', 'O‘n besh yuan-u bir fen.'), '十五块零一分', moneyZero, '块 / 分'),
  ],
};

const returnQuestion = bi('Предыдущая реплика задаёт тему. Поставь 呢 после того, о ком или о чём спрашиваешь.', 'Oldingi gap mavzuni belgilaydi. Kim yoki nima haqida so‘rasang, o‘sha so‘zdan keyin 呢 qo‘y.');
const whereQuestion = bi('Короткий вопрос с 呢 о вещи или человеке может значить «Где …?». Здесь контекст указывает на поиск.', 'Buyum yoki odam haqida 呢 bilan qisqa savol «… qayerda?» ma’nosini berishi mumkin. Bu yerda vaziyat qidiruvni anglatadi.');

const ellipsis = {
  pick: [
    choose(bi('После «Я пью чай» коротко спроси собеседника о его выборе.', '«Men choy ichaman» degandan keyin suhbatdoshingdan nima ichishini qisqa so‘ra.'), ['我喝茶，你呢？','我喝茶，呢你？','我喝茶，你吗呢？','我喝茶，呢你吗？'], returnQuestion),
    find(bi('Друзья обсуждают, кто где учится и кто что ест.', 'Do‘stlar kim qayerda o‘qishi va kim nima yeyishini gaplashishyapti.'), ['她学汉语，呢你？','她学汉语，你呢？','我吃饺子，他呢？','我们是学生，你们呢？'], '她学汉语，你呢？', returnQuestion),
    choose(bi('Нашлись почти все вещи. Коротко спроси, где твоя ручка.', 'Deyarli hamma buyum topildi. Ruchkang qayerdaligini qisqa so‘ra.'), ['我的笔呢？','我呢的笔？','我的呢笔？','呢我的笔？'], whereQuestion),
    find(bi('Все пришли на занятие, кроме одного человека. Проверяете короткие вопросы с 呢.', 'Darsga bir kishidan tashqari hamma keldi. 呢 bilan qisqa savollarni tekshiryapsiz.'), ['谁哪儿呢老师？','老师呢？','他呢？','你弟弟呢？'], '老师呢？', whereQuestion),
    choose(bi('Мама в банке. Спроси коротко, где папа.', 'Ona bankda. Ota qayerdaligini qisqa so‘ra.'), ['妈妈在银行，爸爸呢？','妈妈在银行，呢爸爸？','妈妈在银行，爸爸呢呢？','妈妈在银行，爸爸呢吗？'], returnQuestion),
    find(bi('Друзья по очереди говорят, что закажут.', 'Do‘stlar nima buyurtma qilishini navbat bilan aytishyapti.'), ['我喝咖啡，他吗呢？','我喝咖啡，他呢？','我要包子，她呢？','我吃面条儿，你们呢？'], '我喝咖啡，他呢？', returnQuestion),
    choose(bi('Первый товар дорогой. Коротко спроси про тот, на который показываешь.', 'Birinchi mahsulot qimmat. Ko‘rsatib turgan mahsuloting narxini qisqa so‘ra.'), ['这个贵，那个呢？','这个贵，那个吗呢？','这个贵，那呢个？','这个贵，呢那个？'], returnQuestion),
    find(bi('В компании каждый называет время своих занятий.', 'Davradagilar o‘z dars vaqtini aytishyapti.'), ['我下午上课，你们呢吗？','我下午上课，你们呢？','她九点上课，他呢？','我今天上课，你呢？'], '我下午上课，你们呢？', returnQuestion),
  ],
  build: [
    build(bi('Сравниваете любимые напитки.', 'Yoqtirgan ichimliklaringizni solishtiryapsiz.'), bi('Я пью кофе. А ты?', 'Men qahva ichaman, sen-chi?'), '我|喝咖啡，|你|呢', returnQuestion),
    build(bi('Ты уже нашёл карту, но потерял тетрадь.', 'Xaritani topding, lekin daftaringni yo‘qotding.'), bi('А где моя тетрадь?', 'Daftarim-chi?'), '我|的|本子|呢', whereQuestion),
    build(bi('В столовой вы по очереди отвечаете про свой обед.', 'Oshxonada tushlik haqida navbat bilan javob beryapsiz.'), bi('Он ест пельмени, а она?', 'U chuchvara yeydi, u-chi?'), '他|吃饺子，|她|呢', returnQuestion),
    build(bi('Мама знает, где старший брат. Ты ищешь младшего.', 'Ona akang qayerdaligini biladi. Ukangni qidiryapsan.'), bi('А где мой младший брат?', 'Ukam-chi?'), '我|弟弟|呢', whereQuestion),
    build(bi('Друзья сообщают, когда начинают уроки.', 'Do‘stlar darsni qachon boshlashini aytishyapti.'), bi('Мы начинаем урок в восемь. А вы?', 'Biz darsni soat sakkizda boshlaymiz. Sizlar-chi?'), '我们|八点|上课，|你们|呢', returnQuestion),
    build(bi('На день рождения уже принесли подарки, но одного не видно.', 'Tug‘ilgan kunga sovg‘alar keltirildi, lekin bittasi ko‘rinmayapti.'), bi('А где мой подарок?', 'Sovg‘am-chi?'), '我|的|礼物|呢', whereQuestion),
    build(bi('На стол принесли один напиток, хотя просили два.', 'Ikki xil ichimlik so‘ralgan, ammo stolga bittasi keltirildi.'), bi('А чай?', 'Choy-chi?'), '茶|呢', whereQuestion),
    build(bi('Одногруппница рассказала, что читает китайский. Ты говоришь о занятиях и спрашиваешь о другом человеке.', 'Guruhdoshing xitoy tilida o‘qishini aytdi. Sen o‘z tilingni aytib, boshqa kishi haqida so‘raysan.'), bi('Я учу английский, а твоя младшая сестра?', 'Men ingliz tilini o‘rganaman, singling-chi?'), '我|学英语，|你|妹妹|呢', returnQuestion),
  ],
  write: [
    write(bi('Собеседник говорит, что у него есть словарь. Выясни, есть ли он у подруги.', 'Suhbatdoshing lug‘ati borligini aytdi. Dugonangda ham bormi, aniqlashtir.'), bi('Коротко спроси: «А у тебя?»', 'Qisqa so‘ra: «Sen-chi?»'), '你呢', returnQuestion, '呢'),
    write(bi('На столе есть книга, но карты нет. Спроси про карту.', 'Stolda kitob bor, lekin xarita yo‘q. Xarita haqida so‘ra.'), bi('А где карта?', 'Xarita-chi?'), '地图呢|那张地图呢', whereQuestion, '呢'),
    write(bi('Знакомый сказал, когда у него день рождения. Расскажи о своём и спроси о его брате.', 'Tanishing tug‘ilgan kunini aytdi. O‘zingnikini aytib, uning akasi haqida so‘ra.'), bi('Мой день рождения сегодня, а у твоего старшего брата?', 'Mening tug‘ilgan kunim bugun, akangniki-chi?'), '我的生日是今天，你哥哥呢|我生日是今天，你哥哥呢|我的生日今天，你哥哥呢|我生日今天，你哥哥呢|今天是我的生日，你哥哥呢|今天是我生日，你哥哥呢', returnQuestion, '呢'),
    write(bi('На встрече двое друзей. Один назвал свой напиток, ты спрашиваешь второго.', 'Uchrashuvda ikki do‘st bor. Biri ichimlik tanladi, ikkinchisidan so‘raysan.'), bi('Вежливо спроси: «А вы?»', 'Hurmat bilan so‘ra: «Siz-chi?»'), '您呢', returnQuestion, '呢'),
    write(bi('Друзья в разных местах. О тебе уже спросили. Расскажи о себе и спроси о группе.', 'Do‘stlar har xil joyda. Sendan so‘rashdi. Qayerdaligingni aytib, guruhdan so‘ra.'), bi('Я в книжном магазине, а вы?', 'Men kitob do‘konidaman, sizlar-chi?'), '我在书店，你们呢', returnQuestion, '呢'),
    write(bi('Люди подходят к столу за обедом, а заказанных пельменей ещё нет.', 'Odamlar tushlikka stolga yaqinlashdi, buyurtma qilingan chuchvara hali yo‘q.'), bi('Коротко спроси: «А пельмени?»', 'Qisqa so‘ra: «Chuchvara-chi?»'), '饺子呢|我们的饺子呢', whereQuestion, '呢'),
    write(bi('В магазине ты сравниваешь цены двух товаров.', 'Do‘konda ikki mahsulotning narxini solishtiryapsan.'), bi('Это недорого. А то?', 'Bu arzon. U-chi?'), '这个便宜，那个呢|这个很便宜，那个呢|这便宜，那呢', returnQuestion, '呢'),
    write(bi('Проверяете, кто пришёл на урок. О папе уже поговорили, ты спрашиваешь о маме.', 'Darsga kim kelganini tekshiryapsiz. Dada haqida gaplashdingiz, endi ona haqida so‘raysan.'), bi('А мама?', 'Ona-chi?'), '妈妈呢', returnQuestion, '呢'),
  ],
};

const purpose = bi('Сначала назови перемещение и место, затем действие, ради которого туда направляются.', 'Avval harakat va manzilni, keyin u yerga nima qilish uchun borilayotganini ayt.');
const come = bi('来 показывает движение к говорящему или месту встречи. После 来 и места назови цель.', '来 so‘zlovchiga yoki uchrashuv joyiga tomon harakatni bildiradi. 来 va joydan keyin maqsadni ayt.');
const goBack = bi('回 означает возвращение. После 回 и места укажи, что человек там собирается сделать.', '回 qaytishni bildiradi. 回 va joydan keyin odam u yerda nima qilishini ayt.');

const serialPurpose = {
  pick: [
    choose(bi('Тебе нужна местная валюта. Скажи, что идёшь в банк обменять деньги.', 'Mahalliy valyuta kerak. Bankka pul almashtirishga borishingni ayt.'), ['我去银行换钱。','我去换银行钱。','我银行去钱换。','我去钱换银行。'], purpose),
    find(bi('Друзья объясняют, зачем и куда направляются.', 'Do‘stlar qayerga nima uchun borishlarini tushuntirishyapti.'), ['我回家睡觉回。','我回家睡觉。','她去超市买东西。','他来这儿喝茶。'], '我回家睡觉。', goBack),
    choose(bi('Вы приглашаете друга к себе домой отдохнуть. Что прозвучит естественно?', 'Do‘stingni dam olishga uyingga taklif qilyapsan. Qaysi gap tabiiy?'), ['来我家玩儿吧！','来玩儿家我吧！','来我玩儿家吧！','吧来家玩儿我！'], come),
    find(bi('После урока каждый сообщает, куда пойдёт и зачем.', 'Darsdan keyin har kim qayerga va nima uchun borishini aytyapti.'), ['我书店去买书。','我去书店买书。','我回宿舍学习。','我去银行换钱。'], '我去书店买书。', purpose),
    choose(bi('Утром подруга идёт в школу на урок. Скажи это по-китайски.', 'Dugonang ertalab darsga maktabga boradi. Buni xitoy tilida ayt.'), ['她早上去学校上课。','她早上去上学校课。','她早上学校去课上。','她早上课上去学校。'], purpose),
    find(bi('Проверяете приглашения, в которых названы место и занятие.', 'Joy va mashg‘ulot aytilgan taklif gaplarini tekshiryapsiz.'), ['您我家来喝茶吧！','您来我家喝茶吧！','来这儿学习吧！','来我家吃饺子吧！'], '您来我家喝茶吧！', come),
    choose(bi('Люди зовут друг друга обратно в общежитие позаниматься китайским.', 'Ular bir-birini yotoqxonaga qaytib, xitoy tilini o‘rganishga chaqiryapti.'), ['咱们回宿舍学汉语吧！','咱们回学宿舍汉语吧！','咱们学回宿舍汉语吧！','咱们回宿舍学吧汉语！'], goBack),
    find(bi('Ребята описывают планы на завтра.', 'Bolalar ertangi rejalarini aytishyapti.'), ['他明天超市买去苹果。','他明天去超市买苹果。','她明天去书店买词典。','你们明天来我家玩儿吧！'], '他明天去超市买苹果。', purpose),
  ],
  build: [
    build(bi('Ты хочешь купить кофе и объясняешь, куда направляешься.', 'Qahva sotib olmoqchisan va qayerga ketayotganingni aytyapsan.'), bi('Я иду в супермаркет купить кофе.', 'Men supermarketga qahva sotib olishga boraman.'), '我|去|超市|买|咖啡', purpose),
    build(bi('После обеда одногруппники рассказывают о своих планах.', 'Tushlikdan keyin guruhdoshlar rejalarini aytishyapti.'), bi('Днём они идут в школу на занятие.', 'Ular tushdan keyin maktabga darsga borishadi.'), '他们|下午|去|学校|上课', purpose, ['下午他们去学校上课']),
    build(bi('Ты встречаешь гостей у себя.', 'Mehmonlarni uyingda kutib olyapsan.'), bi('Приходите ко мне домой поесть пельменей.', 'Uyimga chuchvara yeyishga kelinglar.'), '来|我家|吃|饺子|吧', come),
    build(bi('Подруга ходила в кафе и собирается обратно в общежитие.', 'Dugonang kafeda edi, endi yotoqxonaga qaytmoqchi.'), bi('Она возвращается в общежитие поспать.', 'U uxlash uchun yotoqxonaga qaytyapti.'), '她|回|宿舍|睡觉', goBack),
    build(bi('У тебя иностранная валюта, и вы с другом планируете завтрашний день.', 'Qo‘lingda chet el valyutasi bor, do‘sting bilan ertangi kunni rejalashtiryapsan.'), bi('Завтра мы идём в банк менять деньги.', 'Ertaga biz bankka pul almashtirishga boramiz.'), '明天|我们|去|银行|换钱', purpose, ['我们明天去银行换钱']),
    build(bi('Ты уточняешь цель посещения книжного магазина.', 'Kitob do‘koniga borish maqsadini aniqlashtiryapsan.'), bi('Ты идёшь в книжный купить словарь?', 'Kitob do‘koniga lug‘at sotib olishga boryapsanmi?'), '你|去|书店|买|词典|吗', purpose),
    build(bi('Друг спрашивает, чем ты будешь заниматься вечером.', 'Do‘sting kechqurun nima qilishingni so‘rayapti.'), bi('Вечером я возвращаюсь домой учить английский.', 'Kechqurun uyga qaytib, ingliz tilini o‘rganaman.'), '我|晚上|回|家|学|英语', goBack, ['晚上我回家学英语']),
    build(bi('В общежитии вас ждёт общий ужин.', 'Yotoqxonada sizlarni birgalikdagi kechki ovqat kutyapti.'), bi('Пойдём обратно в общежитие есть лапшу.', 'Yotoqxonaga qaytib, lag‘mon yeylik.'), '咱们|回|宿舍|吃|面条儿|吧', goBack),
  ],
  write: [
    write(bi('На уроке нужен словарь, которого у тебя пока нет.', 'Darsga lug‘at kerak, senda esa lug‘at yo‘q.'), bi('Я иду в книжный магазин купить словарь.', 'Men kitob do‘koniga lug‘at sotib olishga boraman.'), '我去书店买词典|我去书店买一本词典', purpose, '去 + …'),
    write(bi('Друг пришёл навестить тебя. Уточни, собирается ли он остаться пить чай.', 'Do‘sting seni ko‘rgani keldi. Choy ichishga qolmoqchimi, so‘ra.'), bi('Ты пришёл сюда выпить чаю?', 'Bu yerga choy ichishga keldingmi?'), '你来这儿喝茶吗|你来这儿喝一点儿茶吗|你是来这儿喝茶的吗|你来这儿喝不喝茶', come, '来 + …'),
    write(bi('Твой младший брат закончил уроки и направляется обратно.', 'Ukang darslarini tugatib, orqaga qaytyapti.'), bi('Мой младший брат возвращается домой поспать.', 'Ukam uxlashga uyga qaytyapti.'), '我弟弟回家睡觉|我的弟弟回家睡觉', goBack, '回 + …'),
    write(bi('Ты пишешь друзьям и приглашаешь их на домашний чай завтра.', 'Do‘stlaringga xabar yozib, ertaga uyingga choyga taklif qilyapsan.'), bi('Приходите завтра ко мне домой пить чай.', 'Ertaga uyimga choy ichishga kelinglar.'), '明天来我家喝茶吧|你们明天来我家喝茶吧|请你们明天来我家喝茶|请明天来我家喝茶|明天来我家喝茶|明天你们来我家喝茶吧', come, '来 + …'),
    write(bi('Родители спрашивают, зачем подруга отправилась в супермаркет.', 'Ota-onang dugonang nima uchun supermarketga ketayotganini so‘rayapti.'), bi('Она идёт в супермаркет купить яблок и бананов.', 'U supermarketga olma va banan sotib olishga ketyapti.'), '她去超市买苹果和香蕉|她去超市买苹果、香蕉|她去超市买苹果,香蕉', purpose, '去 + …'),
    write(bi('На встрече вы договариваетесь, кто пойдёт в банк.', 'Uchrashuvda bankka kim borishini kelishyapsiz.'), bi('Кто идёт в банк обменять деньги?', 'Pul almashtirishga bankka kim boradi?'), '谁去银行换钱', purpose, '去 + …'),
    write(bi('После занятий группа возвращается в общежитие, чтобы отдохнуть.', 'Darsdan keyin guruh dam olishga yotoqxonaga qaytadi.'), bi('После урока мы возвращаемся в общежитие поспать.', 'Darsdan keyin uxlashga yotoqxonaga qaytamiz.'), '下课我们回宿舍睡觉|我们下课回宿舍睡觉|下课，我们回宿舍睡觉|下课咱们回宿舍睡觉|咱们下课回宿舍睡觉', goBack, '回 + …'),
    write(bi('Утром студенты собираются учиться в школе.', 'Ertalab talabalar maktabga o‘qishga ketishyapti.'), bi('Студенты утром идут в школу учить китайский.', 'Talabalar ertalab maktabga xitoy tilini o‘rganishga borishadi.'), '学生早上去学校学汉语|学生早上去学校学习汉语|早上学生去学校学汉语|早上学生去学校学习汉语', purpose, '去 + …'),
  ],
};

const hundred = bi('百 обозначает сотни. Сначала укажи число сотен, затем десятки и единицы.', '百 yuzlikni bildiradi. Avval yuzlik, keyin o‘nlik va birlik aytiladi.');
const thousand = bi('千 обозначает тысячи. Разряды перечисляются от большего к меньшему.', '千 minglikni bildiradi. Razryadlar kattasidan kichigiga qarab aytiladi.');
const tenThousand = bi('万 означает десять тысяч. Количество десятков тысяч ставится перед 万.', '万 o‘n ming degani. O‘n mingliklar soni 万 dan oldin keladi.');
const innerZero = bi('Внутренний пропуск одного или нескольких разрядов обозначай одним 零. В конце ноль не читается.', 'O‘rtada bitta yoki bir nechta razryad tushib qolsa, bitta 零 qo‘yiladi. Oxiridagi nol aytilmaydi.');
const twoLarge = bi('Перед 百, 千 и 万 возможны 二 и 两. В конце многозначного числа «два» — 二.', '百, 千 va 万 dan oldin 二 yoki 两 kelishi mumkin. Ko‘p xonali son oxiridagi «ikki» — 二.');
const roundLarge = bi('В полном чтении разряд указывается явно. Когда последний названный разряд — следующий по порядку, в разговоре его название можно опустить.', 'To‘liq shaklda razryad nomi aytiladi. Oxirgi aytiladigan razryad bevosita keyingi razryad bo‘lsa, og‘zaki nutqda uning nomi tushirilishi mumkin.');

const numbersLarge = {
  pick: [
    choose(bi('Посчитай книги: их ровно 108.', 'Kitoblarni hisoblading: roppa-rosa 108 ta.'), ['一共有一百零八本书。','一共有一百八十本书。','一共有八百零一本书。','一共有一百十八本书。'], innerZero),
    find(bi('Проверь отчёт. В одной фразе дважды указаны сотни.', 'Hisobotni tekshir. Bir gapda yuzlik darajasi ikki marta ishlatilgan.'), ['一共有三百五百本词典。','一共有三百五十本词典。','一共有三百本书。','一共有三千五百本书。'], '一共有三百五十本词典。', hundred),
    choose(bi('В ведомости указали 2 560 студентов; нужно прочитать точное число.', 'Ro‘yxatda 2 560 nafar talaba bor. Aniq sonni aytish kerak.'), ['学校有两千五百六十个学生。','学校有两千六百五十个学生。','学校有五千二百六十个学生。','学校有两千零五十六个学生。'], thousand),
    find(bi('Оператор читает числа с пропуском разряда. Найди вариант, где после сотен ошибочно стоит «ноль десятков».', 'Operator razryadi tushib qolgan sonlarni o‘qiyapti. Yuzlikdan keyin «nol o‘nlik» noto‘g‘ri aytilganini top.'), ['我有五百零十七元。','我有五百一十七元。','我有五百零七元。','我有五千零七十元。'], '我有五百一十七元。', bi('В 517 все разряды заполнены: после 五百 идут 一十 и 七.', '517 sonida hamma razryad bor: 五百 dan keyin 一十 va 七 keladi.')),
    choose(bi('На шкале стоимости показано 40 000 японских иен.', 'Narx 40 000 yapon iyenasi.'), ['一共四万日元。','一共四千日元。','一共十四万日元。','一共四十万日元。'], tenThousand),
    find(bi('На карточках суммы записаны иероглифами. Найди повтор 零 там, где нужен один.', 'Kartochkalarda miqdorlar iyeroglifda yozilgan. Bitta 零 yetadigan joyda takrorlanganini top.'), ['一共一千零零二元。','一共一千零二元。','一共一万零二元。','一共一千零二十元。'], '一共一千零二元。', innerZero),
    choose(bi('Для обмена принесли 10 250 долларов. Как кассир назовёт сумму?', 'Almashtirish uchun 10 250 dollar olib kelishdi. Kassir summani qanday aytadi?'), ['一共一万零二百五十美元。','一共一万两千五百美元。','一共一万零五百二十美元。','一共一万两千零五十美元。'], innerZero),
    find(bi('Ученик читает цены от старшего разряда к младшему. Найди нарушение порядка.', 'O‘quvchi narxlarni katta razryaddan kichigiga qarab o‘qiyapti. Tartib buzilgan gapni top.'), ['一共三百四千五十元。','一共四千三百五十元。','一共三千四百元。','一共三万五千元。'], '一共四千三百五十元。', thousand),
  ],
  build: [
    build(bi('По ведомости в школе 415 учеников.', 'Ro‘yxatga ko‘ra, maktabda 415 nafar o‘quvchi bor.'), bi('В школе 415 учеников.', 'Maktabda 415 nafar o‘quvchi bor.'), '学校|有|四百|一十|五|个学生', hundred),
    build(bi('Кассир сообщает сумму после обмена.', 'Kassir almashtirilgan summani aytyapti.'), bi('Итого 3 005 юаней.', 'Jami 3 005 yuan.'), '一共|三千|零|五|元', innerZero),
    build(bi('Ты пересчитываешь деньги на поездку и называешь сумму.', 'Safar uchun pulni sanab, miqdorini aytyapsan.'), bi('У меня 206 евро.', 'Menda 206 yevro bor.'), '我|有|两百|零|六|欧元', twoLarge),
    build(bi('Магазин перечисляет количество ручек на складе.', 'Do‘kon zaxiradagi ruchkalar sonini aytyapti.'), bi('Всего есть 1 230 ручек.', 'Jami 1 230 ta ruchka bor.'), '一共|有|一千|两百|三十|支笔', thousand),
    build(bi('Из школы ответили, что всего 10 024 ученика.', 'Maktabdan jami 10 024 nafar o‘quvchi bor deb javob berishdi.'), bi('В школе 10 024 ученика.', 'Maktabda 10 024 nafar o‘quvchi bor.'), '学校|有|一万|零|二十|四|个学生', innerZero),
    build(bi('Вы обмениваете крупную сумму иен.', 'Katta miqdordagi iyenani almashtiryapsiz.'), bi('Всего 25 000 японских иен.', 'Jami 25 000 yapon iyenasi.'), '一共|两万|五千|日元', tenThousand),
    build(bi('Ты уточняешь сумму, которую дают кассиру.', 'Kassirga beriladigan summani aniqlashtiryapsan.'), bi('Я даю вам 940 юаней.', 'Sizga 940 yuan beraman.'), '我|给|您|九百|四十|元', hundred),
    build(bi('На складе супермаркета пересчитали ящики с фруктами.', 'Supermarket omborida meva sanaldi.'), bi('В супермаркете 6 050 яблок.', 'Supermarketda 6 050 ta olma bor.'), '超市|有|六千|零|五十|个苹果', innerZero),
  ],
  write: [
    write(bi('Ты показываешь, сколько книг насчитали в книжном магазине.', 'Kitob do‘konida nechta kitob sanalganini aytyapsan.'), bi('В книжном магазине 212 книг.', 'Kitob do‘konida 212 ta kitob bor.'), '书店有二百一十二本书|书店有两百一十二本书|书店有二百十二本书|书店有两百十二本书', twoLarge, '百'),
    write(bi('Ты сверяешь сумму после обмена.', 'Valyuta almashtirgandan keyin summani tekshiryapsan.'), bi('Итого 2 300 евро.', 'Jami 2 300 yevro.'), '一共两千三百欧元|一共二千三百欧元|一共两千三欧元|一共二千三欧元|一共是两千三百欧元|一共是二千三百欧元', roundLarge),
    write(bi('На карточке нужно записать 1 019 иероглифами.', 'Kartochkaga 1 019 sonini iyerogliflarda yozish kerak.'), bi('Одна тысяча девятнадцать.', 'Bir ming o‘n to‘qqiz.'), '一千零一十九|一千零十九', innerZero, '千'),
    write(bi('На табличке с коллекцией карт указывают количество.', 'Xaritalar to‘plami yorlig‘ida miqdor ko‘rsatiladi.'), bi('У нас 121 карта.', 'Bizda 121 ta xarita bor.'), '我们有一百二十一张地图|咱们有一百二十一张地图', hundred, '百'),
    write(bi('Сверяете крупную сумму, которую нужно обменять.', 'Almashtirilishi kerak bo‘lgan katta summani tekshiryapsiz.'), bi('Всего 32 700 долларов.', 'Jami 32 700 dollar.'), '一共三万两千七百美元|一共三万二千七百美元|一共三万两千七美元|一共三万二千七美元', tenThousand),
    write(bi('На кассе в книжном магазине нужно произнести сумму.', 'Kitob do‘koni kassasida summani aytish kerak.'), bi('1 408 юаней.', '1 408 yuan.'), '一千四百零八元|一千四百零八块|一千四百零八块钱', innerZero),
    write(bi('Ты отвечаешь на вопрос о размере школы.', 'Maktabda nechta o‘quvchi borligi haqida javob beryapsan.'), bi('В школе 2 018 учеников.', 'Maktabda 2 018 nafar o‘quvchi bor.'), '学校有两千零一十八个学生|学校有二千零一十八个学生|学校有两千零十八个学生|学校有二千零十八个学生|学校有两千零一十八位学生|学校有二千零一十八位学生', thousand, '千'),
    write(bi('На экране число 70 002. Запиши только число иероглифами.', 'Ekranda 70 002 soni bor. Faqat sonni iyerogliflarda yoz.'), bi('Семьдесят тысяч два.', 'Yetmish ming ikki.'), '七万零二', innerZero, '万'),
  ],
};

const transportOrder = bi('Сначала назови способ передвижения, потом глагол направления и место.', 'Avval qanday borishni ayt, keyin yo‘nalish fe’li va manzil keladi.');
const transportVerb = bi('Автобус и такси употребляются с 坐, велосипед — с 骑.', 'Avtobus va taksi bilan 坐, velosiped bilan 骑 ishlatiladi.');
const transportOpen = bi('Оба способа сказать «на такси» допустимы: 坐出租车 и 打的. Перед 去 и местом укажи способ передвижения.', '«Taksida» degan ma’noda 坐出租车 ham, 打的 ham ishlatiladi. Harakat usulini 去 va manzildan oldin ayt.');

const serialTransport = {
  pick: [
    choose(bi('Пожилой сосед говорит, что едет в банк на автобусе.', 'Keksa qo‘shni bankka avtobusda borishini aytyapti.'), ['我坐公共汽车去银行。','我公共汽车坐去银行。','我去坐银行公共汽车。','我坐公共汽车银行去。'], transportOrder),
    find(bi('Ребята рассказывают, как добираются до школы. Найди ошибочный глагол способа передвижения.', 'Bolalar maktabga qanday borishini aytyapti. Noto‘g‘ri harakat fe’lini top.'), ['我骑出租车去学校。','我坐出租车去学校。','我骑自行车去学校。','我走路去学校。'], '我坐出租车去学校。', transportVerb),
    choose(bi('В выходные друг возвращается домой на такси. Как он это скажет?', 'Do‘sting dam olish kuni uyga taksida qaytadi. Buni qanday aytadi?'), ['我周末打的回家。','我打的回周末家。','我周末坐打的回家。','我周末打的去回家。'], bi('打的 обозначает поездку на такси. После него ставят 回家, если речь о возвращении домой.', '打的 taksida borishni anglatadi. Uyga qaytilayotgan bo‘lsa, undan keyin 回家 keladi.')),
    find(bi('Друзья сверяют планы на выходные. Найди неверный порядок слов в названии способа передвижения.', 'Do‘stlar dam olish kunidagi rejalarni tekshiryapti. Harakat usulida so‘zlar tartibi xato gapni top.'), ['我们路走去超市。','我们走路去超市。','我们坐出租车去超市。','我们骑自行车去超市。'], '我们走路去超市。', bi('Ходьба пешком выражается сочетанием 走路. Вначале идёт глагол 走, затем 路.', 'Piyoda yurish 走路 bilan ifodalanadi. Avval 走 fe’li, keyin 路 keladi.')),
    choose(bi('Преподаватель спрашивает, как ученики приехали сюда.', 'O‘qituvchi o‘quvchilardan bu yerga qanday kelganini so‘rayapti.'), ['你们怎么来这儿？','你们来怎么这儿？','你们怎么这儿来？','你们来这儿怎么吗？'], bi('怎么 ставится перед тем действием, о способе которого спрашивают. Здесь это 来.', '怎么 usuli so‘ralayotgan harakatdan oldin keladi. Bu yerda harakat — 来.')),
    find(bi('На схеме маршрутов подписаны поездки. Найди, где перепутано положение 去.', 'Yo‘nalish sxemasida safarlar yozilgan. 去 o‘rni almashib qolgan gapni top.'), ['他坐公共汽车超市去。','他坐公共汽车去超市。','她坐出租车回宿舍。','我们骑自行车去书店。'], '他坐公共汽车去超市。', transportOrder),
    choose(bi('Подруга рассказывает, как каждое утро добирается до школы.', 'Dugonang har kuni ertalab maktabga qanday borishini aytyapti.'), ['她每天早上骑自行车去学校。','她每天早上自行车骑去学校。','她每天早上去骑学校自行车。','她每天早上学校自行车骑去。'], transportOrder),
    find(bi('Все говорят о транспорте. Найди, где перепутали глагол для автобуса.', 'Hamma transport haqida gapiryapti. Avtobus uchun fe’l xato tanlangan gapni top.'), ['他骑公共汽车回家。','他坐公共汽车回家。','他打的回家。','她坐出租车回家。'], '他坐公共汽车回家。', transportVerb),
  ],
  build: [
    build(bi('Друзья хотят взять велосипед, чтобы добраться до книжного магазина.', 'Do‘stlar kitob do‘koniga borish uchun velosipeddan foydalanmoqchi.'), bi('Мы едем в книжный магазин на велосипеде.', 'Biz kitob do‘koniga velosipedda boramiz.'), '我们|骑|自行车|去|书店', transportOrder),
    build(bi('После урока твой друг возвращается домой на автобусе.', 'Darsdan keyin do‘sting uyiga avtobusda qaytadi.'), bi('После урока он едет домой на автобусе.', 'U darsdan keyin avtobusda uyga qaytadi.'), '他|下课|坐|公共汽车|回|家', transportOrder, ['下课他坐公共汽车回家']),
    build(bi('Вы выбираете маршрут до банка.', 'Bankka borish yo‘lini tanlayapsiz.'), bi('Пойдём в банк пешком.', 'Bankka piyoda boraylik.'), '咱们|走路|去|银行|吧', transportOrder),
    build(bi('Хозяин спрашивает, как гости добрались сюда.', 'Mezbon mehmonlardan bu yerga qanday kelganini so‘rayapti.'), bi('Вы приехали сюда на такси?', 'Bu yerga taksida keldingizlarmi?'), '你们|坐|出租车|来|这儿|吗', transportOrder),
    build(bi('Брат ходит в школу из дома каждый день.', 'Akang har kuni uydan maktabga boradi.'), bi('Мой старший брат каждый день ходит в школу пешком.', 'Akam har kuni maktabga piyoda boradi.'), '我哥哥|每天|走路|去|学校', transportOrder, ['每天我哥哥走路去学校']),
    build(bi('В выходные ты едешь в супермаркет на такси.', 'Dam olish kuni supermarketga taksida borasan.'), bi('В выходные я еду в супермаркет на такси.', 'Dam olish kuni men supermarketga taksida boraman.'), '周末|我|打的|去|超市', transportOrder, ['我周末打的去超市']),
    build(bi('Ребята решают вернуться к себе после занятий.', 'Bolalar darsdan keyin yotoqxonaga qaytishga qaror qilishdi.'), bi('Они едут обратно в общежитие на велосипеде.', 'Ular yotoqxonaga velosipedda qaytishyapti.'), '他们|骑|自行车|回|宿舍', transportOrder),
    build(bi('Твоя подруга впервые в районе и не знает маршрута.', 'Dugonang bu hududga birinchi marta kelgan va yo‘lni bilmaydi.'), bi('Как добраться до книжного магазина?', 'Kitob do‘koniga qanday borish mumkin?'), '怎么|去|书店', bi('怎么 ставится перед 去, а после 去 идёт место назначения.', '怎么 so‘zi 去 dan oldin, manzil esa 去 dan keyin keladi.')),
  ],
  write: [
    write(bi('Ты описываешь свой обычный утренний маршрут.', 'Har kungi ertalabki yo‘nalishingni tasvirlayapsan.'), bi('Каждое утро я еду в школу на велосипеде.', 'Har kuni ertalab maktabga velosipedda boraman.'), '我每天早上骑自行车去学校|每天早上我骑自行车去学校', transportOrder),
    write(bi('Мама возвращается домой после покупок.', 'Onang xariddan keyin uyga qaytyapti.'), bi('Мама возвращается домой на такси.', 'Onam uyga taksida qaytyapti.'), '妈妈坐出租车回家|妈妈打的回家|我妈妈坐出租车回家|我妈妈打的回家', transportOpen),
    write(bi('Ты подсказываешь дорогу к супермаркету.', 'Supermarketga borish yo‘lini tushuntiryapsan.'), bi('Иди в супермаркет пешком.', 'Supermarketga piyoda bor.'), '走路去超市吧|你走路去超市吧|请走路去超市|你走路去超市|走路去超市', transportOrder),
    write(bi('Гость приехал на встречу, а ты не знаешь его маршрут.', 'Mehmon uchrashuvga keldi, qanday kelganini bilmaysan.'), bi('Вежливо спроси: «Как вы сюда добираетесь?»', 'Hurmat bilan so‘ra: «Bu yerga qanday kelasiz?»'), '您怎么来这儿|您怎么来的|您是怎么来这儿的|您是怎么来的', bi('Вопросительное 怎么 ставится перед 来.', '怎么 so‘roq so‘zi 来 dan oldin keladi.'), '怎么'),
    write(bi('В автобусе тесно. Предложи другой способ добраться до банка.', 'Avtobusda tiqilinch. Bankka borishning boshqa usulini taklif qil.'), bi('Давай поедем в банк на такси.', 'Bankka taksida boraylik.'), '咱们坐出租车去银行吧|我们坐出租车去银行吧|咱们打的去银行吧|我们打的去银行吧|打的去银行吧|坐出租车去银行吧', transportOpen),
    write(bi('Ты увидел однокурсников, которые направляются к книжному.', 'Kitob do‘koni tomon ketayotgan kursdoshlaringni ko‘rding.'), bi('Они едут в книжный магазин на автобусе.', 'Ular kitob do‘koniga avtobusda borishyapti.'), '他们坐公共汽车去书店|她们坐公共汽车去书店', transportVerb),
    write(bi('Группа собирается обратно в общежитие. Ты решаешь, идти ли пешком.', 'Guruh yotoqxonaga qaytmoqchi. Piyoda qaytishni o‘ylayapsan.'), bi('Мы возвращаемся в общежитие пешком или на автобусе?', 'Yotoqxonaga piyoda qaytamizmi yoki avtobusdami?'), '我们走路回宿舍还是坐公共汽车回宿舍|咱们走路回宿舍还是坐公共汽车回宿舍|咱们走路还是坐公共汽车回宿舍|我们走路还是坐公共汽车回宿舍|走路还是坐公共汽车回宿舍', transportOrder, '还是'),
    write(bi('Друг собирается в банк утром. Спроси, на автобусе ли он поедет.', 'Do‘sting bankka ertalab boradi. Avtobusda boradimi, so‘ra.'), bi('Ты утром поедешь в банк на автобусе?', 'Ertalab bankka avtobusda borasanmi?'), '你早上坐公共汽车去银行吗|早上你坐公共汽车去银行吗|早上坐公共汽车去银行吗|你早上坐不坐公共汽车去银行|早上你坐不坐公共汽车去银行|早上坐不坐公共汽车去银行', transportOrder),
  ],
};

export const late = {
  alternative,
  'affirmative-negative': affirmativeNegative,
  money,
  ellipsis,
  'serial-purpose': serialPurpose,
  'numbers-large': numbersLarge,
  'serial-transport': serialTransport,
};
