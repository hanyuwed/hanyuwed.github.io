import { cardExamples } from './card-examples.js?v=3';
import { romaji } from './kana.js';

// Vocabulary aligned to units 1–10 of Minna no Nihongo Shokyu I (2nd ed.).
export const units = [
  ['私','Знакомство и профессии','Tanishuv va kasblar'],
  ['本','Предметы и принадлежность','Buyumlar va egalik'],
  ['店','Места, этажи и цены','Joylar, qavatlar va narxlar'],
  ['時','Время и расписание','Vaqt va jadval'],
  ['駅','Поездки и транспорт','Safar va transport'],
  ['食','Еда и повседневные действия','Ovqat va kundalik ishlar'],
  ['手','Инструменты, подарки и обмен','Asboblar, sovg‘alar va almashuv'],
  ['山','Прилагательные и описания','Sifatlar va tavsif'],
  ['楽','Предпочтения и умения','Qiziqishlar va ko‘nikmalar'],
  ['家','Что где находится','Narsalarning joylashuvi']
];

// Japanese surface form, kana reading, Russian and Uzbek meanings.
const vocabulary = [
`私|わたし|я|men
学生|がくせい|студент|talaba
先生|せんせい|преподаватель / учитель (о другом человеке)|ustoz / o‘qituvchi (boshqa kishi haqida)
教師|きょうし|учитель / преподаватель (название профессии)|o‘qituvchi (kasb nomi)
会社員|かいしゃいん|служащий компании|kompaniya xodimi
医者|いしゃ|врач|shifokor
研究者|けんきゅうしゃ|исследователь|tadqiqotchi
大学|だいがく|университет|universitet
病院|びょういん|больница|shifoxona
日本|にほん|Япония|Yaponiya
中国|ちゅうごく|Китай|Xitoy
韓国|かんこく|Южная Корея|Janubiy Koreya
インド|いんど|Индия|Hindiston
何歳|なんさい|сколько лет|necha yosh
初めまして|はじめまして|приятно познакомиться|tanishganimdan xursandman
あなた|あなた|вы / ты|siz / sen
あの人|あのひと|тот человек|anavi odam
どなた|どなた|кто (вежливо)|kim (odobli)
銀行員|ぎんこういん|банковский служащий|bank xodimi
社員|しゃいん|работник фирмы|firma xodimi
あの方|あのかた|тот человек (вежливо)|anavi kishi (odobli)
さん|さん|вежливое обращение после имени|ismdan keyingi odobli murojaat
ちゃん|ちゃん|ласкательный суффикс имени|ismning erkalash qo‘shimchasi
人|じん|суффикс национальности|millatni bildiruvchi qo‘shimcha
誰|だれ|кто|kim
歳|さい|лет (о возрасте)|yosh (yoshni aytishda)
おいくつ|おいくつ|сколько вам лет (вежливо)|yoshingiz nechada (odobli)
はい|はい|да|ha
いいえ|いいえ|нет|yo‘q
から来ました|からきました|приехал из…|…dan keldim
どうぞよろしくお願いします|どうぞよろしくおねがいします|рад знакомству, надеюсь на добрые отношения|tanishganimdan xursandman, yaxshi munosabatda bo‘laylik
失礼ですが|しつれいですが|простите, но…|kechirasiz, ammo…
お名前は|おなまえは|как вас зовут?|ismingiz nima?
こちらは～さんです|こちらはさんです|познакомьтесь, это господин или госпожа…|tanishing, bu janob yoki xonim…
アメリカ|あめりか|США / Америка|AQSH / Amerika
イギリス|いぎりす|Великобритания|Buyuk Britaniya
インドネシア|いんどねしあ|Индонезия|Indoneziya
タイ|たい|Таиланд|Tailand
ドイツ|どいつ|Германия|Germaniya
ブラジル|ぶらじる|Бразилия|Braziliya
IMC|あいえむしー|IMC, название компании|IMC kompaniyasi
パワー電気|ぱわーでんき|Power Denki, название компании|Power Denki kompaniyasi
ブラジルエアー|ぶらじるえあー|Brazil Air, название авиакомпании|Brazil Air aviakompaniyasi
AKC|えーけーしー|AKC, название исследовательского центра|AKC tadqiqot markazi
神戸病院|こうべびょういん|больница Кобэ|Kobe shifoxonasi
さくら大学|さくらだいがく|университет Сакура|Sakura universiteti
富士大学|ふじだいがく|университет Фудзи|Fuji universiteti`,
`本|ほん|книга|kitob
辞書|じしょ|словарь|lug‘at
雑誌|ざっし|журнал|jurnal
新聞|しんぶん|газета|gazeta
ノート|のーと|тетрадь|daftar
名刺|めいし|визитная карточка / визитка|tashrif qog‘ozi / vizitka
鉛筆|えんぴつ|карандаш|qalam
鍵|かぎ|ключ|kalit
時計|とけい|часы|soat
傘|かさ|зонт|soyabon
かばん|かばん|сумка|sumka
机|つくえ|письменный стол|yozuv stoli
椅子|いす|стул|stul
日本語|にほんご|японский язык|yapon tili
英語|えいご|английский язык|ingliz tili
これ|これ|это (рядом с говорящим)|bu (so‘zlovchi yonidagi narsa)
それ|それ|это (рядом с собеседником)|u (suhbatdosh yonidagi narsa)
あれ|あれ|вон то (вдали от обоих)|anavi (ikkisidan uzoqdagi narsa)
ボールペン|ぼーるぺん|шариковая ручка|sharikli ruchka
車|くるま|автомобиль|avtomobil
カメラ|かめら|фотоаппарат|fotoapparat
テレビ|てれび|телевизор|televizor
コーヒー|こーひー|кофе|qahva
この|この|этот (у говорящего)|bu (so‘zlovchi yonidagi)
その|その|этот или тот (у собеседника)|u (suhbatdosh yonidagi)
あの|あの|вон тот (вдали от обоих)|anavi (ikkisidan uzoqdagi)
手帳|てちょう|ежедневник / блокнот|kundalik daftar / yon daftarcha
カード|かーど|карта / карточка|karta / kartochka
シャープペンシル|しゃーぷぺんしる|механический карандаш|mexanik qalam
CD|しーでぃー|компакт-диск|kompakt disk
ラジオ|らじお|радио|radio
コンピューター|こんぴゅーたー|компьютер|kompyuter
チョコレート|ちょこれーと|шоколад|shokolad
お土産|おみやげ|сувенир / гостинец|esdalik sovg‘asi
語|ご|язык (суффикс после названия страны)|til (mamlakat nomidan keyingi qo‘shimcha)
何|なん|что? (чтение в 何ですか)|nima? (何ですか dagi o‘qilishi)
そう|そう|так / таким образом|shunday
あのう|あのう|гм… / простите… (чтобы начать разговор)|haligi… (gap boshlaganda)
えっ|えっ|что? / правда? (от удивления)|nima? / rostdanmi? (hayratda)
どうぞ|どうぞ|пожалуйста (когда что-то предлагаешь)|marhamat
どうもありがとうございます|どうもありがとうございます|большое спасибо|katta rahmat
そうですか|そうですか|вот как / понятно|shunaqami / tushunarli
違います|ちがいます|это другое / это неверно|boshqa / bu noto‘g‘ri
あ|あ|а! (лёгкое удивление)|a! (yengil hayrat)
これからお世話になります|これからおせわになります|надеюсь на вашу поддержку|yordamingizga umid qilaman
こちらこそよろしくお願いします|こちらこそよろしくおねがいします|мне тоже очень приятно|men ham tanishganimdan xursandman`,
`ここ|ここ|здесь|bu yerda
そこ|そこ|там (у собеседника)|u yerda (suhbatdosh yonida)
あそこ|あそこ|вон там|ana u yerda
どこ|どこ|где|qayerda
教室|きょうしつ|классная комната / аудитория|sinf xonasi / auditoriya
食堂|しょくどう|столовая|oshxona
事務所|じむしょ|офис|idora / ofis
受付|うけつけ|стойка регистрации|qabulxona
階段|かいだん|лестница|zina
エレベーター|えれべーたー|лифт|lift
地下|ちか|подземный этаж|yerosti qavati
売り場|うりば|отдел магазина|do‘kon bo‘limi
靴|くつ|обувь|poyabzal
百|ひゃく|сто|yuz
千|せん|тысяча|ming
円|えん|иена|iyena
いくら|いくら|сколько стоит|narxi qancha
こちら|こちら|здесь / сюда / эта сторона|bu yerda / bu tomonga / bu tomon
そちら|そちら|там / туда (у собеседника)|u yerda / u tomonga (suhbatdosh yonida)
あちら|あちら|вон там / в ту сторону (вдали)|ana u yerda / ana u tomonga
どちら|どちら|где / куда (вежливо)|qayerda / qayerga (odobli)
会議室|かいぎしつ|переговорная / зал заседаний|majlis xonasi
電話|でんわ|телефон|telefon
ロビー|ろびー|вестибюль / холл|foye / dahliz
部屋|へや|комната|xona
トイレ|といれ|туалет|hojatxona
お手洗い|おてあらい|уборная (вежливо)|hojatxona (odobli)
エスカレーター|えすかれーたー|эскалатор|eskalator
自動販売機|じどうはんばいき|торговый автомат|savdo avtomati
お国|おくに|ваша страна (вежливо)|mamlakatingiz (odobli)
会社|かいしゃ|компания|kompaniya
うち|うち|дом (свой)|uy (o‘z uyi)
ネクタイ|ねくたい|галстук|galstuk
ワイン|わいん|вино|vino
階|かい|этаж (после числа)|qavat (sondan keyin)
何階|なんがい|какой этаж?|nechanchi qavat?
万|まん|десять тысяч|o‘n ming
すみません|すみません|извините|kechirasiz
どうも|どうも|спасибо (кратко)|rahmat
いらっしゃいませ|いらっしゃいませ|добро пожаловать (в магазине)|xush kelibsiz (do‘konda)
見せてください|みせてください|покажите, пожалуйста|iltimos, ko‘rsating
じゃ|じゃ|тогда / ну что ж|unda / xo‘sh
ください|ください|дайте, пожалуйста|iltimos, bering
イタリア|いたりあ|Италия|Italiya
スイス|すいす|Швейцария|Shveytsariya
フランス|ふらんす|Франция|Fransiya
ジャカルタ|じゃかるた|Джакарта|Jakarta
バンコク|ばんこく|Бангкок|Bangkok
ベルリン|べるりん|Берлин|Berlin
新大阪|しんおおさか|станция Син-Осака|Shin-Osaka bekati`,
`起きます|おきます|вставать / просыпаться|uyg‘onmoq / turmoq
寝ます|ねます|ложиться спать|uxlashga yotmoq
働きます|はたらきます|работать|ishlamoq
休みます|やすみます|отдыхать|dam olmoq
勉強します|べんきょうします|учиться / заниматься|o‘qimoq / shug‘ullanmoq
終わります|おわります|заканчиваться|tugamoq
銀行|ぎんこう|банк|bank
郵便局|ゆうびんきょく|почта / почтовое отделение|pochta bo‘limi
図書館|としょかん|библиотека|kutubxona
今|いま|сейчас|hozir
午前|ごぜん|до полудня|tushdan oldin
午後|ごご|после полудня|tushdan keyin
半|はん|половина|yarim
昨日|きのう|вчера|kecha
今日|きょう|сегодня|bugun
明日|あした|завтра|ertaga
毎日|まいにち|каждый день|har kuni
月曜日|げつようび|понедельник|dushanba
金曜日|きんようび|пятница|juma
土曜日|どようび|суббота|shanba
日曜日|にちようび|воскресенье|yakshanba
一昨日|おととい|позавчера|kechadan oldingi kun / ikki kun oldin
明後日|あさって|послезавтра|indin
昼休み|ひるやすみ|обеденный перерыв|tushlik tanaffusi
デパート|でぱーと|универмаг|univermag
美術館|びじゅつかん|художественный музей|san’at muzeyi
時|じ|час (на часах)|soat (vaqt aytilganda)
分|ふん|минута|daqiqa
何時|なんじ|который час? / во сколько?|soat necha? / soat nechada?
何分|なんぷん|сколько минут?|necha daqiqa?
朝|あさ|утро|ertalab
昼|ひる|день / полдень|kunduz / tush payti
晩|ばん|вечер|kechqurun
夜|よる|ночь / поздний вечер|tun / kech oqshom
今朝|けさ|сегодня утром|bugun ertalab
今晩|こんばん|сегодня вечером|bugun kechqurun
休み|やすみ|отдых / выходной|dam olish / dam olish kuni
試験|しけん|экзамен|imtihon
会議|かいぎ|совещание / собрание|yig‘ilish
映画|えいが|фильм / кино|film / kino
毎朝|まいあさ|каждое утро|har kuni ertalab
毎晩|まいばん|каждый вечер|har kuni kechqurun
火曜日|かようび|вторник|seshanba
水曜日|すいようび|среда|chorshanba
木曜日|もくようび|четверг|payshanba
何曜日|なんようび|какой день недели?|haftaning qaysi kuni?
から|から|с / начиная с|…dan boshlab
まで|まで|до / вплоть до|…gacha
と|と|и (между существительными)|va (otlarni bog‘laydi)
大変ですね|たいへんですね|как тяжело / сочувствую|juda qiyin ekan
番号|ばんごう|номер|raqam
何番|なんばん|какой номер?|nechanchi raqam?
そちら|そちら|у вас / на вашей стороне|siz tomonda / sizlarda
ニューヨーク|にゅーよーく|Нью-Йорк|Nyu-York
北京|ぺきん|Пекин|Pekin
ロサンゼルス|ろさんぜるす|Лос-Анджелес|Los-Anjeles
ロンドン|ろんどん|Лондон|London
あすか|あすか|Асука, название ресторана|Asuka restorani
アップル銀行|あっぷるぎんこう|банк Apple|Apple banki
みどり図書館|みどりとしょかん|библиотека Мидори|Midori kutubxonasi
やまと美術館|やまとびじゅつかん|музей искусств Ямато|Yamato san’at muzeyi`,
`行きます|いきます|идти / ехать|bormoq
来ます|きます|приходить / приезжать|kelmoq
帰ります|かえります|возвращаться|qaytmoq
学校|がっこう|школа|maktab
駅|えき|станция / вокзал|bekat / vokzal
飛行機|ひこうき|самолёт|samolyot
船|ふね|судно / корабль|kema
電車|でんしゃ|электропоезд / электричка|elektr poyezd
地下鉄|ちかてつ|метро|metro
バス|ばす|автобус|avtobus
自転車|じてんしゃ|велосипед|velosiped
歩いて|あるいて|пешком|piyoda
友達|ともだち|друг|do‘st
一人で|ひとりで|в одиночку / один|yolg‘iz / bir o‘zi
先週|せんしゅう|на прошлой неделе|o‘tgan hafta
来週|らいしゅう|на следующей неделе|kelasi hafta
誕生日|たんじょうび|день рождения|tug‘ilgan kun
四月|しがつ|апрель|aprel
二十日|はつか|двадцатое число / двадцать дней|yigirmanchi sana / yigirma kun
新幹線|しんかんせん|скоростной поезд синкансэн|Shinkansen tezyurar poyezdi
タクシー|たくしー|такси|taksi
家族|かぞく|семья|oila
今月|こんげつ|этот месяц|shu oy
去年|きょねん|прошлый год|o‘tgan yil
スーパー|すーぱー|супермаркет|supermarket
人|ひと|человек|odam / kishi
彼|かれ|он / парень|u (erkak) / yigit
彼女|かのじょ|она / девушка|u (ayol) / qiz
今週|こんしゅう|эта неделя|shu hafta
先月|せんげつ|прошлый месяц|o‘tgan oy
来月|らいげつ|следующий месяц|kelasi oy
今年|ことし|этот год|shu yil
来年|らいねん|следующий год|kelasi yil
年|ねん|год (после числа)|yil (sondan keyin)
何年|なんねん|какой год?|nechanchi yil?
月|がつ|месяц (номер в календаре; для длительности — か月, かげつ)|oy (taqvimda oy raqamidan keyin; davomiylik uchun — か月, かげつ)
何月|なんがつ|какой месяц?|nechanchi oy?
1日|ついたち|первое число месяца|oyning birinchi kuni
2日|ふつか|второе число / два дня|ikkinchi sana / ikki kun
3日|みっか|третье число / три дня|uchinchi sana / uch kun
4日|よっか|четвёртое число / четыре дня|to‘rtinchi sana / to‘rt kun
5日|いつか|пятое число / пять дней|beshinchi sana / besh kun
6日|むいか|шестое число / шесть дней|oltinchi sana / olti kun
7日|なのか|седьмое число / семь дней|yettinchi sana / yetti kun
8日|ようか|восьмое число / восемь дней|sakkizinchi sana / sakkiz kun
9日|ここのか|девятое число / девять дней|to‘qqizinchi sana / to‘qqiz kun
10日|とおか|десятое число / десять дней|o‘ninchi sana / o‘n kun
14日|じゅうよっか|четырнадцатое число / четырнадцать дней|o‘n to‘rtinchi sana / o‘n to‘rt kun
24日|にじゅうよっか|двадцать четвёртое число / двадцать четыре дня|yigirma to‘rtinchi sana / yigirma to‘rt kun
日|にち|число месяца / число дней (после числа)|sana / kunlar soni (sondan keyin)
何日|なんにち|какое число? / сколько дней?|nechanchi sana? / necha kun?
いつ|いつ|когда?|qachon?
そうですね|そうですね|да, верно / дайте подумать|ha, shunday / bir o‘ylab ko‘ray
どうもありがとうございました|どうもありがとうございました|большое спасибо за то, что сделали|qilgan ishingiz uchun katta rahmat
どういたしまして|どういたしまして|не за что|arzimaydi
番線|ばんせん|номер пути (на станции)|temiryo‘l izining raqami
次の|つぎの|следующий|keyingi
普通|ふつう|поезд со всеми остановками|hamma bekatda to‘xtaydigan poyezd
急行|きゅうこう|экспресс|ekspress poyezdi
特急|とっきゅう|скорый экспресс|tezkor ekspress
甲子園|こうしえん|Косиэн, район и станция|Koshien hududi va bekati
大阪城|おおさかじょう|Осакский замок|Osaka qal’asi`,
`食べます|たべます|есть|yemoq
飲みます|のみます|пить|ichmoq
読みます|よみます|читать|o‘qimoq
書きます|かきます|писать|yozmoq
聞きます|ききます|слушать / слышать|tinglamoq / eshitmoq
見ます|みます|смотреть / видеть|ko‘rmoq / tomosha qilmoq
買います|かいます|покупать|sotib olmoq
撮ります|とります|фотографировать|suratga olmoq
会います|あいます|встречаться|uchrashmoq
ご飯|ごはん|рис / еда|guruch / ovqat
卵|たまご|яйцо|tuxum
魚|さかな|рыба|baliq
野菜|やさい|овощи|sabzavotlar
水|みず|вода|suv
お茶|おちゃ|чай|choy
写真|しゃしん|фотография|surat
宿題|しゅくだい|домашнее задание|uy vazifasi
一緒に|いっしょに|вместе|birga
朝ご飯|あさごはん|завтрак|nonushta
昼ご飯|ひるごはん|обед|tushlik
晩ご飯|ばんごはん|ужин|kechki ovqat
肉|にく|мясо|go‘sht
果物|くだもの|фрукты|mevalar
牛乳|ぎゅうにゅう|молоко|sut
手紙|てがみ|письмо|xat
吸います|すいます|курить / вдыхать|chekmoq / ichga tortmoq
します|します|делать|qilmoq
パン|ぱん|хлеб|non
紅茶|こうちゃ|чёрный чай|qora choy
ミルク|みるく|молоко|sut
ジュース|じゅーす|сок|sharbat
ビール|びーる|пиво|pivo
お酒|おさけ|алкоголь / сакэ|spirtli ichimlik / sake
たばこ|たばこ|сигареты / табак|sigaret / tamaki
レポート|れぽーと|отчёт / доклад|hisobot / ma’ruza
ビデオ|びでお|видео|video
店|みせ|магазин / заведение|do‘kon
庭|にわ|сад / двор|bog‘ / hovli
テニス|てにす|теннис|tennis
サッカー|さっかー|футбол|futbol
お花見|おはなみ|любование цветущей сакурой|sakura gullarini tomosha qilish
何|なに|что? (чтение в 何を)|nima? (何を dagi o‘qilishi)
ちょっと|ちょっと|немного / на минутку|biroz / bir daqiqaga
いつも|いつも|всегда|doim
時々|ときどき|иногда|ba’zan
それから|それから|затем / после этого|keyin / shundan so‘ng
ええ|ええ|да (в разговоре)|ha (suhbatda)
いいですね|いいですね|отличная идея! / хорошо!|yaxshi fikr! / zo‘r!
分かりました|わかりました|понятно / я понял|tushunarli / tushundim
何ですか|なんですか|что такое? / да, слушаю?|nima gap? / ha, eshitaman?
じゃ、また明日|じゃ、またあした|ну, до завтра!|unda ertagacha!
メキシコ|めきしこ|Мексика|Meksika
大阪デパート|おおさかでぱーと|универмаг Осака|Osaka univermagi
つるや|つるや|Цуруя, название ресторана|Tsuruya restorani
フランス屋|ふらんすや|магазин Франсуя|Fransuya do‘koni
毎日屋|まいにちや|магазин Майничия|Mainichiya do‘koni`,
`切ります|きります|резать|kesmoq
送ります|おくります|отправлять|yubormoq
あげます|あげます|давать / дарить|bermoq / sovg‘a qilmoq
もらいます|もらいます|получать|olmoq / qabul qilmoq
貸します|かします|давать взаймы|qarzga bermoq
借ります|かります|брать взаймы|qarzga olmoq
教えます|おしえます|обучать|o‘rgatmoq
習います|ならいます|обучаться|o‘rganmoq
手|て|рука|qo‘l
箸|はし|палочки для еды|ovqat tayoqchalari
はさみ|はさみ|ножницы|qaychi
紙|かみ|бумага|qog‘oz
花|はな|цветок|gul
プレゼント|ぷれぜんと|подарок|sovg‘a
父|ちち|мой отец|otam
母|はは|моя мать|onam
もう|もう|уже|allaqachon
まだ|まだ|ещё / пока|hali
スプーン|すぷーん|ложка|qoshiq
ナイフ|ないふ|нож|pichoq
フォーク|ふぉーく|вилка|sanchqi
パソコン|ぱそこん|персональный компьютер|shaxsiy kompyuter
消しゴム|けしごむ|ластик|o‘chirg‘ich
荷物|にもつ|багаж|yuk
電話をかけます|でんわをかけます|звонить по телефону|telefon qilmoq
ケータイ|けーたい|мобильный телефон|mobil telefon
メール|めーる|электронное письмо|elektron xat
年賀状|ねんがじょう|новогодняя открытка|yangi yil tabriknomasi
パンチ|ぱんち|дырокол|teshgich
ホッチキス|ほっちきす|степлер|stepler
セロテープ|せろてーぷ|клейкая лента / скотч|yopishqoq lenta / skotch
シャツ|しゃつ|рубашка|ko‘ylak
お金|おかね|деньги|pul
切符|きっぷ|билет на транспорт|transport chiptasi
クリスマス|くりすます|Рождество|Rojdestvo
お父さん|おとうさん|отец (обращение или о чужом отце)|ota (murojaat yoki boshqaning otasi)
お母さん|おかあさん|мать (обращение или о чужой матери)|ona (murojaat yoki boshqaning onasi)
これから|これから|с этого момента / сейчас, в ближайшее время|bundan buyon / hozirdan
すてきですね|すてきですね|как здорово! / как красиво!|qanday ajoyib!
いらっしゃい|いらっしゃい|добро пожаловать (гостю)|xush kelibsiz (mehmonga)
どうぞお上がりください|どうぞおあがりください|проходите, пожалуйста|marhamat, ichkariga kiring
失礼します|しつれいします|прошу прощения (когда входишь или уходишь)|kechirasiz (kirishda yoki ketishda)
いかがですか|いかがですか|не желаете ли? / как вам?|xohlaysizmi? / sizga qanday?
いただきます|いただきます|формула благодарности перед едой (говорит тот, кто начинает есть)|ovqatni boshlashdan oldin aytiladigan minnatdorlik iborasi
ごちそうさまでした|ごちそうさまでした|спасибо за угощение (после еды)|taom uchun rahmat (ovqatdan keyin)
スペイン|すぺいん|Испания|Ispaniya`,
`きれい|きれい|красивый / чистый|chiroyli / toza
静か|しずか|тихий|tinch / sokin
にぎやか|にぎやか|оживлённый|gavjum
有名|ゆうめい|известный|mashhur
親切|しんせつ|добрый / отзывчивый|mehribon / yordamga tayyor
便利|べんり|удобный|qulay
大きい|おおきい|большой|katta
小さい|ちいさい|маленький|kichik
新しい|あたらしい|новый|yangi
古い|ふるい|старый (о вещи)|eski (buyum haqida)
暑い|あつい|жаркий (о погоде)|issiq (havo haqida)
寒い|さむい|холодный (о погоде)|sovuq (havo haqida)
おもしろい|おもしろい|интересный|qiziqarli
おいしい|おいしい|вкусный|mazali
忙しい|いそがしい|занятый|band
町|まち|город / городок|shahar / shaharcha
所|ところ|место|joy
山|やま|гора|tog‘
元気|げんき|здоровый / бодрый|sog‘lom / tetik
暇|ひま|свободный (о времени)|bo‘sh
難しい|むずかしい|трудный|qiyin
易しい|やさしい|лёгкий / простой|oson
高い|たかい|высокий / дорогой|baland / qimmat
安い|やすい|недорогой|arzon
楽しい|たのしい|весёлый / приятный|zavqli
白い|しろい|белый|oq
ハンサム|はんさむ|красивый (о мужчине)|kelishgan (erkak haqida)
すてき|すてき|чудесный / изящный|ajoyib / nafis
いい|いい|хороший|yaxshi
よい|よい|хороший (вариант いい)|yaxshi (いい ning varianti)
悪い|わるい|плохой|yomon
熱い|あつい|горячий на ощупь|qaynoq / issiq
冷たい|つめたい|холодный на ощупь|sovuq (tekkanda)
低い|ひくい|низкий|past
黒い|くろい|чёрный|qora
赤い|あかい|красный|qizil
青い|あおい|синий / голубой|ko‘k / moviy
桜|さくら|сакура|sakura
食べ物|たべもの|еда / продукты|yegulik / oziq-ovqat
寮|りょう|общежитие|yotoqxona
レストラン|れすとらん|ресторан|restoran
生活|せいかつ|жизнь / быт|hayot / turmush
お仕事|おしごと|работа (вежливо)|ish (odobli)
どう|どう|как?|qanday?
どんな|どんな|какой? / что за…?|qanday? / qanaqa?
とても|とても|очень|juda
あまり|あまり|не очень (с отрицанием)|unchalik emas (inkor bilan)
そして|そして|и ещё / и затем|va yana / va keyin
が|が|но (между частями предложения)|lekin (gap qismlari orasida)
お元気ですか|おげんきですか|как поживаете?|yaxshimisiz?
そうですね|そうですね|понятно / да, верно|tushunarli / ha, shunday
もう一杯いかがですか|もういっぱい いかがですか|не хотите ещё чашечку?|yana bir piyola ichasizmi?
けっこうです|けっこうです|спасибо, достаточно|rahmat, yetarli
もう～ですね|もうですね|уже…, правда?|allaqachon…, shundaymi?
そろそろ失礼します|そろそろしつれいします|мне пора идти|endi ketishim kerak
いいえ|いいえ|не за что (в ответ на благодарность)|arzimaydi (rahmatga javob)
またいらっしゃってください|またいらっしゃってください|приходите ещё|yana keling
上海|しゃんはい|Шанхай|Shanxay
金閣寺|きんかくじ|храм Кинкакудзи|Kinkakuji ibodatxonasi
奈良公園|ならこうえん|парк Нара|Nara bog‘i
富士山|ふじさん|гора Фудзи|Fuji tog‘i
七人の侍|しちにんのさむらい|«Семь самураев», фильм|«Yetti samuray» filmi`,
`分かります|わかります|понимать|tushunmoq
あります|あります|иметься / быть в наличии|bor bo‘lmoq / mavjud bo‘lmoq
好き|すき|любимый / нравиться|yoqtirmoq / sevimli
嫌い|きらい|нелюбимый / не нравиться|yoqtirmaslik
上手|じょうず|умелый / хорошо уметь|mohir / yaxshi uddalamoq
下手|へた|неумелый / плохо уметь|no‘noq / yomon uddalamoq
料理|りょうり|кулинария / блюдо|pazandalik / taom
スポーツ|すぽーつ|спорт|sport
音楽|おんがく|музыка|musiqa
歌|うた|песня|qo‘shiq
映画|えいが|фильм|film
漢字|かんじ|кандзи / иероглифы|kanji / iyerogliflar
ひらがな|ひらがな|хирагана|hiragana
カタカナ|かたかな|катакана|katakana
時間|じかん|время|vaqt
全然|ぜんぜん|совсем не|umuman (inkor bilan)
少し|すこし|немного|biroz
どうして|どうして|почему|nega
野球|やきゅう|бейсбол|beysbol
旅行|りょこう|путешествие|sayohat
字|じ|письменный знак / буква|yozuv belgisi / harf
ローマ字|ろーまじ|латиница|lotin yozuvi
約束|やくそく|договорённость / обещание|kelishuv / va’da
用事|ようじ|дело / поручение|ish / yumush
飲み物|のみもの|напиток|ichimlik
ダンス|だんす|танец|raqs
クラシック|くらしっく|классическая музыка|mumtoz musiqa
ジャズ|じゃず|джаз|jaz
コンサート|こんさーと|концерт|konsert
カラオケ|からおけ|караоке|karaoke
歌舞伎|かぶき|кабуки, жанр японского театра|kabuki, yapon teatr janri
絵|え|картина / рисунок|rasm / surat
細かいお金|こまかいおかね|мелочь / мелкие деньги|mayda pul
チケット|ちけっと|билет на мероприятие|tadbir chiptasi
アルバイト|あるばいと|подработка / работа с неполной занятостью|qo‘shimcha ish / to‘liq bo‘lmagan ish vaqtidagi ish
ご主人|ごしゅじん|муж собеседницы или другой женщины|suhbatdosh yoki boshqa ayolning eri
夫|おっと|мой муж|erim
主人|しゅじん|мой муж (вариант 夫)|erim (夫 ning varianti)
奥さん|おくさん|жена собеседника или другого человека|suhbatdosh yoki boshqa kishining xotini
妻|つま|моя жена|xotinim
家内|かない|моя жена (вариант 妻)|xotinim (妻 ning varianti)
子ども|こども|ребёнок|bola
よく|よく|хорошо / часто|yaxshi / tez-tez
だいたい|だいたい|примерно / в общих чертах|taxminan / umumiy qilib
たくさん|たくさん|много|ko‘p
早く|はやく|рано|erta
速く|はやく|быстро|tez
から|から|потому что / поскольку|chunki / sababli
貸してください|かしてください|одолжите, пожалуйста|iltimos, qarzga berib turing
いいですよ|いいですよ|да, пожалуйста / можно|ha, marhamat / mumkin
残念ですが|ざんねんですが|жаль, но…|afsuski…
ああ|ああ|а-а! / ах!|a-a! / oh!
一緒にいかがですか|いっしょにいかがですか|не хотите присоединиться?|birga bormaysizmi?
ちょっと…|ちょっと|боюсь, что не получится (мягкий отказ)|biroz qiyin… (muloyim rad javobi)
だめですか|だめですか|не получится? / нельзя?|iloji yo‘qmi? / mumkin emasmi?
また今度お願いします|またこんどおねがいします|давайте в другой раз|keyingi safar, iltimos`,
`います|います|находиться / быть (о живых)|bo‘lmoq (jonli mavjudot haqida)
いろいろ|いろいろ|разный / разнообразный|turli xil
男の人|おとこのひと|мужчина|erkak
女の人|おんなのひと|женщина|ayol
子供|こども|ребёнок|bola
犬|いぬ|собака|it
猫|ねこ|кот / кошка|mushuk
木|き|дерево|daraxt
箱|はこ|коробка|quti
冷蔵庫|れいぞうこ|холодильник|muzlatkich
棚|たな|полка|tokcha
公園|こうえん|парк|bog‘ / park
上|うえ|верх / сверху|tepa / ustida
下|した|низ / под|past / tagida
前|まえ|перед / впереди|oldida
後ろ|うしろ|позади / сзади|orqasida
中|なか|внутри|ichida
隣|となり|по соседству / рядом|yonida / qo‘shni
間|あいだ|между|orasida
近く|ちかく|поблизости|yaqinida
男の子|おとこのこ|мальчик|o‘g‘il bola
女の子|おんなのこ|девочка|qiz bola
電池|でんち|батарейка|batareya
ベッド|べっど|кровать|karavot
ドア|どあ|дверь|eshik
窓|まど|окно|deraza
喫茶店|きっさてん|кафе|kafe
乗り場|のりば|место посадки|transportga chiqish joyi
あります|あります|находиться / быть (о предметах)|bo‘lmoq (buyum haqida)
パンダ|ぱんだ|панда|panda
象|ぞう|слон|fil
物|もの|вещь / предмет|narsa / buyum
スイッチ|すいっち|выключатель|o‘chirgich
テーブル|てーぶる|стол|stol
ポスト|ぽすと|уличный почтовый ящик|ko‘chadagi pochta qutisi
ビル|びる|здание / многоэтажное здание|bino / ko‘p qavatli bino
ATM|えーてぃーえむ|банкомат|bankomat
コンビニ|こんびに|магазин товаров повседневного спроса|kundalik tovarlar do‘koni
屋|や|магазин (суффикс после товара)|do‘kon (tovar nomidan keyingi qo‘shimcha)
県|けん|префектура|prefektura
右|みぎ|правая сторона / справа|o‘ng tomon / o‘ngda
左|ひだり|левая сторона / слева|chap tomon / chapda
外|そと|снаружи / вне|tashqarida / tashqarisi
～や～など|やなど|например, … и …; и тому подобное|masalan, … va …; va boshqalar
どうもすみません|どうもすみません|большое спасибо за помощь / извините за беспокойство|yordamingiz uchun katta rahmat / bezovta qilganim uchun kechirasiz
ナンプラー|なんぷらー|тайский рыбный соус|tay baliq sousi
コーナー|こーなー|отдел / уголок|bo‘lim / burchak
一番下|いちばんした|в самом низу|eng pastda
東京ディズニーランド|とうきょうでぃずにーらんど|Токийский Диснейленд|Tokio Disneylendi
アジアストア|あじあすとあ|Asia Store, название магазина|Asia Store do‘koni`
];

const expressions = new Set([
  '初めまして','おいくつ','から来ました','どうぞよろしくお願いします','失礼ですが','お名前は','こちらは～さんです',
  'どうもありがとうございます','そうですか','違います','これからお世話になります','こちらこそよろしくお願いします',
  'すみません','いらっしゃいませ','見せてください','ください','大変ですね','そうですね','どうもありがとうございました',
  'どういたしまして','いいですね','分かりました','何ですか','じゃ、また明日','電話をかけます','すてきですね','いらっしゃい',
  'どうぞお上がりください','失礼します','いかがですか','いただきます','ごちそうさまでした','お元気ですか',
  'もう一杯いかがですか','けっこうです','もう～ですね','そろそろ失礼します','またいらっしゃってください',
  '貸してください','いいですよ','残念ですが','一緒にいかがですか','ちょっと…','だめですか','また今度お願いします',
  '～や～など','どうもすみません'
]);

const spellingAliases = {
  'どうぞよろしくお願いします': ['よろしくお願いします'],
  'どうもありがとうございます': ['ありがとうございます'],
  '階': ['がい'],
  '分': ['ぷん'],
  '～や～など': ['や'],
  '二十日': ['20日'],
  'お土産': ['土産'],
  'お国': ['国'],
  'お酒': ['酒','さけ'],
  '電話をかけます': ['かけます'],
  'お花見': ['花見'],
  'ごちそうさまでした': ['ごちそうさま'],
  'お仕事': ['仕事'],
  'どうもすみません': ['すみません']
};

const readingAudio = new Set(['何','人','時','分','階','月','日','歳','屋','語','年','IMC','AKC','CD','ATM']);

export const lessonVocabulary = vocabulary.flatMap((list, index) => list.split('\n').map((row, offset) => {
  const [word, reading, ru, uz] = row.split('|');
  const unit = index + 1;
  return {id: `ja-${unit}-${offset + 1}`, unit, forms: [word, ...(spellingAliases[word] || [])],
    reading, expression: expressions.has(word), example: cardExamples[index][offset], romanized: romaji(reading), spoken: word.includes('～') || /[0-9]/u.test(word) || readingAudio.has(word) ? reading : word, ru, uz};
}));

// Keep the original positions for saved progress and existing example notes.
const excludedCards = {
  1: ['IMC', 'AKC', 'パワー電気', 'ブラジルエアー', '神戸病院', 'さくら大学', '富士大学'],
  2: ['CD'],
  4: ['あすか', 'アップル銀行', 'みどり図書館', 'やまと美術館'],
  6: ['大阪デパート', 'つるや', 'フランス屋', '毎日屋'],
  10: ['ATM', 'アジアストア']
};

export const entries = lessonVocabulary.filter(entry => !excludedCards[entry.unit]?.includes(entry.forms[0]));
