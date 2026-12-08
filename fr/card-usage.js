// Bilingual usage notes for phrases and words that are easy to misuse.
const FR_CARD_USAGE = new Map([
  ['tu vas me manquer', ['Скажи это на прощание. В конструкции manquer à quelqu’un подлежащее — тот, по кому скучают. Me показывает, кто будет скучать.', 'Xayrlashayotganda aytiladi. Manquer à quelqu’un tuzilishida ega — sog‘iniladigan kishi. Me kim sog‘inishini bildiradi.', 'Vous allez nous manquer.']],
  ['je ne peux pas venir', ['Так можно вежливо отказаться от приглашения. Добавь désolé(e), merci или предложи другой день.', 'Taklifni muloyim rad etishda ishlatiladi. Désolé(e), merci qo‘shing yoki boshqa kunni taklif qiling.', 'Désolée, je ne peux pas venir samedi.']],
  ['ça te dit de venir', ['Неформальное приглашение. После Ça te dit de ставь инфинитив. При обращении на vous скажи Ça vous dit de… ?', 'Norasmiy taklif. Ça te dit de dan keyin infinitiv qo‘yiladi. Vous bilan Ça vous dit de… ? deyiladi.', 'Ça te dit de prendre un café ?']],
  ['je voudrais', ['Вежливая форма для просьбы или заказа. После voudrais можно поставить название предмета или инфинитив.', 'Iltimos yoki buyurtmaning muloyim shakli. Voudrais dan keyin ot yoki infinitiv kelishi mumkin.', 'Je voudrais réserver une chambre.']],
  ['combien ça coûte', ['Спроси о цене конкретного товара. Чтобы узнать общую сумму на кассе, скажи Ça fait combien ?', 'Muayyan tovar narxini so‘rang. Kassada jami summani bilish uchun Ça fait combien ? deyiladi.', 'Combien coûte ce billet ?']],
  ['ça fait combien', ['Обычно так спрашивают итоговую сумму после заказа. Ça fait + сумма — ответ продавца.', 'Odatda buyurtmadan keyin jami summani so‘rash uchun ishlatiladi. Sotuvchi Ça fait + summa deb javob beradi.', 'Ça fait douze euros.']],
  ['et toi', ['Toi употребляется при обращении к одному человеку на tu. Vous подходит для группы и для вежливого обращения к одному человеку.', 'Toi bitta kishiga tu deb murojaat qilganda ishlatiladi. Vous bir necha kishiga yoki bitta kishiga hurmat bilan murojaat qilish uchun.', 'J’habite à Paris. Et vous ?']],
  ['comment tu t’appelles', ['Разговорный вопрос о личном имени. Вежливый вариант с vous — Comment vous appelez-vous ?', 'Ismni so‘rashning og‘zaki shakli. Vous bilan muloyim shakl — Comment vous appelez-vous ?', 'Je m’appelle Léa. Et toi ?']],
  ['je m’appelle', ['После je ставь m’appelle, после tu — t’appelles. Имя идёт без артикля.', 'Je dan keyin m’appelle, tu dan keyin t’appelles keladi. Ism oldidan artikl qo‘yilmaydi.', 'Elle s’appelle Lina.']],
  ['salut', ['Неформальное приветствие и прощание. Подходит для друзей. В официальной ситуации используй Bonjour или Au revoir.', 'Norasmiy salomlashish va xayrlashish. Do‘stlar bilan ishlatiladi. Rasmiy vaziyatda Bonjour yoki Au revoir deyiladi.', 'Salut, à demain !']],
  ['bonsoir', ['Так приветствуют вечером. Уходя или прощаясь, обычно говорят Bonne soirée !', 'Kechqurun salomlashishda ishlatiladi. Xayrlashayotganda odatda Bonne soirée ! deyiladi.', 'Bonsoir, vous avez réservé ?']],
  ['avoir … ans', ['Возраст выражают глаголом avoir: число ставится между формой avoir и ans.', 'Yosh avoir bilan aytiladi. Son avoir shakli bilan ans orasida keladi.', 'J’ai vingt ans.']],
  ['prendre contact', ['Укажи собеседника с avec. Prendre contact обычно значит установить первый контакт по делу.', 'Kim bilan aloqa o‘rnatilishini avec orqali ayting. Odatda ish yuzasidan ilk aloqani bildiradi.', 'Je prends contact avec le professeur.']],
  ['être fan de', ['После de назови человека, занятие или предмет увлечения. De + le превращается в du.', 'De dan keyin inson, mashg‘ulot yoki qiziqish predmetini ayting. De + le birikib du bo‘ladi.', 'Je suis fan du cinéma français.']],
  ['être passionné(e) de', ['Согласуй passionné с подлежащим. Перед названием занятия употребляй de: de musique, de photographie.', 'Passionné shaklini egaga moslang. Mashg‘ulot nomidan oldin de ishlatiladi: de musique, de photographie.', 'Elle est passionnée de photographie.']],
  ['près de', ['После près de назови ориентир. Перед le получается près du, перед les — près des.', 'Près de dan keyin mo‘ljal aytiladi. Le bilan près du, les bilan près des bo‘ladi.', 'La gare est près du marché.']],
  ['en face de', ['Так указывают место прямо напротив. Если ориентир обозначен словом с le, получится en face du.', 'Ro‘paradagi joyni ko‘rsatadi. Mo‘ljal le bilan kelsa, en face du shakli ishlatiladi.', 'Le café est en face de la gare.']],
  ['arriver à', ['À вводит пункт назначения: à Paris, à la gare, au marché. При сообщении времени тоже ставят à.', 'À boriladigan joyni bildiradi: à Paris, à la gare, au marché. Vaqtni aytganda ham à ishlatiladi.', 'Nous arrivons à la gare à midi.']],
  ['prendre', ['В теме транспорта после prendre назови транспорт с артиклем: le train, le métro, un taxi.', 'Transport mavzusida prendre dan keyin transport nomini artikl bilan ayting.', 'Je prends le métro pour aller au travail.']],
  ['descendre', ['Для выхода из транспорта употребляй descendre de. Остановку можно указать через à.', 'Transportdan tushishda descendre de ishlatiladi. Bekatni à bilan ko‘rsatish mumkin.', 'Je descends du bus à la prochaine station.']],
  ['chez moi', ['Chez ставится перед человеком, именем или ударным местоимением. Для дома собеседника скажи chez toi или chez vous.', 'Chez inson, ism yoki urg‘uli olmosh oldidan keladi. Suhbatdoshning uyini chez toi yoki chez vous deb ayting.', 'Tu veux dîner chez moi ?']],
  ['moi non plus', ['Так соглашаются с отрицательной репликой. Для утвердительной реплики подходит Moi aussi.', 'Inkor gapga qo‘shilganda ishlatiladi. Tasdiq gap uchun Moi aussi deyiladi.', 'Je ne travaille pas demain. — Moi non plus.']],
  ['moi aussi', ['Так соглашаются с утвердительной репликой, когда то же относится к тебе. После отрицания скажи Moi non plus.', 'Tasdiq gap sizga ham tegishli bo‘lsa ishlatiladi. Inkor gapdan keyin Moi non plus deyiladi.', 'J’aime le cinéma. — Moi aussi.']],
  ['depuis', ['Если действие началось раньше и ещё продолжается, с depuis во французском обычно употребляется настоящее время.', 'Harakat avval boshlanib hali davom etayotgan bo‘lsa, depuis bilan odatda hozirgi zamon ishlatiladi.', 'J’habite ici depuis deux ans.']],
  ['vers', ['С часом vers обозначает приблизительное время. Для точного времени ставь à.', 'Soat bilan vers taxminiy vaqtni bildiradi. Aniq vaqt uchun à qo‘yiladi.', 'On se retrouve vers midi.']],
  ['et demie', ['С heure употребляется женская форма demie. С midi и minuit — demi без e.', 'Heure bilan muannas demie ishlatiladi. Midi va minuit bilan e siz demi yoziladi.', 'Il est deux heures et demie.']],
  ['moins le quart', ['Назови следующий час и добавь moins le quart. Например, huit heures moins le quart — 7:45.', 'Keyingi soatni aytib, moins le quart qo‘shing. Huit heures moins le quart — 7:45.', 'Le cours commence à neuf heures moins le quart.']],
  ['se réveiller', ['Это момент пробуждения. Для «встать с кровати» употребляй se lever. В первом лице se меняется на me.', 'Uyg‘onish paytini bildiradi. Yotoqdan turish uchun se lever ishlatiladi. Birinchi shaxsda se o‘rniga me keladi.', 'Je me réveille à sept heures.']],
  ['il fait beau', ['Погоду описывают безличной формой il fait + прилагательное. Для дождя и снега используй il pleut и il neige.', 'Ob-havo shaxssiz il fait + sifat bilan aytiladi. Yomg‘ir va qor uchun il pleut va il neige ishlatiladi.', 'Il fait beau aujourd’hui.']],
  ['avoir envie de', ['После de можно поставить инфинитив или существительное. Перед гласной получится d’.', 'De dan keyin infinitiv yoki ot keladi. Unli oldidan d’ ishlatiladi.', 'J’ai envie de voyager.']],
  ['avoir peur de', ['Назови предмет страха или действие после de. Перед гласной используй d’.', 'Qo‘rquv sababi yoki harakatni de dan keyin ayting. Unli oldidan d’ ishlatiladi.', 'Elle a peur de prendre l’avion.']],
  ['avoir mal à', ['Назови часть тела с определённым артиклем. À + le даёт au, à + les даёт aux.', 'Tana a’zosini aniq artikl bilan ayting. À + le = au, à + les = aux.', 'J’ai mal au dos.']],
  ['faire les courses', ['Это покупки, обычно продуктов. Для уборки дома используется faire le ménage.', 'Odatda oziq-ovqat xaridini bildiradi. Uy tozalash uchun faire le ménage ishlatiladi.', 'Je fais les courses au marché.']],
  ['faire revenir', ['В рецепте это короткое обжаривание в жире. После выражения прямо укажи, что обжарить.', 'Retseptda ozgina yog‘da qisqa qovurish. Iboradan keyin nimani qovurishni ayting.', 'Faites revenir les oignons.']],
  ['laisser mijoter', ['Указание в рецепте оставить блюдо готовиться на слабом огне. Продолжительность можно добавить через pendant.', 'Taomni past olovda pishirishda davom ettirish ko‘rsatmasi. Davomiylikni pendant bilan aytish mumkin.', 'Laissez mijoter pendant vingt minutes.']],
  ['merci pour l’invitation', ['Таким ответом благодарят за приглашение. Затем можно подтвердить участие или вежливо отказаться.', 'Taklif uchun minnatdorchilik bildiriladi. Keyin qatnashishni tasdiqlash yoki muloyim rad etish mumkin.', 'Merci pour l’invitation ! Je viendrai avec plaisir.']],
  ['se mettre d’accord', ['Укажи участника с avec, а вопрос — с sur. Во множественном числе se ставится перед mettent.', 'Ishtirokchini avec, masalani sur bilan ko‘rsating. Ko‘plikda se mettent oldidan keladi.', 'On se met d’accord sur la date.']],
  ['être partant(e)', ['Разговорный способ сказать, что готов участвовать. Согласуй partant с подлежащим и при необходимости добавь pour.', 'Qatnashishga tayyorlikni bildiruvchi og‘zaki ibora. Partant ni egaga moslang, kerak bo‘lsa pour qo‘shing.', 'Je suis partante pour une randonnée.']]
]);
// Contextual collocations. Each slot is limited to entries for which the
// resulting French phrase works. Some phrases are shared by several cards.
const FR_CARD_CONTEXTS = [
  ['épeler {word}','un prénom|un nom de famille|le nom complet'],
  ['écouter puis répéter {word}','une lettre|une voyelle|une consonne'],
  ['Nous sommes dans {word}.','une classe|un groupe'],
  ['C’est {word} de français.','un cours'],
  ['Voici {word} de la classe.','un trombinoscope'],
  ['parler {bare}','le français|l’anglais|l’allemand|l’espagnol|l’italien|le portugais|l’arabe|le mandarin|le coréen|le japonais|le russe'],
  ['Le cours commence en {bare}.','janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre'],
  ['laisser {word}','un numéro de téléphone|une adresse mail|des coordonnées|un message'],
  ['Je suis {bare}.','célibataire|marié(e)|en couple|séparé(e)|divorcé(e)'],
  ['J’aime {word}.','la musique|le cinéma|le sport|le voyage|la cuisine|la lecture|le dessin|la peinture|le chant|la photographie|la natation|l’escalade|le vélo|le foot|le tennis|le jogging|les jeux vidéo'],
  ['J’aime {bare}.','danser|chanter|dessiner|voyager|lire|courir|pêcher|sauter'],
  ['On peut évoquer {word}.','un souvenir|un sujet|un thème|une expérience|un ressenti|une passion|une motivation'],
  ['Je travaille {word}.','le matin|le soir|la nuit|à distance|en présentiel|ce matin|cet après-midi|ce soir|demain|après-demain|lundi prochain|la semaine prochaine|le mois prochain|tous les jours|chaque matin|le lundi'],
  ['Le cours commence à {bare}.','midi'],
  ['Il est {bare}.','minuit'],
  ['étudier {word}','une langue|la culture'],
  ['Il travaille comme {bare}.','un musicien|un traducteur|un graphiste|un architecte|un cuisinier|un informaticien|un serveur|un photographe|un avocat|un journaliste|un danseur|un acteur'],
  ['Le rendez-vous est {bare}.','lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche'],
  ['préparer {word}','un événement|un programme|une activité|un atelier|une exposition|une projection|une rencontre|une conférence|un festival|un témoignage'],
  ['On a réservé {word}.','un hébergement|un séjour|un logement|une location|un appartement|une chambre|une nuit|un lit double|un canapé-lit'],
  ['Dans le logement, il y a {word}.','un salon|une cuisine|une salle de bains|les toilettes|un balcon|une baignoire|un lave-linge|une télévision|un réfrigérateur|une machine à café|une cuisinière|un micro-ondes|une chaise|un digicode|un ascenseur'],
  ['Le logement est {bare}.','disponible|propre|pratique|agréable|confortable|inconfortable|moderne|parfait(e)'],
  ['Il y a {word} dans le quartier.','une rue|une avenue|une place|une boulangerie|une épicerie|un marché|un bar|un café|un restaurant|un théâtre|un musée|une cathédrale|un hôtel de ville|un immeuble|un hôtel|un parking'],
  ['C’est {word} à visiter.','un site naturel|un monument historique|un château|une grotte|un village'],
  ['Je prends {word}.','un bus|un tramway|le métro|un train|un café|un dessert|une pâtisserie|une soupe|une salade|un yaourt'],
  ['Je vais au travail en {bare}.','une voiture|un bus|un tramway|le métro|un train'],
  ['Je vais à la gare {word}.','à pied|tout droit'],
  ['Tournez {word} après le pont.','à droite|à gauche'],
  ['Continuez {word} la gare.','jusqu’à'],
  ['Mon activité préférée, c’est {word}.','la plongée|la pêche|le canoë|le kayak|le ski'],
  ['Je fais {word} le week-end.','le dessin=du dessin|une randonnée|une activité de plein air'],
  ['Je joue de la {bare}.','la guitare'],
  ['Je joue du {bare}.','le piano'],
  ['Je joue des {bare}.','les percussions'],
  ['Je rends visite à {word}.','un père=mon père|une mère=ma mère|les parents=mes parents|un fils=mon fils|une fille=ma fille|un frère=mon frère|une sœur=ma sœur|un grand-père=mon grand-père|une grand-mère=ma grand-mère|un oncle=mon oncle|une tante=ma tante|un neveu=mon neveu|une nièce=ma nièce|un petit-fils=mon petit-fils|une petite-fille=ma petite-fille|un cousin=mon cousin'],
  ['Elle est {bare}.','blond(e)=blonde|brun(e)=brune|roux/rousse=rousse|souriant(e)=souriante|sociable|timide|curieux/curieuse=curieuse|sportif/sportive=sportive|actif/active=active|sérieux/sérieuse=sérieuse|créatif/créative=créative|impatient(e)=impatiente|indépendant(e)=indépendante|motivé(e)=motivée|dynamique'],
  ['On a prévu {word} à dix heures.','un rendez-vous|une réunion|une visioconférence'],
  ['On peut {bare} demain.','fixer un rendez-vous|faire une pause|envoyer un mail|recevoir un mail|faire le ménage|faire les courses|faire la vaisselle|faire la lessive|passer l’aspirateur|sortir les poubelles|ranger ses affaires|arroser les plantes'],
  ['J’utilise {word} pour la visioconférence.','un ordinateur|un écran|un micro'],
  ['Voici {word} du lundi.','un emploi du temps|un horaire'],
  ['Je prends {word} à la maison.','le petit-déjeuner|le déjeuner|le goûter|le dîner'],
  ['Je vais {bare}.','se coucher=me coucher|se doucher=me doucher|se laver=me laver|se brosser les dents=me brosser les dents|s’habiller=m’habiller|se déshabiller=me déshabiller|se maquiller=me maquiller|se démaquiller=me démaquiller|se lever=me lever|se reposer=me reposer|s’étirer=m’étirer|se soigner=me soigner'],
  ['Je peux {bare} après la réunion.','partir|arriver|rentrer|sortir|dormir'],
  ['Je fais du sport {word}.','une fois par semaine|deux fois par mois|de temps en temps'],
  ['On annonce {word} pour demain.','la pluie|la neige|le vent|un orage|le soleil'],
  ['Il faut prendre {word} pour le voyage.','un vêtement|un accessoire|un pantalon|un jean|un short|une jupe|une robe|un tee-shirt|une chemise|un pull|une veste|un manteau|des chaussures|des baskets|une écharpe|des gants|un bonnet|un chapeau|des lunettes de soleil|un parapluie'],
  ['Nous avons vu {word}.','une montagne|une vallée|un lac|un nuage|un paysage'],
  ['Nous avons prévu {word}.','une visite guidée|une dégustation|une exposition de peinture|un spectacle|une pièce de théâtre|un concert|une animation'],
  ['J’ai visité le musée {word}.','hier|avant-hier|la semaine dernière|l’année dernière|il y a deux jours'],
  ['Dans mon panier, il y a {word}.','un aliment|un fruit|un légume|une pomme|une poire|une banane|une orange|une tomate|une carotte|une pomme de terre|un œuf|un yaourt|une boisson|un produit laitier|un soda|une amande|un citron|une olive'],
  ['Je prends {word}.','le pain=du pain|le riz=du riz|les pâtes=des pâtes|les céréales=des céréales|le poisson=du poisson|la viande=de la viande|le poulet=du poulet|le lait=du lait|le fromage=du fromage|le beurre=du beurre|l’eau=de l’eau|le sucre=du sucre|le sel=du sel'],
  ['Dans le studio, il y a {word}.','une entrée|une pièce|un meuble|un bureau|une chaise de bureau|un fauteuil|une table|une étagère|un placard|une armoire|une lampe|un tapis|un rideau|un miroir|un mur|un objet'],
  ['J’ai mal {word}.','la tête=à la tête|le cou=au cou|la gorge=à la gorge|l’épaule=à l’épaule|le bras=au bras|le coude=au coude|le poignet=au poignet|la main=à la main|un doigt=au doigt|le dos=au dos|le ventre=au ventre|la jambe=à la jambe|le genou=au genou|le pied=au pied|un œil=aux yeux|une dent=à une dent|une oreille=à l’oreille|l’avant-bras=à l’avant-bras'],
  ['Le médecin parle de {word}.','un symptôme|une douleur|une sensation|la fièvre|la toux|la prévention|une posture'],
  ['Il faut prendre {word}.','un médicament|la carte Vitale'],
  ['Montre {word} à la pharmacie.','une ordonnance=ton ordonnance'],
  ['Pour la recette, il faut {word}.','un ingrédient|un citron|une olive|l’huile|la farine|une épice|une botte de radis|un pot de yaourt|un sachet de levure|une gousse d’ail|un bouquet de coriandre|un verre|un bol|un saladier|une poêle|une casserole|un couteau|un four|un couvercle'],
  ['Je peux {bare} le mélange.','chauffer|verser|mélanger|servir'],
  ['Il faut {bare} les légumes.','laver|éplucher|couper|ajouter|faire cuire'],
  ['On prépare {word}.','une entrée|un plat principal|un dessert|une soupe|une salade|un tajine'],
  ['Nous avons fêté {word}.','une naissance|un mariage|Noël|le Nouvel An|Pâques'],
  ['Il a reçu {word}.','un diplôme|une invitation|une attention|un cadeau commun|un bouquet|une carte'],
  ['Écris à {word}.','un collègue|une collègue'],
  ['On va {bare} samedi.','se marier|déménager|organiser une fête'],
  ['On lui prépare {word}.','une fête|un pot de départ'],
  ['Je suis {bare}.','français/française=française|américain/américaine=américain|espagnol/espagnole=espagnole|italien/italienne=italien|brésilien/brésilienne=brésilienne|marocain/marocaine=marocain|kényan/kényane=kényane|japonais/japonaise=japonais|allemand/allemande=allemande|coréen/coréenne=coréenne|chinois/chinoise=chinoise|portugais/portugaise=portugais|belge|suisse|turc/turque=turque|grec/grecque=grecque'],
  ['On se retrouve {bare}.','la matinée=dans la matinée|l’après-midi=cet après-midi|la soirée=en début de soirée|le week-end=ce week-end'],
  ['Je voyage {word}.','l’Afrique=en Afrique|l’Amérique=en Amérique|l’Asie=en Asie|l’Europe=en Europe|l’Océanie=en Océanie|la France=en France|le Canada=au Canada|les États-Unis=aux États-Unis|les Pays-Bas=aux Pays-Bas|l’Australie=en Australie|l’Équateur=en Équateur|Madagascar=à Madagascar|l’Ouzbékistan=en Ouzbékistan'],
  ['Ce festival a réuni {word} personnes.','cent|deux cents|deux cent un|mille|deux mille|un million|deux millions'],
  ['Je rencontre {word}.','un étudiant|un professeur|un partenaire|un voyageur|un proche|un organisateur|un participant'],
  ['Nous avons choisi {word}.','une destination|une brochure|une attraction|un itinéraire|une randonnée urbaine|une date'],
  ['Nous avons pris {word}.','un vélo|une trottinette'],
  ['Le sac est {word} la chaise.','loin de|à côté de|devant|derrière|sur'],
  ['Le café est {word} la gare et le musée.','entre'],
  ['Le livre est {word} le sac.','dans'],
  ['On se retrouve {word} la rue.','au coin de'],
  ['C’est le {bare} jour du voyage.','premier/première=premier|deuxième|troisième|quatrième|cinquième|sixième|neuvième'],
  ['Je vais {bare} le pont.','traverser|longer'],
  ['Le train part de {word}.','une gare|un quai'],
  ['Descendez {word}.','un arrêt=au prochain arrêt|une station=à la prochaine station'],
  ['Ma sœur et moi avons {word}.','un lien de parenté|une affinité=des affinités'],
  ['J’habite {word}.','chez mes parents|un centre-ville=en centre-ville|un quartier=dans ce quartier|un arrondissement=dans le premier arrondissement|un studio=dans un studio|la colocation=en colocation'],
  ['Je peux {bare} la réunion.','reporter|annuler|commencer|terminer'],
  ['Je dois {bare} le salon.','nettoyer'],
  ['Je prends mon petit-déjeuner {word} le cours.','avant|après'],
  ['Je prends des notes {word} la réunion.','pendant'],
  ['Je travaille {word} neuf heures à midi.','de… à…=de'],
  ['Je travaille chez moi {word}.','presque jamais=mais presque jamais le soir'],
  ['Je travaille {word} chez moi.','toujours|souvent|rarement'],
  ['Je travaille {word} le week-end.','parfois'],
  ['Je ne travaille {word} le dimanche.','jamais'],
  ['Je prends {word} au petit-déjeuner.','un peu de=un peu de lait|beaucoup de=beaucoup de fruits|trop de=trop de sucre|assez de=assez de pain|une portion de=une portion de fruits|un verre de=un verre d’eau|une bouteille de=une bouteille d’eau|un morceau de=un morceau de pain'],
  ['Ajoutez {word}.','un gramme=un gramme de sel|un kilo=un kilo de tomates|un litre=un litre d’eau|un centilitre=un centilitre d’huile|une pincée=une pincée de sel|une cuillère à soupe=une cuillère à soupe d’huile|une cuillère à café=une cuillère à café de sucre|une tranche=une tranche de citron'],
  ['On part en voyage {word}.','le printemps=au printemps|l’été=en été|l’automne=en automne|l’hiver=en hiver'],
  ['Lille est {word} de la France.','le nord=dans le nord'],
  ['Marseille est {word} de la France.','le sud=dans le sud'],
  ['Cette ville est {word} du pays.','l’est=à l’est|l’ouest=à l’ouest'],
  ['Nous passons la journée {word}.','en mer|en forêt|à la montagne'],
  ['Il fait {word} aujourd’hui.','un degré=deux degrés'],
  ['Il faut {bare} un château.','découvrir|choisir|visiter'],
  ['On peut {bare} un cadeau.','offrir|proposer|accepter|refuser'],
  ['C’est un village {bare}.','magnifique|historique|pittoresque'],
  ['Elle est {bare} de son séjour.','déçu(e)=déçue|ravi(e)=ravie'],
  ['Elle est {bare} par le prix.','surpris(e)=surprise'],
  ['Je cherche un produit {bare}.','frais/fraîche=frais|sucré(e)=sucré|salé(e)=salé|bio|local(e)=local'],
  ['Je prépare un repas {bare}.','végétarien(ne)=végétarien|équilibré(e)=équilibré'],
  ['Elle suit un régime {bare}.','flexitarien(ne)=flexitarien'],
  ['Le fauteuil est {bare}.','sombre|clair(e)=clair|doux/douce=doux'],
  ['La pièce est {bare}.','lumineux/lumineuse=lumineuse'],
  ['Il y a un mur {bare}.','blanc/blanche=blanc|noir(e)=noir|gris(e)=gris|bleu(e)=bleu|vert(e)=vert|rouge|jaune|rose|orange|marron|violet/violette=violet|beige'],
  ['La table est en {bare}.','le bois|le métal'],
  ['Nous avons trouvé un {bare} appartement.','nouveau/nouvel/nouvelle=nouvel|beau/bel/belle=bel'],
  ['J’ai rendez-vous chez {word}.','un médecin=le médecin'],
  ['Je voudrais {word}.','un cabinet médical=prendre rendez-vous au cabinet médical|une consultation=prendre rendez-vous pour une consultation'],
  ['Elle a commencé à {bare} hier.','tousser|bouger'],
  ['Je suis {bare} après le travail.','être fatigué(e)=fatiguée'],
  ['J’ai {bare} sans manteau.','avoir froid=froid'],
  ['Je ne me sens pas {bare} aujourd’hui.','se sentir bien=bien'],
  ['Il faut {bare} la casserole.','couvrir'],
  ['On peut {bare} le riz dans le bol.','mettre'],
  ['Je suis {word} en mai.','naître=née'],
  ['Il va {bare} en juin.','obtenir son diplôme|prendre sa retraite'],
  ['On se retrouve {word}.','en début d’année|fin décembre|au mois de mai'],
  ['Je veux {bare} mon collègue.','féliciter|remercier|inviter'],
  ['Tu peux {bare} une date.','proposer'],
  ['Nous avons commencé {word}.','une recette|une étape|une rétrospective'],
  ['J’ai écrit {word} sur la carte.','Félicitations !=« Félicitations ! »|Joyeux anniversaire !=« Joyeux anniversaire ! »|Bonne année !=« Bonne année ! »|Meilleurs vœux !=« Meilleurs vœux ! »|Bonnes fêtes !=« Bonnes fêtes ! »|Joyeux Noël !=« Joyeux Noël ! »'],
  ['{word}', 'Bonjour !=Bonjour, j’ai rendez-vous à dix heures.|Enchanté(e) !=Enchantée, je m’appelle Lina.|épeler=Pouvez-vous épeler votre nom ?|répéter=Pouvez-vous répéter le numéro ?|parler=Je parle français avec mes amis.|adorer=J’adore danser.|aimer=J’aime écouter de la musique.|préférer=Je préfère le thé au café.|où ?=Où est la gare ?|quand ?=Quand commence le cours ?|qui ?=Qui organise la rencontre ?|Au revoir !=Au revoir, à lundi !|À bientôt !=Merci pour le café. À bientôt !|À demain !=Bonne soirée et à demain !|Bonne journée !=Au revoir, bonne journée !|Bonne soirée !=Merci et bonne soirée !|Super !=Tu as obtenu ton diplôme ? Super !|Génial !=On se retrouve demain ? Génial !|Quelle bonne nouvelle !=Tu as trouvé un logement ? Quelle bonne nouvelle !|Dommage !=Tu ne peux pas venir ? Dommage !|Ça alors !=Tu connais aussi Lina ? Ça alors !|Coucou !=Coucou, tu es libre ce soir ?|Bisous !=À demain, bisous !|À plus !=Je dois partir. À plus !|Il pleut.=Il pleut, prends un parapluie.|Il neige.=Il neige depuis ce matin.|J’ai trouvé ça génial.=J’ai trouvé ça génial, surtout le concert.|C’était incroyable !=Le concert ? C’était incroyable !|Avec plaisir !=Tu veux venir dîner ? — Avec plaisir !|Tu veux venir ?=On va au cinéma. Tu veux venir ?']
,
  ['{word}', 'l’alphabet=Pouvez-vous réciter l’alphabet ?|une nationalité=Quelle est votre nationalité ?|l’âge=À quel âge as-tu commencé le français ?|un anniversaire=Fêter un anniversaire.|un calendrier=Note le rendez-vous dans le calendrier.|le premier=Le premier cours est lundi.|un mois=Je reste un mois en France.|un contact=Ajouter un contact sur son téléphone.|un point=Dans une adresse mail, . se lit « point ».|une arobase=Dans une adresse mail, @ se lit « arobase ».|un tiret=Écris ton prénom, un tiret, puis ton nom.|un tiret bas=Le signe _ s’appelle un tiret bas.|une fiche-profil=Complète ta fiche-profil avec ton nom et tes coordonnées.|un enfant=Elle a un enfant de six ans.|les goûts=Nous avons les mêmes goûts musicaux.|un centre d’intérêt=Le dessin est l’un de mes centres d’intérêt.'],
  ['{word}', 'apprendre=J’apprends à parler français.|comprendre=Je comprends le français quand tu parles lentement.|étudier=Elle étudie à Paris.|l’apprentissage=L’apprentissage d’une langue prend du temps.|les études=Il poursuit ses études à Lyon.|le travail=Je vais au travail à vélo.|travailler=Elle travaille comme photographe.|le plaisir=J’ai le plaisir de vous inviter.|l’amour=Son amour de la musique remonte à l’enfance.|partager=Partager une recette avec ses amis.|échanger=On échange nos numéros ?|une raison=Pour quelle raison veux-tu apprendre le français ?|une profession=Quelle est votre profession ?|un métier=Elle exerce le métier d’architecte.|un/une graphiste=Il travaille comme graphiste.|un/une architecte=Elle est architecte.|un/une photographe=Il travaille comme photographe.|un/une journaliste=Elle est journaliste.|un pays=Tu viens de quel pays ?|une ville=Vous habitez dans quelle ville ?|un continent=L’Europe est un continent.|un jour de repos=Le dimanche est mon jour de repos.|une année=J’ai passé une année au Canada.|francophone=Le Québec est une région francophone.|en 2025=Le festival a eu lieu en 2025.|un café des langues=On pratique le français dans un café des langues.|animer=Elle anime une rencontre en français.|un échange=Participer à un échange linguistique.|une conversation=Engager une conversation avec quelqu’un.|discuter=On peut discuter de ce film après la projection.|se rencontrer=Nous nous rencontrons pour la première fois.|du monde entier=Le festival accueille des artistes du monde entier.|un pays d’origine=Quel est ton pays d’origine ?|prendre congé=Il a pris congé après le dîner.'],
  ['{word}', 'un hôte=Notre hôte nous a montré la chambre.|un commentaire=Laisser un commentaire après son séjour.|un prix=Le prix comprend le petit-déjeuner.|réserver=Je voudrais réserver une chambre pour deux nuits.|sympathique=L’hôte est très sympa.|attentionné(e)=L’hôtesse est attentionnée avec les voyageurs.|gratuit(e)=L’entrée du musée est gratuite.|un coup de cœur=Cette petite épicerie est mon coup de cœur du quartier.|un code postal=Écrivez le code postal avant le nom de la ville.|une commande=Passer une commande au restaurant.|faire un achat=Je peux faire un achat en ligne.|aller=On va au musée en métro.|tourner=Tournez à gauche après le pont.|continuer=Continuez tout droit jusqu’au marché.|un pont=Traversez le pont, puis tournez à droite.|une rivière=La rivière traverse le village.|d’abord=D’abord, prenez le métro.|puis=Traversez la place, puis prenez la première rue à gauche.|enfin=Enfin, tournez à droite au niveau du musée.'],
  ['{word}', 'un loisir=La lecture est mon loisir préféré.|faire du dessin=Je fais du dessin le dimanche.|jouer du piano=Ma sœur joue du piano.|jouer au tennis=On joue au tennis samedi ?|une famille d’accueil=Elle loge chez une famille d’accueil.|un demi-frère=Mon demi-frère et moi avons le même père.|une demi-sœur=Ma demi-sœur et moi avons la même mère.|un mari=Je voyage avec mon mari.|une femme=Il parle de sa femme.|un appel=J’attends un appel de mon frère.|appeler=J’appelle ma sœur ce soir.|rappeler=Tu peux me rappeler plus tard ?|laisser un message=Elle ne répond pas. Je vais laisser un message.|une nouvelle=J’ai une bonne nouvelle à t’annoncer.|annoncer=Elle annonce son mariage à ses parents.|réagir=Comment as-tu réagi à cette nouvelle ?'],
  ['{word}', 'un agenda partagé=Ajoute la réunion à l’agenda partagé.|être disponible=Tu es disponible à dix heures ?|être occupé(e)=Je suis occupée ce matin.|s’endormir=Je m’endors en lisant.|prendre son petit-déjeuner=Je prends mon petit-déjeuner à sept heures.|et quart=On se retrouve à huit heures et quart.|un colocataire=Ma colocataire fait les courses ce soir.|une règle=Il faut respecter les règles de la colocation.|le respect=Le respect des horaires est important.|la propreté=Il faut veiller à la propreté de la cuisine.|l’hygiène=Se laver les mains est une règle d’hygiène.|une tâche ménagère=On partage les tâches ménagères.|participer à=Elle participe à la réunion.'],
  ['{word}', 'une région=Je découvre une région du sud de la France.|une frontière=Le train traverse la frontière.|le relief=Le relief de cette région est montagneux.|la météo=Regarde la météo avant de partir.|le climat=Le climat est doux près de la mer.|la température=La température dépasse trente degrés.|une saison=Quelle est ta saison préférée ?|le patrimoine=Nous avons découvert le patrimoine de la région.|un produit de la région=On déguste des produits de la région.|un saut=Elle a fait un saut en parachute.|un vol=Le vol pour Paris part demain matin.|voler=Les oiseaux volent au-dessus du lac.|une appréciation=Laisse une appréciation sur la visite guidée.'],
  ['{word}', 'l’alimentation=Il veut améliorer son alimentation.|une habitude alimentaire=Prendre un petit-déjeuner à la maison est une habitude alimentaire.|un caddie=Je prends un caddie à l’entrée du supermarché.|les légumes secs=Les lentilles font partie des légumes secs.|les matières grasses=Cette recette contient peu de matières grasses.|les protéines animales=Les œufs apportent des protéines animales.|un aménagement=L’aménagement du studio permet de gagner de la place.|la décoration=Elle choisit des couleurs claires pour la décoration.|la santé=Marcher tous les jours est bon pour la santé.'],
  ['{word}', 'la charcuterie=On a préparé un plateau de charcuterie.|une cérémonie=La cérémonie de mariage commence à midi.|un déménagement=Nous préparons notre déménagement.|des retrouvailles=La fête était l’occasion de belles retrouvailles.|une année civile=L’année civile commence en janvier.|une année scolaire=L’année scolaire se termine en été.|la rentrée=On achète les fournitures avant la rentrée.|les grandes vacances=Ils partent à la mer pendant les grandes vacances.|un départ à la retraite=On organise un pot pour son départ à la retraite.']
];
const frUsageKey = value => value.toLowerCase().replace(/[‘']/g,'’').split(' / ')[0]
  .replace(/[.!?…]+$/,'').trim();
const FR_CARD_EXAMPLES = new Map(FR_CARD_CONTEXTS.flatMap(([pattern,list])=>list.split('|').map(row=>{
  const [head,chosen=head] = row.split('=');
  const bare = chosen.replace(/^(?:le |la |les |un |une |des |l’)/,'');
  return [frUsageKey(head),pattern.replace('{word}',chosen).replace('{bare}',bare)];
})));

function cardContextNote(example) {
  if (!example) return null;
  if (/^parler (?:français|anglais|allemand|espagnol|italien|portugais|arabe|mandarin|coréen|japonais|russe)$/.test(example)) {
    return ['После parler название языка обычно идёт без артикля.', 'Parler dan keyin til nomi odatda artiklsiz keladi.'];
  }
  if (/^Je voyage (?:en|au|aux|à) /.test(example)) {
    return ['Предлог показывает направление. Сравни en France, au Canada и aux Pays-Bas. Для происхождения употребляются de, du или des.', 'Predlog yo‘nalishni bildiradi. En France, au Canada va aux Pays-Bas ni solishtiring. Kelib chiqish uchun de, du yoki des ishlatiladi.'];
  }
  if (example.startsWith('Je suis ') && /(?:française|américain|espagnole|italien|brésilienne|marocain|kényane|japonais|allemande|coréenne|chinoise|portugais|belge|suisse|turque|grecque)\.$/.test(example)) {
    return ['После être национальность выражается прилагательным без артикля. Оно согласуется с человеком и пишется со строчной буквы.', 'Être dan keyin millat artiklsiz sifat bilan aytiladi. Sifat shaxsga moslashadi va kichik harf bilan yoziladi.'];
  }
  if (example.startsWith('Le cours commence en ')) {
    return ['Месяцы пишутся со строчной буквы. Для действия в каком-то месяце используй en, для конкретной даты — le.', 'Oy nomi kichik harf bilan yoziladi. Muayyan oy uchun en, aniq sana uchun le ishlatiladi.'];
  }
  if (example.startsWith('Il travaille comme ')) {
    return ['Чтобы назвать профессию, можно сказать travailler comme + профессия. В такой фразе артикль обычно опускают.', 'Kasbni aytishda travailler comme + kasb ishlatiladi. Bu tuzilishda artikl odatda tushiriladi.'];
  }
  if (example.startsWith('Je rends visite à ')) {
    return ['Вместо un или une поставь притяжательную форму, чтобы назвать своего родственника. Например, mon перед существительным мужского рода и ma перед женским.', 'O‘z qarindoshingiz haqida gapirganda un yoki une o‘rniga egalik shaklini qo‘ying. Masalan, muzakkar uchun mon, muannas uchun ma.'];
  }
  if (example.startsWith('J’ai mal ')) {
    return ['Чтобы сказать, где болит, после avoir mal поставь à и артикль части тела. À + le сливаются в au, à + les — в aux.', 'Og‘riq joyini aytishda avoir mal dan keyin à va tana a’zosining artikli qo‘yiladi. À + le = au, à + les = aux.'];
  }
  if (example.startsWith('Il y a un mur ')) {
    return ['Во французском цвет обычно ставится после существительного. Большинство цветов согласуются с ним, а orange и marron остаются неизменными.', 'Fransuz tilida rang odatda otdan keyin keladi. Ko‘p ranglar otga moslashadi, orange va marron esa o‘zgarmaydi.'];
  }
  if (example.startsWith('Il y a ') || example.startsWith('Dans le logement, il y a ') || example.startsWith('Dans le studio, il y a ')) {
    return ['Используй il y a, чтобы сказать, что есть в комнате, доме или районе. Il y a остаётся тем же и перед множественным числом.', 'Xona, uy yoki mahallada nima borligini il y a bilan ayting. Ko‘plik oldidan ham il y a o‘zgarmaydi.'];
  }
  if (example.startsWith('Je prends ') && /^Je prends (du|de la|de l’|des) /.test(example)) {
    return ['Когда берёшь какое-то количество продукта, ставь du, de la или de l’. Если берёшь несколько штук, можно использовать des.', 'Mahsulotning bir qismini olganda du, de la yoki de l’ qo‘yiladi. Bir nechta dona uchun des ishlatilishi mumkin.'];
  }
  if (example.startsWith('Il faut prendre ') && /^Il faut prendre (un|une|des) /.test(example)) {
    return ['Il faut + инфинитив помогает сказать, что нужно взять с собой. Спряжение требуется только в форме il faut.', 'Il faut + infinitiv o‘zingiz bilan nima olish kerakligini bildiradi. Il faut shakli o‘zgarmaydi.'];
  }
  if (example.startsWith('Je vais me ') || example.startsWith('Je vais m’')) {
    return ['После je vais сам глагол остаётся в инфинитиве. Возвратное se меняется на me, а перед гласной — на m’.', 'Je vais dan keyin fe’l infinitivda qoladi. O‘zlik se olmoshi me ga, unli oldidan m’ ga o‘zgaradi.'];
  }
  if (example.startsWith('Il faut ') && example.endsWith(' les légumes.')) {
    return ['В инструкции il faut + инфинитив говорит, что нужно сделать с продуктом. В краткой записи рецепта можно начать сразу с инфинитива.', 'Ko‘rsatmada il faut + infinitiv mahsulot bilan nima qilish kerakligini aytadi. Qisqa retseptda infinitivdan boshlash mumkin.'];
  }
  return null;
}

function frenchCardUsage(entry) {
  const key = frUsageKey(entry.fr);
  const note = FR_CARD_USAGE.get(key);
  if (note) return {note:[note[0],note[1]],example:note[2]};
  const example = FR_CARD_EXAMPLES.get(key);
  const notePair = entry.curriculumNote?.every(Boolean) ? entry.curriculumNote : cardContextNote(example);
  return {note:notePair,example};
}
