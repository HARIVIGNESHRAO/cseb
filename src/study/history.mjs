// One bounded record per academic scope. Imported backups never supply URLs or trust labels.
export function parseBackup(raw, scope) {
  const data = JSON.parse(raw);
  if (data?.version !== 1 || data.scope !== scope || !Array.isArray(data.messages)
      || !data.messages.length || data.messages.length > 10) throw Error('Invalid backup');
  return data.messages.map(message => {
    const { question, response } = message;
    if (typeof question !== 'string' || !question.trim() || question.length > 240 ||
        typeof response !== 'string' || response.length > 6000) throw Error('Invalid message');
    return { query: question, imported: response, hits: [], unavailable: [] };
  });
}

export function archive(scope, turns) {
  return JSON.stringify({ version: 1, scope, messages: turns.map(t => ({
    question: t.query,
    response: t.imported ?? [t.explanation?.text, ...t.hits.map(({key,hit}) =>
      [key, 'p.' + hit.page, hit.answer, hit.excerpt].filter(Boolean).join(' ')), t.model]
      .filter(Boolean).join('\n').slice(0,6000)
  })) });
}

export function storage(scope, chats) {
  return new Promise((resolve,reject) => {
    const open = indexedDB.open('dhura-private-v1',1);
    open.onupgradeneeded = () => open.result.createObjectStore('history');
    open.onerror = open.onblocked = () => reject(Error('Storage unavailable'));
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('history', chats === undefined ? 'readonly' : 'readwrite');
      const store = tx.objectStore('history');
      const req = scope === null ? store.clear() : chats === undefined ? store.get(scope) :
        chats.length ? store.put(chats,scope) : store.delete(scope);
      tx.oncomplete = () => resolve(req.result ?? []);
      tx.onabort = () => reject(Error('Storage full'));
      db.close();
    };
  });
}
