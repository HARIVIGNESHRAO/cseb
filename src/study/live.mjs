async function request(body, signal, statusOnly=false) {
  const send = () => fetch('/api/dhura',{method:'POST',credentials:'same-origin',cache:'no-store',
    headers:{'Content-Type':'application/json',...(statusOnly?{'X-Dhura-Status':'1'}:{})},body,signal});
  const start = async () => {
    const response = await send();
    // 428 only issues a cookie. Never retry a live inference.
    return response.status === 428 ? send() : response;
  };
  return globalThis.navigator?.locks
    ? navigator.locks.request('dhura-session',{signal},start) : start();
}

function quota(response) {
  const remaining = Number(response.headers.get('X-Dhura-Remaining'));
  const reset = Number(response.headers.get('X-Dhura-Reset'));
  if (reset > Date.now() && Number.isInteger(remaining) && remaining>=0 && remaining<=5)
    return {remaining,reset,limit:response.headers.get('X-Dhura-Limit')||''};
}

export async function readQuota() {
  return quota(await request('{}',AbortSignal.timeout(6000),true));
}

export async function explain(file, hit, question, signal, progress, onQuota) {
  // Reuse the locally matched topic for follow-ups, never send previous turns.
  const hits = Array.isArray(hit) ? hit : [hit];
  if (hits[0].context) question = hits[0].context + ' — ' + question;
  if (question.length > 240) throw Error('unavailable');
  const hashes = await Promise.all(hits.map(async h=>{
    const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(h.excerpt));
    return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  }));
  const page = hits.length === 1 ? hits[0].page : hits.map(h=>h.page);
  const hash = hits.length === 1 ? hashes[0] : hashes;
  const response = await request(JSON.stringify({id:file.id,rev:file.rev,page,hash,question}),signal);
  const status=quota(response);
  if (status) onQuota?.(status);
  if (!response.ok) throw Error(response.status === 429 ? 'limit' : 'unavailable');
  const reviewed = response.headers.get('content-type')?.startsWith('application/json');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '', text = '', size = 0, complete = false;
  try {
    while (!complete) {
      const {done,value} = await reader.read();
      if (done) { buffer += decoder.decode(); break; }
      size += value.length;
      if (size > (reviewed ? 16384 : 262144)) throw Error('oversize');
      buffer += decoder.decode(value,{stream:true});
      if (reviewed) continue;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') { complete = true; break; }
        const event = JSON.parse(data);
        const choice = event.choices?.[0];
        if (event.error || (choice?.finish_reason && choice.finish_reason !== 'stop')) throw Error('incomplete');
        const piece = choice?.delta?.content ?? event.response ?? '';
        if (typeof piece !== 'string') throw Error('invalid');
        text += piece;
        if (text.length > 3000 || /INSUFFICIENT|https?:\/\/|#page=|\bpage\s*\d/i.test(text)) throw Error('unsupported');
        if (piece && !'INSUFFICIENT'.startsWith(text.trim())) progress(text);
      }
    }
    if (reviewed) text = JSON.parse(buffer).answer;
    if ((!reviewed && !complete) || typeof text !== 'string' || !text.trim()) throw Error('empty');
    return {text:text.trim(), reviewed:!!reviewed};
  } finally { reader.cancel().catch(()=>{}); }
}
