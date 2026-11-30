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
    return '<div class="guided-reply"><label><span>' + escape(t(...prompt)) + '</span>' +
      '<textarea rows="2" maxlength="600" data-guided-reply="' + escape(key) + '" lang="' + language + '" dir="' + dir + '">' +
      escape(read(key).draft) + '</textarea></label><p class="meta" role="status" data-guided-storage></p>' +
      '<details><summary>' + t('Сравнить с образцом','Namuna bilan solishtirish') + '</summary>' + model + '</details></div>';
  }

  document.addEventListener('input',event=>{
    const key = event.target.dataset.guidedReply;
    if (key) save(key,{draft:event.target.value},event.target.closest('.guided-reply'));
  });

  function scenes({items, selected, prefix, language, line}) {
    const visible = items.filter(scene=>selected.has(scene.unit));
    if (!visible.length) return '';
    return '<section class="guided-scenes"><h2>' + t('Ситуации','Vaziyatlar') + '</h2>' +
      visible.map(scene=>'<details class="surface lesson guided-scene">' +
      '<summary>' + escape(t(...scene.title)) + '</summary><p>' + escape(t(...scene.rule)) + '</p>' +
      '<ol>' + scene.dialogue.map(utterance=>'<li>' + line(utterance) + '</li>').join('') + '</ol>' +
      reply(prefix + ':guided:v1:' + scene.id,scene.prompt,language,line(scene.model)) + '</details>').join('') + '</section>';
  }

  function grammar({prefix, language, topics, lessons, questionsForUnit, check, audio}) {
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
      const [ru,uz,bodyRu,bodyUz,phrases] = lessons[topic.unit].rules[topic.rule];
      const questions = questionsForUnit(topic.unit);
      return '<section class="surface lesson"><a href="#dictionary">' + t('К словарю','Lug‘atga qaytish') + '</a>' +
        '<h2>' + escape(t(ru,uz)) + '</h2><p>' + escape(t(bodyRu,bodyUz)) + '</p><div class="listen-controls">' +
        phrases.map(audio).join('') + '</div></section><section class="surface lesson"><h2>' +
        t('Потренироваться','Mashq qilish') + '</h2>' + topic.drills.map(([id,index])=>{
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

  return {reply,scenes,grammar};
})();
