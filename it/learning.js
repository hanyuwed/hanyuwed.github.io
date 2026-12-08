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
