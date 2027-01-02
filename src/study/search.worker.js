import { searchPack } from './retrieve.mjs';
import { readStudyFile } from './knowledge';

const indexes = new Map();
async function load(part, rev) {
  if (!indexes.has(part)) {
    const pack = await readStudyFile(part);
    if (pack.revision !== rev) throw Error('Stale study content');
    // Bound memory even when a student explicitly searches a long paper collection.
    if (indexes.size >= 4) indexes.delete(indexes.keys().next().value);
    indexes.set(part, searchPack(pack));
  }
  return indexes.get(part);
}

self.onmessage = async ({ data: { question, detail, previous, sources, prior } }) => {
  const results = [];
  for (const { parts, rev } of sources) {
    let hit;
    let unavailable = false;
    const last = prior?.find(r => r.key === rev)?.hit;
    for (const part of parts) {
      try {
        const search = await load(part, rev);
        const candidate = search(question, previous, last?.part === part ? last : undefined, detail);
        if (candidate && (!hit || candidate.answer || candidate.rank > hit.rank)) {
          hit = { ...candidate, part };
        }
        if (hit?.answer) break;
      } catch {
        unavailable = true;
      }
    }
    results.push({ key: rev, hit, unavailable });
  }
  self.postMessage(results);
};
