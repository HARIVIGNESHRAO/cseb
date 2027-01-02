import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBackup,archive } from '../src/study/history.mjs';
import { POST as feedback } from '../src/app/api/feedback/route.js';
import { POST as track, GET } from '../src/app/api/visits/route.js';
import { searchPack } from '../src/study/retrieve.mjs';

const post = (value,headers={}) => new Request('https://local.invalid/api',{
  method:'POST', body:JSON.stringify(value),headers:{'content-type':'application/json',...headers}
});
const valid = {rating:'4',comments:'Synthetic feedback',name:'Tester'};
test('validate origin, schema, types and actual body bytes before forwarding',async () => {
  assert.equal((await feedback(post(valid,{origin:'https://different.invalid'}))).status,403);
  assert.equal((await feedback(post(valid,{'content-type':'text/plain'}))).status,415);
  for (const bad of [{rating:6},{comments:'<script>'},{comments:[]},{name:' '},{other:true}])
    assert.equal((await feedback(post({...valid,...bad}))).status,400);
  assert.equal((await feedback(post({...valid,comments:'x'.repeat(8500)}))).status,413);
  assert.equal((await track(post({visitorId:'invalid'}))).status,400);
});
test('isolated upstream mocks, formula escaping, duplicate throttle, bounded count and preview isolation',async t=>{
  const keys=['GOOGLE_SHEETS_VISITS_URL','GOOGLE_SHEETS_FEEDBACK_URL','VERCEL_ENV'];
  const previous=keys.map(k=>process.env[k]);
  t.after(()=>keys.forEach((k,i)=>{if(previous[i]===undefined) delete process.env[k]; else process.env[k]=previous[i];}));
  process.env.VERCEL_ENV='development';
  for(const k of keys.slice(0,2)) process.env[k]='https://script.google.com/mock/exec';
  const stub=t.mock.method(globalThis,'fetch',async (_,options)=>{
    assert(options.signal);
    if(options.body.has('comments')) assert.equal(options.body.get('comments'),"'-1234");
    return Response.json({count:42});
  });
  for(const status of [200,200,429]) assert.equal((await feedback(post({...valid,comments:' -1234'}))).status,status);
  assert.deepEqual(await (await track(post({visitorId:'a'.repeat(32)}))).json(),{count:42});
  stub.mock.mockImplementationOnce(async()=>Response.json({count:-1}));
  assert.equal((await GET()).status,502);
  stub.mock.mockImplementationOnce(async()=>{throw new DOMException('timeout','TimeoutError');});
  assert.equal((await GET()).status,504);
  process.env.VERCEL_ENV='preview';
  assert.equal((await GET()).status,503);
  assert.equal((await feedback(post(valid))).status,503);
  assert.equal(stub.mock.callCount(),5);
});
test('backups cannot inject trusted citations, answers or links',()=>{
  const payload={version:1,scope:'a',messages:[{question:'<img>',response:'<script>',hits:[{}],model:'fake'}]};
  const items=parseBackup(JSON.stringify(payload),'a');
  assert.deepEqual(items,[{query:'<img>',imported:'<script>',hits:[],unavailable:[]}]);
  assert.deepEqual(parseBackup(archive('a',items),'a'),items);
  assert.throws(()=>parseBackup(archive('a',items),'b'));
  payload.messages[0].response='a'.repeat(6001);
  assert.throws(()=>parseBackup(JSON.stringify(payload),'a'));
});
test('natural language, exact source whitespace and unsupported predictions',()=>{
  const text='Routing tables\n  are used by the router.';
  const ask=searchPack({pages:[{page:4,text}],answers:[]});
  assert.equal(ask('What is the purpose of routing tables in simple terms?').excerpt,text);
  assert.equal(ask('Predict routing tables exam questions'),null);
  assert.equal(ask('routing tables and pancakes'),null);
});
