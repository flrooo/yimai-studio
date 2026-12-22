import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {points,review} from './review.mjs';

test('cuts',()=>{
  assert.deepEqual(points(4,[2,2]).filter(t=>Math.abs(t-2)<.2),[1.88,2,2.12]);
  for(const t of [0,-1,4,NaN]) assert.throws(()=>points(4,[t]),/剪点/);
});
for(const mode of ['ok','small','missing','silent','short','broken']) test(mode,t=>{
  const dir=mkdtempSync(join(tmpdir(),'ym-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const src=join(dir,'样本 1.mp4'),out=join(dir,'report');
  const size=mode==='small'?'640x360':'1920x1080';
  const opts=['-f','lavfi','-i','color=c=blue:s='+size+':r=24:d=1'];
  if(mode!=='missing') opts.push('-f','lavfi','-i',mode==='silent'?'anullsrc=d=1':
    'sine=duration='+(mode==='short'?'0.5':'1'));
  const r=spawnSync('ffmpeg',['-v','error',...opts,'-c:v','mpeg4','-c:a','aac',src]);
  assert.equal(r.status,0,r.stderr?.toString());
  if(mode==='broken') writeFileSync(src,'incomplete');
  const before=readFileSync(src);
  if(mode==='ok') {
    const data=review(src,out,[.5]);
    assert.equal(data.humanReview,'pending');
    assert.ok(readFileSync(join(out,'0.380.jpg')).length>0);
    assert.throws(()=>review(src,out),/不存在/);
  } else assert.throws(()=>review(src,out),{small:/画幅/,missing:/缺少/,silent:/静音/,short:/时长差/,broken:/./}[mode]);
  assert.deepEqual(readFileSync(src),before);
});
