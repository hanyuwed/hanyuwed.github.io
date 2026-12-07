import { createGrammarPractice, grammarQueue, balancedGrammarQueue } from './grammar-practice.js';
import { grammarTopics, grammarTopicById, grammarTasks } from './chinese-grammar-bank.js?v=1';

const escape = text => String(text).replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
const normalize = text => String(text).normalize('NFKC').replace(/\s+/gu,'').replace(/[。.!?！？]+$/u,'').toLowerCase();

export function findGrammarTopics(query, unit, units) {
  const text = normalize(query).replace(/[№#]/gu,'');
  const number = text.match(/^(?:(?:юнит|урок|unit|yunit|dars))?0*(\d+)(?:-?(?:урок|dars|课))?$/u);
  return grammarTopics.filter(topic=>{
    if (unit && topic.unit !== unit) return false;
    if (number) return topic.unit === Number(number[1]);
    const labels = [...topic.title,topic.term,...units[topic.unit-1].slice(1)];
    return !text || labels.some(label=>normalize(label).includes(text));
  });
}

export function checkGrammarAnswer(task, answer) {
  const normalizeAnswer = text=>{
    const value = normalize(text);
    if (task.topic==='time-order') return value.replace(/^(早上|晚上|上午|下午),/u,'$1');
    if (task.topic==='dates') return value.replace(/号,(?=星期)/u,'号');
    if (task.topic==='money') return value.replace(/二(?=[毛分])/gu,'两').replace(/([块毛分])钱$/u,'$1');
    return value;
  };
  const value = normalizeAnswer(answer);
  return Boolean(value) && task.answers.some(expected=>normalizeAnswer(expected) === value);
}

export function createChineseGrammar({unitInfo,...options}) {
  const units = unitInfo.map(({id,title,uz})=>[id,title,uz]);
  return createGrammarPractice({
    ...options, units, escape, grammarTopicById, grammarTasks, checkGrammarAnswer,
    findGrammarTopics: (query,unit)=>findGrammarTopics(query,unit,units),
    grammarQueue: (ids,mixed,limit)=>mixed
      ? balancedGrammarQueue(grammarTopics,ids,limit)
      : grammarQueue(grammarTopics,ids,false),
    formatTerm: (value,size)=>'<bdi lang="zh-Hans" class="'+(size==='large'?'grammar-hanzi':'grammar-term')+'">'+escape(value)+'</bdi>',
    topicTerm: topic=>topic.term,
    lang: 'zh-Hans', dir: 'ltr', blank: '＿＿', wordPattern: /\p{Script=Han}+/gu,
    select: (id,label,choices,current)=>'<label>'+escape(label)+'<select id="'+id+'">'+
      choices.map(([value,name])=>'<option value="'+value+'"'+(value===current?' selected':'')+'>'+escape(name)+'</option>').join('')+
      '</select></label>',
    count: (index,total)=>options.t(index+' из '+total,index+' / '+total),
    emptyAnswer: value=>!normalize(value),
    searchExample: ['Например, 5 или 日期','Masalan, 5 yoki 日期'],
    answerLabel: ['Ответ иероглифами','Javobni iyerogliflarda yoz'],
    answerHint: ['Для ввода используй китайскую раскладку.','Yozish uchun xitoycha klaviaturadan foydalan.'],
    keepFeedback: true,
    allowMixedLimit: true,
  });
}
