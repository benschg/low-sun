// The arms of somebody who brakes on the Freeskates. His hands go from the air to the road and back, from his back round to the front, and a fist goes out in between. Each of these is a place of its own in the figure (motion.js, v-skates-brake.js), and where one hands over to the other a hand would be somewhere else from one picture to the next, turned another way or with the elbow on its other side
// So while he brakes, and until he is out of it, hand and elbow hang on springs: they go where they are wanted, but as an arm does that weighs something. Where a hand lies still on the road the spring has nothing to do. What belongs to one rider is kept in his legs (Legs in v-skates.js), and it comes out the same at every picture rate
import {clamp,mix,sst,cross,nrm,sub,add,mul,dot} from './world.js';import {xf,qm,spin,rotv,part,len,about,between} from './motion.js';import {LIM,frames,qaxes,within} from './moves.js';
const{exp,atan2,hypot,min,max}=Math,back=q=>[q[0],-q[1],-q[2],-q[3]];
// how quickly they come after, radians a second: the hand and the way it is turned, in a punch, and the elbow round the line from shoulder to hand. LONG: how far an arm goes out straight as the hand leaves the road. COMES: as he begins to brake nothing holds them back yet: from his back the hand has to come round him, and on a spring it would go through him. so long after the key it begins, and so long after it has all of it, seconds. GOES: the same as he has let go and rolls on, before and after he leaves these poses: from there the hand goes to his back again
// BACK: how far an upper arm goes, degrees, as in LIM (moves.js), the left and the right one. from his back to where he balances with it the shortest way for a hand leads up behind his shoulder, farther than that turns
const BACK=[[42,150],[150,42]].map(y=>({x:[-59,169],y,z:1e9}));
const HAND=50,FIST=95,ELBOW=24,LONG=.96,COMES=[.12,.35],GOES=[.12,.08];
// a turn as an axis times an angle, and back
const log=q=>{const s=q[0]<0?-1:1,l=hypot(q[1],q[2],q[3]),a=2*atan2(l,s*q[0])*s;return l<1e-9?[0,0,0]:[q[1]/l*a,q[2]/l*a,q[3]/l*a]},turned=w=>{const l=hypot(...w);return l<1e-9?[1,0,0,0]:spin(mul(w,1/l),l)};
// dt later: how far it still is from where it is wanted (d), and how fast it goes (v). worked out exactly, so that no step is too long for it
const later=(d,v,w,dt)=>{const e=exp(-w*dt);return d.map((x,i)=>{const n=(v[i]+w*x)*dt;v[i]=(v[i]-w*n)*e;return(x+n)*e})};
export const arms=(fig,Q,v)=>{const L=v.life?.kick?.own?.legs;if(!L)return;const B=L.brake,A=L.arms??=[{},{}],dt=L.t-(L.armed??-9),held=v.fall?0:sst(0,.12,B.W)*(B.on?sst(...COMES,B.T):1-sst(B.plan.out.stay-GOES[0],B.plan.out.stay+GOES[1],B.T)),fresh=!(dt>=0&&dt<.2);L.armed=L.t;
  // the arm that strikes reaches past his head when he lies low, beyond where BACK ends, and there the way back to it leads round one side or the other: a hand went 80 cm from one picture to the next. so that waits until the fist is back
  const j=v.life.jab,fist=i=>j&&j.q?.arm===i?sst(0,.14,j.t)*(1-sst(.75,1,j.t)):0;
  fig.arms.forEach((a,i)=>{const o=A[i],k=o.k=max(held,min(sst(0,.12,B.W),(o.k||0)-dt*10)),h=Q[a.hand],S=xf(Q[a.up],a.S),W=xf(h,a.W),r=[h[0],h[1],h[2],h[3]],n=nrm(sub(W,S)),e=nrm(part(sub(xf(Q[a.up],a.E),S),n));
    if(fresh||!o.p){Object.assign(o,{p:W,S,r,e,v:[0,0,0],w:[0,0,0],u:[0]});return}
    // a hand in the air goes along with its shoulder, one on the road stays where it is
    const was=add(o.p,mul(sub(S,o.S),1-a.down)),wr=o.r,d=sub(was,W),t=log(qm(o.r,back(r))),f=mix(HAND,FIST,B.hit[i]);
    // round the line from shoulder to hand: from where the elbow is wanted to where it was
    const p0=part(o.e,n),s0=[atan2(dot(cross(e,p0),n),dot(e,p0))];
    if(dt>0){const D=later(d,o.v,f,dt),T=later(t,o.w,f,dt),s=later(s0,o.u,ELBOW,dt)[0];
      // k: as he rolls nothing holds them back. how fast they go is kept all the same, for the picture in which he begins to brake
      o.p=add(W,mul(D,k));o.r=qm(turned(mul(T,k)),r);o.s=s*k;
      if(k<1){const x=sub(o.p,was),y=log(qm(o.r,back(wr)));for(let j=0;j<3;j++){o.v[j]=mix(x[j]/dt,o.v[j],k);o.w[j]=mix(y[j]/dt,o.w[j],k)}o.u[0]*=k}}
    // as he gets up his shoulder draws the hand off the road before the arm is quite straight, or the elbow would snap to and fro
    if(k>0){const q=sub(o.p,S),l=len(q),f=a.down*(B.on?1:1-sst(0,.05,B.T)),hi=(a.A+a.B)*mix(LONG,1,f),x=l-hi+.03;if(x>0&&f<1)o.p=add(S,mul(q,mix(l,hi-.03*exp(-x/.03),k*(1-f))/l))}
    o.S=S;if(k>0){/* the whole arm turns round that line, so the upper arm goes along with its elbow */if(o.s){const R=spin(n,o.s);for(const b of[a.up,a.ut,a.lo,...a.lt.map(x=>x[0])])about(Q[b],R,S,S)}fig.reach(Q,a,o.p,o.r);
      // the hand comes after the forearm no later than a wrist bends
      const f=frames(fig).arms[i],H=qm(Q[a.hand],f.ha),E=xf(Q[a.up],a.E),F=sub(E,o.p),c=cross(nrm(sub(S,E)),nrm(F)),b=rotv(qm(Q[a.lo],f.fa),[1,0,0]),w=within(len(c)>.12?qaxes(F,mul(c,dot(c,b)<0?-1:1)):qm(Q[a.lo],f.fa),H,LIM.wrist);if(w!==H)fig.reach(Q,a,o.p,qm(w,back(f.ha)))
      {const C=qm(Q[frames(fig).che],frames(fig).t),H=qaxes(sub(S,xf(Q[a.up],a.E)),rotv(C,[1,0,0])),w=within(C,H,BACK[i]);if(w!==H){const on=k*(1-a.down)*(1-B.hit[i])*(1-fist(i)),R=between([1,0,0,0],qm(w,back(H)),on);for(const b of[a.up,a.ut,a.lo,...a.lt.map(x=>x[0]),a.hand,...(a.fingers||[])])about(Q[b],R,S,S)}}}
    {const S1=xf(Q[a.up],a.S),n1=nrm(sub(xf(Q[a.hand],a.W),S1));o.e=nrm(part(sub(xf(Q[a.up],a.E),S1),n1))}})};
