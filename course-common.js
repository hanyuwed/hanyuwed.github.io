'use strict';

const HanyuCourse = (() => {
  const languageKey = 'hanyu-language-v1';
  const labels = {
    units: ['Уроки', 'Darslar'],
    cards: ['Карточки', 'Kartochkalar'],
    practice: ['Практика', 'Mashqlar'],
    dictionary: ['Словарь', 'Lug‘at']
  };
  const t = (ru,uz) => document.documentElement.lang === 'uz' ? uz : ru;
  const unsaved = new Map();

  function storageWarning() {
    if (document.getElementById('progress-storage-warning')) return;
    const warning = document.createElement('p');
    warning.id = 'progress-storage-warning';
    warning.className = 'storage-warning';
    warning.setAttribute('role','status');
    const localize = () => {
      warning.textContent = t('Браузер не сохраняет прогресс. Изменения доступны в этой вкладке до её закрытия или перезагрузки.',
        'Brauzer natijalarni saqlamayapti. O‘zgarishlar varaq yopilguncha yoki yangilanguncha shu yerda qoladi.');
    };
    const navigation = document.querySelector('main nav');
    if (navigation) navigation.after(warning);
    else document.querySelector('main')?.prepend(warning);
    localize();
    new MutationObserver(localize).observe(document.documentElement,{attributeFilter:['lang']});
  }

  function readText(key) {
    if (unsaved.has(key)) return unsaved.get(key);
    try { return localStorage.getItem(key); }
    catch { storageWarning(); return null; }
  }

  function writeText(key,value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key,value);
      unsaved.delete(key);
      return true;
    } catch {
      unsaved.set(key,value);
      storageWarning();
      return false;
    }
  }

  function readLanguage(key = languageKey) {
    return readText(key) === 'uz' ? 'uz' : 'ru';
  }

  function readStored(key, fallback = null) {
    try { return JSON.parse(readText(key)) ?? fallback; }
    catch { return fallback; }
  }

  function writeStored(key, value) {
    try { return writeText(key,JSON.stringify(value)); }
    catch { storageWarning(); return false; }
  }

  function normalizeSearch(value) {
    return String(value ?? '').normalize('NFC').toLowerCase().replaceAll('ё', 'е')
      .replace(/['’‘ʻʼ`]/gu, '').replace(/\s+/gu, ' ').trim();
  }

  function normalizePracticeAmount(value, fallback = '10') {
    if (value === 'all') return value;
    const digits = String(value ?? '').trim().replace(/^0+/, '');
    if (!/^[0-9]+$/.test(digits)) return fallback;
    return Number.isSafeInteger(Number(digits)) ? digits : 'all';
  }

  function practiceCount(amount, available) {
    return amount === 'all' ? available : Math.min(Number(amount), available);
  }

  function practiceAmountCount(id, requested, available) {
    return '<span id="' + id + '-count" data-available="' + available + '">' +
      practiceCount(requested, available) + '</span>';
  }

  function practiceAmount(id, requested = '10') {
    const all = requested === 'all';
    return '<div class="practice-amount" role="group" aria-labelledby="' + id + '-label">' +
      '<label id="' + id + '-label" for="' + id + '-number" data-uz="Mashqlar soni">' +
      t('Заданий', 'Mashqlar soni') + '</label>' +
      '<div class="practice-amount-controls">' +
      '<input type="hidden" id="' + id + '" value="' + requested + '">' +
      '<input type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" ' +
      'id="' + id + '-number" data-practice-amount-number value="' + (all ? '' : requested) + '">' +
      '<button type="button" data-practice-amount-all data-uz="Barchasi" aria-pressed="' + all + '">' +
      t('Все', 'Barchasi') + '</button></div></div>';
  }

  function setPracticeAmount(model, requested) {
    const group = model.closest('.practice-amount');
    const all = requested === 'all';
    model.value = requested;
    group.querySelector('[data-practice-amount-number]').value = all ? '' : requested;
    group.querySelector('[data-practice-amount-all]').setAttribute('aria-pressed', String(all));
  }

  function commitPracticeAmount(control, requested) {
    const model = control.parentElement.querySelector('input[type=hidden]');
    const previous = model.value;
    const next = requested ?? (/^[0-9]+$/.test(control.value.trim()) ?
      normalizePracticeAmount(control.value, previous) : previous);
    setPracticeAmount(model, next);
    const count = document.getElementById(model.id + '-count');
    if (count) count.textContent = practiceCount(next, Number(count.dataset.available));
    if (previous !== next) model.dispatchEvent(new Event('change', {bubbles:true}));
  }

  document.addEventListener('change', event => {
    if (event.target.matches('[data-practice-amount-number]')) commitPracticeAmount(event.target);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || !event.target.matches('[data-practice-amount-number]')) return;
    event.preventDefault();
    commitPracticeAmount(event.target);
    event.target.blur();
  });
  document.addEventListener('click', event => {
    if (event.target.matches('[data-practice-amount-all]')) commitPracticeAmount(event.target, 'all');
  });

  function rankedDictionary(entries, query, fields, normalize = normalizeSearch) {
    const needle = normalize(query);
    if (!needle) return entries;
    const matched = [];
    for (const entry of entries) {
      let score = 0;
      for (const value of fields(entry)) {
        if (!value) continue;
        const text = normalize(value);
        if (text === needle) { score = 3; break; }
        if (text.startsWith(needle)) score = Math.max(score, 2);
        else if (text.includes(needle)) score = Math.max(score, 1);
      }
      if (score) matched.push({entry, score});
    }
    return matched.sort((a, b) => b.score - a.score).map(match => match.entry);
  }

  function keepHeaderOnEntry() {
    if (!location.hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
    window.addEventListener('load', () => requestAnimationFrame(() => window.scrollTo(0, 0)), {once:true});
  }

  function notifyOfflineAudio() {
    document.dispatchEvent(new Event('hanyuwed-audio-cache'));
  }

  function initOfflineStatus({base,paths,groups=[],cachePrefix='hanyuwed-media:'}) {
    const navigation = document.querySelector('main nav');
    if (!navigation) return;
    const section = document.createElement('section');
    section.className = 'offline-availability';
    section.innerHTML = '<p data-offline-lessons role="status"></p><details><summary data-offline-recordings></summary><ul></ul></details>';
    navigation.after(section);
    const lessons = section.querySelector('[data-offline-lessons]');
    const recordings = section.querySelector('[data-offline-recordings]');
    const list = section.querySelector('ul');
    const supported = 'caches' in window && 'serviceWorker' in navigator;
    const toUrls = values => [...new Set(values.filter(value=>typeof value === 'string')
      .map(value=>new URL(value,location.href).href))];
    const urls = toUrls(paths);
    const sections = groups.map(group=>({...group,urls:toUrls(group.paths)}));
    const audioCache = cachePrefix + base.pathname;
    let lessonState = supported ? 'checking' : 'unsupported';
    let cachedAudio = supported ? undefined : null;
    let checkId = 0;
    let audioCheckId = 0;
    let timer;

    function render() {
      section.setAttribute('aria-label',t('Доступ без сети','Internetsiz foydalanish'));
      const messages = {
        checking:t('проверяем…','tekshirilmoqda…'),
        ready:t('доступны без сети','internetsiz ochiladi'),
        unavailable:t('нужно открыть с интернетом','internet bilan ochish kerak'),
        unknown:t('не удалось проверить','tekshirib bo‘lmadi'),
        unsupported:t('браузер не поддерживает офлайн-доступ','brauzer oflayn rejimni qo‘llamaydi')
      };
      const lessonText = t('Уроки · ','Darslar · ') + messages[lessonState];
      if (lessons.textContent !== lessonText) lessons.textContent = lessonText;
      const count = files=>files.reduce((sum,url)=>sum+Number(cachedAudio.has(url)),0);
      recordings.textContent = t('Аудиозаписи · ','Audioyozuvlar · ') +
        (cachedAudio === undefined ? messages.checking : cachedAudio === null ? messages[supported?'unknown':'unsupported'] :
          t(`${count(urls)} из ${urls.length} сохранено`, `${urls.length} tadan ${count(urls)} tasi saqlangan`));
      recordings.parentElement.hidden = !urls.length;
      list.replaceChildren(...(cachedAudio ? sections.filter(group=>group.urls.length).map(group=>{
        const saved = count(group.urls);
        const item = document.createElement('li');
        item.textContent = group.title() + ' · ' + (saved === group.urls.length ?
          t('всё аудио сохранено','barcha audio saqlangan') : `${saved} / ${group.urls.length}`);
        return item;
      }) : []));
    }

    function checkLessons() {
      const id = ++checkId;
      const controller = navigator.serviceWorker.controller;
      if (!controller) {
        lessonState = 'unavailable';
        render();
        return;
      }
      const channel = new MessageChannel();
      const finish = state => {
        clearTimeout(timeout);
        channel.port1.close();
        if (id !== checkId) return;
        lessonState = state;
        render();
      };
      const timeout = setTimeout(()=>finish('unknown'),3000);
      channel.port1.onmessage = event=>finish(event.data?.ready === true ? 'ready' :
        event.data?.ready === false ? 'unavailable' : 'unknown');
      try { controller.postMessage('hanyuwed-offline-status',[channel.port2]); }
      catch { finish('unknown'); }
    }

    async function checkAudio() {
      const id = ++audioCheckId;
      let available = null;
      try {
        available = await caches.has(audioCache) ?
          new Set((await (await caches.open(audioCache)).keys()).map(request=>request.url)) : new Set();
      } catch {}
      if (id !== audioCheckId) return;
      cachedAudio = available;
      render();
    }
    function refresh() {
      checkLessons();
      void checkAudio();
    }
    function scheduleAudio() {
      clearTimeout(timer);
      timer = setTimeout(()=>void checkAudio(),180);
    }
    render();
    new MutationObserver(render).observe(document.documentElement,{attributeFilter:['lang']});
    if (supported) {
      navigator.serviceWorker.addEventListener('controllerchange',refresh);
      window.addEventListener('online',refresh);
      window.addEventListener('offline',refresh);
      window.addEventListener('pageshow',refresh);
      document.addEventListener('visibilitychange',()=>{if (!document.hidden) refresh();});
      document.addEventListener('playing',scheduleAudio,true);
      document.addEventListener('hanyuwed-audio-cache',scheduleAudio);
      refresh();
    }
  }

  function initOfflineAudio(container, paths, siteBase) {
    if (!container || !('caches' in window) || !('serviceWorker' in navigator)) return;
    const button = container.querySelector('button');
    const status = container.querySelector('[role="status"]');
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = button.className;
    button.after(cancel);
    const toUrls = items => [...new Set(items.map(path => new URL(path,location.href).href))];
    let urls = toUrls(paths);
    const cacheName = 'hanyuwed-media:' + siteBase.pathname;
    let available = new Set();
    let download = null;
    let error = false;

    function render() {
      const t = (ru, uz) => document.documentElement.lang === 'uz' ? uz : ru;
      const count = urls.filter(url=>available.has(url)).length;
      container.hidden = !urls.length;
      button.disabled = !!download || count === urls.length || !navigator.serviceWorker.controller;
      cancel.hidden = !download;
      cancel.textContent = t('Остановить загрузку','Yuklashni to‘xtatish');
      button.textContent = count === urls.length ? t('Аудио сохранено', 'Audio saqlandi') : download ?
        t('Загрузка аудио…', 'Audio yuklanmoqda…') : t('Скачать аудио для офлайн-занятий', 'Oflayn mashqlar uchun audio yuklash');
      status.textContent = error ? t(`Сохранено ${count} из ${urls.length}. Нажми кнопку, чтобы продолжить.`,
        `${urls.length} tadan ${count} tasi saqlandi. Davom etish uchun tugmani bos.`) : `${count} / ${urls.length}`;
    }

    async function readCount(cache) {
      available = new Set((await cache.keys()).map(request => request.url));
    }

    cancel.onclick = () => download?.abort();
    button.addEventListener('click', async () => {
      if (download || !navigator.serviceWorker.controller) return;
      download = new AbortController();
      const {signal} = download;
      const requested = urls;
      error = false;
      render();
      try {
        const cache = await caches.open(cacheName);
        await readCount(cache);
        const missing = requested.filter(url => !available.has(url));
        for (let index = 0; index < missing.length; index += 5) {
          if (signal.aborted) break;
          const batch = await Promise.allSettled(missing.slice(index,index+5).map(async url => {
            const response = await fetch(url,{signal});
            if (response.status !== 200 || !response.headers.get('Content-Type')?.startsWith('audio/')) throw new Error('Audio download failed');
            if (!await cache.match(url)) await cache.put(url,response);
            available.add(url);
          }));
          render();
          if (batch.some(item => item.status === 'rejected')) throw new Error('Audio download incomplete');
        }
      } catch { error = !signal.aborted; }
      finally { download = null; render(); notifyOfflineAudio(); }
    });
    container.hidden = false;
    render();
    caches.open(cacheName).then(readCount).then(render).catch(() => { error = true; render(); });
    new MutationObserver(render).observe(document.documentElement, {attributeFilter:['lang']});
    navigator.serviceWorker.addEventListener('controllerchange', render);
    return {setPaths(items) { urls=toUrls(items); error=false; render(); }};
  }

  return Object.freeze({languageKey, labels, readLanguage, readText, readStored, writeText, writeStored,
    normalizeSearch, rankedDictionary, initOfflineAudio, initOfflineStatus, notifyOfflineAudio, keepHeaderOnEntry,
    normalizePracticeAmount, practiceCount, practiceAmountCount, practiceAmount, setPracticeAmount});
})();
