"""Local documentary planning, render and review. Python 3.10+."""
from pathlib import Path
import argparse, json, re, subprocess, sys, html
from audit import inspect, check_srt
from sound import mix

ROOT=Path(__file__).resolve().parents[1]
DEMO=ROOT/'fixtures/story.json'

def run(*args, cwd=None):
    subprocess.run(list(map(str,args)),cwd=cwd,check=True)

def check(p):
    def required(item,keys):
        if not all(isinstance(item.get(k),str) and item[k].strip() for k in keys):
            raise ValueError('缺少必填文字 '+str(keys))
    required(p,['title','question','callback'])
    if p['type'] not in ('fiction','documentary'):raise ValueError('type')
    if not isinstance(p['seconds'],(int,float)) or not 0<p['seconds']<86400:raise ValueError('时长')
    if p['fps'] not in (24,25,30,50,60):raise ValueError('帧率')
    ids=set()
    for s in p['sources']:
        required(s,['id','note','rights'])
        if s['id'] in ids or s['rights'] not in ('original','cleared','pending'):raise ValueError('来源重复或授权状态不明')
        if p['type']=='documentary':required(s,['locator','evidence'])
        ids.add(s['id'])
    prev=-1
    if not p['shots'] or p['shots'][0]['at']!=0:raise ValueError('首镜须从零开始')
    for s in p['shots']:
        required(s,['visual','sound','source'])
        if s['source'] not in ids:raise ValueError('缺失来源 '+s['source'])
        if not prev<s['at']<p['seconds']:raise ValueError('镜头时间错误')
        prev=s['at']
    prev=0
    if not p['cues']:raise ValueError('需要字幕')
    for a,b,line in p['cues']:
        if not prev<=a<b<=p['seconds'] or not clean(line) or '\n' in line or '\r' in line:raise ValueError('字幕空白、重叠或越界')
        prev=b
    return p

def clean(line):
    return re.sub('[，。！？、；：]','',line).strip()

def stamp(t):
    m,r=divmod(round(1000*t),1000)
    return f'{m//3600:02}:{m//60%60:02}:{m%60:02},{r:03}'

def prepare(p,out):
    check(p)
    out.mkdir(parents=True,exist_ok=False)
    rows=[f"# {p['title']}",'',p['question'],'',p['callback'],'','## 旁白','']
    rows+=[c for a,b,c in p['cues']]
    rows+=['','## 分镜与声音','']
    for s in p['shots']:rows.append(f"- {s['at']} s · {s['visual']} / {s['sound']} [{s['source']}]")
    rows+=['','## 证据及权利状态','']
    for s in p['sources']:rows.append('- '+' · '.join(str(s.get(k,'')) for k in ['id','note','locator','evidence','rights']))
    (out/'script.md').write_text('\n'.join(rows),'utf8')
    (out/'captions.srt').write_text('\n\n'.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{clean(line)}' for i,(a,b,line) in enumerate(p['cues'],1))+'\n','utf8')
    check_srt(out/'captions.srt',p['seconds'])
    print('Plan OK',out,flush=True)

def media(p,out,src):
    result=inspect(src)
    if result['width']<1920 or abs(result['seconds']-p['seconds'])>.10:raise ValueError('影片与分镜时长或画幅不符')
    result['cues']=check_srt(out/'captions.srt',result['seconds'])
    run('node',ROOT/'scripts/review.mjs',src,out/'review',*[s['at'] for s in p['shots'][1:]])
    result.update(human='pending',rights='pending',published=False,unresolved=[s['id'] for s in p['sources'] if s['rights']=='pending'])
    (out/'audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
    frames=json.loads((out/'review/result.json').read_text('utf8'))['times']
    body=''.join(f'<figure><img loading="lazy" src="review/{t:.3f}.jpg"><figcaption>{t:.3f} s</figcaption></figure>' for t in frames)
    (out/'index.html').write_text('<!doctype html><meta charset="utf-8"><title>Review</title><style>body{background:#10252b;color:#fae9c5;margin:5%;font:18px/1.6 sans-serif}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px}video,img{width:100%}video{max-width:960px}figure{margin:0}pre{white-space:pre-wrap}</style><h1>'+html.escape(p['title'])+'</h1><p>机器复核通过 · 人工审片与授权待核 · 未发布</p>'+('<video controls src="film.mp4"></video>' if (out/'film.mp4').exists() else '')+'<details><summary>旁白、分镜与来源</summary><pre>'+html.escape((out/'script.md').read_text('utf8'))+'</pre></details><main>'+body+'</main>','utf8')
    print('Review OK',out/'index.html')

def mux(p,out,video,audio):
    dest=out/'film.mp4'
    run('ffmpeg','-nostdin','-n','-v','error','-i',video,'-i',audio,'-map','0:v:0','-map','1:a:0','-c:v','copy','-af','loudnorm=I=-16:TP=-1.5:LRA=10','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',dest)
    media(p,out,dest)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('mode',choices=['plan','demo','review','mux'])
    ap.add_argument('out',type=Path)
    ap.add_argument('--plan',type=Path,default=DEMO)
    ap.add_argument('--video',type=Path)
    ap.add_argument('--mix',type=Path)
    ap.add_argument('--voices',type=Path)
    ap.add_argument('--music',type=Path)
    args=ap.parse_args()
    if args.mode!='demo' and (args.music or args.voices):ap.error('--music and --voices require demo')
    if args.mode=='demo' and args.plan.resolve()!=DEMO:ap.error('demo 使用专属剧本。自制影片使用 mux 或 review')
    if args.mode in ('review','mux') and not args.video:ap.error('--video required')
    if args.mode=='mux' and not args.mix:ap.error('--mix required')
    p=json.loads(args.plan.read_text('utf-8-sig'))
    out=args.out.resolve()
    prepare(p,out)
    if args.mode=='plan':return
    if args.mode=='review':return media(p,out,args.video.resolve())
    if args.mode=='mux':return mux(p,out,args.video.resolve(),args.mix.resolve())
    picture=out/'picture.mp4'
    cli=ROOT/'demo/node_modules/@remotion/cli/remotion-cli.js'
    if not args.video:
        if not cli.exists():raise ValueError('先在 demo 目录执行 npm ci')
        run('node',cli,'render','Film.tsx','Halfway',picture,'--muted','--crf=16','--jpeg-quality=94','--concurrency=4','--log=error',cwd=ROOT/'demo')
    else:picture=args.video.resolve()
    mix(p,out/'mix.wav',args.voices,args.music)
    mux(p,out,picture,out/'mix.wav')

if __name__=='__main__':main()

