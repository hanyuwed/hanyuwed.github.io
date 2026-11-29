'use strict';

const HanyuCourse = (() => {
  const languageKey = 'hanyu-language-v1';
  const labels = {
    units: ['Уроки', 'Darslar'],
    cards: ['Карточки', 'Kartochkalar'],
    practice: ['Практика', 'Mashqlar'],
    dictionary: ['Словарь', 'Lug‘at']
  };

  function readLanguage(key = languageKey) {
    try { return localStorage.getItem(key) === 'uz' ? 'uz' : 'ru'; }
    catch { return 'ru'; }
  }

  function readStored(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }

  function writeStored(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  }

  function normalizeSearch(value) {
    return String(value ?? '').normalize('NFC').toLowerCase().replaceAll('ё', 'е')
      .replace(/['’‘ʻʼ`]/gu, '').replace(/\s+/gu, ' ').trim();
  }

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
      finally { download = null; render(); }
    });
    container.hidden = false;
    render();
    caches.open(cacheName).then(readCount).then(render).catch(() => { error = true; render(); });
    new MutationObserver(render).observe(document.documentElement, {attributeFilter:['lang']});
    navigator.serviceWorker.addEventListener('controllerchange', render);
    return {setPaths(items) { urls=toUrls(items); error=false; render(); }};
  }

  return Object.freeze({languageKey, labels, readLanguage, readStored, writeStored, normalizeSearch, rankedDictionary, initOfflineAudio, keepHeaderOnEntry});
})();
