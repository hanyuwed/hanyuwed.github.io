'use strict';

const HanyuGuided = (() => {
  const t = (ru,uz) => document.documentElement.lang === 'uz' ? uz : ru;
  const escape = text => String(text ?? '').replace(/[&<>"']/gu,char=>({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[char]));

  function read(key) { return HanyuCourse.readStored(key,{}); }

  function save(key,state,container) {
    const status = container.querySelector('[data-guided-storage]');
    if (status) status.textContent = HanyuCourse.writeStored(key,state) ? '' :
      t('Браузер не сохранил ответ.','Brauzer javobni saqlamadi.');
  }

  function reply(key, prompt, language, model) {
    const dir = language==='ar'?'rtl':'ltr';
    const modelId = escape('model-' + key);
    return '<div class="guided-reply"><label><span>' + escape(t(...prompt)) + '</span>' +
      '<textarea rows="2" maxlength="600" data-guided-reply="' + escape(key) + '" lang="' + language + '" dir="' + dir + '">' +
      escape(read(key).draft) + '</textarea></label><p class="meta" role="status" data-guided-storage></p>' +
      '<button type="button" class="btn guided-model-toggle" data-guided-reply-model aria-expanded="false" aria-controls="' +
      modelId + '">' + t('Показать образец','Namunani ko‘rish') + '</button>' +
      '<div class="guided-model" id="' + modelId + '" hidden>' + model + '</div></div>';
  }

  document.addEventListener('input',event=>{
    const key = event.target.dataset.guidedReply;
    if (key) save(key,{draft:event.target.value},event.target.closest('.guided-reply'));
  });

  document.addEventListener('click',event=>{
    const control = event.target.closest('[data-guided-reply-model]');
    if (!control) return;
    const model = document.getElementById(control.getAttribute('aria-controls'));
    model.hidden = !model.hidden;
    control.setAttribute('aria-expanded',String(!model.hidden));
    control.textContent = model.hidden ? t('Показать образец','Namunani ko‘rish') : t('Скрыть образец','Namunani yashirish');
  });

  function scenePractice({items, selected, prefix, language, line, sceneId}) {
    const visible = items.filter(scene=>selected.has(scene.unit));
    const scene = visible.find(item=>item.id===sceneId) || visible[0];
    if (!scene) return '<section class="surface practice-setup"><p>' +
      t('Для выбранных уроков диалогов нет.','Tanlangan darslarda dialog yo‘q.') +
      '</p><a class="practice-scope" href="#units">' +
      t('Выбрать уроки','Darslarni tanlash') + '</a></section>';
    const title = visible.length === 1 ? '<h2>' + escape(t(...scene.title)) + '</h2>' :
      '<div class="practice-modes" role="group" aria-label="' + t('Ситуация','Vaziyat') + '">' +
      visible.map(item=>'<button type="button" data-guided-scene="' + escape(item.id) +
      '" aria-pressed="' + (item===scene) + '">' + escape(t(...item.title)) + '</button>').join('') + '</div>';
    const context = scene.dialogue.length ? '<ol class="practice-context">' +
      scene.dialogue.map(utterance=>'<li>' + line(utterance) + '</li>').join('') + '</ol>' : '';
    return '<section class="surface practice-setup">' + title + context +
      reply(prefix + ':guided:v1:' + scene.id,scene.prompt,language,line(scene.model)) + '</section>';
  }

  function grammar({prefix, language, topics, lessons, questionsForUnit, check}) {
    const byId = new Map(topics.map(topic=>[topic.id,topic]));
    const byWord = new Map(topics.flatMap(topic=>topic.words.map(word=>[HanyuCourse.normalizeSearch(word),topic])));
    const hashFor = topic => '#grammar/' + topic.id;
    const topicAt = hash => byId.get(hash.match(/^#grammar\/([a-z-]+)$/u)?.[1]);
    const keyFor = (topic,id) => prefix + ':guided:v1:' + topic.id + ':' + id;

    function link(word) {
      const topic = byWord.get(HanyuCourse.normalizeSearch(word));
      if (!topic) return '';
      const title = t(...lessons[topic.unit].rules[topic.rule].slice(0,2));
      return '<a class="btn" href="' + hashFor(topic) + '">' +
        escape(t('Грамматика · ','Grammatika · ') + title) + '</a>';
    }

    function feedback(state, question) {
      if (!state.result) return '';
      if (state.result === 'wrong') return '<p>' + t('Пока неверно. Сверься с правилом и попробуй ещё раз.',
        'Hozircha noto‘g‘ri. Qoidaga qarab yana urinib ko‘ring.') + '</p>';
      const heading = state.assisted ? t('С образцом','Namuna bilan') : state.missed ?
        t('После исправления','Tuzatishdan so‘ng') : t('С первого раза','Birinchi urinishda');
      return '<p><strong>' + heading + '</strong></p><p>' + t('Возможный ответ · ','Mumkin bo‘lgan javob · ') +
        '<span lang="' + language + '">' + escape(question.accepted.join(' · ')) + '</span></p>' +
        (question.model ? '<p lang="' + language + '">' + escape(question.model) + '</p>' : '') +
        (question.hint ? '<p>' + escape(t(question.hint.ru,question.hint.uz)) + '</p>' : '');
    }

    function render(topic) {
      const [ru,uz] = lessons[topic.unit].rules[topic.rule];
      const questions = questionsForUnit(topic.unit);
      return '<section class="surface practice-setup"><a class="practice-scope" href="#practice">' +
        t('К практике','Mashqlarga qaytish') + '</a><h2>' + escape(t(ru,uz)) + '</h2>' + topic.drills.map(([id,index])=>{
          const question = questions[index];
          const state = read(keyFor(topic,id));
          return '<form class="guided-exercise" data-grammar="' + id + '"><label><span>' +
            escape(t(question.prompts.ru,question.prompts.uz)) + '</span>' +
            (question.frame ? ' <strong lang="' + language + '">' + escape(question.frame) + '</strong>' : '') +
            '<input name="reply" type="text" autocomplete="off" maxlength="300" lang="' + language + '" value="' +
            escape(state.draft) + '"></label><div class="actions"><button class="btn" type="submit">' +
            t('Проверить','Tekshirish') + '</button><button class="btn" type="button" data-show-model>' +
            t('Показать образец','Namunani ko‘rish') + '</button></div><div class="meta" role="status" data-grammar-feedback>' +
            feedback(state,question) + '</div><p class="meta" role="status" data-guided-storage></p></form>';
        }).join('') + '</section>';
    }

    function process(form, action) {
      const topic = topicAt(location.hash);
      const drill = topic?.drills.find(([id])=>id===form.dataset.grammar);
      if (!drill) return;
      const question = questionsForUnit(topic.unit)[drill[1]];
      const key = keyFor(topic,drill[0]);
      const state = {...read(key),draft:form.elements.reply.value};
      if (action==='show') { state.assisted = true; state.result = 'model'; }
      if (action==='check') {
        const result = check(state.draft,question);
        state.result = result==='correct' ? 'correct' : result==='empty' ? '' : 'wrong';
        state.missed ||= state.result==='wrong';
      }
      if (action==='edit') state.result = '';
      save(key,state,form);
      form.querySelector('[data-grammar-feedback]').innerHTML = feedback(state,question);
    }

    document.addEventListener('submit',event=>{
      if (!event.target.matches('form[data-grammar]')) return;
      event.preventDefault();
      process(event.target,'check');
    });
    document.addEventListener('input',event=>{
      const form = event.target.closest('form[data-grammar]');
      if (form) process(form,'edit');
    });
    document.addEventListener('click',event=>{
      const control = event.target.closest('[data-show-model]');
      if (control) process(control.form,'show');
    });
    return {link,render,topicAt};
  }

  return {reply,scenePractice,grammar};
})();
