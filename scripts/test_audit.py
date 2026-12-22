import unittest,tempfile,subprocess
from pathlib import Path
from audit import check_srt,inspect

class Delivery(unittest.TestCase):
    def test_cues(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'a.srt'
            a='1\n00:00:00,000 --> 00:00:00,500\nOne'
            p.write_text(a)
            self.assertEqual(check_srt(p,1),1)
            for s in (a.replace('500','000'),a.replace('00,500','02,500'),a+'\n\n'+a.replace('1\n','2\n'),'',a.replace('One','')):
                p.write_text(s)
                with self.assertRaises(ValueError):check_srt(p,1)
    def test_real_media(self):
        with tempfile.TemporaryDirectory() as d:
            for mode in ('ok','mute','absent','small'):
                file=Path(d)/(mode+'.mp4')
                size='640x360' if mode=='small' else '1920x1080'
                cmd=['ffmpeg','-v','error','-f','lavfi','-i',f'testsrc2=s={size}:r=8:d=1']
                if mode!='absent':
                    cmd+=['-f','lavfi','-i','anullsrc=d=1' if mode=='mute' else 'sine=frequency=440:duration=1']
                subprocess.run(cmd+['-c:v','libx264','-preset','ultrafast','-c:a','aac',str(file)],check=True)
                if mode=='ok':self.assertTrue(inspect(file)['decode'])
                else:
                    with self.assertRaises(ValueError):inspect(file)
