// Additional French grammar prompts. Forms are keyed to their subject and
// contexts use words already introduced in the corresponding dossier.
const FR_PERSONS = 'Je|Tu|Il|Nous|Vous|Ils'.split('|');
const frForms = (forms, make) => FR_PERSONS.flatMap((subject,index) =>
  make(subject,index).map(title=>[title,forms.split('|')[index]]));
const frNouns = (forms, make) => Object.entries(forms).flatMap(([answer,words]) =>
  words.split('|').map(word=>[make(word,answer),answer]));
const frCross = (rows, contexts, make) => rows.flatMap(row => contexts.map(context=>make(row,context)));
const FR_GRAMMAR_SUPPLEMENT = {
  'Articles indéfinis': frNouns({
    un:'prénom|nom|numéro|téléphone|anniversaire|calendrier|mois|contact|tiret|enfant|souvenir',
    une:'lettre|voyelle|consonne|nationalité|date|adresse|arobase|fiche-profil|affinité'
  },word=>'___ '+word),
  'Être au présent': frForms('suis|es|est|sommes|êtes|sont',(s,i)=>
    ['en couple','avec Lina','avec Léo','en classe'].map(context=>s+' ___ '+context+'.')),
  'Se présenter': frForms('m’appelle|t’appelles|s’appelle|nous appelons|vous appelez|s’appellent',(s,i)=>
    (i<3?['Anna','Léo','Emma','Lina','Paul','Nina']:['Anna et Léo','Lina et Emma','Paul et Nina','Hugo et Léa'])
      .map(name=>s+' ___ '+name+'.')),
  'Avoir au présent': frForms('ai|as|a|avons|avez|ont',(s,i)=>
    ['dix-huit','dix-neuf','vingt et un','vingt-deux'].map(age=>(i===0?'J’':s+' ')+'___ '+age+' ans.')),
  'Quel et quelle': frCross([
    ['prénom','Quel','ton','votre'],['nom de famille','Quel','ton','votre'],
    ['numéro de téléphone','Quel','ton','votre'],['âge','Quel','ton','votre'],
    ['adresse mail','Quelle','ton','votre'],['nationalité','Quelle','ta','votre'],
    ['date d’anniversaire','Quelle','ta','votre']
  ],[0,1,2,3],([noun,answer,informal,formal],type)=>[
    ['___ est '+informal+' '+noun+' ?','___ est '+formal+' '+noun+' ?',
      'C’est ___ '+noun+' ?','Et toi, ___ est '+informal+' '+noun+' ?'][type],answer]),
  'Négation simple': frCross([
    ['Je','parle','espagnol'],['Tu','parles','italien'],['Elle','parle','japonais'],['Nous','parlons','anglais'],
    ['Vous','parlez','allemand'],['Ils','parlent','arabe'],['Je','aime','la musique'],['Tu','aimes','le sport'],
    ['Elle','aime','la lecture'],['Nous','aimons','le cinéma'],['Vous','aimez','la musique'],['Elles','aiment','le sport']
  ],[false,true],([subject,verb,object],end)=>{
    const prefix=verb.startsWith('a')?'n’':'ne ';
    return [end?subject+' '+prefix+verb+' ___ '+object+'.':subject+' ___'+(prefix==='ne '?' ':'')+verb+' pas '+object+'.',
      end?'pas':prefix.trim()];
  }),
  'Verbes en -ger': [
    ...frForms('voyage|voyages|voyage|voyageons|voyagez|voyagent',s=>
      [s+' ___ en France. (voyager)',s+' ___ au Canada. (voyager)']),
    ...frForms('partage|partages|partage|partageons|partagez|partagent',s=>
      [s+' ___ un souvenir. (partager)',s+' ___ des souvenirs. (partager)']),
    ...frForms('échange|échanges|échange|échangeons|échangez|échangent',s=>
      [s+' ___ en français. (échanger)',s+' ___ avec Lina. (échanger)'])
  ],
  'Pays et prépositions': frCross([
    ['France','en','de'],['Canada','au','du'],['Pays-Bas','aux','des'],['Australie','en','d’'],
    ['Équateur','en','d’'],['États-Unis','aux','des']
  ],[['Elle travaille','destination'],['Nous voyageons','destination'],['Je viens','origine'],['Ils viennent','origine']],
  ([country,where,from],[clause,kind])=>[clause+' ___'+(kind==='origine'&&from==='d’'?'':' ')+country+'.',kind==='origine'?from:where]),
  'Apprendre et venir': [
    ...frForms('apprends|apprends|apprend|apprenons|apprenez|apprennent',s=>
      ['le français','l’anglais','l’espagnol'].map(language=>(s==='Je'?'J’':s+' ')+'___ '+language+'. (apprendre)')),
    ...frForms('viens|viens|vient|venons|venez|viennent',s=>
      ['de France','du Canada','des Pays-Bas'].map(origin=>s+' ___ '+origin+'. (venir)'))
  ],
  'Oui et si': frCross([
    ['parlez','français'],['parlez','anglais'],['parlez','italien'],['parlez','espagnol'],
    ['travaillez','en France'],['travaillez','au Canada'],['voyagez','en France'],['voyagez','aux Pays-Bas']
  ],[0,1,2],([verb,context],style)=>[
    (style===0?'Vous '+verb:style===1?'Vous ne '+verb+' pas':'Est-ce que vous '+verb)+' '+context+' ? — ___ !',
    style===1?'Si':'Oui']),
  'Articles démonstratifs': frNouns({
    ce:'lit|canapé|digicode|restaurant|café|bar|train|bus|tramway|quai|pont|parking',
    cet:'immeuble|ascenseur|arrêt|hôtel',cette:'gare|place|boulangerie|épicerie|station|baignoire|chaise|rue',
    ces:'toilettes|chaises|chambres|appartements'
  },word=>'___ '+word),
  'Destination et transport': frCross([
    ['au','restaurant'],['au','théâtre'],['à la','boulangerie'],['à la','gare'],['à l’','hôtel'],
    ['en','bus'],['en','métro'],['en','voiture'],['en','tramway'],['à','pied']
  ],['Je vais','Tu vas','Elle va','Nous allons'],([answer,place],clause)=>[clause+' ___'+(answer.endsWith('’')?'':' ')+place+'.',answer]),
  'Localisation et articles contractés': frCross([
    ['du','musée'],['du','théâtre'],['de la','gare'],['de la','boulangerie'],['de l’','hôtel'],
    ['de l’','immeuble'],['des','toilettes'],['des','quais']
  ],['près','à côté','en face','loin'],([answer,noun],preposition)=>[
    'L’appartement est '+preposition+' ___'+(answer.endsWith('’')?'':' ')+noun+'.',answer]),
  'Accord de beau': [
    ['un','beau','salon|balcon|quartier|marché|restaurant|café|théâtre|pont|quai'],
    ['un','bel','immeuble|hôtel|hébergement'],
    ['une','belle','cuisine|chambre|rue|place|avenue|boulangerie|épicerie|gare|cathédrale|rivière|chaise|baignoire']
  ].flatMap(([article,answer,nouns])=>nouns.split('|').map(noun=>[article+' ___ '+noun,answer])),
  'Possessifs': frCross([
    ['je','mon','ma','mes'],['tu','ton','ta','tes'],['elle','son','sa','ses'],
    ['nous','notre','notre','nos'],['vous','votre','votre','vos'],['ils','leur','leur','leurs']
  ],[['père',1],['sœur',2],['parents',3],['grand-père',1],['grand-mère',2]],(row,[noun,index])=>['___ '+noun+' ('+row[0]+')',row[index]]),
  'Jouer à ou de': frCross([
    ['du','piano'],['de la','guitare'],['des','percussions'],['au','foot'],['au','tennis'],['aux','jeux vidéo']
  ],['Je joue','Tu joues','Elle joue','Nous jouons','Vous jouez','Ils jouent'],([answer,noun],clause)=>[clause+' ___ '+noun+'.',answer]),
  'Passé récent et futur proche': frCross([
    ['Je','vais','viens'],['Tu','vas','viens'],['Elle','va','vient'],
    ['Nous','allons','venons'],['Vous','allez','venez'],['Elles','vont','viennent']
  ],['jouer du piano','jouer au tennis','annoncer une nouvelle','arriver'],([s,future,recent],context)=>{
    const elide=/^a/.test(context);
    return elide ? [s+' ___'+context+'. (passé récent)',recent+' d’'] :
      [s+' ___ '+context+' demain. (futur proche)',future];
  }),
  'Pronoms toniques': frCross([
    ['Lina','elle'],['Léo','lui'],['Lina et Anna','elles'],['Léo et Paul','eux'],
    ['Lina et Léo','eux'],['Paul','lui']
  ],['Je joue au tennis','Nous jouons du piano','Elle joue de la guitare','Vous jouez au foot'],
  ([name,answer],clause)=>[clause+' avec ___. ('+name+')',answer])
};
Object.assign(FR_GRAMMAR_SUPPLEMENT, {
  'Verbes pronominaux': [
    ...frForms('me lève|te lèves|se lève|nous levons|vous levez|se lèvent',s=>
      ['le matin','à sept heures'].map(time=>s+' ___ '+time+'. (se lever)')),
    ...frForms('me douche|te douches|se douche|nous douchons|vous douchez|se douchent',s=>
      ['le matin','le soir'].map(time=>s+' ___ '+time+'. (se doucher)')),
    ...frForms('me couche|te couches|se couche|nous couchons|vous couchez|se couchent',s=>
      [s+' ___ à dix heures. (se coucher)'])
  ],
  'Devoir au présent': frForms('dois|dois|doit|devons|devez|doivent',s=>
    ['faire le ménage','faire la lessive','sortir les poubelles','ranger ses affaires','nettoyer la salle de bains'].map(verb=>s+' ___ '+verb+'.')),
  'Pouvoir et vouloir': [
    ...frForms('peux|peux|peut|pouvons|pouvez|peuvent',s=>
      ['fixer un rendez-vous','faire une pause','envoyer un mail'].map(verb=>s+' ___ '+verb+'. (pouvoir)')),
    ...frForms('veux|veux|veut|voulons|voulez|veulent',s=>
      ['commencer la réunion','partir ce soir','prendre le train'].map(verb=>s+' ___ '+verb+'. (vouloir)'))
  ],
  'Horaires': frCross(['sept','huit','neuf','dix','onze','douze','treize','quatorze'],[0,1,2],(hour,style)=>[
    ['Le cours commence ___ '+hour+' heures. (точно / aniq)',
      'Le cours commence ___ '+hour+' heures. (примерно / taxminan)',
      'La réunion continue jusqu’___ '+hour+' heures. (до / gacha)'][style],['à','vers','à'][style]]),
  'Choisir au présent': frForms('choisis|choisis|choisit|choisissons|choisissez|choisissent',s=>
    ['une destination','une visite guidée','un concert','une exposition','un spectacle'].map(object=>s+' ___ '+object+'.')),
  'Passé composé': frCross([
    ['J’','ai'],['Tu ','as'],['Elle ','a'],['Nous ','avons'],['Vous ','avez'],['Ils ','ont']
  ],[
    ['visiter','visité','un château'],['choisir','choisi','une randonnée'],['traverser','traversé','un pont'],
    ['prendre','pris','le train'],['découvrir','découvert','un village']
  ],([subject,aux],[verb,part,noun])=>['Avant-hier, '+subject.toLowerCase()+'___ '+noun+'. ('+verb+')',aux+' '+part]),
  'Impératif': frCross([
      ['tourner','à gauche','Tourne|Tournons|Tournez'],['prendre','le bus','Prends|Prenons|Prenez'],
      ['longer','la rivière','Longe|Longeons|Longez'],['continuer','tout droit','Continue|Continuons|Continuez'],
      ['choisir','une exposition','Choisis|Choisissons|Choisissez'],['visiter','un château','Visite|Visitons|Visitez'],
      ['découvrir','le village','Découvre|Découvrons|Découvrez'],['traverser','le pont','Traverse|Traversons|Traversez'],
      ['tourner','à droite','Tourne|Tournons|Tournez']
    ],['tu','nous','vous'],([verb,noun,forms],person)=>['___ '+noun+' ! ('+verb+', '+person+')',forms.split('|')[['tu','nous','vous'].indexOf(person)]]),
  'Pronom y': frCross([
    ['Tu vas','j’___ vais'],['Vous allez','nous ___ allons'],['Il va','il ___ va'],['Elles vont','elles ___ vont']
  ],['au musée','au château','au marché','à la gare','à la station','à la montagne'],
  ([question,answer],place)=>[question+' '+place+' ? — Oui, '+answer+'.','y']),
  'Articles partitifs': frNouns({
    du:'fromage|beurre|pain|riz|poisson|poulet|lait|sucre|sel',
    'de la':'viande',
    'de l’':'eau',
    des:'pâtes|céréales|fruits|légumes|pommes|carottes|bananes|tomates|poires|oranges|œufs'
  },(noun,answer)=>'Il y a ___'+(answer.endsWith('’')?'':' ')+noun+'.'),
  'Avoir mal à': frCross([
    ['à la','tête'],['à la','gorge'],['au','dos'],['au','genou'],['aux','yeux'],['à l’','épaule'],
    ['à la','main'],['au','pied'],['au','cou'],['au','poignet'],['au','ventre'],['à l’','oreille']
  ],['J’ai','Vous avez','Elle a'],([answer,noun],subject)=>[subject+' mal ___'+(answer.endsWith('’')?'':' ')+noun+'.',answer]),
  'Quantité et négation': frCross([
    'pain','riz','viande','poisson','lait','fromage','eau','oranges','œufs','fruits','légumes','beurre'
  ],['Il y a trop','Il n’y a pas','Il y a beaucoup'],(noun,clause)=>{
    const vowel=/^[aoeœ]/.test(noun);
    return [clause+' ___'+(vowel?'':' ')+noun+'.',vowel?'d’':'de'];
  }),
  'Impératif pronominal': frCross([
      ['se reposer','Repose-toi|Reposons-nous|Reposez-vous','Ne te repose pas|Ne nous reposons pas|Ne vous reposez pas'],
      ['se lever','Lève-toi|Levons-nous|Levez-vous','Ne te lève pas|Ne nous levons pas|Ne vous levez pas'],
      ['se coucher','Couche-toi|Couchons-nous|Couchez-vous','Ne te couche pas|Ne nous couchons pas|Ne vous couchez pas'],
      ['se doucher','Douche-toi|Douchons-nous|Douchez-vous','Ne te douche pas|Ne nous douchons pas|Ne vous douchez pas'],
      ['s’habiller','Habille-toi|Habillons-nous|Habillez-vous','Ne t’habille pas|Ne nous habillons pas|Ne vous habillez pas']
    ],['tu','nous','vous'],([verb,positive,negative],person)=>{
      const index=['tu','nous','vous'].indexOf(person);
      return [
        ['___ ! ('+verb+', '+person+')',positive.split('|')[index]],
        ['___ ! ('+verb+', '+person+', отрицание / inkor)',negative.split('|')[index]]
      ];
    }).flat(),
  'Mettre au présent': frForms('mets|mets|met|mettons|mettez|mettent',s=>
    ['le riz dans un bol','le citron dans un saladier','la poêle au four','le poulet dans la casserole','le sel dans la soupe'].map(noun=>s+' ___ '+noun+'.')),
  'Compléments directs': frCross([
    ['le citron','le'],['la farine','la'],['les tomates','les'],['l’huile','la'],['le riz','le'],['les olives','les']
  ],['Je','Tu','Il','Nous'],([noun,answer],subject)=>{
    const verb={Je:'mets',Tu:'mets',Il:'met',Nous:'mettons'}[subject];
    return [subject+' ___'+(answer==='l’'?'':' ')+verb+'. ('+noun+')',answer];
  }),
  'Compléments indirects': frCross([
    ['à Lina','lui'],['à Léo','lui'],['à mes parents','leur'],['à mes frères','leur'],
    ['aux collègues','leur'],['à ma sœur','lui'],['à mon frère','lui'],['à ses cousins','leur']
  ],[['Je','offre'],['Tu','offres'],['Elle','offre']],([person,answer],[subject,verb])=>[
    subject+' ___ '+verb+' un cadeau. ('+person+')',answer]),
  'Passé composé pronominal': frCross([
    ['Lina','s’est',0],['Léo','s’est',1],['Lina et Anna','se sont',2],['Léo et Paul','se sont',3],
    ['Elle','s’est',0],['Ils','se sont',3]
  ],[
    ['se lever','levée|levé|levées|levés','ce matin'],
    ['se coucher','couchée|couché|couchées|couchés','hier'],
    ['se marier','mariée|marié|mariées|mariés','en février'],
    ['se réveiller','réveillée|réveillé|réveillées|réveillés','à sept heures']
  ],([subject,aux,index],[verb,part,when])=>[subject+' ___ '+when+'. ('+verb+')',aux+' '+part.split('|')[index]]),
  'Présent continu': frForms('suis|es|est|sommes|êtes|sont',s=>
    ['faire la soupe','partager une recette','mettre le riz dans un bol','organiser une fête','ajouter le citron']
      .map(phrase=>s+' ___'+(/^[ao]/.test(phrase)?'':' ')+phrase+'.')).map(([title,answer])=>[
        title,answer+' en train '+(title.includes('___ ')?'de':'d’')])
});
