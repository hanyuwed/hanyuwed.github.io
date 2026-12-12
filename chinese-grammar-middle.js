const bi = (ru, uz) => [ru, uz];
const choice = (rule, options, correction) => ({
  find: Boolean(correction), options: options.split('|'), explanation: rule,
  ...(correction ? {correction} : {}),
});
const build = (rule, ruScene, uzScene, ruMeaning, uzMeaning, parts, alternatives = []) => ({
  scene: bi(ruScene, uzScene), meaning: bi(ruMeaning, uzMeaning), parts: parts.split('/'),
  alternatives, explanation: rule,
});
const write = (rule, ruScene, uzScene, ruMeaning, uzMeaning, answers, construction) => ({
  scene: bi(ruScene, uzScene), meaning: bi(ruMeaning, uzMeaning), answers: answers.split('|'),
  explanation: rule, ...(construction ? {construction} : {}),
});

const dateOrder = bi('Сначала назови месяц с 月, затем число с 号. После даты можно назвать день недели.',
  'Avval 月 bilan oyni, keyin 号 bilan kunni ayt. Sanadan keyin hafta kunini aytish mumkin.');
const dateNo = bi('Чтобы поправить ошибочную дату, поставь 不是 перед датой. 月 ставится после номера месяца, 号 после числа.',
  'Xato sanani tuzatish uchun sana oldidan 不是 qo‘y. 月 oy raqamidan, 号 kun raqamidan keyin keladi.');
const weekday = bi('В названии дня недели сначала идёт 星期, потом номер дня. Воскресенье можно назвать 星期日 или 星期天.',
  'Hafta kunining nomida avval 星期, keyin kun raqami keladi. Yakshanbani 星期日 yoki 星期天 deyish mumkin.');
const birthday = bi('Дата с 月 и 号 может стоять после 是. Сочетание 的生日 называет, чей это день рождения.',
  '月 va 号 bilan tuzilgan sana 是 dan keyin kelishi mumkin. 的生日 bilan tug‘ilgan kun kimniki ekanini aytamiz.');

const dates = {
  pick: [
    choice(dateOrder, '今天是五月十二号。|今天是月五十二号。|今天是五月号十二。|今天是五号十二月。'),
    choice(dateNo, '昨天不是三月七号。|昨天是不三月七号。|昨天不是三号七月。|昨天不是三月号七。'),
    choice(weekday, '明天是星期四吗？|明天是四星期吗？|明天是星期吗四？|明天星期是四吗？'),
    choice(birthday, '她的生日是九月三十号。|她的是生日九月三十号。|她的生日是九月号三十。|她的生日是九号三十月。'),
    choice(dateOrder, '今天是七月号八。|昨天是八月九号。|明天是七月二十号。|今天是十月三号。', '今天是七月八号。'),
    choice(dateNo, '明天是不六号。|昨天不是七月十五号。|今天不是五月三号。|明天不是十三号。', '明天不是六号。'),
    choice(weekday, '昨天是三星期。|今天是星期二。|明天是星期六。|昨天是星期日。', '昨天是星期三。'),
    choice(birthday, '爸爸的生日是号十一。|妈妈的生日是十二月十号。|她的生日是十月八号。|他的生日是三月十五号。', '爸爸的生日是十一号。'),
  ],
  build: [
    build(dateOrder,'Сверяете дату на доске.','Doskadagi sanani tekshiryapsiz.','Сегодня 4 апреля.','Bugun 4-aprel.','今天/是/四月/四号'),
    build(dateOrder,'Друг перепутал месяцы. Уточни дату.','Do‘sting oylarni adashtirdi. Sanani aniqlashtir.','Завтра 1 июня?','Ertaga 1-iyunmi?','明天/是/六月/一号/吗'),
    build(dateNo,'На листке вчерашняя дата указана неверно.','Qog‘ozda kechagi sana xato ko‘rsatilgan.','Вчера было не 16 сентября.','Kecha 16-sentabr emas edi.','昨天/不是/九月/十六号'),
    build(dateOrder,'На планёрке прочитай дату и день недели.','Yig‘ilishda sana va hafta kunini ayt.','Сегодня 22 марта, понедельник.','Bugun 22-mart, dushanba.','今天/是/三月/二十二号/星期一'),
    build(weekday,'Обсуждаете, какой день недели будет завтра.','Ertaga haftaning qaysi kuni bo‘lishini gaplashyapsiz.','Завтра воскресенье.','Ertaga yakshanba.','明天/是/星期日'),
    build(weekday,'В расписании указан четверг, а ты уточняешь про пятницу.','Jadvalda payshanba turibdi, sen juma haqida aniqlik kiritasan.','Завтра не пятница.','Ertaga juma emas.','明天/不是/星期五'),
    build(birthday,'Тебя спрашивают, когда поздравить маму.','Onangni qachon tabriklashni so‘rashdi.','Мамин день рождения 17 октября.','Onamning tug‘ilgan kuni 17-oktabr.','妈妈/的/生日/是/十月/十七号'),
    build(birthday,'Ты уточняешь день рождения собеседника.','Suhbatdoshingning tug‘ilgan kunini aniqlashtir.','Твой день рождения 20 января?','Tug‘ilgan kuning 20-yanvarmi?','你/的/生日/是/一月/二十号/吗'),
  ],
  write: [
    write(dateOrder,'В начале занятия объяви дату.','Dars boshida sanani ayt.','Сегодня 27 февраля.','Bugun 27-fevral.','今天是二月二十七号|今天二月二十七号','月 / 号'),
    write(dateOrder,'В календаре отмечено и число, и день недели.','Taqvimda sana va hafta kuni belgilangan.','Сегодня 11 августа, среда.','Bugun 11-avgust, chorshanba.','今天是八月十一号星期三|今天是八月十一号，星期三|今天八月十一号星期三|今天八月十一号，星期三','月 / 号 / 星期'),
    write(dateNo,'Друг думает, что завтра первый день месяца.','Do‘sting ertaga oyning birinchi kuni deb o‘ylayapti.','Завтра не первое число.','Ertaga oyning birinchi kuni emas.','明天不是一号','不是 / 号'),
    write(dateOrder,'В разговоре ты не расслышал вчерашнее число.','Suhbatda kechagi sanani yaxshi eshitmading.','Какое число было вчера?','Kecha oyning nechanchi kuni edi?','昨天几号|昨天是几号','几号'),
    write(weekday,'Ты уточняешь, когда был свободный день.','Bo‘sh kun qachon bo‘lganini aniqlashtir.','Вчера было воскресенье?','Kecha yakshanba edimi?','昨天是星期日吗|昨天是星期天吗|昨天星期日吗|昨天星期天吗'),
    write(weekday,'Подруга не знает, какой сегодня день недели.','Dugonang bugun haftaning qaysi kuni ekanini bilmaydi.','Сегодня суббота.','Bugun shanba.','今天是星期六|今天星期六'),
    write(birthday,'Планируешь, когда вручить подарок брату.','Akangga sovg‘ani qachon berishni rejalayapsan.','У старшего брата день рождения 10 мая.','Akamning tug‘ilgan kuni 10-may.','哥哥的生日是五月十号|哥哥生日是五月十号|我哥哥的生日是五月十号|我哥哥生日是五月十号|我的哥哥的生日是五月十号','月 / 号'),
    write(birthday,'Хочешь записать дату в календарь и спрашиваешь друга.','Sanani taqvimga yozmoqchisan va do‘stingdan so‘raysan.','В каком месяце и какого числа твой день рождения?','Tug‘ilgan kuning qaysi oy va qaysi kuni?','你的生日是几月几号|你的生日几月几号|你生日是几月几号|你生日几月几号','几月几号'),
  ],
};

const adjectiveYes = bi('Прилагательное здесь само служит сказуемым. В нейтральном утверждении перед ним часто ставят 很, которое в таком контексте может не означать «очень». В простом отрицании или вопросе 很 необязательно.',
  'Bu yerda sifatning o‘zi kesim bo‘lib keladi. Oddiy darak gapda sifat oldidan ko‘pincha 很 qo‘yiladi. Bu o‘rinda u har doim ham «juda» degani emas. Oddiy inkor yoki so‘roqda 很 majburiy emas.');
const adjectiveNo = bi('Для простого отрицания поставь 不 перед прилагательным.',
  'Oddiy inkor uchun 不 ni sifat oldidan qo‘y.');
const adjectiveQuite = bi('Порядок 不很 + прилагательное передаёт «не очень». Порядок 很不 + прилагательное усиливает отрицательную оценку.',
  '不很 + sifat «unchalik emas» ma’nosini beradi. 很不 + sifat salbiy bahoni kuchaytiradi.');
const adjectiveQ = bi('В общем вопросе с прилагательным 吗 стоит в конце, после прилагательного.',
  'Sifatli umumiy savolda 吗 gap oxirida, sifatdan keyin keladi.');
const adjectiveAlso = bi('В значении «тоже» поставь 也 перед 很 или 不, а затем назови прилагательное.',
  '«Ham» ma’nosida 也 ni 很 yoki 不 dan oldin qo‘y, so‘ng sifatni ayt.');
const adjectiveAll = bi('Если речь обо всей группе, 都 ставится после подлежащего, перед 很 или 不.',
  'Gap butun guruh haqida bo‘lsa, 都 egadan keyin, 很 yoki 不 dan oldin keladi.');

const adjective = {
  pick: [
    choice(adjectiveYes, '我很高兴。|我很高兴是。|我高兴很。|很我高兴。'),
    choice(adjectiveNo, '汉语不难。|汉语难不。|不汉语难。|汉语很难不。'),
    choice(adjectiveQ, '你高兴吗？|你吗高兴？|你很吗高兴？|吗你高兴？'),
    choice(adjectiveAlso, '她也很高兴。|也她很高兴。|她很也高兴。|她很高兴也。'),
    choice(adjectiveYes, '今天高兴很。|他很高兴。|我们今天很高兴。|她妈妈很好。', '今天很高兴。'),
    choice(adjectiveNo, '英语难不。|汉语不难。|我今天不高兴。|老师今天不高兴。', '英语不难。'),
    choice(adjectiveAll, '很都高兴他们。|他们都高兴。|你们都不高兴吗？|学生们都很高兴。', '他们都很高兴。'),
    choice(adjectiveQ, '英语吗难？|汉语难吗？|你今天高兴吗？|汉语很难吗？', '英语难吗？'),
  ],
  build: [
    build(adjectiveYes,'Гость принёс тебе подарок. Опиши своё чувство.','Mehmon senga sovg‘a olib keldi. His-tuyg‘ungni ayt.','Я рад.','Men xursandman.','我/很/高兴'),
    build(adjectiveNo,'Товарищ опасается, что китайский трудный. Подбодри его.','Do‘sting xitoy tili qiyin deb xavotirda. Unga dalda ber.','Китайский язык нетрудный.','Xitoy tili qiyin emas.','汉语/不/难'),
    build(adjectiveAlso,'Твоя подруга радуется хорошей новости, и ты тоже.','Dugonang yaxshi xabardan xursand, sen ham.','Я тоже рад.','Men ham xursandman.','我/也/很/高兴'),
    build(adjectiveAll,'Весь класс обрадовался новости.','Butun sinf xabardan xursand bo‘ldi.','Студенты все рады.','Talabalarning hammasi xursand.','学生们/都/很/高兴'),
    build(adjectiveQ,'Ты спрашиваешь однокурсника о новом предмете.','Guruhdoshingdan yangi fan haqida so‘raysan.','Английский трудный?','Ingliz tili qiyinmi?','英语/难/吗'),
    build(adjectiveYes,'Тебя спрашивают, как дела у старшей сестры.','Sendan opangning hol-ahvolini so‘rashdi.','У старшей сестры всё хорошо.','Opamning ahvoli yaxshi.','姐姐/很/好'),
    build(adjectiveNo,'По настроению видно, что брат расстроен.','Akangning kayfiyatidan xafa ekani bilinib turibdi.','Старший брат не рад.','Akam xursand emas.','哥哥/不/高兴'),
    build(adjectiveQuite,'Урок оказался проще, чем ожидали.','Dars kutilganidan osonroq bo‘ldi.','Английский не очень трудный.','Ingliz tili unchalik qiyin emas.','英语/不/很/难'),
  ],
  write: [
    write(adjectiveYes,'Тебя спрашивают, как даётся английский.','Sendan ingliz tili qanday ketayotganini so‘rashdi.','Английский трудный.','Ingliz tili qiyin.','英语很难','很'),
    write(adjectiveNo,'Подруга спрашивает, радуешься ли ты сегодня.','Dugonang bugun xursandmisan deb so‘raydi.','Сегодня я не рад.','Bugun xursand emasman.','我今天不高兴|今天我不高兴','不'),
    write(adjectiveAlso,'Их группа радуется. Ваша тоже.','Ularning guruhi xursand. Sizlarniki ham.','Мы тоже рады.','Biz ham xursandmiz.','我们也很高兴','也 / 很'),
    write(adjectiveAll,'Никого из вашей группы решение не порадовало.','Bu qarordan guruhingizdagi hech kim xursand bo‘lmadi.','Мы все не рады.','Biz hammamiz xursand emasmiz.','我们都不高兴','都'),
    write(adjectiveQ,'Ты хочешь узнать о настроении собеседника.','Suhbatdoshingning kayfiyatini bilmoqchisan.','Ты сегодня рад?','Bugun xursandmisan?','你今天高兴吗|今天你高兴吗','吗'),
    write(adjectiveYes,'На празднике расскажи, какое настроение у младшей сестры.','Bayramda singlingning kayfiyatini ayt.','Младшая сестра очень рада.','Singlim juda xursand.','妹妹很高兴|我妹妹很高兴|我的妹妹很高兴','很'),
    write(adjectiveQuite,'Собеседник переживает из-за нового курса.','Suhbatdoshing yangi kursdan xavotirda.','Китайский не очень трудный.','Xitoy tili unchalik qiyin emas.','汉语不很难','不很'),
    write(adjectiveQ,'Учитель спрашивает, довольны ли все в группе.','O‘qituvchi guruhdagilarning hammasi xursandmi deb so‘raydi.','Вы все рады?','Hammangiz xursandmisiz?','你们都高兴吗|你们都很高兴吗','都 / 吗'),
  ],
};

const hourRule = bi('После числа часов ставится 点. Минуты называют после часов.',
  'Soat sonidan keyin 点 keladi. Daqiqa soatdan keyin aytiladi.');
const quarterRule = bi('Одна четверть часа — 一刻, три четверти — 三刻. Назови их после часов с 点.',
  'Chorak soat — 一刻, uch chorak — 三刻. Ularni 点 bilan aytilgan soatdan keyin qo‘y.');
const halfRule = bi('К полному часу добавь 半 после 点. Например, русское «полвосьмого» соответствует 七点半: это 7:30.',
  'To‘liq soatga 点 dan keyin 半 qo‘sh. Masalan, 七点半 — soat yetti yarim, ya’ni 7:30.');
const remaining = bi('Поставь 差 перед числом оставшихся минут, затем назови следующий полный час.',
  '差 ni qolgan daqiqa sonidan oldin qo‘y, so‘ng keyingi to‘liq soatni ayt.');
const fiveMinutes = bi('Для минут от 1 до 9 допустимо добавить 零. Порядок такой: часы, затем минуты.',
  '1 dan 9 gacha daqiqada 零 qo‘shish mumkin. Avval soat, keyin daqiqa aytiladi.');
const twoHours = bi('Два часа называют 两点. Время суток ставится перед числом часов.',
  'Soat ikki — 两点. Kun qismi soat sonidan oldin keladi.');

const clock = {
  pick: [
    choice(hourRule, '现在是八点十分。|现在是点八十分。|现在是八十分点。|现在是八点分十。'),
    choice(quarterRule, '现在是七点一刻。|现在是一七点刻。|现在是七点刻一。|现在是刻七点一。'),
    choice(halfRule, '现在是三点半。|现在是三半点。|现在是三点分半。|现在是点三半。'),
    choice(remaining, '现在是差五分九点。|现在是差分五九点。|现在是五差分九点。|现在是差五分点九。'),
    choice(fiveMinutes, '现在是十点五零分。|现在是八点零三分。|现在是九点五分。|现在是七点二十五分。', '现在是十点零五分。'),
    choice(twoHours, '他点两下课。|他两点下课。|我下午两点上课。|她十点睡觉。', '他两点下课。'),
    choice(quarterRule, '我们七点刻三上课。|我们八点一刻上课。|他们晚上十点三刻睡觉。|我五点半起床。', '我们七点三刻上课。'),
    choice(halfRule, '我早上七半点起床。|他九点半睡觉。|我六点半起床。|她五点一刻起床。', '我早上七点半起床。'),
  ],
  build: [
    build(hourRule,'Звонок прозвенел ровно в 11:00. Ответь, который час.','Qo‘ng‘iroq roppa-rosa 11:00 da chalindi. Soat necha ekanini ayt.','Сейчас ровно одиннадцать.','Hozir roppa-rosa soat o‘n bir.','现在/是/十一点'),
    build(quarterRule,'Сверяешь часы перед занятием.','Dars oldidan soatni tekshiryapsan.','Сейчас 8:15. Скажи «четверть».','Hozir soat 8:15. «Chorak» bilan ayt.','现在/是/八点/一刻'),
    build(halfRule,'Друг говорит, что уже 9:00. Поправь его.','Do‘sting soat to‘qqiz bo‘ldi deydi. Uni tuzat.','Сейчас 8:30. Скажи «половина».','Hozir soat 8:30. «Yarim» bilan ayt.','现在/是/八点/半'),
    build(remaining,'Часы показывают 6:55. Назови, сколько минут осталось до семи.','Soat 6:55 ni ko‘rsatyapti. Yettigacha necha daqiqa qolganini ayt.','Сейчас без пяти семь.','Hozir besh daqiqa kam yetti.','现在/是/差/五分/七点'),
    build(fiveMinutes,'На электронных часах 10:04. Произнеси ноль перед минутами.','Elektron soat 10:04 ni ko‘rsatyapti. Daqiqa oldidan nolni ayt.','Сейчас 10:04.','Hozir soat 10:04.','现在/是/十点/零/四分'),
    build(twoHours,'В расписании дневных занятий отметили время окончания.','Kunduzgi dars jadvalida tugash vaqti belgilangan.','Занятия у нас заканчиваются в два часа дня.','Darsimiz kunduzi soat ikkida tugaydi.','我们/下午/两点/下课',['下午我们两点下课','下午两点我们下课']),
    build(quarterRule,'В сообщении укажи время подъёма, используй четверти часа.','Xabarda turish vaqtini choraklar bilan ayt.','Я встаю в 6:45 утра.','Men ertalab soat 6:45 da turaman.','我/早上/六点/三刻/起床',['早上我六点三刻起床','早上六点三刻我起床']),
    build(hourRule,'Расскажи, во сколько брат ложится спать.','Akang nechada uxlashini ayt.','Старший брат ложится спать в 22:20.','Akam kechqurun soat 10:20 da uxlaydi.','哥哥/晚上/十点/二十分/睡觉',['晚上哥哥十点二十分睡觉','晚上十点二十分哥哥睡觉']),
  ],
  write: [
    write(hourRule,'Кто-то на занятии спрашивает время. Сейчас 3:25.','Darsda kimdir soatni so‘radi. Hozir 3:25.','Сейчас 3:25.','Hozir soat 3:25.','现在是三点二十五分|现在三点二十五分|现在是三点二十五|现在三点二十五'),
    write(quarterRule,'На табло 4:45. Назови время с помощью 刻.','Tabloda 4:45. Vaqtni 刻 bilan ayt.','Сейчас 4:45.','Hozir soat 4:45.','现在是四点三刻|现在四点三刻','刻'),
    write(halfRule,'Объяви время, до начала урока осталось полчаса.','Dars boshlanishiga yarim soat qoldi. Hozirgi vaqtni ayt.','Сейчас 9:30.','Hozir soat 9:30.','现在是九点半|现在九点半','半'),
    write(remaining,'На табло 11:50. Скажи, сколько минут осталось до полудня.','Tabloda 11:50. Soat o‘n ikkigacha necha daqiqa qolganini ayt.','Сейчас без десяти двенадцать.','Hozir o‘n daqiqa kam o‘n ikki.','现在是差十分十二点|现在差十分十二点','差'),
    write(fiveMinutes,'На цифровых часах 7:03. Прочитай показание.','Raqamli soatdagi 7:03 ni o‘qi.','Сейчас 7:03.','Hozir soat 7:03.','现在是七点零三分|现在七点零三分|现在是七点三分|现在七点三分'),
    write(twoHours,'Уточни время для записи в календаре.','Taqvimga yozish uchun vaqtni aniqlashtir.','Сейчас два часа дня?','Hozir kunduzi soat ikkimi?','现在是下午两点吗|现在下午两点吗','下午 / 两点'),
    write(quarterRule,'Помоги сверить часы.','Soatni tekshirishga yordam ber.','Сейчас не четверть шестого.','Hozir soat beshdan chorak o‘tmagan.','现在不是五点一刻','不是 / 一刻'),
    write(hourRule,'Ты хочешь узнать время у прохожего.','O‘tkinchidan vaqtni so‘ramoqchisan.','Который сейчас час?','Hozir soat necha?','现在几点|现在是几点','几点'),
  ],
};

const beforeVerb = bi('Обстоятельство времени ставится до глагола. Оно может идти после подлежащего или перед ним.',
  'Vaqt holi fe’ldan oldin keladi. U egadan oldin yoki keyin kelishi mumkin.');
const beforeNegative = bi('Время ставится перед отрицанием 不 и глаголом.',
  'Vaqt 不 inkor yuklamasi va fe’ldan oldin keladi.');
const broadThenSpecific = bi('Назови более общий период первым, затем точное время. Оба указания стоят перед глаголом.',
  'Avval umumiyroq davrni, keyin aniq vaqtni ayt. Ikkalasi ham fe’ldan oldin keladi.');
const askWhen = bi('Когда спрашиваешь о времени действия, 什么时候 ставится на место обстоятельства времени, перед глаголом.',
  'Harakat vaqtini so‘raganda 什么时候 vaqt holi o‘rnida, fe’ldan oldin keladi.');

const timeOrder = {
  pick: [
    choice(beforeVerb, '她下午上课。|她上下午课。|她课下午上。|她下午课上。'),
    choice(beforeNegative, '我们明天不上课。|我们不明天课上。|我们课明天不上。|我们上明天不课。'),
    choice(broadThenSpecific, '他上午九点起床。|他九点上午起床。|他上午九床点起床。|他上午点九起床。'),
    choice(askWhen, '你什么时候睡觉？|你什么睡觉时候？|你什么时候时候睡觉？|你时候什么睡觉？'),
    choice(beforeVerb, '她课上午上。|早上老师上课。|我晚上睡觉。|他们下午下课。', '她上午上课。'),
    choice(beforeNegative, '老师不上明天不课。|今天我不上课。|她晚上不睡觉。|他们下午不上课。', '老师明天不上课。'),
    choice(broadThenSpecific, '老师点十上午上课。|她下午三点下课。|我晚上九点睡觉。|他早上六点起床。', '老师上午十点上课。'),
    choice(askWhen, '她什么时候课下？|他们什么时候上课？|你什么时候起床？|我们什么时候下课？', '她什么时候下课？'),
  ],
  build: [
    build(beforeVerb,'Ты рассказываешь, когда обычно встаёшь.','Odatda qachon turishingni ayt.','Я встаю утром.','Men ertalab turaman.','我/早上/起床',['早上我起床']),
    build(beforeNegative,'Завтра урок отменили. Передай это от лица группы.','Ertangi dars bekor qilindi. Buni guruh nomidan ayt.','Завтра у нас нет занятий.','Ertaga bizda dars bo‘lmaydi.','我们/明天/不/上课',['明天我们不上课']),
    build(broadThenSpecific,'В расписании на завтра время начала.','Ertangi jadvalda boshlanish vaqti yozilgan.','Завтра у нас занятия в 8 утра.','Ertaga darsimiz ertalab soat sakkizda.','我们/明天/上午/八点/上课',['明天我们上午八点上课','明天上午我们八点上课','明天上午八点我们上课']),
    build(beforeVerb,'Тебе нужно узнать, занят ли человек вечером.','Odam kechqurun band yoki yo‘qligini bilishing kerak.','У тебя вечером занятия?','Kechqurun darsing bormi?','你/晚上/上课/吗',['晚上你上课吗']),
    build(askWhen,'Нужно согласовать общие планы после урока.','Darsdan keyingi rejalarni kelishib olish kerak.','Когда у вас заканчиваются занятия?','Darsingiz qachon tugaydi?','你们/什么时候/下课'),
    build(beforeVerb,'Сегодня сестра учила китайский во второй половине дня.','Bugun opang tushdan keyin xitoy tilini o‘rgandi.','Днём старшая сестра учит китайский.','Opam tushdan keyin xitoy tilini o‘rganadi.','姐姐/下午/学/汉语',['下午姐姐学汉语']),
    build(beforeVerb,'Один класс занимается вечером, второй тоже.','Bir sinf kechqurun dars qiladi, ikkinchisi ham.','У них тоже занятия вечером.','Ular ham kechqurun dars qilishadi.','他们/也/晚上/上课',['他们晚上也上课','晚上他们也上课']),
    build(broadThenSpecific,'Вы уточняете, во сколько закончится урок.','Dars nechada tugashini aniqlashtiryapsiz.','Учитель заканчивает занятие в 4 часа дня?','O‘qituvchi darsni tushdan keyin soat to‘rtda tugatadimi?','老师/下午/四点/下课/吗',['下午老师四点下课吗','下午四点老师下课吗']),
  ],
  write: [
    write(beforeVerb,'Сравниваешь свой распорядок дня с распорядком друга.','O‘z kun tartibingni do‘stingniki bilan solishtiryapsan.','Я сплю ночью.','Men kechasi uxlayman.','我晚上睡觉|晚上我睡觉|晚上我睡|我晚上睡'),
    write(beforeNegative,'Сообщи одногруппнику об отмене утреннего урока.','Ertalabgi dars bekor qilinganini guruhdoshingga ayt.','Сегодня утром у нас нет занятия.','Bugun ertalab darsimiz yo‘q.','我们今天早上不上课|今天早上我们不上课|今天我们早上不上课|我们今天上午不上课|今天上午我们不上课|今天我们上午不上课','不 / 上课'),
    write(broadThenSpecific,'Друг спрашивает, когда тебя можно разбудить.','Do‘sting seni qachon uyg‘otish mumkinligini so‘raydi.','Завтра в 6 утра я встаю.','Ertaga ertalab soat oltida turaman.','明天早上六点我起床|我明天早上六点起床|明天我早上六点起床|明天早上我六点起床'),
    write(askWhen,'Тебя интересует распорядок собеседника.','Suhbatdoshingning kun tartibi seni qiziqtiradi.','Во сколько ты встаёшь?','Soat nechada turasan?','你几点起床','几点'),
    write(askWhen,'Уточни у знакомого, когда он спит.','Tanishingdan qachon uxlashini so‘ra.','Когда ты спишь?','Qachon uxlaysan?','你什么时候睡觉|你什么时候睡','什么时候'),
    write(beforeVerb,'Ты разговариваешь с группой и проверяешь её расписание.','Guruh bilan gaplashib, dars jadvalini tekshiryapsan.','У вас в полдень заканчиваются занятия?','Darsingiz tush payti tugaydimi?','你们中午下课吗|中午你们下课吗'),
    write(beforeVerb,'Друг занимается английским после обеда, и ты тоже.','Do‘sting tushdan keyin ingliz tilini o‘rganadi, sen ham.','Я тоже учу английский после обеда.','Men ham tushdan keyin ingliz tilini o‘rganaman.','我下午也学英语|下午我也学英语|我也下午学英语|我下午也学习英语|下午我也学习英语|我也下午学习英语','也'),
    write(broadThenSpecific,'В расписании у младшей сестры указан час начала.','Singlingning jadvalida dars qachon boshlanishi yozilgan.','Сегодня у младшей сестры занятия в два часа дня.','Bugun singlimning darsi kunduzi soat ikkida.','妹妹今天下午两点上课|今天我妹妹下午两点上课|今天下午两点妹妹上课|今天下午两点我妹妹上课|今天妹妹下午两点上课|今天下午妹妹两点上课|我妹妹今天下午两点上课|今天下午我妹妹两点上课'),
  ],
};

const compass = bi('Направление с 边 ставится после ориентира. В словах вроде 东边 сторона света идёт перед 边.',
  '边 bilan yo‘nalish mo‘ljaldan keyin keladi. 东边 kabi so‘zlarda tomon 边 dan oldin aytiladi.');
const relativeFront = bi('Чтобы назвать сторону относительно здания, сначала назови здание, затем 前边 или 后边.',
  'Binoga nisbatan tomonni aytish uchun avval binoni, keyin 前边 yoki 后边 ni ayt.');
const positionYes = bi('Сначала назови, кто или что находится в указанном месте. Затем поставь 在 перед местом.',
  'Avval shu joyda kim yoki nima borligini ayt. Keyin joy nomidan oldin 在 ni qo‘y.');
const positionNo = bi('Отрицание местоположения — 不在. Поставь 不 перед 在, затем назови место.',
  'Joylashuv inkori 不在 bilan ifodalanadi. 不 ni 在 dan oldin qo‘y, so‘ng joyni ayt.');
const positionAsk = bi('Чтобы спросить «где?», поставь 哪儿 после 在. Частица 吗 для такого вопроса не нужна.',
  '«Qayerda?» deb so‘rash uchun 哪儿 ni 在 dan keyin qo‘y. Bunday savolda 吗 kerak emas.');
const placeQuestion = bi('Если хочешь подтвердить уже названное место, поставь 吗 в конце предложения с 在.',
  'Aytilgan joyni tasdiqlatmoqchi bo‘lsang, 在 qatnashgan gap oxiriga 吗 ni qo‘y.');

const direction = {
  pick: [
    choice(compass, '银行在学校东边。|银行在学校边东。|银行学校东在边。|银行在东学校边。'),
    choice(relativeFront, '书店在宿舍前边吗？|书店在宿舍边前吗？|书店前在宿舍边吗？|书店前边在吗宿舍？'),
    choice(compass, '学校不在银行西边。|学校不在银行边西。|学校不在银行西在边。|学校不银行在西边。'),
    choice(relativeFront, '宿舍在书店后边。|宿舍在书店边后。|宿舍在书后边店。|宿舍后在书店边。'),
    choice(compass, '学校在书店边南。|银行在书店南边。|宿舍在银行北边。|书店在学校西边。', '学校在书店南边。'),
    choice(compass, '宿舍在银行边北。|银行在学校北边吗？|宿舍不在学校东边。|书店在银行南边。', '宿舍在银行北边。'),
    choice(relativeFront, '银行在学校边后。|书店在银行前边。|学校在宿舍后边。|银行在书店前边。', '银行在学校后边。'),
    choice(relativeFront, '书店在学校前在边吗？|宿舍在银行后边吗？|你在书店前边吗？|学校在银行前边吗？', '书店在学校前边吗？'),
  ],
  build: [
    build(compass,'На схеме север наверху. Банк расположен выше школы.','Chizmada shimol yuqorida. Bank maktabdan yuqorida joylashgan.','Банк к северу от школы.','Bank maktabning shimolida.','银行/在/学校/北边'),
    build(compass,'Собеседник стоит у общежития и сверяется с картой.','Suhbatdoshing yotoqxona oldida xaritani tekshiryapti.','Книжный магазин к востоку от общежития?','Kitob do‘koni yotoqxonaning sharqidami?','书店/在/宿舍/东边/吗'),
    build(compass,'Первоначальная подсказка про западную сторону оказалась неверной.','G‘arb tomon haqidagi dastlabki ko‘rsatma xato ekan.','Школа не к западу от книжного магазина.','Maktab kitob do‘konining g‘arbida emas.','学校/不/在/书店/西边'),
    build(relativeFront,'Ты даёшь другу ориентир, где ждать тебя.','Do‘stingga seni qayerda kutishini aytyapsan.','Я перед банком.','Men bank oldidaman.','我/在/银行/前边'),
    build(relativeFront,'Тебе звонят и спрашивают, с какой стороны общежития вы стоите.','Qo‘ng‘iroq qilib, yotoqxonaning qaysi tomonida ekaningizni so‘rashdi.','Мы за общежитием.','Biz yotoqxona orqasidamiz.','我们/在/宿舍/后边'),
    build(compass,'Поправь обозначение общежития на карте.','Xaritadagi yotoqxona joyini tuzat.','Общежитие к югу от школы.','Yotoqxona maktabning janubida.','宿舍/在/学校/南边'),
    build(relativeFront,'На схеме два ориентира, но важно назвать, какой первым.','Chizmada ikkita mo‘ljal bor. Qaysi biri oldinda ekanini ayt.','Школа перед книжным магазином.','Maktab kitob do‘konining oldida.','学校/在/书店/前边'),
    build(compass,'По телефону уточни, о правильной ли стороне говорит знакомый.','Telefonda tanishing to‘g‘ri tomonni aytyaptimi, aniqlashtir.','Общежитие к западу от банка?','Yotoqxona bankning g‘arbidami?','宿舍/在/银行/西边/吗'),
  ],
  write: [
    write(compass,'Объясняешь однокурснику, куда идти от школы.','Guruhdoshingga maktabdan qaysi tomonga yurishni tushuntiryapsan.','Книжный магазин к западу от школы.','Kitob do‘koni maktabning g‘arbida.','书店在学校西边','西边'),
    write(compass,'Знакомый назвал северную сторону. Ты проверяешь.','Tanishing shimol tomonni aytdi. Sen aniqlik kiritasan.','Банк к северу от общежития?','Bank yotoqxonaning shimolidami?','银行在宿舍北边吗','北边 / 吗'),
    write(compass,'Кто-то неверно отметил банк на схеме.','Kimdir bankni chizmada xato belgilagan.','Банк не к югу от школы.','Bank maktabning janubida emas.','银行不在学校南边','不在 / 南边'),
    write(compass,'Скажи, где на карте находится школа.','Xaritada maktab qayerda joylashganini ayt.','Школа к востоку от книжного магазина.','Maktab kitob do‘konining sharqida.','学校在书店东边','东边'),
    write(relativeFront,'Назначаешь место встречи у банка, лицом к входу.','Bankning kirish tomonida uchrashuv joyini belgilayapsan.','Мы перед банком.','Biz bank oldidamiz.','我们在银行前边','前边'),
    write(relativeFront,'Ты у школы и уточняешь, где находится друг.','Sen maktab yonidasan va do‘sting qayerda ekanini aniqlashtiryapsan.','Ты за школой?','Maktabning orqasidamisan?','你在学校后边吗','后边'),
    write(relativeFront,'При поиске здания вам дали неверный ориентир.','Binoni izlayotganingizda sizga xato mo‘ljal berishdi.','Общежитие не перед банком.','Yotoqxona bank oldida emas.','宿舍不在银行前边','不在 / 前边'),
    write(compass,'Сверяешь схему квартала с другом.','Do‘sting bilan mahalla chizmasini tekshiryapsan.','Банк к востоку от школы, а книжный магазин к западу.','Bank maktabning sharqida, kitob do‘koni esa g‘arbida.','银行在学校东边，书店在学校西边|银行在学校东边。书店在学校西边|银行在学校东边,书店在学校西边','东边 / 西边'),
  ],
};

const position = {
  pick: [
    choice(positionYes, '老师在学校。|老师是学校在。|老师学校在。|在老师学校。'),
    choice(positionNo, '她不在银行。|她在不银行。|她银行不在。|她不银行在。'),
    choice(positionAsk, '书店在哪儿？|书店哪儿在？|在哪儿书店？|书店是在哪儿在？'),
    choice(placeQuestion, '你在宿舍吗？|你吗在宿舍？|你在吗宿舍？|你在宿舍在吗？'),
    choice(positionYes, '我银行在。|我在书店。|她在宿舍。|他们在学校。', '我在银行。'),
    choice(positionNo, '学生在不学校。|我不在银行。|我们不在书店。|她不在银行。', '学生不在学校。'),
    choice(positionAsk, '你的地图哪儿在？|她的地图在哪儿？|爸爸在哪儿？|学校在哪儿？', '你的地图在哪儿？'),
    choice(placeQuestion, '你在吗银行？|妈妈在学校吗？|你们在宿舍吗？|老师在书店吗？', '你在银行吗？'),
  ],
  build: [
    build(positionYes,'Отвечаешь на звонок и сообщаешь своё местоположение.','Qo‘ng‘iroqqa javob berib, qayerda ekaningni aytyapsan.','Я в банке.','Men bankdaman.','我/在/银行'),
    build(positionYes,'Вам звонят из школы и ищут группу.','Maktabdan qo‘ng‘iroq qilib guruhni so‘rashdi.','Мы сейчас в общежитии.','Hozir biz yotoqxonadamiz.','我们/现在/在/宿舍',['现在我们在宿舍']),
    build(positionNo,'Одногруппники ищут преподавателя в здании школы. Уточни, что его там нет.','Guruhdoshlar o‘qituvchini maktabda izlashyapti. U u yerda emasligini ayt.','Учитель не в школе.','O‘qituvchi maktabda emas.','老师/不/在/学校'),
    build(positionAsk,'Зашли в незнакомый район и ищете банк.','Begona hududga kirdingiz va bank izlayapsiz.','Где банк?','Bank qayerda?','银行/在/哪儿'),
    build(placeQuestion,'Друг мог уйти в книжный магазин. Проверь, здесь ли он.','Do‘sting kitob do‘koniga ketgan bo‘lishi mumkin. Aniqlashtir.','Ты в книжном магазине?','Kitob do‘konidamisan?','你/在/书店/吗'),
    build(positionAsk,'Тебе нужно свериться с картой, но ты не можешь её найти.','Xaritani ko‘rishing kerak, lekin uni topa olmayapsan.','Где моя карта?','Xaritam qayerda?','我/的/地图/在/哪儿'),
    build(positionYes,'Ты тоже оказался в книжном магазине. Скажи об этом.','Sen ham kitob do‘konida ekansan. Shuni ayt.','Я тоже в книжном магазине.','Men ham kitob do‘konidaman.','我/也/在/书店'),
    build(positionNo,'Сегодня вас ищут в банке. Сообщи, что вы не там.','Bugun sizni bankdan izlashyapti. U yerda emasligingizni ayt.','Сегодня мы не в банке.','Bugun biz bankda emasmiz.','我们/今天/不/在/银行',['今天我们不在银行']),
  ],
  write: [
    write(positionYes,'Преподаватель ищет тетрадь.','O‘qituvchi daftarini izlayapti.','Тетрадь в школе.','Daftar maktabda.','本子在学校','在'),
    write(positionNo,'Тебя спрашивают, можно ли найти его в общежитии.','Uni yotoqxonada topish mumkinmi, deb so‘rashdi.','Сейчас он не в общежитии.','Hozir u yotoqxonada emas.','他现在不在宿舍|现在他不在宿舍','不在'),
    write(positionAsk,'Вместе ищете школу на карте.','Maktabni xaritadan birga izlayapsiz.','Где школа?','Maktab qayerda?','学校在哪儿','在 / 哪儿'),
    write(placeQuestion,'Тебе нужно передать книгу преподавателю.','Kitobni o‘qituvchiga topshirishing kerak.','Учитель в школе?','O‘qituvchi maktabdami?','老师在学校吗','在 / 吗'),
    write(positionYes,'Ты нашёл ручку, которую искал, пока был в школе.','Izlagan ruchkang maktabda ekanini bilding.','Моя ручка в школе.','Ruchkam maktabda.','我的笔在学校','在'),
    write(positionYes,'Один человек уже сообщил, что он в общежитии. Ты там же.','Bir kishi yotoqxonada ekanini aytdi. Sen ham o‘sha yerdasan.','Я тоже в общежитии.','Men ham yotoqxonadaman.','我也在宿舍','也 / 在'),
    write(positionAsk,'Хочешь выяснить, где сейчас отец друга.','Do‘stingning otasi hozir qayerdaligini bilmoqchisan.','Где сейчас твой папа?','Otang hozir qayerda?','你的爸爸现在在哪儿|你爸爸现在在哪儿|现在你爸爸在哪儿|现在你的爸爸在哪儿','在 / 哪儿'),
    write(placeQuestion,'Коллега думает, что карта осталась в общежитии. Проверь догадку.','Hamrohing xarita yotoqxonada qolgan deb o‘ylayapti. Aniqlashtir.','Карта в общежитии?','Xarita yotoqxonadami?','地图在宿舍吗','在 / 吗'),
  ],
};

const existsYes = bi('Начни с места, где находится предмет. Поставь 有 перед названием предмета.',
  'Avval narsa joylashgan joyni ayt. Narsa nomidan oldin 有 ni qo‘y.');
const existsNo = bi('Чтобы сказать, что чего-то нет в указанном месте, поставь 没有 после места и перед предметом.',
  'Biror joyda narsa yo‘qligini aytish uchun joydan keyin, narsa nomidan oldin 没有 ni qo‘y.');
const existsAsk = bi('Чтобы узнать, что есть в указанном месте, поставь 什么 после 有. Такому вопросу не нужно 吗.',
  'Biror joyda nima borligini so‘rash uchun 有 dan keyin 什么 ni qo‘y. Bunday savolda 吗 kerak emas.');
const existsClosed = bi('В общем вопросе о наличии назови место, затем 有 и предмет, а в конце поставь 吗.',
  'Mavjudlik haqidagi umumiy savolda avval joy, keyin 有 va narsa aytiladi. Oxiriga 吗 qo‘yiladi.');
const existsCount = bi('В вопросе о количестве после 有 идёт 几, затем подходящее счётное слово и существительное.',
  'Miqdor so‘ralganda 有 dan keyin 几, so‘ng mos hisob so‘zi va ot keladi.');
const relativeInside = bi('Укажи ориентир, затем поставь 里 или 里边 для значения «внутри».',
  'Avval mo‘ljalni ayt, keyin «ichida» ma’nosi uchun 里 yoki 里边 ni qo‘y.');
const relativeSurface = bi('Чтобы назвать верхнюю поверхность или стену, поставь 上 сразу после ориентира.',
  'Ustki sirt yoki devordagi joyni aytishda 上 ni mo‘ljaldan keyin qo‘y.');
const relativeBelow = bi('Для значения «под» сначала назови предмет-ориентир, затем поставь 下 или 下边.',
  '«Ostida» ma’nosida avval mo‘ljal bo‘lgan narsani ayt, so‘ng 下 yoki 下边 ni qo‘y.');
const relativeSides = bi('Сначала назови ориентир, затем сторону с 边: 左边, 右边 или 旁边.',
  'Avval mo‘ljalni, keyin 边 bilan tomonni ayt: 左边, 右边 yoki 旁边.');
const relativeOutside = bi('Для значения «снаружи» поставь 外 или 外边 после ориентира.',
  '«Tashqarisida» ma’nosini bildirish uchun mo‘ljaldan keyin 外 yoki 外边 ni qo‘y.');
const relativeMiddle = bi('Чтобы сказать «между», сначала соедини оба ориентира с 和 и поставь 中间 после них.',
  '«Orasida» deyish uchun ikki mo‘ljalni 和 bilan bog‘la, keyin 中间 ni qo‘y.');

const exists = {
  pick: [
    choice(existsYes, '桌子上有一本词典。|桌子上在一本词典。|桌子上有本一词典。|桌子有上一本词典。'),
    choice(existsNo, '柜子里没有笔。|柜子里笔没有有。|柜子里不有笔。|柜子没有里笔。'),
    choice(existsAsk, '房间里有什么？|房间里什么有？|房间有什么里？|房间里有是什么？'),
    choice(existsCount, '书架上有几本书？|书架上有本几书？|书架上有书本几？|书架上几有本书？'),
    choice(existsYes, '墙有上一张照片。|桌子上有两支笔。|椅子下有一本书。|房间里有一把椅子。', '墙上有一张照片。'),
    choice(existsNo, '椅子下边不有书。|房间里没有书架。|桌子上没有笔。|柜子里没有照片。', '椅子下边没有书。'),
    choice(existsClosed, '桌子上有吗一本书？|书架上有词典吗？|房间里有椅子吗？|墙上有地图吗？', '桌子上有一本书吗？'),
    choice(existsAsk, '柜子有里什么？|桌子上有什么？|椅子下边有什么？|墙上有什么？', '柜子里有什么？'),
  ],
  build: [
    build(existsYes,'Ты описываешь комнату тому, кто её ещё не видел.','Xonani hali ko‘rmagan odamga tasvirla.','В комнате есть стул.','Xonada bitta stul bor.','房间里/有/一把/椅子'),
    build(existsNo,'Сверяете, что осталось на столе после урока.','Darsdan keyin stol ustida nimalar qolganini tekshiryapsiz.','На столе нет тетрадей.','Stol ustida daftar yo‘q.','桌子上/没有/本子'),
    build(existsAsk,'Ты видишь закрытый шкаф и хочешь узнать, что в нём.','Yopiq javonni ko‘rib, ichida nima borligini bilmoqchisan.','Что есть в шкафу?','Javon ichida nima bor?','柜子里/有/什么'),
    build(existsCount,'Вам нужно посчитать ручки на столе.','Stol ustidagi ruchkalarni sanashingiz kerak.','Сколько ручек на столе?','Stol ustida nechta ruchka bor?','桌子上/有/几/支/笔'),
    build(existsClosed,'Перед уроком нужно узнать, висит ли на стене карта.','Darsdan oldin devorda xarita bor-yo‘qligini bilish kerak.','На стене есть карта?','Devorda xarita bormi?','墙上/有/地图/吗'),
    build(existsYes,'На полках стоят книги, а рядом со шкафом лежат тетради. Укажи наличие тетрадей.','Tokchalarda kitoblar, javon yonida daftarlar turibdi. Daftarlar borligini ayt.','Рядом со шкафом есть две тетради.','Javon yonida ikkita daftar bor.','柜子旁边/有/两本/本子'),
    build(existsYes,'Опиши, что ещё есть на полке, помимо книг.','Tokchada kitoblardan tashqari yana nima borligini ayt.','На полке тоже есть словарь.','Kitob javonida ham lug‘at bor.','书架上/也/有/词典'),
    build(existsNo,'Вы дали неверную подсказку о том, где искать словарь.','Lug‘atni qayerdan izlash haqida xato maslahat berdingiz.','Под стулом словаря нет.','Stul tagida lug‘at yo‘q.','椅子下边/没有/词典'),
  ],
  write: [
    write(existsYes,'Ты рассказываешь, какой предмет лежит на столе.','Stol ustida qanday narsa borligini aytyapsan.','На столе есть карта.','Stol ustida xarita bor.','桌子上有一张地图|桌子上有张地图|桌子上有地图|桌子上边有一张地图|桌子上边有地图','桌子上 / 有'),
    write(existsNo,'Проверили шкаф: там нет книг.','Javonni tekshirdingiz: ichida kitob yo‘q.','В шкафу нет книг.','Javonda kitob yo‘q.','柜子里没有书|柜子里边没有书','没有'),
    write(existsAsk,'У двери тебя просят узнать, что стоит в комнате.','Eshik oldida xonada nima borligini bilishingni so‘rashdi.','Что есть в комнате?','Xonada nima bor?','房间里有什么|房间里边有什么','有 / 什么'),
    write(existsCount,'Тебе поручили пересчитать фотографии на стене.','Devordagi suratlarni sanashni topshirishdi.','Сколько фотографий на стене?','Devorda nechta surat bor?','墙上有几张照片','几 / 张'),
    write(existsClosed,'Друг собирается сесть за стол и спрашивает о стуле.','Do‘sting stol yonida o‘tirmoqchi va stul haqida so‘raydi.','Возле стола есть стул?','Stol yonida stul bormi?','桌子旁边有椅子吗|桌子旁边有一把椅子吗|桌子旁有椅子吗|桌子旁有一把椅子吗','有 / 吗'),
    write(existsYes,'Пересказываешь, что обнаружили на полке.','Tokchadan nima topilganini aytyapsan.','На книжной полке есть три словаря.','Kitob javonida uchta lug‘at bor.','书架上有三本词典|书架上边有三本词典','有'),
    write(existsYes,'Ты описываешь фотографию стены, на ней отмечены два предмета.','Devordagi ikkita narsa aks etgan suratni tasvirlayapsan.','На стене есть фотография и карта.','Devorda surat va xarita bor.','墙上有照片和地图|墙上有一张照片和一张地图|墙上有一张照片和地图|墙上有照片和一张地图','有 / 和'),
    write(existsNo,'Тебя спрашивают, есть ли рядом со шкафом что-нибудь для записей.','Javon yonida yozuv uchun biror narsa bormi, deb so‘rashdi.','Рядом со шкафом нет тетради.','Javon yonida daftar yo‘q.','柜子旁边没有本子|柜子旁没有本子','没有'),
  ],
};

const locality = {
  pick: [
    choice(relativeInside, '词典在柜子里。|词典柜子里在。|词典在里在柜子。|词典柜子在里。'),
    choice(relativeSurface, '地图在墙上。|地图在上在墙。|地图在墙在上。|地图墙在上。'),
    choice(relativeBelow, '笔在椅子下边吗？|笔在椅子边下吗？|笔椅子下边在吗？|笔在边椅子下吗？'),
    choice(relativeSides, '书架在桌子右边。|书架在桌子边右。|书架桌子在右边。|书架右在桌子边。'),
    choice(relativeOutside, '老师房间在外边在。|学生在房间外边。|我在房间里。|他不在房间里边。', '老师在房间外边。'),
    choice(relativeMiddle, '桌子在椅子中间和书架。|椅子在桌子和书架中间。|柜子在书架旁边。|书架在桌子左边。', '桌子在椅子和书架中间。'),
    choice(relativeSurface, '本子桌子上在。|词典在桌子上。|照片在墙上。|书在书架上。', '本子在桌子上。'),
    choice(relativeSides, '椅子在柜子边左吗？|书架在柜子左边吗？|桌子在椅子旁边吗？|书架在柜子右边吗？', '椅子在柜子左边吗？'),
  ],
  build: [
    build(relativeInside,'Ты объясняешь, где искать тетрадь.','Daftarni qayerdan izlash kerakligini tushuntiryapsan.','Тетрадь в шкафу.','Daftar javon ichida.','本子/在/柜子/里'),
    build(relativeSurface,'Знакомый ищет карту, а ты заметил её на стене.','Tanishing xaritani izlayapti, sen esa uni devorda ko‘rding.','Карта на стене.','Xarita devorda.','地图/在/墙/上'),
    build(relativeBelow,'Спроси, не закатилась ли ручка под стол.','Ruchka stol tagiga tushib ketganmi, so‘ra.','Ручка под столом?','Ruchka stol tagidami?','笔/在/桌子/下边/吗'),
    build(relativeSides,'Мебель двигают. Укажи место для стула на схеме.','Mebellarni surishyapti. Chizmada stul joyini ko‘rsat.','Стул слева от стола.','Stul stolning chap tomonida.','椅子/在/桌子/左边'),
    build(relativeOutside,'Кто-то ищет учителя внутри комнаты. Поправь его.','Kimdir o‘qituvchini xona ichida qidiryapti. Uni tuzat.','Учитель снаружи, за дверью комнаты.','O‘qituvchi xonaning tashqarisida.','老师/在/房间/外边'),
    build(relativeMiddle,'Опиши, где стоит стул по отношению к двум предметам мебели.','Stul ikki mebel orasida qayerda turganini tasvirla.','Стул между столом и шкафом.','Stul stol bilan javon o‘rtasida.','椅子/在/桌子/和/柜子/中间',['椅子在柜子和桌子中间']),
    build(relativeSides,'Вам сказали искать полку рядом со столом. Уточни, что это неверно.','Tokchani stol yonidan izlashni aytishdi. Bu xato ekanini ayt.','Книжная полка не рядом со столом.','Kitob javoni stol yonida emas.','书架/不/在/桌子/旁边'),
    build(relativeSurface,'Тебя просят подсказать, где можно увидеть фотографии.','Suratlarni qayerda ko‘rish mumkinligini aytishingni so‘rashdi.','На стене есть фотографии.','Devorda suratlar bor.','墙/上/有/照片'),
  ],
  write: [
    write(relativeInside,'По ошибке книгу ищут на столе. Подскажи, что она внутри шкафа.','Kitobni adashib stol ustidan izlashyapti. U javon ichida ekanini ayt.','Книга внутри шкафа.','Kitob javon ichida.','书在柜子里|书在柜子里边','在 / 里'),
    write(relativeSurface,'Ты видишь книгу на верхней поверхности стола.','Kitob stol ustida turganini ko‘rding.','Книга на столе.','Kitob stol ustida.','书在桌子上|书在桌子上边','在 / 上'),
    write(relativeBelow,'Ручка упала около стула. Уточни место.','Ruchka stul yaqinida tushib ketdi. Joyini aniqlashtir.','Ручка под стулом?','Ruchka stul tagidami?','笔在椅子下边吗|笔在椅子下吗','在 / 下'),
    write(relativeSides,'Ты сверяешь расположение мебели по рисунку.','Rasmga qarab mebellar joyini tekshiryapsan.','Шкаф справа от книжной полки.','Javon kitob javonining o‘ng tomonida.','柜子在书架右边','右边'),
    write(relativeOutside,'По телефону сообщи, что ты не в комнате.','Telefonda xonada emasligingni ayt.','Я снаружи комнаты.','Men xonaning tashqarisidaman.','我在房间外边|我在房间外','外'),
    write(relativeMiddle,'Разъясни, какой предмет стоит между двумя другими.','Qaysi narsa boshqa ikki buyum orasida ekanini tushuntir.','Стол между стулом и книжной полкой.','Stol stul bilan kitob javoni o‘rtasida.','桌子在椅子和书架中间|桌子在书架和椅子中间','中间'),
    write(relativeSides,'Собеседник ищет стул рядом со шкафом. Поправь его.','Suhbatdoshing stulni javon yonidan izlayapti. Uni tuzat.','Стул не рядом со шкафом.','Stul javon yonida emas.','椅子不在柜子旁边|椅子不在柜子旁','不在 / 旁边'),
    write(relativeSurface,'Ты показываешь гостю, где лежат книги.','Mehmonga kitoblar qayerda turganini ko‘rsatyapsan.','Книги на полке.','Kitoblar kitob javonida.','书在书架上|书在书架上边','在 / 上'),
  ],
};

export const middle = {dates, adjective, clock, 'time-order': timeOrder, direction, position, exists, locality};
