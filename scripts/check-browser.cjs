const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require(process.env.HANYUWED_PLAYWRIGHT || 'playwright');
const root = path.resolve(__dirname,'..');
const types = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'};
let failedPath = '';
const server = http.createServer((req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  if (pathname===failedPath) return res.writeHead(503,{'Content-Type':'text/plain','Cache-Control':'no-store'}).end('Temporary unavailable');
  const file=path.join(root,pathname+(pathname.endsWith('/')?'index.html':''));
  if (!file.startsWith(root+path.sep) || pathname.split('/').some(segment=>segment.startsWith('.'))) return res.writeHead(404).end();
  if(!fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404,{'Content-Type':'text/plain'}).end('Not found');
  const size = fs.statSync(file).size;
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Accept-Ranges','bytes');
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  if(range) {
    const start=Number(range[1]), end=range[2]?Math.min(Number(range[2]),size-1):size-1;
    if(start>end) return res.writeHead(416,{'Content-Range':`bytes */${size}`}).end();
    res.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});
    return fs.createReadStream(file,{start,end}).pipe(res);
  }
  res.setHeader('Content-Length',size);
  fs.createReadStream(file).pipe(res);
});

async function korean(context,base) {
  const page=await context.newPage();
  await page.goto(base+'ko/#cards');
  await page.locator('#flash').waitFor();
  assert.equal(await page.locator('#card-example').isVisible(),false);
  await page.locator('#flash').click();
  assert.match(await page.locator('#card-example').textContent(),/\p{Script=Hangul}/u);
  assert.equal(await page.locator('#card-example').isVisible(),true);
  assert.match(await page.locator('#card-example-note').textContent(), /\p{Script=Cyrillic}/u);
  await page.locator('[data-language=uz]').click();
  assert.match(await page.locator('#card-example-note').textContent(), /\p{Script=Latin}/u);
  await page.locator('[data-language=ru]').click();
  await page.locator('#flash').click();
  assert.equal(await page.locator('#card-example').isVisible(),false);
  await page.goto(base+'ko/#practice');
  await page.locator('#answer').fill('hangul');
  await page.locator('#check').click();
  assert.match(await page.locator('#feedback').textContent(), /раскладкой/u);
  await page.locator('#answer').fill('초안');
  await page.locator('[data-language=uz]').click();
  await page.reload();
  assert.equal(await page.locator('#answer').inputValue(),'초안');
  assert.equal(await page.locator('#answer').getAttribute('lang'),'ko');
  await page.locator('[data-practice-mode=dictation]').click();
  assert.equal(await page.locator('#check').isDisabled(),true);
  await page.locator('#listen-question').click();
  await page.waitForFunction(()=>!document.getElementById('check').disabled);
  await page.locator('[data-close-player]').click();
  await page.locator('#show').click();
  await page.locator('#solution').waitFor();
  await page.locator('#next-question').click();
  assert.equal(await page.locator('#check').isDisabled(),true);
}

async function japanese(context,base) {
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base);
  await page.locator('.course-link[href="./ja/"]').click();
  await page.locator('#unit-10').waitFor();
  assert.equal(await page.locator('#unit-grid .tile').count(),10);
  assert.equal(await page.locator('#reading-guide, #lesson-materials, #reading-practice').count(),0);
  await page.locator('#clear-units').click();
  await page.locator('#unit-6').click();
  await page.locator('[data-view=dictionary]').click();
  await page.locator('#search').fill('こうちゃ');
  assert.equal(await page.locator('#word-list .word').count(),1);
  assert.match(await page.locator('#word-list').textContent(),/紅茶.*чёрный чай/u);
  await page.locator('[data-view=units]').click();
  await page.locator('#unit-6').click();
  await page.locator('#unit-10').click();
  await page.locator('#start').click();
  assert.equal(await page.locator('#card-example').isVisible(),false);
  await page.locator('#flash').click();
  assert.equal(await page.locator('#card-word').getAttribute('lang'),'ja');
  assert.equal(await page.locator('#card-example').isVisible(),true);
  assert.match(await page.locator('#card-example-text').textContent(),/[。？」]$/u);
  assert.match(await page.locator('#card-example-note').textContent(),/\p{Script=Cyrillic}/u);
  await page.locator('[data-language=uz]').click();
  assert.match(await page.locator('#card-example-note').textContent(),/\p{Script=Latin}/u);
  await page.locator('[data-language=ru]').click();
  await page.locator('#again').click();
  await page.locator('#hard-mode').click();
  assert.equal(await page.locator('#card-position').textContent(),'1 / 1');
  await page.reload();
  assert.equal(await page.locator('#card-position').textContent(),'1 / 1');
  await page.locator('[data-view=dictionary]').click();
  await page.locator('#search').fill('ネコ');
  assert.equal(await page.locator('#word-list .word').count(),1);
  assert.match(await page.locator('#word-list').textContent(),/猫.*кошка/u);
  await page.locator('[data-language=uz]').click();
  assert.match(await page.locator('#word-list').textContent(),/mushuk/u);
  await page.locator('[data-view=practice]').click();
  await page.locator('#practice-direction').selectOption('translation');
  await page.locator('#start-practice').click();
  await page.locator('#answer').fill('qoralama');
  await page.reload();
  assert.equal(await page.locator('#answer').inputValue(),'qoralama');
  assert.equal(await page.locator('#answer').getAttribute('lang'),'uz');
  await page.locator('[data-practice-mode=dictation]').click();
  await page.locator('#start-practice').click();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const audioResponse=page.waitForResponse(response=>/\/ja\/audio\/[^/]+\.mp3$/u.test(response.url()) && response.ok());
  await page.locator('#listen-question').click();
  const audioUrl=(await audioResponse).url();
  await page.waitForFunction(()=>!document.getElementById('check').disabled);
  await page.locator('[data-language=ru]').click();
  await page.locator('[data-view=grammar]').click();
  await page.locator('#cg-search').fill('урок 10');
  assert.equal(await grammarAction(page,'topic').count(),3);
  await singleGrammar(page,'ja','existence');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await context.setOffline(true);
  await page.reload();
  await page.locator('#cg-feedback').waitFor();
  const cached=await page.evaluate(async url=>{
    const response=await fetch(url,{headers:{Range:'bytes=0-99'}});
    return [response.status,(await response.arrayBuffer()).byteLength];
  },audioUrl);
  assert.deepEqual(cached,[206,100]);
  assert.deepEqual(errors,[]);
}

const grammarAction=(page,command,value)=>page.locator('[data-cg-action="'+command+'"]'+
  (value===undefined?'':'[data-value="'+value+'"]'));

async function grammarRun(page) {
  return page.evaluate(()=>{
    const key=Object.keys(localStorage).find(name=>name.endsWith(':formats-v1'));
    return JSON.parse(localStorage.getItem(key)).run;
  });
}

async function singleGrammar(page,course,topic){
  const {bank}=await import('../'+(course==='zh'?'':course+'/')+'revised.js');
  const action=(name,value)=>grammarAction(page,name,value);
  const next=()=>action('next').click();
  const feedback=page.locator('#cg-feedback');
  await action('topic',topic).click();
  const {queue}=await grammarRun(page);
  assert.deepEqual(queue.map(q=>q.format),['pick','build','write'].flatMap(f=>Array(8).fill(f)));
  assert.ok(queue.every(q=>q.topic===topic));
  assert.equal(await page.locator('.grammar progress').getAttribute('max'),'24');
  assert.equal(await action('check').count(),0);
  const options=page.locator('.cg-option bdi');
  const order=await options.allTextContents();
  assert.equal(new Set(order).size,4);
  await action('option',1).click();
  assert.equal(await feedback.locator(':scope > strong').innerText(),'Неверно');
  assert.equal(await action('option',1).getAttribute('data-graded'),'wrong');
  assert.equal(await action('option',0).getAttribute('data-graded'),'right');
  assert.equal((await grammarRun(page)).index,0);
  await next();
  await action('prev').click();
  assert.deepEqual(await options.allTextContents(),order);
  assert.equal(await action('option',1).getAttribute('aria-pressed'),'true');
  await action('option',0).click();
  assert.equal(await feedback.locator(':scope > strong').innerText(),'Верно');
  assert.ok(await feedback.locator('.cg-explanation p').first().isVisible());
  // The target sentence and the correction are distinct for a "find the error" task.
  const find=queue.findIndex((q,i)=>i>0&&q.format==='pick'&&bank[topic].pick[q.index].find);
  assert.ok(find>0);
  for(let i=1;i<=8;i++){
    await next();
    if(i===find){
      const task=bank[topic].pick[queue[i].index];
      await action('option',2).click();
      assert.equal(await feedback.locator('.cg-line-target bdi').textContent(),task.options[0]);
      assert.equal(await feedback.locator('.cg-line-key bdi').textContent(),task.correction);
    }
  }
  const parts=bank[topic].build[queue[8].index].parts;
  await action('add',0).click();
  await next();
  await action('prev').click();
  assert.deepEqual((await grammarRun(page)).queue[8].assembled,[0]);
  for(let i=1;i<parts.length;i++) await action('add',i).click();
  await action('check').click();
  assert.equal(await feedback.locator(':scope > strong').innerText(),'Верно');
  for(let i=8;i<16;i++) await next();
  const answer=bank[topic].write[queue[16].index].answers[0];
  const input=page.locator('#cg-answer');
  if(course==='ar') assert.equal(await input.getAttribute('dir'),'rtl');
  await input.fill(answer);
  await page.reload();
  assert.equal(await input.inputValue(),answer);
  await input.press('Enter');
  assert.equal(await feedback.locator(':scope > strong').innerText(),'Верно');
  for(let i=16;i<24;i++) await next();
  assert.equal(await page.locator('.cg-review-list > li').count(),24);
  for(const [status,count] of Object.entries({fixed:1,wrong:1,first:2,skip:20})){
    assert.equal(await page.locator('[data-count="'+status+'"]').textContent(),String(count));
  }
  assert.ok(await page.locator('details[data-result=wrong]').evaluate(el=>el.open));
  assert.ok((await page.locator('details[data-result=fixed]').textContent()).includes(order[queue[0].order.indexOf(1)]));
  await page.locator('.cg-review-item').nth(16).locator(':scope > summary').click();
  await action('jump',16).click();
  assert.equal(await input.inputValue(),answer);
}

async function mixedGrammar(page,first,second,units) {
  const action=(name,value)=>grammarAction(page,name,value);
  await action('mode','mixed').click();
  assert.equal(await page.locator('#cg-unit').count(),0);
  const search=page.locator('#cg-search');
  await search.fill('юнит '+units[0]);
  assert.equal(await action('topic').count(),first.count);
  await action('topic',first.id).click();
  await search.fill(String(units[1]));
  await action('topic',second).click();
  assert.equal(await page.locator('.cg-selection p').innerText(),'Тем выбрано: 2');
  await action('setup').click();
  assert.equal(await page.locator('[data-total]').innerText(),'12');
  await page.locator('#cg-quota').fill('4');
  await action('launch').click();
  assert.equal(await page.locator('.grammar progress').getAttribute('max'),'24');
  const {queue}=await grammarRun(page);
  for(const topic of [first.id,second]){
    for(const format of ['pick','build','write']){
      assert.equal(queue.filter(q=>q.topic===topic&&q.format===format).length,4);
    }
  }
  assert.match(await page.locator('.cg-progress').textContent(),new RegExp('Юнит ('+units.join('|')+') ·'));
  await action('topics').click();
  await action('mode','single').click();
  await search.fill('1');
}

async function koreanGrammar(context,base) {
  const page=await context.newPage();
  await page.goto(base+'ko/#grammar');
  await mixedGrammar(page,{id:'past-tense',count:4},'greetings',[5,1]);
  await singleGrammar(page,'ko','greetings');
}

async function offlineAudit(context,base){
  try{
    const page=await context.newPage();
    await page.goto(base);
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    await context.setOffline(true);
    const offlineRoutes=[];
    for(const [file,state,field] of [
      ['', '', '.course-list'],['chinese.html','#pinyin','#pinyinPractice button'],['ar','#dictionary','#word-list .dictionary-item'],
      ['chinese.html','#grammar','#cg-topics .tile'],['ar/','#grammar','#cg-topics .tile'],
      ['ko/','#practice','#practice-limit-number'],['ko/','#grammar','#cg-topics .tile'],
      ['ja/','#dictionary','#word-list .word'],['ja/','#grammar','#cg-topics .tile'],
      ['fr/','#practice/context','#practice-amount-number'],['fr/','#grammar','#cg-topics .tile'],
      ['it/','#practice','.practice-setup'],['es/','#practice','.practice-setup']
    ]){
      await page.goto(base+file+state);
      await page.locator(field).first().waitFor({state:'visible',timeout:7000});
      if(file) await page.getByText('Уроки · доступны без сети',{exact:true}).waitFor();
      offlineRoutes.push(page.url().slice(base.length));
    }
    await context.setOffline(false);
    await page.goto(base+'ar/#dictionary');
    assert.equal(await page.locator('#word-list .dictionary-item').count(),298);
    failedPath='/ar/';
    const networkResponse=await page.goto(base+'ar/?test-document=1#dictionary');
    assert.equal(networkResponse.status(),200);
    assert.equal(await page.locator('#word-list .dictionary-item').count(),298);
    failedPath='/course-audio.js';
    const pageErrors=[];
    page.on('pageerror',err=>pageErrors.push(err.message));
    await page.goto(base+'ar/?test-script=1#dictionary');
    assert.equal(await page.locator('#word-list .dictionary-item').count(),298);
    assert.deepEqual(pageErrors,[]);
    failedPath='';
    const missing=await page.goto(base+'no-such-course/');
    assert.equal(missing.status(),404);
    assert.equal(offlineRoutes.length,13);
  } finally {failedPath='';}
}

async function offlineIndicators(context,base) {
  const page=await context.newPage();
  await page.goto(base+'chinese.html#dictionary');
  const audio=page.locator('[data-offline-recordings]');
  await page.getByText('Уроки · доступны без сети',{exact:true}).waitFor();
  await page.getByText('Аудиозаписи · 0 из 282 сохранено',{exact:true}).waitFor();
  await page.locator('#wordList > .word > button').first().click();
  await page.getByText('Аудиозаписи · 1 из 282 сохранено',{exact:true}).waitFor();
  await audio.click();
  const firstUnit=page.locator('.offline-availability li').first();
  assert.match(await firstUnit.textContent(),/Юнит 1.*1 \/ 23/u);
  await context.setOffline(true);
  await page.reload();
  await page.getByText('Уроки · доступны без сети',{exact:true}).waitFor();
  await page.getByText('Аудиозаписи · 1 из 282 сохранено',{exact:true}).waitFor();
  assert.equal(await page.evaluate(async()=>{
    const shellName=(await caches.keys()).find(key=>key.startsWith('hanyuwed:/:'));
    const shell=await caches.open(shellName);
    const path=new URL('./data.js',location.href).pathname;
    const data=(await shell.keys()).find(request=>new URL(request.url).pathname===path);
    if (!data) return false;
    const removed=await shell.delete(data);
    window.dispatchEvent(new Event('offline'));
    return removed;
  }),true);
  await page.getByText('Уроки · нужно открыть с интернетом',{exact:true}).waitFor();
  assert.equal(await audio.textContent(),'Аудиозаписи · 1 из 282 сохранено');
}

async function storageUnavailable(context,base) {
  await context.addInitScript(()=>{
    const setItem=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key.includes('pinyin') || key.includes('practice')) throw new DOMException('Test quota','QuotaExceededError');
      return setItem.call(this,key,value);
    };
  });
  const page=await context.newPage();
  await page.goto(base+'chinese.html#pinyin');
  await page.locator('#pinyinAnswer').fill('ni3');
  const warning=page.locator('#progress-storage-warning');
  assert.match(await warning.textContent(),/Браузер не сохраняет прогресс/u);
  await page.locator('[data-pinyin-kind=words]').click();
  await page.locator('[data-pinyin-kind=all]').click();
  assert.equal(await page.locator('#pinyinAnswer').inputValue(),'ni3');
  await page.goto(base+'ko/#practice');
  await page.locator('#answer').fill('черновик');
  assert.match(await warning.textContent(),/Браузер не сохраняет прогресс/u);
  await page.locator('[data-language=uz]').click();
  await page.getByText(/Brauzer natijalarni saqlamayapti/u).waitFor();
  assert.equal(await page.locator('#answer').inputValue(),'черновик');
}

async function pinyinKeyboard(context,base) {
  const page=await context.newPage();
  const {words}=await import('../data.js');
  const currentAnswer=async()=>{
    const id=await page.evaluate(()=>{
      const key=Object.keys(localStorage).find(key=>key.startsWith('hanyu-pinyin-session-v2:'));
      const session=JSON.parse(localStorage.getItem(key));
      return session.ids[session.index];
    });
    return words.find(word=>word.id===id).pinyin.split('/')[0].trim();
  };
  await page.goto(base+'chinese.html#pinyin');
  const input=page.locator('#pinyinAnswer');
  await input.tap();
  const answer=await currentAnswer();
  await input.fill(answer);
  await page.evaluate(()=>{
    document.body.dataset.pinyinBlurs='0';
    document.getElementById('pinyinAnswer').addEventListener('blur',()=>{
      document.body.dataset.pinyinBlurs=String(Number(document.body.dataset.pinyinBlurs)+1);
    });
  });
  await page.locator('#pinyinCheck').tap();
  assert.equal(await input.getAttribute('aria-readonly'),'true');
  assert.equal(await input.evaluate(element=>element===document.activeElement && !element.readOnly),true);
  await page.keyboard.insertText('x');
  assert.equal(await input.inputValue(),answer);
  await page.locator('#pinyinNext').tap();
  assert.equal(await input.inputValue(),'');
  assert.equal(await input.evaluate(element=>element===document.activeElement && !element.readOnly),true);
  assert.equal(await page.locator('body').getAttribute('data-pinyin-blurs'),'0');
  await input.fill(await currentAnswer());
  await input.press('Enter');
  assert.equal(await input.getAttribute('aria-readonly'),'true');
  await input.press('Enter');
  assert.equal(await input.inputValue(),'');
  await input.fill(await currentAnswer());
  await page.locator('#pinyinCheck').tap();
  await page.reload();
  await page.locator('#pinyinNext').tap();
  assert.equal(await input.evaluate(element=>element===document.activeElement && !element.readOnly),true);
  assert.equal(await input.inputValue(),'');
}

async function keyboardAudit(context,base){
  try {
    const page=await context.newPage();
    for(const [course,button] of [
      ['chinese.html','#wordList > .word > button'],['ar/','#word-list .dictionary-item > button'],
      ['fr/','#word-list button[data-action=sound]'],['ko/','#word-list .word button'],
      ['it/','#word-list button[data-action=audio]'],['es/','#word-list button[data-action=audio]']
    ]){
      await page.goto(base+course+'#dictionary');
      const opener=page.locator(button).first();
      await opener.focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('.audio-player:visible').count(),1);
      assert.equal(await page.locator('.audio-player:visible .audio-speed select:focus').count(),1);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.audio-player:visible').count(),0);
      assert.equal(await opener.evaluate(node=>document.activeElement===node),true);
    }
  } finally {await context.close();}
}

async function chineseBasics(context,base) {
  const page=await context.newPage();
  await page.goto(base+'chinese.html#units');
  await page.getByRole('button',{name:'Начать с иероглифов и тонов'}).click();
  assert.match(page.url(),/#basics$/u);
  assert.equal(await page.locator('#toneExamples li').count(),5);
  const third=page.getByRole('button',{name:'Тон 3',exact:true});
  assert.equal(await third.isDisabled(),true);
  await page.locator('#toneListen').click();
  await page.waitForFunction(()=>!document.querySelector('#toneChoices button').disabled);
  assert.doesNotMatch(await page.locator('#audioWord').textContent(),/好|hǎo/u);
  await third.click();
  assert.match(await page.locator('#toneResult').textContent(),/третий тон/u);
  await page.locator('#goToPinyin').click();
  assert.match(page.url(),/#pinyin$/u);
}

async function guidedGrammar(context,base) {
  const page=await context.newPage();
  for(const [course,word,topic,answer] of [['it','zaino','articles','lo'],['es','el libro','hay-and-estar','hay']]){
    const prefix=base+course+'/';
    await page.goto(prefix+'#practice');
    await page.locator('[data-action=start]').click();
    await page.locator('#answer').fill('черновик основного теста');
    await page.goto(prefix+'#dictionary');
    await page.locator('#word-search').fill(word);
    const entry=page.locator('#word-list .word').filter({has:page.locator('strong',{hasText:word})}).first();
    await entry.waitFor();
    assert.equal(await entry.locator('a, details').count(),0);
    assert.equal(await entry.locator('.dictionary-actions [data-action=audio]').count(),1);
    if(course==='es'){
      assert.match(await entry.locator('.word-example').innerText(),/Abre el libro\./u);
      const exampleAudio=entry.locator('.word-example [data-action=audio]');
      await exampleAudio.click();
      await page.waitForFunction(()=>{
        const audio=document.querySelector('.audio-player:not([hidden]) audio');
        return audio?.currentSrc.includes('.mp3') && audio.currentTime>0;
      });
    }
    await page.goto(prefix+'#grammar/'+topic);
    const first=page.locator('[data-grammar]').first();
    await first.locator('input').fill('wrong');
    await first.locator('button[type=submit]').click();
    assert.match(await first.locator('[data-grammar-feedback]').textContent(),/Пока неверно/u);
    await first.locator('input').fill(answer);
    await first.locator('button[type=submit]').click();
    assert.match(await first.locator('[data-grammar-feedback]').textContent(),/После исправления/u);
    await page.reload();
    assert.equal(await first.locator('input').inputValue(),answer);
    await page.goto(prefix+'#practice');
    assert.equal(await page.locator('#answer').inputValue(),'черновик основного теста');
  }
}

async function practiceCleanup(context,base) {
  const page=await context.newPage();
  await page.addInitScript(()=>{
    const ko='hanyuwed:ko:snu1a:';
    localStorage.setItem(ko+'guided-scene:v1','weather');
    localStorage.setItem(ko+'settings:v1','[11]');
    localStorage.setItem(ko+'practice:v1',JSON.stringify({
      selection:'11',controls:['context','10','all'],queue:['ko-context-41'],
      index:0,outcomes:[],draft:''
    }));
    localStorage.setItem('hanyuwed:it:practice-mode:v1','dialogue');
    localStorage.setItem('hanyuwed:es:practice-mode:v1','dialogue');
  });
  for(const course of ['ko','it','es']){
    await page.goto(base+course+'/#practice');
    const modes=page.locator('.practice-modes');
    assert.ok(await modes.getByRole('button').count()>0,course);
    assert.equal(await modes.locator('[data-practice-mode=scenes], [data-value=scenes], [data-value=dialogue]').count(),0,course);
    if (course==='ko') {
      assert.deepEqual(await modes.locator('[data-practice-mode]').evaluateAll(buttons=>buttons.map(button=>button.dataset.practiceMode)),['meaning','dictation']);
      assert.equal(await page.locator('[data-practice-mode=meaning]').getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('#reading-guide').count(),0);
      await page.locator('#answer').waitFor();
    } else {
      await modes.locator('[data-value=grammar]').click();
      await page.locator('[data-action=start]').click();
      await page.locator('#answer:not([type=hidden]), [data-action=choose]').first().waitFor();
      assert.equal(await page.locator('[data-action=insert]').count(),0,course);
    }
  }
}

async function frenchErrorLocation(context,base) {
  const page=await context.newPage();
  await page.goto(base+'fr/#practice/present/%C3%A9couter');
  await page.locator('[data-setting=form]').selectOption('affirmative');
  await page.locator('[data-setting=person]').selectOption('je');
  await page.locator('[data-action=start-practice]').click();
  assert.equal(await page.locator('[data-action=accent]').count(),0);
  const answer=page.locator('#answer');
  const feedback=page.locator('#feedback');
  await answer.fill('J’ecoute la radio');
  await page.locator('#check').click();
  assert.equal(await feedback.locator('mark[data-error=text]').textContent(),'e');
  await answer.fill('J’écout la radio');
  assert.equal(await feedback.locator('mark').count(),0);
  await page.locator('#check').click();
  const missing=feedback.locator('mark[data-error=missing]');
  assert.equal(await missing.evaluate(node=>node.previousSibling.previousSibling.textContent),'J’écout');
  assert.equal(await missing.evaluate(node=>node.nextSibling.textContent),' la radio');
  await answer.fill("J'écoute la radio.");
  await page.locator('#check').click();
  assert.equal(await feedback.locator('mark').count(),0);
  assert.match(await feedback.textContent(),/Верно/u);
}

async function guidedLayout(context,base) {
  const page=await context.newPage();
  await page.goto(base);
  await page.locator('[data-language=uz]').click();
  const routes=[
    ['chinese.html#basics','Iyerogliflar va ohanglar'],
    ['it/#grammar/articles','Grammatika'],
    ['es/#grammar/hay-and-estar','Grammatika'],
    ['chinese.html#pinyin','Pinyin'],
    ['fr/#practice','Mashqlar'],
    ['fr/#practice/present','Mashqlar'],
    ['fr/#practice/past','Mashqlar'],
    ['it/#topics','Darslar'],
    ['it/#practice','Mashqlar'],
    ['es/#topics','Darslar'],
    ['es/#practice','Mashqlar'],
    ['ar/#grammar','Grammatika'],
    ['ko/#practice','Hangul']
  ];
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:800});
    for(const [route,heading] of routes){
      await page.goto(base+route);
      await page.getByRole('heading',{name:heading,exact:true,level:1}).waitFor();
      if (['it/#topics','es/#topics'].includes(route)) {
        const tools=page.locator('.selection-tools');
        await tools.getByRole('button',{name:'Barchasini tanlash',exact:true}).waitFor();
        await tools.getByRole('button',{name:'Tanlovni bekor qilish',exact:true}).waitFor();
      }
      if (route==='fr/#practice') {
        // The direct writing exercise has an amount selector instead of mode tabs.
        await page.locator('#practice-amount-number').waitFor();
        await page.locator('[data-action=start-practice]').waitFor();
      } else if (/#[^/]*(?:practice|pinyin)/u.test(route)) {
        const modes=page.locator('.practice-modes:visible').first();
        await modes.waitFor();
        assert.equal(await modes.locator('[aria-pressed=true], [aria-current=page]').count(),1,route);
        assert.equal(await page.locator('.practice-setup:visible details').count(),0,route);
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,route);
    }
  }
}

async function practiceModeDrafts(context,base) {
  const page=await context.newPage();
  for(const [course,start,normal,other] of [
    ['it','[data-action=start]','[data-action=practice-mode][data-value=translation]','[data-action=practice-mode][data-value=dictation]'],
    ['es','[data-action=start]','[data-action=practice-mode][data-value=translation]','[data-action=practice-mode][data-value=dictation]'],
    ['ko',null,'[data-practice-mode=meaning]','[data-practice-mode=dictation]']
  ]){
    await page.goto(base+course+'/#practice');
    if (start) await page.locator(start).click();
    await page.locator('#answer').fill('draft-'+course);
    await page.locator(other).click();
    await page.reload();
    await page.locator(normal).click();
    assert.equal(await page.locator('#answer').inputValue(),'draft-'+course,course);
  }
}

async function arabic(context,base) {
  const page=await context.newPage();
  await page.goto(base+'ar/#cards');
  const flash=page.locator('[data-action=flip]');
  await flash.waitFor();
  assert.equal(await page.locator('#card-example').count(),0);
  await flash.click();
  assert.equal(await page.locator('#card-example').isVisible(),true);
  assert.equal(await page.locator('#card-example bdi').getAttribute('dir'),'rtl');
  assert.match(await page.locator('#card-example-note').textContent(),/\p{Script=Cyrillic}/u);
  await page.locator('[data-language=uz]').click();
  assert.match(await page.locator('#card-example-note').textContent(),/\p{Script=Latin}/u);
  await page.locator('[data-language=ru]').click();
  const vocalized = await page.locator('#card-example').textContent();
  await page.locator('[data-action=toggle-marks]').click();
  const plain = await page.locator('#card-example').textContent();
  assert.notEqual(plain,vocalized);
  await page.locator('[data-action=card-to-arabic]').click();
  assert.equal(await page.locator('#card-example').count(),0);
  await flash.click();
  assert.match(await page.locator('#card-example').textContent(),/\p{Script=Arabic}/u);
  await page.goto(base+'ar/#practice');
  await page.getByRole('heading',{name:'Грамматика',level:1}).waitFor();
  assert.equal(new URL(page.url()).hash,'#grammar');
  assert.equal(await grammarAction(page,'topic').count(),37);
  await mixedGrammar(page,{id:'housing-location',count:2},'want',[6,9]);
  await singleGrammar(page,'ar','pronouns');
  await page.goto(base+'ar/#dictionary');
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  for (const [id, label] of [
    ['u07-p10-e01','пусть Аллах примет вашу умру'],
    ['u08-p11-w11','я готовлю'],
    ['u08-p11-w26','вегетарианский']
  ]) {
    const item=page.locator('#word-list .dictionary-item').filter({has:page.locator('[data-id="'+id+'"]')});
    assert.ok((await item.locator('summary').textContent()).includes(label),id);
    const path='/ar/audio/'+id+'.mp3?v=2';
    const response=page.waitForResponse(r=>r.url().endsWith(path) && r.ok());
    await item.locator('[data-action=play]').click();
    await response;
    await page.waitForFunction(path=>{
      const audio=document.querySelector('.audio-player:not([hidden]) audio');
      return audio?.currentSrc.endsWith(path) && audio.currentTime>0;
    },path);
    await page.locator('.audio-player [data-close-player]').click();
  }
}

async function italian(context,base) {
  const page=await context.newPage();
  const store='hanyuwed:it:session:v1';
  const wordId='it-d2b341ee51fc';
  await page.addInitScript(({store,wordId})=>{
    if(localStorage.getItem(store)) return;
    localStorage.setItem(store,JSON.stringify({index:0,done:false,unit:1,mode:'translation',
      questions:[{prompt:'from-it',wordId,language:'ru',accepted:['arrivederLa']}],replies:[]}));
  },{store,wordId});
  await page.goto(base+'it/#practice');
  await page.locator('#answer').fill('до свидания');
  await page.locator('[data-action=check]').click();
  assert.equal(await page.locator('#answer').getAttribute('readonly'),'');
  await page.locator('[data-action=question-move][data-value="1"]').click();
  assert.equal(await page.locator('.summary dd').first().textContent(),'1');
  await page.locator('[data-language=uz]').click();
  await page.reload();
  assert.equal(await page.locator('.summary dd').first().textContent(),'1');
  assert.match(await page.locator('#content .practice > details').textContent(),/до свидания/u);
}

async function spanish(context,base) {
  const page=await context.newPage();
  const missing=[];
  page.on('request',request=>{if(request.url().includes('undefined.mp3')) missing.push(request.url());});
  await page.goto(base+'es/#practice');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.locator('[data-action=practice-mode][data-value=dictation]').click();
  await page.goto(base+'es/#materials');
  const select=page.locator('#materials-unit');
  for(const unit of ['0','1','8']) {
    await select.selectOption(unit);
    assert.match(await page.locator('#download-audio [role=status]').textContent(),/\d+\.\d{2} MB/u);
    await page.locator('#download-audio button').click();
    await page.getByRole('button',{name:'Аудио скачано'}).waitFor({timeout:20000});
  }
  await page.getByText(/^Аудиозаписи · [1-9]\d* из \d+ сохранено$/u).waitFor();
  assert.deepEqual(missing,[]);
  await context.setOffline(true);
  await page.reload();
  for(const {id} of [{"id":"b8f948b8c96a12ccac66"},{"id":"e51e55e90fd6aed35a64"},{"id":"74127744a97a9e3c5fa8"},{"id":"e30ab2477206e560585b"},{"id":"c919dfdf05637b9c8ad9"},{"id":"7d3b47011d8da4324e4f"}]) {
    const response=await page.evaluate(async id=>{
      const answer=await fetch('audio/'+id+'.mp3',{headers:{Range:'bytes=0-99'}});
      return {status:answer.status,type:answer.headers.get('content-type'),length:(await answer.arrayBuffer()).byteLength};
    },id);
    assert.deepEqual(response,{status:206,type:'audio/mpeg',length:100});
  }
  await context.setOffline(false);
}

async function chinese(context,base) {
  const page=await context.newPage();
  await page.goto(base+'chinese.html#dictionary');
  for(const value of ['nǚ','nv3','nu:3']) {
    await page.locator('#search').fill(value);
    assert.match(await page.locator('#wordList').textContent(),/女生/u);
  }
  await page.locator('#dictionaryUnit').click();
  await page.locator('#startSelected').click();
  assert.match(page.url(),/#dictionary$/u);
  assert.equal(await page.locator('#search').inputValue(),'nu:3');
  await page.locator('#pinyinTab').click();
  await page.locator('#pinyinAnswer').fill('ni3');
  await page.locator('[data-pinyin-kind=words]').click();
  await page.locator('[data-pinyin-kind=all]').click();
  assert.equal(await page.locator('#pinyinAnswer').inputValue(),'ni3');
  assert.match(await page.locator('#pinyinPosition').textContent(),/\/ 10/u);
}

async function chineseGrammar(context,base) {
  const page=await context.newPage();
  const action=(name,value)=>grammarAction(page,name,value);
  await page.goto(base+'chinese.html#grammar');
  assert.equal(await action('toggle-all-topics').count(),0);
  const topicCount=await action('topic').count();
  await action('mode','mixed').click();
  const bulkSelect=action('toggle-all-topics');
  await page.locator('#cg-search').fill('5');
  await bulkSelect.click();
  assert.equal(await bulkSelect.innerText(),'Снять выбор');
  assert.equal(await page.locator('.cg-selection p').innerText(),'Тем выбрано: '+topicCount);
  await page.reload();
  assert.equal(await page.locator('[data-cg-action=topic][aria-pressed=true]').count(),topicCount);
  await bulkSelect.click();
  assert.equal(await bulkSelect.innerText(),'Выбрать все');
  assert.ok(await action('setup').isDisabled());
  for(const id of ['shi','ma','ye']) await action('topic',id).click();
  await page.locator('#cg-search').fill('5');
  await action('topic','dates').click();
  await action('setup').click();
  const limit=page.locator('#cg-quota');
  const total=page.locator('[data-total]');
  assert.equal(await total.innerText(),'24');
  await action('format','write').click();
  assert.equal(await total.innerText(),'16');
  const formatStyle=value=>action('format',value).evaluate(el=>({
    pressed:el.getAttribute('aria-pressed'),
    background:getComputedStyle(el).backgroundColor,
    color:getComputedStyle(el).color,
  }));
  const active=await formatStyle('pick');
  const inactive=await formatStyle('write');
  assert.equal(active.pressed,'true');
  assert.equal(inactive.pressed,'false');
  assert.notEqual(active.background,inactive.background);
  assert.notEqual(active.color,inactive.color);
  assert.deepEqual(active,await formatStyle('build'));
  await action('format','pick').click();
  assert.equal(await total.innerText(),'8');
  await action('format','build').click();
  assert.ok(await action('launch').isDisabled());
  for(const format of ['pick','build','write']) await action('format',format).click();
  await limit.fill('0');
  assert.ok(await action('launch').isDisabled());
  await limit.fill('9');
  assert.ok(await action('launch').isDisabled());
  assert.equal(await page.locator('.grammar-error li').count(),12);
  await action('use-limit',8).click();
  assert.equal(await total.innerText(),'96');
  await limit.fill('2');
  await action('launch').click();
  const run=await grammarRun(page);
  assert.equal(run.queue.length,24);
  assert.equal(new Set(run.queue.map(q=>[q.topic,q.format,q.index].join(':'))).size,24);
  await page.reload();
  assert.equal(await page.locator('.grammar progress').getAttribute('max'),'24');
  assert.deepEqual(await grammarRun(page),run);
  await action('topics').click();
  await action('mode','single').click();
  await page.locator('#cg-search').fill('4');
  await singleGrammar(page,'zh','numbers-small');
}

async function french(context,base) {
  const page=await context.newPage();
  await page.goto(base+'fr/#practice/present/manger');
  await page.locator('[data-action=start-practice]').click();
  await page.locator('#answer').fill('essai');
  await page.goto(base+'fr/#practice/present/%C3%A9couter');
  assert.equal(await page.locator('[data-setting=verb]').inputValue(),'écouter');
  await page.locator('[data-action=start-practice]').click();
  await page.locator('#answer').fill('autre');
  await page.goto(base+'fr/#practice/present/manger');
  assert.equal(await page.locator('#answer').inputValue(),'essai');
  await page.goto(base+'fr/#practice/dictation');
  await page.locator('[data-action=start-practice]').click();
  assert.equal(await page.locator('#check').isDisabled(),true);
  await page.locator('[data-action=dictation-audio]').click();
  await page.waitForFunction(()=>!document.querySelector('#check').disabled);
  await page.goto(base+'fr/#grammar');
  await singleGrammar(page,'fr','Se présenter');
}

async function italianOffline(context,base) {
  const page=await context.newPage();
  await page.goto(base+'it/#practice');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const dictation=page.locator('[data-action=practice-mode][data-value=dictation]');
  await dictation.click();
  const downloads=page.locator('#practice-audio');
  await downloads.getByRole('button',{name:'Скачать аудио для офлайн-занятий'}).click();
  await downloads.getByRole('button',{name:'Аудио сохранено'}).waitFor({timeout:25000});
  await context.setOffline(true);
  await page.reload();
  if (await dictation.getAttribute('aria-pressed')!=='true') await dictation.click();
  await page.locator('[data-action=start]').click();
  assert.equal(await page.locator('[data-action=check]').isDisabled(),true);
  await page.locator('[data-question-audio] [data-action=audio]').click();
  await page.waitForFunction(()=>!document.querySelector('[data-action=check]').disabled);
  await context.setOffline(false);
}

async function backup(context,base) {
  const page=await context.newPage();
  await page.goto(base);
  const backupPanel=page.locator('details.course-feedback');
  assert.equal(await backupPanel.isVisible(),false);
  await page.evaluate(()=>{
    localStorage.setItem('hanyu-progress-v2:1',JSON.stringify('known'));
    localStorage.setItem('hanyuwed:ko:snu1a:marks:v1:ko-snu1a-001','hard');
    localStorage.setItem('hanyuwed:ja:minna1:marks:v1:ja-10-1','known');
    localStorage.setItem('unused-site-key','separate');
  });
  // Exercise the retained backup workflow with the temporary visibility change lifted.
  await backupPanel.evaluate(panel=>{panel.hidden=false;});
  await backupPanel.locator('summary').click();
  const pending=page.waitForEvent('download');
  await page.locator('#export-progress').click();
  const file=await (await pending).path();
  const copy=fs.readFileSync(file);
  const records=JSON.parse(copy).records;
  assert.deepEqual(new Set(records.map(record=>record[0])),new Set(['hanyu-progress-v2:1','hanyuwed:ko:snu1a:marks:v1:ko-snu1a-001','hanyuwed:ja:minna1:marks:v1:ja-10-1']));
  await page.evaluate(()=>localStorage.clear());
  await page.locator('#import-progress').setInputFiles({name:'progress.json',mimeType:'application/json',buffer:copy});
  await page.getByText('Прогресс восстановлен.',{exact:false}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('hanyu-progress-v2:1')),'"known"');
  assert.equal(await page.evaluate(()=>localStorage.getItem('hanyuwed:ja:minna1:marks:v1:ja-10-1')),'known');
}

async function presentationNavigation(context,base) {
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  for (const locale of ['ru','uz']) {
    await page.goto(base);
    await page.locator(`[data-language=${locale}]`).click();
    assert.equal(await page.locator('details.course-feedback').isVisible(),false);
    assert.equal(await page.locator('.course-link').count(),7);
    for (const course of ['chinese.html','fr/']) {
      await page.goto(base+course);
      assert.equal(await page.locator('#help').isVisible(),false);
      assert.equal(await page.locator('html').getAttribute('lang'),locale);
    }
    await page.goto(base+'ar/#alphabet');
    assert.equal(new URL(page.url()).hash,'#units');
    assert.equal(await page.locator('#navigation button').count(),4);
    assert.equal(await page.locator('[data-action=open-alphabet]').count(),0);
    assert.equal(await page.locator('#study-alphabet').count(),0);
    await page.locator('#navigation [data-value=grammar]').click();
    assert.equal(await page.locator('h1').innerText(),locale === 'ru' ? 'Грамматика' : 'Grammatika');
    await page.goto(base+'es/#practice');
    assert.equal(await page.locator('#navigation button').count(),4);
    assert.equal(await page.locator('#navigation [data-value=materials]').count(),0);
    await page.locator('[data-action=practice-mode][data-value=dictation]').click();
    assert.equal(await page.locator('#download-audio button').isVisible(),true);
  }
  assert.deepEqual(errors,[]);
}

async function practiceAmounts(context,base) {
  const page=await context.newPage();
  for (const [route,id,start,position] of [
    ['chinese.html#pinyin','pinyinAmount',null,'#pinyinPosition'],
    ['ko/#practice','practice-limit',null,'#question-count'],
    ['fr/#practice','practice-amount','[data-action=start-practice]','progress'],
    ['it/#practice','amount','[data-action=start]','progress'],
    ['es/#practice','practice-limit','[data-action=start]','progress']
  ]) {
    await page.goto(base+route);
    const number=page.locator('#'+id+'-number');
    const all=page.locator('.practice-amount [data-practice-amount-all]');
    const count=page.locator(route.startsWith('ko')?'#practice-count':'#'+id+'-count');
    await number.fill('999999');
    await number.press('Enter');
    assert.equal(await number.getAttribute('inputmode'),'numeric',route);
    assert.ok(await all.evaluate(button=>button.getBoundingClientRect().right<=innerWidth+1),route);
    const [effective,available]=route.startsWith('chinese') ?
      [Number((await page.locator(position).textContent()).match(/\d+$/u)[0]),
        await page.evaluate(async()=>{
          const {words}=await import('./data.js');
          return new Set(words.filter(word=>word.pinyin.trim()).map(word=>JSON.stringify([word.hanzi,word.pinyin]))).size;
        })] :
      route.startsWith('ko') ?
        (await count.textContent()).match(/\d+/gu).map(Number) :
        [Number(await count.textContent()),Number(await count.getAttribute('data-available'))];
    assert.ok(available>2,route);
    assert.equal(effective,available,route);
    await all.click();
    assert.equal(await all.getAttribute('aria-pressed'),'true',route);
    assert.equal(await number.inputValue(),'',route);
    if (route.startsWith('chinese')) assert.match(await page.locator(position).textContent(),new RegExp('/ '+available+'$'));
    else if (route.startsWith('ko')) assert.match(await count.textContent(),new RegExp(available+' из '+available+'$'));
    else assert.equal(Number(await count.textContent()),available,route);
    await number.fill('0');
    await number.press('Enter');
    assert.equal(await all.getAttribute('aria-pressed'),'true',route);
    assert.equal(await number.inputValue(),'',route);
    await number.fill('2');
    if (start) await page.locator(start).click();
    else await number.press('Enter');
    const progress=page.locator(position);
    if (position.endsWith('progress')) assert.equal(await progress.getAttribute('max'),'2',route);
    else assert.match(await progress.textContent(),/\/ 2$/u);
    await page.reload();
    if (position.endsWith('progress')) assert.equal(await progress.getAttribute('max'),'2',route);
    else assert.match(await progress.textContent(),/\/ 2$/u);
  }
  await page.evaluate(()=>localStorage.clear());
  await page.goto(base+'it/#practice');
  await page.locator('[data-action=practice-mode][data-value=dictation]').click();
  await page.locator('.practice-amount [data-practice-amount-all]').click();
  const recordings=await page.locator('#amount-count').getAttribute('data-available');
  await page.locator('[data-action=start]').click();
  assert.equal(await page.locator('progress').getAttribute('max'),recordings);
}

async function mixedUnits(context,base) {
  const page=await context.newPage();
  for (const [course,amountId,modes] of [
    ['es','practice-limit',['translation','grammar','listen','dictation']],
    ['it','amount',['translation','grammar','dictation']]
  ]) {
    await page.goto(base+course+'/#practice');
    const unitsKey='hanyuwed:'+course+':units:v1';
    assert.equal(await page.locator('#practice-unit').count(),0,course);
    const selectAll=page.locator('[data-action=select-all-units]');
    await selectAll.click();
    const all=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),unitsKey);
    assert.ok(all.length>2,course);
    await page.locator('.practice-scope a[href="#topics"]').click();
    const lessons=page.locator('[data-action=unit]');
    await lessons.first().waitFor();
    assert.equal(await lessons.count(),all.length,course);
    assert.equal(await page.locator('[data-action=unit][aria-pressed=true]').count(),all.length,course);
    const toolbar=page.locator('.selection-tools');
    const select=toolbar.getByRole('button',{name:'Выбрать все',exact:true});
    const clear=toolbar.getByRole('button',{name:'Снять выбор',exact:true});
    const [selectBox,clearBox,firstLesson]=await Promise.all([select.boundingBox(),clear.boundingBox(),lessons.first().boundingBox()]);
    assert.ok(selectBox.x<clearBox.x && selectBox.y+selectBox.height<firstLesson.y,course);
    await clear.click();
    assert.equal(await page.locator('[data-action=unit][aria-pressed=true]').count(),0,course);
    assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),unitsKey),[],course);
    assert.equal(await page.locator('.selection .primary').isDisabled(),true,course);
    await page.reload();
    assert.equal(await page.locator('[data-action=unit][aria-pressed=true]').count(),0,course);
    await select.click();
    assert.equal(await page.locator('[data-action=unit][aria-pressed=true]').count(),all.length,course);
    await clear.click();
    await page.locator('[data-action=unit][data-value="0"]').click();
    await page.locator('[data-action=unit][data-value="1"]').click();
    assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),unitsKey),[0,1],course);
    await page.goto(base+course+'/#practice');
    await page.reload();
    for (const mode of modes) {
      await page.locator(`[data-action=practice-mode][data-value=${mode}]`).click();
      const number=page.locator('#'+amountId+'-number');
      await number.fill('2');
      await page.locator('[data-action=start]').click();
      assert.equal(await page.locator('progress').getAttribute('max'),'2',course+'/'+mode);
      const key='hanyuwed:'+course+':session:v3:'+mode+':0,1';
      const session=await page.evaluate(storageKey=>JSON.parse(localStorage.getItem(storageKey))?.session,key);
      assert.deepEqual(session?.units,[0,1],course+'/'+mode);
      assert.deepEqual(new Set(session.questions.map(question=>question.unit)),new Set([0,1]),course+'/'+mode);
      await page.reload();
      assert.equal(await page.locator('progress').getAttribute('max'),'2',course+'/'+mode);
    }
  }
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({channel:process.env.HANYUWED_BROWSER_CHANNEL,headless:true});
  try {
    const base='http://127.0.0.1:'+server.address().port+'/';
    const run=async test=>{
      const context=await browser.newContext({viewport:{width:360,height:800},hasTouch:test===pinyinKeyboard});
      try {await test(context,base); console.log(test.name+' passed');}
      catch(error) {throw new Error(test.name+': '+error.message,{cause:error});}
      finally {await context.close();}
    };
    const results=await Promise.allSettled([arabic,italian,spanish,chinese,chineseGrammar,french,korean,japanese,koreanGrammar,italianOffline,backup,presentationNavigation,keyboardAudit,
      chineseBasics,guidedGrammar,practiceCleanup,guidedLayout,practiceModeDrafts,offlineIndicators,
      storageUnavailable,pinyinKeyboard,practiceAmounts,mixedUnits,frenchErrorLocation].map(run));
    for(const result of results) if(result.status==='rejected'){console.error(result.reason);process.exitCode=1;}
    await run(offlineAudit);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
