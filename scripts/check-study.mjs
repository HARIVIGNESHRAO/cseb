import fs from 'node:fs'
const { chromium, firefox, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
assert.match(fs.readFileSync('public/study/runtime/transformers.min.js','utf8'),/^await new Promise.*test failure/)
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const origin='http://127.0.0.1:3908'
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3908'],{env:{PATH:process.env.PATH,NEXT_TELEMETRY_DISABLED:'1'},stdio:'ignore'})
let browser
try{
await new Promise(r=>setTimeout(r,1700))
const engine=process.argv[2] || 'chrome'
browser=engine==='firefox'?await firefox.launch():engine==='webkit'?await webkit.launch():await chromium.launch({channel:'chrome',args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
const context=await browser.newContext({viewport:{width:360,height:760}})
const page=await context.newPage()
if(engine==='chrome'){
const client=await context.newCDPSession(page)
await client.send('Emulation.setCPUThrottlingRate',{rate:4})
await client.send('Network.enable')
await client.send('Network.emulateNetworkConditions',{offline:false,latency:75,downloadThroughput:200000,uploadThroughput:100000})
}
page.on('pageerror',e=>console.log('error',e.message.slice(0,100)))
page.on('console',e=>{if(e.type()==='error') console.log('console',e.text().slice(0,130))})
let track=false
context.on('requestfinished',async r=>{
 if(!track)return
 const bytes=await r.sizes().catch(()=>null)
 if(bytes?.responseBodySize>0)console.log('body',new URL(r.url()).pathname,bytes.responseBodySize)
})
context.on('request',r=>{if(track)console.log(r.url().replace(origin,'').split('?')[0].slice(0,86))})
await context.route('**/*',route=>{
 const u=new URL(route.request().url())
 if(u.origin!==origin||u.pathname.startsWith('/api/')&&u.pathname!=='/api/pdf-catalog'||u.pathname.startsWith('/_vercel/'))return route.abort()
 return route.continue()
})
page.setDefaultTimeout(16000)
const btn=name=>page.getByRole('button',{name,exact:true})
const log=page.getByRole('log',{name:'Conversation'})
async function ask(q,expected){
 await page.getByLabel('Study question').fill(q)
 const start=Date.now()
 await page.waitForFunction(()=>!document.querySelector('[aria-label="Study question"]')?.disabled)
 const before=await log.locator('article').count()
 await btn('Ask').click()
 await log.locator('article').nth(before).getByText(expected).first().waitFor()
 console.log(q,Date.now()-start)
}
if(engine==='inventory'){
 let checked=0
 const dir='public/study/v2/'
 for(const name of fs.readdirSync(dir)){
  const m=JSON.parse(fs.readFileSync(dir+name))
  if(!m.subject||!m.files.length)continue
  await page.goto(origin+'/subject/'+m.subject)
  await btn('Dhura AI BETA').click()
  await page.getByLabel('Study material').waitFor()
  const options=await page.getByLabel('Study material').locator('option').count()
  assert.equal(options,new Set(m.files.map(f=>f.rev)).size+1)
  checked++
 }
 console.log('subject selectors',checked)
}else{
await page.goto(origin+'/subject/sppm/unit1')
await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
await btn('Save for offline').click()
await page.getByRole('link',{name:/Open saved PDF/}).waitFor()
track=engine==='chrome'
await btn('Dhura AI BETA').click()
await ask('what are the CMM levels?',/Reviewed summary/)

assert.match(await log.locator('a').first().getAttribute('href'),/#page=13$/)
await ask('Tell me more about it',/Following up/)
await ask('capital of Japan',/No reliable/)
await page.getByLabel('Search sources').selectOption('both')
await ask('software maturity framework',/Exam passage/)
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
console.log('width OK')
track=false
await ask('what are the CMM levels?',/Reviewed summary/)
if(engine==='chrome'){
await page.getByText('Optional on-device answer').click()
await btn('Download and run on device').click()
await btn('Cancel').click()
await page.getByText('Cancelled.').waitFor()
assert(await page.getByRole('link',{name:/Unit 1 · PDF page/}).first().isVisible())
await btn('Download and run on device').click()
await page.getByText(/No reliable model/).waitFor()
console.log('cancel + blocked runtime passed')
await page.evaluate(()=>{
  const orig=window.setTimeout
  window.setTimeout=(fn,ms,...rest)=>orig(fn,ms===90000?100:ms,...rest)
})
await btn('Download and run on device').click()
await page.getByText(/No reliable model/).waitFor()
console.log('accelerated timeout passed')
}
for(const [unit,q,ref] of [[2,'What is the inception phase?',18],[3,'What is WBS?',10]]){
 await page.goto(origin+'/subject/sppm/unit'+unit)
 await btn('Dhura AI BETA').click()
 await page.getByLabel('Search sources').selectOption('notes')
 track=engine==='chrome'
 await ask(q,/Reviewed summary/)
 assert((await log.locator('a').first().getAttribute('href')).endsWith('#page='+ref))
 track=false
}
for(const [path,q] of [['dbms/unit1','What is a database?'],['cc/unit1','scalability'],['ai/unit1','Deep learning'],['de/unit1','Radix'],['daa/unit1','algorithm'],['sdc1','useState']]){
 await page.goto(origin+'/subject/'+path)
 await btn('Dhura AI BETA').first().click()
 await ask(q,/Reviewed summary/)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
for (const [path,q,kind] of [['mid-question-paper/mid-1','window technique',/Exam passage/],
 ['sem-question-paper1/befa-question-paper','skimming pricing',/Exam passage/],
 ['cyber-security-syllabus/syllabus','CIA triad',/Reviewed summary/]]) {
 await page.goto(origin+'/subject/'+path)
 await btn('Dhura AI BETA').first().click()
 await ask(q,kind)
}
await page.goto(origin+'/subject/cp')
await btn('Dhura AI BETA').click()
await page.getByText('Recurring exam phrases').click()
await page.getByText(/disjoint set ·/).first().waitFor()
await page.goto(origin+'/subject/dbms')
await btn('Dhura AI BETA').click()
await page.getByText('Subject overview',{exact:true}).click()
await page.getByText('Practice · MCQs & flashcards',{exact:true}).click()
await btn('Database').click()
await page.getByText('Correct',{exact:true}).waitFor()
await page.getByText('Reveal flashcard').first().click()
await page.getByLabel('Detailed source context').check()
await ask('database',/Reviewed summary/)
console.log('summary, practice and details passed')
await context.setOffline(true)
await context.unrouteAll()
await page.goto(origin+'/offline')
await page.getByRole('button',{name:/Software Process and Project Management/}).first().click()
await btn('Dhura AI BETA').click()
await ask('what are the CMM levels?',/Reviewed summary/)
const href=await log.getByRole('link',{name:/Saved copy/}).last().getAttribute('href')
assert(await page.evaluate(async url=>(await (await fetch(url)).blob()).type==='application/pdf',href))
console.log('offline passed')
}
}finally{await browser?.close();server.kill()}
