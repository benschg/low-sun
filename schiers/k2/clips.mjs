// stand-in clips for the mannequin: folded up, rising, upright. writes boneQ and boneT
import fs from 'fs';import {fig,STAND,TUCK,pose,N} from './push.mjs';
const NC=313,NF=939,n=N.length,A=STAND(),B=TUCK(),low=pose({z:.70,y:.0,hip:75,chest:40,tip:38,bow:52,look:20,feet:[[-.03,.27,60],[-.045,-.22,85]],arms:[[30,50,30],[-20,60,30]]});
const P=[B,A,low],bq=new Float32Array(6*n*4),bt=new Float32Array(6*n*3);[0,0,1,1,2,2].forEach((p,f)=>P[p].forEach((q,b)=>{for(let k=0;k<4;k++)bq[(f*n+b)*4+k]=q[k];for(let k=0;k<3;k++)bt[(f*n+b)*3+k]=q[4+k]}));
const Q=new Float32Array(NF*n*4),T=new Float32Array(NF*n*3),out=new Float64Array(n*7),s=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
for(let c=0;c<3;c++)for(let f=0;f<NC;f++){const t=f/60,w=c===2?[1-s(.2,1.1,t),s(.2,1.1,t),0]:[1-s(1.3,1.9,t)+s(3.6,4.5,t),0,s(1.3,1.9,t)*(1-s(3.6,4.5,t))];fig.skel.mix(w.map((w,i)=>({i:i*2,f:0,w})).filter(q=>q.w>1e-4),bq,bt,out);const F=c*NC+f;for(let b=0;b<n;b++){for(let k=0;k<4;k++)Q[(F*n+b)*4+k]=out[b*7+k];for(let k=0;k<3;k++)T[(F*n+b)*3+k]=out[b*7+4+k]}}
fs.writeFileSync('/tmp/man_q.f32',Buffer.from(Q.buffer));fs.writeFileSync('/tmp/man_t.f32',Buffer.from(T.buffer));
