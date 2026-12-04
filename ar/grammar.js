import { units } from './data.js';
import { approvedAnswer, cleanArabic, searchArabic } from './answers.js?v=2';
import { grammarTopics, grammarTopicById, grammarTasks } from './grammar-bank.js';

const latinSearch = text => String(text ?? '').normalize('NFC').toLowerCase()
  .replaceAll('ё','е').replace(/['‘’ʻʼ]/gu,'').replace(/\s+/gu,' ').trim();
const normalizeSearch = text => latinSearch(searchArabic(String(text ?? '')));
const numeral = value => value.replace(/[٠-٩۰-۹]/g, char => String(char.charCodeAt(0) % 16));

export function findGrammarTopics(query, unit = 0) {
  const text = numeral(normalizeSearch(query));
  const exact = text.match(/^(?:(?:юнит|урок|unit|yunit|dars|bob|الوحدة|وحدة)\s*[-№#]?\s*)?0*(\d+)(?:\s*[- ]?\s*(?:юнит|урок|unit|yunit|dars|bob))?$/u);
  return grammarTopics.filter(topic => {
    if (unit && topic.unit !== unit) return false;
    if (exact) return topic.unit === Number(exact[1]);
    return !text || [topic.arabic,...topic.title,...units[topic.unit-1],
      'юнит '+topic.unit,'урок '+topic.unit,'unit '+topic.unit,'dars '+topic.unit
    ].some(value=>normalizeSearch(value).includes(text));
  });
}

function shuffle(list, random) {
  const next = [...list];
  for (let index = next.length-1; index > 0; index--) {
    const other = Math.floor(random()*(index+1));
    [next[index],next[other]]=[next[other],next[index]];
  }
  return next;
}

export function grammarQueue(ids, mixed, random = Math.random) {
  const chosen = new Set(ids);
  const questions = grammarTopics.filter(topic=>chosen.has(topic.id)).flatMap(topic=>topic.tasks.map(task=>task.id));
  return mixed ? shuffle(questions, random) : questions;
}

export function checkGrammarAnswer(task, answer) {
  const value = String(answer).normalize('NFKC');
  if (!cleanArabic(value)) return false;
  return task.kind === 'choice'
    ? task.answers.some(expected=>cleanArabic(expected) === cleanArabic(value))
    : approvedAnswer(value,task.answers,true) === 'correct';
}

const keyboard = 'ض ص ث ق ف غ ع ه خ ح ج ش س ي ب ل ا ت ن م ك ط ئ ء ؤ ر ى ة و ز ظ ذ د أ إ آ'.split(' ');
const cleanIds = list => Array.isArray(list) ? [...new Set(list.filter(id=>grammarTopicById.has(id)))] : [];
const outcomes = new Set(['correct','wrong','skipped']);

function restoreRun(raw) {
  if (!Array.isArray(raw?.queue) || !raw.queue.length || raw.queue.length > grammarTasks.size ||
      !raw.queue.every(id=>grammarTasks.has(id)) || raw.queue.length !== new Set(raw.queue).size ||
      !Number.isInteger(raw.index) || raw.index < 0 || raw.index > raw.queue.length) return null;
  const results = Object.create(null);
  for (const id of raw.queue) {
    const result = raw.results?.[id];
    if (outcomes.has(result?.status)) results[id] = {status:result.status,value:String(result.value ?? '').slice(0,160)};
  }
  // After a refresh, no unanswered exercises can be skipped by an old index.
  const unanswered = raw.queue.findIndex(id=>!results[id]);
  const index = unanswered < 0 ? raw.queue.length : unanswered;
  return {queue:raw.queue, index, results, seed:raw.seed>>>0, draft:index===raw.index ? String(raw.draft ?? '').slice(0,160) : ''};
}

export function createGrammar({ root, t, escape, arabic, select, count, rerender, storageKey }) {
  const saved = HanyuCourse.readStored(storageKey,{});
  let mode = saved.mode === 'mixed' ? 'mixed' : 'single';
  let filterUnit = Number.isInteger(saved.unit) && saved.unit <= units.length && saved.unit >= 0 ? saved.unit : 0;
  let pickedSingle = grammarTopicById.has(saved.single) ? saved.single : '';
  const pickedMixed = new Set(cleanIds(saved.mixed));
  let query = '';
  let run = restoreRun(saved.run);
  let showRun = Boolean(saved.showRun && run);
  let keyboardOpen = false;
  let ruleOpen = false;
  let draftError = false;

  const tx = (ru,uz)=>escape(t(ru,uz));
  const inline = text => escape(text).replace(/[\u0621-\u065f]+(?:\s+[\u0621-\u065f]+)*/gu,
    part=>'<bdi lang="ar" dir="rtl">'+part+'</bdi>');
  const title = topic=>t(...topic.title);
  const unitText = unit=>t('Юнит '+unit,'Yunit '+unit);
  const unitLine = unit=>unitText(unit)+' · '+t(units[unit-1][1], units[unit-1][2]);
  const picked = ()=>mode === 'mixed' ? [...pickedMixed] : pickedSingle ? [pickedSingle] : [];
  const matches = ()=>findGrammarTopics(query,filterUnit);
  const persist = ()=>HanyuCourse.writeStored(storageKey,{
    mode,unit:filterUnit,single:pickedSingle,mixed:[...pickedMixed],run,showRun
  });
  const countPicked = ()=>picked().reduce((total,id)=>total+grammarTopicById.get(id).tasks.length,0);
  const selectionSummary = ()=>t('Тем выбрано: ','Tanlangan mavzular: ')+picked().length+
    ' · '+t('Заданий: ','Mashqlar: ')+countPicked();
  const action = (text, actionId, {value='',primary=false,disabled=false,pressed,id='',attrs=''} = {}) =>
    '<button type="button" class="'+(primary?'primary':'btn')+'" data-grammar="'+actionId+'" data-value="'+escape(value)+'"'+
    (id?' id="'+id+'"':'')+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+(disabled?' disabled':'')+attrs+'>'+escape(text)+'</button>';

  function tiles() {
    const chosen=new Set(picked());
    const available=matches();
    if(!available.length) return '<p class="section-note">'+tx('Тем не найдено. Попробуй другой номер юнита или название.',
      'Mavzu topilmadi. Boshqa yunit raqami yoki nomini izla.')+'</p>';
    return available.map(topic=>{
      const isSelected=chosen.has(topic.id);
      return '<button type="button" class="tile" data-grammar="topic" data-value="'+topic.id+'" aria-pressed="'+isSelected+'">'
        + '<span class="tile-symbol" aria-hidden="true">'+topic.unit+'</span><span><small class="meta grammar-unit-label">'
        + escape(unitLine(topic.unit))+'</small><span class="tile-title">'+escape(title(topic))+'</span>'
        + arabic(topic.arabic) + '<small class="meta">'+tx('Заданий: ','Mashqlar: ')+topic.tasks.length
        + '</small></span><span class="tick" aria-hidden="true">'+(isSelected?'✓':'')+'</span></button>';
    }).join('');
  }

  function selection() {
    return '<div class="grammar"><p class="section-note">'+tx(
      'Выбери тему по юниту. В каждом задании — лексика этого и предыдущих юнитов.',
      'Mavzuni yunit bo‘yicha tanla. Har bir mashqda shu va oldingi yunitlarning lug‘ati ishlatiladi.')+'</p>'
      + '<div class="bar"><div class="choices grammar-modes" role="group" aria-label="'+tx('Режим грамматики','Grammatika rejimi')+'">'
      + action(t('По теме','Mavzu bo‘yicha'),'mode',{value:'single',pressed:mode==='single'})
      + action(t('Перемешанный','Aralash'),'mode',{value:'mixed',pressed:mode==='mixed'})+'</div>'
      + (run && run.index<run.queue.length ? action(t('Продолжить задания','Mashqlarni davom ettirish'),'resume') : '')+'</div>'
      + '<div class="controls grammar-filters">'
      + select('grammar-unit',t('Юнит','Yunit'),[[0,t('Все юниты','Barcha yunitlar')], ...units.map((_,i)=>[i+1,unitLine(i+1)])],filterUnit)
      + '<label>'+tx('Поиск по юниту или теме','Yunit yoki mavzu bo‘yicha izlash')
      + '<input id="grammar-search" type="search" dir="auto" autocomplete="off" value="'+escape(query)+'" placeholder="'
      + tx('Например, 5 или жильё','Masalan, 5 yoki turar joy')+'"></label></div>'
      + (mode==='mixed'?'<div class="bar">'
        + action(t('Выбрать показанные','Ko‘ringanlarini tanlash'),'select-visible',{id:'grammar-select-visible',disabled:!matches().length})
        + action(t('Снять выбор','Tanlovni bekor qilish'),'clear',{disabled:!pickedMixed.size})+'</div>':'')
      + '<div class="tile-grid grammar-topics" id="grammar-topics">'+tiles()+'</div>'
      + '<div class="selection"><p class="meta" id="grammar-selection" role="status">'+escape(selectionSummary())+'</p>'
      + action(t('Начать задания','Mashqlarni boshlash'),'start',{primary:true,disabled:!countPicked()})+'</div></div>';
  }

  function mixOptions(task) {
    let state=Array.from(task.id).reduce((acc,char)=>Math.imul(acc^char.charCodeAt(0),16777619),run.seed);
    return shuffle(task.options,()=>{
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return state/4294967296;
    });
  }

  function questionView(task) {
    const topic=grammarTopicById.get(task.topic);
    const final=run.results[task.id];
    const titleText=task.kind==='choice'?t('Выбери ответ','Javobni tanla'):t('Впиши ответ','Javobni yoz');
    const prompt=task.prompt.replace('___','ــــ');
    const sample=task.prompt.includes('‹') || task.prompt==='___' ? task.answers[0] : task.prompt.replace('___',task.answers[0]);
    const resultClass=final?.status==='correct'?'good':'not-yet';
    const keyboardLabels = {space:t('Пробел','Bo‘sh joy'),delete:t('Стереть','O‘chirish')};
    const keyPanel = task.kind==='input' && !final ? '<details class="grammar-keyboard" data-grammar-disclosure="keyboard"'+
      (keyboardOpen?' open':'')+'><summary>'+tx('Арабская клавиатура','Arabcha klaviatura')+'</summary>'
      + '<div class="grammar-keys" dir="rtl">'+keyboard.map(key=>action(key,'key',{value:key,attrs:' lang="ar"'})).join('')+'</div>'
      + '<div class="wrap">'+action(keyboardLabels.space,'key',{value:'space'})+action(keyboardLabels.delete,'key',{value:'delete'})+'</div></details>':'';
    const options = task.kind==='choice' ? '<div class="options grammar-options" role="group" aria-label="'+escape(titleText)+'">'
      + mixOptions(task).map((choice,idx)=>{
        const isRight=Boolean(final && checkGrammarAnswer(task,choice));
        const isWrong=Boolean(final?.status==='wrong' && final.value===choice);
        return '<button class="btn" type="button" data-grammar="option" data-value="'+idx+'"'
          +(final?' disabled':'')+(isRight?' data-graded="right"':isWrong?' data-graded="wrong"':'')+'>'+arabic(choice,'large')+'</button>';
      }).join('')+'</div>' :
      '<label for="grammar-answer" class="grammar-input-label">'+tx('Ответ по-арабски','Arabcha javob')+'</label>'
      + '<input id="grammar-answer" class="grammar-answer" type="text" lang="ar" dir="rtl" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="160" enterkeyhint="done" value="'
      + escape(final?.value ?? run.draft)+'"'+(final?' readonly':'')+'>'
      + (final?'':'<p class="meta">'+tx('Огласовки можно не вводить.','Harakatlarni yozmasang ham bo‘ladi.')+'</p>'+keyPanel
        + action(t('Проверить','Tekshirish'),'check',{primary:true,id:'grammar-check'}));
    return '<div class="grammar grammar-quiz"><div class="bar"><div><strong class="grammar-quiz-unit">'
      + escape(unitLine(task.unit))+'</strong><p class="meta">'+escape(title(topic))+'</p></div>'
      + action(t('К темам','Mavzularga'),'topics')+'</div>'
      + '<div class="meta">'+escape(count(run.index+1,run.queue.length))+'</div>'
      + '<progress class="progress" value="'+(run.index+(final?1:0))+'" max="'+run.queue.length+'" aria-label="'+tx('Выполнено заданий','Bajarilgan mashqlar')+'"></progress>'
      + '<div class="surface practice"><h2 id="grammar-question" tabindex="-1">'+escape(titleText)+'</h2>'
      + '<p class="grammar-cue">'+inline(t(...task.cue))+'</p><div class="prompt grammar-prompt">'+arabic(prompt,'large')+'</div>'
      + options
      + (final?'<div class="grammar-feedback '+resultClass+'" id="grammar-feedback" role="status" tabindex="-1"><strong>'
        + (final.status==='correct'?tx('Верно','To‘g‘ri'):final.status==='skipped'?tx('Пропущено','O‘tkazildi'):tx('Правильный ответ','To‘g‘ri javob'))
        + '</strong>'+arabic(sample,'large')+'<p>'+inline(t(...task.why))+'</p></div>'
        + action(run.index+1===run.queue.length?t('Посмотреть итог','Natijani ko‘rish'):t('Следующее задание','Keyingi mashq'),
          'next',{primary:true,id:'grammar-next'})
        : '<p class="meta grammar-error" id="grammar-error" role="status">'+
          (draftError?tx('Введи ответ.','Javobni yoz.'):'')+'</p>'+action(t('Пропустить','O‘tkazib yuborish'),'skip'))
      + '</div><details class="surface grammar-rule" data-grammar-disclosure="rule"'+(ruleOpen?' open':'')+'><summary>'
      + tx('Правило','Qoida')+'</summary><p>'+inline(t(...topic.rule))+'</p></details></div>';
  }

  function summary() {
    const correct=run.queue.filter(id=>run.results[id]?.status==='correct').length;
    const missed=run.queue.length-correct;
    const byUnit=new Map();
    run.queue.forEach(id=>{
      const unit=grammarTasks.get(id).unit;
      const previous=byUnit.get(unit)||[0,0];
      previous[0]+=run.results[id]?.status==='correct'?1:0;
      previous[1]++;
      byUnit.set(unit,previous);
    });
    const rows=[...byUnit].sort(([a],[b])=>a-b).map(([unit,[yes,total]])=>
      '<li>'+escape(unitLine(unit))+' <strong>'+yes+' / '+total+'</strong></li>').join('');
    return '<div class="grammar"><div class="surface practice"><h2 id="grammar-question" tabindex="-1">'
      + tx('Итог тренировки','Mashq natijasi')+'</h2><p class="grammar-score">'
      + tx('Правильных ответов: ','To‘g‘ri javoblar: ')+'<strong>'+correct+' / '+run.queue.length+'</strong></p>'
      + '<ul class="grammar-summary">'+rows+'</ul><div class="wrap">'
      + (missed?action(t('Повторить ошибки','Xatolarni takrorlash'),'retry',{primary:true}):'')
      + action(t('Выбрать темы','Mavzularni tanlash'),'topics',{primary:!missed})+'</div></div></div>';
  }

  function render() {
    if (!showRun || !run) return selection();
    const id=run.queue[run.index];
    return id?questionView(grammarTasks.get(id)):summary();
  }

  function focus(id, scroll=false) {
    const target=root.querySelector('#'+id);
    if (target) target.focus({preventScroll:!scroll});
  }
  function refresh(focusId='',scroll=false) {
    persist();
    rerender();
    if(focusId) focus(focusId,scroll);
  }
  function replaceSelection(tile) {
    persist();
    root.querySelector('#grammar-topics').innerHTML=tiles();
    root.querySelector('#grammar-selection').textContent=selectionSummary();
    root.querySelector('[data-grammar="start"]').disabled=!countPicked();
    const clear=root.querySelector('[data-grammar="clear"]');
    if(clear) clear.disabled=!pickedMixed.size;
    const all=root.querySelector('#grammar-select-visible');
    if(all) all.disabled=!matches().length;
    if(tile) root.querySelector('[data-grammar="topic"][data-value="'+tile+'"]')?.focus({preventScroll:true});
  }
  function launch(queue) {
    if(!queue.length) return;
    run={queue,index:0,results:{},seed:Math.floor(Math.random()*4294967296),draft:''};
    showRun=true;
    keyboardOpen=ruleOpen=draftError=false;
    refresh('grammar-question',true);
  }
  function solve(task,value,skipped=false) {
    if(!task || run.results[task.id]) return;
    if(!skipped&&!cleanArabic(value)) {
      draftError=true;
      root.querySelector('#grammar-error').textContent=t('Введи ответ.','Javobni yoz.');
      focus('grammar-answer');
      return;
    }
    run.results[task.id]={status:skipped?'skipped':checkGrammarAnswer(task,value)?'correct':'wrong',value:skipped?'':value};
    refresh('grammar-feedback',true);
  }
  function insertKey(value) {
    const input=root.querySelector('#grammar-answer');
    if(!input || input.readOnly) return;
    const from=input.selectionStart??input.value.length, to=input.selectionEnd??from;
    const left=value==='delete'&&from===to?Math.max(0,from-1):from;
    const inserted=value==='delete'?'':value==='space'?' ':value;
    if(input.value.length-to+left+inserted.length>160) return;
    input.setRangeText(inserted,left,to,'end');
    run.draft=input.value; draftError=false;
    root.querySelector('#grammar-error').textContent='';
    persist();
    // Keep focus on letter keys on phones to avoid summoning the system keyboard.
  }

  root.addEventListener('click', event=>{
    const control=event.target.closest('button[data-grammar]');
    if(!control) return;
    const {grammar:key,value}=control.dataset;
    const id=run?.queue[run.index], task=grammarTasks.get(id);
    switch(key) {
      case 'mode':
        if(mode!==value) {
          if(value==='mixed' && !pickedMixed.size && pickedSingle) pickedMixed.add(pickedSingle);
          if(value==='single' && !pickedSingle && pickedMixed.size) pickedSingle=[...pickedMixed][0];
          mode=value;
          refresh();
          root.querySelector('[data-grammar="mode"][data-value="'+value+'"]').focus({preventScroll:true});
        }
        break;
      case 'topic':
        if(!grammarTopicById.has(value)) return;
        if(mode==='single') pickedSingle=pickedSingle===value?'':value;
        else if(pickedMixed.has(value)) pickedMixed.delete(value);
        else pickedMixed.add(value);
        replaceSelection(value);
        break;
      case 'select-visible':
        for(const topic of matches()) pickedMixed.add(topic.id);
        replaceSelection();
        break;
      case 'clear': pickedMixed.clear(); replaceSelection(); break;
      case 'start': launch(grammarQueue(picked(),mode==='mixed')); break;
      case 'resume': showRun=true; refresh('grammar-question',true); break;
      case 'topics': showRun=false; refresh('grammar-unit',true); break;
      case 'option':
        if(task?.kind==='choice') {
          const choice=mixOptions(task)[Number(value)];
          if(choice) solve(task,choice);
        }
        break;
      case 'check': if(task?.kind==='input') solve(task,run.draft); break;
      case 'skip': solve(task,'',true); break;
      case 'key': insertKey(value); break;
      case 'next':
        if(id && run.results[id]) {
          run.index++;
          run.draft='';
          keyboardOpen=ruleOpen=draftError=false;
          refresh('grammar-question',true);
        }
        break;
      case 'retry': launch(run.queue.filter(q=>run.results[q]?.status!=='correct')); break;
    }
  });
  root.addEventListener('change',event=>{
    if(event.target.id==='grammar-unit') {
      filterUnit=Number(event.target.value);
      replaceSelection();
    }
  });
  root.addEventListener('input',event=>{
    if(event.target.id==='grammar-search') {
      query=event.target.value;
      replaceSelection();
    } else if(event.target.id==='grammar-answer' && run) {
      run.draft=event.target.value;
      draftError=false;
      root.querySelector('#grammar-error').textContent='';
      persist();
    }
  });
  root.addEventListener('keydown',event=>{
    if(event.target.id==='grammar-answer' && event.key==='Enter' && !event.isComposing) {
      event.preventDefault();
      root.querySelector(event.target.readOnly?'#grammar-next':'#grammar-check')?.click();
    }
  });
  root.addEventListener('toggle',event=>{
    // The event occurs only for the currently mounted rule/keyboard.
    if(!root.contains(event.target)) return;
    if(event.target.dataset.grammarDisclosure==='keyboard') keyboardOpen=event.target.open;
    if(event.target.dataset.grammarDisclosure==='rule') ruleOpen=event.target.open;
  },true);
  return { render };
}
