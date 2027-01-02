"""Build subject manifests and content-addressed knowledge shards in a private checkout."""
import argparse, collections, hashlib, json, re, shutil, tempfile
from pathlib import Path
from study_sources import ROOT, acquire, private
from study_extract import process

STOP = set('the for from are have has with this that their software question questions answer answers page explain describe about discuss write marks part what how any five short note notes unit code time exam students paper following each examination examinations regular course semester year roll your hyderabad autonomous hours number and or define example examples give into which there these been than when will used using can not also all its you between different they one were'.split())

STOP.update('out our then courses course your dream rank check secure geeksforgeeks geeks portal gate oken scanner scanned scan critically evaluate subject duration time keshav memorial institute aicte naac accredited approved autonomous institution btech cse jntuh affiliated intuh kmit branch max min duration roll oken scanner contains consists section compulsory two parts units four any either choose attempt questions marks date month tech faculty regular supply semester supplementary examination exams exam january february march april may june july august september october november december'.split())

def terms(text):
    return re.findall(r'[a-z]{3,}',text.lower())

def boilerplate(line):
    return re.search(r'(?i)geeksforgeeks|dream rank|scanner|naac|accredited|affiliated|check out our|gate courses|keshav memorial',line)

def highlights(rows):
    # Representative sentences from different pages, never synthesized claims.
    counts = collections.Counter(w for r in rows for w in set(terms(r['text'])) if w not in STOP)
    choices = []
    for r in rows:
        if 'check OCR' in r['flags']:
            continue
        sentences = re.split(r'(?<=[.!?])\s+|[•●]', r['text'])
        for line in sentences:
            if not boilerplate(line) and 55 <= len(line) <= 310 and len(terms(line)) >= 8:
                score = sum(counts[w] for w in set(terms(line))) / len(line)**0.65
                choices.append((score, r['page'], line.strip(), r['ocr']))
    picked = {}
    for _,page,line,ocr in sorted(choices, reverse=True):
        if page not in picked and all(entry['text'] != line for entry in picked.values()):
            picked[page] = dict(page=page,text=line,ocr=ocr)
        if len(picked)==3:
            break
    if not picked and rows:
        r = rows[0]
        if 'check OCR' not in r['flags'] and not boilerplate(r['text'][:225]):
            picked[r['page']] = dict(page=r['page'],text=r['text'][:225],ocr=r['ocr'])
    return list(picked.values())

def repeated(papers):
    # Count distinct source pages, not occurrences or presumed exam sittings.
    occurrences = collections.defaultdict(set)
    for revision,rows in papers.items():
        for r in rows:
            if 'check OCR' in r['flags']:
                continue
            tokens = terms(r['text'])
            for a,b in zip(tokens,tokens[1:]):
                if a not in STOP and b not in STOP and a != b:
                    occurrences[a+' '+b].add((revision,r['page']))
    common = sorted(((len(v),k,sorted(v)) for k,v in occurrences.items() if len(v)>1 and (len(v)<10 or len(v)<0.75*sum(map(len,papers.values())))),reverse=True)
    return [dict(term=k,count=n,refs=refs[:4]) for n,k,refs in common[:8]]

def write(path,data):
    b = json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
    if path.is_dir():
        key = hashlib.sha256(b).hexdigest()[:24]
        (path/(key+'.json')).write_bytes(b)
        return key
    path.write_bytes(b)

def package(folder,reviews):
    catalog = json.loads((folder/'inventory.json').read_text())
    app = folder/'app'
    for name in ('public','src','tests'):
        shutil.copytree(ROOT/name,app/name,dirs_exist_ok=True)
    for name in ('package.json','package-lock.json','next.config.mjs','jsconfig.json'):
        shutil.copy(ROOT/name,app/name)
    out = app/'public/study/v2'
    if out.exists():
        backup = Path(tempfile.mkdtemp(dir=folder, prefix='prior-'))
        out.rename(backup/'v2')
    out.mkdir(parents=True)
    coverage, docs, issues = [], {}, {}
    for s in catalog:
        totals = collections.Counter()
        for d in s['docs']:
            rev = d['result']
            file = folder/(rev+'.pages')
            if rev=='locked' or rev.startswith(('unavailable','missing','non-pdf')):
                totals['unavailable']+=1
                continue
            if not file.exists():
                totals['pending']+=1
                continue
            if rev not in docs:
                raw = json.loads(file.read_text())
                for r in raw:
                    if re.search(r'(?i)\b(diagram|figure|flowchart|illustration)\b', r['text']):
                        r['flags'].append('visual reference: inspect original')
                issues[rev] = {r['page']:r['flags'] for r in raw if r['flags']}
                rows = [r for r in raw if r['text'] and not (r['ocr'] and r['confidence'] < 80)]
                if not rows:
                    totals['pending']+=1
                    continue
                checked = reviews.get(rev,[])
                for fact in checked:
                    assert fact['page'] in {r['page'] for r in rows} and fact['terms'] and fact['text']
                    if 'options' in fact:
                        assert len(set(fact['options']))>=3 and fact['correct'] in fact['options']
                parts, batch, size = [], [], 0
                def flush():
                    pages = {r['page'] for r in batch}
                    parts.append(write(out,dict(schema=2,revision=rev,pages=batch,
                        answers=[a for a in checked if a['page'] in pages])))
                for r in rows:
                    if batch and size+len(r['text'])>260000:
                        flush()
                        batch,size=[],0
                    batch.append(r)
                    size+=len(r['text'])
                flush()
                docs[rev] = dict(parts=parts,summary=highlights(rows),cards=checked, pages=len(raw),
                    readable=len(rows),ocr=sum(r['ocr'] for r in rows), flagged=len(issues[rev]))
            totals['processed']+=1
        coverage.append(dict(id=s['id'],semesters=s['semesters'],name=s['name'],total=len(s['docs']),**totals))
    for s in catalog:
        if s['locked']:
            continue
        entries = list(s['docs'])
        if s['category']=='theory':
            for group in catalog:
                if group['category']=='question-paper' and set(s['semesters']).intersection(group['semesters']):
                    entries.extend(d for d in group['docs'] if re.search(r'\b'+re.escape(s['code'])+r'\b', d['title'],re.I))
        files, papers = [], {}
        for d in entries:
            rev=d['result']
            if rev not in docs:
                continue
            files.append(dict(id=d['id'],source=d['source'],title=d['title'],paper=d['paper'],rev=rev,**docs[rev]))
            if d['paper']:
                papers[rev]=[r for r in json.loads((folder/(rev+'.pages')).read_text()) if r['text']]
        # Aggregate exam collections can include different courses. Group only within a single source there.
        topics = repeated(papers) if s['category']=='theory' else []
        for f in files:
            if f['paper']:
                f['topics']=repeated({f['rev']:papers[f['rev']]})
        assert re.fullmatch('[a-zA-Z0-9_-]+',s['id'])
        write(out/(s['id']+'.json'),dict(schema=2,subject=s['id'],name=s['name'],code=s['code'],files=files,topics=topics))
    write(folder/'coverage.json',coverage)
    write(folder/'quality.json',issues)
    write(folder/'stats.json',{k:{a:b for a,b in v.items() if a not in ('summary','cards')} for k,v in docs.items()})
    print(app)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--folder')
    parser.add_argument('--remote',action='store_true')
    parser.add_argument('--reuse',action='store_true')
    parser.add_argument('--reviews',type=Path)
    args=parser.parse_args()
    folder=private(args.folder or tempfile.mkdtemp(prefix='dhur-study-'))
    if not args.reuse:
        acquire(folder,args.remote)
        process(folder)
    package(folder,json.loads(args.reviews.read_text()) if args.reviews else {})
