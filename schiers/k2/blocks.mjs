// the blocks beside the roads over the Albula (BLOCKS in place.mjs): bodies with flat faces and broken edges, laid where they were measured in the ground model (albula/real/blocks.py), and smaller ones between them where the ground is stone
import fs from 'fs';import * as L from './land.mjs';import * as T from './town.mjs';import * as LK from './lakes.mjs';import {Mesh} from './shapes.mjs';import {DIR,MAP,ROAD,NAME} from './place.mjs';
const{W,toXY,toEN,ground,foot,inside,path,edge,rng,roadAt,beside,snow,over}=L,{clamp,mix,sst,nrm,cross,sub,fbm}=W,PI=Math.PI,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// ---------- shapes. a body is what is left of a box when some planes have cut its corners off. half as long as 1, w: half its width, h: how high it stands out of the ground, b: how deep it goes in, j: how far its sides are from square, cuts: how many corners are off
const KIND={fallA:{w:.84,h:.92,b:.50,j:.20,cuts:7,seed:3},fallB:{w:.70,h:.42,b:.42,j:.16,cuts:5,seed:11},fallC:{w:.46,h:.50,b:.42,j:.17,cuts:6,seed:23},fallD:{w:.88,h:.58,b:.45,j:.22,cuts:8,tilt:.42,seed:31},fallE:{w:.80,h:1.50,b:.60,j:.24,cuts:7,tilt:.3,seed:47},fallF:{w:.62,h:.80,b:.48,j:.24,cuts:8,tilt:.25,seed:59}};
const body=({w,h,b,j,cuts,tilt=0,seed})=>{const R=rng(seed),H=(h+b)/2,z0=(h-b)/2,P=[],J=()=>(R()-.5)*2*j,half=[1,w,H],reach=n=>Math.abs(n[0])+Math.abs(n[1])*w+Math.abs(n[2])*H;
  for(const[a,s]of[[0,1],[0,-1],[1,1],[1,-1]]){const n=[J(),J(),J()+.10];n[a]=s;const m=nrm(n);P.push([m,half[a]*(.93+.07*R())*Math.abs(m[a])+.04])}
  {const a=R()*6.28,n=nrm([Math.cos(a)*tilt+J()*.5,Math.sin(a)*tilt+J()*.5,1]);P.push([n,H*(1-.35*tilt)]);P.push([[0,0,-1],H])}
  for(let i=0;i<cuts;i++){const a=(i+.25+.5*R())/cuts*2*PI,n=nrm([Math.cos(a)*(.7+.5*R()),Math.sin(a)*(.7+.5*R())/Math.max(.5,w),(R()*1.25-.12)/Math.max(.6,H)]);P.push([n,reach(n)*(.70+.17*R())])}
  // every plane as a large square, cut by all the others
  const V=[],id=p=>{for(let i=0;i<V.length;i++)if(Math.hypot(...sub(V[i],p))<1e-4)return i;V.push(p);return V.length-1},F=[];
  P.forEach(([n,d],k)=>{const u=nrm(cross(Math.abs(n[2])>.9?[1,0,0]:[0,0,1],n)),v=cross(n,u);let Q=[[-4,-4],[4,-4],[4,4],[-4,4]].map(([a,c])=>[0,1,2].map(i=>n[i]*d+u[i]*a+v[i]*c));
    P.forEach(([m,e],l)=>{if(l===k||!Q.length)return;const O=[];for(let i=0;i<Q.length;i++){const a=Q[i],c=Q[(i+1)%Q.length],x=dot(m,a)-e,y=dot(m,c)-e;if(x<=0)O.push(a);if(x<0!==y<0&&Math.abs(x-y)>1e-12){const t=x/(x-y);O.push(a.map((q,i)=>q+(c[i]-q)*t))}}Q=O});
    const I=[];for(const p of Q){const i=id(p);if(I.at(-1)!==i&&I[0]!==i)I.push(i)}if(I.length>2)F.push({n,I})});
  // drop what a tiny face would be: its corners fall into one
  for(const p of V)p[2]+=z0;return{V,F,h}};
// l: 0 close by, each triangle in four and its points moved a little, 1 with broken edges, 2 the bare body
const wob=p=>{const f=(a,b,c,o)=>Math.sin(p[0]*a+o)*Math.sin(p[1]*b+o*1.7)*Math.sin(p[2]*c+o*2.3);return .62*f(4.1,5.3,4.7,1.1)+.38*f(9.7,8.3,10.9,4.2)};
const shape=(k,l)=>{const{V,F,h}=body(KIND[k]),m=new Mesh(),A=(p,e)=>[e,clamp(p[2]/h,-1,1),1,0];if(l===2){for(const{n,I}of F){if(n[2]<-.95)continue;const q=I.map(i=>m.p(V[i],n,A(V[i],.35)));for(let i=2;i<q.length;i++)m.i.push(q[0],q[i-1],q[i])}return m.done}
  // each face drawn in from its edges by the width of the break, and strips between the faces that turn from one to the other
  const at=new Map(),key=(f,i)=>f*100+i,pts=[],put=(p,n,e)=>{pts.push({p,n,e});return pts.length-1},T_=[];
  F.forEach(({n,I},f)=>{const c=[0,1,2].map(j=>I.reduce((a,i)=>a+V[i][j],0)/I.length);let r=1e9;I.forEach((i,k_)=>{const a=V[i],b=V[I[(k_+1)%I.length]],d=nrm(sub(b,a)),q=sub(c,a),s=dot(q,d);r=Math.min(r,Math.hypot(...q.map((v,j)=>v-d[j]*s)))});const t=clamp(.060/Math.max(r,1e-3),.03,.42);for(const i of I)at.set(key(f,i),put(V[i].map((v,j)=>v+(c[j]-v)*t),n,1));const a=I.map(i=>at.get(key(f,i))),o=put(c,n,0);for(let i=0;i<a.length;i++)T_.push([o,a[i],a[(i+1)%a.length]])});
  const E=new Map();F.forEach(({I},f)=>I.forEach((a,i)=>E.set(a*1000+I[(i+1)%I.length],f)));for(const[e,f]of E){const a=Math.floor(e/1000),b=e%1000,g=E.get(b*1000+a);if(g===undefined||g<f)continue;const p=at.get(key(f,a)),q=at.get(key(f,b)),r=at.get(key(g,b)),s=at.get(key(g,a));T_.push([q,p,s],[q,s,r])}
  V.forEach((_,v)=>{const f0=F.findIndex(f=>f.I.includes(v));if(f0<0)return;const L_=[];let f=f0;for(let g=0;g<12;g++){L_.push(at.get(key(f,v)));const I=F[f].I,i=I.indexOf(v),pr=I[(i+I.length-1)%I.length];f=E.get(v*1000+pr);if(f===undefined||f===f0)break}for(let i=2;i<L_.length;i++)T_.push([L_[0],L_[i],L_[i-1]])});
  let P=pts,I=T_;if(l===0){const M=new Map(),mid=(a,b)=>{const q=a<b?a*1e4+b:b*1e4+a;if(!M.has(q)){const x=P[a],y=P[b];P.push({p:x.p.map((v,i)=>(v+y.p[i])/2),n:nrm(x.n.map((v,i)=>v+y.n[i])),e:(x.e+y.e)/2});M.set(q,P.length-1)}return M.get(q)};P=P.slice();I=T_.flatMap(([a,b,c])=>{const d=mid(a,b),e=mid(b,c),f=mid(c,a);return[[a,d,f],[d,b,e],[f,e,c],[d,e,f]]});
    // the same small bumps everywhere, so that neighbours stay together; the way a face looks turns with their slope
    P=P.map(({p,n,e})=>{const g=wob(p),d=.03,s=[0,1,2].map(i=>{const q=[...p];q[i]+=d;return(wob(q)-g)/d}),k=dot(s,n),a=.034;return{p:p.map((v,i)=>v+n[i]*g*a),n:nrm(n.map((v,i)=>v-(s[i]-n[i]*k)*a*.9)),e}})}
  const q=P.map(({p,n,e})=>m.p(p,n,A(p,e)));for(const[a,b,c]of I){const x=P[a].p,y=P[b].p,z=P[c].p,n=cross(sub(y,x),sub(z,x)),s=[0,1,2].map(i=>P[a].n[i]+P[b].n[i]+P[c].n[i]);if(Math.hypot(...n)<1e-9||(P[a].n[2]<-.95&&P[b].n[2]<-.95&&P[c].n[2]<-.95))continue;dot(n,s)>=0?m.i.push(q[a],q[b],q[c]):m.i.push(q[a],q[c],q[b])}return m.done};
export const meshes=()=>Object.fromEntries(Object.keys(KIND).map(k=>[k,[0,1,2].map(l=>shape(k,l))]));
// ---------- where they lie
const NAMES=Object.keys(KIND),TURN=ROAD.TURN*PI/180;
// put(which, {s,x,y,z,c: its size, r: its turn, 0 to 1, q: a number of its own, third: of which stone, 0 granite to 255 limestone})
export function plant(put,bad){const R=rng(907),B=JSON.parse(fs.readFileSync(DIR+'blocks.json')),ST=fs.readFileSync(DIR+'stones.u8'),w2=MAP.w>>1,stony=(e,n)=>{const i=Math.floor((e-MAP.e)/2),j=Math.floor((MAP.n-n)/2);return i>=0&&j>=0&&i<w2&&j<MAP.h>>1?ST[j*w2+i]/254:0},count={measured:0,between:0,shore:0,own:0};
  // which metre of the road is nearest, also far from it
  const PT=[];for(let s=0;s<path.len;s+=6){const p=path.at(s);PT.push([p.x,p.y,s])}const by=(x,y)=>{if(inside(x,y)&&L.grid(L.dist,x,y)<55)return foot(x,y);let b=1e18,s=0;for(const p of PT){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<b){b=d;s=p[2]}}return{s,d:Math.sqrt(b),u:Math.sqrt(b)}};
  // north of the valley the mountains are of pale limestone, south of it of granite
  const stone=(e,n,s,z)=>{const p=path.at(s),[pe,pn]=toEN(p.x,p.y),k=n>pn&&z>1310?.86:.08;return R()<k?200+55*R():55*R()};
  const lay=(e,n,h,a,b,dir,o={})=>{const[x,y]=toXY(e,n),q=o.q||by(x,y),kw=b/a,kh=h/a;let k=NAMES[0],best=9;for(const m of NAMES){const K=KIND[m],d=Math.abs(Math.log(K.w/kw))+.8*Math.abs(Math.log(Math.min(K.h,3)/kh))+.35*R();if(d<best){best=d;k=m}}
    const K=KIND[k],c=1.10*Math.sqrt(a*b/K.w);let z;if(a>.6){const g=[];for(let i=0;i<8;i++){const t=i/8*2*PI,r=a*1.25+.8;g.push(ground(x+Math.cos(t)*r,y+Math.sin(t)*r))}g.sort((p,q)=>p-q);z=(g[1]+g[2]+g[3]+g[4])/4;z=Math.min(z,ground(x,y)+.15*h)}else z=ground(x,y,q.d<60?q.d:undefined,q.d<60?q.s:undefined);
    // it goes in as deep as is needed for it to stand out by what was measured
    z-=clamp(K.h*c-h,.06*c,.42*c);const r=((dir*PI/180-TURN+(R()<.5?PI:0))/(2*PI)%1+1)%1;put(k,{s:q.s,x,y,z,c,r,q:R(),third:o.third??stone(e,n,q.s,z)});return true};
  for(const[e,n,h,a,b,dir]of B){const[x,y]=toXY(e,n);if(roadAt(x,y)>0||T.hit(x,y,a)||beside(x,y)<a*.9+.2)continue;const v=LK.at(e,n);if(v&&v[1]<-2.5)continue;lay(e,n,h,a,b,dir);count.measured++}
  // between them, where the ground is stone: the closer to the road the more and the smaller
  for(const[u0,u1,many,lo,hi]of[[.55,5,1.0,.09,.30],[5,14,.5,.14,.46],[14,44,.13,.28,.72]])for(let s=4;s<path.len-6;s+=1)for(const o of[1,-1]){for(let n=(u1-u0)*many+R();n>=1;n--){const S=s+R(),w=edge(S),u=w+u0+(u1-u0)*R(),p=path.at(S),x=p.x+Math.cos(p.h)*u*o,y=p.y-Math.sin(p.h)*u*o,[e,N]=toEN(x,y),c=stony(e,N);if(R()>c*1.15-.08)continue;const f=foot(x,y);if(f.d<edge(f.s)+u0*.8||bad(x,y)||over(f.s)>0&&f.d<edge(f.s)+1.5||snow(x,y,f.d,f.s)[1]>.12)continue;const a=lo+(hi-lo)*R()**2.2;lay(e,N,a*(.45+.75*R()),a,a*(.5+.45*R()),R()*180,{q:f});count.between++}}
  // along the water, and in it where it is shallow
  for(const l of LK.list)if(l.d<230){const n=Math.round(l.w*l.h*.35);for(let i=0;i<n;i++){const e=l.e+R()*l.w,N=l.n-R()*l.h,q=LK.at(e,N);if(!q||q[0]!==l||q[1]>1.6||q[1]<-1.7)continue;const pat=fbm(e*.07,N*.07,3);if(R()>.30+1.5*pat)continue;const[x,y]=toXY(e,N),f=by(x,y);if(f.d<edge(f.s)+1.5||bad(x,y)&&q[1]>.4)continue;const a=.07+.40*R()**3;lay(e,N,a*(.5+.5*R()),a,a*(.6+.4*R()),R()*180,{q:f,third:R()<.4?230:40});count.shore++}}
  // beside La Punt's upper road the pasture has few that the model shows: some larger ones that came down from the slopes
  if(ROAD.BLOCKS.OWN)for(let i=0;i<4000&&count.own<ROAD.BLOCKS.OWN[1];i++){const s=20+R()*ROAD.BLOCKS.OWN[0],o=R()<.55?1:-1,u=edge(s)+3.5+R()**1.7*75,p=path.at(s),x=p.x+Math.cos(p.h)*u*o,y=p.y-Math.sin(p.h)*u*o;if(!inside(x,y))continue;const f=foot(x,y),[e,N]=toEN(x,y);if(f.d<edge(f.s)+3||bad(x,y)||fbm(e*.02+3,N*.02,2)<-.05)continue;const a=.45+1.75*R()**2.4*sst(3,14,f.d);lay(e,N,a*(.55+.55*R()),a,a*(.55+.4*R()),R()*180,{q:f});count.own++;for(let k=0;k<3*R();k++){const t=R()*6.28,d=a*(1.3+1.5*R()),b=a*(.15+.25*R());lay(e+Math.cos(t)*d,N+Math.sin(t)*d,b*.8,b,b*.75,R()*180)}}
  return count}
