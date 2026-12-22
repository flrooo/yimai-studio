import React from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame} from 'remotion';
import p from '../fixtures/story.json';

const ink='#102934',cream='#ffedc5',red='#aa3824',font='SimSun, Songti SC, Noto Serif CJK SC, serif';
const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
const ease=(x:number)=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
const rnd=(n:number)=>Math.sin(n*33.763)*.5+.5;

const Ticket=({t}:{t:number})=>{
 const end=t>=26,cut=t>.27,angle=end?4-1.5*(t-26):-6+1.35*t;
 const z=end?.73-.06*ease((t-26)/4):1.19-.34*ease(t/2.7);
 const j=end?0:18*Math.sin(48*(t-.27))*Math.exp(-13*Math.abs(t-.27));
 return <g transform={end?'translate(1350 495) scale('+z+') rotate('+angle+')':
 'translate('+(966+j)+' 485) scale('+z+') rotate('+angle+')'}>
 <defs><mask id="paper"><rect x="-702" y="-314" width="1404" height="628" rx="21" fill="white"/>
 {seq(25).map(i=><g key={i}>{[-312,312].map(y=><circle key={y} cx={-662+i*55} cy={y} r="10" fill="black"/>)}</g>)}
 {cut&&<circle cx="491" cy="-128" r="67" fill="black"/>}</mask></defs>
 <g mask="url(#paper)"><rect x="-710" y="-320" width="1420" height="640" fill="#f4d7a0"/>
 {seq(97).map(i=><path key={i} d={'M-740 '+(i*8-360)+'q350 -90 718 0t760 0'} stroke="#87471f" strokeWidth="1" opacity=".18" fill="none"/>)}
 <g stroke={red} fill="none"><rect x="-655" y="-268" width="1310" height="536" strokeWidth="5"/><rect x="-644" y="-257" width="1288" height="514" strokeWidth="1.6"/>
 <path d="M305 -263V263 M305 0H646 M-644 -130H305 M-644 130H305" strokeWidth="4" strokeDasharray="10 5"/>
 {[-128,128].map(y=><circle key={y} cx="491" cy={y} r="83" strokeWidth="3"/>)}</g>
 <g textAnchor="middle" fontFamily={font} fontWeight="bold" fill={red}>
 <text x="-168" y="-173" fontSize="60" letterSpacing="25">江 上 轮 渡</text>
 <text x="-168" y="64" fontSize="166" letterSpacing="38" fill={ink}>往返票</text>
 <text x="-430" y="212" fontSize="44" letterSpacing="12">当日有效</text>
 <text x="81" y="211" fontFamily="monospace" fontSize="48" letterSpacing="4">№ 0726</text>
 <text x="491" y="-103" fontSize="68">去</text><text x="491" y="153" fontSize="68">回</text></g></g>
 {!end&&t<.9&&<g transform={'translate(491 '+(-128-420*ease((t-.32)/.55))+')'}><circle r={79+80*ease((.27-t)/.27)} fill={ink} stroke="#927d56" strokeWidth="9"/><path d="M-55 -46L-88 -570H94L55 -46" fill="#213f45"/></g>}
 {!end&&cut&&t<1.3&&<circle cx={491+188*(t-.27)} cy={-128+1400*(t-.27)**2} r={65*(1-.8*(t-.27))} fill={cream}/>}
 </g>
};
const Ferry=({t}:{t:number})=><g transform={'translate('+(110+(t-4)*205)+' '+(677+5*Math.sin(t*3))+') scale(.91) rotate('+Math.sin(t*3)+')'}>
 {seq(16).map(i=><path key={i} d={'M-215 '+(40+i*3)+'l-'+(130+rnd(i+t*.3)*340)+' 1'} stroke={cream} strokeWidth="2" opacity=".48"/>)}
 <path d="M-308 -1H174L305 -23L258 42H-267Z" fill={ink}/><path d="M-282 21H263L255 37H-272Z" fill="#c95837"/>
 <rect x="-241" y="-96" width="437" height="92" fill="#eed09c"/><path d="M-257 -96H211M-177 -151H98" stroke={ink} strokeWidth="13"/>
 <rect x="-136" y="-147" width="197" height="46" fill={cream}/><rect x="-184" y="-195" width="30" height="93" fill={ink}/>
 {seq(10).map(i=><rect key={i} x={-227+i*42} y="-78" width="29" height="51" rx="4" fill={i===7?'#ac432e':ink}/>)}
 {seq(4).map(i=><rect key={i} x={-118+i*43} y="-139" width="31" height="27" fill={ink}/>)}
 {seq(14).map(i=>{let a=(t*.8+i/14)%1;return <circle key={i} cx={-168-330*a} cy={-205-62*a-24*Math.sin(3*a)} r={11+44*a} opacity={.22*(1-a)} fill={ink}/>})}
 </g>;
const Bridge=({t}:{t:number})=>{
 const walk=t>20.7; const r=t*10;
 return <g transform={'translate(960 536) scale('+(1+ease((t-19)/4)*1.45)+') translate(-960 -536)'}>
 <path d="M-20 578H1940" stroke={ink} strokeWidth="48"/>
 {seq(7).map(i=><g key={i} transform={'translate('+(i*322-120)+' 598)'}>
 <path d="M0 130V-8H322V130H300C300 -12 22 -12 22 130Z" fill={ink}/>
 <path d="M-12 124H34V156H-12Z" fill={ink}/></g>)}
 {seq(72).map(i=><path key={i} d={'M'+i*28+' 529v32'} stroke={ink} strokeWidth="3"/>)}
 <path d="M0 529H1920" stroke={ink} strokeWidth="5"/>
 {seq(12).map(i=>{const a=ease((t-16.85-i*.31)/.29);return <g key={i} transform={'translate('+(48+i*168)+' 416)'}>
 <path d="M0 142V0h26" stroke={ink} strokeWidth="5" fill="none"/><path d="M14 -2H38L48 11H5Z" fill={ink}/>
 <g opacity={a}><circle cx="26" cy="13" r="91" fill="url(#light)"/><circle cx="26" cy="13" r="7" fill="#fff7cf"/>
 <path d="M20 17L-48 134H98L32 17Z" fill="#ffcb6f" opacity=".16"/></g></g>})}
 {walk&&<g transform={'translate('+(510+123*(t-20.7))+' '+(513+1.2*Math.cos(2*r))+')'} stroke="#08171e" strokeLinecap="round">
 <circle cy="-27" r="7" fill="#08171e"/><path d="M-2 -17L0 4" strokeWidth="16"/>
 {[-1,1].map(k=><g key={k}><path d={'M0 4l'+(k*11*Math.sin(r)+3)+' 17L'+k*17*Math.sin(r)+' '+(38-Math.max(0,k*Math.cos(r))*8)} strokeWidth="6" fill="none"/>
 <path d={'M0 -13L'+(-k*13*Math.sin(r))+' 5'} strokeWidth="5"/></g>)}<rect x="-14" y="-9" width="15" height="15" fill="#a7472e"/></g>}
 </g>
};
const Film=()=>{
 const t=useCurrentFrame()/24,night=ease((t-10)/8),end=t>=26;
 const cue=p.cues.find(([a,b])=>t>=Number(a)&&t<Number(b));
 return <AbsoluteFill style={{backgroundColor:'#0d2027'}}>
 <svg viewBox="0 0 1920 1080" width="1920" height="1080">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#65888d"/><stop offset=".58" stopColor="#ffc87a"/><stop offset="1" stopColor="#df693e"/></linearGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stopColor="#457679"/><stop offset="1" stopColor="#071c24"/></linearGradient>
 <radialGradient id="light"><stop stopColor="#fff8a3" stopOpacity=".94"/><stop offset="1" stopColor="#ffb84f" stopOpacity="0"/></radialGradient>
 </defs>
 <rect width="1920" height="1080" fill="url(#sky)"/>
 <rect width="1920" height="1080" fill="#183949" opacity={night*.82}/>
 <circle cx={1412-t*9} cy={295+t*9} r="146" fill="#ffedbc" opacity={1-night*.83}/>
 {seq(3).map(i=><path key={i} d={'M-200 780 '+seq(114).map(j=>'L'+(j*22-210+(t*3*(i+1))%200)+' '+(392+i*81+70*Math.sin(j*.16+i*3)+36*Math.cos(j*.39)+rnd(j)*18)).join(' ')+'V780Z'} fill={['#687a76','#31585b','#193e45'][i]} opacity={.43+i*.2}/>)}
 {seq(65).map(i=><g key={i} transform={'translate('+(32*i-56)+' '+(588-rnd(i)*98)+')'}><rect width={29+rnd(i)*27} height="190" fill="#21454a"/><path d="M-7 0H48L21 -15Z" fill={ink}/>{i%3===0&&<rect x="10" y="11" width="8" height="13" fill="#ffd577" opacity={night}/>}</g>)}
 <rect y="601" width="1920" height="479" fill="url(#water)"/>
 {seq(205).map(i=><path key={i} d={'M'+((i*319+t*(10+i%25))%2220-200)+' '+(620+rnd(i*8)*425)+'h'+(16+rnd(i+t*.23)*138)} stroke={i%4===0?cream:'#81b5ae'} opacity={.1+.18*rnd(i+t*.29)} strokeWidth={1+i%4}/>)}
 {seq(7).map(i=><path key={i} transform={'translate('+(820+i*59-t*37)+' '+(260+40*Math.sin(i)+2*t)+')'} d={'M-18 '+Math.sin(i+t*6)*10+'Q-5 -5 0 4Q8 -5 18 '+Math.sin(i+t*6)*10} fill="none" stroke={ink} strokeWidth="3"/>)}
 {t>=4.5&&t<14.3&&<Ferry t={t}/>}
 {t>=10.5&&t<26&&<Bridge t={t}/>}
 {t>16.84&&t<26&&seq(12).map(i=><g key={i} opacity={ease((t-16.85-i*.31)/.3)*.56} transform={'translate('+(960+(74+i*168-960)*(1+ease((t-19)/4)*1.45))+' 0)'}>{seq(15).map(j=><path key={j} d={'M'+(7*Math.sin(j+4*t)-15*rnd(j+t))+' '+(774+12*j+4*Math.sin(t*2+j))+'h'+(10+rnd(j+i+t*.45)*26)} stroke="#ffcf76" strokeWidth="3" opacity={.95-j*.053}/>)}</g>)}
 {(t<4.5||end)&&<><rect width="1920" height="1080" opacity={end?.72:.54} fill="#06141a"/><Ticket t={t}/></>}
 {end&&<g opacity={ease((t-26)/.68)} fill={cream} fontFamily={font}><text x="184" y="555" fontSize="203" letterSpacing="30" fontWeight="bold">半程</text><text x="194" y="656" fontSize="37" letterSpacing="12">一脉千年   /   虚构练习</text></g>}
 <rect width="1920" height="94" fill="#0a1c23"/><rect width="1920" height="110" y="970" fill="#0a1c23"/>
 <text x="74" y="61" fontSize="28" fill={cream} fontFamily={font} letterSpacing="6">一脉千年　 /　 虚构练习</text>
 <text x="1840" y="61" fontSize="25" textAnchor="end" fill="#deba85" fontFamily="monospace" letterSpacing="5">FILM STUDY　01</text>
 {cue&&<text x="960" y="1040" textAnchor="middle" fontFamily="Microsoft YaHei, Noto Sans CJK SC, sans-serif" fontSize="46" letterSpacing="3" fill="#fffaed">{String(cue[2]).replace(/[，。！？、；：]/g,'')}</text>}
 <rect width="1920" height="1080" fill="#0a1c23" opacity={ease((t-29.2)/.76)}/>
 </svg></AbsoluteFill>
};
registerRoot(()=><Composition id="Halfway" component={Film} fps={p.fps} durationInFrames={p.fps*p.seconds} width={1920} height={1080}/>);

