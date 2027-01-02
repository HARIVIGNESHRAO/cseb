import test from 'node:test';
import assert from 'node:assert/strict';
import { searchPack } from '../src/study/retrieve.mjs';

const search = searchPack({
  pages: [
    { page: 1, text: 'Syllabus: sample workflow.' },
    { page: 2, text: 'Sample workflow goals include checking examples. ' + 'Additional context. '.repeat(70) },
    { page: 5, text: 'Discuss project estimation.', ocr: true }
  ],
  answers: [{ page: 2, terms: ['sample workflow'], text: 'Reviewed example.' }]
});

test('answer requires a specific match and cites its own source', () => {
  assert.equal(search('What is a sample workflow?').answer, 'Reviewed example.');
  assert.equal(search('sample workflow goals').answer, undefined);
  assert.equal(search('sample workflow goals').page, 2);
  assert.equal(search('Discuss project estimation').ocr, true);
});

test('rejects partial overlap, unrelated questions and empty topics', () => {
  for (const q of ['workflow chemistry', 'tell me more', 'weather', '?!', '42']) assert.equal(search(q), null);
});

test('follow-ups use prior topic and can show additional material without repeating the summary', () => {
  const hit = search('sample workflow');
  assert.equal(search('what are its goals?', hit.topic, hit).page, 2);
  const more = search('tell me more', hit.topic, hit);
  assert.notEqual(more.excerpt, hit.excerpt);
  assert.equal(more.answer, undefined);
  assert.equal(search('project estimation', hit.topic, hit).page, 5);
});

test('prefer a phrase from one question over two unrelated questions', () => {
  const papers = searchPack({ answers: [], pages: [
    { page: 1, text: 'Describe planning. Explain methods. Discuss project risk.' },
    { page: 2, text: 'Describe project planning methods and their relative advantages.' }
  ] });
  assert.equal(papers('project planning methods').page, 2);
});

test('expanded context stays on the cited page and keeps reviews separate', () => {
  const brief = search('sample workflow');
  const detailed = search('sample workflow', '', undefined, true);
  assert.equal(detailed.page, brief.page);
  assert.equal(detailed.answer, brief.answer);
  assert(detailed.excerpt.length > brief.excerpt.length);
  assert(!detailed.excerpt.includes('project estimation'));
});

test('follow-ups keep the topic, replace the requested aspect and avoid repeated passages', () => {
  const lookup = searchPack({answers:[],pages:[
    {page:1,text:'Caching advantages include faster reads.'},
    {page:2,text:'Caching disadvantages include stale copies.'}
  ]});
  const first = lookup('What are the advantages of caching?');
  assert.equal(first.page,1);
  assert.equal(lookup('And its disadvantages?',first.topic,first).page,2);
  assert.equal(lookup('And its advantages?',first.topic,first),null);
  assert.equal(lookup('And its disadvantages?'),null);
});

test('definition beats a reading list and preserves exact source text', () => {
  const text = 'A queue is a collection that serves items in arrival order.';
  const lookup = searchPack({answers:[],pages:[
    {page:1,text:'References: Queue operations.'}, {page:2,text}
  ]});
  assert.equal(lookup('In simple terms, what is a queue?').excerpt,text);
  assert.equal(lookup('What is a queue in astronomy?'),null);
});

test('explanatory paraphrases require nearby evidence and retain unrelated qualifiers', () => {
  const lookup = searchPack({ answers:[], pages:[
    {page:1,text:'Replication copies records across nodes. Node failure triggers recovery from a replica.'},
    {page:2,text:'Merge combines sorted sequences by comparing their leading items.'},
    {page:3,text:'A scheduler pauses a task. A notification wakes the task.'},
    {page:4,text:'A printer pauses a job.'},
    {page:5,text:'Routing uses ' + 'intermediate hops '.repeat(25) + 'tables.'}
  ]});
  for (const [question,page] of [
    ['How does replication help nodes?',1],
    ['Why does merge need sorted input?',2],
    ['How can a task resume?',3],
    ['How does comparing help merge sequences?',2]
  ]) assert.equal(lookup(question)?.page,page,question);
  for (const question of [
    'How does replication help nodes mine bitcoin?', 'Why does merge need encrypted input?',
    'How can a printer resume?', 'How does routing help tables?',
    'Why does a scheduler need pancakes?', 'What if a server fails during photosynthesis?'
  ]) assert.equal(lookup(question),null,question);
  const first = lookup('Explain replication');
  const next = lookup('What if the system fails just after replication?',first.topic,first);
  assert.equal(next?.page,1);
  assert.equal(lookup('What if the system fails just after photosynthesis?',first.topic,first),null);
});
