import json, unittest
from studio import check,DEMO,stamp

class PlanTests(unittest.TestCase):
    def setUp(self): self.p=json.loads(DEMO.read_text('utf8'))
    def test_valid(self):
        check(self.p)
        self.assertEqual(stamp(59.9999),'00:01:00,000')
    def test_orphan(self):
        self.p['sources']=[]
        with self.assertRaises(ValueError):check(self.p)
    def test_overlap(self):
        self.p['cues'][1][0]=1
        with self.assertRaises(ValueError):check(self.p)
    def test_evidence(self):
        self.p['type']='documentary'
        with self.assertRaises(ValueError):check(self.p)
    def test_reverse(self):
        self.p['shots'][1]['at']=0
        with self.assertRaises(ValueError):check(self.p)


class VoiceTests(unittest.TestCase):
    def test_resample_and_fit(self):
        import tempfile,subprocess
        from pathlib import Path
        from sound import dry,R
        with tempfile.TemporaryDirectory() as t:
            f=Path(t)/'a.wav'
            subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','sine=frequency=410:sample_rate=24000:duration=2',str(f)],check=True)
            self.assertTrue(1.45*R<len(dry(f,1.8))<=1.8*R)
            with self.assertRaises(ValueError):dry(f,1)

