// The cord of a sledge: how it is laid and knotted, how it hangs, swings and blows about while somebody holds it, and how it flies after the sledge in a fall. What it is tied to is in davoser.js, the hands that hold it in v-davos.js.
// One loop: from the rod up to the left hand, in at the little finger and out at the first one, down between the knees and up again into the right hand, and back to the rod. It is bent by four bones, those of the wheels, which a sledge has not got: one in each fist, one that the two long pieces hang toward (sag), one at the bottom of the loop between the hands (loop). Each of them only shifts what hangs on it, so the cord stays round and a smooth bow however they lie.
// Metres in the frame of the sledge: x to the right, y ahead, z over its seat
import {add,sub,mul,dot,nrm} from './world.js';
import {xf,rotv,drift} from './motion.js';
import {mix,sst,frame} from './shapes.js';
const {sin,cos,max,min,abs,hypot,sqrt,exp,PI}=Math,BONE={l:'wheel_fl',r:'wheel_fr',sag:'wheel_bl',loop:'wheel_br'},mid=(a,b,t=.5)=>a.map((x,i)=>mix(x,b[i],t)),far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// THICK: half of how thick it is. LONG: all of the loop, FIST: what of it lies in one hand
const THICK=.0042,LONG=1.50,FIST=.076;
// where the two hands hold it when he sits: [at the little finger, at the first one] (k2/sits.mjs and fist.mjs: the hollow of his fists), and where the bones are then. everything below only shifts it from here
const HOLDS={l:[[-.057,.142,.299],[.016,.121,.322]],r:[[.057,.202,.335],[-.016,.181,.358]]},AT={l:mid(...HOLDS.l),r:mid(...HOLDS.r),sag:[0,.335,.030],loop:[0,.150,.165]};
export const ENDS=[AT.l,AT.r,AT.sag,AT.loop];
// KNOT: where it is tied. the two long pieces leave the knot so far above and behind the rod
let KNOT=[0,.52,-.05];const OFF=[0,-.011,.012];
// ---------- its shape. first a fine way from the knot and back to it, each place with what it hangs on. then all of that is drawn round together: places and shares are smoothed alike, so its corners stay round wherever the bones go
const way=()=>{const o=[],put=(p,w)=>o.push({p,w}),bow=(a,b,c,wa,wb,wc,n)=>{for(let i=0;i<n;i++){const t=i/n,q=[(1-t)**2,2*t*(1-t),t*t];put([0,1,2].map(k=>q[0]*a[k]+q[1]*b[k]+q[2]*c[k]),{[wa]:q[0],[wb]:q[1],[wc]:q[2]})}},line=(a,b,w,n)=>{for(let i=0;i<n;i++)put(mid(a,b,i/n),{[w]:1})};
  const tie=s=>add(KNOT,[s*.0045,OFF[1],OFF[2]]),[La,Lb]=HOLDS.l,[Ra,Rb]=HOLDS.r;bow(tie(-1),AT.sag,La,'deck','sag','l',150);line(La,Lb,'l',20);
  // the loop: down on one side and up on the other, both toward the same bone, but as wide apart as the fists
  {const d=mul(sub(Rb,Lb),.5),b1=sub(AT.loop,d),b2=add(AT.loop,d),n=96;for(let i=0;i<n;i++){const t=i/n,q=[(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3];put([0,1,2].map(k=>q[0]*Lb[k]+q[1]*b1[k]+q[2]*b2[k]+q[3]*Rb[k]),{l:q[0],loop:q[1]+q[2],r:q[3]})}}
  line(Rb,Ra,'r',20);bow(Ra,AT.sag,tie(1),'r','sag','deck',150);put(tie(1),{deck:1});
  const s=[0];for(let i=1;i<o.length;i++)s.push(s[i-1]+far(o[i].p,o[i-1].p));
  // the same way again in steps of one length
  const step=.11/12,all=s.at(-1),n=Math.round(all/step),round=.011,out=[];for(let j=0;j<=n;j++){const at=all*j/n,R=min(round,at,all-at),p=[0,0,0],w={deck:0,l:0,r:0,sag:0,loop:0};let sum=0;const give=(q,k)=>{sum+=k;for(let i=0;i<3;i++)p[i]+=q.p[i]*k;for(const b in q.w)w[b]+=q.w[b]*k};
    for(let k=-6;k<=6;k++){const x=at+R*k/6;let i=s.findIndex(v=>v>=x-1e-12);if(i<0)i=s.length-1;const a=max(0,i-1),t=i===a?0:(x-s[a])/max(1e-9,s[i]-s[a]),c=1-(k/7)**2,mixed={p:mid(o[a].p,o[i].p,t),w:{}};for(const b of['deck','l','r','sag','loop'])mixed.w[b]=mix(o[a].w[b]||0,o[i].w[b]||0,t);give(mixed,c)}
    out.push({p:p.map(x=>x/sum),w:['deck','l','r','sag','loop'].filter(b=>w[b]/sum>.002).map(b=>[BONE[b]||b,w[b]/sum])})}return out};
// a cord along a way that hangs on something at each place. the picture of it goes there and back again (v)
const laid=(S,mat,l,r,n=8)=>S.body(()=>{const m=l.length,D=l.map((_,i)=>nrm(sub(l[min(m-1,i+1)].p,l[max(0,i-1)].p)));let F=frame(l[0].p,D[0]);const rows=l.map((q,i)=>{if(i)F=frame(q.p,D[i],sub(F.X,mul(D[i],dot(F.X,D[i]))));return{F,w:q.w,r,v:1-abs(1-(i/12)%2)}}),cap=(q,o)=>({F:frame(add(q.F.o,mul(q.F.Z,o*r*.5)),q.F.Z,q.F.X),w:q.w,r:r*.6,v:q.v}),end=q=>({...q,r:0}),all=[end(cap(rows[0],-1)),cap(rows[0],-1),...rows,cap(rows[m-1],1),end(cap(rows[m-1],1))];
  S.sheet(mat,all.length,n+1,(i,j)=>{const q=all[i],t=j/n*2*PI;S.bone=()=>q.w;return[q.F.at([q.r*cos(t),q.r*sin(t)]),j/n,q.v]})});
export const strands=(S,mat,at)=>{KNOT=at;laid(S,mat,way(),THICK);const tied=p=>({p,w:[['deck',1]]}),rod=.0048+THICK*.92;
  // twice round the rod, a knot over it, and what was left over, which hangs down in front
  laid(S,mat,Array.from({length:31},(_,i)=>{const t=i/30,a=-.9+t*2*PI*2.15;return tied(add(at,[mix(-.0088,.0088,t),rod*cos(a),rod*sin(a)]))}),THICK,7);
  laid(S,mat,Array.from({length:37},(_,i)=>{const a=i/36*2*PI*.97,k=.0031,X=k*(sin(a)+2*sin(2*a)),Y=k*(cos(a)-2*cos(2*a)),Z=-.0042*sin(3*a);return tied(add(at,[X*1.05,OFF[1]*.95+Y*.66-Z*.7,OFF[2]*.95+Y*.66+Z*.7]))}),THICK*.96,7);
  laid(S,mat,Array.from({length:9},(_,i)=>{const t=i/8;return tied(add(at,[.006+.008*t,.004+.013*sin(t*2.2),OFF[2]*(1-t*1.1)-.036*t*t]))}),THICK*.96,7)};
// ---------- how it hangs. whoever holds it takes up what is slack: SLACK: how much longer each long piece is than it has to be, sitting and while he draws it in. MOST: so long at most, metres. SWINGS: how often it goes to and fro in a second, the long pieces and the loop, STILL: how soon that dies down. LAP: where its end lies when nobody holds it, on the slats between his knees
const SLACK=[1.045,1.012],MOST=.715,SWINGS=[2.3,1.9],STILL=[.16,.14],LAP=[0,.215,.035],AIR=14;
const spring=(q,to,f,z,dt)=>{const w=2*PI*f,n=max(1,Math.ceil(dt*120)),h=dt/n;for(let k=0;k<n;k++)for(let i=0;i<3;i++){q.v[i]+=(w*w*(to[i]-q.p[i])-2*z*w*q.v[i])*h;q.p[i]+=q.v[i]*h}return q.p};
// put: lets each bone stand so that what hung at ENDS hangs at p, turned as the sledge is
const put=(fig,Q,D,l)=>Object.values(BONE).forEach((n,i)=>{const o=rotv(D,ENDS[i]),q=Q[fig.bone(n)];q.set([D[0],D[1],D[2],D[3],l[i][0]-o[0],l[i][1]-o[1],l[i][2]-o[2]])});
// fists: where the hollow of each of his hands is now, from his fingers as they lie. so it is always in the hand, whatever that does
export const fists=(fig,Q)=>fig.arms.map(a=>{const at=c=>{let o=[0,0,0];for(const b of c)o=add(o,xf(Q[b],fig.skel.J[b]));return mul(o,1/c.length)};return mid(at(a.chains[0]),at(a.chains[3]))});
// held: how firmly each hand holds it, 0 to 1. tight: how far he draws it in
// what one hand lets go of the other one still holds, and if that lets go too it falls into his lap. it knows from one picture to the next how it swung (life.cord in motion.js), and who has no such thing sees it hang still
export const hang=(fig,Q,v,held,tight=0)=>{const D=Q[fig.deck],back=[D[0],-D[1],-D[2],-D[3]],to=p=>rotv(back,[p[0]-D[4],p[1]-D[5],p[2]-D[6]]),F=fists(fig,Q).map(to),L=v?.life,C=(!v?.fall&&L?.cord)||{},t=v?.t||0,dt=C.t===undefined||abs(t-C.t)>.25?-1:max(0,t-C.t),fast=min(1.25,((v?.v||0)/AIR)**2),n=(f,k)=>drift(t*f,k)*min(1,(v?.v||0)/4);
  const ends=[0,1].map(i=>{const o=mid(add(LAP,[i?.02:-.02,0,0]),F[1-i],held[1-i]);return mid(o,F[i],held[i])}),G=mid(...ends),c=mid(KNOT,G),d=far(KNOT,G),long=max(d+.004,min(MOST,d*mix(...SLACK,tight))),sag=min(.085,sqrt(.375*d*(long-d)));
  // which way it is drawn: down, out of the bend, and by the wind toward him. with that wind it also flutters
  const lean=v?.lean||0,down=nrm([-Math.tan(max(-.6,min(.6,lean/.75)))*.8+.30*n(1.9,81)+.32*fast*n(5.3,82),-.9*fast+.25*n(2.3,83),-1]),chord=nrm(sub(G,KNOT)),across=sub(down,mul(chord,dot(down,chord))),z=L?.d?.[2]||0,jolt=z-(C.z??z);C.z=(C.z??z)+(z-(C.z??z))*(1-exp(-max(0,dt)*9));
  const a=add(c,mul(across,2*sag*(1+.12*fast*n(8.1,84))));a[2]-=jolt*1.6;
  // the loop: as long as what is left of it. it hangs between his knees and swings there like a bell
  const gap=max(.012,far(ends[0],ends[1])-.055),left=max(gap,LONG-2*long-2*FIST),deep=.92*sqrt(max(0,(left/2)**2-(gap/2)**2)),b=add(add(G,[0,0,-.012]),mul(nrm([down[0]*.9,down[1]*.35+.10,-1]),deep/.75));b[2]-=jolt*1.2;
  // what lies in his lap lies on something
  b[2]=max(b[2],.012-.25*max(0,G[2]-b[2]));
  if(dt<0)Object.assign(C,{a:{p:a.slice(),v:[0,0,0]},b:{p:b.slice(),v:[0,0,0]}});else if(dt>0){spring(C.a,a,SWINGS[0],STILL[0],dt);spring(C.b,b,SWINGS[1],STILL[1],dt)}C.t=t;
  put(fig,Q,D,[...ends,C.a.p,C.b.p].map(p=>xf(D,p)))};
// ---------- in a fall nobody holds it. it is tied to the sledge and flies, drags and lies as the four places in it do, each as heavy as the next. F: the fall (body.js), which knows the ground under the sledge
const H=1/120,PAIRS=[[0,2,.33],[1,2,.33],[0,1,.17],[0,3,.17],[1,3,.17]];
export const loose=(fig,Q,v)=>{const F=v.fall,S=F?.sim,m=v.r?.m;if(!S||!m)return;const out=p=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]),into=p=>{const q=[p[0]-m[12],p[1]-m[13],p[2]-m[14]];return[0,1,2].map(i=>m[4*i]*q[0]+m[4*i+1]*q[1]+m[4*i+2]*q[2])},D=Q[fig.deck],tied=out(xf(D,KNOT)),t=v.t-F.t0;
  let C=F.cord;if(!C||t<C.t||t-C.t>.5){const V=S.V||[0,0,0];C=F.cord={t,tied,l:Object.values(BONE).map((n,i)=>{const p=out(xf(Q[fig.bone(n)],ENDS[i]));return{p,o:p.map((x,k)=>x-V[k]*H)}})}}
  const g=S.B?.[0]?.g,w=S.B?.[0]?.x,n=max(0,min(60,Math.round((t-C.t)/H)));for(let k=1;k<=n;k++){const K=mid(C.tied,tied,k/n);for(const q of C.l)for(let i=0;i<3;i++){const x=q.p[i];q.p[i]+=(x-q.o[i])*.994-(i===2?9.81*H*H:0);q.o[i]=x}
    for(let r=0;r<5;r++){for(const[i,j,L]of PAIRS){const a=C.l[i].p,b=C.l[j].p,l=far(a,b);if(l>L){const e=(l-L)/l/2;for(let c=0;c<3;c++){const x=(b[c]-a[c])*e;a[c]+=x;b[c]-=x}}}const a=C.l[2].p,l=far(a,K);if(l>.33)for(let c=0;c<3;c++)a[c]=K[c]+(a[c]-K[c])*.33/l;
      if(g&&w)for(const q of C.l){const z=g.z-(g.n[0]*(q.p[0]-w[0])+g.n[1]*(q.p[1]-w[1]))/max(.2,g.n[2])+THICK;if(q.p[2]<z){q.p[2]=z;for(let c=0;c<2;c++)q.o[c]+=(q.p[c]-q.o[c])*.25;q.o[2]=z}}}}
  C.t+=n*H;C.tied=tied;put(fig,Q,D,C.l.map(q=>into(q.p)))};
