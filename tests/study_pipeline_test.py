import importlib.util, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
spec = importlib.util.spec_from_file_location('pack',Path(sys.path[0])/'prepare-study.py')
pack = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pack)

class PipelineTest(unittest.TestCase):
    def test_unique_pages_not_occurrences(self):
        rows = [dict(page=1,text='decision tree decision tree',flags=[]),
                dict(page=2,text='decision tree',flags=['check OCR'])]
        self.assertEqual(pack.repeated({'file':rows}),[])
        rows[1]['flags']=[]
        self.assertEqual(pack.repeated({'file':rows})[0]['count'],2)

    def test_headers_excluded(self):
        rows = [dict(page=i,text='Keshav memorial institute scanner',flags=[]) for i in range(2)]
        self.assertEqual(pack.repeated({'file':rows}),[])

    def test_unreliable_scans_never_summarized(self):
        self.assertEqual(pack.highlights([dict(page=1,text='scan',flags=['check OCR'])]),[])

    def test_workspace_is_private(self):
        with self.assertRaises(ValueError):
            pack.private(pack.ROOT)

if __name__ == '__main__':
    unittest.main()
