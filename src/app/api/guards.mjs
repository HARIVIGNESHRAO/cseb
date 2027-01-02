import { createHash } from 'node:crypto';

export class Invalid extends Error {
  constructor(status = 400) { super(); this.status = status; }
}
export function failure(error) {
  const status = error instanceof Invalid ? error.status : error?.name === 'TimeoutError' ? 504 : 502;
  return Response.json({error: status === 429 ? 'Please wait before retrying.' :
    status < 500 ? 'Check your request and try again.' : 'Service temporarily unavailable.'},
    {status,headers:{'Cache-Control':'no-store'}});
}

export async function boundedJSON(message, limit = 8192) {
  if (Number(message.headers.get('content-length')) > limit) throw new Invalid(413);
  const reader = message.body?.getReader();
  if (!reader) throw new Invalid();
  const bytes = new Uint8Array(limit);
  let size = 0;
  let expired = false;
  const timer = setTimeout(() => { expired = true; reader.cancel().catch(()=>{}); }, 5000);
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (expired) throw new Invalid(408);
      if (done) break;
      if (size + value.length > limit) {
        reader.cancel().catch(()=>{});
        throw new Invalid(413);
      }
      bytes.set(value,size);
      size += value.length;
    }
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,size)));
  } catch (e) { throw e instanceof Invalid ? e : new Invalid(); }
  finally { clearTimeout(timer); }
}

export async function fields(request, names) {
  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  if ((origin && origin !== new URL(request.url).origin) || (site && site !== 'same-origin')) throw new Invalid(403);
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) throw new Invalid(415);
  const data = await boundedJSON(request);
  if (!data || Object.keys(data).length !== names.length || !names.every(k=>Object.hasOwn(data,k))) throw new Invalid();
  return data;
}

const buckets = new Map();
export function limit(group, value, max, period = 60000) {
  const key = group + createHash('sha256').update(value).digest('hex');
  const now = Date.now();
  let entry = buckets.get(key);
  if (!entry || entry.until <= now) {
    if (buckets.size >= 4096) buckets.delete(buckets.keys().next().value);
    entry = {until: now + period, count: 0};
    buckets.set(key,entry);
  }
  if (++entry.count > max) throw new Invalid(429);
}

export function script(url) {
  if (!url || process.env.VERCEL_ENV === 'preview') throw new Invalid(503);
  const parsed = new URL(url);
  if (parsed.origin !== 'https://script.google.com' || parsed.username || parsed.password ||
      !parsed.pathname.endsWith('/exec')) throw new Invalid(503);
  return parsed;
}
