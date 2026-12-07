const FR_DOSSIERS = [
  ['Former un groupe','Знакомство','Tanishuv',[['Se présenter','Представиться','O‘zini tanishtirish'],['Créer des liens','Контакты','Aloqa o‘rnatish'],['Trouver des affinités','Интересы','Qiziqishlar']]],
  ['Communiquer en contexte international','Международное общение','Xalqaro muloqot',[['Prendre des cours','Изучение языка','Til o‘rganish'],['Annoncer un événement','События','Tadbirlar'],['Faire connaissance','Языковые встречи','Til uchrashuvlari']]],
  ['Découvrir une ville','Город','Shahar',[['Trouver un hébergement','Жильё','Turar joy'],['Connaître de bonnes adresses','Городские места','Shahar joylari'],['Indiquer un itinéraire','Маршрут','Yo‘nalish']]],
  ['Entretenir des relations sociales','Общение с близкими','Yaqinlar bilan muloqot',[['Parler de ses loisirs','Увлечения','Qiziqishlar'],['Parler de sa famille','Семья','Oila'],['Annoncer une nouvelle','Новости','Yangiliklar']]],
  ['Gérer son quotidien','Распорядок дня','Kun tartibi',[['Organiser son travail','Работа','Ish'],['Décrire ses habitudes','Привычки','Odatlar'],['Formuler des règles','Домашние дела','Uy yumushlari']]],
  ['Changer de cadre','Путешествия','Sayohat',[['Préparer un voyage','Погода и поездка','Ob-havo va safar'],['Choisir des activités','Туризм','Turizm'],['Raconter une expérience','Впечатления','Taassurotlar']]],
  ['Prendre soin de soi','Питание, дом и здоровье','Ovqatlanish, uy va salomatlik',[['Se nourrir','Питание','Ovqatlanish'],['Aménager son logement','Интерьер','Uy jihozlari'],['Se soigner','Здоровье','Salomatlik']]],
  ['Prendre part à des événements','Праздники и встречи','Bayramlar va uchrashuvlar',[['Partager des recettes','Рецепты','Retseptlar'],['Évoquer des événements','События жизни','Hayot voqealari'],['Célébrer un événement','Приглашения','Takliflar']]]
];

// Keep the historical entries and their storage/audio IDs. Each row adds a
// localized explanation and an example to a curriculum word.
const FR_LEXICON = `
1.1|Bonjour !|здравствуйте|Assalomu alaykum|Обычное приветствие днём; подходит и при обращении на vous.|Kunduzgi odatiy salomlashuv; vous bilan ham ishlatiladi.|Bonjour, je m’appelle Lina.
1.1|le prénom|имя|ism|Личное имя; фамилия — nom de famille.|Shaxsiy ism; familiya — nom de famille.|Quel est ton prénom ?
1.1|parler|говорить|gapirmoq|После parler название языка обычно без артикля.|Parler dan keyin til nomi odatda artiklsiz keladi.|Je parle français.
1.1|une étudiante|студентка|talaba qiz|Женский род от étudiant. В конце добавляется e.|Étudiant so‘zining ayol jinsi. Oxiriga e qo‘shiladi.|C’est une étudiante.
1.1|un étudiant|студент|talaba|Обычно об учащемся в вузе. О школьнике говорят élève.|Odatda oliy ta’lim talabasi. Maktab o‘quvchisi — élève.|C’est un étudiant.
1.1|une classe|класс, группа|sinf, guruh|Может обозначать группу учеников или классную комнату.|O‘quvchilar guruhini yoki sinf xonasini bildirishi mumkin.|Nous sommes dans la classe.
1.1|une langue|язык|til|Здесь это язык общения. Parler une langue — говорить на каком-либо языке.|Bu yerda muloqot tilini bildiradi. Parler une langue — biror tilda gapirmoq.|C’est une langue.
1.1|un professeur|преподаватель|o‘qituvchi|Так называют и школьного учителя, и преподавателя в вузе.|Maktab o‘qituvchisi va oliy ta’lim o‘qituvchisini anglatadi.|C’est un professeur.
1.1|un groupe|группа|guruh|Для работы в группе часто говорят en groupe.|Guruh bo‘lib ishlashda en groupe iborasi ishlatiladi.|C’est un groupe.
1.1|apprendre|учить|o‘rganmoq|Apprendre le français — учить французский. Apprendre à + глагол — учиться что-то делать.|Apprendre le français — fransuz tilini o‘rganmoq. Apprendre à + fe’l — biror ishni qilishni o‘rganmoq.|J’apprends le français.
1.2|le nom de famille|фамилия|familiya|В анкетах nom обычно означает фамилию, а prénom — личное имя.|Anketada nom odatda familiya, prénom esa ismni anglatadi.|Quel est ton nom de famille ?
1.2|l’âge|возраст|yosh|Возраст выражают с avoir: j’ai vingt ans.|Yosh avoir bilan aytiladi: j’ai vingt ans.|Quel âge avez-vous ?
1.2|une adresse mail|адрес электронной почты|elektron pochta manzili|||Quelle est ton adresse mail ?
1.2|un numéro de téléphone|номер телефона|telefon raqami|||C’est mon numéro de téléphone.
1.3|aimer|любить|yoqtirmoq|||J’aime le cinéma.
1.3|le cinéma|кино|kino|||Tu aimes le cinéma ?
1.3|la musique|музыка|musiqa|||J’aime la musique.
1.3|le sport|спорт|sport|||J’aime le sport.
2.1|voyager|путешествовать|sayohat qilmoq|В форме nous перед -ons пишется e, чтобы сохранить мягкий звук g.|Nous shaklida g tovushini saqlash uchun -ons oldidan e yoziladi.|Nous voyageons ensemble.
2.1|partager|делиться|bo‘lishmoq|||Nous partageons nos idées.
2.1|échanger|обмениваться|almashmoq|||Nous échangeons nos idées.
2.1|travailler|работать|ishlamoq|||Elle travaille en France.
2.2|la France|Франция|Fransiya|||Nous sommes en France.
2.2|le Canada|Канада|Kanada|||Il travaille au Canada.
2.2|les Pays-Bas|Нидерланды|Niderlandiya|||Nous venons des Pays-Bas.
2.2|une exposition|выставка|ko‘rgazma|||C’est une exposition.
2.3|venir|приходить, быть родом|kelmoq, …dan bo‘lmoq|Venir de + место указывает, откуда человек приехал или родом.|Venir de + joy kishining qayerdan kelganini bildiradi.|Je viens de France.
2.3|une conversation|разговор|suhbat|||C’est une conversation en français.
3.1|un hébergement|жильё на время поездки|vaqtinchalik turar joy|Место, где можно остановиться во время поездки.|Safar paytida vaqtincha qoladigan joy.|Nous cherchons un hébergement.
3.1|un appartement|квартира|kvartira|||Il habite dans un appartement.
3.1|une cuisine|кухня|oshxona|||La cuisine est équipée.
3.1|une chambre|комната, спальня|xona, yotoqxona|||Il y a une chambre.
3.1|un salon|гостиная|mehmonxona|||Il y a un canapé dans le salon.
3.2|à côté de|рядом с|yonida|Обозначает близкое соседство. Перед le и les получится à côté du и à côté des.|Yonma-yon joylashuvni bildiradi. Le va les bilan à côté du va à côté des bo‘ladi.|La maison est à côté du marché.
3.2|un marché|рынок|bozor|||Nous habitons près du marché.
3.2|un musée|музей|muzey|||Le musée est dans le centre-ville.
3.3|un train|поезд|poyezd|||Nous voyageons en train.
3.3|un vélo|велосипед|velosiped|À vélo означает «на велосипеде» и употребляется без артикля.|À vélo — «velosipedda». Ushbu birikmada artikl ishlatilmaydi.|Il va au marché à vélo.
3.3|le métro|метро|metro|||Je prends le métro.
3.3|aller|идти, ехать|bormoq|||Je vais au marché.
4.1|un loisir|увлечение, досуг|bo‘sh vaqt mashg‘uloti|||Le sport est un loisir.
4.1|la guitare|гитара|gitara|С музыкальными инструментами используется jouer de. Jouer de la guitare — играть на гитаре.|Musiqa asboblari bilan jouer de ishlatiladi. Jouer de la guitare — gitara chalmoq.|Elle joue de la guitare.
4.1|le tennis|теннис|tennis|||Il joue au tennis.
4.2|la mère|мать|ona|Нейтральное слово для обозначения матери; maman — семейное обращение.|Ona so‘zining betaraf shakli; maman oilada murojaat uchun ishlatiladi.|Ma mère travaille en ville.
4.2|une famille|семья|oila|||C’est une famille.
4.2|le frère|брат|aka yoki uka|||J’ai un frère.
4.2|la sœur|сестра|opa yoki singil|||J’ai une sœur.
4.3|une nouvelle|новость|yangilik|||J’ai une bonne nouvelle.
4.3|un message|сообщение|xabar|||Je viens de lire ton message.
4.3|demain|завтра|ertaga|||On va se voir demain.
5.1|une réunion|совещание|yig‘ilish|||La réunion commence à neuf heures.
5.1|commencer|начинать|boshlamoq|В форме nous пишется ç перед -ons: commençons.|Nous shaklida -ons oldidan ç yoziladi: commençons.|Nous commençons à neuf heures.
5.1|un rendez-vous|встреча по договорённости|belgilangan uchrashuv|||J’ai un rendez-vous ce matin.
5.2|se lever|вставать|o‘rnidan turmoq|Se réveiller — проснуться, se lever — подняться с кровати или со стула.|Se réveiller — uyg‘onmoq, se lever — yotoqdan yoki stuldan turmoq.|Je me lève à sept heures.
5.2|se coucher|ложиться спать|uxlashga yotmoq|||Il se couche tôt.
5.2|se doucher|принимать душ|dush qabul qilmoq|||Elle se douche le matin.
5.3|faire la vaisselle|мыть посуду|idish-tovoq yuvmoq|||Il faut faire la vaisselle.
5.3|devoir|быть должным|kerak bo‘lmoq|||Je dois partir.
6.1|la pluie|дождь|yomg‘ir|||Il y a de la pluie.
6.1|le soleil|солнце|quyosh|||Il y a du soleil.
6.1|la neige|снег|qor|||Il y a de la neige.
6.2|choisir|выбирать|tanlamoq|||Nous choisissons une destination.
6.2|un château|замок|qasr|||Visitez le château.
6.3|hier|вчера|kecha|||Nous avons voyagé hier.
6.3|une randonnée|пеший поход|piyoda sayr|Обычно про прогулку по маршруту на природе. Faire une randonnée — сходить в поход.|Odatda tabiat qo‘ynida yo‘nalish bo‘ylab yurishni anglatadi. Faire une randonnée — piyoda sayrga chiqmoq.|J’ai fait une randonnée.
7.1|le pain|хлеб|non|||Je mange du pain.
7.1|le riz|рис|guruch|||Je mange du riz.
7.1|la soupe|суп|sho‘rva|||Je mange de la soupe.
7.1|l’eau|вода|suv|||Je bois de l’eau.
7.1|manger|есть|yemoq|||On mange du riz.
7.2|une lampe|лампа|chiroq|||C’est une lampe bleue.
7.2|bleu / bleue|синий / синяя|ko‘k|||Ce sont des chaises bleues.
7.3|la tête|голова|bosh|||J’ai mal à la tête.
7.3|le dos|спина|orqa|Avoir mal au dos означает «болит спина». Здесь à + le сливаются в au.|Avoir mal au dos — «orqasi og‘rimoq». Bu yerda à + le birikib au shaklini hosil qiladi.|J’ai mal au dos.
7.3|se reposer|отдыхать|dam olmoq|||Reposez-vous.
8.1|un citron|лимон|limon|||C’est du poulet au citron.
8.1|une recette|рецепт|retsept|||Je partage une recette.
8.1|mettre|класть, ставить|solmoq, qo‘ymoq|||Mettez le riz dans un bol.
8.2|se marier|жениться, выходить замуж|turmush qurmoq|||Ils se sont mariés en février.
8.2|une fête|праздник|bayram|||C’était une belle fête.
8.3|une invitation|приглашение|taklifnoma|Может быть письменным или устным. Accepter une invitation — принять приглашение.|Yozma yoki og‘zaki bo‘lishi mumkin. Accepter une invitation — taklifni qabul qilmoq.|Merci pour l’invitation.
8.3|inviter|приглашать|taklif qilmoq|||Je t’invite.
8.3|un cadeau|подарок|sovg‘a|||Je lui offre un cadeau.
`.trim().split('\n').map(line => line.split('|'));

const FR_LEGACY_LESSONS = {
  present:'1.3', dialogue:'1.1', jobs:'2.1', meetings:'2.3', places:'3.2', location:'3.2',
  'family-members':'4.2', 'family-status':'4.2', 'family-actions':'4.2', time:'5.1',
  verbs:'6.2', 'past-etre':'6.3', 'past-avoir':'6.3'
};

const FR_LEGACY_NOTES = {
  'enchanté(e) !':['Формула при первом знакомстве. Enchanté пишет мужчина, enchantée — женщина.',
    'Ilk tanishuvda aytiladigan ibora. Erkak enchanté, ayol enchantée deb yozadi.'],
  'depuis':['Указывает, когда началось действие, которое ещё продолжается. Depuis deux ans — уже два года.',
    'Hali davom etayotgan harakat qachon boshlanganini bildiradi. Depuis deux ans — ikki yildan beri.'],
  'avoir lieu':['Употребляется о событии. La réunion a lieu… — совещание проходит или состоится…',
    'Tadbir haqida ishlatiladi. La réunion a lieu… — yig‘ilish o‘tkaziladi…'],
  'se retrouver':['О людях, которые встречаются в одном месте, часто по договорённости.',
    'Bir joyda, ko‘pincha oldindan kelishib uchrashadigan kishilar haqida ishlatiladi.'],
  'en face de':['О месте прямо напротив. Может подразумевать другую сторону улицы.',
    'Ro‘paradagi joyni bildiradi. Ko‘chaning narigi tomoni ham nazarda tutilishi mumkin.'],
  'un endroit / un lieu':['Endroit часто обозначает конкретное место. Lieu также встречается в выражениях lieu de travail и lieu historique.',
    'Endroit odatda muayyan joyni bildiradi. Lieu so‘zi lieu de travail va lieu historique iboralarida ham keladi.'],
  'il y a…':['Перед существительным означает «есть» или «имеется». Перед сроком может означать «назад».',
    'Ot oldidan «bor» degani. Vaqt miqdori oldidan «… oldin» ma’nosida ham keladi.']
};

const FR_BOOK_UZ_REVISIONS = {
  'un prénom':'ism', 'une lettre':'harf', 'épeler':'harflab aytmoq', 'répéter':'takrorlamoq',
  'un cours':'dars, mashg‘ulot', 'une adresse mail':'elektron pochta manzili',
  'un point':'nuqta', 'une arobase':'@ belgisi', 'un tiret':'chiziqcha', 'un tiret bas':'pastki chiziq',
  'un étudiant':'talaba', 'une étudiante':'talaba qiz', 'le nom de famille':'familiya',
  'compter':'sanamoq', 'un boulanger':'novvoy', 'une boulangerie':'novvoyxona',
  'une pâtisserie':'qandolat mahsuloti', 'le goûter':'peshindan keyingi yengil ovqat',
  'le dîner':'kechki ovqat', 'le déjeuner':'tushlik', 'le petit-déjeuner':'nonushta',
  'un arrêt':'bekat', 'une gare':'vokzal', 'un quai':'platforma, qirg‘oq bo‘yi',
  'une location':'ijara', 'un hôte / une hôtesse':'mezbon',
  'une rentrée':'ta’tildan keyin o‘qish boshlanishi',
  'la rentrée':'ta’tildan keyin o‘qish boshlanishi', 'les grandes vacances':'yozgi ta’til',
  'un rendez-vous':'belgilangan uchrashuv', 'une piqûre':'ukol, chaqish',
  'un enfant':'bola', 'le petit-fils':'nabira o‘g‘il', 'la petite-fille':'nabira qiz',
  'un fils':'o‘g‘il', 'une fille':'qiz', 'un plat principal':'asosiy taom',
  'les pâtes':'makaron', 'les légumes secs':'quritilgan dukkaklilar', 'le sel':'tuz',
  'un coupe-vent':'shamoldan himoyalovchi kurtka', 'une randonnée':'piyoda sayr',
  'le col':'yoqa yoki tog‘ dovoni', 'une poêle':'tova',
  'un four':'duxovka, pech', 'une gousse d’ail':'sarimsoq bo‘lagi', 'la farine':'un',
  'un logement':'turar joy', 'un aménagement':'jihozlash, joylashtirish', 'une entrée':'dahliz yoki gazak'
};

function frenchCurriculum(entries) {
  const key = value => normalizeSpelling(value).replace(/^(?:le |la |les |l'|un |une |des )/, '');
  const original = new Map(entries.map(entry => [key(entry.fr), entry]));
  for (const entry of entries) {
    entry.curriculumNote = FR_LEGACY_NOTES[entry.fr.toLowerCase()];
    entry.lessons = [...new Set(entry.sources.map(({section}) => FR_LEGACY_LESSONS[section] || (
      section === 'home-location' ? '3.2' : '3.1'
    )))];
  }
  for (const [lesson, fr, ru, uz, noteRu, noteUz, example] of FR_LEXICON) {
    const matched = original.get(key(fr));
    if (matched) {
      matched.lessons = [lesson, ...matched.lessons.filter(id => id !== lesson)];
      matched.curriculumNote = [noteRu, noteUz];
      matched.curriculumExample = example;
    } else {
      entries.push({id:'fr-lesson:' + lesson + ':' + fr, fr, meanings:[{ru,uz}], sources:[],
        lessons:[lesson], curriculumNote:[noteRu,noteUz], curriculumExample:example});
    }
  }
}

function mergeFrenchGlossary(entries, rows) {
  const key = text => normalizeSpelling(text).replace(/[.!]$/, '');
  const lemma = text => key(text).replace(/^(?:un |une |le |la |les |l')/,'');
  const originals = new Map();
  const annotations = new Map();
  for (const entry of entries) {
    const fr = key(entry.fr);
    const choices = originals.get(fr) || [];
    choices.push(entry);
    originals.set(fr, choices);
    if (entry.curriculumNote?.some(Boolean) || entry.curriculumExample) annotations.set(lemma(entry.fr),entry);
  }
  return rows.map(([lesson,fr,ru,uz],index) => {
    const choices = originals.get(key(fr)) || [];
    const original = choices.find(entry=>!entry.bookLesson && entry.lessons.includes(lesson)) ||
      choices.find(entry=>!entry.bookLesson);
    if (original) {
      original.bookLesson = lesson;
      return original;
    }
    const example = annotations.get(lemma(fr));
    const entry = {id:'fr-book:'+lesson+':'+(index+1),fr,meanings:[{ru,uz:FR_BOOK_UZ_REVISIONS[fr] || uz}],sources:[],
      lessons:[lesson],bookLesson:lesson,curriculumNote:example?.curriculumNote,curriculumExample:example?.curriculumExample};
    entries.push(entry);
    return entry;
  });
}
