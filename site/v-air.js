// The air cushion: he lies on it on his belly, head first, his chest on the front of it, both hands at its bars, his legs out behind. What it is like to ride stands in vehicles.js, how it is built in cushion.js.
// He steers by going over to one side with all his weight, and the foot on that side comes down. Lying flat it goes fast, with his chest up on his arms it holds better, and he brakes with the toes of both feet
import {mix,sst} from './shapes.js';
import {UP,HALF,BARS,high,shape} from './cushion.js';
import {holds} from './bar.js';
import {mixes,ending as halts} from './v-davos.js';
import {xf,rotv,qm,arc,spin,about,between,hinged,part} from './motion.js';
import {add,sub,mul,dot,nrm,cross,clamp} from './world.js';
import {shares} from './push.js';
const {sin,cos,max,min,abs,PI}=Math,DEG=PI/180;
export {shape,mixes};
// at the end he brakes until he stands and stays where he is, as on the Davoser (v-davos.js). only his legs lie farther behind him than anything of that one
export const ending=Rest=>class extends halts(Rest){get trails(){return .95}get broad(){return .25}};
// its wheel bones carry its front and its tail, which give by themselves (move). spots: where it touches the snow, shade: what shades it: the tube on both sides, and his toes
const ON=[[-.22,.20],[.22,.20],[-.22,-.42],[.22,-.42]];
export const wheels=ON.map(([x,y])=>[x,y,-UP+.035]),deck={c:[0,0,-.10],h:[HALF[0]-.04,HALF[1]-.05,.07]},spots=ON.map(([x,y])=>({on:'deck',c:[x,y,-UP+.035],r:.035})),shade=[...[-.25,.25].map(x=>({on:'deck',a:[x,-.44,-.105],e:[x,.34,-.095],r:.095})),...[['ball_l',1],['ball_r',-1]].map(([on,o])=>({on,a:[o*.165,-.205,.012],e:[o*.235,-.205,.012],r:.040}))];
// sits, free, single: as on the Davoser. about: he leans round a line on the snow, and what he lies on goes along a little, for it is soft
export const sits=true,free=true,single=true,about_=0;export {about_ as about};
const TILT=.30;export const leans=n=>/^wheel|^deck/.test(n)?TILT:/foot|ball/.test(n)?.35:/calf/.test(n)?.5:/thigh/.test(n)?.7:/Root|pelvis/.test(n)?.85:1;
// ---------- how he lies on it. feet: ball of the foot to the right and ahead of the middle (here behind it), which way the toes turn, how far the heel is up: 90 and the sole stands upright with the toes in the snow, 130 and the foot is stretched, and how high over the snow the ball is
const F=(x,y,a,heel,z)=>[x,y,a,heel,z-UP-.017],H=z=>z-UP+.118,ARM=s=>({['up'+s]:[.55,-.82,.15],['fore'+s]:[-.25,.42,-.85],['palm'+s]:[-.95,0,.1],['wrist'+s]:[0,0,.3],['blade'+s]:[0,0]});
const LIE={board:[0,0,0,0],backL:[0,.10,.142,1.045],backR:[0,-.11,.155,1],roadL:[0,-.45,0,-80],roadR:[0,.45,0,80],...ARM('L'),...ARM('R'),
  front:F(-.120,-1.055,-3,112,.040),rear:F(.120,-1.055,3,112,.040),hips:[0,-.12,H(0.356)],pelvis:[0,82,0],chest:[0,72,0],head:[0,28,0],kneeF:[-.15,0,-1],kneeR:[.15,0,-1]},
  // his chest up on his arms, his legs apart, the toes trailing in the snow
  SIT={...LIE,front:F(-.235,-1.045,-8,103,.034),rear:F(.235,-1.045,8,103,.034),hips:[0,-.135,H(0.360)],pelvis:[0,76,0],chest:[0,46,0],head:[0,5,0],kneeF:[-.3,0,-1],kneeR:[.3,0,-1]},
  HALF_={...LIE,front:F(-.18,-1.050,-5,107,.037),rear:F(.18,-1.050,5,107,.037),hips:[0,-.127,H(0.358)],pelvis:[0,79,0],chest:[0,59,0],head:[0,16,0]},
  // the toes of both feet in the snow, his weight back on them, his arms long
  BRAKE={...SIT,front:F(-.265,-1.035,-8,80,.022),rear:F(.265,-1.035,8,80,.022),hips:[0,-.165,H(0.370)],pelvis:[0,73,0],chest:[0,47,0],head:[0,5,0]};
// to the right: his hips and shoulders lie over on that side, that leg comes out and its toes go down, the other one stays long
const RIGHT={...SIT,rear:F(.47,-.985,14,92,.024),front:F(-.125,-1.065,-2,112,.066),hips:[.045,-.135,H(0.360)],pelvis:[6,77,0],chest:[13,51,0],head:[17,8,0],kneeR:[.45,0,-1]},
  LRIGHT={...LIE,rear:F(.33,-1.010,12,99,.028),front:F(-.085,-1.055,0,114,.056),hips:[.045,-.12,H(0.356)],pelvis:[4,82,0],chest:[9,72,0],head:[13,28,0],kneeR:[.35,0,-1]};
// it stands across, its nose to the right, and slides on over its left side. WORK: he hangs over to the inner side, that foot ploughs, DEEP: as far as his arms let him. STEM: the other foot goes down and steers against it. CATCH: it comes back. ROUND: it goes round: flat and small, both feet up in the air
const WORK={...SIT,rear:F(.56,-.935,20,90,.030),front:F(-.105,-1.060,0,112,.086),hips:[.075,-.14,H(0.362)],pelvis:[9,77,0],chest:[0,51,0],head:[-11,8,0],kneeR:[.55,0,-1]},
  DEEP={...WORK,rear:F(.65,-.895,25,88,.027),front:F(-.07,-1.055,2,112,.126),hips:[.110,-.145,H(0.366)],pelvis:[13,77,0],chest:[-3,53,0],head:[-17,9,0],kneeR:[.6,0,-1]},
  STEM={...WORK,rear:F(.235,-1.050,6,108,.085),front:F(-.47,-.965,-16,90,.020),hips:[.066,-.14,H(0.362)],pelvis:[4,77,0],chest:[-3,51,0],head:[-13,7,0],kneeF:[-.5,0,-1],kneeR:[.3,0,-1]},STEMS={...STEM,hips:[.082,-.145,H(0.364)],chest:[-3.5,52,0]},
  CATCH={...SIT,front:F(-.47,-.975,-16,90,.028),rear:F(.15,-1.060,1,112,.066),hips:[-.035,-.135,H(0.360)],pelvis:[-5,76,0],chest:[-10,49,0],head:[-12,6,0],kneeF:[-.5,0,-1]},
  ROUND={...LIE,front:F(-.13,-.93,-3,165,.60),rear:F(.13,-.93,3,165,.60),hips:[0,-.12,H(0.356)],pelvis:[0,82,0],chest:[0,71,0],head:[0,27,0]};
export const POSES={LIE,SIT,HALF:HALF_,BRAKE,RIGHT,LRIGHT,WORK,DEEP,STEM,STEMS,CATCH,ROUND};
// the numbers of a pose as in a mirror
const mirrored=p=>{const o={...p},f=v=>[-v[0],v[1],-v[2],...v.slice(3)],k=v=>[-v[0],v[1],v[2]];o.front=f(p.rear);o.rear=f(p.front);o.kneeF=k(p.kneeR);o.kneeR=k(p.kneeF);o.hips=k(p.hips);for(const n of['pelvis','chest','head'])o[n]=[-p[n][0],p[n][1],-p[n][2]];o.board=[-p.board[0],p.board[1],-p.board[2],-p.board[3]];for(const n of['up','fore','palm','wrist','blade'])[o[n+'L'],o[n+'R']]=[p[n+'R'],p[n+'L']];return o};
// the movements, one after the other as v-davos.js has them, so that what it says of them holds here too (its mixes): lying flat, chest up, between the two, the brake, into a bend from each of them, and five poses for working while it stands across. each of these is there to the left as well
const over=[[0,LIE],[1.15,LIE],[2.05,BRAKE],[2.34,BRAKE],[3.26,BRAKE]],still=P=>[[0,P],[5.2,P]],works=f=>[[0,WORK],[.6,WORK],[1.1,DEEP],[1.6,DEEP],[2.1,STEM],[2.7,STEMS],[3.1,CATCH],[3.7,CATCH],[4.3,ROUND],[5.2,ROUND]].map(([t,p])=>[t,f(p)]);
export const tracks=[over,over,[[0,LIE],[.2,LIE],[.65,HALF_],[1.1,SIT],[3,SIT],[4.02,BRAKE],[5.1,BRAKE]],still(RIGHT),still(mirrored(RIGHT)),still(LRIGHT),still(mirrored(LRIGHT)),works(p=>p),works(mirrored)];
// ---------- his legs: the rule for somebody who stands (moves.js) has nothing to say here. they lie on the cushion and leave it over its rear edge, so one that is nearly straight is quite straight: bent by two degrees the knee would be in the cushion, for lying on his belly it bends down. where the toes are to be and how far the foot is stretched comes from the pose, the foot itself stands in line with its shin. which way a knee bends is asked of the thigh: a leg that is quite straight does not show it
export const feet=(fig,Q,v)=>{const kick=v?.life?.kick&&!v.fall?shares(v.life.kick).back:0,D_=Q[fig.deck];fig.legs.forEach((g,i)=>{const b=g.sole.find(k=>k!==g.ft),J=fig.skel.J[b],S=xf(Q[g.th],g.S),E=xf(Q[g.th],g.E),K0=xf(Q[g.ca],g.E),W0=xf(Q[g.ca],g.W),toe=rotv(Q[g.ft],[0,-1,0]),T=xf(Q[g.ft],J),L=g.A+g.B,n0=nrm(sub(W0,S)),e0=part(rotv(Q[g.th],[0,-1,0]),n0),h0=cross(n0,e0),
  /* how far its toes point down, and on to the rear */tip=Math.atan2(-toe[2],Math.sign(toe[1])*Math.hypot(toe[0],toe[1]))/DEG,ball=sub(J,g.W);let al=90;let W=sub(T,sub(T,xf(Q[g.ft],g.W))),K,h,q,d,n,u;
  for(let k=0;k<5;k++){const v=sub(W,S),l=Math.hypot(...v);n=mul(v,1/l);d=min(l,L-.0006);d=mix(d,L-.0006,sst(.925*L,.972*L,d));u=part(rotv(arc(n0,n),e0),n);/* when he pushes off his knees give way to the side and down, past the cushion: below them there is none */if(kick>0)u=part(nrm(add(mul(u,1-kick),mul(rotv(D_,[i?.55:-.55,0,-1]),kick))),n);const x=clamp((g.A*g.A+d*d-g.B*g.B)/(2*g.A*d),-1,1);K=add(S,add(mul(n,g.A*x),mul(u,g.A*Math.sqrt(1-x*x))));h=cross(n,u);const at=add(S,mul(n,d)),w=nrm(sub(at,K)),f=part(u,w);/* 90 and it stands square to the shin */al=clamp(tip-Math.asin(w[2])/DEG,66,136);const c=cos(al*DEG),s=sin(al*DEG);q=hinged([0,-1,0],[-1,0,0],add(mul(w,-c),mul(f,s)),h);/* and the toes go where they are to be, as far as the leg reaches */W=k<4?sub(T,rotv(q,ball)):at}
  about(Q[g.th],hinged(sub(E,S),h0,sub(K,S),h),S,S);about(Q[g.ca],hinged(sub(W0,K0),h0,sub(W,K),h),K0,K);const put=(b,q,J,P)=>{const t=rotv(q,J),B=Q[b];for(let i=0;i<4;i++)B[i]=q[i];for(let i=0;i<3;i++)B[4+i]=P[i]-t[i]};put(g.ft,q,g.W,W);
  // where he digs them in his toes are bent, where the foot trails they are stretched
  put(b,qm(q,spin([1,0,0],-mix(34,4,sst(92,116,al))*DEG)),J,xf(Q[g.ft],J))})};
// one hand round a bar, w: how much of it is there, 0 to 1. G: the middle of what it holds, D: which way that runs on the side of his little finger. the hand lies round it as the forearm comes: bend: how far it is raised against that, radians. pole: which way his elbow points
const round=(fig,Q,i,G,D,w=1,{bend=.18,pole=null,times=4}={})=>{if(w<=.001)return;const a=fig.arms[i],h=holds(fig)[i],H=Q[a.hand],free=[H[0],H[1],H[2],H[3]],W0=xf(H,a.W);
  for(let k=0;k<times;k++){const S=xf(Q[a.up],a.S),E=xf(Q[a.up],a.E),W=xf(Q[a.hand],a.W),q=qm(spin(D,-bend*(i?-1:1)),hinged(h.bar,part(a.along,h.bar),D,part(sub(k?W:add(G,mul(nrm(sub(W,G)),.07)),E),D))),T=sub(G,rotv(q,sub(h.c,a.W))),to=W0.map((x,j)=>x+(T[j]-x)*w);let f=0;
    if(pole){const n0=nrm(sub(W,S)),n=nrm(sub(to,S)),e=part(rotv(arc(n0,n),part(sub(E,S),n0)),n),p=part(pole,n);f=w*Math.atan2(dot(cross(e,p),n),dot(e,p))}
    fig.reach(Q,a,to,between(free,q,w),f)}
  const H4=[H[0],H[1],H[2],H[3]],put=(b,r,at)=>{const J=fig.skel.J[b],o=Q[b],u=between([o[0],o[1],o[2],o[3]],qm(H4,r),w),t=rotv(u,J);for(let j=0;j<4;j++)o[j]=u[j];for(let j=0;j<3;j++)o[4+j]=at[j]-t[j]};
  h.fingers.forEach((f,k)=>{let r=[1,0,0,0],at=xf(H,f.p[0]);f.l.forEach((b,j)=>{r=qm(r,spin(h.ax,h.round[k][j]));put(b,r,at);at=xf(Q[b],f.p[j+1])})});
  let at=xf(H,fig.skel.J[h.thumb[0].b]);h.thumb.forEach(({b,q},j)=>{put(b,q,at);if(j<2)at=xf(Q[b],fig.skel.J[h.thumb[j+1].b])})};
// a part of it on a bone of its own: as the rest of it stands, and turned by R about the place c, seen from it at rest
const hinge=(fig,Q,name,R,c)=>{const D=Q[fig.deck],B=Q[fig.bone(name)];for(let i=0;i<7;i++)B[i]=D[i];if(R){const P=xf(D,c),q=[D[0],D[1],D[2],D[3]];about(B,qm(qm(q,R),[q[0],-q[1],-q[2],-q[3]]),P,P)}};
// what is on top of that: the cushion gives, and his hands lie at its bars. when he strikes at somebody that one lets go
const NOSE=[0,.10,-.12],TAIL=[0,-.14,-.12];
export function move(fig,Q,v){const L=v?.life,j=L?.jab,lean=v?.fall?0:(v?.lean||0)*TILT,up=.17*abs(sin(lean));
  // over on one side its edge would go down into the snow: it is soft, so it gives there by half, and the rest lifts him
  if(up>1e-4)for(const q of Q)q[6]+=up;
  const z=v?.fall?0:L?.d?.[2]||0,f=max(-.06,min(.09,-3.6*z+.02*abs(v?.lean||0)));hinge(fig,Q,'wheel_fl',spin([1,0,0],f),NOSE);hinge(fig,Q,'wheel_bl',spin([1,0,0],-.6*f),TAIL);for(const n of['wheel_fr','wheel_br'])hinge(fig,Q,n);
  /* how far his chest is up. flat he keeps his elbows low and out to the sides: pointing up they stood higher than his head, and that was all one saw of him from behind */const rise=sst(.20,.62,rotv(Q[fig.back[3][0]],[0,0,1])[2]),N=Q[fig.bone('wheel_fl')],w=v?.fall?0:j?1-sst(0,.14,j.t)*(1-sst(.7,1,j.t)):1,own=!j||v?.fall?[w,w]:[0,1].map(i=>j.q?.arm===1-i?1:w);
  if(!v?.fall)fig.arms.forEach((a,i)=>{const{c,d}=BARS[i],D=Q[fig.deck],P=xf(D,c),R=xf(N,c),k=.35;round(fig,Q,i,P.map((x,n)=>mix(x,R[n],k)),mul(rotv(D,d),-1),own[i],{pole:[(i?1:-1)*.95,mix(-.12,-.35,rise),mix(.02,.05,rise)],bend:mix(.42,.18,rise)})})}
// in a fall nobody turns its front and its tail any more
export const fell=(fig,Q)=>{for(const n of['wheel_fl','wheel_fr','wheel_bl','wheel_br'])hinge(fig,Q,n)};
// ---------- getting going: his toes dig in far out on both sides, and both legs, all but straight, sweep the snow back until they are together, as a frog's do. then they come up and go apart again. to draw them in there is no room: lying on his belly his knees would go down through the cushion, or out to the side farther than a hip turns. push.js keeps the time
export function pushing(fig,Q,K,lean){const w=shares(K),D=Q[fig.deck],x=K.x,go=K.road?x:1-sst(0,1,x),t=mix(-.915,-1.05,go),z=K.road?.022:.022+.075*sin(PI*min(1,x)),heel=mix(84,112,go),wide=mix(.56,.17,go),out=mix(22,4,go);
  fig.legs.forEach((g,i)=>{const o=i?1:-1,b=g.sole.find(k=>k!==g.ft),f=Q[g.ft],J=fig.skel.J[b],B=xf(f,J),q=qm([D[0],D[1],D[2],D[3]],qm(spin([0,0,1],PI-o*out*DEG),spin([1,0,0],heel*DEG))),R=between([1,0,0,0],qm(q,[f[0],-f[1],-f[2],-f[3]]),w.back),T=xf(D,[o*wide,t,z-UP]),to=B.map((p,k)=>mix(p,T[k],w.back));for(const k of g.sole)about(Q[k],R,B,to)});
  const on=K.road?mix(-1,1,sst(0,1,x)):mix(1,-1,sst(0,1,x));return{...w,arms:0,life:l=>({...l,d:[l.d[0],l.d[1]+.022*on*w.body,l.d[2]]})}}
