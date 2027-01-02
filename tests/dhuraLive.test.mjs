import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash,randomBytes } from 'node:crypto';
import { POST } from '../src/app/api/dhura/route.js';
import { explain } from '../src/study/live.mjs';
import { archive,parseBackup } from '../src/study/history.mjs';
import worker,{Ledger} from '../workers/dhura/worker.mjs';

const passage='A stack removes the most recently inserted item first.';
const file={id:'sample/unit1',rev:'a'.repeat(20)};
const hit={page:3,excerpt:passage};
const question='What is a stack?';
const hash=s=>createHash('sha256').update(s).digest('hex');
const input={...file,page:3,hash:hash(passage),question};
const key=hash(JSON.stringify([file.id,file.rev,3,input.hash,question.toLowerCase()]));
const origin='https://study.invalid';
const endpoint='https://worker.invalid';
const chunk=text=>'data: '+JSON.stringify({choices:[{delta:{content:text}}]})+'\r\n\r\n';
function stream(raw){
  const data=new TextEncoder().encode(raw);
  return new ReadableStream({start(c){
    for(let i=0;i<data.length;i+=7)c.enqueue(data.slice(i,i+7));
    c.close();
  }});
}
function harness(t,reviews={}) {
  const config={DHURA_SESSION_KEY:randomBytes(32).toString('hex'),DHURA_PROXY_KEY:randomBytes(32).toString('hex'),
    DHURA_WORKER_URL:endpoint,DHURA_APPROVED_JSON:JSON.stringify([{...file,page:3,passage,external:true}]),DHURA_LIVE:'1'};
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const storage={sql:{exec(sql,...args){const rows=db.prepare(sql).all(...args);return {toArray:()=>rows};}},
    transactionSync(fn){db.exec('BEGIN IMMEDIATE');try{const out=fn();db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}}};
  const ai=t.mock.fn(async()=>stream(chunk('Last in, ')+chunk('first out.')+'data: [DONE]\n\n'));
  const env={ENABLED:'1',PROXY_KEY:config.DHURA_PROXY_KEY,AI:{run:ai},REVIEWED_JSON:JSON.stringify(reviews)};
  const ledger=new Ledger({storage},env);
  env.LEDGER={idFromName:s=>s,get:()=>ledger};
  const old=Object.fromEntries(Object.keys(config).map(k=>[k,process.env[k]]));
  Object.assign(process.env,config);
  t.after(()=>{for(const [k,v] of Object.entries(old))if(v===undefined)delete process.env[k];else process.env[k]=v;});
  let cookie='';
  async function post(data=input,from=origin,headers={}){
    const response=await POST(new Request(origin+'/api/dhura',{method:'POST',headers:{...headers,cookie,origin:from,'Content-Type':'application/json'},body:JSON.stringify(data)}));
    if(response.status===428)cookie=response.headers.get('set-cookie').split(';')[0];
    return response;
  }
  const mock=t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if(url==='/api/dhura')return post(JSON.parse(opts.body));
    assert.equal(url,endpoint);
    return worker.fetch(new Request(url,opts),env);
  });
  const ask=(progress=()=>{})=>explain(file,hit,question,new AbortController().signal,progress);
  return {db,env,ledger,ai,mock,post,ask,tamper:()=>{cookie+='x';}};
}

test('disabled, origin, permission, unrelated queries and invalid sessions fail before inference',async t=>{
  const h=harness(t);
  process.env.DHURA_LIVE='0';
  assert.equal((await h.post()).status,503);
  process.env.DHURA_LIVE='1';
  assert.equal((await h.post(input,'https://other.invalid')).status,403);
  for(const edit of [{hash:hash('other')},{rev:'0'.repeat(20)},{page:2},{question:'stack pizza recipe'},{question:'predict next exam'}])
    assert.equal((await h.post({...input,...edit})).status,422);
  const token=await h.post();
  assert.equal(token.status,428);
  assert.match(token.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Strict/);
  h.tamper();
  assert.equal((await h.post()).status,428);
  assert.equal((await worker.fetch(new Request(endpoint,{method:'POST'}),h.env)).status,403);
  assert.equal(h.mock.mock.callCount(),0);
});
test('streaming only authorized evidence, saved transcript, five atomic reservations and UTC rollover',async t=>{
  const h=harness(t);
  const parts=[];
  const explanation=await h.ask(text=>parts.push(text));
  assert.deepEqual(parts,['Last in, ','Last in, first out.']);
  assert.equal(explanation.reviewed,false);
  const [model,prompt]=h.ai.mock.calls[0].arguments;
  assert.equal(model,'@cf/google/gemma-4-26b-a4b-it');
  assert.equal(prompt.stream,true);
  assert.deepEqual(JSON.parse(prompt.messages[1].content),{question,evidence:passage});
  const backup=archive('scope',[{query:question,explanation,hits:[{key:file.rev,hit}]}]);
  assert.match(parseBackup(backup,'scope')[0].imported,/first out.*\np?/);
  const all=await Promise.all(Array.from({length:9},()=>h.post()));
  assert.equal(all.filter(r=>r.status===429).length,5);
  assert.equal(h.ai.mock.callCount(),5);
  assert.equal(h.db.prepare('SELECT count(*) n FROM reviewed').get().n,0);
  const next=Date.now()+86400000;
  assert.equal(h.ledger.reserve('new',120000,next),true);
  assert.equal(h.ledger.reserve('another',1,next),false);
});
test('only reviewed answers are cached with no inference or quota charges',async t=>{
  const h=harness(t,{[key]:'Verified stack explanation'});
  for(let i=0;i<2;i++)assert.deepEqual(await h.ask(),{text:'Verified stack explanation',reviewed:true});
  assert.equal(h.db.prepare('SELECT count(*) n FROM reviewed').get().n,1);
  assert.equal(h.db.prepare('SELECT count(*) n FROM usage').get().n,0);
  assert.equal(h.ai.mock.callCount(),0);
});
test('failure, truncated SSE, model refusal and forged page text fall back without retries',async t=>{
  const h=harness(t);
  h.ai.mock.mockImplementationOnce(async()=>{throw new DOMException('timeout','TimeoutError')});
  await assert.rejects(h.ask(),/unavailable/);
  for(const data of [chunk('unfinished'),chunk('INSUFFICIENT'),chunk('See page 999')]){
    h.ai.mock.mockImplementationOnce(async()=>stream(data));
    await assert.rejects(h.ask());
  }
  assert.equal(h.ai.mock.callCount(),4);
});
test('private cap covers different cookies and days and rejects excess before inference',async t=>{
  const h=harness(t);
  h.env.PRIVATE_TEST='1';
  assert.equal(h.ledger.reserve('oversize',4097,Date.now()),false);
  const requests=Array.from({length:12},(_,i)=>worker.fetch(new Request(endpoint,{
    method:'POST',headers:{Authorization:'Bearer '+h.env.PROXY_KEY},
    body:JSON.stringify({session:hash(String(i)),question,passage,key})
  }),h.env));
  const responses=await Promise.all(requests);
  assert.equal(responses.filter(r=>r.status===429).length,7);
  assert.equal(h.ai.mock.callCount(),5);
  assert.equal(h.ledger.reserve('another',1,Date.now()+86400000),false);
});
test('follow-up forwards only the matched topic, current question and approved passage',async t=>{
  const h=harness(t);
  await explain(file,{...hit,context:'stack'},'Tell me more about it.',new AbortController().signal,()=>{});
  const prompt=h.ai.mock.calls[0].arguments[1];
  assert.deepEqual(JSON.parse(prompt.messages[1].content),{question:'stack — Tell me more about it.',evidence:passage});
});

test('one daily allowance across PDFs, summaries and chats with non-spending status reads',async t=>{
  const h=harness(t);
  const other={id:'other/unit2',rev:'c'.repeat(20)};
  process.env.DHURA_APPROVED_JSON=JSON.stringify([
    {...file,page:3,passage,external:true},{...other,page:3,passage,external:true},
    {...other,page:4,passage:'A pop operation removes the top item.',external:true}
  ]);
  const status=()=>h.post({},origin,{'X-Dhura-Status':'1'});
  assert.equal((await status()).status,428);
  assert.equal((await status()).headers.get('X-Dhura-Remaining'),'5');
  const batch={...other,question:'Summarize this PDF',page:[3,4],hash:[input.hash,hash('A pop operation removes the top item.')]};
  assert.equal((await h.post({...batch,page:[3,5]})).status,422);
  const results=await Promise.all([batch,input,{...input,...other},input,batch,input,batch].map(data=>h.post(data)));
  assert.equal(results.filter(r=>r.status===200).length,5);
  assert.equal(h.ai.mock.callCount(),5);
  assert.equal(h.ai.mock.calls[0].arguments[1].chat_template_kwargs.enable_thinking,false);
  const info=(await status()).headers;
  assert.equal(info.get('X-Dhura-Remaining'),'0');
  assert.equal(info.get('X-Dhura-Limit'),'personal');
  assert.equal(Number(info.get('X-Dhura-Reset'))%86400000,0);
  assert.equal(h.ai.mock.callCount(),5);
});
test('platform budget blocks independent sessions without consuming their personal allowance',async t=>{
  const h=harness(t);
  const day=new Date().toISOString().slice(0,10);
  h.db.prepare('INSERT INTO usage VALUES (?,?,?)').run(day,'micro',5000000000);
  assert.equal((await h.post()).status,428);
  const res=await h.post();
  assert.equal(res.status,429);
  assert.equal(res.headers.get('X-Dhura-Limit'),'platform');
  assert.equal(res.headers.get('X-Dhura-Remaining'),'5');
  assert.equal(h.ai.mock.callCount(),0);
});
