// Use the same local catalog modules and PDF resolver as Next, including aliases.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
function moduleUrl(name) {
  const js = fs.readFileSync('src/' + name + '.js', 'utf8')
    .replace(/from '@\/([^']+)'/g, (_, dep) => "from '" + moduleUrl(dep) + "'");
  return 'data:text/javascript;base64,' + Buffer.from(js).toString('base64');
}
const { allSubjects } = await import(moduleUrl('data/subjects'));
const { semesterSections } = await import(moduleUrl('data/semesterSections'));
const { getPdfCatalog } = await import(moduleUrl('lib/pdfCatalog'));
const catalog = getPdfCatalog();
const subjects = allSubjects.map(s => {
  const semesters = Object.keys(semesterSections).filter(k => semesterSections[k].some(section => section.items.includes(s)));
  const docs = catalog.filter(d => d.subjectId === s.id).map(d => ({
    id: d.id, title: d.title, source: d.sourceUrl,
    key: createHash('sha256').update(d.sourceUrl).digest('hex').slice(0,20),
    paper: s.category === 'question-paper' || /question paper|previous year paper|mid[- ]?\d.*paper/i.test(d.title)
  }));
  return { id:s.id, code:s.code, name:s.name.trim(), category:s.category, locked:!!s.locked, semesters, docs };
});
console.log(JSON.stringify(subjects));
