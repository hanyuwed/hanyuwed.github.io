const BASE=new URL(self.registration.scope);
const CACHE_PREFIX=`hanyuwed:${BASE.pathname}:`;
const CACHE=CACHE_PREFIX+'v73';
const MEDIA_CACHE='hanyuwed-media:'+BASE.pathname;
const assetUrl=path=>new URL(path,BASE).href;
const PAGES=new Map([
  ['./','./'],['index.html','./'],['chinese.html','chinese.html'],['legal.html','legal.html'],
  ['fr','fr/'],['fr/','fr/'],['fr/index.html','fr/'],
  ['ko','ko/'],['ko/','ko/'],['ko/index.html','ko/'],
  ['ja','ja/'],['ja/','ja/'],['ja/index.html','ja/'],
  ['ar','ar/'],['ar/','ar/'],['ar/index.html','ar/'],
  ['it','it/'],['it/','it/'],['it/index.html','it/'],
  ['es','es/'],['es/','es/'],['es/index.html','es/'],
].map(([path,canonical])=>[new URL(path,BASE).pathname,assetUrl(canonical)]));
const ASSETS=[
  'previous-tasks.js','revised.js','ja/revised.js','ko/revised.js','fr/revised.js','ar/revised.js',
  'legal.html','legal.css','legal.css?v=2','legal.js',
  './','index.html','chinese.html','courses.css','courses.js?v=5','course-common.js?v=4','ui.css?v=7','guided-learning.js?v=1',
  'style.css','style.css?v=6','dictionary.css?v=2','course-audio.css','course-audio.js?v=2','data.js?v=2','uz-words.js?v=1','app.js?v=15','audio-player.js?v=4','pinyin-practice.js?v=6',
  'manifest.webmanifest','icon.svg?v=2','icon-192.png?v=2','icon-512.png?v=2','apple-touch-icon.png?v=2',
  'grammar-practice.js','grammar-practice.css','grammar-trainer.js?v=73','grammar-trainer.css?v=73','grammar-brief.js','grammar-diff.js',
  'chinese-grammar-formats.js?v=73','chinese-grammar-topics.js','chinese-grammar-early.js','chinese-grammar-middle.js','chinese-grammar-late.js',
  'ar/grammar-formats.js?v=73','ar/grammar-mix-bank.js','ko/grammar-formats.js?v=73','ko/grammar-mix-bank.js','ja/grammar-formats.js?v=73','ja/grammar-mix-bank.js',
  'grammar-from-course.js','fr/grammar-formats.js',
  'chinese-grammar.js?v=1','chinese-grammar-bank.js?v=1','chinese-grammar.css',
  'fr/','fr/index.html','fr/styles.css?v=10','fr/course-data.js','fr/grammar.js?v=3','fr/answers.js?v=3','fr/app.js?v=22','fr/audio-index.js?v=2',
  'fr/card-usage.js',
  'fr/curriculum.js','fr/grammar-supplement.js','fr/grammar-guidance.js','fr/unit-grammar.js?v=5','fr/book-lexicon.js','fr/lesson-audio.js?v=3',
  'ko/','ko/index.html','ko/styles.css','ko/styles.css?v=4','ko/course.css','ko/data.js?v=3','ko/answers.js?v=4','ko/app.js?v=19','ko/card-examples.js?v=1','ko/card-example-note.js?v=1','ko/card-example-translations.js?v=1','ko/audio-index.js?v=2','ko/grammar.js?v=1','ko/grammar-bank.js?v=1',
  'vocabulary-course.js?v=4','chinese-grammar.css?v=2','ja/','ja/index.html','ja/app.js?v=4','ja/card-example-note.js?v=1','ja/card-example-translations.js?v=1','ja/card-example-translations-a.js?v=1','ja/card-example-translations-b.js?v=1','ja/styles.css?v=1','ja/kana.js','ja/card-examples.js?v=3','ja/data.js?v=1','ja/answers.js?v=1','ja/grammar.js?v=1','ja/grammar-bank.js?v=1','ja/grammar-exercises.js?v=1','ja/audio-index.js',
  'ar/','ar/index.html','ar/styles.css?v=7','ar/data.js?v=2','ar/answers.js?v=2','ar/app.js?v=20','ar/card-example-translations.js?v=1','ar/card-example-usage.js?v=1','ar/card-examples.js?v=2','ar/speech-data.js?v=1',
  'ar/grammar.js?v=2','ar/grammar-bank.js?v=2',
  'it/','it/index.html','it/styles.css?v=3','it/course-data.js?v=2','it/grammar-bank.js','it/dictation-data.js','it/answers.js','it/audio-index.js?v=2','it/learning.js?v=2','it/app.js?v=17',
  'es/','es/index.html','es/styles.css?v=2','es/course-data.js','es/grammar.js?v=3','es/answers.js','es/audio-index.js?v=2','es/app.js?v=14',
].map(assetUrl);
const SHELL_ASSETS=new Set(ASSETS);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const oldCaches=(await caches.keys()).filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE);
  await Promise.allSettled(oldCaches.map(async key=>{
    const previous=await caches.open(key);
    const media=await caches.open(MEDIA_CACHE);
    const files=(await previous.keys()).filter(request=>new URL(request.url).pathname.startsWith(BASE.pathname+'audio/'));
    for(const file of files){
      const response=await previous.match(file);
      if(response)await media.put(file,response);
    }
    await caches.delete(key);
  }));
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  const port=event.ports[0];
  if(event.data!=='hanyuwed-offline-status'||!port)return;
  event.waitUntil((async()=>{
    let ready=false;
    try {
      if(await caches.has(CACHE)){
        const present=new Set((await (await caches.open(CACHE)).keys()).map(request=>request.url));
        ready=ASSETS.every(url=>present.has(url));
      }
    }catch{ready=null;}
    port.postMessage({ready});
  })());
});
async function audioResponse(request,path,cacheName,cacheOnPlay){
  const range=request.headers.get('range');
  let audio;
  try {
    const cache=await caches.open(cacheName);
    audio=await cache.match(path);
    if(!audio&&cacheOnPlay){
      audio=await fetch(path);
      if(audio.status!==200)return audio;
      await cache.put(path,audio.clone()).catch(()=>{});
    }
  }catch{return fetch(request);}
  if(!audio)return fetch(request);
  if(!range)return audio;
  // Safari requests byte ranges even for short audio files. Serve them from the
  // cached complete MP3, including when there is no network connection.
  const bytes=await audio.arrayBuffer(),size=bytes.byteLength;
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!match||(!match[1]&&!match[2]))return fetch(request);
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1]?(match[2]?Math.min(Number(match[2]),size-1):size-1):size-1;
  if(start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
  return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':`bytes ${start}-${end}/${size}`,'Accept-Ranges':'bytes'}});
}
async function shellResponse(event, url, page) {
  const request=event.request;
  const cache=await caches.open(CACHE).catch(()=>null);
  let cached=await cache?.match(request) || (page && await cache?.match(page));
  if(cached && page && !url.pathname.endsWith('/') && new URL(page).pathname===url.pathname+'/'){
    // Relative scripts need the canonical trailing slash even when offline.
    cached=Response.redirect(page+url.search,302);
  }
  const controller=new AbortController();
  const timeout=cached && setTimeout(()=>controller.abort(),4000);
  try {
    const response=await fetch(request,{cache:'no-cache',signal:controller.signal});
    if(response.status===429 || response.status>=500) {
      if(cached) return cached;
      if(page) return unavailable();
    }
    if(cache && response.status===200 && response.type==='basic' && !response.redirected){
      await cache.put(request,response.clone()).catch(()=>{});
    }
    return response;
  } catch {
    if(cached) return cached;
    if(!page) return Response.error();
    return unavailable();
  } finally {
    if(timeout) clearTimeout(timeout);
  }
}
function unavailable(){
  return new Response('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>LingUWED</title><h1>Курс временно недоступен</h1><p lang="uz">Kurs vaqtincha ishlamayapti.</p><a href="">Попробовать снова · Qayta urinish</a></html>',
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
}
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
  const relativePath=url.pathname.slice(BASE.pathname.length);
  if(/^(?:audio\/\d+|(?:ar|it|fr|ko|ja)\/audio\/[\w-]+)\.mp3$/.test(relativePath)){
    event.respondWith(audioResponse(request,url.href,MEDIA_CACHE,true));return;
  }
  if(/^es\/audio\/[a-f0-9]{20}\.mp3$/.test(relativePath)){
    event.respondWith(audioResponse(request,url.href,'hanyuwed-es-audio:'+BASE.pathname));return;
  }
  const page=request.mode==='navigate'?PAGES.get(url.pathname):undefined;
  if(!page&&!SHELL_ASSETS.has(url.href))return;
  event.respondWith(shellResponse(event,url,page));
});
