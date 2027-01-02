// What the air cushion (v-air.js) and the plastic bob (v-bob.js) have in common: a hand that closes round something firm, the order of the movements, which is that of the Davoser, and poses the other way round
import {xf,rotv,qm,arc,spin,hinged,part,between,about} from './motion.js';
import {holds} from './bar.js';
import {add,sub,mul,dot,nrm,cross} from './world.js';import {pictures} from './shapes.js';
// the numbers of a pose as in a mirror
export const mirrored=p=>{const o={...p},f=v=>[-v[0],v[1],-v[2],...v.slice(3)],k=v=>[-v[0],v[1],v[2]];o.front=f(p.rear);o.rear=f(p.front);o.kneeF=k(p.kneeR);o.kneeR=k(p.kneeF);o.hips=k(p.hips);for(const n of['pelvis','chest','head'])o[n]=[-p[n][0],p[n][1],-p[n][2]];o.board=[-p.board[0],p.board[1],-p.board[2],-p.board[3]];for(const n of['up','fore','palm','wrist','blade'])[o[n+'L'],o[n+'R']]=[p[n+'R'],p[n+'L']];return o};
// the movements, one after the other as v-davos.js has them, so that what it says of them holds here too (its mixes): LIE: faster, SIT: with more hold, HALF: between the two, BRAKE, RIGHT and LRIGHT: into a bend, and five for working while it stands across. each of these is there to the left as well
export const order=({LIE,HALF,SIT,BRAKE,RIGHT,LRIGHT,WORK,DEEP,STEM,STEMS,CATCH,ROUND})=>{const over=[[0,LIE],[1.15,LIE],[2.05,BRAKE],[2.34,BRAKE],[3.26,BRAKE]],still=P=>[[0,P],[5.2,P]],works=f=>[[0,WORK],[.6,WORK],[1.1,DEEP],[1.6,DEEP],[2.1,STEM],[2.7,STEMS],[3.1,CATCH],[3.7,CATCH],[4.3,ROUND],[5.2,ROUND]].map(([t,p])=>[t,f(p)]);
  return[over,over,[[0,LIE],[.2,LIE],[.65,HALF],[1.1,SIT],[3,SIT],[4.02,BRAKE],[5.1,BRAKE]],still(RIGHT),still(mirrored(RIGHT)),still(LRIGHT),still(mirrored(LRIGHT)),works(p=>p),works(mirrored)]};
// one hand round a bar, w: how much of it is there, 0 to 1. G: the middle of what it holds, D: which way that runs on the side of his little finger. the hand lies round it as the forearm comes: bend: how far it is raised against that, radians. pole: which way his elbow points
export const round=(fig,Q,i,G,D,w=1,{bend=.18,pole=null,times=4}={})=>{if(w<=.001)return;const a=fig.arms[i],h=holds(fig)[i],H=Q[a.hand],free=[H[0],H[1],H[2],H[3]],W0=xf(H,a.W);
  for(let k=0;k<times;k++){const S=xf(Q[a.up],a.S),E=xf(Q[a.up],a.E),W=xf(Q[a.hand],a.W),q=qm(spin(D,-bend*(i?-1:1)),hinged(h.bar,part(a.along,h.bar),D,part(sub(k?W:add(G,mul(nrm(sub(W,G)),.07)),E),D))),T=sub(G,rotv(q,sub(h.c,a.W))),to=W0.map((x,j)=>x+(T[j]-x)*w);let f=0;
    if(pole){const n0=nrm(sub(W,S)),n=nrm(sub(to,S)),e=part(rotv(arc(n0,n),part(sub(E,S),n0)),n),p=part(pole,n);f=w*Math.atan2(dot(cross(e,p),n),dot(e,p))}
    fig.reach(Q,a,to,between(free,q,w),f)}
  const H4=[H[0],H[1],H[2],H[3]],put=(b,r,at)=>{const J=fig.skel.J[b],o=Q[b],u=between([o[0],o[1],o[2],o[3]],qm(H4,r),w),t=rotv(u,J);for(let j=0;j<4;j++)o[j]=u[j];for(let j=0;j<3;j++)o[4+j]=at[j]-t[j]};
  h.fingers.forEach((f,k)=>{let r=[1,0,0,0],at=xf(H,f.p[0]);f.l.forEach((b,j)=>{r=qm(r,spin(h.ax,h.round[k][j]));put(b,r,at);at=xf(Q[b],f.p[j+1])})});
  let at=xf(H,fig.skel.J[h.thumb[0].b]);h.thumb.forEach(({b,q},j)=>{put(b,q,at);if(j<2)at=xf(Q[b],fig.skel.J[h.thumb[j+1].b])})};
// a part of it on a bone of its own: as the rest of it stands, and turned by R about the place c, seen from it at rest
export const hinge=(fig,Q,name,R,c)=>{const D=Q[fig.deck],B=Q[fig.bone(name)];for(let i=0;i<7;i++)B[i]=D[i];if(R){const P=xf(D,c),q=[D[0],D[1],D[2],D[3]];about(B,qm(qm(q,R),[q[0],-q[1],-q[2],-q[3]]),P,P)}};

// the soles of the winter boots are open along their middle, a slit of two centimetres. nobody sees it on one who sits or stands, but of one who lies on his belly the soles are what the camera has before it. so what he lies on brings a strip of rubber for each that closes it, on the bones of his feet. S: the shape it belongs to (shapes.js), mat: its material there
export const soles=(S,mat)=>{for(const[k,o]of[['l',1],['r',-1]]){S.on(p=>{const w=Math.min(1,Math.max(0,(-.115-p[1])/.026));return[['ball_'+k,w],['foot_'+k,1-w]]});S.body(()=>{const n=10,M=5;S.sheet(mat,n,M,(i,j)=>{const y=-.194+i/(n-1)*.228,e=i===0||i===n-1?.6:1,x=[-1,1,1,-1,-1][j],z=[-.0128,-.0128,-.006,-.006,-.0128][j];return[[o*(.1988+x*.0112*e),y,z],j/(M-1),i/(n-1)]});for(const i of[0,n-1]){const y=-.194+i/(n-1)*.228;S.face(mat,[[-1,-.0128],[1,-.0128],[1,-.006],[-1,-.006]].map(([x,z])=>[o*(.1988+x*.0112*.6),y,z]),q=>[q/3,.5],[0,(i?1:-1)*o,0])}})}S.on('deck')};

// one shape in several colours: built(mats) makes it, inks: what it is painted with for each rider, one function each. the shape is the same for all and made once
export const painter=(built,inks)=>{let once=null;const mats=[],kept=[],of=k=>mats[k]??=inks[k]();return(tint=0)=>{const k=tint%inks.length;once??=built(of(0));return{...once,m:{...once.m,paint:s=>(kept[k]??={})[s]??=pictures(of(k),s)}}}};
