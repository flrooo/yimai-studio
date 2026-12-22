"""Halfway sound stage. Python stdlib + FFmpeg, no external voice or music services."""
from array import array
from pathlib import Path
import math,random,subprocess,wave
R=48000

def read(file,af='anull',channels=1):
    return array('f',subprocess.check_output(['ffmpeg','-nostdin','-v','error','-protocol_whitelist','file','-i',str(Path(file).resolve()),'-t','32','-af',af,'-ac',str(channels),'-ar',str(R),'-f','f32le','-']))

def rms(x):
    return math.sqrt(sum(v*v for v in x)/max(1,len(x)))

def dry(file,span):
    fx='highpass=f=75,equalizer=f=280:t=q:w=1.1:g=-1.4,equalizer=f=2800:t=q:w=1:g=1.25,acompressor=threshold=0.12:ratio=2.4:attack=12:release=135'
    raw=read(file,fx)
    idx=[i for i,v in enumerate(raw) if abs(v)>.008]
    if not idx:raise ValueError('Silent cue '+str(file))
    a=max(0,idx[0]-2000);b=min(len(raw),idx[-1]+3900)
    rate=max(1,(b-a)/(span*R-2600))
    if rate>1.32:raise ValueError('Please shorten '+str(file))
    x=read(file,fx+f',aresample=48000,atrim=start_sample={a}:end_sample={b},asetpts=PTS-STARTPTS,atempo={rate:.5f}')
    if len(x)>span*R:raise ValueError('Overlong voice '+str(file))
    return x

def mix(plan,out,voices=None,music=None):
    n=round(plan['seconds']*R)
    rng=random.Random(18)
    mono=array('f',[0])*n
    score=array('f',[0])*n
    def event(start,dur,hz,gain,kind):
        smooth=low=0
        off=round(start*R)
        for i in range(min(round(dur*R),n-off)):
            t=i/R
            ph=math.tau*hz*t
            if kind=='note':
                z=(math.sin(ph)+.22*math.sin(ph*2.002)+.13*math.sin(ph*3.004)*math.exp(-3*t))*min(1,t*90)*math.exp(-1.65*t)
            elif kind=='horn':
                z=(math.sin(ph)+.26*math.sin(ph*1.5)+.2*math.sin(ph*2.01))*math.sin(math.pi*t/dur)**2
            else:
                u=rng.uniform(-1,1)
                smooth+=.17*(u-smooth)
                low+=.023*(smooth-low)
                if kind=='water':
                    z=(low+.23*smooth)*(.53+.21*math.sin(2*t)+.22*math.sin(3.5*t+.4*math.sin(t)))*min(1,t*2)
                elif kind=='step':
                    z=(low*4+smooth*.42+math.sin(ph)*.25)*math.exp(-25*t)*min(1,300*t)
                else:
                    z=((smooth-low)*1.45+.4*math.sin(ph)*math.exp(-56*t))*math.exp(-42*t)*min(1,t*750)
            target=score if kind=='note' else mono
            target[off+i]+=gain*z*min(1,15*(dur-t))
    event(0,10.8,0,.068,'water')
    event(.255,.19,480,.23,'cut')
    event(.335,.17,275,.155,'cut')
    event(3.65,1.9,147,.042,'horn')
    for i in range(13):event(21.38+i*.32,.18,109+i%2*11,.106 if i%2 else .138,'step')
    if music:
        bed=read(music,'highpass=f=45',2)
        if len(bed)<2*n:raise ValueError('Music must cover the 30 second demo')
        gain=.058/max(1e-6,rms(bed[:2*n]))
    else:
        for bar,notes in enumerate([(50,57,64,69),(46,53,60,65),(48,55,62,67),(45,52,60,64),(46,53,62,69),(48,55,64,67),(50,57,62,69)]):
            for j,k in enumerate(notes):
                event(.48+bar*4+j*.82,3.1,440*2**((k-69)/12),.085,'note')
        for i,k in enumerate([62,64,65,69,72,74,76,77,81,84,81,77]):
            event(16.85+i*.31,1.6,440*2**((k-69)/12),.047,'note')
        for hz in [146.83,220,329.63,440,587.3]:event(26.12,3.8,hz,.086,'note')
        gain=1
    env=array('f',[1])*n
    if voices:
        for k,(a,b,_) in enumerate(plan['cues']):
            x=dry(Path(voices)/f'cue{k}.wav',b-a)
            amp=.123/max(.00001,rms(x))
            j=round(a*R)
            for i,v in enumerate(x):
                mono[j+i]+=v*amp*min(1,i/250,(len(x)-i)/960)
            for i in range(max(0,j-12000),min(n,j+len(x)+24000)):
                env[i]=min(env[i],.62+.38*max(0,(j-i)/12000,(i-j-len(x))/24000))
    outpcm=array('h')
    for i in range(n):
        fade=min(1,i/(.32*R),(n-i)/(2.15*R))
        for ch in (0,1):
            v=bed[2*i+ch] if music else score[max(0,i-ch*372)]
            outpcm.append(round(31700*math.tanh(mono[i]+v*env[i]*gain*fade)))
    with wave.open(str(out),'wb') as f:
        f.setparams((2,2,R,0,'NONE','not compressed'))
        f.writeframes(outpcm.tobytes())

