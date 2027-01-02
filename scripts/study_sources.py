"""Bounded local import. Do not follow redirects or fetch non-catalog hosts."""
import concurrent.futures, hashlib, json, subprocess
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT = Path(__file__).resolve().parents[1]
LIMIT = 50 * 1024 * 1024

def private(path):
    folder = Path(path).resolve()
    if ROOT == folder or ROOT in folder.parents or folder.stat().st_mode & 0o077:
        raise ValueError('Use a new private mktemp -d directory outside the checkout')
    return folder

def acquire(folder, remote):
    subjects = json.loads(subprocess.check_output(['node','scripts/study-catalog.mjs'], cwd=ROOT))
    docs = {d['key']:d for s in subjects if not s['locked'] for d in s['docs']}
    def read(item):
        key, doc = item
        dest = folder / (key+'.pdf')
        u = urlparse(doc['source'])
        if not u.netloc:
            p = (ROOT/'public'/unquote(u.path).lstrip('/')).resolve()
            if not p.is_relative_to(ROOT/'public') or not p.is_file():
                return key, 'missing'
            content = p.read_bytes()
        elif u.scheme == 'https' and u.netloc in ('res.cloudinary.com','ik.imagekit.io'):
            if not remote:
                return key, 'pending'
            r = subprocess.run(['curl','-q','-s','--max-time','40','--max-filesize',str(LIMIT),
                                '--write-out','%{http_code}',doc['source']], capture_output=True)
            if r.returncode:
                return key, 'pending-size' if r.returncode == 63 else 'pending-network'
            status = r.stdout[-3:].decode()
            if status != '200':
                return key, ('unavailable-' if status in ('403','404','410') else 'pending-') + status
            content = r.stdout[:-3]
        else:
            return key, 'pending-host'
        if len(content)>LIMIT:
            return key, 'pending-size'
        if b'%PDF-' not in content[:1024]:
            return key, 'non-pdf'
        dest.write_bytes(content)
        return key, hashlib.sha256(content).hexdigest()[:20]
    with concurrent.futures.ThreadPoolExecutor(3) as executor:
        results = dict(executor.map(read, sorted(docs.items(), key=lambda pair:not pair[1]['paper'])))
    for s in subjects:
        for d in s['docs']:
            d['result'] = 'locked' if s['locked'] else results[d['key']]
    (folder/'inventory.json').write_text(json.dumps(subjects))

if __name__ == '__main__':
    import sys
    acquire(private(sys.argv[1]), '--remote' in sys.argv)
