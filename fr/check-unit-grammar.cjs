const fs=require('node:fs');
const assert=require('node:assert/strict');
const root=__dirname;
const files=['book-lexicon.js','grammar-supplement.js','grammar-guidance.js','unit-grammar.js'].map(name=>fs.readFileSync(root+'/'+name,'utf8'));
const {lex,tasks,choices}=new Function(files.join('\n')+';return {lex:FR_BOOK_LEXICON,tasks:FR_UNIT_EXERCISES,choices:frenchGrammarChoices}')();
const words=s=>(s.toLowerCase().match(/[a-zàâäçéèêëîïôöùûüÿœæ]+/gu)||[]);
const functional=new Set(words("je j tu il elle on nous vous ils elles un une le la l les du de d des au aux en à ne n pas se s me m te t sa ses ma mes ton ta tes nos notre votre vos mon leur leurs son quel quelle ce cet cette ces y lui eux et avec vers oui si lina léo"));
const first=new Map();
for(const[id,fr] of lex)for(const word of words(fr))if(!first.has(word))first.set(word,+id[0]);
// Function words, proper names and the labels used to name grammar forms.
for(const word of words('passé récent futur proche c Anna Emma Nina Paul Hugo Léa')) functional.add(word);
// Vocabulary introduced in the corresponding grammar or numbers lesson.
const grammarVocabulary = {
  1:'être suis es est sommes êtes sont avoir ai as a avons avez ont appelle appelez appelons appellent vingt sept huit neuf dix onze douze treize quatorze',
  2:'venir venons venez viennent vient viens',
  3:'beau bel belle',
  4:'jouer joue joues jouons jouez jouent',
  5:'devoir pouvoir peux peut pouvons pouvez peuvent vouloir veux veut voulons voulez veulent heures',
  7:'manger'
};
for(const [unit,group] of Object.entries(grammarVocabulary)) for(const word of words(group)) {
  first.set(word,Math.min(first.get(word) ?? Infinity,+unit));
}
const inflections = {
  étudiant:'étudiants',étudiante:'étudiantes',parler:'parle parles parlons parlez parlent',aimer:'aime aimes aimons aimez aiment',
  voyager:'voyageons voyagez voyagé voyages voyagent',partager:'partage partageons partagez partages partagent',échanger:'échangeons échangent échanges échangez',
  travailler:'travaille travailles travaillez travaillons travaillé',apprendre:'apprend apprends apprenons apprenez apprennent',
  musée:'musées',train:'trains',chambre:'chambres',quai:'quais',aller:'vais vas va vont allons allez allées',frère:'frères',
  lever:'lève lèves levons levez lèvent levé levée levés levées',doucher:'douche douches douchons douchez douchent',
  coucher:'couche couches couchons couchez couchent couché couchée couchés couchées',réveiller:'réveillé réveillée réveillés réveillées',
  devoir:'dois doit devons devez doivent',commencer:'commence',
  choisir:'choisis choisit choisissons choisissez choisissent choisi',visiter:'visité visitez visitons',
  partir:'parti',traverser:'traversé traversez traversons',prendre:'pris prenons prenez',tourner:'tourne tournons tournez',
  continuer:'continue continuons',longer:'longe longeons longez',découvrir:'découvert découvrons découvrez',
  manger:'mange manges mangeons mangez mangent',reposer:'repose reposons reposez',habiller:'habille habillons habillez',
  mettre:'mets met mettons mettez mettent',fruit:'fruits',carotte:'carottes',banane:'bananes',poire:'poires',pomme:'pommes',orange:'oranges',œuf:'œufs',
  inviter:'invite',recette:'recettes',ajouter:'ajoute',couper:'coupez',olive:'olives',mélanger:'mélanges',tomate:'tomates',
  collègue:'collègues',cousin:'cousins',servir:'sert',offrir:'offre offres',marier:'mariée mariées mariés'
};
for(const [base,forms] of Object.entries(inflections)) {
  assert(first.has(base),'Missing base form: '+base);
  for(const word of words(forms)) first.set(word,Math.min(first.get(word) ?? Infinity,first.get(base)));
}
const unknown={};
for(const task of tasks)for(const word of words(task.solution+' '+task.title.replace(/\((?:[^()]*\/[^()]*)\)/g,''))) {
 if(functional.has(word)||first.get(word)<=task.unit)continue;
 (unknown[word]??=new Set()).add(task.unit+'/'+(first.get(word)||'—'));
}
assert.deepEqual(Object.fromEntries(Object.entries(unknown).map(([word,units])=>[word,[...units]])),{});
assert.equal(new Set(tasks.map(task=>task.id)).size,tasks.length);
const counts=Array.from({length:8},(_,i)=>tasks.filter(task=>task.unit===i+1).length);
const byTopic = new Map();
for (const task of tasks) {
  assert(task.rule?.every(Boolean),task.id);
  if (task.kind==='choice') {
    const options=choices(task);
    assert.equal(new Set(options).size,3,task.id);
    assert(options.every(Boolean) && options.includes(task.accepted[0]),task.id);
  }
  byTopic.set(task.topic[0],(byTopic.get(task.topic[0]) || 0)+1);
}
assert([...byTopic.values()].every(count=>count===24));
console.log('Vocabulary audit passed. '+byTopic.size+' topics × 24 questions. By unit: '+counts.join(', '));
