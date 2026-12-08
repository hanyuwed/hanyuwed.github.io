// Italian grammar practice for Nuovo Progetto Italiano 1.
const IT_TOPICS = [];
const people = ['Io','Tu','Anna','Noi','Voi','Loro'];
const itOptions = {
  definite:['il','la','lo','l’','i','le','gli'], indefinite:['un','uno','una','un’'],
  place:['a','in','da'], there:['c’è','ci sono'], time:['È','Sono'],
  likes:['piace','piacciono'], 'time-needed':['vuole','vogliono'],
  object:['lo','la','li','le'], indirect:['gli','le'], reflexive:['mi','ti','si','ci','vi']
};

function itMatrix(forms, contexts) {
  return contexts.split('|').flatMap(context=>forms.split('|').map((answer,index)=>[
    people[index]+' '+context,answer
  ]));
}

function itPairs(rows, render) {
  return Object.entries(rows).flatMap(([answer,items])=>items.split('|').map(item=>[
    render(item,answer),answer
  ]));
}

function itTopic(unit,id,rule,prompts,rows) {
  const tasks=[...new Map(rows.map(([frame,answer],index)=>{
    const options=itOptions[id];
    const choices=options && index%3!==2 ? options.filter(value=>value!==answer) : [];
    if (choices.length) choices.splice(index%options.length,0,answer);
    return [frame,{unit,topicId:id,frame,accepted:[answer],choices,language:'it',prompt:prompts[0],prompts:{ru:prompts[0],uz:prompts[1]}}];
  })).values()];
  IT_TOPICS.push({unit,id,rule,tasks});
}

const present=['Впиши форму настоящего времени.','Hozirgi zamon shaklini yozing.'];
const gap=(noun,answer)=>'___'+(answer.endsWith('’')?'':' ')+noun;
const certain=['Впиши определённый артикль.','Aniq artiklni yozing.'];
const uncertain=['Впиши неопределённый артикль.','Noaniq artiklni yozing.'];
const regularNouns={
  il:'libro|regalo|ragazzo|gatto|pesce|vestito',
  la:'casa|cucina|ragazza|scuola|finestra|chiave',
  lo:'stivale|studente', 'l’':'albero|isola',
  i:'libri|regali|ragazzi|gatti', le:'finestre|case|ragazze|chiavi', gli:'zaini|studenti|stivali'
};
itTopic(0,'definite',['Определённый артикль','Aniq artikl','Перед обычной согласной ставь il или la. Перед гласной — l’. Формы lo и gli нужны, например, перед z и s + согласная.','Oddiy undosh oldidan il yoki la, unli oldidan l’ qo‘yiladi. Z va s + undosh oldidan lo yoki gli ishlatiladi.'],certain,itPairs(regularNouns,gap));
itTopic(0,'essere-avere',['Essere и avere','Essere va avere','Essere употребляют для имени, происхождения и состояния. Возраст выражают глаголом avere. Подбирай форму по подлежащему.','Ism, kelib chiqish va holat uchun essere, yosh uchun avere ishlatiladi. Shaklni egaga moslang.'],present,[
  ...itMatrix('sono|sei|è|siamo|siete|sono','___ qui. (essere)|___ a casa. (essere)'),
  ...itMatrix('ho|hai|ha|abbiamo|avete|hanno','___ vent’anni. (avere)|___ un libro. (avere)')
]);
itTopic(1,'indefinite',['Неопределённый артикль','Noaniq artikl','Для мужского рода используй un, перед z и s + согласная — uno. Для женского рода — una, перед гласной — un’.','Muzakkar uchun un, z va s + undosh oldidan uno. Muannas uchun una, unli oldidan un’.'],uncertain,itPairs({
  un:'libro|regalo|albero|espresso|ragazzo|gatto|pesce|corso|giorno|pacchetto',
  una:'casa|cucina|ragazza|scuola|finestra|chiave|giornata|farmacia|notizia|lettera',
  uno:'zaino|stivale', 'un’':'isola|agenzia di viaggi'
},gap));
itTopic(1,'present',['Настоящее время','Hozirgi zamon','У lavorare и prendere разные окончания в некоторых лицах. У finire формы io, tu, lui/lei и loro содержат -isc-.','Lavorare va prendere ning ayrim qo‘shimchalari farq qiladi. Finire da io, tu, lui/lei va loro shakllari -isc- oladi.'],present,[
  ...itMatrix('lavoro|lavori|lavora|lavoriamo|lavorate|lavorano','___ a casa. (lavorare)|___ qui. (lavorare)'),
  ...itMatrix('prendo|prendi|prende|prendiamo|prendete|prendono','___ un libro. (prendere)'),
  ...itMatrix('finisco|finisci|finisce|finiamo|finite|finiscono','___ il lavoro. (finire)')
]);
itTopic(2,'modal',['Модальные глаголы','Modal fe’llar','Potere, volere и dovere спрягаются по лицам. Следующий глагол остаётся в инфинитиве.','Potere, volere va dovere tuslanadi. Keyingi fe’l infinitivda qoladi.'],present,[
  ...itMatrix('posso|puoi|può|possiamo|potete|possono','___ venire. (potere)|___ uscire. (potere)'),
  ...itMatrix('voglio|vuoi|vuole|vogliamo|volete|vogliono','___ entrare. (volere)'),
  ...itMatrix('devo|devi|deve|dobbiamo|dovete|devono','___ ripetere. (dovere)')
]);
itTopic(2,'place',['Предлоги a и in','A va in predloglari','С названием города ставь a. С названием страны в этих примерах ставь in.','Shahar nomidan oldin a, bu misollardagi mamlakat nomidan oldin in ishlatiladi.'],['Впиши a или in.','A yoki in ni yozing.'],itPairs({
  a:'Roma|Napoli|Milano|Firenze|Venezia|Torino|Parigi|Londra',
  in:'Italia|Francia|Germania|Spagna|Inghilterra'
},noun=>'Lavoro ___ '+noun+'.').flatMap(([frame,answer])=>[[frame,answer],[frame.replace('Lavoro','Studio'),answer]]));
itTopic(3,'combined',['Слитные предлоги','Qo‘shma predloglar','Предлог и определённый артикль сливаются. Например, su + il = sul, a + la = alla, di + i = dei.','Predlog aniq artikl bilan birikadi: su + il = sul, a + la = alla, di + i = dei.'],['Слей указанный предлог с артиклем.','Qavsdagi predlogni artikl bilan birlashtiring.'],[
  ...itPairs({sul:'il divano|il libro',sulla:'la sedia|la busta',sullo:'lo zaino',sui:'i libri|i divani',sulle:'le sedie|le lettere',sugli:'gli zaini'},n=>'___ ('+n+' · su)'),
  ...itPairs({al:'il cinema|il lago',alla:'la scuola|la farmacia',allo:'lo studente',ai:'i ragazzi',alle:'le ragazze',agli:'gli studenti'},n=>'___ ('+n+' · a)'),
  ...itPairs({del:'il pacco|il libro',della:'la casa|la scuola',dello:'lo zaino',dei:'i libri',delle:'le lettere',degli:'gli studenti'},n=>'___ ('+n+' · di)')
]);
itTopic(3,'there',['C’è и ci sono','C’è va ci sono','C’è относится к одному предмету, ci sono — к нескольким. Смотри на число существительного, стоящего после пропуска.','Bitta narsa uchun c’è, bir nechta narsa uchun ci sono ishlatiladi. Bo‘sh joydan keyingi otning soniga qarang.'],['Впиши c’è или ci sono.','C’è yoki ci sono ni yozing.'],itPairs({
 'c’è':'un pacco|una lettera|una busta|un libro|una penna|un pacchetto',
 'ci sono':'due pacchi|due lettere|due buste|due libri|due penne|due pacchetti'
},n=>'Sul divano ___ '+n+'.').flatMap(([frame,answer])=>[[frame,answer],[frame.replace('Sul divano','Nello zaino'),answer]]));

const compound=['Впиши вспомогательный глагол и причастие.','Yordamchi fe’l va sifatdoshni yozing.'];
itTopic(4,'past',['Passato prossimo с avere','Avere bilan passato prossimo','Для этих переходных глаголов поставь avere в настоящем времени и причастие. Сравни prendere → preso и fare → fatto.','Bu o‘timli fe’llarda avere hozirgi zamonda va sifatdosh ishlatiladi. Prendere → preso va fare → fatto ni solishtiring.'],compound,
  ['preso un caffè|prendere','fatto colazione|fare','mangiato la pizza|mangiare','ascoltato la musica|ascoltare'].flatMap(row=>{
    const [context,verb]=row.split('|'); const [part,...rest]=context.split(' ');
    return itMatrix('ho|hai|ha|abbiamo|avete|hanno','___ '+rest.join(' ')+'. ('+verb+')')
      .map(([frame,aux])=>[frame,aux+' '+part]);
  }));
itTopic(4,'motion-past',['Passato prossimo с essere','Essere bilan passato prossimo','С essere причастие согласуй с подлежащим: Anna è arrivata, Anna e Sara sono arrivate.','Essere bilan sifatdosh egaga moslashadi: Anna è arrivata, Anna e Sara sono arrivate.'],compound,
  ['andare|andat|al bar','arrivare|arrivat|a casa','partire|partit|alle otto','entrare|entrat|in cucina'].flatMap(row=>{
    const [verb,stem,place]=row.split('|');
    return [['Anna','è','a'],['Luca','è','o'],['Anna e Sara','sono','e'],['Luca e Marco','sono','i'],
      ['Io (Anna)','sono','a'],['Tu (Luca)','sei','o']].map(([subject,aux,ending])=>
      [subject+' ___ '+place+'. ('+verb+')',aux+' '+stem+ending]);
  }));
const future=['Впиши форму futuro semplice.','Futuro semplice shaklini yozing.'];
itTopic(5,'future',['Простое будущее','Oddiy kelasi zamon','У futuro semplice окончания -ò, -ai, -à, -emo, -ete, -anno. Запомни основы andr- и far-.','Futuro semplice qo‘shimchalari -ò, -ai, -à, -emo, -ete, -anno. Andr- va far- asoslarini eslab qoling.'],future,[
  ...itMatrix('andrò|andrai|andrà|andremo|andrete|andranno','___ al cinema domani. (andare)|___ a Roma sabato. (andare)'),
  ...itMatrix('partirò|partirai|partirà|partiremo|partirete|partiranno','___ domani alle otto. (partire)'),
  ...itMatrix('farò|farai|farà|faremo|farete|faranno','___ colazione al bar domani. (fare)')
]);
itTopic(5,'future-perfect',['Предшествующее будущее','Oldin tugaydigan kelasi zamon','Futuro anteriore состоит из avere или essere в будущем и причастия. Оно обозначает действие, которое завершится раньше другого будущего действия.','Futuro anteriore avere yoki essere ning kelasi shakli va sifatdoshdan tuziladi. U boshqa kelasi harakatdan oldin tugaydigan ishni bildiradi.'],['Впиши форму futuro anteriore.','Futuro anteriore shaklini yozing.'],
  [['fatto','colazione','fare'],['finito','il lavoro','finire'],['preso','il biglietto','prendere'],['prenotato','il viaggio','prenotare']]
    .flatMap(([part,object,verb])=>itMatrix('avrò|avrai|avrà|avremo|avrete|avranno','___ '+object+' prima di partire. ('+verb+')')
      .map(([frame,aux])=>[frame,aux+' '+part])));

itTopic(0,'names',['Chiamarsi','Chiamarsi','Для имени употребляй mi chiamo, ti chiami, si chiama, ci chiamiamo, vi chiamate, si chiamano.','Ism uchun mi chiamo, ti chiami, si chiama, ci chiamiamo, vi chiamate, si chiamano shakllari ishlatiladi.'],present,[
  ...['Luca','Paolo','Marco','Sara','Anna','Eva','Nadia','Marta'].flatMap(name=>[
    ['Io ___ '+name+'. (chiamarsi)','mi chiamo'],['Tu ___ '+name+'? (chiamarsi)','ti chiami'],
    ['Lei ___ '+name+'. (chiamarsi)','si chiama']
  ])
]);
itTopic(1,'agreement',['Согласование прилагательного','Sifat moslashuvi','Окончание прилагательного зависит от рода и числа: italiano, italiana, italiani, italiane. У gentile только две формы: gentile, gentili.','Sifat jins va songa moslashadi: italiano, italiana, italiani, italiane. Gentile ning ikki shakli bor: gentile, gentili.'],['Впиши форму прилагательного в скобках.','Qavsdagi sifatni mos shaklda yozing.'],
  [['italiano','italiano|italiana|italiani|italiane'],['nuovo','nuovo|nuova|nuovi|nuove'],['bello','bello|bella|belli|belle'],
   ['gentile','gentile|gentile|gentili|gentili'],['francese','francese|francese|francesi|francesi'],['alto','alto|alta|alti|alte']]
    .flatMap(([word,forms])=>['Il ragazzo è','La ragazza è','I ragazzi sono','Le ragazze sono']
      .map((frame,i)=>[frame+' ___. ('+word+')',forms.split('|')[i]])));
itTopic(2,'time',['Время на часах','Soatni aytish','Для часа дня употребляй È l’una, для остальных часов — Sono le… Четверть — e un quarto, половина — e mezza.','Soat birda È l’una, boshqa soatlarda Sono le… ishlatiladi. Chorak — e un quarto, yarim — e mezza.'],
  ['Впиши è или sono.','È yoki sono ni yozing.'],
  ['l’una','le due','le tre','le quattro','le cinque','le sei','le sette','le otto'].flatMap((hour,i)=>
    ['',' e un quarto',' e mezza'].map(tail=>['___ '+hour+tail+'.',i===0?'È':'Sono'])));
itTopic(3,'possessive',['Притяжательные формы','Egalik shakllari','Притяжательное согласуется с предметом, а не с владельцем. Для обычных предметов сохраняй артикль: la mia lettera, i miei libri.','Egalik sifati egasiga emas, predmetga moslashadi. Odatdagi narsalarda artikl saqlanadi: la mia lettera, i miei libri.'],['Впиши притяжательную форму без артикля.','Egalik shaklini artiklsiz yozing.'],
  [['io','mio|mia|miei|mie'],['tu','tuo|tua|tuoi|tue'],['lei','suo|sua|suoi|sue'],['noi','nostro|nostra|nostri|nostre'],['voi','vostro|vostra|vostri|vostre'],['loro','loro|loro|loro|loro']]
    .flatMap(([p,forms])=>[['il','libro'],['la','lettera'],['i','libri'],['le','lettere']]
      .map(([article,noun],i)=>[article+' ___ '+noun+' ('+p+')',forms.split('|')[i]])));
itTopic(4,'ci',['Местоимение места ci','Joy bildiruvchi ci','Ci заменяет уже названное место и ставится перед спрягаемым глаголом. Sei al bar? Sì, ci sono.','Ci avval aytilgan joyni almashtiradi va tuslangan fe’ldan oldin keladi. Sei al bar? Sì, ci sono.'],
  ['Замени место одним местоимением.','Joyni bitta olmosh bilan almashtiring.'],
  ['al bar','al cinema','a casa','a Roma','in Italia','a scuola'].flatMap(place=>[
    ['Vai','vado'],['Andate','andiamo'],['Va Anna','va'],['Vanno','vanno']
  ].map(([question,answer])=>[question+' '+place+'? Sì, ___ '+answer+'.','ci'])));
itTopic(5,'weather',['Условие о будущем','Kelajak sharti','В реальном условии о будущем после se можно использовать futuro semplice. Сравни Se pioverà, resteremo a casa.','Kelajakdagi real shartda se dan keyin futuro semplice ishlatilishi mumkin: Se pioverà, resteremo a casa.'],
  ['Впиши будущее время глагола в скобках.','Qavsdagi fe’lni kelasi zamonda yozing.'],
  [['piovere','pioverà'],['nevicare','nevicherà'],['fare freddo','farà freddo'],['fare caldo','farà caldo'],['fare bel tempo','farà bel tempo'],['fare brutto tempo','farà brutto tempo']]
  .flatMap(([verb,answer])=>['resterò a casa','partiremo domani','prenderò il treno','andrò al cinema'].map(end=>['Se ___, '+end+'. ('+verb+')',answer])));
itTopic(6,'time-needed',['Сколько времени нужно','Qancha vaqt kerak','Ci vuole ставится перед единственным числом, ci vogliono — перед множественным. В этом обороте согласование зависит от длительности.','Birlik oldidan ci vuole, ko‘plik oldidan ci vogliono qo‘yiladi. Shakl vaqt miqdoriga moslashadi.'],['Впиши vuole или vogliono.','Vuole yoki vogliono ni yozing.'],
  itPairs({vuole:'un minuto|un’ora|un giorno|una settimana',vogliono:'due minuti|tre minuti|quattro minuti|cinque minuti|dieci minuti|due ore|due giorni|due settimane'},n=>'Ci ___ '+n)
    .flatMap(([frame,answer])=>[[frame+' per arrivare.',answer],[frame+' per preparare la cena.',answer]]));
itTopic(1,'formal',['Вежливое обращение Lei','Hurmat shakli Lei','При вежливом обращении Lei глагол принимает форму третьего лица: Lei lavora, Lei parla. Возвратное местоимение — si.','Hurmat shakli Lei bilan fe’l uchinchi shaxsda keladi: Lei lavora, Lei parla. O‘zlik olmoshi — si.'],['Поставь глагол в форме вежливого Lei.','Fe’lni hurmat shakli Lei bilan tuslang.'],
  [['lavorare','lavora'],['studiare','studia'],['abitare','abita'],['telefonare','telefona'],['ascoltare','ascolta'],['guardare','guarda']]
    .flatMap(([verb,answer])=>['qui','a casa','oggi','adesso'].map(context=>['Lei ___ '+context+'? ('+verb+')',answer])));
itTopic(6,'metterci',['Длительность с metterci','Davomiylik uchun metterci','В конструкции metterci глагол согласуется с человеком: io ci metto, noi ci mettiamo. Длительность на его форму не влияет.','Metterci tuzilmasida fe’l shaxsga moslashadi: io ci metto, noi ci mettiamo. Vaqt miqdori shaklni o‘zgartirmaydi.'],['Впиши форму mettere после ci.','Ci dan keyin mettere shaklini yozing.'],
  itMatrix('metto|metti|mette|mettiamo|mettete|mettono','ci ___ un minuto.|ci ___ cinque minuti.|ci ___ mezz’ora.|ci ___ un’ora.'));
itTopic(8,'agreement-past',['Причастие после lo, la, li, le','Lo, la, li, le dan keyin sifatdosh','Если перед avere стоит прямое местоимение lo, la, li или le, причастие согласуется с ним. Сравни li ho presi и le ho prese.','Avere dan oldin lo, la, li yoki le kelsa, sifatdosh unga moslashadi: li ho presi, le ho prese.'],['Согласуй причастие с прямым местоимением.','Sifatdoshni vositasiz olmoshga moslang.'],
  [['prendere','pres'],['comprare','comprat'],['mangiare','mangiat']]
    .flatMap(([verb,stem])=>[['L’','il panino','o'],['L’','la pizza','a'],['Li ','i biscotti','i'],['Le ','le mele','e']]
      .flatMap(([pronoun,object,ending])=>['ho','abbiamo'].map(aux=>[
        pronoun+aux+' ___ ('+verb+'; '+object+')',stem+ending
      ]))));
itTopic(9,'modal-reflexive',['Возвратность с модальным глаголом','Modal fe’l bilan o‘zlik','Местоимение ставится перед модальным глаголом или присоединяется к инфинитиву. Перед dovere: mi devo vestire. В конце: devo vestirmi.','Olmosh modal fe’ldan oldin yoki infinitiv oxirida keladi: mi devo vestire yoki devo vestirmi.'],['Вставь возвратное местоимение перед dovere.','Dovere dan oldin o‘zlik olmoshini yozing.'],
  ['alzare','lavare','vestire','preparare'].flatMap(verb=>['devo','devi','deve','dobbiamo','dovete','devono']
    .map((modal,i)=>[people[i]+' ___ '+modal+' '+verb+'.',['mi','ti','si','ci','vi','si'][i]])));
itTopic(10,'negative-command',['Отрицательный императив tu','Tu shaklidagi inkor buyruq','Для отрицательной команды на tu употребляй non + инфинитив. В этой серии присоединяй местоимение к инфинитиву, убрав конечную e.','Tu shaklidagi inkor buyruq uchun non + infinitiv ishlatiladi. Bu mashqda oxirgi e ni olib, olmoshni infinitivga qo‘shing.'],['Присоедини местоимение к инфинитиву после non.','Non dan keyin olmoshni infinitivga qo‘shing.'],
  ['prendere','comprare','guardare','ascoltare','leggere','aprire'].flatMap(verb=>['lo','la','li','le']
    .map(pronoun=>['Non ___! ('+verb+' + '+pronoun+')',verb.slice(0,-1)+pronoun])));
itTopic(6,'family',['Притяжательные с родственниками','Qarindoshlar bilan egalik','С близким родственником в единственном числе артикль обычно опускают: mio padre. Во множественном числе он возвращается: i miei fratelli. Loro сохраняет артикль и в единственном числе.','Birlikdagi yaqin qarindosh bilan artikl odatda tushadi: mio padre. Ko‘plikda artikl qaytadi: i miei fratelli. Loro bilan birlikda ham artikl saqlanadi.'],['Впиши притяжательную форму. Добавь артикль, если нужен.','Egalik shaklini, kerak bo‘lsa artikl bilan yozing.'],
  [['io','mio','mia','i miei','le mie'],['tu','tuo','tua','i tuoi','le tue'],['lei','suo','sua','i suoi','le sue'],
   ['noi','nostro','nostra','i nostri','le nostre'],['voi','vostro','vostra','i vostri','le vostre'],['loro','il loro','la loro','i loro','le loro']]
    .flatMap(([person,...forms])=>['padre','madre','fratelli','sorelle'].map((word,i)=>['___ '+word+' ('+person+')',forms[i]])));
itTopic(6,'likes',['Piace и piacciono','Piace va piacciono','Нравящийся предмет — подлежащее. С одним предметом употребляй piace, с несколькими — piacciono.','Yoqadigan narsa ega bo‘ladi. Birlikda piace, ko‘plikda piacciono ishlatiladi.'],['Впиши piace или piacciono.','Piace yoki piacciono ni yozing.'],
  itPairs({piace:'il caffè|la pizza|il tiramisù|il panino|il gelato|il cinema',piacciono:'gli spaghetti|le pizze|i gelati|i panini|i libri|le insalate'},noun=>'Ti ___ '+noun+'?')
    .flatMap(([frame,answer])=>[[frame,answer],[frame.replace('Ti ','Ci ').replace('?','.'),answer]]));
itTopic(7,'imperfect',['Imperfetto для привычек','Odatlar uchun imperfetto','Imperfetto описывает повторявшиеся действия и фон в прошлом. У andare формы начинаются с andav-.','Imperfetto o‘tmishdagi odat va fonni ifodalaydi. Andare shakllari andav- bilan boshlanadi.'],['Впиши форму imperfetto.','Imperfetto shaklini yozing.'],[
  ...itMatrix('andavo|andavi|andava|andavamo|andavate|andavano','___ al cinema ogni sabato. (andare)|___ al bar ogni mattina. (andare)'),
  ...itMatrix('facevo|facevi|faceva|facevamo|facevate|facevano','___ colazione a casa. (fare)|___ il giro del lago ogni sabato. (fare)')
]);
itTopic(7,'pluperfect',['Trapassato prossimo','Trapassato prossimo','Для действия, завершённого раньше другого момента в прошлом, употребляй imperfetto от avere или essere и причастие.','O‘tmishdagi boshqa voqeadan oldin tugagan ish uchun avere yoki essere ning imperfetto shakli va sifatdosh ishlatiladi.'],['Впиши форму trapassato prossimo.','Trapassato prossimo shaklini yozing.'],
  [['fatto','colazione','fare'],['preso','il treno','prendere'],['prenotato','il viaggio','prenotare'],['visto','il film','vedere']]
    .flatMap(([part,object,verb])=>itMatrix('avevo|avevi|aveva|avevamo|avevate|avevano','___ già '+object+' prima delle otto. ('+verb+')')
      .map(([frame,aux])=>[frame,aux+' già '+part]).map(([frame,answer])=>[frame.replace('___ già','___'),answer])));
itTopic(8,'object',['Прямые местоимения','Vositasiz olmoshlar','Замени прямое дополнение на lo, la, li или le. Перед глаголом, который начинается с согласной, используй полную форму.','Vositasiz to‘ldiruvchini lo, la, li yoki le bilan almashtiring. Undosh bilan boshlanadigan fe’l oldida to‘liq shakl ishlatiladi.'],['Впиши местоимение вместо выделенного существительного.','Ot o‘rniga mos olmoshni yozing.'],
  itPairs({lo:'il pane|il latte|il formaggio',la:'la pasta|la pizza|la frutta',li:'i panini|i pomodori|i biscotti',le:'le mele|le patate|le arance'},noun=>'Compri '+noun+' oggi? Sì, ___ compro.')
    .flatMap(([frame,answer])=>[[frame,answer],[frame.replace('Compri','Prendi').replace('compro','prendo'),answer]]));
itTopic(8,'quantity',['Количество с ne','Miqdor bildiruvchi ne','Ne заменяет уже названный товар. Число или мера остаются: Quante mele? Ne prendo due.','Ne avval aytilgan mahsulotni almashtiradi. Son yoki o‘lchov qoladi: Quante mele? Ne prendo due.'],['Впиши местоимение количества.','Miqdor olmoshini yozing.'],
  ['mele','patate','arance','pere','banane','pizze','uova','carote'].flatMap(noun=>['due','tre','quattro'].map(digit=>
    ['Quante '+noun+' prendi oggi? ___ prendo '+digit+'.','Ne'])));
itTopic(9,'reflexive',['Возвратные местоимения','O‘zlik olmoshlari','У возвратного глагола местоимение меняется с лицом: mi, ti, si, ci, vi, si. В настоящем времени оно стоит перед глаголом.','O‘zlik olmoshi shaxsga qarab mi, ti, si, ci, vi, si shaklida keladi. Hozirgi zamonda u fe’ldan oldin turadi.'],['Впиши возвратное местоимение.','O‘zlik olmoshini yozing.'],
  ['alzo|alzi|alza|alziamo|alzate|alzano','lavo|lavi|lava|laviamo|lavate|lavano',
   'vesto|vesti|veste|vestiamo|vestite|vestono','preparo|prepari|prepara|prepariamo|preparate|preparano']
    .flatMap(forms=>forms.split('|').map((form,i)=>[people[i]+' ___ '+form+' a casa.',['mi','ti','si','ci','vi','si'][i]])));
itTopic(9,'impersonal',['Безличное si','Shaxssiz si','Безличное si выражает общее действие без названного исполнителя. Например, Qui si paga in contanti.','Shaxssiz si aniq bajaruvchi ko‘rsatilmagan umumiy harakatni bildiradi: Qui si paga in contanti.'],['Впиши показатель безличной конструкции.','Shaxssiz tuzilma ko‘rsatkichini yozing.'],
  ['Al bar','Di solito','In Italia','La domenica'].flatMap(start=>[
    'paga in contanti','mangia tardi','lavora molto','parla italiano','va al cinema','viaggia in treno'
  ].map(end=>[start+' ___ '+end+'.','si'])));
itTopic(10,'indirect',['Косвенные местоимения','Vositali olmoshlar','Если получатель указан через a, для мужчины используй gli, для женщины — le. Например, telefono ad Anna → le telefono.','A bilan kelgan oluvchi erkak bo‘lsa gli, ayol bo‘lsa le ishlatiladi: telefono ad Anna → le telefono.'],['Замени a + имя на gli или le.','A + ismni gli yoki le bilan almashtiring.'],
  [['Anna','ad','le'],['Sara','a','le'],['Maria','a','le'],['Luca','a','gli'],['Marco','a','gli'],['Paolo','a','gli']]
    .flatMap(([name,prep,answer])=>['telefono','scrivo','parlo','rispondo'].map(verb=>
      [verb[0].toUpperCase()+verb.slice(1)+' '+prep+' '+name+' oggi. ___ '+verb+' oggi.',answer])));
itTopic(10,'imperative',['Утвердительный императив','Tasdiq buyruq mayli','В утвердительной команде на tu безударное местоимение присоединяется в конце: prendi + lo → prendilo.','Tu shaklidagi tasdiq buyruqda urg‘usiz olmosh oxiriga qo‘shiladi: prendi + lo → prendilo.'],['Присоедини указанное местоимение к команде.','Ko‘rsatilgan olmoshni buyruq shakliga qo‘shing.'],
  [['prendi','prendi'],['compra','compra'],['guarda','guarda'],['ascolta','ascolta'],['leggi','leggi'],['apri','apri']]
    .flatMap(([verb,stem])=>['lo','la','li','le'].map(pronoun=>['___! ('+verb+' + '+pronoun+')',stem+pronoun])));
itTopic(11,'conditional',['Condizionale semplice','Oddiy shart mayli','Условное наклонение смягчает просьбу или совет. У volere, potere и dovere используются основы vorr-, potr- и dovr-.','Shart mayli iltimos yoki maslahatni yumshatadi. Volere, potere va dovere asoslari vorr-, potr- va dovr-.'],['Впиши форму condizionale semplice.','Condizionale semplice shaklini yozing.'],[
  ...itMatrix('vorrei|vorresti|vorrebbe|vorremmo|vorreste|vorrebbero','___ un biglietto. (volere)|___ andare al concerto. (volere)'),
  ...itMatrix('potrei|potresti|potrebbe|potremmo|potreste|potrebbero','___ prenotare un tavolo. (potere)'),
  ...itMatrix('dovrei|dovresti|dovrebbe|dovremmo|dovreste|dovrebbero','___ partire prima. (dovere)')
]);
itTopic(11,'conditional-past',['Condizionale composto','Murakkab shart mayli','Для нереализованного действия в прошлом используй condizionale от avere или essere и причастие: avrei comprato.','O‘tmishda amalga oshmagan ish uchun avere yoki essere ning shart shakli va sifatdoshni ishlating: avrei comprato.'],['Впиши форму condizionale composto.','Condizionale composto shaklini yozing.'],
  [['comprato','un biglietto','comprare'],['preso','il treno','prendere'],['visto','il concerto','vedere'],['fatto','colazione','fare']]
    .flatMap(([part,object,verb])=>itMatrix('avrei|avresti|avrebbe|avremmo|avreste|avrebbero','___ '+object+', ma non è stato possibile. ('+verb+')')
      .map(([frame,aux])=>[frame,aux+' '+part])));
