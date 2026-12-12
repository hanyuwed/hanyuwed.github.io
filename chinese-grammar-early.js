// A slash separates answer variants, movable pieces, or the four choices.
const split = text => text.split('/');
const pick = (options, explanation, optionExplanations) => ({find:false, options:split(options), explanation, optionExplanations});
const odd = (options, correction, explanation) => ({find:true, options:split(options), correction, explanation});
const build = (parts, ru, uz, targetRu, targetUz, explanation, alternatives = []) =>
  ({parts:split(parts), scene:[ru,uz], meaning:[targetRu,targetUz], explanation, alternatives});
const write = (answers, ru, uz, targetRu, targetUz, explanation, construction) =>
  ({answers:split(answers), scene:[ru,uz], meaning:[targetRu,targetUz], explanation, construction});

const identity = ['是 связывает подлежащее с профессией, ролью или национальностью.', '是 egani kasb, rol yoki millat bilan bog‘laydi.'];
const notIdentity = ['Для отрицания ставим 不 прямо перед 是. О ком идёт речь, указываем в начале.', 'Inkor uchun 不 bevosita 是 dan oldin keladi. Gap kim haqida ekanini boshida aytamiz.'];
const yesNo = ['Вопрос о правильности утверждения сохраняет его порядок слов. Частица 吗 стоит в самом конце.', 'Tasdiqning to‘g‘riligini so‘raganda so‘z tartibi saqlanadi. 吗 yuklamasi gapning eng oxirida turadi.'];
const greeting = ['你好 — приветствие. Чтобы спросить «У тебя всё хорошо?», ставим 吗 в конце.', '你好 — salomlashish. «Yaxshimisan?» deb so‘rash uchun oxiriga 吗 qo‘shamiz.'];
const also = ['也 добавляет ещё одного человека или группу с тем же признаком. Здесь порядок такой: подлежащее → 也 → 是 → профессия или национальность.', '也 shu belgiga ega yana bir kishi yoki guruhni qo‘shadi. Bu yerda tartib shunday: ega → 也 → 是 → kasb yoki millat.'];
const alsoNot = ['Если у двух людей или групп одинаковое отрицание, ставь 也 перед всем отрицательным сказуемым 不是. Порядок 也 → 不 → 是 передаёт «тоже не является».', 'Ikki kishi yoki guruh uchun bir xil inkor aytilsa, 也 butun inkor kesim 不是 dan oldin keladi. 也 → 不 → 是 tartibi «ham emas» degani.'];
const alsoWell = ['В вопросе о самочувствии 也 относится к 好. 好 само служит сказуемым, поэтому 是 здесь не ставим. 吗 остаётся в конце.', 'Ahvolni so‘raganda 也 好 ga tegishli. 好 ning o‘zi kesim bo‘ladi, shu sababli bu yerda 是 qo‘yilmaydi. 吗 oxirida qoladi.'];
const alsoQuestion = ['В общем вопросе сохраняется порядок утвердительной фразы: подлежащее → 也是 → профессия или национальность. 吗 добавляется один раз, после всей фразы.', 'Umumiy savolda darak gapning tartibi saqlanadi: ega → 也是 → kasb yoki millat. 吗 butun gapdan keyin bir marta qo‘shiladi.'];
const alsoRepeated = ['Для значения «тоже» достаточно одного 也. Оно ставится перед 是, поэтому сочетание 也也是 лишний раз повторяет наречие.', '«Ham» ma’nosi uchun bitta 也 yetarli. U 是 dan oldin keladi. 也也是 birikmasida ravish ortiqcha takrorlangan.'];
const owns = ['Сначала ставим владельца, затем 的. Если предмет уже назван или указан, его название после 的 можно опустить. Например, 我的书 означает «моя книга», а 我的 в ответе о ней означает «моя».', 'Avval egasi, keyin 的 keladi. Buyum oldin aytilgan yoki ko‘rsatilgan bo‘lsa, 的 dan keyin uning nomini tushirish mumkin. Masalan, 我的书 «mening kitobim», kitob haqida javobda 我的 esa «meniki» degani.'];
const pointed = ['В этой конструкции 这 указывает на предмет, а 是 или 不是 стоит перед именной частью «владелец + 的 + предмет». Если это общий вопрос, 吗 добавляется в конце всей фразы.', 'Bu tuzilmada 这 buyumni ko‘rsatadi. 是 yoki 不是 «egasi + 的 + buyum» birikmasidan oldin turadi. Umumiy savolda 吗 butun gap oxiriga qo‘shiladi.'];
const possession = ['有 ставится между владельцем и тем, что у него есть.', '有 egalik qiluvchi bilan uning bor narsasi orasida keladi.'];
const notPossession = ['Отрицание 有 образуется с 没: 没有. В разговоре перед предметом можно сказать просто 没.', '有 fe’li 没 bilan inkor qilinadi: 没有. So‘zlashuvda buyum nomidan oldin qisqa 没 ham ishlatiladi.'];
const classify = ['Счётное слово ставим между числом или 这 и существительным. Для «два» в этой позиции обычно употребляем 两. У тетради 本子 подходят 个 и 本. Для книги, карты и ручки выбираем соответственно 本, 张 и 支.', 'Hisob so‘zi son yoki 这 bilan ot orasida keladi. Bu o‘rinda «ikki» uchun odatda 两 ishlatiladi. 本子 bilan 个 va 本 ishlatish mumkin. Kitob, xarita va ruchka uchun mos ravishda 本, 张 va 支 tanlanadi.'];
const countBook = ['Книги и словари считаем с 本. Порядок: число → 本 → предмет.', 'Kitob va lug‘atlarni 本 bilan sanaymiz. Tartib: son → 本 → buyum.'];
const countMap = ['Плоский предмет 地图 сочетается с 张. 张 ставим непосредственно перед 地图.', 'Yassi buyum bo‘lgan 地图 bilan 张 ishlatiladi. 张 bevosita 地图 dan oldin keladi.'];
const countPen = ['Ручки считаем с 支. Порядок: число или 这 → 支 → 笔.', 'Ruchkalarni 支 bilan sanaymiz. Tartib: son yoki 这 → 支 → 笔.'];
const countPerson = ['Для отдельного человека, например ученика, подходит 个. 个 ставим перед существительным.', 'Alohida kishini, masalan o‘quvchini sanashda 个 ishlatiladi. 个 bevosita otdan oldin keladi.'];
const who = ['谁 занимает место человека в ответе. В 谁是… оно стоит на месте подлежащего, в …是谁 следует за 是, а 谁的 спрашивает о владельце. Для прямого вопроса с 谁 частица 吗 не нужна.', '谁 javobdagi odam o‘rnini egallaydi. 谁是… da ega o‘rnida, …是谁 da 是 dan keyin keladi. 谁的 esa egasini so‘raydi. 谁 bilan bevosita savolda 吗 kerak emas.'];
const what = ['什么 может стоять самостоятельно на месте неизвестного предмета или перед названием его категории, как в 什么工作. В прямом вопросе с 什么 в конце не добавляем 吗.', '什么 noma’lum narsa o‘rnida mustaqil yoki 什么工作 dagidek uning toifasidan oldin keladi. 什么 bilan bevosita savolning oxiriga 吗 qo‘shilmaydi.'];
const howFew = ['几 спрашивает число. После 几 перед существительным обычно ставят счётное слово, например 几口人.', '几 sonni so‘raydi. 几 dan keyin, otdan oldin odatda hisob so‘zi keladi, masalan 几口人.'];
const openQuestion = ['Вопросительное слово уже показывает, что нужно уточнить. В конце таких вопросов 吗 не ставится.', 'So‘roq so‘zi nimani aniqlash kerakligini bildiradi. Bunday savol oxiriga 吗 qo‘yilmaydi.'];
const familyOrder = ['Местоимение ставится перед названием родственника или перед 家. 的 в близких отношениях часто опускают.', 'Olmosh qarindosh nomidan yoki 家 dan oldin turadi. Yaqin munosabatlarda 的 ko‘pincha tushiriladi.'];
const many = ['С 多少 можно спросить о любом количестве. Счётное слово после 多少 здесь необязательно.', '多少 bilan har qanday miqdorni so‘rash mumkin. Bu yerda 多少 dan keyin hisob so‘zi majburiy emas.'];

const digits = '一二三四五六七八九';
function numberParts(value) {
  const tens = Math.floor(value / 10);
  const units = value % 10;
  return [tens > 1 ? digits[tens - 1] : '', '十', units ? digits[units - 1] : ''].filter(Boolean);
}
function numberRule(value) {
  const tens = Math.floor(value / 10);
  const units = value % 10;
  const number = numberParts(value).join('');
  if (tens === 1) return [number+' начинается с 十: у чисел 10–19 начальную 一 опускаем.',
    number+' 十 bilan boshlanadi: 10–19 sonlarida boshidagi 一 tushiriladi.'];
  if (units === 0) return [number+' — целое число десятков. Пишем цифру десятков, затем 十.',
    number+' — yaxlit o‘nlik. O‘nlik raqami, keyin 十 yoziladi.'];
  return [number+' записываем в порядке: цифра десятков, 十, цифра единиц.',
    number+' shunday yoziladi: o‘nlik raqami, 十, birlik raqami.'];
}
function numberChoice(value, start, end, otherSentences) {
  const sentence = number => start + number + end + '。';
  const answer = sentence(numberParts(value).join(''));
  const explanation = numberRule(value);
  const tens = Math.floor(value / 10);
  const units = value % 10;
  const unit = digits[units - 1] || '一';
  const ten = digits[tens - 1];
  const wrong = [sentence('十' + ten + '十' + unit), sentence(ten + unit + '十' + unit), sentence(ten + '十十' + unit)];
  return otherSentences
    ? odd([wrong[0], ...otherSentences].join('/'), answer, explanation)
    : pick([answer, ...wrong].join('/'), explanation);
}
function numberExercise(format, amount, before, after, sceneRu, sceneUz, targetRu, targetUz) {
  const parts = [...before, ...numberParts(amount), ...after];
  const explanation = numberRule(amount);
  return format === 'build'
    ? build(parts.join('/'), sceneRu, sceneUz, targetRu, targetUz, explanation)
    : write(parts.join(''), sceneRu, sceneUz, targetRu, targetUz, explanation);
}

export const early = {
  shi: {
    pick: [
      pick('我是学生。/我是是学生。/我学生是。/是学生我。',identity),
      odd('他是不老师。/他不是学生。/她是法国人。/我们是学生。','他不是老师。',notIdentity),
      pick('你们是老师。/你们是不老师。/你们老师是。/你们是老师不。',identity),
      odd('她不学生是。/我是日本人。/他们不是法国人。/您是老师。','她不是学生。',notIdentity),
      pick('我不是加拿大人。/我是加拿大人不。/我是不加拿大人。/我不加拿大人是。',notIdentity),
      odd('他们是是中国人。/你不是法国人。/她们是老师。/我是学生。','他们是中国人。',identity),
      pick('她们是日本人。/她们日本是人。/她们是日本是人。/她们是是不日本人。',identity),
      odd('我们是学生不。/他是老师。/我是法国人。/你们不是老师。','我们不是学生。',notIdentity),
    ],
    build: [
      build('我/是/法国人','На встрече ты представляешься новой группе.','Uchrashuvda yangi guruhga o‘zingni tanishtiryapsan.','Я француз.','Men fransuzman.',identity),
      build('我/不/是/老师','Тебя приняли за преподавателя. Поправь собеседника.','Seni o‘qituvchi deb o‘ylashdi. Suhbatdoshingni tuzat.','Я не преподаватель.','Men o‘qituvchi emasman.',notIdentity),
      build('我们/是/学生','Вы с другом представляете свою группу.','Do‘sting bilan guruhingizni tanishtiryapsan.','Мы студенты.','Biz talabamiz.',identity),
      build('她/不是/日本人','На бейдже гостьи перепутали страну.','Mehmon ayolning nishonida mamlakatni adashtirishdi.','Она не японка.','U yaponiyalik emas.',notIdentity),
      build('他/是/老师','Укажи, кто из пришедших ведёт занятие.','Kelganlardan kim dars berishini ayt.','Он преподаватель.','U o‘qituvchi.',identity),
      build('他们/不是/学生','На встречу пришли посетители. Уточни их статус.','Uchrashuvga mehmonlar keldi. Ularning maqomiga aniqlik kirit.','Они не студенты.','Ular talaba emas.',notIdentity),
      build('你们/是/加拿大人','Обращаешься сразу к нескольким гостям из Канады.','Kanadadan kelgan bir necha mehmonga murojaat qilyapsan.','Вы канадцы.','Sizlar kanadaliksiz.',identity),
      build('她们/不是/中国人','В списке участниц заметили ошибку.','Ishtirokchi qizlar ro‘yxatida xato topildi.','Они не китаянки.','Ular xitoylik emas.',notIdentity),
    ],
    write: [
      write('我是老师','Впиши в анкету короткое представление о себе.','Anketaga o‘zing haqingda qisqa tanishtiruv yoz.','Я преподаватель.','Men o‘qituvchiman.',identity,'是'),
      write('我不是日本人，我是中国人/我不是日本人。我是中国人','Организатор перепутал твою страну. Исправь ошибку и назови свою страну.','Tashkilotchi mamlakatingni adashtirdi. Xatoni tuzatib, mamlakatingni ayt.','Я не японец, я китаец.','Men yaponiyalik emasman, men xitoylikman.',notIdentity,'不是 / 是'),
      write('她是老师，我是学生','Пишешь другу, кто из вас двоих какую роль играет.','Do‘stingga ikkovingizning rolingizni yozyapsan.','Она преподаватель, а я студент.','U o‘qituvchi, men talabaman.',identity,'是'),
      write('他们是法国人','Друг просит подписать фото группы из Франции.','Do‘sting Fransiyadan kelgan guruh suratiga izoh yozishingni so‘radi.','Они французы.','Ular fransuz.',identity,'是'),
      write('我们不是老师，我们是学生','На входе вас направляют к преподавателям. Объясни, почему нужна другая группа.','Kirishda sizlarni o‘qituvchilar guruhiga yo‘llashdi. Nega sizga boshqa guruh kerakligini tushuntir.','Мы не преподаватели, мы студенты.','Biz o‘qituvchi emasmiz, biz talabamiz.',notIdentity,'不是 / 是'),
      write('我是日本人/我是中国人/我是法国人/我是加拿大人','Заполняешь учебный бейдж. Выбери любую из четырёх пройденных стран.','O‘quv nishonini to‘ldiryapsan. O‘tilgan to‘rtta mamlakatdan xohlaganingni tanla.','Назови свою национальность по роли на бейдже.','Nishondagi roling bo‘yicha millatingni ayt.',identity),
      write('你不是学生','Игрок по ошибке берёт карточку студента. Обращайся на «ты».','O‘yinchi xato qilib talaba kartasini oldi. Unga «sen» deb murojaat qil.','Ты не студент.','Sen talaba emassan.',notIdentity,'不是'),
      write('她们是加拿大人','Две канадские участницы выходят на сцену. Представь их.','Ikki kanadalik ishtirokchi sahnaga chiqyapti. Ularni tanishtir.','Они канадки.','Ular kanadalik.',identity,'是'),
    ],
  },
  ma: {
    pick: [
      odd('你吗是老师？/她是学生吗？/你们是法国人吗？/您是老师吗？','你是老师吗？',yesNo),
      pick('你好吗？/吗你好？/你吗好？/你好是吗好？',greeting),
      odd('他不是吗中国人？/你是中国人吗？/他们是学生吗？/你们好吗？','他不是中国人吗？',yesNo),
      pick('她也是老师吗？/她也是吗老师？/她吗也是老师？/她也吗是老师？',yesNo),
      odd('吗你们是学生？/他是老师吗？/她们是日本人吗？/你是加拿大人吗？','你们是学生吗？',yesNo),
      pick('您不是老师吗？/您不吗是老师？/您吗不是老师？/您不是老师吗老师？',yesNo),
      odd('你是日本人吗吗？/你好吗？/我是学生吗？/他们是中国人吗？','你是日本人吗？',yesNo),
      pick('他们也是学生吗？/他们也吗是学生？/他们也是学生吗吗？/他们是吗也学生？',yesNo),
    ],
    build: [
      build('你/好/吗','Пишешь знакомому после долгого перерыва.','Anchadan beri ko‘rmagan tanishingga yozyapsan.','У тебя всё хорошо?','Yaxshimisan?',greeting),
      build('您/是/老师/吗','Не знаешь, к кому обратиться по поводу занятия. Спроси вежливо.','Dars masalasida kimga murojaat qilishni bilmaysan. Odob bilan so‘ra.','Вы преподаватель?','Siz o‘qituvchimisiz?',yesNo),
      build('他/不是/学生/吗','Удивляешься, что мужчину не включили в список студентов.','Nega u yigit talabalar ro‘yxatiga kiritilmaganiga hayron bo‘lding.','Разве он не студент?','U talaba emasmi?',yesNo),
      build('你们/是/加拿大人/吗','Проверяешь, правильно ли понял, откуда приехала вся группа.','Butun guruh qayerdan kelganini to‘g‘ri tushunganingni tekshiryapsan.','Вы канадцы?','Sizlar kanadalikmisiz?',yesNo),
      build('她/也/是/中国人/吗','Один участник из Китая. Уточни про девушку рядом.','Bir ishtirokchi Xitoydan. Yonidagi qiz haqida aniqlashtir.','Она тоже китаянка?','U ham xitoylikmi?',yesNo),
      build('我们/是/学生/吗','Ведущий выдаёт карточки с ролями. Уточни роль вашей команды.','Boshlovchi rol kartalarini tarqatyapti. Jamoangiz rolini aniqlashtir.','Мы студенты?','Biz talabamizmi?',yesNo),
      build('她们/是/法国人/吗','С друзьями обсуждаешь группу участниц, слышав их разговор.','Do‘stlaring bilan suhbatini eshitgan qizlar guruhini muhokama qilyapsan.','Они француженки?','Ular fransuzmi?',yesNo),
      build('你/不是/日本人/吗','Собеседник назвал другую страну, а ты был уверен, что он из Японии.','Suhbatdoshing boshqa mamlakatni aytdi, sen uni yaponiyalik deb o‘ylaganding.','Разве ты не японец?','Sen yaponiyalik emasmisan?',yesNo),
    ],
    write: [
      write('您好吗','Звонишь пожилому знакомому. Обращайся вежливо.','Yoshi ulug‘ tanishingga qo‘ng‘iroq qilyapsan. Odob bilan murojaat qil.','У вас всё хорошо?','Yaxshimisiz?',greeting,'吗'),
      write('你们也是老师吗','Первая группа состоит из преподавателей. Спроси об этом вторую группу.','Birinchi guruh o‘qituvchilardan iborat. Ikkinchi guruhdan ham shuni so‘ra.','Вы тоже преподаватели?','Sizlar ham o‘qituvchimisiz?',yesNo,'吗'),
      write('她不是法国人吗','Подпись на карточке гостьи тебя удивила.','Mehmon ayolning kartasidagi yozuv seni hayron qoldirdi.','Разве она не француженка?','U fransuz emasmi?',yesNo,'吗'),
      write('你是中国人吗/你是日本人吗/你是法国人吗/你是加拿大人吗','Проверь догадку о стране собеседника, обращаясь на «ты».','Suhbatdoshingga «sen» deb murojaat qilib, uning mamlakati haqidagi taxminingni tekshir.','Спроси, из выбранной ли тобой пройденной страны собеседник.','Suhbatdoshing o‘tilgan mamlakatlardan sen tanlagan mamlakatdanmi, so‘ra.',yesNo),
      write('他们好吗','Друг недавно видел знакомую тебе группу. Спроси, как они.','Do‘sting yaqinda senga tanish guruhni ko‘rdi. Hol-ahvollarini so‘ra.','У них всё хорошо?','Ular yaxshimi?',greeting,'吗'),
      write('他也是加拿大人吗','Участница сказала, что она канадка. Уточни про её напарника.','Ishtirokchi qiz kanadalik ekanini aytdi. Sherigi haqida aniqlashtir.','Он тоже канадец?','U ham kanadalikmi?',yesNo,'吗'),
      write('我们不是学生吗','Вас не включили в список учащихся. Ты просишь объяснения.','Sizlarni talabalar ro‘yxatiga kiritishmadi. Izoh so‘rayapsan.','Разве мы не студенты?','Biz talaba emasmizmi?',yesNo,'吗'),
      write('她们是老师吗','Двум женщинам дали ключ от аудитории. Уточни у администратора, почему.','Ikki ayolga xona kalitini berishdi. Sababini ma’murdan so‘ra.','Они преподавательницы?','Ular o‘qituvchimi?',yesNo,'吗'),
    ],
  },
  ye: {
    pick: [
      pick('他也是学生。/他是也学生。/他是学生也。/他也也学生。',also),
      odd('她是也不法国人。/他也是老师。/你也不是学生。/我们也是学生。','她也不是法国人。',alsoNot),
      pick('您也好吗？/您好吗也？/您也吗好？/您是也好吗？',alsoWell),
      odd('我们是加拿大人也。/她也是日本人。/他们也不是老师。/你也好吗？','我们也是加拿大人。',also),
      pick('她也不是老师。/她是也不老师。/她也老师不是。/她不是老师也。',alsoNot),
      odd('你是也老师。/我也是学生。/您也是老师。/她们也不是法国人。','你也是老师。',also),
      pick('他们也是中国人吗？/他们是也是中国人吗？/他们是中国人也吗？/他们也是中国人吗也？',
        ['Здесь 也 относится к 是中国人. Говорящий спрашивает, относится ли это и к другой группе.',
          'Bu yerda 也 是中国人 ga tegishli. So‘zlovchi bu boshqa guruhga ham tegishlimi, deb so‘rayapti.'],
        [null,
          ['В этом варианте 是 поставлено дважды. Для сказуемого достаточно одного 是 после 也.', 'Bu variantda 是 ikki marta qo‘yilgan. Kesim uchun 也 dan keyin bitta 是 yetarli.'],
          ['В этом варианте 也 попало после 中国人. Оно должно стоять перед 是.', 'Bu variantda 也 中国人 dan keyin qolgan. U 是 dan oldin turishi kerak.'],
          ['В этом варианте после 吗 стоит 也. Частица 吗 должна завершать вопрос, а 也 относится к сказуемому.', 'Bu variantda 吗 dan keyin 也 turibdi. 吗 savolni yakunlaydi, 也 esa kesimga tegishli.']]),
      odd('他也也是学生。/我也不是加拿大人。/你们也是学生。/她也是老师。','他也是学生。',alsoRepeated),
    ],
    build: [
      build('我/也/是/学生','Собеседник представился студентом. Скажи, что у вас одна роль.','Suhbatdoshing o‘zini talaba deb tanishtirdi. Rolingiz bir xil ekanini ayt.','Я тоже студент.','Men ham talabaman.',also),
      build('她/也/不/是/学生','Одну гостью отметили как посетительницу. Уточни статус второй.','Bir mehmon ayol tashrifchi sifatida yozilgan. Ikkinchisining maqomini aniqlashtir.','Она тоже не студентка.','U ham talaba emas.',alsoNot),
      build('你们/也/是/加拿大人/吗','К тебе подошла вторая группа. Первая была из Канады.','Yoningga ikkinchi guruh keldi. Birinchi guruh Kanadadan edi.','Вы тоже канадцы?','Sizlar ham kanadalikmisiz?',alsoQuestion),
      build('您/也/好/吗','Первый собеседник сказал, что у него всё хорошо. Вежливо спроси то же у второго.','Birinchi suhbatdosh ishlari yaxshi ekanini aytdi. Ikkinchisidan ham odob bilan so‘ra.','У вас тоже всё хорошо?','Siz ham yaxshimisiz?',alsoWell),
      build('他们/也/不是/法国人','Первую группу приняли за французов по ошибке. Поправь данные и второй.','Birinchi guruhni fransuzlar deb adashtirishdi. Ikkinchi guruh ma’lumotini ham tuzat.','Они тоже не французы.','Ular ham fransuz emas.',alsoNot),
      build('我们/也/是/老师','Собеседники рассказали, что преподают. У вас та же профессия.','Suhbatdoshlaring o‘qituvchi ekanini aytdi. Sizlarning kasbingiz ham shu.','Мы тоже преподаватели.','Biz ham o‘qituvchimiz.',also),
      build('您/也/是/老师/吗','Вежливо уточняешь роль второго взрослого на собрании.','Yig‘ilishdagi ikkinchi katta kishining vazifasini odob bilan aniqlashtiryapsan.','Вы тоже преподаватель?','Siz ham o‘qituvchimisiz?',['Вежливое 您 открывает фразу, 也 относится к 是老师, а 吗 превращает всё высказывание в вопрос. Поэтому порядок такой: 您 → 也 → 是老师 → 吗.', 'Odobli 您 gap boshida turadi, 也 是老师 ga tegishli, 吗 esa butun gapni so‘roqqa aylantiradi. Tartib: 您 → 也 → 是老师 → 吗.']),
      build('她们/也/是/日本人','Первая группа приехала из Японии. Представь вторую группу.','Birinchi guruh Yaponiyadan kelgan. Ikkinchi guruhni tanishtir.','Они тоже японки.','Ular ham yaponiyalik.',also),
    ],
    write: [
      write('我是老师，他也是老师','Представь себя и коллегу одной фразой.','O‘zingni va hamkasbingni bitta gap bilan tanishtir.','Я преподаватель, он тоже преподаватель.','Men o‘qituvchiman, u ham o‘qituvchi.',also,'也'),
      write('我不是学生，你也不是学生','Сверяете роли в игре. Обе карточки не студенческие.','O‘yinda rollarni tekshiryapsiz. Ikkala karta ham talabaniki emas.','Я не студент, ты тоже не студент.','Men talaba emasman, sen ham talaba emassan.',alsoNot,'也'),
      write('他也是中国人吗','Девушка уже сказала, что она из Китая. Спроси о мужчине.','Qiz xitoylik ekanini aytdi. Yigit haqida so‘ra.','Он тоже китаец?','U ham xitoylikmi?',alsoQuestion,'也'),
      write('我也是老师/我也是学生/我也是中国人/我也是日本人/我也是法国人/我也是加拿大人','Партнёр назвал свою профессию или страну. Выбери любую изученную роль для диалога.','Sheriging kasbi yoki mamlakatini aytdi. Suhbat uchun o‘tilgan rollardan birini tanla.','Скажи, что у тебя та же профессия или национальность.','Kasbing yoki millating ham bir xil ekanini ayt.',also),
      write('她也是学生，我们也是学生','Описываешь состав учебной группы.','O‘quv guruhi tarkibini tasvirlayapsan.','Она тоже студентка, и мы тоже студенты.','U ham talaba, biz ham talabamiz.',also,'也'),
      write('您也不是加拿大人','Сверяешь данные двух анкет. К владельцу второй обращайся вежливо.','Ikki anketani tekshiryapsan. Ikkinchisining egasiga odob bilan murojaat qil.','Вы тоже не канадец.','Siz ham kanadalik emassiz.',alsoNot,'也'),
      write('她们也不是老师','Первую группу ошибочно приняли за преподавателей. Расскажи о второй группе из женщин.','Birinchi guruhni o‘qituvchi deb adashtirishdi. Ayollardan iborat ikkinchi guruh haqida ayt.','Они тоже не преподавательницы.','Ular ham o‘qituvchi emas.',alsoNot,'也'),
      write('我们也是法国人吗','В игре первую команду записали как французов. Спроси про свою команду.','O‘yinda birinchi jamoa fransuzlar deb yozildi. O‘z jamoang haqida so‘ra.','Мы тоже французы?','Biz ham fransuzmizmi?',alsoQuestion,'也'),
    ],
  },
  de: {
    pick: [
      pick('这是我的书。/这是我的的书。/这是我的是书。/这是我书的是。',pointed),
      odd('这他的是笔。/这是她的地图。/这是老师的词典。/这是学生的笔。','这是他的笔。',pointed),
      pick('这是她的词典吗？/她的这是词典吗？/这是她的的词典吗？/这是她的是词典吗？',pointed),
      odd('这是你们的的是地图。/这不是我的本子。/这是他的书。/这是他们的笔。','这是你们的地图。',owns),
      pick('这是你们的本子。/这是你的们本子。/这是你们的是本子。/这是你们的的本子。',owns),
      odd('这不是我们书的是。/这不是你的书。/这是他的本子。/这是她们的词典。','这不是我们的书。',pointed),
      pick('这不是他们的笔。/这他们的是不是笔。/这是他们的不是笔。/这不他们的是笔。',pointed),
      odd('这是的是我的地图。/这本书是我的。/这是我的词典。/这张地图是我的。','这是我的地图。',pointed),
    ],
    build: [
      build('这/是/我/的/本子','На занятии перепутали тетради. Узнай свою обложку.','Darsda daftarlar adashib ketdi. O‘z muqovangni taniding.','Это моя тетрадь.','Bu mening daftarim.',pointed),
      build('这/不是/她/的/笔','На стол положили чужую ручку. Исправь владельца в записи.','Stolga begona ruchkani qo‘yishdi. Egasi haqidagi yozuvni tuzat.','Это не её ручка.','Bu uning ruchkasi emas.',pointed),
      build('这/是/你/的/地图/吗','После урока осталась карта. Спроси у одноклассника.','Darsdan keyin xarita qoldi. Sinfdoshingdan so‘ra.','Это твоя карта?','Bu sening xaritangmi?',pointed),
      build('这本书/是/我/的','Учитель показывает книгу и просит назвать владельца.','O‘qituvchi kitobni ko‘rsatib, egasini aytishni so‘rayapti.','Эта книга моя.','Bu kitob meniki.',owns),
      build('这/是/老师/的/词典','По подписи узнал словарь преподавателя.','Yozuvidan o‘qituvchining lug‘atini taniding.','Это словарь преподавателя.','Bu o‘qituvchining lug‘ati.',pointed),
      build('这/不是/他们/的/书','Книгу ошибочно положили к вещам другой команды.','Kitobni xato qilib boshqa jamoaning buyumlari orasiga qo‘yishgan.','Это не их книга.','Bu ularning kitobi emas.',pointed),
      build('这/是/她们/的/本子','Нашёл тетрадь двух однокурсниц в общей куче.','Umumiy uyumda ikki kursdosh qizning daftarini topding.','Это их тетрадь.','Bu ularning daftari.',pointed),
      build('这/是/您/的/笔/吗','Возвращаешь вежливо найденную ручку.','Topgan ruchkangni odob bilan qaytarmoqchisan.','Это ваша ручка?','Bu sizning ruchkangizmi?',pointed),
    ],
    write: [
      write('这张地图是她的/这是她的地图','Объявляешь, чью карту нашли.','Xaritaning egasini e’lon qilyapsan.','Эта карта её.','Bu xarita uniki.',owns,'的'),
      write('这不是我的词典/这本词典不是我的','Тебе протянули найденный словарь, но твой в сумке.','Senga topilgan lug‘atni uzatishdi, seniki esa sumkada.','Это не мой словарь.','Bu mening lug‘atim emas.',pointed,'的'),
      write('这是我们的书吗/这本书是我们的吗','Ты с напарником проверяешь, чья это книга.','Sheriging bilan kitobning egasini aniqlashtiryapsan.','Это наша книга?','Bu bizning kitobimizmi?',owns,'的'),
      write('这支笔是我的/这是我的笔/这张地图是我的/这是我的地图/这是我的本子/这个本子是我的','На стойке три найденные вещи: ручка, карта и тетрадь. Выбери любую.','Peshtaxtada uchta topilma bor: ruchka, xarita va daftar. Istalgan bittasini tanla.','Скажи, что выбранная вещь твоя.','Tanlagan buyuming seniki ekanini ayt.',owns),
      write('这是学生的书/这本书是学生的','Подписываешь книгу, которую принёс студент.','Talaba olib kelgan kitobga yozuv qo‘yyapsan.','Это книга студента.','Bu talabaning kitobi.',owns,'的'),
      write('这不是你们的笔/这支笔不是你们的','Группа ошиблась и взяла чужую вещь.','Guruh adashib begona buyumni oldi.','Эта ручка не ваша.','Bu ruchka sizlarniki emas.',owns,'的'),
      write('这是您的本子吗/这个本子是您的吗/这本本子是您的吗','На семинаре вежливо спрашиваешь преподавателя о найденной тетради.','Seminarda topilgan daftar haqida o‘qituvchidan odob bilan so‘rayapsan.','Это ваша тетрадь?','Bu sizning daftaringizmi?',owns,'的'),
      write('这是他的地图，也是我的地图/这是他的地图，也是我的','На учебной станции карта общая у тебя и напарника.','O‘quv bekatida xarita sen bilan sherigingga umumiy.','Это его карта и моя тоже.','Bu uning xaritasi, meniki ham.',owns,'的 / 也'),
    ],
  },
  you: {
    pick: [
      pick('我有书。/我有是书。/我书有的。/我有书是。',possession),
      odd('她有没地图。/她没有书。/他们有词典。/我也有本子。','她没有地图。',notPossession),
      pick('你有笔吗？/你有吗笔？/你吗笔有？/你有笔有吗？',possession),
      odd('你们没是有词典。/我有一本书。/他有两张地图。/我们没有笔。','你们没有词典。',notPossession),
      pick('她没有本子，也没有笔。/她有没本子，也有没笔。/她没有本子，也没有是笔。/她没有本子，也没有笔有。',notPossession),
      odd('我有的是两本书有。/我也有书。/您有词典吗？/他们没有地图。','我有两本书。',possession),
      pick('他有地图，也有词典。/他有是地图，也有词典。/他地图有是，也有词典。/他有地图，也词典有。',possession),
      odd('她们有没笔吗？/你有书吗？/我也没有本子。/我们有笔，也有书。','她们有笔吗？',possession),
    ],
    build: [
      build('我/有/两本书','Оформляешь возврат книг и говоришь, сколько у тебя.','Kitoblarni qaytaryapsan va senda nechta borligini aytyapsan.','У меня две книги.','Menda ikkita kitob bor.',possession),
      build('她/没有/地图','Напарница не может найти место встречи по карте.','Sheriging uchrashuv joyini xaritadan topa olmayapti.','У неё нет карты.','Unda xarita yo‘q.',notPossession),
      build('你/有/词典/吗','В тексте встретилось неизвестное слово. Спроси у соседа.','Matnda notanish so‘z uchradi. Yoningdagi o‘quvchidan so‘ra.','У тебя есть словарь?','Senda lug‘at bormi?',possession),
      build('我们/也/有/笔','Другие участники уже нашли ручки для задания.','Boshqa ishtirokchilar mashq uchun ruchka topishdi.','У нас тоже есть ручки.','Bizda ham ruchka bor.',possession),
      build('您/没有/书/吗','Вежливо удивляешься, что у взрослого собеседника нет книги.','Katta suhbatdoshingda kitob yo‘qligiga hayron bo‘lib, odob bilan so‘rayapsan.','Разве у вас нет книги?','Sizda kitob yo‘qmi?',notPossession),
      build('他/有/地图，/也/有/本子','Проверяешь, что взял с собой напарник.','Sheriging o‘zi bilan nimalar olganini tekshiryapsan.','У него есть карта, есть и тетрадь.','Unda xarita ham, daftar ham bor.',possession),
      build('她们/也/没有/词典','Другая группа тоже не захватила словарь.','Boshqa guruh ham lug‘at olib kelmadi.','У них тоже нет словаря.','Ularda ham lug‘at yo‘q.',notPossession),
      build('你们/有/一支笔/吗','Двум людям нужно заполнить общую форму. Спроси, есть ли у них ручка.','Ikki kishi bitta anketani to‘ldirishi kerak. Ularda ruchka bormi, so‘ra.','У вас есть одна ручка?','Sizlarda bitta ruchka bormi?',possession),
    ],
    write: [
      write('我没有笔/我没笔','Объясняешь, почему не можешь заполнить форму.','Nega anketani to‘ldira olmasligingni tushuntir.','У меня нет ручки.','Menda ruchka yo‘q.',notPossession),
      write('你有一本词典吗','Просишь товарища проверить, есть ли у него один словарь.','Sherigingdan yonida bitta lug‘at bormi, so‘ra.','У тебя есть один словарь?','Senda bitta lug‘at bormi?',possession,'有 / 吗'),
      write('我们没有本子，也没有书/我们没本子，也没书/我们没有本子，也没书/我们没本子，也没有书','Вы собираетесь на занятие и перечисляете, чего не хватает.','Darsga tayyorlanyapsiz va nimalar yetishmasligini sanayapsiz.','У нас нет тетрадей, книг тоже нет.','Bizda daftar yo‘q, kitob ham yo‘q.',notPossession),
      write('我有书/我有笔/我有地图/我有本子/我有词典','В рюкзаке один вид школьных принадлежностей. Выбери любой из изученных пяти.','Ryukzakda o‘quv qurollaridan bir turi bor. O‘tilgan beshtadan birini tanla.','Скажи, что у тебя есть этот предмет.','Shu buyum senda borligini ayt.',possession),
      write('他有两支笔','Сосед готов дать одну ручку, потому что принёс две.','Yoningdagi o‘quvchi ikkita ruchka olib kelgan, bittasini bera oladi.','У него две ручки.','Unda ikkita ruchka bor.',possession,'有'),
      write('您也有地图吗','На стойке выдают карты. Вежливо уточни, досталась ли карта и собеседнику.','Peshtaxtada xarita tarqatilyapti. Suhbatdoshingga ham xarita tegdimi, odob bilan so‘ra.','У вас тоже есть карта?','Sizda ham xarita bormi?',possession,'也有 / 吗'),
      write('他有书，我没有书/他有书，我没有/他有书，我没书','Книгу выдали соседу, а тебе ещё нет.','Yoningdagi o‘quvchiga kitob berishdi, senga hali yo‘q.','У него есть книга, а у меня нет.','Unda kitob bor, menda yo‘q.',notPossession),
      write('他们有词典','Целая группа взяла словари с собой.','Butun guruh o‘zi bilan lug‘at olib keldi.','У них есть словари.','Ularda lug‘at bor.',possession,'有'),
    ],
  },
  measure: {
    pick: [
      pick('我有一本书。/我有一本本书。/我有一支书。/我有一书本。',countBook),
      odd('我有一支地图。/我有两支笔。/这是一本词典。/她有两本书。','我有一张地图。',countMap),
      pick('你有两支笔吗？/你有两张笔吗？/你有两本笔吗？/你有两支支笔吗？',countPen),
      odd('她有一本地图。/她有两张地图。/我有一支笔。/这是两个学生。','她有一张地图。',countMap),
      pick('他是一个学生。/他是一张学生。/他是一支学生。/他是一学生个。',countPerson),
      odd('这是两张词典。/我有一张地图。/她没有这本书。/这是一本词典。','这是两本词典。',countBook),
      pick('这支笔是我的。/这张笔是我的。/这本笔是我的。/这笔支是我的。',countPen),
      odd('你有支两笔吗？/你有这支笔吗？/你有两本词典吗？/你有一张地图吗？','你有两支笔吗？',classify),
    ],
    build: [
      build('我/有/两/本/词典','Объясняешь, почему можешь одолжить один словарь.','Nega bitta lug‘atni vaqtincha bera olishingni tushuntir.','У меня два словаря.','Menda ikkita lug‘at bor.',countBook),
      build('这/是/一/张/地图','Ты распаковал плакат и опознал предмет.','O‘ramni ochding va buyumni taniding.','Это одна карта.','Bu bitta xarita.',countMap),
      build('她/有/一/支/笔','Для подписи нужен письменный предмет. Скажи, что есть у коллеги.','Imzo uchun yozuv quroli kerak. Hamkasbingda nima borligini ayt.','У неё есть одна ручка.','Unda bitta ruchka bor.',countPen),
      build('这/是/两/个/学生','Преподаватель показывает двух человек на фотографии.','O‘qituvchi suratdagi ikki kishini ko‘rsatyapti.','Это два студента.','Bular ikkita talaba.',countPerson),
      build('这/本/书/是/我/的','Ты узнаёшь конкретную книгу по обложке.','Muqovasidan aynan shu kitobni taniding.','Эта книга моя.','Bu kitob meniki.',countBook),
      build('你/有/这/张/地图/吗','Показываешь карту для учебного задания и уточняешь, есть ли такая у друга.','Mashq uchun xaritani ko‘rsatib, do‘stingda shunday xarita bormi, deb so‘rayapsan.','У тебя есть эта карта?','Senda shu xarita bormi?',countMap),
      build('你们/有/三/个/本子','Отмечаешь, сколько тетрадей выдали вашей маленькой команде.','Kichik jamoangizga nechta daftar berilganini belgilayapsan.','У вас три тетради.','Sizlarda uchta daftar bor.',classify),
      build('这/支/笔/不是/她/的','Нужно отделить её ручку от найденной.','Uning ruchkasi bilan topilganini ajratish kerak.','Эта ручка не её.','Bu ruchka uniki emas.',countPen),
    ],
    write: [
      write('这个本子是我的/这本本子是我的','В стопке узнаёшь свою тетрадь. Начни с указания на неё.','Uyumdan o‘z daftaringni taniding. Avval unga ishora qil.','Эта тетрадь моя. Используй счётное слово.','Bu daftar meniki. Hisob so‘zini ishlat.',classify,'这 + 个 / 本'),
      write('我有两张地图','Готовишь два комплекта материалов для маршрута.','Yo‘nalish uchun ikki to‘plam material tayyorlayapsan.','У меня две карты.','Menda ikkita xarita bor.',countMap,'两 + 张'),
      write('这不是一本词典','Вместо словаря дали другой предмет.','Lug‘at o‘rniga boshqa buyum berishdi.','Это не словарь. Укажи один экземпляр.','Bu lug‘at emas. Bitta nusxani ko‘rsat.',countBook,'一 + 本'),
      write('我有一本书/我有一本词典/我有一张地图/我有一支笔/我有一个本子/我有一本本子','Из пяти изученных принадлежностей у тебя с собой только одна.','O‘tilgan beshta o‘quv qurolidan yoningda faqat bittasi bor.','Назови выбранный предмет со счётным словом и числом «один».','Tanlagan buyumingni hisob so‘zi va «bir» soni bilan ayt.',classify),
      write('您有这支笔吗','Вежливо спрашиваешь человека, есть ли у него ручка как на образце.','Kishidan namunadagidek ruchkasi bormi, odob bilan so‘rayapsan.','У вас есть эта ручка?','Sizda shu ruchka bormi?',countPen,'这 + 支'),
      write('这不是两个学生','Куратор по фотографии ошибся в количестве людей.','Murabbiy suratdagi odamlar sonini adashtirdi.','Это не два студента.','Bu ikkita talaba emas.',countPerson,'两 + 个'),
      write('他有三本书','Записываешь, сколько книг принёс сосед.','Yoningdagi o‘quvchi nechta kitob olib kelganini yozayapsan.','У него три книги.','Unda uchta kitob bor.',countBook,'本'),
      write('这是一本书，也是我的书','Вещь на столе нужно опознать и назвать владельца.','Stoldagi buyumni tanitish va egasini aytish kerak.','Это книга, и она моя. В первой части укажи один экземпляр.','Bu kitob va u meniki. Birinchi qismda bitta nusxani ayt.',countBook,'一 + 本'),
    ],
  },
  interrogative: {
    pick: [
      pick('他是谁？/他是什么谁？/他是谁吗？/他是吗谁？',who),
      odd('你做什么工作吗？/他是谁？/这是什么？/你家有几口人？','你做什么工作？',openQuestion),
      pick('这是什么？/这是什么吗？/这是什么是？/这是什么什么吗？',what),
      odd('谁是吗你爸爸？/谁是你妈妈？/你有几本书？/他做什么工作？','谁是你爸爸？',who),
      pick('你家有几口人？/你家口几有人？/你家有口几人？/你家有几人几口？',howFew),
      odd('谁是你妹妹吗？/这是谁的书？/你有几支笔？/她做什么工作？','谁是你妹妹？',openQuestion),
      pick('这是谁的词典？/这是的谁词典？/这词典是谁的吗谁？/这是的词典谁？',who),
      odd('你有本几书？/你有几本书？/她是谁？/你有什么书？','你有几本书？',howFew),
    ],
    build: [
      build('她/是/谁','На семейном фото ты не узнаёшь девушку.','Oilaviy suratdagi qizni tanimading.','Кто она?','U kim?',who),
      build('这/是/什么','Тебе показывают незнакомый предмет.','Senga notanish buyumni ko‘rsatishdi.','Что это?','Bu nima?',what),
      build('你家/有/几/口/人','Друг рассказывает о доме. Узнай размер его семьи.','Do‘sting uyi haqida gapiryapti. Oilasida nechta odam borligini so‘ra.','Сколько человек в твоей семье?','Oilangda necha kishi bor?',howFew),
      build('你/做/什么/工作','Знакомишься с новым соседом. Спроси о профессии.','Yangi qo‘shni bilan tanishyapsan. Kasbini so‘ra.','Кем ты работаешь?','Sen kim bo‘lib ishlaysan?',what),
      build('谁/是/你/哥哥','На снимке несколько мужчин. Найди старшего брата собеседника.','Suratda bir necha erkak bor. Suhbatdoshingning akasi kimligini aniqlashtir.','Кто твой старший брат?','Kim sening akang?',who),
      build('这/是/谁/的/照片','Фото забыли на парте. Узнай, кому оно принадлежит.','Surat partada qolib ketibdi. Egasi kimligini so‘ra.','Чья это фотография?','Bu kimning surati?',who),
      build('他/有/几/张/地图','Перед выдачей материалов уточни, сколько карт уже у ученика.','Materiallarni tarqatishdan oldin o‘quvchida nechta xarita borligini so‘ra.','Сколько карт у него?','Unda nechta xarita bor?',howFew),
      build('你/有/什么/词典','Ты ищешь словарь определённого типа. Спроси товарища.','Ma’lum turdagi lug‘at qidiryapsan. Do‘stingdan so‘ra.','Какой словарь у тебя есть?','Senda qanday lug‘at bor?',what),
    ],
    write: [
      write('谁是老师','На встрече несколько взрослых. Узнай, кто из них ведёт занятие.','Uchrashuvda bir necha katta kishi bor. Kim dars berishini so‘ra.','Кто преподаватель?','Kim o‘qituvchi?',who,'谁'),
      write('你妈妈做什么工作/你的妈妈做什么工作','Собеседник упомянул маму. Спроси о её профессии.','Suhbatdoshing onasi haqida gapirdi. Kasbini so‘ra.','Кем работает твоя мама?','Onang kim bo‘lib ishlaydi?',what,'什么'),
      write('他家有几口人/他的家有几口人','О мальчике уже известно, где он живёт. Уточни состав его семьи.','Bolaning qayerda yashashini bilasan. Oilasida necha kishi borligini so‘ra.','Сколько человек в его семье?','Uning oilasida necha kishi bor?',howFew,'几'),
      write('这是谁的书/这是谁的笔/这是谁的地图/这是谁的本子/这是谁的词典/这是谁的照片','В бюро находок укажи на любой изученный предмет с занятий или на фотографию.','Topilmalar idorasida o‘tilgan o‘quv buyumlaridan birini yoki suratni ko‘rsat.','Спроси, чей выбранный предмет.','Tanlagan buyuming kimniki ekanini so‘ra.',who),
      write('你姐姐是谁/你的姐姐是谁/谁是你姐姐/谁是你的姐姐','Ты знаешь, что на снимке есть старшая сестра собеседника.','Suratda suhbatdoshingning opasi borligini bilasan.','Кто твоя старшая сестра?','Opang kim?',who,'谁'),
      write('你有什么书','Хочешь одолжить книгу. Узнай, какие книги вообще есть у друга.','Kitob olmoqchisan. Do‘stingda qanday kitob borligini so‘ra.','Какие книги у тебя есть?','Senda qanday kitoblar bor?',what,'什么'),
      write('你们有几支笔','Вторая команда принесла ручки. Спроси, сколько их у группы.','Ikkinchi jamoa ruchkalar olib keldi. Guruhda nechta borligini so‘ra.','Сколько ручек у вас?','Sizlarda nechta ruchka bor?',howFew,'几'),
      write('谁有地图','Маршрут известен только по карте. Нужно узнать, у кого она.','Yo‘nalishni faqat xaritadan bilish mumkin. Xarita kimdaligini so‘ra.','У кого есть карта?','Kimda xarita bor?',who,'谁'),
    ],
  },
  personal: {
    pick: [
      pick('我爸爸是老师。/的我爸爸是老师。/我是的爸爸老师。/我爸爸的是是老师。',familyOrder),
      odd('妈妈的是我老师。/我妈妈是大夫。/他的词典是我的。/她弟弟是学生。','我妈妈是老师。',familyOrder),
      pick('这是谁家的照片？/这是谁的家的的照片？/这是家谁的照片？/这是谁家的是照片？',familyOrder),
      odd('她的哥哥的是学生。/你哥哥是老师吗？/我妹妹是学生。/这本书是她的。','她的哥哥是学生。',familyOrder),
      pick('我们家有三口人。/家我们有三口人。/我们的是家有三口人。/我们的的家有三口人。',familyOrder),
      odd('这你家的是照片。/这是我家的照片。/你妈妈工作吗？/我爸爸也是老师。','这是你家的照片。',familyOrder),
      pick('你姐姐是谁？/的你姐姐是谁？/你姐姐谁的是？/你姐姐是谁是？',familyOrder),
      odd('这是家我的照片。/她妈妈是大夫。/你家有几口人？/他弟弟是学生。','这是我家的照片。',familyOrder),
    ],
    build: [
      build('我/妈妈/是/大夫','Тебя спрашивают о родителях. Назови профессию мамы.','Sendan ota-onang haqida so‘rashdi. Onangning kasbini ayt.','Моя мама врач.','Onam shifokor.',familyOrder),
      build('他/弟弟/是/学生','Рассказываешь о младшем брате друга.','Do‘stingning ukasi haqida gapiryapsan.','Его младший брат студент.','Uning ukasi talaba.',familyOrder),
      build('你/姐姐/是/老师/吗','Догадался, где работает старшая сестра собеседника. Уточни.','Suhbatdoshingning opasi kasbini taxmin qilding. Aniqlashtir.','Твоя старшая сестра преподаватель?','Opang o‘qituvchimi?',familyOrder),
      build('这/是/我家/的/照片','Показываешь собеседнику семейный снимок.','Suhbatdoshingga oilaviy suratni ko‘rsatyapsan.','Это фотография моей семьи.','Bu oilamning surati.',familyOrder),
      build('我们/家/有/三口人','На уроке коротко описываете размер своей семьи.','Darsda oilangizda necha kishi borligini qisqa aytyapsiz.','В нашей семье три человека.','Oilamizda uch kishi bor.',familyOrder),
      build('她/妹妹/也是/学生','Девушка представилась студенткой. Расскажи, чем занимается её младшая сестра.','Qiz o‘zini talaba deb tanishtirdi. Singlisi haqida gapir.','Её младшая сестра тоже студентка.','Uning singlisi ham talaba.',familyOrder),
      build('你/爸爸/做/什么工作','Уточни профессию отца собеседника.','Suhbatdoshingning otasi nima ish qilishini aniqlashtir.','Кем работает твой папа?','Otang kim bo‘lib ishlaydi?',familyOrder),
      build('这/是/他家/的/照片/吗','Друг показывает стопку снимков. Спроси, его ли семьи один из них.','Do‘sting bir nechta surat ko‘rsatyapti. Bittasi u aytgan yigitning oilasinikimi, so‘ra.','Это фотография его семьи?','Bu uning oilasining suratimi?',familyOrder),
    ],
    write: [
      write('我哥哥是大夫/我的哥哥是大夫','Рассказываешь, кем работает старший брат.','Akangning kasbi haqida gapiryapsan.','Мой старший брат врач.','Akam shifokor.',familyOrder),
      write('她妈妈不是老师/她的妈妈不是老师','Собеседник по ошибке решил, что мать одноклассницы преподаёт.','Suhbatdoshing sinfdosh qizning onasi o‘qituvchi deb adashdi.','Её мама не преподаватель.','Uning onasi o‘qituvchi emas.',familyOrder),
      write('你家有几口人/你的家有几口人','Познакомился с соседом и хочешь узнать о его семье.','Qo‘shni bilan tanishding va oilasi haqida bilmoqchisan.','Сколько человек в твоей семье?','Oilangda necha kishi bor?',familyOrder),
      write('我爸爸是老师/我的爸爸是老师/我妈妈是老师/我的妈妈是老师/我哥哥是老师/我的哥哥是老师/我姐姐是老师/我的姐姐是老师/我弟弟是老师/我的弟弟是老师/我妹妹是老师/我的妹妹是老师','В учебном диалоге выбери одного из выученных близких родственников.','O‘quv suhbatida o‘tilgan yaqin qarindoshlardan birini tanla.','Скажи, что этот родственник преподаёт.','Shu qarindoshing o‘qituvchi ekanini ayt.',familyOrder),
      write('这是我妈妈的书/这是我的妈妈的书/这本书是我妈妈的/这本书是我的妈妈的','Нашёл книгу и знаешь, что она принадлежит маме.','Kitob topding va onangniki ekanini bilasan.','Это книга моей мамы.','Bu onamning kitobi.',familyOrder),
      write('他哥哥也工作/他的哥哥也工作','Один из братьев уже работает. Напиши про второго.','Aka-ukalardan biri ishlaydi. Ikkinchisi haqida yoz.','Его старший брат тоже работает.','Uning akasi ham ishlaydi.',familyOrder),
      write('我爸爸和我妈妈是老师/我爸爸和妈妈是老师/我的爸爸和妈妈是老师','Представляешь родителей вместе.','Ota-onangni birga tanishtiryapsan.','Мои папа и мама преподаватели.','Otam va onam o‘qituvchilar.',familyOrder),
      write('您弟弟是学生吗/您的弟弟是学生吗','Вежливо уточняешь, учится ли младший брат собеседника.','Suhbatdoshingning ukasi o‘qishini odob bilan aniqlashtiryapsan.','Ваш младший брат студент?','Ukangiz talabami?',familyOrder),
    ],
  },
  'numbers-small': {
    pick: [
      numberChoice(10,'我们班有','个男生'),
      numberChoice(11,'她有','张照片',['她有十二张照片。','我有九本书。','我们班有二十个同学。']),
      numberChoice(23,'他们有','支笔'),
      numberChoice(30,'我们班有','个学生',['我们班有二十二个学生。','他有十三张地图。','她们有五十本词典。']),
      numberChoice(47,'他有','本书'),
      numberChoice(58,'我有','本词典',['我有十八本词典。','她有二十支笔。','他们有七十个本子。']),
      numberChoice(69,'我们有','张地图'),
      numberChoice(90,'她们有','张照片',['她们有四十张照片。','我有六十九张地图。','我们班有十六个女生。']),
    ],
    build: [
      numberExercise('build',12,['你们班','有'],['个','学生'],'Сверяешь численность второй группы.','Ikkinchi guruhdagi talabalar sonini tekshiryapsan.','В вашей группе 12 студентов.','Guruhingizda 12 nafar talaba bor.'),
      numberExercise('build',16,['我','有'],['本','书'],'После распаковки посчитал книги.','O‘ramni ochib, kitoblarni sanading.','У меня 16 книг.','Menda 16 ta kitob bor.'),
      numberExercise('build',21,['我们班','有'],['个','女生'],'Нужна подпись к статистике по учебной группе.','O‘quv guruhi statistikasiga izoh kerak.','В нашей группе 21 студентка.','Guruhimizda 21 nafar talaba qiz bor.'),
      numberExercise('build',34,['她','有'],['张','照片'],'Архивистка сообщает, сколько снимков осталось у коллеги.','Arxivchi hamkasbida nechta surat qolganini ma’lum qilyapti.','У неё 34 фотографии.','Unda 34 ta surat bor.'),
      numberExercise('build',42,['他们','有'],['张','地图'],'Записываешь, сколько карт принесли волонтёры.','Ko‘ngillilar nechta xarita olib kelganini yozyapsan.','У них 42 карты.','Ularda 42 ta xarita bor.'),
      numberExercise('build',50,['我们','有'],['支','笔'],'Готовите ручки к общему диктанту.','Umumiy diktant uchun ruchka tayyorlayapsiz.','У нас 50 ручек.','Bizda 50 ta ruchka bor.'),
      numberExercise('build',74,['他','有'],['本','词典'],'Сотрудник проверил стопки словарей для выставки.','Xodim ko‘rgazma uchun lug‘at uyumlarini tekshirdi.','У него 74 словаря.','Unda 74 ta lug‘at bor.'),
      numberExercise('build',96,['她们','有'],['个','本子'],'Две сотрудницы собирают наборы тетрадей.','Ikki xodima daftar to‘plamlarini yig‘yapti.','У них 96 тетрадей.','Ularda 96 ta daftar bor.'),
    ],
    write: [
      numberExercise('write',13,['你','有'],['张','照片'],'Ты проверил папку фотографий друга. Обращайся к нему на «ты».','Do‘stingning suratlar jildini tekshirding. Unga «sen» deb murojaat qil.','У тебя 13 фотографий.','Senda 13 ta surat bor.'),
      numberExercise('write',19,['你们班','有'],['个','同学'],'Уточняешь размер группы для совместной встречи.','Birgalikdagi uchrashuv uchun guruh hajmini aniqlayapsan.','В вашей группе 19 однокурсников.','Guruhingizda 19 nafar kursdosh bor.'),
      numberExercise('write',27,['我','有'],['支','笔'],'Ты отвечаешь за раздачу письменных принадлежностей.','Yozuv qurollarini tarqatishga javobgarsan.','У меня 27 ручек.','Menda 27 ta ruchka bor.'),
      numberExercise('write',40,['我们','有'],['张','地图'],'Составляете короткую опись материалов для мероприятия.','Tadbir uchun materiallarning qisqa ro‘yxatini tuzyapsiz.','У нас 40 карт.','Bizda 40 ta xarita bor.'),
      numberExercise('write',55,['她','有'],['本','书'],'В её коллекции посчитали книги.','Uning to‘plamidagi kitoblarni sanashdi.','У неё 55 книг.','Unda 55 ta kitob bor.'),
      numberExercise('write',63,['他们','有'],['个','本子'],'Команда принесла тетради с другого этажа.','Jamoa boshqa qavatdan daftarlar olib keldi.','У них 63 тетради.','Ularda 63 ta daftar bor.'),
      numberExercise('write',82,['他','有'],['本','词典'],'Библиотекарь уточняет объём фонда у коллеги.','Kutubxonachi hamkasbida nechta lug‘at borligini aniqlashtirdi.','У него 82 словаря.','Unda 82 ta lug‘at bor.'),
      numberExercise('write',99,['我们班','有'],['个','学生'],'При регистрации нужно указать итоговое число учеников вашей группы.','Ro‘yxatdan o‘tishda guruhingizdagi talabalarning umumiy sonini yozish kerak.','В нашей группе 99 студентов.','Guruhimizda 99 nafar talaba bor.'),
    ],
  },
  'how-many': {
    pick: [
      pick('你们班有多少学生？/你们班有学生多少吗？/你们班有多少多少学生？/你们班有多少是学生？',many),
      odd('你有本几词典？/你有几本词典？/他有多少支笔？/你们班有多少学生？','你有几本词典？',howFew),
      pick('她有几张照片？/她几有张照片？/她有几照片张？/她有张几照片？',howFew),
      odd('我们班有多少男生吗？/你有多少本书？/她家有几口人？/你们班有多少女生？','我们班有多少男生？',openQuestion),
      pick('你有多少朋友？/你有多少多少朋友？/你多少有是朋友？/你有多少是朋友？',many),
      odd('你家有口几人？/我们班有多少同学？/他们有几张地图？/你有多少个本子？','你家有几口人？',howFew),
      pick('他有多少张地图？/他有多少张张地图？/他有多少的吗地图？/他有多少张地图有？',many),
      odd('她有多少词典是？/她有多少本词典？/你们班有多少学生？/你有几支笔？','她有多少词典？',many),
    ],
    build: [
      build('你/有/几/支/笔','У товарища на столе несколько ручек. Уточни число.','Do‘stingning stolida bir nechta ruchka bor. Sonini aniqlashtir.','Сколько у тебя ручек?','Senda nechta ruchka bor?',howFew),
      build('他们/有/多少/本/书','Проверяешь количество книг большой группы.','Katta guruhdagi kitoblar sonini tekshiryapsan.','Сколько у них книг?','Ularda nechta kitob bor?',many),
      build('他们家/有/几/口/人','Нужно указать размер одной семьи в анкете.','Anketada bir oiladagi kishilar sonini ko‘rsatish kerak.','Сколько человек в их семье?','Ularning oilasida necha kishi bor?',howFew),
      build('你们班/有/多少/女生','Составляешь список всех студенток другого класса.','Boshqa sinfdagi barcha qizlar ro‘yxatini tuzyapsan.','Сколько девушек в вашем классе?','Sinfingizda nechta qiz bor?',many),
      build('你/有/几/张/地图','Перед маршрутом выясняешь, сколько карт лежит у товарища.','Yo‘lga chiqishdan oldin do‘stingda nechta xarita borligini so‘rayapsan.','Сколько карт у тебя?','Senda nechta xarita bor?',howFew),
      build('她/有/多少/朋友','Знакомая упомянула много друзей. Спроси про их число.','Tanishing ko‘p do‘stlari haqida gapirdi. Ularning sonini so‘ra.','Сколько у неё друзей?','Uning nechta do‘sti bor?',many),
      build('他/有/几/个/本子','У соседа несколько тетрадей. Уточни, сколько.','Yoningdagi o‘quvchida bir nechta daftar bor. Nechtaligini so‘ra.','Сколько тетрадей у него?','Unda nechta daftar bor?',howFew),
      build('你们班/有/多少/中国人','Вы составляете статистику по странам для класса.','Sinf uchun mamlakatlar bo‘yicha statistika tuzyapsiz.','Сколько китайцев в вашем классе?','Sinfingizda nechta xitoylik bor?',many),
    ],
    write: [
      write('你有几本词典','Кажется, собеседник принёс два или три словаря.','Suhbatdoshing ikki yoki uchta lug‘at olib kelganga o‘xshaydi.','Сколько у тебя словарей?','Senda nechta lug‘at bor?',howFew,'几'),
      write('我们班有多少同学/我们班有多少个同学','Нужно записать общую численность своего большого класса.','Katta sinfingizdagi o‘quvchilarning umumiy sonini yozish kerak.','Сколько учеников в нашем классе?','Sinfimizda nechta o‘quvchi bor?',many,'多少'),
      write('你有几张照片/你有多少张照片/你有多少照片','Архивист просит узнать, сколько фотографий у собеседника. Размер коллекции неизвестен.','Arxivchi suhbatdoshingda nechta surat borligini so‘rashni iltimos qildi. To‘plam hajmi noma’lum.','Сколько у тебя фотографий?','Senda nechta surat bor?',many),
      write('你家有几口人/你的家有几口人/你家有多少口人/你的家有多少口人/你家有多少人/你的家有多少人','За семейным столом знакомишься с новым человеком.','Oilaviy dasturxonda yangi kishi bilan tanishyapsan.','Сколько человек в твоей семье?','Oilangda necha kishi bor?',howFew),
      write('你们有多少本书/你们有多少书','Обращаешься к группе, которая собрала большую коробку книг.','Katta quti kitob yig‘gan guruhga murojaat qilyapsan.','Сколько у вас книг?','Sizlarda nechta kitob bor?',many,'多少'),
      write('您有几支笔','Экзаменатор достал несколько ручек. Вежливо уточни, сколько.','Imtihon oluvchi bir nechta ruchka chiqardi. Nechtaligini odob bilan so‘ra.','Сколько у вас ручек?','Sizda nechta ruchka bor?',howFew,'几'),
      write('她有多少个本子/她有多少本本子/她有多少本子','Ведёшь опись тетрадей на складе. Уточни количество у коллеги.','Ombordagi daftarlar ro‘yxatini tuzyapsan. Hamkasbingda nechta borligini so‘ra.','Сколько тетрадей у неё?','Unda nechta daftar bor?',many,'多少'),
      write('你们有几张地图/你们有多少张地图/你们有多少地图','Организатор собирает карты у нескольких участников.','Tashkilotchi bir nechta ishtirokchidan xaritalarni yig‘yapti.','Сколько у вас карт?','Sizlarda nechta xarita bor?',many),
    ],
  },
};
