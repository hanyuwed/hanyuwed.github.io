// Contexts use basic vocabulary from the current and earlier lessons.
const IT_CONTEXT = {
  'avere fame':['Avere + существительное без артикля описывает состояние.','Avere + artiklsiz ot holatni bildiradi.','Ho fame.'],
  'avere sete':['Чтобы сказать, что хочется пить, употребляй avere.','Chanqoqni avere bilan ifodalang.','Hai sete?'],
  'andare':['Andare a + город, andare in + страна или вид транспорта.','Andare a + shahar, andare in + mamlakat yoki transport.','Vado a Roma in treno.'],
  'piacere':['То, что нравится, определяет число глагола: piace или piacciono.','Yoqadigan narsa fe’lning sonini belgilaydi: piace yoki piacciono.','Mi piacciono gli spaghetti.'],
  'volerci':['Для времени употребляй ci vuole с единственным числом и ci vogliono с множественным.','Vaqt uchun birlikda ci vuole, ko‘plikda ci vogliono ishlatiladi.','Ci vogliono dieci minuti.'],
  'metterci':['В отличие от volerci, здесь есть подлежащее: ci metto, ci metti, ci mette.','Bu tuzilmada ega bor: ci metto, ci metti, ci mette.','Ci metto dieci minuti.'],
  'grazie':['После grazie назови причину через per или человека через a.','Grazie dan keyin sabab per, odam esa a bilan keladi.','Grazie per il caffè.'],
  'buongiorno':['Подходит для вежливого приветствия днём.','Kunduzi hurmat bilan salomlashish uchun.','Buongiorno, come si chiama?'],
  'ciao':['Подходит для приветствия и прощания в неформальной обстановке.','Norasmiy salomlashish va xayrlashishda ishlatiladi.','Ciao, a domani!'],
  'pronto?':['Так обычно отвечают на телефонный звонок.','Telefon qo‘ng‘irog‘iga javob berganda aytiladi.','Pronto? Sono Anna.'],
  'fare la spesa':['Обычно речь о покупке продуктов.','Odatda oziq-ovqat xaridini bildiradi.','Sabato faccio la spesa.'],
  'uscire':['Укажи исходное место с da. Запомни форму io esco.','Chiqiladigan joy da bilan keladi. Io esco shaklini eslab qoling.','Esco di casa alle otto.'],
  'prenotare':['После prenotare назови то, что бронируешь.','Prenotare dan keyin band qilinadigan narsani ayting.','Vorrei prenotare un tavolo.'],
  'telefonare':['С человеком употребляй a. С местоимением: le telefono.','Odam a bilan keladi. Olmosh bilan: le telefono.','Telefono ad Anna.'],
  'chiamare':['Человека называют напрямую: chiamo Anna, la chiamo.','Odam predlogsiz keladi: chiamo Anna, la chiamo.','Chiamo Anna domani.'],
  'vorrei':['Вежливо начать просьбу можно с vorrei + существительное или инфинитив.','Muloyim iltimos uchun vorrei + ot yoki infinitiv ishlatiladi.','Vorrei un caffè.'],
  'comunque':['Связывает реплики и часто означает «в любом случае».','Gaplarni bog‘laydi, ko‘pincha «har holda» ma’nosida.','Comunque, ci vediamo domani.'],
  'andata e ritorno':['При покупке билета обозначает поездку туда и обратно.','Chipta olayotganda borish va qaytishni bildiradi.','Un biglietto di andata e ritorno, per favore.']
};

function italianUsage(word,lang) {
  const value=word.it.toLowerCase().replace(/[.!]$/,'');
  const note=IT_CONTEXT[value];
  if(note) return note[lang==='uz'?1:0]+' '+note[2];
  if(word.forms) return (lang==='uz'?'Artikl bilan solishtiring. ':'Сравни формы с артиклем. ')+word.forms.singular+' → '+word.forms.plural+'.';
  if(/^[\p{L}’]+(?:arsi|ersi|irsi)$/u.test(value)) {
    const stem=value.slice(0,-4);
    const ending=value.endsWith('arsi')?'o':value.endsWith('ersi')?'o':'o';
    if (!['svegliarsi','alzarsi','lavarsi','vestirsi','prepararsi','riposarsi','incontrarsi'].includes(value)) return '';
    return (lang==='uz'?'Io bilan o‘zlik olmoshi mi bo‘ladi. ':'С io возвратное местоимение принимает форму mi. ')+'Mi '+stem+ending+'.';
  }
  return '';
}

const IT_FORMS = [
  [0,2,'essere','sono sei è siamo siete sono','___ in Italia.|___ a Roma.|___ qui.|___ italiani.'],
  [0,2,'avere','ho hai ha abbiamo avete hanno','___ diciotto anni.|___ venti anni.|___ due amici.|___ un libro.'],
  [1,0,'lavorare','lavoro lavori lavora lavoriamo lavorate lavorano','___ in Italia.|___ qui.|___ a Roma.|___ in farmacia.'],
  [1,0,'prendere','prendo prendi prende prendiamo prendete prendono','___ il treno.|___ il libro.|___ la penna.|___ il quaderno.'],
  [1,0,'finire','finisco finisci finisce finiamo finite finiscono','___ alle cinque.|___ alle otto.|___ alle nove.|___ alle dieci.'],
  [2,0,'potere','posso puoi può possiamo potete possono','___ venire.|___ uscire.|___ andare al cinema.|___ prendere il treno.'],
  [2,0,'volere','voglio vuoi vuole vogliamo volete vogliono','___ venire.|___ uscire.|___ andare al cinema.|___ prendere il treno.'],
  [2,0,'dovere','devo devi deve dobbiamo dovete devono','___ venire.|___ uscire.|___ andare al cinema.|___ prendere il treno.'],
  [5,0,'partire','partirò partirai partirà partiremo partirete partiranno','___ domani.|___ sabato.|___ per Roma.|___ alle otto.','futuro semplice'],
  [5,0,'andare','andrò andrai andrà andremo andrete andranno','___ a Roma.|___ in Italia.|___ al cinema.|___ a casa.','futuro semplice'],
  [7,0,'andare','andavo andavi andava andavamo andavate andavano','___ al cinema.|___ al bar.|___ a casa.|___ a Roma.','imperfetto'],
  [11,0,'volere','vorrei vorresti vorrebbe vorremmo vorreste vorrebbero','___ un caffè.|___ un biglietto.|___ andare al concerto.|___ prenotare.','condizionale semplice'],
  [11,0,'dovere','dovrei dovresti dovrebbe dovremmo dovreste dovrebbero','___ prenotare.|___ partire.|___ telefonare.|___ andare a casa.','condizionale semplice']
];

function italianExtraQuestions(unit) {
  const people=['Io','Tu','Lei','Noi','Voi','Loro'];
  return IT_FORMS.filter(row=>row[0]===unit).flatMap(([,ruleIndex,verb,forms,contexts,tense='presente'])=>
    contexts.split('|').flatMap(frame=>forms.split(' ').map((answer,index)=>({
      unit,ruleIndex,frame:people[index]+' '+frame,accepted:[answer],language:'it',
      prompt:'Впиши форму '+verb+' в '+tense+'.',
      prompts:{ru:'Впиши форму '+verb+' в '+tense+'.',uz:verb+' fe’lini '+tense+' shaklida yozing.'}
    }))));
}

const IT_GRAMMAR_SERIES = [
  [0,0,'Вставь c или ch.','C yoki ch ni qo‘ying.','cena|cane|ciao|casa|caffè|cucina|cinema|città|cosa|chi|che|chiamo|chiami|chiamarsi|chiesa'],
  [0,1,'Поставь определённый артикль.','Aniq artiklni qo‘ying.',{
    il:'libro|quaderno|gatto|cane|ragazzo|giorno|tavolo',la:'penna|casa|ragazza|porta|sedia|scuola',
    lo:'zaino|studente','l’':'amica|amico|italiano|Italia',i:'libri|gatti|ragazzi',gli:'zaini|studenti',le:'amiche|ragazze|penne'}],
  [1,1,'Поставь неопределённый артикль.','Noaniq artiklni qo‘ying.',{
    un:'libro|quaderno|gatto|cane|ragazzo|giorno|tavolo|amico|treno|numero',
    una:'penna|casa|ragazza|porta|sedia|scuola|farmacia|lezione',
    uno:'zaino|studente','un’':'amica|italiana'}],
  [2,2,'Впиши a для города или in для страны.','Shahar uchun a, mamlakat uchun in yozing.',{
    a:'Roma|Napoli|Milano|Firenze|Venezia|Torino|Parigi|Londra',in:'Italia|Francia|Germania|Spagna|Inghilterra'},'Abito '],
  [3,0,'Впиши su с определённым артиклем.','Su ni aniq artikl bilan yozing.',{
    sul:'tavolo|libro|quaderno|giornale',sulla:'sedia|busta|lettera|porta',sullo:'zaino',sui:'libri|tavoli',sulle:'sedie|buste',sugli:'zaini'},'È '],
  [3,1,'Впиши c’è или ci sono.','C’è yoki ci sono ni yozing.',{
    'c’è':'un pacco|una lettera|una busta|un libro|una penna|un quaderno|un giornale|un telefono',
    'ci sono':'due pacchi|due lettere|due buste|due libri|due penne|due quaderni|due giornali|due telefoni'},'Sul tavolo '],
  [6,1,'Впиши piace или piacciono.','Piace yoki piacciono ni yozing.',{
    piace:'il caffè|la pizza|la pasta|il pane|il riso|il gelato|il pesce|il formaggio|la musica|il cinema|l’insalata|il vino',
    piacciono:'gli spaghetti|le pizze|i gelati|i film|le canzoni|i libri|le insalate|le patate|i formaggi|i dolci|le verdure|i panini'},'Mi '],
  [6,2,'Впиши vuole или vogliono.','Vuole yoki vogliono ni yozing.',{
    vuole:'un minuto|un’ora|un giorno|una settimana',vogliono:'due minuti|tre minuti|quattro minuti|cinque minuti|sei minuti|sette minuti|otto minuti|nove minuti|dieci minuti|due ore|tre ore|due giorni|tre giorni|due settimane'},'Ci '],
  [9,0,'Впиши возвратное местоимение.','O‘zlik olmoshini yozing.',{
    mi:'Io ___ alzo.|Io ___ lavo.|Io ___ vesto.|Io ___ preparo.',
    ti:'Tu ___ alzi.|Tu ___ lavi.|Tu ___ vesti.|Tu ___ prepari.',
    si:'Anna ___ alza.|Anna ___ lava.|Anna ___ veste.|Anna ___ prepara.|Loro ___ alzano.|Loro ___ vestono.',
    ci:'Noi ___ alziamo.|Noi ___ laviamo.|Noi ___ vestiamo.|Noi ___ prepariamo.',
    vi:'Voi ___ alzate.|Voi ___ lavate.|Voi ___ vestite.|Voi ___ preparate.'}],
  [10,0,'Замени дополнение местоимением.','To‘ldiruvchini olmosh bilan almashtiring.',{
    lo:'Compro il libro. ___ compro.|Prendo il treno. ___ prendo.|Guardo il film. ___ guardo.',
    la:'Compro la penna. ___ compro.|Prendo la busta. ___ prendo.|Guardo la TV. ___ guardo.',
    li:'Compro i libri. ___ compro.|Prendo i biglietti. ___ prendo.|Guardo i film. ___ guardo.',
    le:'Compro le penne. ___ compro.|Prendo le lettere. ___ prendo.|Telefono a Maria. ___ telefono.',
    gli:'Telefono a Marco. ___ telefono.|Scrivo a Luca. ___ scrivo.'}]
];

function italianSeriesQuestions(unit) {
  return IT_GRAMMAR_SERIES.filter(row=>row[0]===unit).flatMap(([,ruleIndex,ru,uz,data,prefix=''])=>{
    const rows = typeof data==='string' ? data.split('|').map(word=>{
      const answer=word.startsWith('ch')?'ch':'c';
      return ['___'+word.slice(answer.length),answer];
    }) : Object.entries(data).flatMap(([answer,words])=>words.split('|').map(word=>[
      word.includes('___')?word:prefix+'___'+(answer.endsWith('’')?'':' ')+word,answer
    ]));
    return rows.map(([frame,answer])=>({unit,ruleIndex,prompt:ru,prompts:{ru,uz},frame,accepted:[answer],language:'it'}));
  });
}
