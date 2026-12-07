// Each group gives the exact form to supply. French free text is authored
// against the cumulative lesson syllabus, including inflected forms.
const FR_GRAMMAR_GROUPS = [
  [1,'Articles indéfinis','Неопределённые артикли','Noaniq artikllar',['Вставь un или une.','Un yoki une ni yozing.'],
    '___ étudiant|un;___ étudiante|une;___ groupe|un;___ classe|une;___ professeur|un;___ langue|une'],
  [1,'Être au présent','Être в настоящем времени','Être hozirgi zamonda',['Впиши форму être в présent.','Être fe’lining hozirgi zamon shaklini yozing.'],
    'Je ___ étudiant.|suis;Tu ___ étudiante.|es;Il ___ professeur.|est;Nous ___ étudiants.|sommes;Vous ___ étudiants.|êtes;Elles ___ étudiantes.|sont'],
  [1,'Se présenter','Знакомство и s’appeler','Tanishuv va s’appeler',['Впиши местоимение и форму s’appeler в présent.','Olmosh va s’appeler fe’lining hozirgi zamon shaklini yozing.'],
    'Je ___ Lina.|m’appelle;Tu ___ Lina.|t’appelles;Vous ___ Lina.|vous appelez'],
  [1,'Avoir au présent','Avoir для возраста','Yoshni aytishda avoir',['Впиши форму avoir в présent.','Avoir fe’lining hozirgi zamon shaklini yozing.'],
    'J’___ vingt ans.|ai;Tu ___ vingt ans.|as;Elle ___ vingt ans.|a;Nous ___ vingt ans.|avons;Vous ___ vingt ans.|avez;Ils ___ vingt ans.|ont'],
  [1,'Quel et quelle','Вопросительные quel и quelle','Quel va quelle so‘roqlari',['Вставь quel или quelle.','Quel yoki quelle ni yozing.'],
    '___ est ton prénom ?|Quel;___ est ton adresse mail ?|Quelle;___ est ton âge ?|Quel'],
  [1,'Négation simple','Отрицание ne… pas','Ne… pas inkori',['Добавь только недостающую часть отрицания ne… pas.','Ne… pas inkorining tushib qolgan qismini yozing.'],
    'Je ___ parle pas français.|ne;Je ___aime pas le cinéma.|n’;Tu ne parles ___ français.|pas'],
  [2,'Verbes en -ger','Глаголы на -ger','-ger bilan tugaydigan fe’llar',['Впиши форму указанного глагола в présent.','Ko‘rsatilgan fe’lning hozirgi zamon shaklini yozing.'],
    'Nous ___ (voyager).|voyageons;Nous ___ (partager).|partageons;Nous ___ (échanger).|échangeons;Vous ___ (voyager).|voyagez;Elle ___ (partager).|partage;Ils ___ (échanger).|échangent'],
  [2,'Pays et prépositions','Страны и предлоги','Mamlakatlar va predloglar',['Вставь предлог, при необходимости с артиклем.','Predlogni, kerak bo‘lsa artikl bilan yozing.'],
    'Je travaille ___ France.|en;Tu travailles ___ Canada.|au;Elle travaille ___ Pays-Bas.|aux;Nous venons ___ France.|de;Vous venez ___ Canada.|du;Elles viennent ___ Pays-Bas.|des'],
  [2,'Apprendre et venir','Спряжение apprendre и venir','Apprendre va venir fe’llari',['Дополни фразу формой указанного глагола в présent.','Gapni ko‘rsatilgan fe’lning hozirgi zamon shakli bilan to‘ldiring.'],
    'Nous ___ le français (apprendre).|apprenons;Ils ___ le français (apprendre).|apprennent;Vous ___ du Canada (venir).|venez;Elles ___ de France (venir).|viennent'],
  [2,'Oui et si','Ответы oui и si','Oui va si javoblari',['Ответь утвердительно. Впиши oui или si.','Tasdiq javobi uchun oui yoki si ni yozing.'],
    'Tu parles français ? — ___, je parle français.|Oui;Tu ne parles pas français ? — ___, je parle français.|Si;Elle ne vient pas du Canada ? — ___, elle vient du Canada.|Si;Vous travaillez en France ? — ___, nous travaillons en France.|Oui;Vous ne travaillez pas en France ? — ___, nous travaillons en France.|Si;Ils viennent des Pays-Bas ? — ___, ils viennent des Pays-Bas.|Oui;Ils ne viennent pas des Pays-Bas ? — ___, ils viennent des Pays-Bas.|Si;Elle apprend le français ? — ___, elle apprend le français.|Oui'],
  [3,'Articles démonstratifs','Указательные формы','Ko‘rsatish shakllari',['Вставь ce, cet, cette или ces.','Ce, cet, cette yoki ces ni yozing.'],
    '___ appartement|cet;___ hébergement|cet;___ cuisine|cette;___ chambre|cette;___ salon|ce;___ musées|ces;___ marché|ce;___ vélo|ce;___ trains|ces;___ gare|cette'],
  [3,'Destination et transport','Направление и транспорт','Yo‘nalish va transport',['Вставь предлог, при необходимости с артиклем.','Predlogni, kerak bo‘lsa artikl bilan yozing.'],
    'Je vais ___ marché.|au;Tu vas ___ musée.|au;Nous voyageons ___ train.|en;Elle va au marché ___ vélo.|à'],
  [3,'Localisation et articles contractés','Расположение и слитные артикли','Joylashuv va qo‘shma artikllar',['Впиши de и артикль, если он нужен.','De va kerakli artiklni yozing.'],
    'L’appartement est à côté ___ marché.|du;L’appartement est près ___ musée.|du;Le salon est à côté ___ cuisine.|de la;La cuisine est à côté ___ascenseur.|de l’;La chambre est près ___ salon.|du;La gare est en face ___ marché.|du;Le marché est près ___ gare.|de la'],
  [3,'Accord de beau','Формы beau, bel и belle','Beau, bel va belle shakllari',['Вставь beau, bel или belle.','Beau, bel yoki belle ni yozing.'],
    'un ___ appartement|bel;une ___ chambre|belle;un ___ musée|beau'],
  [4,'Possessifs','Притяжательные формы','Egalik shakllari',['Вставь притяжательную форму для лица в скобках.','Qavsdagi shaxsga mos egalik shaklini yozing.'],
    '___ mère (je)|ma;___ frères (je)|mes;___ sœur (tu)|ta;___ frère (tu)|ton;___ famille (elle)|sa;___ parents (nous)|nos;___ mère (vous)|votre;___ frère (ils)|leur'],
  [4,'Jouer à ou de','Jouer с à или de','Jouer à yoki de bilan',['Впиши предлог и артикль.','Predlog va artiklni yozing.'],
    'Elle joue ___ guitare.|de la;Nous jouons ___ tennis.|au;Ils jouent ___ foot.|au;Je joue ___ piano.|du;Vous jouez ___ jeux vidéo.|aux;Tu joues ___ percussions.|des'],
  [4,'Passé récent et futur proche','Недавнее прошлое и ближайшее будущее','Yaqin o‘tgan va yaqin kelasi zamon',['Впиши вспомогательную форму по указанной конструкции. В passé récent допиши de/d’.','Ko‘rsatilgan tuzilishga mos fe’lni yozing. Passé récent uchun de/d’ ni ham yozing.'],
    'Tu ___annoncer une nouvelle. (passé récent)|viens d’;Elle ___arriver. (passé récent)|vient d’;On ___ jouer au tennis demain. (futur proche)|va;Ils ___ jouer au tennis demain. (futur proche)|vont;Nous ___ jouer du piano demain. (futur proche)|allons;Vous ___ jouer de la guitare demain. (futur proche)|allez;Ils ___ jouer du piano. (passé récent)|viennent de'],
  [4,'Pronoms toniques','Ударные местоимения','Urg‘uli olmoshlar',['Замени имя в скобках ударным местоимением.','Qavsdagi ismni urg‘uli olmosh bilan almashtiring.'],
    'Je joue au tennis avec ___. (Lina)|elle;Je joue au tennis avec ___. (Léo)|lui;Je joue au tennis avec ___. (Léo et Lina)|eux'],
  [5,'Verbes pronominaux','Возвратные глаголы','O‘zlik fe’llari',['Впиши возвратное местоимение и форму глагола в présent.','O‘zlik olmoshi va fe’lning hozirgi zamon shaklini yozing.'],
    'Je ___ (se lever).|me lève;Tu ___ (se lever).|te lèves;Nous ___ (se lever).|nous levons;Vous ___ (se lever).|vous levez;Elle ___ (se doucher).|se douche;Elles ___ (se coucher).|se couchent'],
  [5,'Devoir au présent','Devoir в настоящем времени','Devoir hozirgi zamonda',['Впиши форму devoir в présent.','Devoir fe’lining hozirgi zamon shaklini yozing.'],
    'Je ___ travailler.|dois;Tu ___ faire la vaisselle.|dois;Elle ___ travailler.|doit;Nous ___ commencer.|devons;Vous ___ commencer.|devez;Ils ___ travailler.|doivent'],
  [5,'Pouvoir et vouloir','Глаголы pouvoir и vouloir','Pouvoir va vouloir fe’llari',['Впиши форму глагола в скобках в présent.','Qavsdagi fe’lning hozirgi zamon shaklini yozing.'],
    'Tu ___ travailler ? (pouvoir)|peux;Nous ___ travailler. (pouvoir)|pouvons;Vous ___ un rendez-vous ? (vouloir)|voulez;Ils ___ travailler. (vouloir)|veulent;Elle ___ se coucher. (vouloir)|veut;Vous ___ sortir. (pouvoir)|pouvez;Ils ___ dormir. (pouvoir)|peuvent;Je ___ faire la vaisselle. (pouvoir)|peux;Nous ___ faire le ménage. (vouloir)|voulons'],
  [5,'Horaires','Предлоги времени','Vaqt predloglari',['Впиши предлог. Учитывай значение в скобках.','Qavsdagi ma’noga mos predlogni yozing.'],
    'La réunion commence ___ neuf heures. (точно / aniq)|à;La réunion commence ___ neuf heures. (примерно / taxminan)|vers;La réunion est de neuf heures ___ dix heures. (до / gacha)|à'],
  [6,'Choisir au présent','Choisir в настоящем времени','Choisir hozirgi zamonda',['Впиши форму choisir в présent.','Choisir fe’lining hozirgi zamon shaklini yozing.'],
    'Je ___ un hébergement.|choisis;Tu ___ une randonnée.|choisis;Elle ___ un musée.|choisit;Nous ___ un château.|choisissons;Vous ___ un appartement.|choisissez;Ils ___ un train.|choisissent'],
  [6,'Passé composé','Passé composé','Passé composé',['Впиши passé composé глагола в скобках.','Qavsdagi fe’lni passé composé shaklida yozing.'],
    'Hier, je ___ (travailler).|ai travaillé;Hier, elle ___ (voyager).|a voyagé;Hier, nous ___ (choisir) un appartement.|avons choisi;Hier, elles ___ (aller) au marché.|sont allées;Avant-hier, elle ___ (visiter) un château.|a visité;Hier, il ___ (partir).|est parti;Hier, vous ___ (choisir) une randonnée.|avez choisi;Avant-hier, ils ___ (traverser) la rivière.|ont traversé;Hier, nous ___ (prendre) le train.|avons pris'],
  [6,'Impératif','Повелительное наклонение','Buyruq mayli',['Впиши impératif глагола для лица в скобках.','Qavsdagi shaxs uchun fe’lning buyruq shaklini yozing.'],
    '___ le château ! (visiter, vous)|Visitez;___ une randonnée ! (choisir, tu)|Choisis;___ le train ! (prendre, nous)|Prenons;___ à droite ! (tourner, tu)|Tourne;___ le musée ! (visiter, nous)|Visitons;___ le pont ! (traverser, vous)|Traversez;___ tout droit ! (continuer, tu)|Continue'],
  [6,'Pronom y','Местоимение места y','Joyni bildiruvchi y olmoshi',['Замени указание места одним местоимением.','Joy ifodasini bitta olmosh bilan almashtiring.'],
    'Tu vas au château ? — Oui, j’___ vais.|y;Vous allez au musée ? — Oui, nous ___ allons.|y'],
  [7,'Articles partitifs','Частичные артикли','Qism artikllari',['Вставь частичный артикль.','Qism artiklini yozing.'],
    'Je mange ___ pain.|du;Tu manges ___ riz.|du;Il mange ___ viande.|de la;Il y a ___eau.|de l’;Nous mangeons ___ pain.|du;Vous mangez ___ viande.|de la;Elles mangent ___ pâtes.|des;Il y a ___ beurre.|du;Tu manges ___ poisson.|du'],
  [7,'Avoir mal à','Аvoir mal à и часть тела','Avoir mal à va tana a’zolari',['Вставь à с нужным артиклем.','À predlogini kerakli artikl bilan yozing.'],
    'Tu as mal ___ tête.|à la;Elle a mal ___ dos.|au;Ils ont mal ___ tête.|à la;Vous avez mal ___ yeux.|aux;Nous avons mal ___épaule.|à l’;J’ai mal ___ genou.|au;Elle a mal ___ main.|à la'],
  [7,'Quantité et négation','Количество и отрицание','Miqdor va inkor',['Вставь de или d’ после количества или отрицания.','Miqdor yoki inkordan keyin de yoki d’ ni yozing.'],
    'Je mange beaucoup ___ riz.|de;Il y a beaucoup ___eau.|d’;Il ne mange pas ___ viande.|de;Il n’y a pas ___eau.|d’;On mange trop ___ sucre.|de'],
  [7,'Impératif pronominal','Повелительное наклонение возвратных глаголов','O‘zlik fe’llarining buyruq mayli',['Впиши повелительную форму вместе с местоимением.','Buyruq shaklini olmosh bilan birga yozing.'],
    '___ ! (se reposer, tu)|Repose-toi;___ ! (se reposer, vous)|Reposez-vous;Ne ___ pas ! (se lever, tu)|te lève'],
  [8,'Mettre au présent','Mettre в настоящем времени','Mettre hozirgi zamonda',['Впиши форму mettre в présent.','Mettre fe’lining hozirgi zamon shaklini yozing.'],
    'Je ___ le riz.|mets;Tu ___ la soupe.|mets;Il ___ le citron.|met;Nous ___ le riz.|mettons;Vous ___ la soupe.|mettez;Elles ___ le citron.|mettent'],
  [8,'Compléments directs','Прямые дополнения','Vositasiz to‘ldiruvchilar',['Замени дополнение в скобках на le, la, l’ или les.','Qavsdagi to‘ldiruvchini le, la, l’ yoki les bilan almashtiring.'],
    'Je ___invite. (Lina)|l’;Tu ___ mets. (le riz)|le;Nous ___ partageons. (la recette)|la;Vous ___ partagez. (les recettes)|les;On ___ajoute. (le citron)|l’;Vous ___ coupez. (les olives)|les;Tu ___ mélanges. (la farine)|la;Il ___ajoute. (l’huile)|l’;Elle ___ sert. (la soupe)|la'],
  [8,'Compléments indirects','Косвенные дополнения','Vositali to‘ldiruvchilar',['Замени дополнение в скобках на lui или leur.','Qavsdagi to‘ldiruvchini lui yoki leur bilan almashtiring.'],
    'Je ___ offre un cadeau. (à Lina)|lui;Tu ___ offres un cadeau. (à tes parents)|leur;Nous ___ parlons. (à Léo)|lui'],
  [8,'Passé composé pronominal','Возвратные глаголы в passé composé','O‘zlik fe’llari passé composé zamonida',['Впиши полную форму passé composé без подлежащего.','Passé composé shaklini egasiz to‘liq yozing.'],
    'Elle ___ en février. (se marier)|s’est mariée;Ils ___ en février. (se marier)|se sont mariés;Elles ___ ce matin. (se lever)|se sont levées'],
  [8,'Présent continu','Действие прямо сейчас','Hozir davom etayotgan harakat',['Чтобы выразить действие прямо сейчас, впиши форму être en train de.','Hozir davom etayotgan harakat uchun être en train de shaklini yozing.'],
    'Je ___ partager la recette.|suis en train de;Tu ___ mettre le riz.|es en train de;Nous ___organiser une fête.|sommes en train d’']
];

const FR_GRAMMAR_TOPIC_SIZE = 24;
const FR_UNIT_EXERCISES = FR_GRAMMAR_GROUPS.flatMap(([unit, topic, ru, uz, label, rows]) => {
  const authored = rows.split(';').map(row=>row.split('|'));
  const knownTitles = new Set(authored.map(([title])=>title));
  const additions = (FR_GRAMMAR_SUPPLEMENT[topic] || []).filter(([title])=>{
    if (knownTitles.has(title)) return false;
    knownTitles.add(title);
    return true;
  });
  const needed = FR_GRAMMAR_TOPIC_SIZE - authored.length;
  if (additions.length<needed) throw new Error(topic+' needs '+needed+' additional questions');
  const selected = Array.from({length:needed},(_,index)=>additions[Math.floor(index*additions.length/needed)]);
  return [...authored,...selected].map(([title,answer],index) => {
    const solution = title.replace('___',answer).replace(/\s*\([^()]*\)/g,'');
    return {id:'fr-unit:' + unit + ':' + title, unit, topic:[topic,ru,uz], title, label, fr:true, accepted:[answer], solution,
      rule:FR_GRAMMAR_RULES[topic], kind:index%3===2?'input':'choice'};
  });
});

const FR_GRAMMAR_FORMS = new Map(FR_GRAMMAR_GROUPS.map(([,topic])=>[topic,
  [...new Set(FR_UNIT_EXERCISES.filter(item=>item.topic[0]===topic).map(item=>item.accepted[0].toLowerCase()))]]));

function frenchGrammarChoices(item) {
  const topic = item.topic[0];
  const correct = item.accepted[0];
  const seed = Array.from(item.id).reduce((hash,char)=>(Math.imul(hash,31)+char.codePointAt(0))>>>0,0);
  let candidates = FR_GRAMMAR_DISTRACTORS[topic] || FR_GRAMMAR_FORMS.get(topic);
  if (topic==='Pays et prépositions') {
    candidates = ['de','du','des','d’'].includes(correct) ? ['de','du','des','d’'] : ['en','au','aux','à'];
  }
  const wrong = candidates.filter(value=>value!==correct.toLowerCase());
  const options = [0,1].map(index=>wrong[(seed+index)%wrong.length]);
  options.splice((seed>>>8)%3,0,correct);
  return options;
}

function frenchGrammarQuotas(pool, units, amount) {
  if (!units.length || !Number.isSafeInteger(amount) || amount<1) return [];
  const base = Math.floor(amount / units.length);
  const extra = amount % units.length;
  const groups = units.map(unit => ({unit,items:pool.filter(item=>item.unit===unit)}));
  // Assign the remainder to units with capacity first. Keep the preview and round identical.
  groups.sort((a,b)=>Number(b.items.length>base)-Number(a.items.length>base) || b.unit-a.unit);
  return groups.map((group,index)=>({...group,quota:base+(index<extra?1:0)})).sort((a,b)=>a.unit-b.unit);
}

function frenchGrammarRound(pool, units, amount, mix) {
  const groups = frenchGrammarQuotas(pool,units,amount);
  const shortages = groups.filter(({items,quota})=>items.length<quota)
    .map(({unit,items,quota})=>({unit,quota,available:items.length}));
  const queue = shortages.length ? [] : mix(groups.flatMap(({items,quota})=>mix(items).slice(0,quota)));
  return {shortages,queue};
}
