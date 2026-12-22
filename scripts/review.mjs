import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync,statSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

function run(command,args) {
  const r=spawnSync(command,['-v','error',...args],{encoding:'utf8',maxBuffer:8e6});
  if(r.error) throw r.error;
  if(r.status!==0) throw Error(r.stderr.trim()||command+' failed');
  return r.stdout;
}

export function points(seconds,cuts) {
  const times=[0,1,2,4,6];
  for(const t of cuts) {
    if(!Number.isFinite(t)||t<=0||t>=seconds) throw Error('剪点必须在片内');
    times.push(Math.max(0,t-.12),t+.12);
  }
  for(let i=1;i<8;i++) times.push(seconds*i/8);
  return [...new Set([...times,seconds-.65].filter(t=>t>=0&&t<seconds-.06)
    .map(t=>+t.toFixed(3)))].sort((a,b)=>a-b);
}

export function review(file,folder,cuts=[]) {
  const src=resolve(file),out=resolve(folder);
  if(!statSync(src).isFile()) throw Error('只允许本地文件');
  if(existsSync(out)) throw Error('请指定尚不存在的报告目录');
  const probe=JSON.parse(run('ffprobe',['-protocol_whitelist','file','-show_streams','-of','json',src]));
  const video=probe.streams.find(x=>x.codec_type==='video'&&!x.disposition?.attached_pic);
  const audio=probe.streams.find(x=>x.codec_type==='audio');
  if(!video||!audio) throw Error('缺少视频或音频轨道');
  if(video.width<1920||video.height<1080) throw Error('横版画幅低于 1920×1080');
  const v=Number(video.duration),a=Number(audio.duration);
  if(!(v>0&&a>0&&Number.isFinite(v+a))) throw Error('无法读取轨道时长，请使用 MP4');
  if(Math.abs(v-a)>.12) throw Error('音画时长差超过 120 毫秒');
  const times=points(v,cuts);
  const input=['-nostdin','-xerror','-protocol_whitelist','file','-i',src];
  run('ffmpeg',[...input,'-map','0:'+video.index,'-map','0:'+audio.index,'-f','null','-']);
  const pcm=spawnSync('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file','-i',src,
    '-map','0:'+audio.index,'-ac','1','-ar','8000','-f','s16le','-'],{maxBuffer:128*1024*1024});
  if(pcm.error||pcm.status!==0) throw pcm.error||Error('读取音频失败');
  let peak=0;
  for(let i=0;i+1<pcm.stdout.length;i+=2) peak=Math.max(peak,Math.abs(pcm.stdout.readInt16LE(i)));
  if(peak===0) throw Error('音轨下混后全程静音');
  mkdirSync(out);
  const lines=['# 试剪复核','','横版 '+video.width+' × '+video.height+'，视频 '+v+' 秒，音频 '+a+' 秒。',
    '主音画轨已完整解码，音轨下混后有信号。下列抽帧仅供人工复看。','',
    '- [ ] 两秒内能否看清矛盾或动作','- [ ] 两段事件有没有证据连接，结尾是否回应开场',
    '- [ ] 戴耳机听转场、同期声、断字、旁白与配乐平衡','- [ ] 核对角标、字幕、来源和许可',''];
  for(const t of times) {
    const name=t.toFixed(3)+'.jpg',dest=join(out,name);
    run('ffmpeg',['-n','-ss',String(t),...input,'-map','0:'+video.index,'-frames:v','1',
      '-vf','scale=720:-2','-q:v','3',dest]);
    if(!statSync(dest).size) throw Error('抽帧失败 '+name);
    lines.push('![第 '+t+' 秒]('+name+')','');
  }
  const result={width:video.width,height:video.height,videoSeconds:v,audioSeconds:a,
    cuts,times,decoded:true,nonSilentDownmix:true,humanReview:'pending',rights:'pending'};
  writeFileSync(join(out,'review.md'),lines.join('\n'));
  writeFileSync(join(out,'result.json'),JSON.stringify(result,null,2));
  return result;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const [file,folder,...args]=process.argv.slice(2);
    if(!file||!folder) throw Error('node review.mjs 输入.mp4 新目录 [剪点秒数...]');
    console.log(JSON.stringify(review(file,folder,args.map(Number))));
  } catch(e) {console.error(e.message);process.exitCode=1}
}
