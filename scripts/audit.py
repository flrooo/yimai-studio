"""Validate a local delivery. Requires ffprobe and ffmpeg. No network."""
import json, re, subprocess, sys
from pathlib import Path

def check_srt(path, duration):
    def ms(s):
        h,m,t,f=map(int,re.split('[:,]',s))
        if max(m,t)>59: raise ValueError('invalid time')
        return ((h*60+m)*60+t)*1000+f
    prev=0
    blocks=re.split(r'\n\s*\n',Path(path).read_text('utf-8-sig').strip())
    for i,block in enumerate(blocks,1):
        lines=block.splitlines()
        if len(lines)<3 or lines[0]!=str(i) or not lines[2].strip():
            raise ValueError(f'bad cue {i}')
        if not re.fullmatch(r'\d\d:\d\d:\d\d,\d{3} --> \d\d:\d\d:\d\d,\d{3}',lines[1]):
            raise ValueError(f'bad timecode {i}')
        start,end=map(ms,lines[1].split(' --> '))
        if not prev<=start<end<=round(duration*1000)+1:
            raise ValueError(f'overlap or out of range {i}')
        prev=end
    return len(blocks)

def inspect(path):
    path=Path(path).resolve(strict=True)
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-protocol_whitelist','file','-show_streams','-of','json',str(path)]))
    video=next((x for x in meta['streams'] if x['codec_type']=='video' and not x.get('disposition',{}).get('attached_pic')),None)
    audio=next((x for x in meta['streams'] if x['codec_type']=='audio'),None)
    if not video or not audio: raise ValueError('missing audio or video')
    if min(video['width'],video['height'])<1080:raise ValueError('short side under 1080')
    duration=float(video['duration'])
    if duration<=0 or abs(float(audio['duration'])-duration)>.1:raise ValueError('duration mismatch')
    proc=subprocess.run(['ffmpeg','-hide_banner','-nostats','-xerror','-protocol_whitelist','file','-i',str(path),'-map','0:'+str(video['index']),'-map','0:'+str(audio['index']),'-af','volumedetect','-f','null','-'],capture_output=True,check=True)
    hit=re.search(rb'max_volume: (-?[\d.]+) dB',proc.stderr)
    if not hit or float(hit[1]) < -65:raise ValueError('silent track')
    return dict(width=video['width'],height=video['height'],seconds=duration,peak_db=float(hit[1]),decode=True)

if __name__=='__main__':
    report=inspect(sys.argv[1])
    report['subtitles']=[check_srt(p,report['seconds']) for p in sys.argv[2:]]
    print(json.dumps(report,indent=2))
