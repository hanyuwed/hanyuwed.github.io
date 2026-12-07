// A percent sign marks a slot. Spaces identify lexical boundaries and are removed
// from displayed Japanese. The checks use these boundaries to catch late words.
export const additionalRows = new Map();

function group(id, pattern, values, answer, cue, choices) {
  const rows = additionalRows.get(id) || [];
  for (const [index, item] of values.entries()) {
    const slots = item.split('|');
    if (slots.length !== pattern.split('%').length - 1) {
      throw new Error(`Invalid Japanese exercise slots for ${id}: ${item}`);
    }
    let slot = 0;
    const tokens = pattern.replace(/%/gu, () => slots[slot++]).split(' ');
    const prompt = tokens.join('');
    const alternatives = index % 2 === 0 ? choices : [];
    rows.push([prompt, typeof answer === 'function' ? answer(slots) : answer, ...cue, alternatives, tokens]);
  }
  additionalRows.set(id, rows);
}

const affirm = ['Сделай предложение вежливым утверждением.', 'Gapni odobli tasdiq shakliga keltir.'];
const deny = ['Сделай вежливое отрицание.', 'Odobli inkor shaklini yoz.'];
const ask = ['Сделай вежливый вопрос.', 'Odobli so‘roq gap tuz.'];
const object = ['Отметь предмет действия, то есть прямое дополнение.', 'Vositasiz to‘ldiruvchini belgilovchi yuklamani yoz.'];
const destination = ['Укажи место назначения.', 'Boriladigan joyni belgilovchi yuklamani yoz.'];
const means = ['Отметь средство, которым выполняют действие.', 'Harakatni bajarish vositasini belgilovchi yuklamani yoz.'];
const location = ['Укажи место, где находится предмет или живое существо.', 'Narsa yoki jonzot turgan joyni belgila.'];

group('copula','私 は % ___ 。',
  ['医者','教師','銀行員','会社員','学生','社員'],'です',affirm,['ですか','じゃありません']);
group('copula','あの方 は % ___ 。',
  ['大学 の 教師','銀行員','会社員','病院 の 医者','学生','IMC の 社員'],
  ['じゃありません','ではありません'],deny,['です','ですか']);
group('copula','あなた は % です ___ 。',
  ['インド人','中国人','先生','銀行員','研究者','日本人'],'か',ask,['も','の']);

group('also-affiliation','あの人 ___ % です 。',
  ['学生','医者','会社員','研究者','銀行員','教師'],'も',
  ['О другом человеке уже сказали то же самое. Добавь «тоже».','Boshqa kishi haqida ham xuddi shu fikr aytilgan. «Ham» ma’nosini qo‘sh.'],['か','の']);
group('also-affiliation','あの方 は % ___ % です 。',
  ['神戸病院|医者','富士大学|教師','さくら大学|学生','AKC|研究者','パワー電気|社員','ブラジルエアー|社員'],
  'の',['Свяжи организацию с человеком, который там работает или учится.','Tashkilotni u yerda ishlaydigan yoki o‘qiydigan kishi bilan bog‘la.'],['か','も']);
group('also-affiliation','A ___ は % です 。',
  ['先生','医者','学生','アメリカ人','会社員','研究者'],'さん',
  ['A обозначает имя. Добавь к нему вежливое обращение.','A ism o‘rnida turibdi. Ismga odobli murojaat qo‘sh.'],['の','も']);

group('objects','___ は % です 。',
  ['雑誌','ノート','ラジオ','カード','チョコレート','コンピューター'],'これ',
  ['Предмет у говорящего. Замени его указательным словом.','Buyum so‘zlovchining yonida. Uning o‘rniga ko‘rsatish olmoshini yoz.'],['それ','この']);
group('objects','___ % は 私 の です 。',
  ['時計','シャープペンシル','カメラ','名刺','かばん','手帳'],'その',
  ['Предмет у собеседника. Вставь указательное слово перед названием предмета.','Buyum suhbatdoshning yonida. Buyum nomidan oldin ko‘rsatish so‘zini yoz.'],['この','それ']);
group('objects','___ % は 先生 の です 。',
  ['机','椅子','車','傘','テレビ','鉛筆'],'あの',
  ['Предмет далеко от обоих собеседников. Укажи на него перед существительным.','Buyum ikkala suhbatdoshdan uzoqda. Ot oldida uni ko‘rsatadigan so‘zni yoz.'],['その','あれ']);

group('possession','この % は 先生 ___ です 。',
  ['辞書','鉛筆','傘','時計','手帳','名刺','かばん'],'の',
  ['Скажи, что вещь принадлежит преподавателю. Название вещи уже известно.','Buyum ustozniki ekanini ayt. Buyumning nomi oldindan ma’lum.'],['も','か']);
group('possession','これは % ___ % です 。',
  ['英語|辞書','日本語|新聞','英語|雑誌','日本語|手帳','大学|カード','教師|名刺'],
  'の',['Свяжи два существительных, чтобы уточнить, какого типа предмет.','Buyumning turini aniqlash uchun ikkita otni bog‘la.'],['は','も']);
group('possession','___ % ですか 。',
  ['本','雑誌','新聞','時計','傘','ノート'],'誰の',
  ['Спроси, кому принадлежит названная вещь.','Aytilgan narsa kimniki ekanini so‘ra.'],['どなた','どなたは']);

group('answers-and-alternatives','これ は % ですか 。 はい 、 ___ 。',
  ['カメラ','コンピューター','テレビ','辞書','鉛筆','時計'],'そうです',
  ['Подтверди, что собеседник правильно назвал предмет.','Suhbatdosh buyumni to‘g‘ri aytganini tasdiqla.'],['そうですか','違います']);
group('answers-and-alternatives','% です ___ 、 % ですか 。',
  ['時計|カメラ','カード|名刺','本|ノート','日本語|英語','辞書|雑誌','車|テレビ'],
  'か',['Спроси, какой из двух вариантов правильный.','Ikki variantdan qaysi biri to‘g‘ri ekanini so‘ra.'],['も','の']);
group('answers-and-alternatives','これ は % ですか 。 いいえ 、 ___ 。',
  ['手帳','チョコレート','鉛筆','ラジオ','辞書','新聞'],'違います',
  ['Ответь, что собеседник ошибся.','Suhbatdosh adashganini ayt.'],['そうです','そうですか']);

group('places','% は ___ ですか 。',
  ['部屋','ロビー','会議室','食堂','トイレ','事務所'],['どこ','どちら'],
  ['Спроси, где находится названное место.','Aytilgan joy qayerdaligini so‘ra.'],['ここ','そこ']);
group('places','___ は % です 。',
  ['部屋','教室','ロビー','会議室','食堂','エレベーター'],['そこ','そちら'],
  ['Место рядом с собеседником. Укажи на него.','Joy suhbatdoshning yonida. Uni ko‘rsat.'],['ここ','あそこ']);
group('places','% は ___ です 。',
  ['事務所','エスカレーター','会議室','お手洗い','売り場','部屋'],'あちら',
  ['Покажи вежливо, что место находится вон там, вдали от вас обоих.','Joy ikkalangizdan uzoqda ekanini odob bilan ko‘rsat.'],['こちら','そちら']);

group('origin-price','これ は % ___ % です 。',
  ['ドイツ|時計','スイス|時計','イタリア|靴','フランス|ワイン','日本|車','中国|かばん'],
  'の',['Укажи, из какой страны вещь.','Buyum qaysi mamlakatdan ekanini ko‘rsat.'],['も','か']);
group('origin-price','この % は ___ ですか 。',
  ['時計','ノート','辞書','ワイン','ネクタイ','カメラ'],'いくら',
  ['Спроси цену.','Narxini so‘ra.'],['どこ','どちら']);
group('origin-price','その % は % ___ です 。',
  ['かばん|五千','靴|一万','時計|八千','ワイン|三千','ラジオ|六千','カメラ|二万'],
  '円',['Добавь название валюты к цене.','Narxga pul birligini qo‘sh.'],['階','万']);

group('clock-and-time','今 、 午前 % 時 ___ です 。',
  ['一','二','四','五','六','九'],'半',
  ['Сейчас указанное число часов и ещё тридцать минут. Впиши один кандзи.','Hozir ko‘rsatilgan soatdan o‘ttiz daqiqa o‘tgan. Bitta kanji yoz.'],['時','まで']);
group('clock-and-time','% 時 ___ % 。',
  ['一|休みます','二|勉強します','十|終わります','七|働きます','八|寝ます','九|起きます'],
  'に',['Отметь точное время действия.','Harakatning aniq vaqtini bildiruvchi yuklamani yoz.'],['と','の']);
group('clock-and-time','今 、 % 時 % ___ です 。',
  ['三|五','四|十','五|二十','九|四十','七|十五','八|四十五'],
  '分',['Добавь кандзи, который обозначает минуты.','Daqiqani bildiruvchi kanjini yoz.'],['時','半']);

group('verb-tense','毎朝 、 % ___ 。',
  ['起き','働き','勉強し','休み','寝'],'ます',
  ['Действие регулярно повторяется. Используй утвердительную непрошедшую форму.','Harakat muntazam takrorlanadi. O‘tgan bo‘lmagan zamonning tasdiq shaklini yoz.'],['ました','ません']);
group('verb-tense','昨日 、 % ___ 。',
  ['起き','寝','休み','働き','終わり'],'ました',
  ['Действие произошло вчера. Используй утвердительную форму прошедшего времени.','Harakat kecha sodir bo‘ldi. O‘tgan zamonning tasdiq shaklini yoz.'],['ます','ませんでした']);
group('verb-tense','明日 、 % ___ 。',
  ['起き','寝','働き','勉強し','休み'],'ません',
  ['Действие завтра не состоится. Используй отрицание.','Harakat ertaga bo‘lmaydi. Inkor shaklini yoz.'],['ます','ませんでした']);
group('verb-tense','おととい 、 % ___ 。',
  ['勉強し','働き','休み','寝','終わり'],'ませんでした',
  ['Действие позавчера не произошло. Используй отрицание прошедшего времени.','Harakat ikki kun oldin sodir bo‘lmadi. O‘tgan zamonning inkor shaklini yoz.'],['ません','ました']);

group('range','% は % 時 ___ % 時 まで です 。',
  ['図書館|十|五','郵便局|九|四','美術館|十|六','デパート|十一|八','銀行|八|四','事務所|九|六'],
  'から',['Отметь начальное время.','Boshlanish vaqtini belgila.'],['と','に']);
group('range','% から % ___ 働きます 。',
  ['月曜日|金曜日','火曜日|土曜日','水曜日|日曜日','午前 九 時|午後 三 時','午前 十 時|午後 五 時','朝|晩'],
  'まで',['Отметь последний день или время окончания работы.','Oxirgi kunni yoki ish tugaydigan vaqtni belgila.'],['から','と']);
group('range','休み は % ___ % です 。',
  ['月曜日|火曜日','火曜日|水曜日','水曜日|木曜日','木曜日|金曜日','金曜日|土曜日','金曜日|日曜日'],
  'と',['Перечисли два выходных.','Ikki dam olish kunini sanab o‘t.'],['から','まで']);

group('motion','% ___ % 。',
  ['駅|行きます','学校|帰ります','アメリカ|行きます','日本|来ます','図書館|行きます','デパート|行きます'],
  ['へ','に'],destination,['で','と']);
group('motion','% ___ 駅 へ 行きます 。',
  ['バス','タクシー','地下鉄','電車','自転車','新幹線'],'で',means,['に','と']);
group('motion','% ___ % へ 行きます 。',
  ['彼|学校','彼女|デパート','家族|新大阪','友達|大学','先生|美術館','あなた|図書館'],
  'と',['Отметь, с кем едут или идут.','Kim bilan borishini belgila.'],['へ','で']);

group('travel-questions','___ % へ % か 。',
  ['学校|行きます','日本|来ます','うち|帰ります','図書館|行きます','中国|行きます','ベルリン|行きます'],
  'いつ',['Спроси, когда состоится поездка или возвращение.','Safar yoki qaytish qachon bo‘lishini so‘ra.'],['どこ','何階']);
group('travel-questions','% 、 どこ へ ___ 行きませんでした 。',
  ['おととい','先週','先月','去年','昨日 の 朝','昨日 の 晩'],'も',
  ['Скажи, что никуда не ходили или не ездили.','Hech qayerga bormaganini ayt.'],['か','と']);
group('travel-questions','この % は % へ 行きます ___ 。',
  ['バス|駅','新幹線|新大阪','電車|甲子園','タクシー|デパート','船|日本','飛行機|フランス'],
  'よ',['Сообщи направление транспорта как новую информацию для собеседника.','Suhbatdoshga transport yo‘nalishini yangi ma’lumot sifatida ayt.'],['か','ね']);

group('object-and-action','% ___ % 。',
  ['パン|食べます','紅茶|飲みます','新聞|読みます','手紙|書きます','写真|撮ります','サッカー|します','映画|見ます','たばこ|吸います'],
  'を',object,['に','で']);
group('object-and-action','% ___ % を % 。',
  ['庭|写真|撮ります','うち|ビデオ|見ます','学校|昼ご飯|食べます','図書館|雑誌|読みます',
    '教室|手紙|書きます','食堂|お茶|飲みます','店|新聞|買います'],
  'で',['Отметь место, где происходит действие.','Harakat sodir bo‘ladigan joyni belgila.'],['を','へ']);
group('object-and-action','% 、 ___ を % か 。',
  ['毎朝|食べます','今日|飲みます','明日|読みます','今晩|見ます','来週|します','今朝|買いました'],
  ['何','なに'],['Спроси «что?». Впиши только вопросительное слово.','«Nima?» deb so‘ra. Faqat so‘roq so‘zini yoz.'],['いつ','どこ']);

group('invitations','一緒に % を % ___ 。',
  ['映画|見','テニス|し','お花見|し','昼ご飯|食べ','紅茶|飲み','写真|撮り','サッカー|し'],
  'ませんか',['Пригласи собеседника вопросом в вежливой отрицательной форме.','Odobli inkor so‘rog‘i bilan suhbatdoshni taklif qil.'],['ましたか','ましょう']);
group('invitations','ええ 、 % を % ___ 。',
  ['映画|見','紅茶|飲み','パン|食べ','テニス|し','写真|撮り','サッカー|し'],
  'ましょう',['Прими приглашение и предложи сделать это вместе.','Taklifni qabul qil va ishni birga bajarishni ayt.'],['ました','ません']);
group('invitations','次の % に % ___ 。',
  ['月曜日|会い','水曜日|会い','日曜日|お花見 を し','木曜日|映画 を 見','金曜日|図書館 へ 行き','土曜日|テニス を し'],
  'ましょう',['Предложи совместный план в утвердительной форме «давай».','Birgalikdagi rejani «keling» ma’nosida tasdiq shaklida taklif qil.'],['ました','ません']);

group('means','% ___ % を % 。',
  ['はさみ|紙|切ります','フォーク|肉|食べます','スプーン|卵|食べます','ナイフ|パン|切ります',
    'パソコン|メール|書きます','ボールペン|手紙|書きます','鉛筆|レポート|書きます'],
  'で',means,['に','を']);
group('means','% ___ % を % 。',
  ['日本語|メール|書きます','英語|手紙|書きます','日本語|新聞|読みます','英語|レポート|書きます',
    '英語|本|読みます','日本語|手紙|書きます'],
  'で',['Укажи язык действия.','Harakat qaysi tilda bajarilishini belgila.'],['を','と']);
group('means','___ で % を % か 。',
  ['メール|書きます','手紙|読みます','レポート|書きます','新聞|読みます','年賀状|書きます'],
  ['何語','なにご'],['Спроси, на каком языке выполняют действие.','Harakat qaysi tilda bajarilishini so‘ra.'],['何時','どこ']);

group('exchange','% ___ % を % 。',
  ['母|プレゼント|あげます','父|時計|あげます','先生|花|送ります','友達|辞書|貸します','学生|日本語|教えます','彼女|年賀状|送ります','彼|シャツ|あげます'],
  ([,,verb]) => verb === '送ります' ? ['に','へ'] : 'に',
  ['Отметь получателя вещи или знаний.','Narsa yoki bilimni qabul qiluvchini belgila.'],['から','を']);
group('exchange','% ___ % を % 。',
  ['友達|切符|もらいました','母|花|もらいました','先生|鉛筆|借りました','彼|はさみ|借りました','父|英語|習いました','彼女|チョコレート|もらいました'],
  ['に','から'],['Отметь, от кого получили вещь или знания.','Narsa yoki bilim kimdan olinganini belgila.'],['を','へ']);
group('exchange','% ___ % を もらいました 。',
  ['学校|本','大学|辞書','銀行|手帳','病院|カード','会社|メール'],
  'から',['Отметь организацию, от которой что-то получили.','Narsa qaysi tashkilotdan olinganini belgila.'],['に','を']);

group('already','___ % を % 。',
  ['手紙|書きました','昼ご飯|食べました','新聞|読みました','写真|撮りました','プレゼント|買いました','メール|送りました','レポート|書きました'],
  'もう',['Сообщи, что действие уже завершено.','Harakat allaqachon tugaganini ayt.'],['まだ','いつ']);
group('already','もう % を % か 。 いいえ 、 ___ です 。',
  ['宿題|しました','朝ご飯|食べました','新幹線 の 切符|買いました','メール|読みました','年賀状|送りました','新聞|読みました'],
  'まだ',['Ответь, что действие ещё не завершилось.','Harakat hali tugamaganini ayt.'],['もう','はい']);
group('already','もう % を % ___ か 。',
  ['昼ご飯|食べ','本|買い','手紙|書き','メール|送り','宿題|し','プレゼント|もらい'],
  'ました',['Спроси, завершилось ли действие к этому моменту.','Harakat shu paytgacha tugagan-tugamaganini so‘ra.'],['ます','ましょう']);

group('adjective-predicate','この % は % ___ 。',
  ['町|にぎやか','先生|親切','レストラン|有名','カメラ|便利','部屋|きれい','人|元気'],
  'です',['Поставь прилагательное на な в роль вежливого сказуемого.','な turidagi sifatni odobli kesim sifatida qo‘llang.'],['なです','くないです']);
group('adjective-predicate','この % は % ___ 。',
  ['本|古','部屋|小さ','時計|高','靴|安','魚|おいし','生活|忙し'],
  ['くないです','くありません'],['Сделай вежливое отрицание прилагательного на い.','い turidagi sifatning odobli inkor shaklini yoz.'],['じゃありません','いです']);
group('adjective-predicate','その % は % ___ 。',
  ['町|有名','レストラン|便利','先生|親切','部屋|静か','シャツ|すてき','教室|きれい'],
  ['じゃありません','ではありません','じゃないです','ではないです'],
  ['Сделай вежливое отрицание прилагательного на な.','な turidagi sifatning odobli inkor shaklini yoz.'],['です','くないです']);

group('adjective-modifier','% ___ % です 。',
  ['きれい|部屋','便利|カメラ','にぎやか|町','親切|先生','有名|レストラン','元気|人','すてき|シャツ'],
  'な',['Свяжи прилагательное на な со следующим существительным.','な turidagi sifatni keyingi ot bilan bog‘la.'],['の','に']);
group('adjective-modifier','それ は ___ % ですか 。',
  ['本','車','食べ物','町','カメラ','お仕事'],
  'どんな',['Спроси, что это за вещь или место, то есть какими свойствами оно обладает.','Bu narsa yoki joy qanday xususiyatlarga ega ekanini so‘ra.'],['どう','どこ']);
group('adjective-modifier','% は ___ ですか 。',
  ['日本 の 生活','お仕事','その 食べ物','大学 の 寮','フランス の ワイン','この レストラン'],
  'どう',['Спроси об общем впечатлении от уже названной вещи или места.','Aytilgan narsa yoki joy haqidagi umumiy taassurotni so‘ra.'],['どんな','いつ']);

group('degree-contrast','この % は ___ % です 。',
  ['レストラン|有名','本|おもしろい','靴|安い','町|にぎやか','生活|楽しい','部屋|きれい'],
  'とても',['Сильно подчеркни признак, добавив «очень».','«Juda» ma’nosini qo‘shib belgini kuchaytir.'],['あまり','まだ']);
group('degree-contrast','その % は ___ % 。',
  ['部屋|新しくないです','映画|おもしろくないです','靴|安くないです','魚|おいしくないです',
    '生活|忙しくないです','町|静かじゃありません'],
  'あまり',['Смягчи отрицание со значением «не очень».','Inkorni «unchalik emas» ma’nosi bilan yumshat.'],['とても','そして']);
group('degree-contrast','% です ___ 、 % です 。',
  ['古い|便利','忙しい|楽しい','高い|おいしい','小さい|きれい','古い|おもしろい','難しい|おもしろい'],
  'が',['Соедини высказывания как контраст или уступку.','Fikrlarni qarama-qarshilik yoki yon berish ma’nosida bog‘la.'],['と','を']);

group('preferences','私 は % ___ 好きです 。',
  ['スポーツ','野球','ダンス','クラシック','カラオケ','歌舞伎','旅行'],'が',
  ['Отметь то, что человеку нравится.','Kishi yoqtiradigan narsani belgila.'],['を','で']);
group('preferences','% ___ % 。',
  ['英語|分かります','漢字|分かります','野球|上手です','ダンス|下手です','歌|上手です','ひらがな|分かります'],
  'が',['Отметь предмет понимания или умения.','Tushuniladigan yoki uddalanadigan narsani belgila.'],['に','を']);
group('preferences','___ % が 好きですか 。',
  ['料理','スポーツ','映画','飲み物','食べ物','歌'],'どんな',
  ['Спроси, какой вид названной вещи нравится.','Aytilgan narsaning qaysi turi yoqishini so‘ra.'],['どう','いつ']);

group('extent','% が ___ 分かります 。',
  ['日本語','英語','ひらがな','カタカナ','ローマ字','漢字'],
  'だいたい',['Скажи, что понимаешь в общих чертах.','Umumiy mazmunini tushunishingni ayt.'],['たくさん','全然']);
group('extent','% が ___ あります 。',
  ['チケット','約束','用事','飲み物','食べ物','お金'],
  'たくさん',['Скажи, что этого много.','Bu narsa ko‘pligini ayt.'],['だいたい','全然']);
group('extent','% が ___ 分かりません 。',
  ['日本語','英語','ひらがな','カタカナ','ローマ字','その 字'],
  ['全然','ぜんぜん'],['Скажи, что совсем не понимаешь.','Umuman tushunmasligingni ayt.'],['少し','よく']);
group('extent','% が ___ 分かります 。',
  ['日本語','英語','ひらがな','カタカナ','漢字'],
  'よく',['Скажи, что хорошо понимаешь.','Yaxshi tushunishingni ayt.'],['全然','たくさん']);

group('reason','___ % か 。',
  ['旅行 に 行きません','野球 を しません','映画 を 見ません','早く 帰ります','学校 を 休みます','日本語 を 勉強します'],
  'どうして',['Спроси о причине действия или отказа.','Harakat yoki rad javobining sababini so‘ra.'],['いつ','どこ']);
group('reason','% ___ 、 % 。',
  ['約束 が あります|帰ります','用事 が あります|今日 は 働きません','チケット が ありません|コンサート へ 行きません',
   '細かいお金 が ありません|ジュース を 買いません','アルバイト が あります|早く 起きます','忙しいです|今日 は 会いません'],
  'から',['Свяжи причину с её следствием. Причина уже стоит перед пропуском.','Sababni natija bilan bog‘la. Sabab bo‘sh joydan oldin turibdi.'],['まで','と']);
group('reason','% か 。 % ___ 。',
  ['どうして 帰ります|用事 が あります','どうして 映画 を 見ません|時間 が ありません','どうして 日本語 を 勉強します|日本語 が 好きです',
   'どうして 早く 起きます|試験 が あります','どうして ジャズ を 聞きます|ジャズ が 好きです','どうして 行きません|約束 が あります'],
  'から',['Отметь ответ с причиной на вопрос «почему?».','«Nega?» savoliga berilgan javobda sababni bildir.'],['まで','か']);

group('existence','% に % が ___ 。',
  ['箱 の 中|電池','机 の 上|電話','棚 の 上|スイッチ','店 の 近く|ポスト','この ビル|ATM','公園|木'],
  'あります',['Сообщи о наличии предмета или растения.','Buyum yoki o‘simlik borligini ayt.'],['います','行きます']);
group('existence','% に % が ___ 。',
  ['庭|犬','公園|男の子','部屋|女の人','公園 の 外|子ども','椅子 の 下|猫','部屋 の 中|友達'],
  'います',['Сообщи, что здесь находится человек или животное.','Bu yerda odam yoki hayvon borligini ayt.'],['あります','行きます']);
group('existence','% は % ___ % 。',
  ['猫|ベッド の 下|います','電話|机 の 上|あります','女の子|公園|います','物|冷蔵庫 の 中|あります','男の人|喫茶店|います','コンビニ|学校 の 隣|あります'],
  'に',location,['を','で']);

group('position','% は % ___ % に % 。',
  ['本|棚|上|あります','犬|ドア|前|います','猫|テーブル|下|います','ポスト|銀行|前|あります','電池|箱|中|あります','ATM|コンビニ|中|あります'],
  'の',['Свяжи ориентир со словом, обозначающим положение.','Mo‘ljalni joylashuvni bildiruvchi so‘z bilan bog‘la.'],['や','と']);
group('position','% は % の ___ に % 。',
  ['本|机|あります','電話|棚|あります','新聞|テーブル|あります','電池|冷蔵庫|あります','猫|椅子|います','犬|箱|います'],
  ['上','うえ'],['Скажи, что это находится сверху, на названной поверхности.','Narsa aytilgan sirtning ustida ekanini ayt.'],['下','外']);
group('position','% と % の ___ に % 。',
  ['銀行|郵便局|ポスト が あります','公園|ビル|木 が あります','机|窓|猫 が います',
   '図書館|学校|喫茶店 が あります','食堂|会議室|自動販売機 が あります','コンビニ|デパート|犬 が います'],
  ['間','あいだ'],['Укажи, что предмет или существо находится между двумя ориентирами.','Narsa yoki jonzot ikkita mo‘ljal orasida ekanini ayt.'],['上','外']);

group('examples-and-confirmation','% に % ___ % など が あります 。',
  ['冷蔵庫|牛乳|卵','箱|電池|時計','棚|辞書|本','机 の 上|手帳|新聞','教室|机|椅子','食堂|テーブル|椅子','店|紅茶|ジュース'],
  'や',['Используй や, чтобы перечислить несколько примеров.','Bir nechta misolni sanash uchun や yuklamasini ishlat.'],['と','を']);
group('examples-and-confirmation','% に % や % ___ が あります 。',
  ['冷蔵庫|肉|魚','箱|ノート|手帳','棚|本|雑誌','部屋|ベッド|机','食堂|フォーク|ナイフ','店|パン|果物'],
  'など',['Добавь «и тому подобное» в конце неполного списка.','To‘liq bo‘lmagan ro‘yxat oxiriga «va boshqalar» ma’nosini qo‘sh.'],['ですか','まで']);
group('examples-and-confirmation','% ___ 。',
  ['食堂','喫茶店','アジアストア','銀行','コンビニ','図書館'],
  'ですか',['Коротко переспроси, чтобы уточнить названное место.','Aytilgan joyni aniqlashtirish uchun qisqa qayta so‘ra.'],['です','に']);

group('objects','___ % は 私 の です 。',
  ['本','辞書','新聞','ノート'],
  'この',['Названный предмет рядом с говорящим. Укажи на него перед существительным.','Aytilgan buyum so‘zlovchi yonida. Ot oldida uni ko‘rsating.'],['これ','その']);
group('objects','___ は % ですか 。',
  ['カード','手帳','カメラ','シャープペンシル'],
  'それ',['Предмет рядом с собеседником. Замени его указательным словом.','Buyum suhbatdosh yonida. Uning o‘rniga ko‘rsatish olmoshini yoz.'],['その','あれ']);
group('answers-and-alternatives','% です 。 ___ 。',
  ['日本語 の 辞書','英語 の 本','先生 の 時計','私 の カード'],
  'そうですか',['Во второй реплике отреагируй на новую для тебя информацию.','Ikkinchi gapda yangi ma’lumotni qabul qilganingni bildir.'],['そうです','違います']);
group('places','すみません 、 % は ___ ですか 。',
  ['お手洗い','受付','エレベーター','自動販売機'],
  'どちら',['Используй どちら, чтобы вежливо спросить, куда пройти.','Qaysi tomonga borishni odob bilan so‘rash uchun どちら ni ishlat.'],['そこ','あちら']);
group('places','___ は % です 。',
  ['ロビー','会議室','教室','食堂'],
  ['あそこ','あちら'],['Укажи на место вдали от вас обоих.','Ikkalangizdan uzoqdagi joyni ko‘rsat.'],['ここ','そこ']);
group('clock-and-time','% は ___ に % か 。',
  ['試験|終わります','会議|終わります','あなた|寝ます','先生|起きます'],
  ['何時','なんじ'],['Спроси, в котором часу происходит действие.','Harakat soat nechada bo‘lishini so‘ra.'],['何曜日','何分']);
group('range','% から % まで です ___ 。',
  ['九 時|五 時','月曜日|金曜日','午前 十 時|午後 三 時','火曜日|土曜日'],
  'ね',['Попроси собеседника подтвердить уже названный промежуток.','Suhbatdoshdan aytilgan oraliqni tasdiqlashini so‘ra.'],['か','と']);
group('travel-questions','いつ % か 。 ___ 、 % 。',
  ['帰ります|来週','日本 へ 行きます|来月','学校 へ 行きます|明日','新大阪 へ 行きます|今晩'],
  'そうですね',['Во второй реплике начни с вежливой паузы, как «дайте подумать».','Ikkinchi gapni «bir o‘ylab ko‘ray» degan odobli tanaffus bilan boshla.'],['違います','いいえ']);
group('adjective-modifier','% ___ % です 。',
  ['大き|町','新し|車','おいし|食べ物','おもしろ|映画'],
  'い',['Восстанови утвердительное окончание прилагательного перед существительным.','Ot oldidan sifatning tasdiq shaklidagi oxirini tikla.'],['な','くない']);
group('adjective-predicate','% は ___ 。',
  ['この 写真','その 映画','その 食べ物','この 時計'],
  ['よくないです','よくありません'],['Сделай вежливое отрицание от いい.','いい sifatining odobli inkor shaklini yoz.'],['いいです','よいです']);
group('position','% は % の ___ に % 。',
  ['子ども|ビル|います','猫|テーブル|います','ポスト|銀行|あります','電話|机|あります'],
  ['右','みぎ'],['Скажи, что это находится справа от ориентира.','Bu mo‘ljalning o‘ng tomonida ekanini ayt.'],['左','間']);

group('extent','% が ___ 分かりません 。',
  ['漢字','日本語','英語','カタカナ'],
  ['あまり','よく'],['Скажи, что понимаешь не очень хорошо.','Unchalik yaxshi tushunmasligingni ayt.'],['全然','たくさん']);
group('degree-contrast','% 。 ___ 。',
  ['この 町 は 静か です ね','この レストラン は 有名 です ね','日本 の 生活 は 楽しい です ね','ここ は 便利 です ね'],
  'そうですね',['Коротко согласись с оценкой собеседника.','Suhbatdoshning fikriga qisqa qo‘shil.'],['違います','いつ']);
group('places','___ は % です 。',
  ['受付','会議室','お手洗い','売り場'],
  'そちら',['Вежливо укажи направление рядом с собеседником.','Suhbatdosh yonidagi yo‘nalishni odob bilan ko‘rsat.'],['こちら','あちら']);
group('invitations','% です ___ 。',
  ['映画','テニス','お花見','サッカー'],
  'か',['Коротко переспроси, чтобы уточнить, что предлагают.','Nima taklif qilinganini qisqa qayta so‘ra.'],['も','を']);
group('existence','% に % ___ % 。',
  ['庭|犬|います','机 の 上|本|あります','公園|木|あります','箱 の 中|電池|あります'],
  'が',['Сообщи, что в этом месте есть ранее не названный предмет или животное.','Bu joyda oldin tilga olinmagan buyum yoki hayvon borligini ayt.'],['を','で']);
