// Sequential browser-engine work only. No requests, models or student data.
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { join } from 'node:path';
import { searchPack } from '../src/study/retrieve.mjs';
const read = name => JSON.parse(readFileSync(join(process.argv[2], 'public/study/v2',name+'.json')));
const doc = read('sppm').files[0];
const query = searchPack(read(doc.parts[0]));
const probes = ['What are the CMM levels?', 'software maturity framework', 'tell me about a pizza recipe', 'predict the next exam'];
const timings = [];
let hits = 0;
for (let i=0; i<2000; i++) {
  const start = performance.now();
  const hit = query(probes[i%probes.length]);
  timings.push(performance.now()-start);
  if (hit) hits++;
}
timings.sort((a,b)=>a-b);
console.log({queries:timings.length,hits,medianMs:timings[1000],p95Ms:timings[1900],maxMs:timings.at(-1)});
