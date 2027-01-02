import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin='http://127.0.0.1:3962';
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3962'],{env:{PATH:process.env.PATH,NEXT_TELEMETRY_DISABLED:'1'},stdio:'ignore'});
let browser;
try {
  await new Promise(r=>setTimeout(r,1800));
  assert.equal(server.exitCode,null);
  browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
  const ctx=await browser.newContext({viewport:{width:320,height:680}});
  await ctx.route('**/*',route=>{
    const u=new URL(route.request().url());
    return u.origin===origin&&!/^\/(api|_vercel)\//.test(u.pathname)?route.continue():route.abort();
  });
  const page=await ctx.newPage();
  page.setDefaultTimeout(9000);
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  async function open(){
    await page.goto(origin+'/dhura-ai');
    await page.locator('#course').selectOption('sppm');
    await click('Dhura AI BETA');
    await page.getByText(/Chat history ·/).click();
  }
  await open();
  await page.getByLabel('Study question').fill('What are the CMM levels?');
  await click('Ask');
  await page.getByText(/Reviewed summary/).first().waitFor();
  await page.waitForFunction(()=>document.querySelector('[aria-label="Saved chats"]').options.length===2);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await open();
  await page.getByText(/Reviewed summary/).first().waitFor();
  const event=page.waitForEvent('download');
  await click('Export chat');
  const backup=fs.readFileSync(await (await event).path());
  await click('New chat');
  assert.equal(await page.locator('[role=log] article').count(),0);
  await page.locator('input[type=file]').setInputFiles({name:'chat.json',mimeType:'application/json',buffer:backup});
  await page.getByText('Imported · unverified').waitFor();
  assert.equal(await page.locator('[role=log] a').count(),0);
  await click('Delete chat');
  await page.getByText(/Reviewed summary/).first().waitFor();
  page.once('dialog',d=>d.accept());
  await click('Clear all history');
  await page.waitForFunction(()=>document.querySelector('[aria-label="Saved chats"]').options.length===1);
  await open();
  await page.waitForFunction(()=>!document.querySelector('[aria-label="Study question"]').disabled);
  assert.equal(await page.locator('[role=log] article').count(),0);
  console.log('320px hub and history reload, export, new, import, delete and clear passed');
} finally {await browser?.close();server.kill();}
