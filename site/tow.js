// A lift behind a pickup, where the road climbs or runs flat: he takes hold of its tailgate and lets himself be drawn along. Knows the road, the cars and the riders, nothing of graphics.
// RUN.TOW: the stretches, [from, to]: a pickup waits at the right edge at the first metre and blinks. when somebody comes it pulls out and drives a little slower than he does, until he has hold of it, then it takes him to the second one. there he is let go, and it makes room
// the car in the plan of a ride is {tow:1, at, to}. in the traffic (q): wait: it stands, gone: nobody gets hold of it any more, edge: how far over at the edge of the road it is, 0 to 1
import {profile,RUN,halfAt,clamp,mix,place,crown,cross,nrm,sub,add,mul,dot} from './world.js';
import {project} from './lane.js';import {roomAt} from './life.js';import {KINDS} from './kinds.js';
const {abs,min,max,sin,cos,exp,PI}=Math;
// SPEED: how fast it goes with somebody behind it where the road is open, m/s: 80 km/h. before a bend it slows down like any car (TOWS in drive.js). PULL: how hard it picks up speed with him, m/s2. BACK: how far behind its middle he stands. RAIL: the upper edge of the tailgate, behind its middle and over the road (pickup.js)
const K=KINDS[2],SPEED=22.3,PULL=2,BACK=K.long+.54,RAIL=[-2.473,1.118];
// UNDER: whose vehicle reaches farther ahead of him than this (size.long in vehicles.js) stands that much farther back: its front wheel comes to stand under the edge of the bumper, not in it. he then reaches forward for the tailgate
const UNDER=.583,behind=g=>BACK+max(0,(g.vehicle?.size.long?.[1]||0)-UNDER);
// REACH: from so far behind his place he gets hold of it, that far to the side, and with so much difference in speed at most. SOFT: who rolls up to it no faster than that has hold of it without a key
const REACH=[4.6,1.5,6.5],SOFT=4.5,BUMP=6,SIDE=.40,WIDE=.60,PLACE=.72;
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
// puts them into the cars of a ride at every such place, and takes out who else would drive down there. people: how many ride who may hold on. one alone gets one. in a race there is one more for everybody, and comes() says whether it is needed: a second one a little farther on, and later ones where nobody sees them come. race: whether anybody else rides along
const COLS=[COL,[.030,.070,.125],[.20,.040,.025],[.30,.27,.20]];
export const tows=(cars,on,people=1,race=0)=>{const T=on?all():[];if(!T.length)return cars;
  return[...cars.filter(c=>!(c.dir>0&&here(T,c.hunt??c.at,200,300))),...T.flatMap(([from,to])=>Array.from({length:people},(_,k)=>({tow:1,at:from,from,to,nr:k,race,dir:1,v:0,kind:2,col:COLS[k%COLS.length]})))].sort((a,b)=>a.at-b.at)};
export const waits=(id,c,s=c.at)=>({id,s,v:0,dir:1,kind:2,col:c.col,seen:0,tow:c,wait:1,edge:1,blink:0,out:c.nr?1:0,u:c.nr?halfAt(s)+VERGE:undefined});
const takes=r=>!r.boss&&!r.bot&&!r.crash&&!r.done&&!r.aside_;
export const holds=(q,folk)=>folk.filter(r=>r.tow?.q===q);
// riders who come close behind each other, no more than LINK metres from one to the next, are one group and share one. who is to have which: the first group the first one it comes to, the next group the next one. one beside the road that would pull out right in front of him is not for him any more
const LINK=20,FAR=170,MOST=4;
const groups=folk=>folk.filter(r=>takes(r)&&!r.tow).sort((a,b)=>b.s-a.s).reduce((l,r)=>{const g=l.at(-1);g&&g.at(-1).s-r.s<LINK?g.push(r):l.push([r]);return l},[]);
const rolls=(q,folk,r)=>q.tow.race&&q.on>0&&q.on<WAIT&&q.team?.includes(r)&&holds(q,folk).length<MOST;
const shares=(list,folk)=>{const T=list.filter(q=>q.tow&&!q.gone&&!holds(q,folk).length).sort((a,b)=>a.s-b.s),o=new Map();
  for(const g of groups(folk)){const q=T.find(q=>!o.has(q)&&q.s-g[0].s>BACK-.6+(q.wait&&q.out?1.1*g[0].v:0)&&q.s-g[0].s<FAR);if(q)o.set(q,g)}return o};
// where another one may stand, in a race: nobody may see how it gets there, so it is OUT metres ahead of everybody who looks that way, and as long as there is enough of the stretch left. nothing if none is needed now
// the second one stands there from the beginning if somebody follows farther back. they all wait beside the road, where the verge is level and has room, so that the others get past them
// NEXT: how far on the second one is at least. VERGE: how far beside the edge of the road the middle of it stands
const OUT=120,LEFT=90,NEXT=24,CROWD=100,VERGE=.75,ROOM=2.25;
const free=(s,c)=>{for(let x=s;x<c.to-LEFT;x+=2){let ok=true;for(let y=-4;y<=4&&ok;y+=2)ok=roomAt(x+y,1)>=ROOM;if(ok)return x}return null};
export const comes=(c,folk,list)=>{if(!c.race||!c.nr)return null;const seen=s=>folk.some(r=>!r.done&&r.s<s+12&&s-r.s<OUT),G=groups(folk);if(!G.length)return null;
  // not before the first one stands there
  if(!list.some(q=>q.tow?.to===c.to)&&!folk.some(r=>r.s>c.from))return null;
  if(list.some(q=>q.tow?.to===c.to&&q.wait&&!q.tow.nr)){const s=c.nr===1&&G.length>1?free(c.from+NEXT,c):null;return s&&!seen(s)&&s-G[0][0].s<270?s:null}
  // who is about to reach one that rolls slowly for him has his
  const has=shares(list,folk),got=new Set([...has.values()].flat()),near=r=>list.some(q=>q.tow&&!q.gone&&q.s>r.s&&q.s-r.s<BACK+LINK+4&&rolls(q,folk,r)),R=G.flat().filter(r=>!got.has(r)&&!near(r)&&r.s<c.to-LEFT-OUT);if(!R.length)return null;
  // never more than two that stand, and no third within CROWD metres: no more than three cars are drawn at a time (main.js)
  if(list.filter(q=>q.tow&&q.wait).length>1)return null;
  // one that stands already is for the next who comes
  if(list.some(q=>q.tow?.to===c.to&&q.wait&&!has.has(q)&&R.some(r=>r.s<q.s-BACK)))return null;
  let s=c.from;for(const x of[...folk.filter(r=>!r.done).map(r=>[r.s,OUT,12]),...list.filter(q=>q.dir>0).map(q=>[q.s,20,20])].sort((a,b)=>a[0]-b[0]))if(x[0]<s+x[2]&&s-x[0]<x[1])s=x[0]+x[1];
  s=free(s,c);return s!==null&&!seen(s)&&list.filter(q=>q.tow&&abs(q.s-s)<CROWD).length<2&&!list.some(q=>q.dir>0&&abs(q.s-s)<14)&&R.some(r=>r.s<s&&s-r.s<330)?s:null};
// how fast it draws him in a race: who is in front LEAD, m/s, 65 km/h, the last one SPEED, and those between them something between (late: 0 to 1). it picks up speed harder for them, too. two who share one: the middle of what each would get
const LEAD=18,WAIT=6;
const late=(q,mine,folk)=>{const R=folk.filter(r=>!r.done),n=R.length-1;return!q.tow.race?0:n<1?1:mine.reduce((t,r)=>t+R.filter(o=>o.s>r.s+(mine.includes(o)?1e9:0)).length/n,0)/mine.length};
// whether somebody else is just going past
const others=(q,folk,list,near)=>folk.some(r=>!q.team.includes(r)&&!r.done&&r.s<near.s+40&&r.s>near.s-1&&q.s-r.s>-6)||list.some(o=>o!==q&&o.dir>0&&!o.parked&&!o.out&&q.s-o.s>-9&&q.s-o.s<12+1.5*o.v&&o.s>near.s);
// how fast it would like to go. folk: everybody who rides, list: all cars
export const pace=(q,folk,dt,list=[q])=>{const c=q.tow,mine=holds(q,folk);
  let want=0,aside=0;if(q.s>c.to)q.gone=1;
  // who has just let go is right behind its tailgate, and may go on holding the key that makes him fast: it draws away from him first. so it does when the ride is over, and only when there is room between them does it go over to the edge and slow down
  const after=folk.filter(r=>!r.done&&!r.crash&&q.s-r.s>0&&q.s-r.s<AWAY[0]&&abs(r.u-q.u)<K.half+.9).sort((a,b)=>b.s-a.s)[0];if(q.free>0)q.free-=dt;if(q.gone&&!after)q.off=1;q.flees=q.gone&&after&&!q.off;
  // not in the way of the next one that comes down with somebody
  if(q.gone)want=after&&!q.off?clamp(after.v+AWAY[1],14,AWAY[2]):list.some(o=>o!==q&&o.tow&&!o.gone&&o.s<q.s&&q.s-o.s<260&&holds(o,folk).length)?17:6;
  else if(q.free>0&&after&&!mine.length)want=clamp(after.v+AWAY[1],14,AWAY[2]);
  else if(mine.length){q.wait=0;q.on=(q.on||0)+dt;const l=late(q,mine,folk);want=min(c.race?mix(LEAD,SPEED,l):SPEED,q.v+PULL*(1+.6*l)*dt);
    // there is a place left, and somebody of the same group is about to take it: it waits for him, but not for longer than WAIT seconds
    if(c.race&&mine.length<MOST&&q.on<WAIT){const r=folk.filter(r=>takes(r)&&!r.tow&&r.freed!==q&&q.team?.includes(r)&&q.s-r.s>BACK-.6&&q.s-r.s<BACK+LINK+4).sort((a,b)=>a.s-b.s)[0];if(r)want=min(want,max(4,r.v-clamp(.4*(q.s-r.s-BACK),1,4.2)))}}
  else{const team=shares(list,folk).get(q),near=team?.[0];if(team)q.team=team;q.on=0;q.calls=!c.race||!!near;
    if(!near){const by=folk.some(r=>takes(r)&&r.s>q.s-BACK);
      // in a race one that nobody wanted makes room for the next
      if(c.race&&!q.wait&&by)q.gone=1;
      if(q.wait||!by)want=0;else want=5;if(q.v<.3&&!want)q.wait=1}
    else{const d=q.s-near.s-BACK,past=(q.out?(q.l??0)-near.u:abs(near.u-q.u))>K.half+.35&&d<16||d<9&&near.vu<-.8;
      if(q.wait&&(d>near.v**2/7.4+(q.out?12:4)||q.out&&others(q,folk,list,near)))want=0;
      // who swings out wants to get past, and does: it keeps to the edge, or goes back there
      else{q.wait=0;aside=past;want=past?max(2,near.v-4.5):clamp(near.v-clamp(.45*d,1,4.2),2,SPEED+3)}}}
  // and while somebody is beside it it does not move over. what stands beside the road is passed with room to spare, for up to four hang behind it
  if(!mine.length&&folk.some(r=>!r.done&&!r.crash&&abs(q.s-r.s)<K.long+2.5&&abs(r.u-q.u)>K.half+.2))aside=1;
  let by=0;if(mine.length)for(const o of list)if(o.out&&o.edge>.5&&o.s-q.s>-9&&o.s-q.s<14+1.5*q.v)by=max(by,(q.l??0)-(o.u-2.5));q.by=(q.by||0)+clamp(by-(q.by||0),-.6*dt,.6*dt);
  const e=q.wait||q.off||aside?1:0;q.edge=clamp((q.edge||0)+clamp(e-(q.edge||0),-dt/1.8,dt/2.5),0,1);return want};
// the lamps of one that waits go on and off, if it is the turn of this one
export const blinks=(q,dt)=>{if(!q.wait||!q.calls){q.lit=min(q.lit||0,.05);return}q.blink=(q.blink+dt)%.9;q.lit=q.blink<.45?.05:0};
// how far from the middle of the road it drives, where l would be its lane
export const beside=(q,l,s)=>{const e=q.edge;q.l=l;l-=q.by||0;return e?mix(l,q.out&&!q.gone?halfAt(s)+VERGE:max(l,halfAt(s)-K.half-.10),e*e*(3-2*e)):l};
// what is under it: beside the asphalt the ground
export const under=q=>q.out&&q.edge?profile(q.s,q.u):crown(q.u);
// ---------- the truck as it stands in the world, as the shaders draw it (carW): its middle on the road, ahead, to the right, up
const body=(P,q)=>{const p=P.at(q.s),h=p.h+(q.yaw||0),r=[cos(h),-sin(h),0],f=nrm([sin(h),cos(h),-(p.g+(q.dip||0))]);return{h,r,f,up:cross(r,f),P:place(P,q.s,q.u,under(q))}},
  at=(b,x,y,z)=>add(b.P,add(mul(b.r,x),add(mul(b.f,y),mul(b.up,z))));
// his place behind it, x to the right of its middle, as metres of the road
const stands=(P,q,x,back)=>{const b=body(P,q),p=at(b,x,-back,0),[s,u]=project(P,p[0],p[1],q.s-back);return{s,u,h:b.h}};
// ---------- one rider and the truck he holds on to
export class Tow{
  // x: where along the tailgate. ds, du: how far he is from that place yet, vs, vu: how fast that changes
  constructor(g,q,x){this.q=q;this.x=x;this.t=0;this.w=0;const S=stands(g.path,q,x,behind(g));this.ds=min(g.s-S.s,.3);this.du=g.u-S.u;this.vs=g.v-q.v;this.vu=g.vu;this.kick=1}
  // his place if others hang there too: [the middle of it, how far he can go to either side]. two have a half each, more of them stand PLACE metres apart, in the order in which they came up from left to right
  share(g){const l=g.others.filter(r=>r.tow?.q===this.q);if(!l.length)return[0,WIDE];const k=l.filter(r=>r.tow.x<this.x||r.tow.x===this.x&&r.no<g.no).length,n=l.length;return n===1?[k?.47:-.47,.13]:[(k-n/2)*PLACE,.04]}
  // dt later: where he is, how fast, and which way he points
  step(g,dt,steer){this.t+=dt;const[m,w]=this.share(g),q=this.q,x=clamp(this.x+steer*.9*dt,m-w,m+w);this.x+=clamp(x-this.x,-1.2*dt,1.2*dt);
    // he pulls himself up to it, and the arm gives as he gets there
    const pull=(d,v,w)=>{const a=(this[v]+w*this[d])*dt,e=exp(-w*dt),n=(this[d]+a)*e;this[v]=(this[v]-w*a)*e;this[d]=n};pull('ds','vs',3.4);pull('du','vu',3.8);if(this.ds>.05&&this.vs>0)this.vs*=exp(-30*dt);
    // how firm his hand is on it: not before it is within reach of his arm
    const near=1-clamp((abs(this.ds)+.8*abs(this.du)-.12)/.45,0,1);this.w+=(near-this.w)*(1-exp(-dt*9));
    const S=stands(g.path,q,this.x,behind(g));return{s:S.s+this.ds,u:S.u+this.du,v:max(1,q.v+this.vs),h:S.h}}
  // where the hand lies, in the world: on the steel edge, a little to the side of his feet
  hand(g){return at(body(g.path,this.q),clamp(this.x,-.84,.84),...RAIL)}
}
// ---------- which one he could take hold of now, and which one he could ask for
export const within=(g,gentle)=>{if(!takes(g)||g.tow)return null;for(const q of g.traffic.list){if(!q.tow||q.gone||gentle&&q===g.freed)continue;const d=q.s-g.s-behind(g),du=abs(q.u-g.u),w=g.v-q.v;
    if(gentle?d<.30&&d>-.6&&du<K.half+.27&&w>-1&&w<SOFT:d<REACH[0]&&d>-.45&&du<REACH[1]&&abs(w)<REACH[2]){const h=(g.others||[]).filter(r=>r.tow?.q===q);if(h.length<MOST)return[q,h.length===1?h[0].tow.x+(g.u-q.u<h[0].tow.x?-.5:.5):h.length?clamp(g.u-q.u,-1.2,1.2):clamp(g.u-q.u,-SIDE,SIDE)]}}return null};
// the one that sets out for him comes first
export const hail=g=>takes(g)&&!g.tow&&g.traffic.list.filter(q=>q.tow&&!q.gone&&q.s-g.s>BACK-.6&&q.s-g.s<BACK+HAIL[0]).sort((a,b)=>(a.wait||0)-(b.wait||0)||a.s-b.s)[0]||null;
// what the key for the punch does now, for the button on the glass
// so near that the key means the tailgate, whoever rides beside him
export const nears=g=>{const q=hail(g);return!!q&&!q.wait&&q.s-g.s<BACK+12};
export const word=g=>{if(g.tow)return'Let go';const q=hail(g);return q&&!q.wait?'Hold on':'Punch'};
// who rolls against its tailgate from behind, no faster than that, catches himself with his hands and goes on as fast as it does. faster than that it is a car like any other
export const leans=(q,g)=>{if(!q.tow||g.v-q.v>BUMP||q.s-g.s<K.long-.5)return false;g.s=min(g.s,q.s-K.long-.27);if(g.v>q.v){if(g.v-q.v>1.5)g.hit=max(g.hit||0,.12);g.v=max(1,q.v)}return true};
export const PATIENT=HAIL[1];
// the place of his hand as his own bones know it. r: Ride.root(), turned: goofy, where all is a mirror image
export const inOwn=(p,r,turned)=>{const d=sub(p,r.P);return[dot(d,r.r)*(turned?-1:1),dot(d,r.f),dot(d,r.up)]};
