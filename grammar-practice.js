function shuffle(list, random) {
  const next = [...list];
  for (let index = next.length-1; index > 0; index--) {
    const other = Math.floor(random()*(index+1));
    [next[index],next[other]]=[next[other],next[index]];
  }
  return next;
}

export function grammarQueue(grammarTopics, ids, mixed, random = Math.random) {
  const chosen = new Set(ids);
  const questions = grammarTopics.filter(topic=>chosen.has(topic.id)).flatMap(topic=>topic.tasks.map(task=>task.id));
  return mixed ? shuffle(questions, random) : questions;
}

// One question per group per round, skipping groups that are exhausted.
function takeEvenly(groups, limit) {
  const picked = [];
  for (let round=0; picked.length<limit; round++) {
    const before = picked.length;
    for (const group of groups) {
      if (round<group.length) picked.push(group[round]);
      if (picked.length===limit) break;
    }
    if (picked.length===before) break;
  }
  return picked;
}

export function balancedGrammarQueue(topics, ids, limit, random = Math.random) {
  const selected = new Set(ids);
  const units = new Map();
  for (const topic of topics) {
    if (!selected.has(topic.id)) continue;
    if (!units.has(topic.unit)) units.set(topic.unit, []);
    units.get(topic.unit).push(shuffle(topic.tasks.map(task=>task.id),random));
  }
  const groups = shuffle([...units.values()],random).map(unit=>takeEvenly(shuffle(unit,random),limit));
  return shuffle(takeEvenly(groups,limit),random);
}

const outcomes = new Set(['correct','wrong','skipped']);

function restoreRun(raw, grammarTasks, keepFeedback) {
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
  const next = unanswered < 0 ? raw.queue.length : unanswered;
  const index = keepFeedback && raw.index === next - 1 ? raw.index : next;
  return {queue:raw.queue, index, results, seed:raw.seed>>>0, draft:index===raw.index ? String(raw.draft ?? '').slice(0,160) : ''};
}

export function createGrammarPractice({
  root, t, escape, select, count, rerender, storageKey, units, grammarTopicById, grammarTasks,
  findGrammarTopics, grammarQueue, checkGrammarAnswer, formatTerm, topicTerm, lang, dir, blank,
  wordPattern, emptyAnswer, searchExample, answerLabel, answerHint, keyboard, keyboardLabel,
  keepFeedback = false, allowMixedLimit = false
}) {
  const cleanIds = list => Array.isArray(list) ? [...new Set(list.filter(id=>grammarTopicById.has(id)))] : [];
  const saved = HanyuCourse.readStored(storageKey,{}) ?? {};
  let mode = saved.mode === 'mixed' ? 'mixed' : 'single';
  let filterUnit = Number.isInteger(saved.unit) && saved.unit <= units.length && saved.unit >= 0 ? saved.unit : 0;
  let pickedSingle = grammarTopicById.has(saved.single) ? saved.single : '';
  const pickedMixed = new Set(cleanIds(saved.mixed));
  let mixedLimit = Number.isSafeInteger(saved.mixedLimit) && saved.mixedLimit > 0 ? saved.mixedLimit : null;
  let query = '';
  let run = restoreRun(saved.run, grammarTasks, keepFeedback);
  let showRun = Boolean(saved.showRun && run);
  let keyboardOpen = false;
  let ruleOpen = false;
  let draftError = false;

  const tx = (ru,uz)=>escape(t(ru,uz));
  const inline = text => escape(text).replace(wordPattern, part=>'<bdi lang="'+lang+'" dir="'+dir+'">'+part+'</bdi>');
  const title = topic=>t(...topic.title);
  const unitText = unit=>t('Юнит '+unit,'Yunit '+unit);
  const unitLine = unit=>unitText(unit)+' · '+t(units[unit-1][1], units[unit-1][2]);
  const picked = ()=>mode === 'mixed' ? [...pickedMixed] : pickedSingle ? [pickedSingle] : [];
  const matches = ()=>findGrammarTopics(query,filterUnit);
  const persist = ()=>HanyuCourse.writeStored(storageKey,{
    mode,unit:filterUnit,single:pickedSingle,mixed:[...pickedMixed],mixedLimit,run,showRun
  });
  const countPicked = ()=>picked().reduce((total,id)=>total+grammarTopicById.get(id).tasks.length,0);
  const limitEnabled = ()=>allowMixedLimit && mode==='mixed';
  const invalidLimit = input=>input && (input.validity.badInput ||
    (input.value!=='' && (!Number.isSafeInteger(input.valueAsNumber) || input.valueAsNumber<1)));
  const sessionSize = ()=>limitEnabled() && mixedLimit ? Math.min(mixedLimit,countPicked()) : countPicked();
  const selectionSummary = ()=>t('Тем выбрано: ','Tanlangan mavzular: ')+picked().length+
    ' · '+t('Заданий: ','Mashqlar: ')+sessionSize()+
    (sessionSize()<countPicked() ? t(' из ',' / ')+countPicked() : '');
  const limitMessage = input=>{
    if(invalidLimit(input)) return t('Введи целое число от 1.','1 dan boshlab butun son yoz.');
    if(mixedLimit>countPicked() && countPicked()) return t(
      'Доступно заданий: '+countPicked(),'Mavjud mashqlar: '+countPicked());
    return '';
  };
  function updateLimit() {
    const input=root.querySelector('#grammar-limit');
    if(input) {
      input.disabled=!countPicked();
      input.setAttribute('aria-invalid',String(Boolean(invalidLimit(input))));
      root.querySelector('#grammar-limit-message').textContent=limitMessage(input);
    }
    root.querySelector('[data-grammar="start"]').disabled=!countPicked() || Boolean(invalidLimit(input));
  }
  const action = (text, actionId, {value='',primary=false,disabled=false,pressed,id='',attrs=''} = {}) =>
    '<button type="button" class="'+(primary?'primary':'btn')+'" data-grammar="'+actionId+'" data-value="'+escape(value)+'"'+
    (id?' id="'+id+'"':'')+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+(disabled?' disabled':'')+attrs+'>'+escape(text)+'</button>';

  function tiles() {
    const chosen=new Set(picked());
    const available=matches();
    const empty = available.length ? '' : '<p class="section-note">'+tx(
      'Тем не найдено. Попробуй другой номер юнита или название.',
      'Mavzu topilmadi. Boshqa yunit raqami yoki nomini izla.')+'</p>';
    const ordered = mode==='mixed' ? [
      ...[...chosen].map(id=>grammarTopicById.get(id)),
      ...available.filter(topic=>!chosen.has(topic.id)),
    ] : available;
    return ordered.map(topic=>{
      const isSelected=chosen.has(topic.id);
      return '<button type="button" class="tile" data-grammar="topic" data-value="'+topic.id+'" aria-pressed="'+isSelected+'">'
        + '<span class="tile-symbol" aria-hidden="true">'+topic.unit+'</span><span><small class="meta grammar-unit-label">'
        + escape(unitLine(topic.unit))+'</small><span class="tile-title">'+escape(title(topic))+'</span>'
        + formatTerm(topicTerm(topic)) + '<small class="meta">'+tx('Заданий: ','Mashqlar: ')+topic.tasks.length
        + '</small></span><span class="tick" aria-hidden="true">'+(isSelected?'✓':'')+'</span></button>';
    }).join('')+empty;
  }

  function selection() {
    return '<div class="grammar">'
      + '<div class="bar"><div class="choices grammar-modes" role="group" aria-label="'+tx('Режим грамматики','Grammatika rejimi')+'">'
      + action(t('По теме','Mavzu bo‘yicha'),'mode',{value:'single',pressed:mode==='single'})
      + action(t('Перемешанный','Aralash'),'mode',{value:'mixed',pressed:mode==='mixed'})+'</div>'
      + (run && run.index<run.queue.length ? action(t('Продолжить задания','Mashqlarni davom ettirish'),'resume') : '')+'</div>'
      + '<div class="controls grammar-filters">'
      + select('grammar-unit',t('Юнит','Yunit'),[[0,t('Все юниты','Barcha yunitlar')], ...units.map((_,i)=>[i+1,unitLine(i+1)])],filterUnit)
      + '<label>'+tx('Поиск по юниту или теме','Yunit yoki mavzu bo‘yicha izlash')
      + '<input id="grammar-search" type="search" dir="auto" autocomplete="off" value="'+escape(query)+'" placeholder="'
      + tx(...searchExample)+'"></label></div>'
      + (mode==='mixed'?'<div class="bar">'
        + action(t('Выбрать все','Barchasini tanlash'),'select-visible',{id:'grammar-select-visible',disabled:!matches().length})
        + action(t('Снять выбор','Tanlovni bekor qilish'),'clear',{disabled:!pickedMixed.size})+'</div>':'')
      + '<div class="tile-grid grammar-topics" id="grammar-topics">'+tiles()+'</div>'
      + '<div class="selection"><p class="meta" id="grammar-selection" role="status">'+escape(selectionSummary())+'</p>'
      + (limitEnabled() ? '<label class="grammar-limit">'+tx('Количество заданий','Mashqlar soni')
        + '<input id="grammar-limit" type="number" inputmode="numeric" min="1" step="1" aria-describedby="grammar-limit-message"'
        + ' value="'+(mixedLimit ?? '')+'" placeholder="'+tx('Все','Barchasi')+'"'
        + (countPicked()?'':' disabled')+'></label>'
        + '<p id="grammar-limit-message" class="meta grammar-limit-message" role="status">'+escape(limitMessage())+'</p>' : '')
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
    const prompt=task.prompt.replace('___',blank);
    const sample=task.prompt.includes('___') && !task.prompt.includes('‹')
      ? task.prompt.replace('___',task.answers[0]) : task.answers[0];
    const resultClass=final?.status==='correct'?'good':'not-yet';
    const keyboardLabels = {space:t('Пробел','Bo‘sh joy'),delete:t('Стереть','O‘chirish')};
    const keyPanel = keyboard && task.kind==='input' && !final ? '<details class="grammar-keyboard" data-grammar-disclosure="keyboard"'+
      (keyboardOpen?' open':'')+'><summary>'+tx(...keyboardLabel)+'</summary>'
      + '<div class="grammar-keys" dir="'+dir+'">'+keyboard.map(key=>action(key,'key',{value:key,attrs:' lang="'+lang+'"'})).join('')+'</div>'
      + '<div class="wrap">'+action(keyboardLabels.space,'key',{value:'space'})+action(keyboardLabels.delete,'key',{value:'delete'})+'</div></details>':'';
    const options = task.kind==='choice' ? '<div class="options grammar-options" role="group" aria-label="'+escape(titleText)+'">'
      + mixOptions(task).map((choice,idx)=>{
        const isRight=Boolean(final && checkGrammarAnswer(task,choice));
        const isWrong=Boolean(final?.status==='wrong' && final.value===choice);
        return '<button class="btn" type="button" data-grammar="option" data-value="'+idx+'"'
          +(final?' disabled':'')+(isRight?' data-graded="right"':isWrong?' data-graded="wrong"':'')+'>'+formatTerm(choice,'large')+'</button>';
      }).join('')+'</div>' :
      '<label for="grammar-answer" class="grammar-input-label">'+tx(...answerLabel)+'</label>'
      + '<input id="grammar-answer" class="grammar-answer" type="text" lang="'+lang+'" dir="'+dir+'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="160" enterkeyhint="done" value="'
      + escape(final?.value ?? run.draft)+'"'+(final?' readonly':'')+'>'
      + (final?'':'<p class="meta">'+tx(...answerHint)+'</p>'+keyPanel
        + action(t('Проверить','Tekshirish'),'check',{primary:true,id:'grammar-check'}));
    return '<div class="grammar grammar-quiz"><div class="bar"><div><strong class="grammar-quiz-unit">'
      + escape(unitLine(task.unit))+'</strong><p class="meta">'+escape(title(topic))+'</p></div>'
      + action(t('К темам','Mavzularga'),'topics')+'</div>'
      + '<div class="meta">'+escape(count(run.index+1,run.queue.length))+'</div>'
      + '<progress class="progress" value="'+(run.index+(final?1:0))+'" max="'+run.queue.length+'" aria-label="'+tx('Выполнено заданий','Bajarilgan mashqlar')+'"></progress>'
      + '<div class="surface practice"><h2 id="grammar-question" tabindex="-1">'+escape(titleText)+'</h2>'
      + '<p class="grammar-cue">'+inline(t(...task.cue))+'</p><div class="prompt grammar-prompt">'+formatTerm(prompt,'large')+'</div>'
      + options
      + (final?'<div class="grammar-feedback '+resultClass+'" id="grammar-feedback" role="status" tabindex="-1"><strong>'
        + (final.status==='correct'?tx('Верно','To‘g‘ri'):final.status==='skipped'?tx('Пропущено','O‘tkazildi'):tx('Правильный ответ','To‘g‘ri javob'))
        + '</strong>'+formatTerm(sample,'large')+'<p>'+inline(t(...task.why))+'</p></div>'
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
    updateLimit();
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
    if(!skipped&&emptyAnswer(value)) {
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
      case 'start': launch(grammarQueue(picked(),mode==='mixed',sessionSize())); break;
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
    } else if(event.target.id==='grammar-limit') {
      const value=event.target.valueAsNumber;
      mixedLimit=Number.isSafeInteger(value) && value>0 ? value : null;
      root.querySelector('#grammar-selection').textContent=selectionSummary();
      updateLimit();
      persist();
    } else if(event.target.id==='grammar-answer' && run) {
      run.draft=event.target.value;
      draftError=false;
      const error=root.querySelector('#grammar-error');
      if(error) error.textContent='';
      persist();
    }
  });
  root.addEventListener('keydown',event=>{
    if(event.target.id==='grammar-answer' && event.key==='Enter' && !event.isComposing && event.keyCode!==229) {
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
