// What stands along the lane to Rüti that no other road has: low walls of field stone, the parapet outside the needle curve of the other road, pasture fences, a hand rail, a mast of the power line in that curve with its wires over the lane, and two poles. Where, how high and of what kind: walls.json of the joined survey, read off the aerial picture at a tenth of a metre (../../rueti/real/way.py). And the pointers at the second fork
import fs from 'fs';import {DIR} from './place.mjs';import {LANE} from './pair.mjs';import {path,HALF,edge,foot,hAt,toXY,roadTop,beside,SD,W,rng} from './land.mjs';
const{nrm,sub,mix}=W,Z=[0,0,1],R=rng(61),PALE=[.40,.39,.36];
export const wires=[];   // points of the wires: a list for each of them, for wire() below
export function put({m,K,face,box,PK,blocks,boxes,signpost}){
  const at=(x,y)=>{const f=foot(x,y);return f.d<edge(f.s)?roadTop(f.s,f.u):Math.max(hAt(x,y),beside(x,y)<.05?SD.high(x,y)??-1e9:-1e9)};
  // a line of the survey as points about step metres apart, none of them on the asphalt
  const line=(p,step,room)=>{const Q=p.map(q=>toXY(...q)),o=[];Q.slice(1).forEach((b,i)=>{const a=Q[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));for(let k=i?1:0;k<=n;k++)o.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)])});
    return o.map(([x,y])=>{const f=foot(x,y),w=HALF(f.s)+room;if(f.d>=w)return[x,y];const c=path.at(f.s),g=Math.sign(f.u)||1;return[c.x+Math.cos(c.h)*w*g,c.y-Math.sin(c.h)*w*g]})};
  // the parapet hugs the asphalt outside the needle curve of the road to Schiers. read off the picture its line is a metre too far out in places, so only its ends come from there. it leaves the lane free
  const along=p=>{const[a,b]=[p[0],p.at(-1)].map(q=>foot(...toXY(...q),7812).s).sort((a,b)=>a-b),o=[];for(let s=a;s<=b;s+=.8){const c=W.place(path,s,-(HALF(s)+.6)),l=foot(c[0],c[1],LANE.from+15);if(l.d>HALF(l.s)+.5)o.push([c[0],c[1]])}return o};
  // a wall along points: th thick, its top h over the ground, uneven by so much. two faces, the top and both ends
  const wall=(P,h,th,kind,rough,col)=>{const n=P.length,D=P.map((_,i)=>nrm([...sub([...P[Math.min(n-1,i+1)],0],[...P[Math.max(0,i-1)],0]).slice(0,2),0])),top=P.map(([x,y])=>at(x,y)+h+(R()-.5)*rough),low=P.map(([x,y],i)=>Math.min(...[-1,1].map(o=>at(x+D[i][1]*o*(th/2+.3),y-D[i][0]*o*(th/2+.3))))-.5);let way=0;
    const q=(i,o,z)=>[P[i][0]+D[i][1]*o*th/2,P[i][1]-D[i][0]*o*th/2,z];for(let i=1;i<n;i++){const L=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]),a=i-1,u0=way,u1=way+=L;for(const o of[1,-1]){const F=[q(a,o,low[a]),q(i,o,low[i]),q(i,o,top[i]),q(a,o,top[a])],U=[[u0,low[a]],[u1,low[i]],[u1,top[i]],[u0,top[a]]];face(o>0?F:[F[1],F[0],F[3],F[2]],o>0?U:[U[1],U[0],U[3],U[2]],kind,.6,col)}
      face([q(a,1,top[a]),q(i,1,top[i]),q(i,-1,top[i]),q(a,-1,top[a])],[[u0,0],[u1,0],[u1,th],[u0,th]],kind,.6,col);const c=[(P[a][0]+P[i][0])/2,(P[a][1]+P[i][1])/2],d=nrm(sub([...P[i],0],[...P[a],0]));boxes.push([...c,d[0],d[1],L/2+.1,th/2+.05])}
    for(const[i,e]of[[0,-1],[n-1,1]]){const F=[q(i,1,low[i]),q(i,-1,low[i]),q(i,-1,top[i]),q(i,1,top[i])];face(e>0?F:[F[1],F[0],F[3],F[2]],[[0,0],[th,0],[th,1],[0,1]],kind,.6,col,D[i].map(v=>v*e))}};
  // posts, and what runs from one to the next: how high, how thick, of what
  const fence=(P,h,post,bars,kind,r)=>{P.forEach(([x,y],i)=>{const z=at(x,y),b=P[i+1],d=nrm(sub([...(b||[x,y]),0],[...(b?[x,y]:P[i-1]),0])),s=[d[1],-d[0],0];box([x-d[0]*post/2-s[0]*post/2,y-d[1]*post/2-s[1]*post/2,z-.4],d,s,Z,post,post,h+.4+(R()-.5)*.06,kind,r,0,1,'Z');if(!b)return;const zb=at(...b);for(const[k,t]of bars){const a=[x,y,z+k],e=[b[0],b[1],zb+k],f=nrm(sub(e,a)),L=Math.hypot(...sub(e,a));box([a[0]-s[0]*t/2,a[1]-s[1]*t/2,a[2]-t/2],f,s,nrm([-f[0]*f[2],-f[1]*f[2],1-f[2]*f[2]]),L,t,t,kind,r)}})};
  // a bar between two places of a mast
  const bar=(a,b,t)=>{const f=nrm(sub(b,a)),s=Math.abs(f[2])>.99?[1,0,0]:nrm([f[1],-f[0],0]),u=[s[1]*f[2]-s[2]*f[1],s[2]*f[0]-s[0]*f[2],s[0]*f[1]-s[1]*f[0]],L=Math.hypot(...sub(b,a));box([0,1,2].map(i=>a[i]-(s[i]+u[i])*t/2),f,s,u,L,t,t,5,.45)};
  // a mast of steel for six wires and one on its top: four legs that lean together, braced crosswise, two arms. d: which way the line runs. H: its height, B: how wide it stands. answers where the wires hang
  const MAST={H:22,B:4.8,arms:[[15.2,6.4,[6.2,3.6]],[18.6,4.2,[4]]]};
  const mast=(x,y,d)=>{const{H,B,arms}=MAST,e=[d[1],-d[0],0],z0=Math.min(...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>hAt(x+(d[0]*a+e[0]*b)*B/2,y+(d[1]*a+e[1]*b)*B/2)))-.3,w=h=>h<14?mix(B,1.5,h/14):mix(1.5,.22,(h-14)/(H-14)),c=(i,h)=>{const[a,b]=[[1,1],[1,-1],[-1,-1],[-1,1]][i],k=w(h)/2;return[x+(d[0]*a+e[0]*b)*k,y+(d[1]*a+e[1]*b)*k,z0+h]},hs=[0,3.6,6.8,9.6,12,14,15.2,16.9,18.6,20.4,H];
    for(let i=0;i<4;i++)for(let k=1;k<hs.length;k++){const j=(i+1)%4;bar(c(i,hs[k-1]),c(i,hs[k]),k<6?.14:.10);bar(c(i,hs[k-1]),c(j,hs[k]),.06);if(k<6)bar(c(j,hs[k-1]),c(i,hs[k]),.06);if(k<hs.length-1)bar(c(i,hs[k]),c(j,hs[k]),.06)}
    for(let i=0;i<4;i++){const p=c(i,.1);box([p[0]-.45,p[1]-.45,z0-1.2],[1,0,0],[0,1,0],Z,.9,.9,1.75,11,.7,PK(...PALE),1,'Z')}
    const hang=[];for(const[h,L,us]of arms)for(const o of[1,-1]){const tip=[x+e[0]*o*L,y+e[1]*o*L,z0+h],k=w(h)/2;for(const a of[1,-1]){const p=v=>[x+d[0]*a*k+e[0]*o*k,y+d[1]*a*k+e[1]*o*k,z0+v];bar(p(h),tip,.08);bar(p(h+1.2),tip,.08);for(let t=1;t<4;t++){const q=v=>[0,1,2].map(i=>mix(p(v)[i],tip[i],t/4));bar(q(h),q(h+1.2),.05)}}
      for(const u of us){const p=[x+e[0]*o*u,y+e[1]*o*u,z0+h];bar(p,[p[0],p[1],p[2]-1.3],.10);hang.push([p[0],p[1],p[2]-1.3])}}
    hang.push([x,y,z0+H]);blocks.push([x,y,B*.75]);return hang};
  const J=JSON.parse(fs.readFileSync(DIR+'walls.json')),masts=[];
  for(const{kind,h,p}of J){
    if(kind==='stone')wall(line(p,.8,.45),h,.42,2,.16);
    else if(kind==='parapet')wall(along(p),h,.28,11,0,PK(...PALE));
    else if(kind==='wall')wall(line(p,1,.4),h,.22,11,.0,PK(.34,.33,.31));
    else if(kind==='fence')fence(line(p,2.6,.7),h,.09,[[h-.12,.022],[h*.55,.022]],7,.75);
    else if(kind==='rail')fence(line(p,2,.45),h,.06,[[h-.06,.055],[h*.5,.045]],5,.5);
    else if(kind==='pole'){const[x,y]=toXY(...p[0]),z=hAt(x,y);box([x-.11,y-.11,z-.6],[1,0,0],[0,1,0],Z,.22,.22,9.2,7,.35,0,1,'Z');box([x-.55,y-.05,z+7.9],[1,0,0],[0,1,0],Z,1.1,.10,.10,7,.3);blocks.push([x,y,.6])}
    else if(kind==='pylon')masts.push(toXY(...p[0]))}
  // the power line goes on beyond both masts, over the woods. on the far side of the first one it ends at a mast nobody comes near to
  if(masts.length===2){const[a,b]=masts,L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L,0],ends=[-1,0,1,2].map(k=>mast(a[0]+d[0]*L*k,a[1]+d[1]*L*k,d));
    for(let k=1;k<4;k++)ends[k].forEach((q,i)=>{const p=ends[k-1][i],P=[],sag=i===6?4.2:5.6;for(let t=0;t<=24;t++){const v=t/24;P.push([mix(p[0],q[0],v),mix(p[1],q[1],v),mix(p[2],q[2],v)-sag*4*v*(1-v)])}wires.push({P,w:i===6?.007:.011})})}
  // straight on to Rüti, to the right to Schiers. on the left, where whoever rides down sees them before he has to choose
  {const s=LANE.from+3,p=path.at(s),u=-(HALF(s)+1.7);signpost(p.x+Math.cos(p.h)*u,p.y-Math.sin(p.h)*u,p.h+.05,[[7,-1],[8,1]])}}
// the wires as the game draws them (vsW in shaders.js): a strip along each, both edges at the same place, the way it runs, and half its width with a sign
export const strips=()=>{const V=[],I=[];for(const{P,w}of wires)P.forEach((p,i)=>{const d=nrm(sub(P[Math.min(P.length-1,i+1)],P[Math.max(0,i-1)])),k=V.length/10;for(const o of[-w,w])V.push(...p,...d,0,0,0,o);if(i)I.push(k-2,k-1,k,k-1,k+1,k)});return{V:new Float32Array(V),I:new Uint32Array(I)}};
