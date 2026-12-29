// A lift behind a pickup, where the road climbs or runs flat: he takes hold of its tailgate and lets himself be drawn along. Knows the road, the cars and the riders, nothing of graphics.
// RUN.TOW: the stretches, [from, to]: a pickup waits at the right edge at the first metre and blinks. when somebody comes it pulls out and drives a little slower than he does, until he has hold of it, then it takes him to the second one. there he is let go, and it makes room
// the car in the plan of a ride is {tow:1, at, to}. in the traffic (q): wait: it stands, gone: nobody gets hold of it any more, edge: how far over at the edge of the road it is, 0 to 1
import {RUN,halfAt,clamp,mix,place,crown,cross,nrm,sub,add,mul,dot} from './world.js';
import {project} from './lane.js';import {KINDS} from './kinds.js';
const {abs,min,max,sin,cos,exp,PI}=Math;
// SPEED: how fast it goes with somebody behind it where the road is open, m/s: 80 km/h. before a bend it slows down like any car (TOWS in drive.js). PULL: how hard it picks up speed with him, m/s2. BACK: how far behind its middle he stands. RAIL: the upper edge of the tailgate, behind its middle and over the road (pickup.js)
const K=KINDS[2],SPEED=22.3,PULL=2,BACK=K.long+.54,RAIL=[-2.473,1.118];
// REACH: from so far behind his place he gets hold of it, that far to the side, and with so much difference in speed at most. SOFT: who rolls up to it no faster than that has hold of it without a key
const REACH=[4.6,1.5,6.5],SOFT=4.5,BUMP=6,SIDE=.40,WIDE=.60;
// HAIL: from how far off somebody can say that he wants to, and for how long that holds, s
const HAIL=[26,1.6];
// AWAY: how far it draws away from who has let go, how much faster than he is, and how fast at most, m/s. FREE: for how long, if he lets go on the way, s
const AWAY=[32,3.5,25];export const FREE=5;
const COL=[.045,.095,.060];
// a short ride has only those that lie wholly on it (parts.js)
const all=()=>(RUN.TOW||[]).filter(([a,b])=>a>RUN.START[0]+120&&b<(RUN.STOP??1e9)-120);
const here=(l,s,a,b)=>l.some(([from,to])=>s>from-a&&s<to+b);
// where nothing else is to happen: for people on foot and animals
export const calm=on=>on?all().map(([a,b])=>[a-60,b+60]):[];
// puts one into the cars of a ride at every such place, and takes out who else would drive down there. one alone, also for four riders: a second one that waits behind it stands in the way of whoever wants the first
export const tows=(cars,on)=>{const T=on?all():[];if(!T.length)return cars;return[...cars.filter(c=>!(c.dir>0&&here(T,c.hunt??c.at,200,300))),...T.map(([from,to])=>({tow:1,at:from,to,dir:1,v:0,kind:2,col:COL}))].sort((a,b)=>a.at-b.at)};
export const waits=(id,c)=>({id,s:c.at,v:0,dir:1,kind:2,col:c.col,seen:0,tow:c,wait:1,edge:1,blink:0});
const takes=r=>!r.boss&&!r.bot&&!r.crash&&!r.done&&!r.aside_;
export const holds=(q,folk)=>folk.filter(r=>r.tow?.q===q);
// how fast it would like to go. folk: everybody who rides
export const pace=(q,folk,dt)=>{const c=q.tow,mine=holds(q,folk);
  let want=0,aside=0;if(q.s>c.to)q.gone=1;
  // who has just let go is right behind its tailgate, and may go on holding the key that makes him fast: it draws away from him first. so it does when the ride is over, and only when there is room between them does it go over to the edge and slow down
  const after=folk.filter(r=>!r.done&&!r.crash&&q.s-r.s>0&&q.s-r.s<AWAY[0]&&abs(r.u-q.u)<K.half+.9).sort((a,b)=>b.s-a.s)[0];if(q.free>0)q.free-=dt;if(q.gone&&!after)q.off=1;
  if(q.gone)want=after&&!q.off?clamp(after.v+AWAY[1],14,AWAY[2]):6;
  else if(q.free>0&&after&&!mine.length)want=clamp(after.v+AWAY[1],14,AWAY[2]);
  else if(mine.length){q.wait=0;want=min(SPEED,q.v+PULL*dt)}
  else{const near=folk.filter(r=>takes(r)&&!r.tow&&q.s-r.s>BACK-.6&&q.s-r.s<170).sort((a,b)=>b.s-a.s)[0];
    if(!near){if(q.wait||!folk.some(r=>takes(r)&&r.s>q.s-BACK))want=0;else want=5;if(q.v<.3&&!want)q.wait=1}
    else{const d=q.s-near.s-BACK,past=abs(near.u-q.u)>K.half+.35&&d<16||d<9&&near.vu<-.8;
      if(q.wait&&d>near.v**2/7.4+4)want=0;
      // who swings out wants to get past, and does: it keeps to the edge, or goes back there
      else{q.wait=0;aside=past;want=past?max(2,near.v-4.5):clamp(near.v-clamp(.45*d,1,4.2),2,SPEED+3)}}}
  // and while somebody is beside it it does not move over
  if(!mine.length&&folk.some(r=>!r.done&&!r.crash&&abs(q.s-r.s)<K.long+2.5&&abs(r.u-q.u)>K.half+.2))aside=1;
  const e=q.wait||q.off||aside?1:0;q.edge=clamp((q.edge||0)+clamp(e-(q.edge||0),-dt/1.8,dt/2.5),0,1);return want};
// the lamps of one that waits go on and off
export const blinks=(q,dt)=>{if(!q.wait)return;q.blink=(q.blink+dt)%.9;q.lit=q.blink<.45?.05:0};
// how far from the middle of the road it drives, where l would be its lane
export const beside=(q,l,s)=>{const e=q.edge;return e?mix(l,max(l,halfAt(s)-K.half-.10),e*e*(3-2*e)):l};
// ---------- the truck as it stands in the world, as the shaders draw it (carW): its middle on the road, ahead, to the right, up
const body=(P,q)=>{const p=P.at(q.s),h=p.h+(q.yaw||0),r=[cos(h),-sin(h),0],f=nrm([sin(h),cos(h),-(p.g+(q.dip||0))]);return{h,r,f,up:cross(r,f),P:place(P,q.s,q.u,crown(q.u))}},
  at=(b,x,y,z)=>add(b.P,add(mul(b.r,x),add(mul(b.f,y),mul(b.up,z))));
// his place behind it, x to the right of its middle, as metres of the road
const stands=(P,q,x)=>{const b=body(P,q),p=at(b,x,-BACK,0),[s,u]=project(P,p[0],p[1],q.s-BACK);return{s,u,h:b.h}};
// ---------- one rider and the truck he holds on to
export class Tow{
  // x: where along the tailgate. ds, du: how far he is from that place yet, vs, vu: how fast that changes
  constructor(g,q,x){this.q=q;this.x=x;this.t=0;this.w=0;const S=stands(g.path,q,x);this.ds=min(g.s-S.s,.3);this.du=g.u-S.u;this.vs=g.v-q.v;this.vu=g.vu;this.kick=1}
  // which half of it is his if somebody else hangs there too
  share(g){const o=g.others.find(r=>r.tow?.q===this.q);return o?(this.x>=o.tow.x?1:-1):0}
  // dt later: where he is, how fast, and which way he points
  step(g,dt,steer){this.t+=dt;const o=this.share(g),q=this.q;let x=this.x+steer*.9*dt;x=o?o*clamp(o*x,SIDE-.06,WIDE):clamp(x,-WIDE,WIDE);this.x=o&&abs(x-this.x)>1.2*dt?this.x+Math.sign(x-this.x)*1.2*dt:x;
    // he pulls himself up to it, and the arm gives as he gets there
    const pull=(d,v,w)=>{const a=(this[v]+w*this[d])*dt,e=exp(-w*dt),n=(this[d]+a)*e;this[v]=(this[v]-w*a)*e;this[d]=n};pull('ds','vs',3.4);pull('du','vu',3.8);if(this.ds>.05&&this.vs>0)this.vs*=exp(-30*dt);
    // how firm his hand is on it: not before it is within reach of his arm
    const near=1-clamp((abs(this.ds)+.8*abs(this.du)-.12)/.45,0,1);this.w+=(near-this.w)*(1-exp(-dt*9));
    const S=stands(g.path,q,this.x);return{s:S.s+this.ds,u:S.u+this.du,v:max(1,q.v+this.vs),h:S.h}}
  // where the hand lies, in the world: on the steel edge, a little to the side of his feet
  hand(g){return at(body(g.path,this.q),clamp(this.x,-.62,.62),...RAIL)}
}
// ---------- which one he could take hold of now, and which one he could ask for
export const within=(g,gentle)=>{if(!takes(g)||g.tow)return null;for(const q of g.traffic.list){if(!q.tow||q.gone||gentle&&q===g.freed)continue;const d=q.s-g.s-BACK,du=abs(q.u-g.u),w=g.v-q.v;
    if(gentle?d<.30&&d>-.6&&du<K.half+.27&&w>-1&&w<SOFT:d<REACH[0]&&d>-.45&&du<REACH[1]&&abs(w)<REACH[2]){const h=(g.others||[]).filter(r=>r.tow?.q===q);if(h.length<2)return[q,h.length?-Math.sign(h[0].tow.x||-1)*SIDE:clamp(g.u-q.u,-SIDE,SIDE)]}}return null};
export const hail=g=>takes(g)&&!g.tow&&g.traffic.list.find(q=>q.tow&&!q.gone&&q.s-g.s>BACK-.6&&q.s-g.s<BACK+HAIL[0])||null;
// what the key for the punch does now, for the button on the glass
export const word=g=>{if(g.tow)return'Let go';const q=hail(g);return q&&!q.wait?'Hold on':'Punch'};
// who rolls against its tailgate from behind, no faster than that, catches himself with his hands and goes on as fast as it does. faster than that it is a car like any other
export const leans=(q,g)=>{if(!q.tow||g.v-q.v>BUMP||q.s-g.s<K.long-.5)return false;g.s=min(g.s,q.s-K.long-.27);if(g.v>q.v){if(g.v-q.v>1.5)g.hit=max(g.hit||0,.12);g.v=max(1,q.v)}return true};
export const PATIENT=HAIL[1];
// the place of his hand as his own bones know it. r: Ride.root(), turned: goofy, where all is a mirror image
export const inOwn=(p,r,turned)=>{const d=sub(p,r.P);return[dot(d,r.r)*(turned?-1:1),dot(d,r.f),dot(d,r.up)]};
