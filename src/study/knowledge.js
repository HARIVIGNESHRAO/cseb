// The review build exposes one small manifest per catalog subject.
export async function readStudyFile(name) {
  if (!/^[a-z0-9_-]+$/i.test(name)) throw Error('Invalid document');
  const url = '/study/v2/' + name + '.json';
  let cache;
  try { cache = await globalThis.caches?.open('dhur-study-v2'); } catch { /* Private mode */ }
  const saved = await cache?.match(url).catch(() => null);
  const immutable = /^[a-f0-9]{24}$/.test(name);
  if (saved && (immutable || !navigator.onLine)) return saved.json();
  let response;
  try {
    response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  } catch (error) {
    if (saved) return saved.json();
    throw error;
  }
  if (saved && response.status >= 500) return saved.json();
  if (!response.ok) throw Error('Unavailable');
  const data = await response.json();
  if (data.schema !== 2) throw Error('Outdated study file');
  if (cache) await cache.put(url, Response.json(data)).catch(() => {});
  return data;
}
