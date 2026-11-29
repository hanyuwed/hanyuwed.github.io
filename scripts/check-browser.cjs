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
  await page.goto(base+'ko/#practice');
  await page.locator('#to-translation').click();
  await page.locator('#start-practice').click();
  await page.locator('#answer').fill('мой черновик');
  await page.locator('[data-language=uz]').click();
  await page.reload();
  assert.equal(await page.locator('#answer').inputValue(),'мой черновик');
  assert.equal(await page.locator('#answer').getAttribute('lang'),'ru');
  await page.locator('#practice-mode').selectOption('dictation');
  await page.locator('#start-practice').click();
  assert.equal(await page.locator('#check').isDisabled(),true);
  await page.locator('#listen-question').click();
  await page.waitForFunction(()=>!document.getElementById('check').disabled);
  await page.locator('#skip-question').click();
  await page.locator('#next-question').click();
  assert.equal(await page.locator('#check').isDisabled(),true);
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
      ['ko/','#practice','#practice-mode'],['fr/','#practice/context','[data-setting=amount]'],
      ['it/','#practice','#mode'],['es/','#practice','#practice-group']
    ]){
      await page.goto(base+file+state);
      await page.locator(field).first().waitFor({state:'visible',timeout:7000});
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
    assert.equal(offlineRoutes.length,7);
  } finally {failedPath='';}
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

async function arabic(context,base) {
  const a=await context.newPage(),b=await context.newPage();
  await a.goto(base+'ar/#practice');
  await b.goto(base+'ar/#practice');
  await a.locator('#practice-group').selectOption('writing');
  await a.locator('[data-action=start-practice]').click();
  await a.locator('#typed-answer').fill('س');
  await b.locator('[data-action=start-practice]').click();
  await a.reload();
  await a.locator('#practice-group').selectOption('writing');
  assert.equal(await a.locator('#typed-answer').inputValue(),'س');
  await b.reload();
  await b.locator('#practice-group').selectOption('translation');
  assert.equal(await b.locator('[data-action=check]').count(),1);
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
  assert.match(await page.locator('details').first().textContent(),/до свидания/u);
}

async function spanish(context,base) {
  const page=await context.newPage();
  const missing=[];
  page.on('request',request=>{if(request.url().includes('undefined.mp3')) missing.push(request.url());});
  await page.goto(base+'es/#materials');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const select=page.locator('#materials-unit');
  for(const unit of ['0','1','8']) {
    await select.selectOption(unit);
    assert.match(await page.locator('#download-audio [role=status]').textContent(),/\d+\.\d{2} MB/u);
    await page.locator('#download-audio button').click();
    await page.getByRole('button',{name:'Аудио скачано'}).waitFor({timeout:20000});
  }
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
}

async function italianOffline(context,base) {
  const page=await context.newPage();
  await page.goto(base+'it/#practice');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const downloads=page.locator('#practice-audio');
  await downloads.getByRole('button',{name:'Скачать аудио для офлайн-занятий'}).click();
  await downloads.getByRole('button',{name:'Аудио сохранено'}).waitFor({timeout:25000});
  await context.setOffline(true);
  await page.reload();
  await page.locator('#mode').selectOption('dictation');
  await page.locator('[data-action=start]').click();
  assert.equal(await page.locator('[data-action=check]').isDisabled(),true);
  await page.locator('[data-question-audio] [data-action=audio]').click();
  await page.waitForFunction(()=>!document.querySelector('[data-action=check]').disabled);
  await context.setOffline(false);
}

async function backup(context,base) {
  const page=await context.newPage();
  await page.goto(base);
  await page.evaluate(()=>{
    localStorage.setItem('hanyu-progress-v2:1',JSON.stringify('known'));
    localStorage.setItem('hanyuwed:ko:snu1a:marks:v1:ko-snu1a-001','hard');
    localStorage.setItem('unused-site-key','separate');
  });
  await page.locator('details summary').click();
  const pending=page.waitForEvent('download');
  await page.locator('#export-progress').click();
  const file=await (await pending).path();
  const copy=fs.readFileSync(file);
  const records=JSON.parse(copy).records;
  assert.deepEqual(new Set(records.map(record=>record[0])),new Set(['hanyu-progress-v2:1','hanyuwed:ko:snu1a:marks:v1:ko-snu1a-001']));
  await page.evaluate(()=>localStorage.clear());
  await page.locator('#import-progress').setInputFiles({name:'progress.json',mimeType:'application/json',buffer:copy});
  await page.getByText('Прогресс восстановлен.',{exact:false}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('hanyu-progress-v2:1')),'"known"');
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({channel:process.env.HANYUWED_BROWSER_CHANNEL,headless:true});
  try {
    const base='http://127.0.0.1:'+server.address().port+'/';
    const run=async test=>{
      const context=await browser.newContext({viewport:{width:360,height:800}});
      try {await test(context,base); console.log(test.name+' passed');}
      catch(error) {throw new Error(test.name+': '+error.message,{cause:error});}
      finally {await context.close();}
    };
    const results=await Promise.allSettled([arabic,italian,spanish,chinese,french,korean,italianOffline,backup,keyboardAudit].map(run));
    for(const result of results) if(result.status==='rejected'){console.error(result.reason);process.exitCode=1;}
    await run(offlineAudit);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
