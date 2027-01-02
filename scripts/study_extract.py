"""Private page extraction, OCR and diagnostics. Reuse matching PDF bytes."""
from concurrent.futures import ThreadPoolExecutor
import csv, io, json, os, re, subprocess, sys
from study_sources import private

def execute(args, data=None):
    return subprocess.run(args, input=data, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                          timeout=60, check=True, env={**os.environ, 'OMP_THREAD_LIMIT':'1'}).stdout

def scan(pdf, num):
    image = execute(['pdftoppm','-f',str(num),'-l',str(num),'-singlefile','-scale-to','1450','-gray','-png',str(pdf)])
    data = execute(['tesseract','stdin','stdout','tsv'], image).decode('utf8','replace')
    words = [(r['text'],float(r['conf'])) for r in csv.DictReader(io.StringIO(data), delimiter='\t',
             quoting=csv.QUOTE_NONE) if r.get('text') and float(r['conf']) >= 0]
    return ' '.join(w for w,_ in words), round(sum(c for _,c in words)/max(len(words),1))

def extract(folder, item):
    version, key = item
    target = folder/(version+'.pages')
    if target.exists():
        return
    pdf = folder/(key+'.pdf')
    try:
        raw = execute(['pdftotext','-enc','UTF-8',str(pdf),'-']).decode('utf8','replace').split('\f')
        if not raw[-1].strip():
            raw.pop()
        count = int(re.search(rb'Pages:\s+(\d+)',execute(['pdfinfo',str(pdf)])).group(1))
        if len(raw)!=count:
            raise ValueError('page alignment')
    except (ValueError, AttributeError, subprocess.SubprocessError):
        target.write_text('[]')
        return
    rows = []
    for n,text in enumerate(raw,1):
        text = ' '.join(text.split())
        flags = []
        confidence = None
        if len(text)<105 or text.count('�')>4:
            flags.append('sparse/possible diagram')
            try:
                new, confidence = scan(pdf,n)
                if len(new)>len(text) and confidence>=55:
                    text = new
                    flags.append('ocr')
                if confidence<80:
                    flags.append('check OCR')
            except (ValueError, subprocess.SubprocessError):
                flags.append('OCR failed')
        if len(re.findall('[A-Za-z]{3,}', text))<6 or text.count('�')>4:
            text = ''
            flags.append('unreadable')
        rows.append(dict(page=n,text=text,ocr='ocr' in flags,flags=flags,confidence=confidence))
    target.write_text(json.dumps(rows,ensure_ascii=False))

def process(folder):
    subjects = json.loads((folder/'inventory.json').read_text())
    docs = sorted((d for s in subjects for d in s['docs'] if re.fullmatch('[0-9a-f]{20}',d['result'])),
                  key=lambda d: (not d['paper'],(folder/(d['key']+'.pdf')).stat().st_size))
    items = {d['result']:d['key'] for d in docs}
    print(len(items), 'distinct PDFs', flush=True)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(lambda item:extract(folder,item), items.items()))

if __name__ == '__main__':
    process(private(sys.argv[1]))
