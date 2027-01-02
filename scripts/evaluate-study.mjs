// Run from the checkout with the private workspace path as the first argument.
import fs from 'node:fs';
import path from 'node:path';
import { searchPack } from '../src/study/retrieve.mjs';

import assert from 'node:assert/strict';
const dir = path.join(process.argv[2], 'public/study/v2');
const read = name => JSON.parse(fs.readFileSync(path.join(dir,name+'.json')));
const seen = new Set();
let cards = 0;
const times = [];
for (const file of fs.readdirSync(dir)) {
  const manifest = read(file.slice(0,-5));
  if (!manifest.subject) continue;
  for (const doc of manifest.files) {
    if (seen.has(doc.rev)) continue;
    seen.add(doc.rev);
    const pages = new Set();
    for (const id of doc.parts) {
      const part = read(id);
      assert.equal(part.revision,doc.rev);
      const start = performance.now();
      const query = searchPack(part);
      assert.equal(query('xyzzzinvented unrelatedtopic'),null);
      times.push(performance.now()-start);
      for (const r of part.pages) {
        assert(r.page > 0 && r.page <= doc.pages);
        assert(!r.ocr || r.confidence >= 80);
        pages.add(r.page);
      }
      for (const answer of part.answers) {
        const hit = query(answer.terms[0]);
        assert.equal(hit?.answer,answer.text);
        assert.equal(hit.page,answer.page);
        assert(answer.options.includes(answer.correct));
        cards++;
      }
    }
    assert.equal(pages.size,doc.readable);
    for (const row of doc.summary) assert(pages.has(row.page));
  }
}
times.sort((a,b)=>a-b);
console.log({documents:seen.size, cards, shards:times.length,medianMs:times[Math.floor(times.length/2)],p95ms:times[Math.floor(times.length*.95)]});
// Retain the original pilot regression cases independently of the catalog-wide checks.
const search = {};
for (const doc of read('sppm').files) {
  search[doc.paper?'papers':doc.id.split('/')[1]] = searchPack(read(doc.parts[0]));
}
// Target a specific explanatory page, even where other mentions exist.
const cases = [
  ['unit1', 'What are the CMM levels?', 13],
  ['unit1', 'Explain the repeatable level', 13],
  ['unit1', 'What is level five?', 13],
  ['unit1', 'People CMM maturity levels', 24],
  ['unit2', 'Explain inception phase', 18],
  ['unit2', 'Waterfall model part 1', 2],
  ['unit2', 'WBS budgeting', 24],
  ['unit3', 'What is WBS?', 10],
  ['unit3', 'Explain major milestones', 6],
  ['unit3', 'Iteration workflows', 2],
  ['papers', 'software maturity framework', 3],
  ['papers', 'major and minor milestones', 2],
  ['unit1', 'how to tune a guitar', null],
  ['unit2', 'inception movie cast', null],
  ['unit3', 'workflow for baking pizza', null],
  ['unit1', 'what is CMM in quantum physics', null],
  ['papers', 'capital of Japan', null],
  ['unit2', 'what is it?', null]
];
let correct = 0;
for (const [key, q, expected] of cases) {
  const result = search[key](q)?.page ?? null;
  if (result === expected) correct++;
  else console.log({ key, q, expected, result });
}
console.log({ correct, total: cases.length });
