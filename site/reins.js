// The reins of a Rodel: two straps of webbing, each with one end at a horn and the other one in a hand. How they are laid, how they hang, draw tight and swing while somebody holds them, and how they fly after the sledge in a fall. The cord of a Davoser is one loop and has a file of its own (cord.js), fists and fingers are the same there and here.
// Each strap is bent by two bones, those of the wheels, which a sledge has not got: one in the fist, one that the piece from the horn to the hand hangs toward. They only shift what hangs on them
// Metres in the frame of the sledge: x to the right, y ahead, z over its seat
import {add,sub,mul,dot,nrm,cross} from './world.js';
import {xf,rotv,drift} from './motion.js';
import {fists} from './cord.js';
import {mix,sst} from './shapes.js';
const {cos,sin,max,min,hypot,sqrt,exp,PI}=Math,mid=(a,b,t=.5)=>a.map((x,i)=>mix(x,b[i],t)),far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),BONES=['wheel_fl','wheel_fr','wheel_bl','wheel_br'];
// WIDE, THICK: of the strap, half of each, and so much of it in a fist, where it lies folded. FIST: what of it lies in the hand, TAIL: what hangs out of it at the thumb
const WIDE=.0105,THICK=.0013,FOLD=[.0070,.0030],FIST=.088,TAIL=.135;
// KNOT: where each of them is sewn round its rail, HAND: the middle of each fist when he sits (GRIP: of the right one), D: which way it runs through it, from the little finger to the thumb, SAG: what it hangs toward then. the left one is the mirror of it. everything below only shifts it from here
const two=p=>[[-p[0],p[1],p[2]],p],KNOT=two([.118,.430,-.0135]),HAND=two([.078,.030,.300]),D=two(nrm([-.14,-.12,.98])),SAG=two([.055,.210,.120]);
export const ENDS=[...HAND,...SAG],GRIP=HAND[1],WAY=s=>D[s<0?0:1];
// ---------- its shape: a fine way from the horn to its end, each place with what it hangs on, and then all of it drawn round together, so that no corner is left in it wherever the bones go. W: which way its width goes, w, h: half as wide and thick
const way=i=>{const s=i?1:-1,o=[],put=(p,w,W,a,b)=>o.push({p,w,W,a,b}),f=BONES[i],g=BONES[2+i],X=[1,0,0],V=nrm(cross(D[i],[-s,0,-.17]).map(x=>x*-s)),A=sub(HAND[i],mul(D[i],FIST/2)),B=add(HAND[i],mul(D[i],FIST/2)),n=90;
  for(let k=0;k<n;k++){const t=k/n,q=[(1-t)**2,2*t*(1-t),t*t],e=sst(.62,.98,t);put([0,1,2].map(j=>q[0]*KNOT[i][j]+q[1]*SAG[i][j]+q[2]*A[j]),{deck:q[0],[g]:q[1],[f]:q[2]},nrm(mid(X,V,e)),mix(WIDE,FOLD[0],e),mix(THICK,FOLD[1],e))}
  for(let k=0;k<20;k++)put(mid(A,B,k/20),{[f]:1},V,...FOLD);
  // over the thumb and down on the inner side
  const m=34;for(let k=0;k<=m;k++){const t=k/m,l=t*TAIL,a=min(1,l/.048)*2.75,r=.0165,x=l<.048?r*(1-cos(a)):r*(1-cos(2.75))+(l-.048)*sin(2.75),z=l<.048?r*sin(a):r*sin(2.75)+(l-.048)*cos(2.75),e=sst(0,.3,t),c=sst(.74,.78,t);put(add(B,[-s*x,.012*t,z]),{[f]:1},V,mix(FOLD[0],WIDE,e)+.0008*c,mix(FOLD[1],THICK,e)+.0013*c)}
  const at=[0];for(let k=1;k<o.length;k++)at.push(at[k-1]+far(o[k].p,o[k-1].p));const all=at.at(-1),N=Math.round(all/.0095),out=[];
  for(let j=0;j<=N;j++){const l=all*j/N,R=min(.020,l,all-l),p=[0,0,0],W=[0,0,0],w={};let a=0,b=0,sum=0;for(let k=-6;k<=6;k++){const x=l+R*k/6,c=1-(k/7)**2;let e=at.findIndex(v=>v>=x-1e-12);if(e<0)e=o.length-1;const d=max(0,e-1),t=e===d?0:(x-at[d])/max(1e-9,at[e]-at[d]),P=o[d],Q=o[e];sum+=c;for(let i=0;i<3;i++){p[i]+=c*mix(P.p[i],Q.p[i],t);W[i]+=c*mix(P.W[i],Q.W[i],t)}a+=c*mix(P.a,Q.a,t);b+=c*mix(P.b,Q.b,t);for(const n of['deck',f,g])w[n]=(w[n]||0)+c*mix(P.w[n]||0,Q.w[n]||0,t)}
    out.push({p:p.map(x=>x/sum),W,a:a/sum,b:b/sum,l,w:Object.entries(w).map(([n,x])=>[n,x/sum]).filter(q=>q[1]>.002)})}return out};
// its middle and what that hangs on, one after the other, for k2/cord.mjs
export const laidOut=()=>[...way(0),...way(1)];
// a flat strap along such a way. its edges are a little round. the picture of it goes there and back again along it: LONG metres of it
const LONG=.11,EDGE=[[-1,-.3],[-.90,-1],[0,-1],[.90,-1],[1,-.3],[1,.3],[.90,1],[0,1],[-.90,1],[-1,.3],[-1,-.3]],ROUND=[0,.03,.25,.47,.5,.5,.53,.75,.97,1,1];
const laid=(S,mat,l)=>S.body(()=>{const m=l.length,rows=l.map((q,i)=>{const d=nrm(sub(l[min(m-1,i+1)].p,l[max(0,i-1)].p)),W=nrm(sub(q.W,mul(d,dot(q.W,d))));return{...q,X:W,N:cross(d,W),v:1-Math.abs(1-(q.l/LONG)%2)}}),all=[{...rows[0],a:0,b:0},...rows,{...rows[m-1],a:0,b:0}];
  S.sheet(mat,all.length,EDGE.length,(i,j)=>{const q=all[i],[x,z]=EDGE[j];S.bone=()=>q.w;return[add(q.p,add(mul(q.X,x*q.a),mul(q.N,z*q.b))),ROUND[j],q.v]})});
// rail: where the loop round each rail is: its middle, which way the rail goes and how thick it is
export const strands=(S,mat,rail)=>{for(const i of[0,1]){laid(S,mat,way(i));const s=i?1:-1,{o,d,r}=rail(s),R=r+.0019,X=nrm(cross(d,[0,0,1])),Z=cross(X,d),m=26,at=a=>add(o,add(mul(X,R*sin(a)),mul(Z,R*cos(a)))),w=[['deck',1]];
  // once round the rail, flat, and sewn together where it leaves it
  laid(S,mat,Array.from({length:m+1},(_,k)=>{const a=k/m*2*PI*1.06;return{p:add(at(a),mul(nrm(sub(at(a),o)),.0016*k/m)),W:d,a:WIDE,b:THICK,l:a*R,w}}))}S.on('deck')};
// ---------- how they hang. SLACK: how much longer each is than it has to be, when he only holds it, and when he draws at it. MOST: so long at most, metres. SWINGS: how often it goes to and fro in a second, STILL: how soon that dies down. LAP: where an end lies that nobody holds: on his thigh, and on his hip when he lies. FALLS: so fast it gets there, m/s
const SLACK=[1.032,1.003],MOST=.78,SWINGS=2.5,STILL=.17,LAP=[[.050,.070,.190],[.045,.000,.315]],AIR=14,FALLS=3.2,INNER=[.052,-.004,.155,.006];
const spring=(q,to,dt)=>{const w=2*PI*SWINGS,n=max(1,Math.ceil(dt*120)),h=dt/n;for(let k=0;k<n;k++)for(let i=0;i<3;i++){q.v[i]+=(w*w*(to[i]-q.p[i])-2*STILL*w*q.v[i])*h;q.p[i]+=q.v[i]*h}return q.p};
// put: lets each bone stand so that what hung at ENDS hangs at p, turned as the sledge is
const put=(fig,Q,D,l)=>BONES.forEach((n,i)=>{const o=rotv(D,ENDS[i]),q=Q[fig.bone(n)];q.set([D[0],D[1],D[2],D[3],l[i][0]-o[0],l[i][1]-o[1],l[i][2]-o[2]])});
// held: how firmly each hand holds its own, 0 to 1. tight: how hard each of them draws at it. lies: how far he lies back. they know from one picture to the next how they swung (life.cord in motion.js), and who has no such thing sees them hang still
export const hang=(fig,Q,v,held,tight,lies)=>{const H=Q[fig.deck],back=[H[0],-H[1],-H[2],-H[3]],to=p=>rotv(back,[p[0]-H[4],p[1]-H[5],p[2]-H[6]]),F=fists(fig,Q).map(to),L=v?.life,C=(!v?.fall&&L?.cord)||{},t=v?.t||0,dt=C.t===undefined||Math.abs(t-C.t)>.25?-1:max(0,t-C.t),fast=min(1.25,((v?.v||0)/AIR)**2),n=(f,k)=>drift(t*f,k)*min(1,(v?.v||0)/4),z=L?.d?.[2]||0,jolt=z-(C.z??z),lean=v?.lean||0;C.z=(C.z??z)+(z-(C.z??z))*(1-exp(-max(0,dt)*9));
  const was=C.ends,ends=[0,1].map(i=>{const s=i?1:-1,lap=mid(...LAP,lies);lap[0]*=s;const o=mid(lap,F[i],held[i]);C.in??=[1,1];if(dt<0||!was){C.in[i]=held[i]>.9;return o}if(held[i]<.9)C.in[i]=0;if(C.in[i])return o;const p=was[i],l=far(p,o),q=mid(p,o,l<1e-6?1:min(1,max(FALLS*dt/l,1-exp(-dt*14))));if(held[i]>.98&&far(q,o)<.006)C.in[i]=1;return q});
  const sag=[0,1].map(i=>{const K=KNOT[i],G=sub(ends[i],mul(D[i],FIST/2)),d=far(K,G),long=max(d+.002,min(MOST,d*mix(...SLACK,tight[i]))),deep=min(.075,sqrt(.375*d*(long-d))),down=nrm([-Math.tan(max(-.6,min(.6,lean/.75)))*.8+.30*n(1.9,81+i*7)+.3*fast*n(5.3,82+i*7),-.8*fast+.25*n(2.3,83+i*7),-1]),h=nrm(sub(G,K)),x=sub(down,mul(h,dot(down,h))),a=add(mid(K,G),mul(x,2*deep*(1+.12*fast*n(8.1,84+i))));a[2]-=jolt*1.6*(1-.8*tight[i]);
    // it goes up between his legs and lies against the inside of his thigh, and does not go through it: INNER: so far it is drawn in by that when he sits, and lying it goes by there, seen from the hand
    const s=i?1:-1;a[0]-=s*INNER[0]*(1-lies);if(lies>0){const o=[s*INNER[1],G[1]+INNER[2],G[2]-INNER[3]-jolt*.6];for(let k=0;k<3;k++)a[k]=mix(a[k],o[k],lies)}return a});
  if(dt<0)Object.assign(C,{a:{p:sag[0].slice(),v:[0,0,0]},b:{p:sag[1].slice(),v:[0,0,0]}});else if(dt>0){spring(C.a,sag[0],dt);spring(C.b,sag[1],dt)}C.t=t;C.ends=ends;put(fig,Q,H,[...ends,C.a.p,C.b.p].map(p=>xf(H,p)))};
// ---------- in a fall nobody holds them. each is tied to its horn and flies, drags and lies as the two places in it do. F: the fall (body.js), which knows the ground under the sledge. BOX: half as wide, from behind to ahead, from below to above: the sledge itself
const H_=1/120,BOX=[.180,-.43,.18,-.26,.006];
export const loose=(fig,Q,v)=>{const F=v.fall,S=F?.sim,m=v.r?.m;if(!S||!m)return;const out=p=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]),into=p=>{const q=[p[0]-m[12],p[1]-m[13],p[2]-m[14]];return[0,1,2].map(i=>m[4*i]*q[0]+m[4*i+1]*q[1]+m[4*i+2]*q[2])},H=Q[fig.deck],back=[H[0],-H[1],-H[2],-H[3]],H5=[H[4],H[5],H[6]],tied=KNOT.map(k=>out(xf(H,k))),t=v.t-F.t0;
  let C=F.cord;if(!C||t<C.t-.05||t-C.t>.5){const V=S.V||[0,0,0];C=F.cord={t,tied,l:BONES.map((n,i)=>{const p=out(xf(Q[fig.bone(n)],ENDS[i]));return{p,o:p.map((x,k)=>x-V[k]*H_),x:p,s:F.s}})}}
  const n=max(0,min(60,Math.round((t-C.t)/H_)));for(let k=1;k<=n;k++){const K=tied.map((x,i)=>mid(C.tied[i],x,k/n));for(const q of C.l)for(let i=0;i<3;i++){const x=q.p[i];q.p[i]+=(x-q.o[i])*.994-(i===2?9.81*H_*H_:0);q.o[i]=x}for(const q of C.l){q.x=q.p;q.g=S.ground(q)}
    for(let r=0;r<5;r++){for(const i of[0,1]){const e=C.l[i].p,a=C.l[2+i].p,l=far(a,e);if(l>.27){const x=(l-.27)/l/2;for(let c=0;c<3;c++){const d=(e[c]-a[c])*x;a[c]+=d;e[c]-=d}}const d=far(a,K[i]);if(d>.27)for(let c=0;c<3;c++)a[c]=K[i][c]+(a[c]-K[i][c])*.27/d}
      for(const q of C.l){const s=into(q.p),e=rotv(back,sub(s,H5)),d=[BOX[0]-Math.abs(e[0]),min(e[1]-BOX[1],BOX[2]-e[1]),min(e[2]-BOX[3],BOX[4]-e[2])];if(min(...d)>0){const k=d.indexOf(min(...d));if(k===0)e[0]+=e[0]<0?-d[0]:d[0];else if(k===1)e[1]+=e[1]-BOX[1]<BOX[2]-e[1]?-d[1]:d[1];else e[2]+=e[2]-BOX[3]<BOX[4]-e[2]?-d[2]:d[2];const z=out(xf(H,e));for(let c=0;c<3;c++){q.o[c]=mix(q.o[c]+z[c]-q.p[c],z[c],.15);q.p[c]=z[c]}}
        const z=q.g.z+.004;if(q.p[2]<z){q.p[2]=z;for(let c=0;c<2;c++)q.o[c]+=(q.p[c]-q.o[c])*.25;q.o[2]=z}}}}
  C.t+=n*H_;C.tied=tied;put(fig,Q,H,C.l.map(q=>into(q.p)))};
