import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { fields } from '../guards.mjs';
import { searchPack } from '../../../study/retrieve.mjs';

const cookie = '__Host-dhura';
const digest = value => createHash('sha256').update(value).digest('hex');
const headers = {'Cache-Control':'private, no-store'};
const deny = status => new Response(null,{status,headers});

function identify(request, secret) {
  const sign = id => createHmac('sha256',secret).update(id).digest('hex');
  const token = request.headers.get('cookie')?.split(/;\s*/).find(c=>c.startsWith(cookie+'='))?.slice(cookie.length+1);
  const day = new Date().toISOString().slice(0,10);
  const [id,mac] = token?.split('.') || [];
  if (id?.startsWith(day+'-') && /^[0-9a-f-]{47}$/.test(id) && /^[a-f0-9]{64}$/.test(mac) &&
      timingSafeEqual(Buffer.from(sign(id)),Buffer.from(mac))) return digest(id);
  const fresh = day+'-'+randomUUID();
  // Require a round trip before spending quota. Cookie-blocked browsers stay local.
  return new Response(null,{status:428,headers:{...headers,'Set-Cookie':
    cookie+'='+fresh+'.'+sign(fresh)+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=86400'}});
}

export async function POST(request) {
  try {
    const {DHURA_LIVE,DHURA_SESSION_KEY:secret,DHURA_PROXY_KEY:proxy,DHURA_WORKER_URL:url,DHURA_APPROVED_JSON} = process.env;
    if (DHURA_LIVE !== '1' || !secret || secret.length < 32 || !proxy || proxy.length < 32 ||
        secret === proxy || !url || new URL(url).protocol !== 'https:') return deny(503);
    if (request.headers.get('origin') !== new URL(request.url).origin) return deny(403);
    let payload;
    if (request.headers.get('X-Dhura-Status') === '1') {
      await fields(request,[]);
      payload = {statusOnly:true};
    } else {
      const {id,rev,page,hash,question} = await fields(request,['id','rev','page','hash','question']);
      if (typeof question !== 'string' || !question.trim() || question.length > 240 ||
          typeof id !== 'string' || !/^[a-f0-9]{20}$/.test(rev)) return deny(400);
      const summary = ['Summarize this PDF','Explain key concepts'].includes(question);
      const pages = Array.isArray(page) ? page : [page];
      const hashes = Array.isArray(hash) ? hash : [hash];
      if (!pages.length || pages.length > (summary ? 3 : 1) || pages.length !== hashes.length ||
          pages.some(p=>!Number.isSafeInteger(p)||p<1)||hashes.some(h=>!/^[a-f0-9]{64}$/.test(h))) return deny(400);
      const allowed = JSON.parse(DHURA_APPROVED_JSON || '[]');
      const matches = pages.map((p,i)=>allowed.find(row =>
        row.id === id && row.rev === rev && row.page === p && row.external === true &&
        typeof row.passage === 'string' && digest(row.passage) === hashes[i]));
      if (matches.some(m=>!m)) return deny(422);
      const passage = matches.map(m=>m.passage).join('\n\n');
      if (Buffer.byteLength(passage)>2400 || (!summary &&
          !searchPack({pages:[{page:pages[0],text:passage}],answers:[]})(question))) return deny(422);
      const key = digest(JSON.stringify([id,rev,page,hash,question.trim().toLowerCase()]));
      payload = {key,question,passage};
    }
    const session = identify(request,secret);
    if (typeof session !== 'string') return session;
    const upstream = await fetch(url,{
      method:'POST',redirect:'error',cache:'no-store',
      headers:{Authorization:'Bearer '+proxy,'Content-Type':'application/json'},
      body:JSON.stringify({session,...payload}),
      signal:AbortSignal.any([request.signal,AbortSignal.timeout(20000)])
    });
    const info = {...headers};
    for (const key of ['X-Dhura-Remaining','X-Dhura-Reset','X-Dhura-Limit']) {
      if (upstream.headers.has(key)) info[key]=upstream.headers.get(key);
    }
    if (upstream.status === 429 || upstream.status === 204) return new Response(null,{status:upstream.status,headers:info});
    const type = upstream.headers.get('content-type')?.split(';')[0];
    if (!upstream.ok || !['application/json','text/event-stream'].includes(type)) return deny(upstream.status===429?429:502);
    return new Response(upstream.body,{headers:{...info,'Content-Type':type,'X-Accel-Buffering':'no'}});
  } catch (error) { return deny(error.name==='TimeoutError'?504:error.status || 502); }
}
