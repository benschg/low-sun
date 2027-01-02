// The ride: how the board moves, which way the rider throws it, and where the camera flies. Knows nothing about the graphics card.
import {laneOf,project} from './lane.js';
import {along,back_,RUN,Path,RHW,halfAt,FINISH,PARK,profile,clamp,mix,sst,place,crown,cross,nrm,sub,add,mul,dot} from './world.js';
import {over,lift,bound,reach,widthOf,sunk} from './sides.js';import {inWay,open,at} from './walls.js';
import {Rocks,Cones,dice} from './rocks.js';import {Life,company} from './life.js';import {go,lineAt,cutAt,until,whence,hits,across,kindOf,passes,kinds as kindsOf,more,colour} from './drive.js';import {sets,gone,hoots,bumps,convoys,yields} from './rush.js';import {steps} from './passing.js';
import {digs,wary} from './digs.js';import {Feel,STYLES,drift} from './motion.js';import {Push,shares} from './push.js';import {Pump} from './pump.js';import {goofy,build,vehicle} from './looks.js';import {STRONG,named} from './builds.js';import {mount,riding,here,plainOf} from './vehicles.js';import {winter} from './season.js';import {LASTS} from './lasts.js';import * as DRIFT from './drift.js';import {Rest,around,leave} from './rest.js';import {FREE,under,leans,comes,nears,Tow,tows,calm,waits,pace as drawn,blinks,within,hail,PATIENT,inOwn} from './tow.js';
const {sin,cos,abs,sign,min,max,sqrt,atan2,round,PI}=Math;
const G=9.81;
// how much of the slope pulls at whoever rides: more than it does in truth, so that a road of a few in a hundred is a ride. RUN.PULL: so much on this road, and then CLIMB where it goes uphill
const steep=g=>RUN.PULL?g<0?RUN.CLIMB??1:RUN.PULL:2.9;
// what belongs to one road comes out of its run file (what each of these is for is told in k2/RUNS.md). begin() fills them, and everybody else holds on to them
export const START=[],CARS=[],MEET=[],PAIRS=[],EVENTS={},FLOCKS=[],OPENING={},FLY=[];
export const begin=r=>{winter(r.SNOW);for(const[t,n]of[[START,r.START],[CARS,r.CARS],[MEET,r.MEET],[PAIRS,r.PAIRS],[FLOCKS,r.FLOCKS],[FLY,r.FLY]])t.splice(0,t.length,...(n||[]));for(const k of['rocks','works','slow','queue'])EVENTS[k]=r.EVENTS?.[k]||[];Object.assign(OPENING,r.OPENING)};
if(RUN)begin(RUN);
export const wob=(t,seed,f)=>{let r=0;for(let k=0;k<4;k++){const a=sin(seed*12.9898+k*78.233)*43758.5453,h=a-Math.floor(a);r+=sin(6.283*(f*(.6+.8*h)*t+h*7.1))*(.5+h)}return r/4};
// how rough the road is at its step number i, 0 to 1: the knocks in the camera and in the gamepad (rumble.js)
export const rough=i=>{const a=sin(i*91.7)*43758.5453;return a-Math.floor(a)};
const ease=(x,to,rate,dt)=>to+(x-to)*Math.exp(-rate*dt);

// ---------- the rider's moves. every clip runs: tuck to 1.15 s, throw the board to 2.30, hold, let go from 3.35, back in the tuck by 4.75
const T0=1.15,HOLD0=2.34,HOLD1=3.26,OFF=3.38,HOME=4.66;
const outOf=t=>t<1.62?mix(4.75,4.12,(t-T0)/.47):t<1.98?mix(4.12,3.72,(t-1.62)/.36):mix(3.72,OFF,clamp((t-1.98)/.36,0,1));   // same pose on the way out
const backIn=t=>t<3.72?mix(HOLD0,1.98,clamp((t-OFF)/.34,0,1)):t<4.12?mix(1.98,1.62,(t-3.72)/.40):mix(1.62,T0,clamp((t-4.12)/.63,0,1));
// clip 2 is the way up on the board: out of the tuck from UP0 to UP1, upright with the arms to the wind until UP2, then the arms go wide, which is for the end of a ride
const UP0=.20,UP1=1.10,UP2=3.05,WIDE=4.02,END=5.1;
export class Moves{
  constructor(){this.idle=.2;this.uv=0;this.key=0;this.t=T0;this.clip=0;this.w=0;this.state='tuck';this.old=[];this.show=0;this.sv=0;this.up=0;this.look=0;this.lv=0;this.from=0;this.hold=1.4;this.sway=1;this.struck=false;this.seen={slide:1}}
  jump(t,fade=.13){this.old.unshift({t:this.t,clip:this.clip,w:1,fade});this.t=t} // what he was doing fades out in an eighth of a second, also when the next change comes sooner than that. straight into another slide it takes longer
  // the way up and down follows what the hands want with some weight: whoever eases off and tucks again ten times a second stays half folded and doesn't shake. on the way into a slide he comes from where he was, without getting up first
  // the wish itself takes an eighth of a second to go over: that makes the start soft, and lets him be quick after it. half way comes .16 s after the key
  // look: what is seen of it. it comes a little later and softer, with the weight of the arms. how he rides goes by up
  // who is thrown up out of the tuck by a shoulder comes up at the pace of his legs, not of a key: struck
  rise(up,dt){const w=this.struck?8:16,k=this.struck?.2:.12;this.key+=clamp(up-this.key,-dt/k,dt/k);this.uv+=(w*w*(this.key-this.up)-2*w*this.uv)*dt;this.up=clamp(this.up+this.uv*dt,0,1);if(this.up===0||this.up===1)this.uv=0;{const w=13;this.lv+=(w*w*(this.up-this.look)-2*w*this.lv)*dt;this.look=clamp(this.look+this.lv*dt,0,1)}return this.up}
  // slide: 0 none, 1 right (toes, right hand down), -1 left (heels, left hand down). up: 0 folded up in the tuck, 1 standing. wide: the ride is over
  // skid: how far a slide turns what he rides on (vehicles.js). 0: he brakes, see pull
  step(dt,slide,want_=0,wide=false,skid=1){const up=this.rise(this.state==='in'||this.state==='hold'?this.from:want_,dt);
    if(!wide)this.ran=this.sway;/* which way it went on the last picture of the ride */this.idle+=dt;this.hold+=wide&&this.hold<WIDE?dt*(this.hold<UP2?6:2.4):dt*this.sway;if(this.hold>(wide?END:UP2-.05))this.sway=-1;else if(this.hold<(wide?WIDE:UP1+.05))this.sway=1;if(!skid)return this.pull(dt,slide!==0);for(const o of this.old)o.w-=dt/o.fade;this.old=this.old.filter(o=>o.w>0);
    const want=slide!==0,clip=slide<0?1:0;
    if(want){
      if(this.state==='tuck'||(this.clip!==clip&&this.w<.02)){this.from=this.up;if(this.show>.02)this.jump(T0,.30);else{this.t=T0;this.old=[]}this.clip=clip;this.state='in';this.w=0}
      else if(this.clip!==clip){if(this.state==='in'||this.state==='hold'){this.jump(this.state==='in'?outOf(this.t):OFF);this.state='out'}this.t+=dt*.9}
      else if(this.state==='out'){this.jump(backIn(this.t));this.state='in'}
    }else if(this.state==='in'){this.jump(outOf(this.t));this.state='out'}
    else if(this.state==='hold'){this.jump(OFF);this.state='out'}
    if(this.state==='in'){this.w=min(1,this.w+dt/.17);this.t+=dt*mix(1.4,1.85,sst(1.3,1.75,this.t));if(this.t>=HOLD0){this.t=HOLD0;this.state='hold'}}
    else if(this.state==='hold'){this.w=1;this.t=clamp(this.t+(mix(HOLD0,HOLD1,.56+.30*drift(this.idle*.5,60))-this.t)*min(1,dt*2.4),HOLD0,HOLD1)} // deeper into it, and then to and fro without a beat
    else if(this.state==='out'){this.t+=dt*1.45;if(this.t>HOME)this.w=max(0,this.w-dt/.34);if(this.t>5.18)this.t=5.18;if(this.w<=0)this.state='tuck'}
    // how much of the slide is seen: the same to and fro as w, but with the weight of a body: from upright he doesn't drop any faster than he can fall. he comes back up without folding up first
    const on=this.state==='in'||this.state==='hold'||this.state==='out'&&this.t<=mix(HOME-.12,3.9,up),f=on?mix(17,14,up):mix(11,9.5,up),A=mix(66,46,up);this.sv+=clamp(f*f*((on?1:0)-this.show)-1.9*f*this.sv,-A,A)*dt;this.show=clamp(this.show+this.sv*dt,0,1);if(this.show===0&&this.sv<0||this.show===1&&this.sv>0)this.sv=0}
  // brakes in the place of a slide: nothing turns under him, so there is no way in and out that takes its time. he only gets into the posture for it (show), up out of the tuck if he was in it, and is out of it again as soon as he lets go
  pull(dt,on){this.state='tuck';this.w=this.clip=0;this.old=[];this.t=mix(HOLD0,HOLD1,.5+.5*drift(this.idle*.5,60));const f=on?13:9;this.sv+=(f*f*((on?1:0)-this.show)-1.9*f*this.sv)*dt;this.show=clamp(this.show+this.sv*dt,0,1);if(this.show===0&&this.sv<0||this.show===1&&this.sv>0)this.sv=0}
  get depth(){return this.state==='tuck'?0:this.w*(this.t<HOLD0?sst(1.35,2.25,this.t):this.t<=OFF?1:1-sst(OFF,4.1,this.t))} // 0 rolling, 1 fully sideways
  // goofy: he rides the other way round, and what is played is the mirror image: a slide to the right is the one to the left, turned over
  cursors(goofy){const a=[],q=this.idle*.92%2,i=.06+.98*(q<1?q:2-q),w=this.show*this.seen.slide,u=this.look,b=(1-w)*min(1,u/.10),h=b*clamp((u-.86)/.14,0,1),put=(clip,t,w)=>{if(w>1e-4)a.push({clip,t,w})};
    put(0,i,1-w-b);put(2,mix(UP0,UP1,u),b-h);put(2,this.hold,h);const side=c=>goofy?1-c.clip:c.clip;let l=w,c=this;for(const o of this.old){put(side(c),c.t,l*(1-o.w*o.w*(3-2*o.w)));l*=o.w*o.w*(3-2*o.w);c=o}put(side(c),c.t,l);return a}
}

// ---------- traffic. each car is timed so that it meets the rider at the same stretch of road every ride, however fast they come
// a slide let go of within TAP seconds was a tap. TIGHT: how hard it pulls the rider toward the hand that is down, m/s2
const TAP=.24,TIGHT=8;
// STOPS: what the wheels take away, m/s2: standing still and for every m/s. in a slide, and with brakes, which hold evenly from any speed down to a walk. WALK: slower than that they are let go of
const STOPS=[[1.2,.30],[5.4,.11]],WALK=3.6,stops=(v,skid)=>{const[a,b]=STOPS[skid?0:1],k=a+b*v;return skid>0&&skid<1?mix(STOPS[1][0]+STOPS[1][1]*v,k,skid):k};
// SWAY: whoever has been struck: how hard it pulls him on the way he was pushed, m/s2, the share of the wheels' hold it takes, and what it brakes for each m/s
const SWAY=[2.6,.25,.09];
// how much the wind holds him back, standing and in the tuck
const DRAG=[.0068,.0028];
// how hard the wheels hold before the rider is carried outward, m/s2: upright, and folded up, where there is no room to lean. LETGO: folded up they let go when the bend asks for more than the first number, and from the second on they hold only the third. whoever stays folded up in such a bend is carried off the road
// EDGE: how much more they hold close to the edge line, in a slide and carving upright. small enough that the way through the inside of a bend is the faster one
// RUN.MILD [from, to]: up to the first place a ride forgives staying folded up: the wheels shake but don't let go, and hold close to the edge as in a slide. from the second on all of the above holds. a run without it is never mild
const EDGE=[7.5,3.75],HOLDS=[9,6.4],LETGO=[5,9,3.2],mild=s=>RUN.MILD?1-sst(...RUN.MILD,s):0,holds=(tuck,need,s)=>mix(HOLDS[0],mix(HOLDS[1],LETGO[2],sst(LETGO[0],LETGO[1],abs(need))*(1-mild(s))),tuck),bites=(tuck,s)=>mix(EDGE[1],EDGE[0]*mild(s),tuck);
// a vehicle that is stiff (vehicles.js) does not come round a narrow bend by leaning: there its wheels hold less than in a wide one. a slide holds there as it does elsewhere, but he has to throw it farther across to bring it round, and that brakes him: ACROSS times as much more as it holds less. without this it would be the faster one everywhere for whoever slides through his hairpins, and Nico does
const ACROSS=1.5,narrow=(g,k,x=1)=>g.vehicle.stiff?1-g.vehicle.stiff*x*sst(1/45,1/15,abs(k)):1;
// points for a metre of slide: none up to 30 mph (13.4 m/s), then more the faster it is, fifteen at 63 mph. need: how hard the bend pulls, m/s2. on a straight a slide is only a brake and pays nothing
const LATE=[1.7,2.2];   // brakes: how much more the same need counts than in a slide, and each metre
// ROUND: brakes that stop two rear wheels far apart (tail in vehicles.js): in a bend these slip outward, the tail comes round and he points into it. a: how hard he has to go round for that, m/s2, and the road with him, for on a straight nobody slides, v: how fast he has to be, m/s: from the first number on, all of it at the second. fast: far beyond a hairpin's speed it is less, by half. rate: how quickly it comes and goes: it goes over once and stays, and does not swing
// while it lasts he is carried round more by itself (turn) and the tyres hold a little more (grip), wheels that slip brake less (rub: that share of it is gone), each metre pays (pay), and when he lets go the way he points pulls him out of the bend on its inner side (out). stops: from where on these wheels stand still, and quite, radians: how far they have come without turning is counted here for each rider (slid), as several of them share one figure
const ROUND={a:[3.8,7.6],v:[3.6,6.5],fast:[14,26],rate:9,turn:.6,grip:.3,rub:.4,pay:4,out:1.1,stops:[.10,.22]};
export const worth=(v,need=9,[from,over]=[13.4,14.8])=>15*clamp((v-from)/over,0,1.2)*sst(3,8,abs(need));
// and what the time is worth at the line: nothing at a minute, and each second more than the one before, since the last ones are the hardest to find
export const timeWorth=(t,v=plainOf())=>round(max(0,(RUN.PAR||60)*(longer(v)?.[2]||1)-t)**2*2.5)*10;
// the time Nico sets out to ride. it belongs to the road: found once, when that road comes up, from the best time ridden so far, and kept until he is beaten there. the very first road has a time of its own, one that a careful beginner just misses
// lost: how often he has come down first on this road. after PATIENCE of them he takes it a little easier each time
// every number here that holds for one road only is in RUN.NICO, in that road's file (k2/RUNS.md says what each one means)
// v: what both of them ride on
export const goalFor=(best,v=plainOf())=>{const{FIRST,FASTEST,SLOWEST,NEAR}=NICO_(v);return best?clamp(best+mix(SPARE[0],SPARE[1],sst(NEAR[0],NEAR[1],best)),FASTEST,SLOWEST):FIRST},goalOf=(goal,lost=0,v=plainOf())=>goal===undefined?undefined:max(goal,NICO_(v).FASTEST)+min(max(0,lost-PATIENCE)*.3,3);
const SPARE=[-.2,.65],PATIENCE=8;   // SPARE: how much slower than the best time, for somebody at the first and at the second time of NEAR: who rides that fast loses to the road more often than to him
// the next link of the chain has to come within this many seconds
const CHAIN=4.5;
// the farthest the camera stays from someone who has fallen, in metres
const REACH=6;
// how far the camera turns toward the road ahead in a bend, 1 would be straight at it
const TURN=.62;
// the lowest place in the picture where the board may be: 1 is the bottom edge
const FRAME=.90;
// how strongly the camera is held by hand: 0 glides, 1 as somebody who rides along holds it, 2 rougher
// measured against a real run filmed from a board: that hand is steady, hardly tips in the bends and looks down the road, and it is the rider who wanders through the picture
export const HAND={k:1};const SIDES=.85,FOOT=.91,FLAT=.5625,LAG=.25;const GRASP=[0,1,1.65],ROUGH=[0,1,2.6];
// how much of the picture may be used: the camera of old reckons with a window of 16 to 9. a phone held sideways is lower than that and one held upright has its buttons beside him, and on a sledge that stands across (drift in vehicles.js) he takes up more room than on a board: for that one it goes by the true picture. sides: how far out from the middle, a share of half the width, and low: how far down, the same measure at one metre
// shaped: w, h: the window, boxes: what lies over it {x,y,w,h} (the buttons in touch.js). held sideways they keep him from the sides, held upright from below
export const SHAPE={sides:SIDES,low:FOOT*FLAT};
export const shaped=(w,h,boxes=[])=>{let sides=SIDES,foot=h/w<FLAT-.02?.89:FOOT;for(const b of boxes)if(w>h)sides=min(sides,abs(b.x+b.w/2-w/2)*2/w-b.w/w-.035);else foot=min(foot,b.y*2/h-1.03);return{sides,low:min(FOOT*FLAT,foot*h/w)}};
// PUSHES: slower than the first number, m/s, whoever wants to go faster pushes with a foot instead of folding up, until the second is reached. LEANS: and how far over he may lean for that, radians. a vehicle that is not pushed with a foot says both itself (pump.js). KICK: how hard that is at a walk, m/s every second. how it goes is in push.js
// WAKE: close behind the other rider the air is already moving. how far back that can be felt, m, how much of the wind it takes away at most, and half its width, right behind him and for every metre farther back
const WAKE=[22,.48,.42,.045];
export const PUSHES=[8.2,9.6];const LEANS=[.28,.42],KICK=2.4;
// JAB: a punch. how long it takes, when the fist lands, how long until the next one, seconds; how far to the side and along the road it reaches, m; how far it pulls him over toward the other one, m/s; how hard it shoves, on his feet and down, m/s
// whoever stands upright is only thrown off balance by it. whoever is folded up or slides, or still sways from the last one, goes down
const JAB={len:.46,land:.16,wait:.62,wide:1.6,long:1.25,lunge:2,shove:[2.1,3.1]};
const LANE=1.88,laneAt=s=>RUN.HALF?halfAt(s)*.5:LANE;
// from the second ride on the cars are drawn anew from places where one sees far enough, each a little earlier or later. PAIRS: where one may be overtaken just as another comes the other way
const PAINT=[[.34,.045,.028],[.40,.40,.38],[.58,.52,.40],[.030,.13,.16],[.52,.21,.025],[.050,.10,.050],[.09,.10,.12],[.42,.30,.10],[.16,.035,.05]];
// what else a ride holds: one of these, with calm road around it. rocks: falls worth having, found by build/falls.mjs: where, which throw of the dice, after how many seconds everything lies, between which places across the road one gets past, and how fast riders usually come up to it. the best places are the outer side of a left bend: there one looks straight at the slope.
// works: cones close the right lane, with a car standing behind them and another coming the other way. slow: somebody creeps through the bend ahead of you. queue: two cars going your way, and mostly somebody coming up the other lane who gets there just as you reach the second one
// somebody in a hurry who drives up the valley (RUN.WILD): keeps to his side on the straights, cuts the bends over the middle line where they turn away from him, and gets past slower cars where there is room (drive.js). WHOOSH: how many seconds before he is there he sounds his horn
const WHOOSH=2.4;
// where across the road such a car will be when it meets g, and so which side of the road any car takes from g, -1 the left
const meetsAt=(q,g)=>{const d=q.s-g.s;return d<-3||q.dir>0||q.w>.3&&d<1.5*(g.v+q.v)?q.u:cutAt(g.traffic?.path||g.path,(g.way??g.s)+max(0,d)*g.v/max(1,g.v+q.v),q.bid)},sideOf=(q,g)=>q.wild?(meetsAt(q,g)>.2?1:-1):kindOf(q).rush?-1:q.dir;
// PAINTS: what such cars are painted
const PAINTS=[[.008,.045,.34],[.008,.045,.34],[.36,.37,.38],[.05,.10,.05],[.30,.03,.025]];
export class Traffic{
  constructor(path){this.path=path;this.list=[];this.cars=CARS}
  clear(){this.list.length=0}
  // he sounds his horn when he is about to be on the wrong side
  heed(q,g){if(kindOf(q).rush){hoots(q,g);if(g.mate?.g)hoots(q,g.mate.r);return}if(!q.wild||q.dir>0)return;const d=q.s-g.s;if(!q['horn'+(g.no||0)]&&d>4&&d/(g.v+q.v)<WHOOSH&&!g.crash&&!g.done&&(q.w>.4||cutAt(this.path,g.s+d*g.v/max(1,g.v+q.v),q.bid)>-.35)){q['horn'+(g.no||0)]=1;g.events?.push(['wild',q])}}
  // where across the road a car drives if nobody is in its way
  lineOf(q){return lineAt(this.path,q)}
  // where the last of the two is: what lies between them stays on the road for him
  last(g){const r=g.mate?.r;return g.tail??(r&&!r.done&&r.s>g.s-260?min(g.s,r.s):g.s)}
  // eight at a time. one that has gone by makes way as soon as the next is due
  room(g){if(this.list.length<(this.most||8))return true;const i=g.crash?-1:this.list.findIndex(q=>!q.parked&&q.s<this.last(g)-14);if(i<0)return false;this.list.splice(i,1);return true}
  step(dt,g){const folk=g.folk||[g,g.mate?.r].filter(Boolean),T=g=>max(g.v,14);for(let id=0;id<this.cars.length;id++){const c=this.cars[id],ahead=c.at-g.s;let q=this.list.find(x=>x.id===id);
      // one that stands behind cones is there from afar
      if(c.tow){if(!q){const s=!c.nr&&ahead<270&&ahead>40?c.at:comes(c,folk,this.list);if(s&&this.room(g))this.list.push(q=waits(id,c,s))}if(!q)continue;q.u??=this.lineOf(q)}   // a pickup that takes somebody along (tow.js)
      if(c.stand){if(!q&&ahead<240&&ahead>-20&&this.room(g))this.list.push({id,s:c.at,v:0,u:LANE+.25,dir:1,col:c.col,seen:1,stop:1,stood:1});if(!q)continue}
      if(!q&&kindOf(c).rush){q=sets(this,c,id,g);if(q&&this.room(g))this.list.push(q);continue}   // a bus in a hurry (rush.js)
      if(!q){const prey=c.hunt&&this.list.find(o=>o.dir>0&&!o.wild&&this.cars[o.id]?.at===c.hunt);if(c.hunt&&!prey)continue;if(ahead<135+(c.far||0)+clamp(g.mate?.gap||0,0,c.dir>0?150:1e9)&&ahead>(g.time<.1?40:100)&&this.room(g)){const n=(g.mate?.gap||0)+g.s;q={id,v:c.v,dir:c.dir,wild:c.wild,kind:c.kind||0,col:c.col,seen:0};let s=whence(this.path,q,c.at,c.v,ahead/T(g));if(prey){s=prey.s-38;q.v=22}if(c.dir>0)s=max(s,g.s+45);if(c.dir>0&&n>g.s&&s<n+45&&s>n-30)s=min(c.at,n+45);   // never out of nothing beside Nico
        // nor into another car: behind it, and as fast as that one
        for(let i=0;i<4;i++){const o=this.list.find(o=>o.dir===c.dir&&!o.parked&&!o.stood&&abs(o.s-s)<kindOf(o).long+kindOf(q).long+7);if(!o)break;s=o.s-c.dir*(kindOf(o).long+kindOf(q).long+8);q.v=min(q.v,o.v)}
        if(s>6&&s<this.path.len-6&&!(c.dir>0&&s<g.s+30)&&!this.list.some(o=>o.past&&o.dir!==c.dir&&(o.s-s)*c.dir>-12&&(o.s-s)*c.dir<190)){q.s=s;q.u=this.lineOf(q);this.list.push(q)}}continue}
      // speed that brings both to the meeting place together, within what a car would do, and what the bends and the others leave of it
      if(ahead<(c.lock||c.keep))q.set=q.set||q.v;const b=q.s;if(!c.stand){const left=until(this.path,q,c.at,c.v);go(this.path,q,c.tow?drawn(q,folk,dt,this.list):q.set||(ahead>4&&left>.2?c.v*clamp(left/(ahead/max(g.v,1)),.62,1.25):c.v),dt,this.list,folk,this.beings?.blocks);if(c.tow)blinks(q,dt);this.heed(q,g)}
      const d0=b-g.ps,d1=q.s-g.s,K=kindOf(q),du=across(this.path,q,g)+(g.aside_?99:0);if(!g.crash&&!g.aside_&&g.tow?.q!==q&&hits(this.path,q,g)&&!leans(q,g)&&!bumps(q,g))g.tumble(q);// a hard stop once somebody lies in the road ahead: the nose goes down, and comes back up as the car stands
      const v0=q.v,far=(g.s-q.s)*q.dir;if(g.fall&&(g.fall.by===q||far>-2&&far<60)){q.v=max(0,q.v-(g.fall.by===q?11:8)*dt);q.stop=1}q.dip=ease(q.dip||0,clamp((v0-q.v)/dt,0,10)*.0036,q.v>0?9:6,dt);
      if(!q.seen&&passes(q,d0,d1)){q.seen=1;if(!g.crash&&du<K.half+(K.near??1.59)){const pts=round((K.half+1.74-du)*400*clamp(g.v/27,.2,1.3)/10)*10*g.link();g.score+=pts;g.passes+=pts;g.near={t:g.time,gap:max(0,du-K.half-.27),pts};g.close=min(g.close,g.near.gap);g.events.push(['near',q])}}
      if((K.rush?gone(q,this.last(g),g.lead??g.s):q.s<this.last(g)-45)||q.s>this.path.len-6||q.s<6)this.list.splice(this.list.indexOf(q),1)}
    // whoever came to fetch the rider stands past the line. it moves for nobody and pays nothing. its number lies above those of the road's own cars: a long road has more than nine, and drove it out into the lane as one of them
    if(RUN.PARKED!==false&&g.s>FINISH-150&&this.list.length<(this.most||8)&&!this.list.some(q=>q.parked))this.list.push({id:999,s:PARK[0],u:PARK[1],v:0,dir:1,col:[.42,.40,.34],parked:1,stop:1,...RUN.PARKED})}
  // the road forks at F and goes on another way: what was to come up beyond it comes no more, what comes up on the new way does. whoever drives on this side of it drives on
  over(path,cars,F){this.path=path;this.cars=this.cars.map(c=>c.at>F?{...c,at:-1e5,stand:0}:c).concat(cars.filter(c=>c.at>F+60));for(let i=this.list.length;i--;)if(this.list[i].s>F)this.list.splice(i,1)}
  // where each one stands in the world
  // rests: riders who stand behind the line. a car is drawn going round them
  view(rests=[]){return leave(this,rests).map(q=>{const p=this.path.at(q.s),u=rests.length?around(q,rests):q.u;return{id:q.id,s:q.s,P:place(this.path,q.s,u,q.parked?profile(q.s,q.u):q.tow?under(q):crown(u)),h:p.h+(q.dir<0?PI:0)-(q.parked?.05:0)+(q.yaw||0),wild:q.wild?1:0,kind:q.wild?1:q.kind||0,g:p.g*q.dir+(q.dip||0),col:q.kind===5?colour(5,q.dir<0?1:0):q.col,stop:q.stop||q.lit>0?1:0,v:q.v}})}
}
// where the camera flies while the rider is tucked, by place on the road: metres to the rider's right, height, metres behind. it glides from one to the next.
// from the right the whole tuck shows against the sun and the sea; from behind the road rushes at you, which is best with traffic
export const fly=s=>{let i=0;while(i<FLY.length-2&&FLY[i+1][0]<=s)i++;const[a,p]=FLY[i],[b,q]=FLY[i+1],t=sst(a,b,s);return p.map((x,j)=>mix(x,q[j],t))};
// ---------- the other rider, Nico: rides by the same rules as whoever plays, sees the same traffic, and never falls. he is quick on the straights: folded up as soon as a bend lets go of him. into the bends he comes too fast, throws the board late and slides round their outer half,
// which is the longer way. so the way past him is the inside of a bend, and on the straight he comes back
// how he rides is one number, z: 0 takes it easy (stands up early, slides long), 1 is all he has. each z is a time for the road, see pace(). z follows a plan made before the start that brings him down in g.goal, see LEAD, and is picked again as he goes: what traffic cost him he makes up by riding harder, for everyone to see
const AHEAD=14,WIDE_=3.9,TOP=41.5,TOPS=[26,42],NERVE={fear:[.85,-.1],brake:[8.5,5,5],up:1.15};   // TOP: the fastest rides with keys come to 92 mph, he is held to that as well. NERVE: how late he brakes, unless the road's file has its own. fear: how much faster than he is he takes himself to be, at z 0 and 1. brake: how hard he would have to brake for the next bend before he slides, goes on sliding, gets up, m/s2. up: how much too fast for carving he ends a slide
// on the first road, where nobody knows yet how fast the player is, he takes it easy when he is far in front and lets the other one come up. what he gives away so is gone for good. over the stretch OWN he stops doing that. WAIT: from how many metres on, seconds for each metre more, and how many at most
const WAIT=[64,.25,6];
// his plan for the road, drawn from his goal time alone: he rides the first part harder than an even pace would ask, is LEAD seconds in front of it from the end of RISE on, tires over the stretch TIRE and comes to the line at his goal time. so whoever ends level with him has him in sight for two thirds of the road and catches him in the last. LEAD: for a goal of the first time in TIGHT, where he has next to nothing to spare, and for one of the second time and more. AIM: how many metres ahead he looks at the plan. DEMO: his goal while nobody is at the keys
const LEAD=[.4,1.6],AIM=200;
// SMALL: how much wind he catches folded up, 1 is as much as the player: he folds up smaller, which is what makes him quick on the straights
const SMALL=.7;
// PUSH: what he gets beyond slope, wind and wheels, m/s2, at most. HOLD: how long he stays folded up or upright at least, and how long a slide lasts, seconds
// CEDE: how much faster than he himself, how much too fast for the next bend, both m/s, and how many seconds away somebody behind him has to be for him to ride its inner half. whoever is that much too fast is carried to the outer half. with less than 12.5 too much people still choose their line, and the way past him is the inside: there he stays out of it
const CEDE=[4.5,12.5,2.6];
// BESIDE: how far to the side and along the road the hand of a slide can reach somebody, m
const BESIDE=[1.3,1.1];
const PUSH=.5,HOLD=.8,THROW=.5,CLEAR=1.5,MORE=.45,TAIL=3.22;   // TAIL: as far out as that the middle of a board thrown across may lie: beyond it the tail is over the edge of the asphalt
// how far from the middle of the road the outer end of his board is. earth lies on the asphalt from 3.7 on, and only there does he throw it up
const tail=q=>{const d=q.slideW,o=q.moves.clip?-1:1;return abs(q.u+.12*o*d)+abs(sin(q.slip+o*d*1.4))*.5};
// what becomes of him in the next bend if he doesn't slide: how far out he is carried, folded up or upright, leaning in for all he is worth. v: how fast he takes himself to be. left, right: how much of that half of the road is free, 1 is all of it
// lost: from here on nobody has to be followed any further. it has to be more than half of the widest road, or the answer is always that he stays on it: below Preda, 4.5 m to the edge, Nico lay back in the middle of a bend for that and flew out. on wheels it is 4 m all the same, for the rides of the summer go by it
const CARRY=.06;export const carried=(r,fold,line,v,n,left=1,right=1)=>{let{u,vu,s,tuck}=r,m=0;const W=r.wx?.ahead,Y=r.build,lost=r.vehicle.drift?9:4;for(let i=0;i<n&&m<lost;i++){const k=r.path.at(s).k,o=sign(u),need=v*v*k,to=clamp((line-u)*1.18-vu*.43,-1,1)*(W?Y.turn*mix(1,r.vehicle.lies[2],tuck):1),g=holds(tuck,need,s)*mix(1,r.vehicle.lies[1],tuck)*narrow(r,k)*(W?W(s)*Y.grip:1)*(r.vehicle.drift?DRIFT.rounds(k):1);tuck=ease(tuck,fold?1:0,fold?4.5:3.4,CARRY);let a=clamp(need*mix(.82,.70,tuck)+to*mix(9.4,6.2,tuck)-vu*1.5,-g,g);if(vu*o>-.4&&to*o<-.2)a-=o*bites(tuck,s)*sst(1.5,3.3,abs(u));vu+=(a-need)*CARRY;u+=vu*CARRY;v+=(fold?.4:-1)*CARRY;s+=v*CARRY;m=max(m,u<0?-u/left:u/right)}return m};
// BRAKED: Nico on what has brakes. they take speed away and turn nobody, so he can't slide round a bend he comes into too fast. need: he begins sooner, at this share of what NERVE says of brake. wait: and at once, s, for a slide he first stays as he is a little longer. fear: he never takes himself to be slower than he is
const BRAKED={need:.6,wait:.1,fear:z=>.5*(1-z)**1.5};
// what comes round when he brakes for a bend, a board in a slide and a sledge in a drift: neither is meant with that
const swings=v=>v.skid||v.drift;
// dares: on snow he is as careful and as bold on everything as its road says (NERVE there), for there nobody slides round a bend he comes into too fast
const dares=v=>swings(v)||v.snow;
// whoever rides by himself knows about the drift of a sledge (drift.js)
export const tamed=(r,a)=>r.vehicle.drift?DRIFT.tames(r,a):r.vehicle.dives?wary(r,a):a;
export const nico=(r,z,dt)=>{const q=r.pose||(r.pose={go:2,tuck:false,t:0,slide:true,st:0});r.wide=WIDE_;r.room=.4;r.small=SMALL;const{fear:FE,brake:BR,up:UP}=RUN.NICO.NERVE||NERVE;r.brake=[99,99,...(dares(r.vehicle)?BR:BR.map(x=>x*BRAKED.need))];const a=autopilot(r),top=mix(TOPS[0],TOPS[1],z),v=r.v;q.t+=dt;q.st+=dt;
  // about to touch a car: he throws the board away from it, which pulls him over and brakes
  const risk=r.traffic.list.find(c=>{const d=c.s-r.s-kindOf(c).long-.2,w=v-c.v*c.dir;return !c.parked&&d>-1&&w>1&&d/w<1.3&&abs(r.u+r.vu*min(d/w,.8)*.8-c.u)<kindOf(c).half+.49&&abs(a.line-c.u)>kindOf(c).half+.44});if(risk){const o=sign(a.line-risk.u);if(!q.slide){q.slide=true;q.st=0;q.tuck=false;q.t=0;q.side=o}q.go=2;return{steer:max(o*a.to,-.2)*o,slide:true,tuck:false,side:q.side,line:a.line,risk}}
  // folded up if that holds him on the road, else upright, else a slide. the less he hurries, the faster he takes himself to be, and the sooner he brakes
  const kn=[3,19,38,57].map(b=>r.path.at(r.s+b).k).reduce((a,b)=>abs(b)>abs(a)?b:a),fear=v*(1+(dares(r.vehicle)?mix(FE[0],FE[1],z):BRAKED.fear(z))),
    care=abs(a.line-r.u)>(q.tuck?1.2:.7)&&r.traffic.list.some(c=>!c.parked&&c.s-r.s>-3&&c.s-r.s<120&&(sideOf(c,r)<0?r.u<.1:r.u>-.3)),   // folded up he can't lean much: with a car ahead and far from his line he gets up at once
    comes=o=>r.traffic.list.some(c=>!c.parked&&sideOf(c,r)===o&&c.s-r.s>-2&&(c.s-r.s)/max(2,v-c.v*c.dir)<3),way=r.rocks.way(r.s,v)||r.cones.way(r.s,v)||r.beings?.way(r.s,v)||[-4,4],W3=halfAt(r.s)-.07,left=clamp(-way[0]/3.68,.12,comes(-1)?.24:1),right=clamp((way[1]+.2)/3.68,.12,comes(1)?.24:1),ok=(f,x=1)=>carried(r,f,a.line,fear*x,21,left,right)<W3,go=v<(r.build.pushes?.[1]??(swings(r.vehicle)?11:6))?0:a.slide?2:!care&&v<(q.go===0?top+.8:top-1.2)&&ok(true,q.go===0?1.1:1.14)?0:ok(false,q.go===2?UP:1)?1:2;
  if(go!==q.go&&(go===2?q.t>(!swings(r.vehicle)?BRAKED.wait:q.go===0?.7:.3):q.t>(q.go===2?THROW:HOLD)||care&&q.go===0)){q.go=go;q.t=0}
  q.slide=q.go===2;q.tuck=q.go===0;return{steer:q.slide&&swings(r.vehicle)?clamp(a.to*.7,-1,1):clamp((a.line-r.u)*1.18-r.vu*.43,-1,1),slide:q.slide,tuck:q.tuck,side:abs(kn)>.004?sign(kn):sign(a.to)||1,line:a.line}};
// how long he needs from each metre of the road to the line, for five values of z, on an empty road. to find that out he rides it five times, which takes two to three seconds: so it lies ready beside the run file (PACES, written by k2/paces.mjs), and is ridden here only where that is missing. anew: ridden all the same
// a short ride (parts.js) takes its piece out of the plan of its road
const Z=[0,.25,.5,.75,1],plans={},ready=()=>{const q=RUN.PACES;if(!q)return null;const D=atob(q.steps),n=D.length/Z.length;
  return Z.map((_,z)=>{const p=new Array(q.from+1).fill(q.all[z]);for(let i=z*n,t=0;i<z*n+n;i++)p.push(q.all[z]-(t+=D.charCodeAt(i))/q.rate);if(!RUN.of)return p;const e=p[min(p.length-1,FINISH)];return p.slice(0,FINISH+3).map(x=>x-e)})};
export function*paces(path=new Path(),anew=false){const n=RUN.name;if(!anew){if(plans[n])return;const q=ready();if(q){plans[n]=q;return}}plans[n]=yield*ridden(path)}
// v: what he rides on. answers with the plan: for each z how long it is from every metre to the line
export function*ridden(path,v=plainOf()){const all=[];for(const z of Z){const r=new Ride(path,true),t=[];r.vehicle=v;r.traffic={list:[],step(){},clear(){}};r.reset(START[0]+AHEAD,START[1]+.5,START[2]*.5);enter(r);r.tumble=stay(r);r.tied=true;const N=RUN.PACE||120;for(let i=0;i<(RUN.NICO.MOST||75)*N&&!r.done;i++){if(!(i&31))yield;r.step(1/N,tamed(r,nico(r,z,1/N)));for(let k=t.length;k<=r.s;k++)t.push(r.time)}const end=r.done?.t??r.time;all.push(Object.assign(t.map(x=>end-x),{saved:r.saved||0,done:!!r.done}))}return all}
// on another vehicle every road takes longer. how much longer for each z was measured once for each road (lasts.js, k2/lasts.mjs), and the plan of the longboard is stretched by that: from any place on he then picks his z anew anyway
const longer=v=>v===plainOf()?null:LASTS[v.key]?.[RUN.name]||LASTS[v.key]?.[RUN.of]||null;
const pace=(path,v=plainOf())=>{const n=RUN.name;if(!plans[n])for(const _ of paces(path));const k=longer(v);return k?plans[n+' '+v.key]??=plans[n].map((l,z)=>l.map(x=>x*k[z])):plans[n]};
// so do all the times that Nico is given on this road
const timed={},NICO_=v=>{const k=longer(v)?.[2];return k?timed[RUN.name+' '+v.key]??={...RUN.NICO,...Object.fromEntries(['FIRST','FASTEST','SLOWEST','DEMO'].map(n=>[n,RUN.NICO[n]*k])),...Object.fromEntries(['NEAR','TIGHT'].map(n=>[n,RUN.NICO[n].map(x=>x*k)]))}:RUN.NICO};
// ---------- two riders who touch. each is a bar with round ends that lies along him: along the road while he rolls, across it in a slide, where it also reaches out to the side of the hand that is down. BAR: its radius and half its length, metres, measured on the drawn riders: elbows and shoulders, nose and tail of the board
// two of the same weight each get half of the push, else the lighter one more of it (builds.js). BOUNCE: how much of the speed they closed at they part with. RUB: cloth on cloth, what they share of the speed along each other
// how hard it was goes by the speed they closed at, m/s, and by how each of them stood (frail). up to BRUSH only the cloth is heard, from HARD on both go down, and in between both sway for about a second. who is still swaying from the last one adds up to AGAIN to it
const BAR=[.235,.28],BOUNCE=.18,RUB=.35,BRUSH=.9,HARD=4.7,AGAIN=1.5,HANDS=.55,SEES=.28;   // HANDS: how much of it is left when one comes from straight behind, with his hands before him. SEES: how late Nico notices what the player does, seconds
// overhang: how much farther a longer vehicle reaches than a board does, on each side of its middle, and amid: how far that middle lies ahead of him (size.long in vehicles.js)
// SWUNG: how far ahead of him the point is that a tail turns about when it comes round: so far he goes outward with it
const SWUNG=.40,overhang=q=>{const l=q.vehicle.size.long;return l?max(0,(l[1]-l[0])/2-q.vehicle.girth-BAR[1]):0},amid=q=>{const l=q.vehicle.size.long;return l?(l[0]+l[1])/2:.06},
  barOf=q=>{if(q.vehicle.drift){const a=q.slip+q.drift;return{x:q.u,y:.06,X:sin(a)*BAR[1],Y:cos(a)*BAR[1]}}const d=q.slideW,o=q.moves.clip?-1:1,a=q.slip+o*d*1.4+q.skew,L=BAR[1]+overhang(q);return{x:q.u+.12*o*d-SWUNG*sin(q.skew),y:mix(amid(q),.22,d),X:sin(a)*L,Y:cos(a)*L}},
  toBar=(x,y,q)=>{const t=clamp(((x-q.x)*q.X+(y-q.y)*q.Y)/(q.X*q.X+q.Y*q.Y),-1,1);return[q.x+q.X*t-x,q.y+q.Y*t-y]},
  // the shortest way from one bar to the other: how long, to the right, ahead
  gapOf=(a,b)=>{let m=[9,1,0];for(const[p,q,o]of[[a,b,1],[b,a,-1]])for(const e of[-1,0,1]){const[x,y]=toBar(p.x+p.X*e,p.y+p.Y*e,q),d=Math.hypot(x,y);if(d<m[0])m=[d,x*o,y*o]}return m},
  frail=q=>1+.25*q.tuck+.3*q.slideW+.5*q.wheels;
// how wide each of them is, as a share of BAR: one who lies on a cushion has his elbows far out (girth in vehicles.js)
const girth=q=>q.build.wide*(q.vehicle.girth/BAR[0]);
// where the two are to each other. deep: how far their bars overlap, below 0 how far apart. n: from the first to the second. shut: how fast they close, slide: how fast the second goes along the first, m/s
export const meets=(g,r)=>{const k=g.path.at((g.s+r.s)/2).k,w=1-k*(g.u+r.u)/2,e=(r.s-g.s)*w;if(abs(e)>2.2||abs(r.u-g.u)>2.2)return null;const a=barOf(g),b=barOf(r);b.y+=e;const[d,x,y]=gapOf(a,b),n=d>.02?[x/d,y/d]:[r.u<g.u?-1:1,0],on=q=>q.v*cos(q.slip)/(1-k*q.u)*w,X=r.vu-g.vu,Y=on(r)-on(g);return{deep:BAR[0]*(girth(g)+girth(r))-d,n,shut:-(X*n[0]+Y*n[1]),along:Y*n[0]-X*n[1]}};
const TURNS=1.2,spun=(w,a)=>v=>add(add(mul(v,cos(a)),mul(cross(w,v),sin(a))),mul(w,dot(w,v)*(1-cos(a))));   // spun: turned by the angle a about the axis w
const enter=r=>{r.pose=null;r.moves.idle=1.3;if(RUN.ENTRY!=='tuck'){r.held=1;Object.assign(r.moves,{state:'in',t:1.3,w:1,show:1})}},stay=r=>()=>{r.saved=(r.saved||0)+1;const h=halfAt(r.s)+r.spare-.05;r.u=clamp(r.u,-h,h);r.vu*=.3};   // tied: he keeps to the road itself, as if nothing were paved beside it. so Nico rides, unless somebody has just thrown him out there
export class Mate{
  constructor(g){this.g=g;const r=this.r=new Ride(g.path,true),t=g.traffic;r.traffic={list:t.list,step(){},clear(){}};r.rocks=g.rocks;r.cones=g.cones;r.beings=g.beings;r.camera=()=>{};r.boss=g;const held=stay(r);r.tumble=(by,hit)=>hit||this.since<1.5||abs(r.u)>halfAt(r.s)+r.spare+.4?Ride.prototype.tumble.call(r,by,hit):held()}   // he keeps himself on the road, but not when somebody has just thrown him off his line, or far out beside it, where the paving he was thrown onto ends
  // he rides the same as the player does, so that they are a match
  reset(){const g=this.g,r=this.r;r.vehicle=g.vehicle;r.reset(g.s+AHEAD,g.v+.5,g.u*.5);r.pose=null;r.moves.idle=1.3;this.led=true;this.passed=0;this.z=null;this.given=this.cede=0;this.by=this.o=0;this.since=9;this.past=[];this.bumps=[];this.falls=0;if(g.s<START[0]+15)enter(r)}
  get gap(){return this.r.s-this.g.way}
  // the player as Nico sees him: on a lane of his own he is out of reach
  get you(){const g=this.g;return g.aside_?Object.create(g,{s:{value:g.way},u:{value:60},vu:{value:0},path:{value:g.path.main},crash:{value:g.crash||1e-3}}):g}
  // how long it is from s to the line for each z. need: what he has to ride so that he gets from s to the place 'to' in t seconds, and by how much even that is too slow (+) or too fast (-)
  left(s){return pace(this.g.path,this.g.vehicle).map(p=>{const i=clamp(s|0,0,p.length-2);return mix(p[i],p[i+1],clamp(s-i,0,1))})}
  need(s,t,to=1e9){const b=this.left(to),T=this.left(s).map((x,i)=>x-b[i]);let k=0;while(k<Z.length-2&&T[k+1]>t)k++;const z=clamp(mix(Z[k],Z[k+1],(T[k]-t)/max(.01,T[k]-T[k+1])),0,1);return[z,t>T[0]?T[0]-t:t<T.at(-1)?T.at(-1)-t:0]}
  step(dt){const was=along(null);this.go(dt);back_(was)}
  go(dt){const g=this.you,r=this.r;if(r.crash){this.lie(dt);return}
    // what he knows of the player is a little old: whoever drifts over to him he makes room for, whoever leans into him he feels
    const P=this.past;P.push([g.time,g.u,g.vu]);while(P.length>1&&(P[1][0]<=g.time-SEES||P[0][0]>g.time))P.shift();const[,gu,gvu]=P[0];this.since+=dt;r.tied=this.since>=1.5&&abs(r.u)<=halfAt(r.s)+r.spare+.2;
    const{OWN,RISE,TIRE,TIGHT,DEMO}=NICO_(g.vehicle),d=this.gap,cars=g.traffic.list.filter(q=>!q.parked);r.traffic.list=g.traffic.list;
    // in front, on a straight, he keeps out of the line from the camera through the rider, or he would be hidden behind him: his own line is moved to that side of it on which he already is. cars, stones and cones come first
    r.aside=d>1.5&&d<40&&!g.crash&&!cars.some(q=>q.s-r.s>-4&&q.s-r.s<(q.dir<0?95:55))?(x,bend)=>{const c=g.cam,L=max(g.s-c.s,1.5),k=g.path.at((g.s+r.s)/2).k,l=g.u+((g.u-c.u)/L-k*L/2)*d-k*d*d/2,w=min(1.9,.4+.13*d)*(1-bend);if(abs(x-l)>=w)return x;const o=r.u>l?1:-1,a=l+o*w,b=l-o*w;return abs(a)<2.9?a:abs(b)<2.9?b:x}:null;
    // beside the player he picks a line of his own, on the side where he is. the inside of a bend he gives up: he falls back there and goes round behind the other one
    const soon=q=>(q.s-r.s)/max(3,r.v-q.v*q.dir),met=cars.filter(q=>q.s-r.s>-2&&soon(q)<4),onto=d<1&&met.some(q=>sideOf(q,r)<0);let yields=false;const kn=[3,12,24].map(a=>g.path.at(r.s+a).k).reduce((a,b)=>abs(b)>abs(a)?b:a);if(!g.crash&&d>-(r.v>g.v+2?7:3)&&d<4){const to=r.aside,o=(r.u===g.u?1:sign(r.u-g.u)),at=clamp(gu+gvu*.35,-3,3);yields=d<1.5&&abs(kn)>.009&&o===sign(kn)&&abs(r.u-g.u)<2;r.aside=(x,bend)=>{x=to?to(x,bend):x;const y=at+o*1.45;if(o<0&&onto)return x;return(x-y)*o>=0?x:abs(y)<3.05?y:x}}
    // whoever is behind the player rides into the camera's view of him. so he keeps CLEAR of the line from the camera to the player, on the side where there is room, all the way from the camera to the player's shoulder. a stone, a cone or a car on that side leaves no room, then he waits behind the camera. being passed, he makes room before the player is there. he moves over calmly while he is ahead and firmly once they are close
    const c=g.cam,dv=g.v-r.v,B=max(2,g.s-c.s),lat=x=>mix(gu+gvu*.25,c.u,clamp(x/B,0,1)),beyond=(o,a,b)=>o<0?min(lat(a),lat(b))-CLEAR:max(lat(a),lat(b))+CLEAR,T=min(4,.9+(dv>.8&&d>-(B+1.8)?(d+B+1.8)/dv:dv<-.8&&d<1?(1-d)/-dv:4)),way=r.rocks.way(r.s,r.v)||r.cones.way(r.s,r.v)||r.beings?.way(r.s,r.v)||[-4,4],lane=o=>min(halfAt(r.s)-.2,met.some(q=>sideOf(q,r)===o&&soon(q)<T)?.5:3.55,o<0?-way[0]-.4:way[1]-.35),fits=o=>beyond(o,0,B)*o<lane(o),wake=!g.crash&&!g.done&&d>-(B+14)&&d<max(3.5,dv*2.4);
    const inside=wake&&d<.6&&d>-(B+1.5);let hold=false,room=null;if(wake){const here=r.u<lat(clamp(-d,0,B))?-1:1;if(!this.by||(inside||d>=.6)&&here!==this.by&&abs(r.u-lat(clamp(-d,0,B)))>.3||!inside&&(d<0||!fits(this.by)&&d>max(1.8,dv*.9)))this.by=fits(here)?here:fits(-here)&&(d>1.5||!inside)?-here:here;const o=this.by;
      if(d>-.2){if(dv>-1||d<1.2)room=beyond(o,0,clamp(dv*.6,1.5,B))}else room=inside?beyond(o,-d-1,-d+1.6):beyond(o,0,B);
      if(!inside&&d<0)hold=!fits(o)||(room-r.u)*o>.3;else if(inside)hold=(room-r.u)*o>.08||d<.6&&dv>-1.5;
      const shut=cars.some(q=>sideOf(q,r)===o&&q.s-r.s>-3.2&&(soon(q)<1.4||q.s-r.s<7));if(shut&&room!==null&&room*o>.55){room=null;hold=d<.6}if(room!==null){room=o<0?max(room-MORE,min(room,-2.9)):min(room+MORE,max(room,2.9));room=clamp(o*min(o*room,shut?.5:lane(o)),way[0]+.4,way[1]-.35);r.aside=x=>o<0?min(x,room):max(x,room);r.keep=null}this.o=o}else this.by=0;
    // a bend ahead that he has to brake for, and somebody much faster behind him: braking brings that one up to him within a moment, too fast to choose a line. he counts with that before he brakes, and rides on the inner half, if it is free
    if(g.crash||g.done||r.done||d<.7||dv<(this.cede?0:CEDE[0]))this.cede=0;else if(!this.cede&&d<60&&(sqrt(dv*dv+10*(d-1))-dv)/5<CEDE[2]){let i=0;for(let a=8;a<r.v*2.7&&!i;a+=4){const k=g.path.at(r.s+a).k;if(g.v-sqrt(12/max(1e-4,abs(k)))>CEDE[1])i=sign(k)}if(i&&lane(i)>1.6)this.cede=i}
    const inner=this.cede?this.cede*min(1.9,lane(this.cede)):null;if(inner!==null)r.aside=()=>inner;
    const wait=g.ride>1?0:1-sst(OWN[0],OWN[1],r.s),[from,slope,most]=WAIT,given=this.given=max(this.given,g.crash?0:wait*clamp((d-from)*slope,0,most)),goal=(g.goal||DEMO)+given,to=r.s+AIM,spare=sst(TIGHT[0],TIGHT[1],goal),tires=1-sst(TIRE[0],TIRE[1],to),even=this.need(START[0]+AHEAD,goal)[0]*(Z.length-1),k=min(even|0,Z.length-2),L=this.left(to),lead=mix(LEAD[0],LEAD[1],spare)*sst(RISE[0],RISE[1],to)*tires,[z,over]=r.done?[1,0]:this.need(r.s,max(goal-mix(L[k],L[k+1],even-k)-lead-g.time,.3),to);this.z=ease(this.z??z,z,1.5,dt);
    // room for the player: beside each other they each keep to their own side. a car on his side and somebody beside him: he throws the board and lets that one go first. the same where two cars meet and leave room for one rider only
    const du=r.u-gu,slow=swings(r.vehicle)?11:6,near=(q,a,b)=>q.s-r.s>-3&&q.s-r.s<(q.dir>0?a:b),busy=cars.some(q=>near(q,34,60)),tight=met.some(q=>q.dir>0&&met.some(o=>o.dir<0&&abs(soon(q)-soon(o))<.9)),pinned=!g.crash&&d<(tight?2.6:1.5)&&d>(tight?-6:-5)&&(tight||(du>0?cars.some(q=>q.dir>0&&near(q,55,0)):met.some(q=>q.dir<0&&soon(q)<3)));if(room===null)r.keep=pinned&&!tight&&d>-1.8?x=>du>0?max(x,min(gu+1.3,2.9)):x:null;
    const inp=nico(r,this.z,dt);
    // the player comes up from behind: he hears him and looks early for the side where there is room between cars, stones and the edge, and rides there. while the other one is on his line he brakes only as much as the bend asks. beside each other neither gives way
    const reach=d>0&&dv>.3?(d-1)/dv:9,caught=!g.crash&&!g.done&&!r.done&&d>.7&&(this.cede||reach<2.6||d<3.5);let flee=null,heel=false;if(!caught)this.own=0;else{
      const pu=clamp(gu+gvu*clamp(reach,.35,.7),-3.3,3.3),T=clamp(reach+1.2,1.8,3.2),lo=max(way[0]+.4,cars.some(q=>sideOf(q,r)<0&&q.s-r.s>-3&&soon(q)<T)?-.3:-3.2),hi=min(way[1]-.35,cars.some(q=>sideOf(q,r)>0&&q.s-r.s>-3&&soon(q)<T)?.3:3.2),
        far=1.15+.35*max(r.slideW,g.slideW),to=o=>clamp(pu+o*(far+.2),min(lo,hi),max(lo,hi)),worth=o=>min((to(o)-pu)*o,1.1)*3-abs(to(o)-r.u)+(o===this.own?.8:0)-((r.u-pu)*o<-.15&&d<3?3:0),o=this.cede||(worth(1)>worth(-1)?1:-1);
      this.own=this.by=this.o=o;heel=abs(r.u-pu)<.95;if((inp.line-pu)*o<far||inp.line<lo||inp.line>hi)flee=clamp(o*max(o*to(o),o*r.u),min(lo,hi),max(lo,hi));   // who is farther out already stays there
      if(this.cede)flee=clamp(inner,min(lo,hi),max(lo,hi));
      if(abs(r.u-pu)<far&&(reach<.8||d<2)&&inp.slide&&!inp.risk&&carried(r,false,flee??inp.line,r.v,21)<3.3){inp.slide=false;inp.tuck=false}}
    const leant=!g.crash&&!g.done&&abs(d)<1.5&&abs(du)<2.4&&gvu*(sign(du)||1)>.8;
    const clash=!g.crash&&d<1&&d>-4&&abs(du)<1.7&&abs(inp.line-gu)<.9;if(!g.crash&&!pinned&&!inp.risk&&abs(d)<(busy?2.4:7)&&abs(du)<1.5){const o=abs(du)>.1?sign(du):gu>0?-1:1;inp.steer=clamp(inp.steer+o*(1.5-abs(du))*1.1*(1-abs(d)/7),-1,1)}
    r.push=r.done?0:clamp(over*.6,-PUSH,PUSH);
    if(r.v>TOP){inp.tuck=false;r.push=min(r.push,0)}
    // right behind somebody he can't get past yet he gets up and waits for room
    if(!g.crash&&d<0&&d>-4&&abs(du)<.8&&r.v>g.v-.5){inp.tuck=false;r.push=min(r.push,-PUSH*.8)}
    if(yields&&!heel&&!leant&&d>-3&&r.v>g.v-3){inp.slide=r.v>slow;inp.tuck=false;r.push=min(r.push,-PUSH*.8)}
    if((pinned||clash&&busy)&&!caught&&!leant&&d>-5&&r.v>g.v-6){inp.slide=true;inp.tuck=false;r.push=-PUSH}
    if(hold&&!heel&&!leant&&r.v>g.v+clamp((-(B+2.4)-d)*(inside?3:.6),-9,6)){inp.tuck=false;inp.slide=r.v>slow;r.push=min(r.push,-PUSH)}
    // where the road runs straight such a slide is there only to let the player go. it takes the hand that is still out from the last one, or else the one away from him: to change hands takes half a second, and so long he would stand upright, right where the camera comes past. not toward a car he can't stay behind, or one that is about to come past on that side
    if((pinned||hold)&&inp.slide&&!r.held&&!inp.risk&&[3,12,24,r.v*1.2,r.v*1.7].every(a=>abs(g.path.at(r.s+a).k)<=.004)){const o=r.moves.state==='tuck'?this.o||sign(du)||1:r.moves.clip?-1:1;if(!cars.some(q=>{const e=q.s-r.s-3.2,w=r.v-q.v;return q.dir===o&&e>-6.4&&(e<0||(o<0?soon(q)<1.3:w>0&&w*w/11>e))}))inp.side=o}
    // whoever leans into him from the side finds him there: he holds his ground, neither swerves nor brakes. otherwise, beside the player, he keeps an arm's length off, and rides on to his own line only once there is room
    if(!g.crash&&d<1.8+max(0,dv)*.4&&d>-2.5&&!inp.risk){const o=sign(du)||1,arm=1.2+.25*max(r.slideW,g.slideW),e=abs(du)+(r.vu-gvu)*o*.4;if(leant)inp.steer=o*clamp(max(o*inp.steer,-o*r.vu*.6),-.25,r.vu*o<-.4?1:.35);else if(e<arm&&abs(du)<2.6)inp.steer=o*max(o*inp.steer,clamp((arm-e)*1.4,-1,1))}
    if(caught){if(flee!==null&&!inp.risk)inp.steer=clamp((flee-r.u)*1.7-(r.vu-gvu*.3)*.55,-1,1)}else if(room!==null&&!leant&&!inp.risk&&(room-r.u)*this.o>0&&d>-(B+1.5))inp.steer=clamp((room-r.u)*1.7-(r.vu-gvu*.8)*.6,-1,1);
    // beside the player, or about to be, he throws no slide whose hand would come down on that side: it would land in the other one's legs. he stands up and lets the wind brake, until they are clear of each other. what the bend asks for goes first
    if(inp.slide&&swings(r.vehicle)&&!r.held&&!inp.risk&&!g.crash&&abs(du)<BESIDE[0]&&d-dv*(dv>0?.15:.6)>-BESIDE[1]&&d-dv*(dv>0?.6:.15)<BESIDE[1]){const k=g.path.at(r.s+9).k,o=inp.side||(abs(inp.steer)>.35?sign(inp.steer):abs(k)>.004?sign(k):inp.steer<0?-1:1);if(o*du<0&&carried(r,false,inp.line,r.v,21)<3.3){inp.slide=false;inp.tuck=false}}
    // he runs into nobody: with somebody close before him and coming nearer he brakes
    {const w=r.v-g.v;if(!g.crash&&d<0&&abs(du+(r.vu-gvu)*.3)<.75&&w>.3&&(-d-1.1-overhang(g)-overhang(r))/w<.8){inp.slide=r.v>slow;inp.tuck=false;r.push=min(r.push,-PUSH)}}
    // somebody lies there
    if(g.crash&&d<0&&d>-35&&abs(g.u)<RHW&&abs(r.u-g.u)<1.3)inp.steer=clamp((g.u>0?-1:1)*1.3+g.u-r.u-r.vu*.5,-1,1);
    // thrown toward the edge he thinks of nothing else and leans back in for all he is worth. beside the edge line he throws no slide: the tail of the board would lie in the gravel. what that doesn't hold goes over the edge and down, like anybody else
    if(this.since<2.5&&!inp.risk&&!g.crash){const o=sign(r.u),x=o*r.u,w=o*r.vu;if(w>.4&&x+w*.45>3){inp.steer=-o;if(this.since>.1&&x<2.95&&r.v>slow){inp.slide=true;inp.tuck=false;inp.side=-o}}if(x+.12*o*(r.held||inp.side||-o)>TAIL)inp.slide=false;if(x>3)inp.steer=o*min(o*inp.steer,(TAIL+.08-x)*1.7-w*.55)}
    r.step(dt,tamed(r,inp));r.events.length=0;this.touch(dt);if(r.crash)return;
    if(this.led&&d<-1.2){this.led=false;if(!g.crash&&!g.done&&!this.passed){this.passed=1;const pts=300;g.score+=pts;g.passes+=pts;g.events.push(['mate','past',pts])}}else if(d>1.6)this.led=true}
  // the two touch: the push goes to both alike, sideways and along the road, and what it does to them goes by how hard it was
  touch(dt){const g=this.g,r=this.r;if(g.crash||g.path!==r.path&&(g.aside_||r.aside_))return;const m=meets(g,r);if(!m||m.deep+max(0,m.shut)*dt<=0)return;const{n,shut,along,deep}=m,over=!!(g.done||r.done),
      // a board that comes round between them pushes them apart as well, more slowly
      out=min(2,max(0,deep-.01)*18),j=max(0,shut>.5?shut*(1+BOUNCE)/2:(shut+out)/2),f=clamp(along/2,-RUB*j,RUB*j),was=[g,r].map(q=>[q.vu,q.v,atan2(q.vu,q.v)]);
    const M=g.build.kg+r.build.kg,W=[2*r.build.kg/M,2*g.build.kg/M];   // how much of the push each gets, 1 if they weigh the same
    for(const[q,o,m]of[[g,-1,W[0]],[r,1,W[1]]]){q.vu+=o*(n[0]*j+n[1]*f)*m;q.v=max(q.done?min(3,q.v):3,q.v+o*(n[1]*j-n[0]*f)*m);const z=o*min(max(0,deep)*.5,.012);q.u+=n[0]*z;q.s+=n[1]*z}
    [g,r].forEach((q,i)=>{const a=atan2(q.vu,q.v);q.jog=(q.jog||0)+was[i][2]-a;q.slip=a});
    this.since=0;if(shut<.3)return;
    // how hard it was for each of them: the same for two who are built alike. one may stay up where the other goes down
    const all=shut*mix(1,HANDS,n[1]*n[1])*(frail(g)+frail(r))/2+(shut>.5?AGAIN*max(g.swayed,r.swayed):0),[[kind,k,hard],[his,l]]=[g,r].map((q,i)=>{let h=all*W[i]/q.build.firm;if(over)h=min(h,BRUSH);else if(n[1]<-.7)h=min(h,HARD-.05);   // never down by his doing from behind
      const kind=h<BRUSH?'brush':h<HARD?'bump':'down';return[kind,kind==='brush'?h/BRUSH:sst(BRUSH-.6,HARD+.4,h),h]}),o=abs(n[0])>.15?sign(n[0]):r.u<g.u?-1:1;this.bumps.push({kind,his:[his,l],shut,hard,t:g.time,s:g.s,n,was,now:[g,r].map(q=>[q.vu,q.v])});
    const push=(q,i)=>[q.vu-was[i][0],q.v-was[i][1]];if(his==='down'){this.falls++;r.tumble(null,{o,push:push(r,1)})}if(kind==='down')g.tumble(null,{o:-o,push:push(g,0)});
    if(g.rest&&r.rest)return;if(kind!=='down'){g.events.push(['bump',kind,k]);if(kind==='bump')g.struck(k,-o,-n[1]);else g.hit=max(g.hit||0,.12+.1*k)}if(his==='bump')r.struck(l,o,n[1])}
  // he lies there. whoever rides over him falls as well. once he is far behind, where nobody sees it, he is back on his board
  lie(dt){   // whoever has just punched him down gets past
    const g=this.you,r=this.r;r.step(dt,{});r.events.length=0;this.led=false;this.passed=1;if(g.crash||g.done&&!g.rest)return;const d=r.s-g.s,w=g.v-(r.fall?.P?r.v:0);if(!(r.fall?.jab&&r.crash<1.3)&&d>-.3&&d<.55+w*dt&&abs(r.u-g.u)<.45&&w>2&&(r.fall?.P?.[2]??0)<g.root().P[2]+1){g.tumble(null,{o:sign(g.u-r.u)||1,push:[0,-w*.3]});return}
    if(d<-30||d<-14&&r.crash>3){const s=r.s,u=clamp(r.u,-2,2);r.reset(s,4,u);r.pose=null;this.since=9;this.by=0}}
  // he is worked out only where he can be seen or throws a shadow into the picture
  get seen(){const d=this.gap,G=this.g.rest,R=this.r.rest;if(G||R){const x=(R||this.r).s-(G?G.s:this.g.way);return x>(G?-120:-6)&&x<140}return d>(this.r.crash?-14:-6)&&d<140}
  view(){const r=this.r,f=r.fall;if(r.rest)return r.rest.view();return{t:r.time+60,lee:r.draft||0,...(f?{fall:f,r:r.root(),cur:f.cur,life:f.life,lean:f.lean,goofy:r.goofy,build:r.build.key,vehicle:r.vehicle.key,v:r.v,s:r.s,slid:r.slid,grit:0,depth:0,side:r.moves.clip?-1:1}:{r:r.root(),cur:r.moves.cursors(r.goofy),life:r.life(),lean:r.feel.bank.x,goofy:r.goofy,build:r.build.key,vehicle:r.vehicle.key,v:r.v,s:r.s,grit:r.mouth||r.tied===false&&reach(r.path,r.s,sign(r.u))>halfAt(r.s)?0:sst(3.68,3.95,tail(r))*r.slideW,depth:r.slideW,drift:r.goofy?-r.drift:r.drift,flung:r.vehicle.snow?DRIFT.throws(r):null,brakes:r.brakes,skew:r.goofy?-r.skew:r.skew,slid:r.slid,stuck:r.stuck,side:r.moves.clip?-1:1})}}
}
// ---------- the ride itself
export class Ride{
  // how he is built (builds.js), and with it how he rides. it can be given as a word, slim, strong or heavy. nothing else is asked, neither the page nor what somebody wears. nobody said: strong, as Nico always is
  get build(){return this.both||riding(STRONG,this.vehicle)}set build(x){this.both=riding(this.built=named(x),this.vehicle)}
  // and what he rides on (vehicles.js), as a word or an entry. nobody said: the longboard. build above already has its numbers in it
  get vehicle(){return this.on||plainOf()}set vehicle(x){this.on=mount(x);this.both=riding(this.built||STRONG,this.on);if(this.kick&&this.kick instanceof Pump!==!!this.on.pump)this.kick=new(this.on.pump?Pump:Push)()}
  constructor(path=new Path(),alone=false){this.path=path;this.alone=alone;this.traffic=new Traffic(this.path);this.rocks=new Rocks(this.path);this.cones=new Cones(this.rocks);this.ride=1;this.salt=0;this.mate=null;this.beings=null;if(!alone){this.beings=this.traffic.beings=new Life(this.path);this.build=build(0);this.vehicle=vehicle(0);this.mate=new Mate(this)}this.reset(...START)}
  reset(s=START[0],v=START[1],u=START[2],lead=0){if(this.path.main)this.path=this.path.main; // lead: how many seconds before the picture opens to stop
    Object.assign(this,DRIFT.zero(),{s,u,v,vu:0,lean:0,slideW:0,slip:0,tuck:1,flick:0,down:0,thrown:-9,time:0,moves:new Moves(),score:0,slideM:0,slideRun:0,runPts:0,lastRun:null,slides:0,passes:0,mine:false,done:null,crash:0,fall:null,near:null,gaze:0,feel:new Feel(this.alone?STYLES.nico:STYLES.rider),ps:s,events:[],chain:0,chainT:-9,close:9,top:0,sway:null,jog:0,brakes:0,skew:0,skew_:0,slid:0,kick:new(this.vehicle.pump?Pump:Push)(),punch:null,rested:0,draft:0,drafted:0,guide:0,turns:0,rest:null,tow:null,freed:null,grasp:null,asks:0});this.traffic.clear();this.wx=RUN.weather?.(this)||null;this.back=0;if(!this.alone)this.plan();
    const[,,,,H0=0,B0=0]=this.vehicle.seen;this.cam={s:s-3.1-B0,u:u*.8,up:s===START[0]?OPENING.up:1.04+H0,roll:-.03,fov:64,back:3.1+B0,sh:0,look:0,side:s===START[0]?0:fly(s)[0],lv:s===START[0]?0:1};this.held=0;this.flick=0;this.down=0;
    // a run may begin in the tuck, on a straight, instead of in the middle of a slide
    if(s===START[0]&&RUN.ENTRY==='tuck'){this.cam.lv=1;this.cam.side=fly(s)[0];this.mate?.reset();this.time=-lead;for(let i=0;i<30;i++)this.camera(1/60);this.events.length=0;return}
    if(s===START[0]){this.held=1;this.vu=-.3;Object.assign(this.moves,{state:'in',t:1.42,w:1,show:1});this.mate?.reset();
      let n=Ride.pre;if(n===undefined){Ride.pre=0;const r=new Ride(this.path,true);for(n=0;r.s<RUN.OPEN;n++)r.step(1/60,autopilot(r));Ride.pre=n}
      for(let i=Math.round(lead*60);i<n;i++)this.step(1/60,autopilot(this));this.time=-lead;this.events.length=this.score=this.slideM=this.slideRun=this.runPts=this.slides=0}else this.mate?.reset()}
  // what comes on this ride. it depends on two numbers only, so that the same ride can be ridden until Nico is beaten. ride: which one, 1 is where everybody begins. salt: another number, other rides
  plan(){const n=this.ride,r=dice(n*104729+this.salt*7919+7);r();const any=l=>l[Math.min(l.length-1,r()*l.length|0)];
    // the kinds take turns, in an order of their own for each salt. rocks were on the first ride, so they don't come first again, and the queue waits until the third
    let kind,site,cars;const kinds=Object.keys(EVENTS).filter(k=>EVENTS[k].length);if(n<=1){kind=kinds[0];site=kind&&EVENTS[kind][0];cars=CARS}else{
      const o=dice(this.salt*7919+3);o();const l=kinds.map(k=>[o(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),late=k=>k==='rocks'||k==='queue';while(l.length>2&&l.some(k=>!late(k))&&late(l[0]))l.push(l.shift());
      // a short ride has few places for them, often one alone: there every other ride goes without
      kind=RUN.of?n%2?undefined:l[(n>>1)%Math.max(1,l.length)]:l[(n-2)%Math.max(1,l.length)];site=kind&&any(EVENTS[kind]);
      const busy=site?kind==='slow'?[site.at-110,site.at+90]:[site.at-85,site.at+(site.len||0)+85]:[0,0],free=p=>p<busy[0]||p>busy[1],pairs=PAIRS.filter(free),two=any(pairs);cars=[];
      if(kind==='queue'){const at=site.at+(r()-.5)*16,v=12.5+1.5*r(),b=at+36+6*r();cars.push({at,dir:1,v,col:any(PAINT)},{at:b,dir:1,v,keep:62,col:any(PAINT)},...(r()<.67?[{at:b+(r()-.5)*8,dir:-1,v:14.5,keep:62,col:any(PAINT)}]:[]))}
      if(kind==='works')cars.push({at:site.at+site.len*.62,dir:1,v:0,stand:1,col:[.50,.24,.02]},{at:site.at+site.len*.45,dir:-1,v:14.5,lock:95,col:any(PAINT)});
      if(kind==='slow')cars.push({at:site.at,dir:1,v:site.v,slow:1,col:any(PAINT)});
      if(CARS[0]&&CARS[0].at<START[0]+90&&r()<.6)cars.push(CARS[0]);const wilds=[];if(RUN.WILD){const[a,b]=RUN.WILDS;let m=a+r()*(b-a+.99)|0;for(const p of RUN.WILD.map(p=>[r(),p]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])){if(!m)break;if(!free(p)||cars.some(c=>Math.abs(c.at-p)<150))continue;cars.push({at:p+(r()-.5)*8,dir:-1,v:21.5+3*r(),wild:1,col:any(PAINTS)});m--}}const want=(RUN.BUSY?RUN.BUSY[0]+r()*(RUN.BUSY[1]-RUN.BUSY[0]+.99):5+r()*2.99)|0,l2=MEET.filter(p=>free(p)&&p!==two).map(p=>[r(),p]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);if(two)l2.unshift(two);
      for(const p of l2){if(cars.length>=want+(two?1:0))break;const at=p+(r()-.5)*(p===two?14:36);if(cars.some(c=>Math.abs(c.at-at)<(c.wild?95:46))||!free(at))continue;cars.push({at,dir:-1,v:13.5+2.5*r(),col:any(PAINT)});if(p===two)cars.push({at,dir:1,v:12+r(),col:any(PAINT)})}
      cars.sort((a,b)=>a.at-b.at)}
    // others who drive down, somebody slow before one in a hurry, and what kind of car each of them is: by numbers of its own, so that the rest of the ride is the same as without them
    {const l=dice(n*7907+this.salt*104729+11);l();const busy=site?kind==='slow'?[site.at-110,site.at+90]:[site.at-85,site.at+(site.len||0)+85]:[0,0];cars=RUN.RUSH?convoys(this.path,l):tows(kindsOf(this.path,more(this.path,cars,l,MEET,p=>p<busy[0]||p>busy[1]),l),!this.noTow,this.people,this.race)}
    const f=n<=1?FLOCKS[0]:r()<.7?any(FLOCKS):0;this.birds=f?{s:f,age:-1,list:Array.from({length:7+r()*2.9|0},()=>{const s=f+(r()-.5)*13,u=-(3.05+1.45*r()**.7),p=this.path.at(s),q=place(this.path,s,u,crown(u));return{x:[q[0],q[1],q[2]],h:p.h-.42+(r()-.5)*1.1,k:.95+.2*r(),r:r(),wait:.45*r()*r()}})}:null;   // they go up when somebody comes near, and are out over the water before anyone is where they stood
    // people on foot, cows and sheep (life.js), by numbers of their own as well. not where the road forks, nor where something else happens
    {const l=dice(n*6011+this.salt*99991+5);l();const busy=[...site?[[site.at-110,site.at+(site.len||0)+110]]:[],...f?[[f-40,f+40]]:[],...[RUN.FORK,RUN.FORK2].filter(Boolean).map(q=>[q.AT-90,q.AT+130]),...calm(!this.noTow)];this.about=company(this.path,l,cars,busy,n);this.beings?.set(this.about)}
    this.now={kind,site,cars};this.parts=site?[{kind,site,past:kind==='slow'||kind==='queue'}]:[];this.traffic.cars=cars;this.rocks.clear(kind==='rocks'?[{...site}]:[]);this.cones.set(kind==='works'?site:null)}
  // on the first road, for a person: where one car is to be overtaken just as another comes the other way, only the first of them is there
  ease(){const k=this.now;if(this.ride>1||!k)return;const l=k.cars;k.cars=this.traffic.cars=l.map(c=>c.dir<0&&!c.lock&&l.some(q=>q.dir>0&&q.at===c.at)?{...c,at:-999}:c)}
  // close passes and whatever else was got past, each within CHAIN seconds of the one before, count once, twice, three times. slides don't: who brakes most would have the longest chain
  link(){this.chain=this.time-this.chainT<CHAIN?min(3,this.chain+1):1;this.chainT=this.time;return this.chain}
  // how near the wheels are to letting go, 0 to 1: folded up a moment before they do, upright only when hardly anything is left. the bend is felt six tenths of a second ahead, so that whoever sees it can still get up or throw a slide. he shakes, the camera shivers and the wheels chatter by this number: it is the only warning
  // who has just been struck shakes as well, whatever the bend asks for
  get strain(){return this.sway&&!this.crash&&!this.done?max(this.wheels,.8*this.swayed):this.wheels}
  // how fast it feels (feels in vehicles.js): what the picture does with speed goes by this, and nothing of the ride does
  get felt(){return this.v*this.vehicle.feels}
  // how much of the tail has come round, 0 to 1
  get round(){return this.skew?min(1,abs(this.skew)/this.vehicle.tail):0}
  // and how much of the turning of its rear wheels has stopped
  get stuck(){return this.skew?sst(...ROUND.stops,abs(this.skew)):0}
  get wheels(){if(this.crash||this.done||this.intro)return 0;if(this.vehicle.drift&&(this.drift||this.tilt)){const w=DRIFT.warns(this);if(w>.05)return w}const v=this.v*this.v,x=v*max(...[0,.3,.6].map(t=>abs(this.path.at(this.s+this.v*t).k)))/(this.wx?.ahead?this.wx.grip*this.build.grip:1);return mix(.6*sst(HOLDS[0]*.85,HOLDS[0]*1.25,x),sst(LETGO[0]*.8,LETGO[1]*.85,x)*(1-.75*mild(this.s+this.v*.6)),this.tuck)*(1-this.slideW)}   // where the road forgives it he hardly shakes: a warning has to mean something
  get guided(){return this.s<(RUN.GUIDED??138)&&!this.mine}              // the first bend steers and slides by itself, keys only nudge it: nobody falls in the first two seconds. who has ridden before can take over at once (mine)
  get intro(){return RUN.ENTRY!=='tuck'&&this.time<1.5&&this.s<START[0]+60}   // the opening slide holds itself until the rider is steered
  // the shoulder of another rider: k how hard, 0 to 1, o which way it throws him, 1 right, f along the road: 1 forward, -1 held up. for about a second he sways: he is up on the board to catch it, drifts on the way he was pushed until he steers against it, the wheels hold less and it costs speed
  struck(k,o,f){if(this.vehicle.drift)DRIFT.knocked(this,k,o);this.sway={t:0,k:min(1,k+.5*this.swayed),o};this.feel.struck(k,this.goofy?-o:o,f);this.hit=max(this.hit||0,.2+.4*k)}
  // how hard he would have to brake to be slow enough for every bend that comes within two seconds, m/s2
  get late(){const v=this.v,g=HOLDS[0]*this.build.grip;let m=0;for(let a=0;a<v*2;a+=3){const w=g/max(1e-4,abs(this.path.at(this.s+a).k));if(v*v>w)m=max(m,(v*v-w)/(2*max(2,a)))}return m}
  // everybody else who rides: Nico, or the other people (mates, race.js)
  // and who else comes to the end of the road, as he sees it who stands there
  get crew(){return this.boss?[this.boss]:this.others}
  // the ride as it is heard and as the speed is shown: behind the line that of the one who is seen
  get heard(){return this.rest?this.rest.heard:this}
  get others(){return this.mates||(this.mate?.r?[this.mate.r]:[])}
  // who is near enough to be hit, the nearest of them. on a lane of his own nobody is
  get foe(){if(this.aside_||this.done)return null;let b=null,d=1e9;for(const r of this.others){if(r.aside_||r.crash||r.done)continue;const x=abs(r.s-this.s)+.3*abs(r.u-this.u);if(x<d){d=x;b=r}}return b}
  // strikes toward the other rider, or the way he steers when nobody is there
  jab(steer=0){if(this.punch||this.crash||this.done||this.time<this.rested)return;const r=this.foe,d=r?r.u-this.u:0,near=r&&abs(r.s-this.s)<3.5&&abs(d)<3.2,o=near?sign(d)||1:abs(steer)>.2?sign(steer):this.punched||1;this.punch={t:0,o,met:0};this.punched=o;this.rested=this.time+JAB.wait;
    if(near&&abs(r.s-this.s)<JAB.long+.4&&abs(d)>1)this.vu+=o*min(JAB.lunge,(abs(d)-1)*2.6);this.events.push(['jab','swing',o])}
  strike(q){const r=this.foe,o=q.o;q.met=1;if(!r||abs(r.s-this.s)>JAB.long||(r.u-this.u)*o<-.1||abs(r.u-this.u)>JAB.wide)return;
    const Y=this.build,E=r.build,hard=Y.punch/E.firm,far=Y.punch*STRONG.kg/E.kg,down=frail(r)*hard>1.17||r.swayed*hard>.2,was=[r.vu,r.v],m=this.mate;r.vu+=o*JAB.shove[down?1:0]*far;r.v=max(3,r.v-.5);r.slip=atan2(r.vu,r.v);this.vu-=o*.45*STRONG.kg/Y.kg;this.hit=max(this.hit||0,.3);if('since'in m)m.since=0;q.met=2;
    if(down){if('falls'in m)m.falls++;r.tumble(null,{o,push:[r.vu-was[0],r.v-was[1]]});if(r.fall){r.fall.jab=1;r.fall.from=this}}else{r.jog=(r.jog||0)+atan2(was[0],was[1])-r.slip;r.struck(.85*hard,o,0)}
    this.events.push(['jab',down?'down':'hit',o,r])}
  // in the slipstream of another rider: 0 not at all, 1 right behind him. a second and a half after pulling out of it most of it is gone, which is what carries one past
  get wake(){let w=0;for(const r of this.others)w=max(w,this.wakeOf(r));return w}
  wakeOf(r){if(!r||r.crash||r.done||r.path!==this.path||r.v<6)return 0;const d=r.s-this.s;if(d<.5||d>WAKE[0])return 0;const w=WAKE[2]+WAKE[3]*d;return sst(w+.5,w,abs(r.u-this.u))*sst(WAKE[0],8,d)*sst(6,11,r.v)*mix(1,.82,r.tuck)}
  get swayed(){const q=this.sway;return q?q.k*(1-sst(.30,1.15,q.t)):0}
  // a lane that leaves the road (RUN.CUT): whoever rides off the edge where it begins is on it, and back on the road where it ends. way: the metre of the road he is at, or beside
  get way(){const P=this.path;return P.main?P.on(this.s):this.s}
  get aside_(){const P=this.path;return !!P.main&&this.s>P.a}
  // where the road forks both ways are paved beyond the edge of this one (mouth.js): the mouth, while he is in it, and how much room it adds on the side where he is
  get mouth(){const M=this.path.mouth;return M?.near(this.s)?M:null}
  get spare(){return this.mouth?.room(this.path,this.s,this.u)||0}
  // goes over to another line through the place where he is. x: where on it that is, at: from where on it the camera is looked for
  onto(Q,x,at){const P=this.path,s=this.s,h=P.at(s).h,[s1,u1]=x,q=Q.at(s1),b=this.slip+h-q.h,slip=b-2*PI*round(b/2/PI),c=this.cam,p=place(P,c.s,c.u),[cs,cu]=project(Q,p[0],p[1],at-(s-c.s));this.path=Q;this.s=s1;this.u=u1;this.ps+=s1-s;this.slip=slip;this.vu=this.v*(this.mouth?sin:Math.tan)(clamp(slip,-1.2,1.2));c.s=cs;c.u=cu;this.s0_=0}
  // the road forks at F, and whoever came first has taken the other way: from now on that is the road (fork.js). up to F the two are the same, metre for metre, so only somebody who is past it has to be looked for on the new one
  over(Q,F){const P=this.path.main||this.path,f=this.fall,on=(s,u)=>{const p=place(this.path,s,u);return project(Q,p[0],p[1],s)};if(P===Q)return;this.rocks=new Rocks(Q);this.cones=new Cones(this.rocks);this.parts=[];
    // whoever lies there stays where he is, and so does the camera. he gets up on the new road, or at the fork if he came off beyond it
    if(f){const c=this.cam;if(f.s>F){const x=on(f.s,f.u);[f.s,f.u]=abs(x[1])<RUN.HALF(x[0])+1?x:[F-6,0]}if(this.s>F)[this.s,this.u]=on(this.s,this.u);if(c.at)c.s=project(Q,c.at[0],c.at[1],c.s)[0];this.path=Q;return}
    // far above the fork nothing of it is in the picture yet. nearer, the camera already looks along the road behind it
    if(this.s<F-45&&!this.path.main){this.path=Q;return}const x=this.s<F?[this.s,this.u]:Q.mouth?Q.mouth.find(RUN,...place(this.path,this.s,this.u)):on(this.s,this.u);this.swing(Q,x,x[0])}
  // as onto(), for somebody who is seen: the new line runs another way here, and the camera looks along it. so it goes over to where it belongs on the new one at once (aim), and what that changes in the picture is taken back at first, and let go of within TURNS seconds: the camera swings round the rider
  swing(Q,x,at){if(this.alone&&!this.mates){this.onto(Q,x,at);return}
    const c=this.cam;c.s=this.s-c.back;const a=this.view().c;c.turned=null;this.onto(Q,x,at);this.aim(9,0);this.climb(9);this.hold(1/120);const b=this.view().c,P0=this.root().P,Z=[0,0,1],z=atan2(b.F[0],b.F[1])-atan2(a.F[0],a.F[1]),q=c.turned={t:0,z:z-2*PI*round(z/2/PI)},A=[a.R,a.U,a.F].map(spun(Z,-q.z)),B=[b.R,b.U,b.F];
    // z: how far about the plumb line, w and a: what is left without that, about the axis w, p: what is left of the place
    const w=[0,1,2].map(j=>A.reduce((t,v,i)=>t+cross(B[i],v)[j],0)),l=Math.hypot(...w);q.w=l>1e-6?mul(w,1/l):Z;q.a=atan2(l,A.reduce((t,v,i)=>t+dot(v,B[i]),0)-1);q.p=sub(sub(a.c,P0),spun(Z,q.z)(sub(b.c,P0)))}
  // set back to a place he has been past already, through no fault of his own: as after a fall, but none is counted
  setBack(s,u=0){if(this.alone){this.reset(s,4,u);this.pose=null;return}const n=this.falls;this.fall=null;this.s=s;this.getUp();this.falls=n;this.u=u;this.cam.u=u*.8}
  lane(){const P=this.path,C=P.main?P:laneOf(P);if(!C)return;const s=this.s,to=(Q,x,at)=>this.swing(Q,x,at);
    if(P.main){if(s>P.a+P.L+9){const d=P.skip;this.path=P.main;this.s+=d;this.ps+=d;this.cam.s+=d;return}
      if(s>P.a&&s<P.a+P.L&&abs(this.u)>P.half(s)-.05){const p=place(P,s,this.u);for(const g of s<P.a+60?[P.a+(s-P.a)]:s>P.a+P.L-45?[P.b-(P.a+P.L-s),P.b-20,P.b-32]:[]){const x=project(P.main,p[0],p[1],g);if(abs(x[1])<RUN.HALF(x[0])+.05){to(P.main,x,g);return}}}return}
    if(s>C.a+1&&s<C.a+60&&abs(this.u)>RUN.HALF(s)-.05){const p=place(P,s,this.u),x=project(C,p[0],p[1],s);if(x[0]>C.a&&x[0]<C.a+75&&abs(x[1])<C.half(x[0])+.05){to(C,x,s);this.events.push(['lane'])}}}
  step(dt,inp){const was=along(this.path);this.ride_(dt,inp);back_(was)}
  ride_(dt,inp){const Y=this.build; // inp: steer -1..1 (right +), slide bool, tuck bool, side: force which hand goes down (+1 right)
    const P=this.path,p=P.at(this.s),v=this.v,k=p.k;this.time+=dt;this.ps=this.s;const W=this.wx;W?.step(dt,this);if(this.crash){this.crash+=dt;this.sprawl(dt);this.traffic.step(dt,this);if(!this.alone){this.rocks.step(dt,this);this.cones.step(dt,this)}this.meet_(dt);this.mate?.step(dt);this.camera(dt);return}
    // over the line: up on the board, slowing down, on into the sun
    if(!this.done&&this.s>FINISH){this.done={t:this.time-(this.s-FINISH)/v};this.events.push(['finish'])}
    if(this.done){inp={steer:clamp((-.4-this.u)*.5-this.vu*.5,-.6,.6)}}
    let L=0;if(this.sway){this.sway.t+=dt;L=this.swayed;if(this.sway.t>1.15)this.sway=null;else if(L>.2)inp={...inp,tuck:false}}if(this.jog)this.jog=abs(this.jog)<1e-4?0:ease(this.jog,0,8,dt);
    if(this.tow||inp.hit||this.asks||this.traffic.list.length)inp=this.lift_(inp);
    if(inp.hit)this.jab(inp.steer);if(this.punch){const q=this.punch;q.t+=dt;if(!q.met&&q.t>=JAB.land)this.strike(q);if(q.t>=JAB.len)this.punch=null;else inp={...inp,tuck:false}}
    if(this.tow){this.hang(dt,inp);this.after(dt);return}
    // slow and folding up: he pushes. one push is always finished, unless he slides or is struck
    const K=this.kick,calm=!this.done&&!L&&!inp.slide&&this.slideW<.05,going=K.mode&&K.mode!=='out',wants=calm&&inp.tuck&&abs(this.lean)<(K.over||LEANS)[going?1:0]&&v<(K.till||Y.pushes||PUSHES)[going?1:0],foot=K.step(dt,v,wants,calm,this.moves.up>.45,swings(this.vehicle)?undefined:false,this.vehicle.sweep,this.lean)*K.beat*KICK*clamp(1.25-v/12,.2,1)*Y.kick;
    this.surge=foot;if(K.down)this.events.push(['push',v,K.c]);if(wants||K.mode&&!(K.mode==='out'&&K.o>.5))inp={...inp,tuck:false};if(this.vehicle.drift&&abs(this.drift)>.2)inp={...inp,tuck:false};   // nobody lies down on a sledge that stands across
    const last=this.held?this.vehicle.ends:7;let steer=inp.steer,skid=this.vehicle.skid,sl=inp.slide&&v>(Y.least??(skid?last:WALK))&&!this.guide;
    // a tap throws the board out for a moment and pulls the line in, holding on is the long slide that burns speed. which of the two it was is known when the key comes up
    if(sl)this.down=this.down||this.time;else if(this.down){if(this.time-this.down<TAP&&this.held&&skid)this.flick=.40-(this.time-this.down);this.down=0}
    if(this.flick>0){this.flick-=dt;sl=v>(Y.least??last)}
    // up on the board the wind brakes and there is room to lean, folded up small it hardly does either
    this.tuck=ease(this.tuck,inp.tuck&&!sl?1:0,(inp.tuck?4.5:3.4)*Y.quick,dt);
    // which way to throw it: where the rider steers, else where the road goes
    let side=0;if(sl){if(!this.held)this.thrown=this.time;side=this.held||inp.side||(abs(steer)>.35?sign(steer):abs(P.at(this.s+9).k)>.004?sign(P.at(this.s+9).k):steer<0?-1:1);this.held=side}else this.held=0;
    // the body follows the key itself: this.tuck, which wind and steering go by, is eased already, and twice eased is late
    this.moves.struck=L>.2;this.moves.step(dt*Y.quick,side,inp.tuck&&!sl?0:1,!!this.done,skid);const D=this.vehicle.drift?DRIFT.slides(this,W,steer):null,d=D?DRIFT.depth(this):this.moves.depth*skid;this.slideW=d;
    // how firmly he pulls at his brakes, if he has any
    const b=this.brakes=skid<1?ease(this.brakes,sl?1-skid:0,sl?10:15,dt):0;const sd=this.moves.clip?-1:1,rd=this.round;
    // turning force: carving holds a little under one g, less from a tuck, where there is no room to lean. a slide holds more and burns speed
    // far out beside the road the bend is a wider one, or a tighter one on its inner side: there it is reckoned as it really is
    // turns: what comes of the steering. a heavy one goes over a little later
    const lies=this.vehicle.lies,turns=Y.turn*mix(1,lies[2],this.tuck)*(this.turns=Y.late?ease(this.turns,steer,1/Y.late,dt):steer);
    const free=RUN.SIDES&&!this.tied&&!RUN.SHUT?.(P,this.s,sign(this.u)),beside=free?abs(this.u)-widthOf(P,this.s):0,need=v*v*k*(beside>0?mix(1,cos(this.slip)**2/max(.5,1-k*this.u),sst(0,1.5,beside)):1),grip=mix(holds(this.tuck,need,this.s)*mix(1,lies[1],this.tuck)*narrow(this,k),D?D.hold:15,D?D.w:max(d,ROUND.grip*rd))*(W?.grip??1)*Y.grip;let a=need*mix(mix(.82,.70,this.tuck),.95,max(d,ROUND.turn*rd))+turns*mix(mix(9.4,6.2,this.tuck),D?D.steer:9.5,d)-this.vu*mix(1.5,2.2,d)+(D?D.pull:0);if(L){a+=L*(this.sway.o*SWAY[0]-.3*steer*mix(9.4,9.5,d));const g=grip*(1-SWAY[1]*L);a=clamp(a,-g,g)}a=clamp(a,-grip,grip);
    // the first moment of any slide pulls the line in
    const j=this.held&&skid?this.time-this.thrown:9;if(j<TAP+.16)a+=this.held*TIGHT*skid*sst(0,.09,j)*(1-sst(TAP,TAP+.16,j));
    if(rd)a+=ROUND.out*this.skew*v*(1-b);
    // close to the edge the tyres bite a little harder, but only for a rider who slides, or who is up on the board and steers back in. nobody else is saved
    // paving that goes on beside the road, a side street or the mouth of the fork (spare), has its edge farther out
    const M=this.mouth,o=sign(this.u),far=max(this.spare,free?reach(P,this.s,o)-halfAt(this.s):0);if(this.vu*o>-.4)a-=o*sst(1.5,3.3,abs(this.u)-far)*max(EDGE[0]*(D?.25*d:d),steer*o<-.2?bites(this.tuck,this.s):0);
    // too far up a side street he brakes, turns round and is brought back to the road, whatever keys are held. that is no fall. in the mouth of the fork he rides where he likes
    const w=RUN.SIDES?widthOf(P,this.s):0;if(M)this.guide=0;else if(free&&!this.guide&&abs(this.u)>w+.5&&abs(this.u)>bound(P,this.s,o)-.6)this.guide=o;
    const g=this.guide;if(g){a=need+clamp((-g*4.4*sst(-.2,2.4,this.u*g-w+1.2)-this.vu)*5,-12,12);if(this.u*g<w-1)this.guide=0}
    // where the road forks he may stand far across the line he is measured by, so there it is reckoned with his real heading. and as long as it is open which way they go, whoever steers toward the other road is no longer led along this one: all the grip there is goes where he steers
    let head=0;{const o=M?.toward(this)||0;if(steer*o>0)a=o*max(o*a,mix(o*a,o*steer*grip,min(1,abs(steer)*1.5)))}
    // acc: what pulls at him, for the way he leans. whoever slides along a bank of snow is held by that, whatever he steers: he sits upright, a little away from it
    this.acc=this.along?-.5*this.along:a;{const t=this.vehicle.tail;if(t){const f=(l,x)=>sst(l[0],l[1],x);this.skew_=ease(this.skew_,t*b*f(ROUND.a,min(abs(a),1.6*need*sign(a)))*f(ROUND.v,v)*(1-.5*f(ROUND.fast,v))*sign(a),ROUND.rate,dt);this.skew=ease(this.skew,this.skew_,ROUND.rate,dt)}}if(M){const q=Math.asin(clamp(this.vu/v,-.98,.98));head=clamp(q+(a/v-k*v*cos(q)/max(.3,1-k*this.u))*dt,-1.37,1.37);this.vu=v*sin(head)}else this.vu+=(a-need)*dt;this.u+=this.vu*dt;
    {const w=this.done?0:this.wake;this.draft=ease(this.draft||0,w,w>this.draft?3.4:1.15,dt);if(this.draft>.5&&!this.drafted){this.drafted=1;this.events.push(['draft'])}else if(this.draft<.12)this.drafted=0}
    const pull=G*p.g*steep(p.g),drag=mix(DRAG[0],DRAG[1]*(this.small||1)*lies[0],this.tuck)*v*v*(1-WAKE[1]*this.draft*Y.wake)*Y.air+Y.wheels+(W?.roll??0),scrub=(D?D.drag-D.glide:0)+(D?b*stops(v,0)*D.heels:d*stops(v,1)+b*stops(v,0)*(1-ROUND.rub*rd))*(W?.brake??1)*Y.brake*narrow(this,k,-ACROSS*skid)+(L&&L*(1+SWAY[2]*v));this.v=this.done?ease(v,15,.9,dt):max(Y.floor??3,v+(pull-drag-scrub-(abs(a)>5?.5:0)+(this.push||0))*dt+foot);if(g)this.v=min(this.v,max(3.4,v-13*dt));
    const from=this.s;if(!this.done)this.top=max(this.top,this.v);if(M){this.vu*=this.v/v;this.s+=this.v*cos(head)*dt/max(.3,1-k*this.u)}else this.s+=this.v*cos(atan2(this.vu,this.v))*dt/max(.6,1-k*this.u);if(this.skew)this.slid+=(this.s-from)*this.stuck;
    // at a walk the least push from the side turns the way he goes by many degrees from one step to the next. a sledge that lies on its runners does not twitch like that: it is seen to come round softly (jog: for the eye alone)
    this.lean=ease(this.lean,clamp(atan2(this.acc,G)*(D?1:1-sst(0,.85,d)),-.52,.52),mix(7,14,d),dt);const was=this.slip;this.slip=M?head:atan2(this.vu,this.v);if(this.vehicle.snow)this.jog=(this.jog||0)+(was-this.slip)*(1-sst(2.5,6,this.v));if(D){DRIFT.slews(this,dt,turns/Y.turn,b,a,grip,steer,sl,need);if(this.crash)return}else if(this.vehicle.dives&&digs(this,dt))return;
    {const w=this.vehicle.drift?DRIFT.looks(this):.42;this.gaze=ease(this.gaze,clamp((P.at(this.s+24).h-p.h)*.55-this.slip-this.skew-(this.drift||0),-w,w),w>.43?7:3.2,dt)}this.feel.step(dt,this.mirrored);here(this.vehicle)?.steps?.(dt,this.mirrored);
    if(this.chain&&this.time-this.chainT>CHAIN)this.chain=0;
    // brakes are paid like a slide, but by how late he is with them: how hard he has to brake for the bend that comes. they need fewer metres, so each of those is worth more. a drift on runners is paid by how sharply the road bends, to the left as to the right
    if(d>.5||b>.5){this.slideM+=this.v*dt;this.slideRun+=this.v*dt;const q=this.v*dt*(b>.5&&!D?LATE[1]*worth(this.v,LATE[0]*this.late)+ROUND.pay*rd:worth(this.v,D?max(b>.5?this.late:0,d>.5?abs(need):0):need,this.vehicle.pays))*(W?.pay??1);this.score+=q;this.runPts+=q;this.slides+=q}else if(d<.05&&b<.05&&this.slideRun){this.lastRun=[this.slideRun,this.runPts];this.slideRun=this.runPts=0}
    if(RUN.CUT)this.lane();along(this.path);
    // edges: nothing holds the rider in. a warning shiver on the white line, and the first wheel in the gravel ends the ride. on snow there may be a bank that holds him after all (snow.js)
    const e=min(abs(this.u)-halfAt(this.s)-this.spare,free?over(this.path,this.s,this.u):9);if(e>-.28&&!(g&&this.v<7))this.hit=max(this.hit||0,.10+.5*(min(e,.3)+.28));const held=RUN.BANK?.(this,e,dt);if(!held&&e>.20&&!(g&&this.v<7)){this.tumble();if(this.crash)return}
    // on the way back, once he is slow, he keeps off the edges of the paving and glides along them
    if(g&&this.v<7&&e>-.4){const f=(s,u)=>over(this.path,s,u),a=(f(this.s+.4,this.u)-f(this.s-.4,this.u))/.8,b=(f(this.s,this.u+.4)-f(this.s,this.u-.4))/.8,q=min(e+.4,6*dt)/max(a*a+b*b,.2);this.s-=a*q;this.u-=b*q}
    this.traffic.step(dt,this);this.after(dt)}
  // what else goes on around him in this step
  after(dt){this.meet_(dt);if(!this.alone){this.rocks.step(dt,this);for(const h of this.rocks.hits)if(!h.told){h.told=1;if(!h.roll)this.events.push(['stone',h])}
      // a pebble rattles the board and costs a little speed, anything the size of a fist stops it dead
      const q=this.crash?null:this.rocks.touch(this);if(q){q.met=1;if(q.r>.125&&!this.done){this.tumble();this.fall.rock=q;}else{const x=1-.6*this.vehicle.soft;this.v*=1-.02*x;this.hit=max(this.hit||0,.5*x);this.events.push(['knock',.3*x])}}
      const b=this.birds;if(b){if(b.age>=0)b.age+=dt;else if(b.s-this.s<max(30,this.v*1.95)&&b.s>this.s-20||b.s-this.s<75&&this.traffic.list.some(q=>q.v>1&&abs(q.s-b.s)<20)){b.age=0;if(abs(b.s-this.s)<60)this.events.push(['birds'])}if(b.age>6||this.s>b.s+30)this.birds=null}
      if(!this.crash){this.cones.step(dt,this);for(const w of this.parts)if(!w.past&&this.s>w.site.at+(w.site.len||9)){w.past=true;const pts=(w.kind==='works'?200:250)*this.link();this.score+=pts;this.passes+=pts;this.events.push(['clear',w.kind,pts])}}else this.cones.step(dt,this)}
    // over the line he has a body of his own, which comes to rest there (rest.js). what goes on below it is for the cars and the clock
    if(this.rest&&this.mate&&!this.mates)this.v=min(this.v,max(0,(RUN.STOP-this.s)*.9));if(this.done&&!this.rest&&!this.crash&&this.s>FINISH){this.camera(dt);this.rest=new((here(this.vehicle)?.ending?.(Rest))||Rest)(this)}
    this.mate?.step(dt);if(this.rest)this.rest.step(dt);else this.camera(dt)}
  // a pickup that draws him along (tow.js). the key for the punch is the one he takes hold with, and lets go with. pressed too early it counts for a moment. somebody who could be punched goes first, unless a tailgate is close before him
  lift_(inp){if(this.alone||this.bot&&!this.tow)return inp;const T=this.tow;
    if(T){const gone=T.q.gone||!this.traffic.list.includes(T.q);if(gone||inp.hit&&T.t>.35||inp.slide&&T.t>.6||this.done)this.loose(gone?'end':'off');return{...inp,hit:false,slide:false}}
    let hit=inp.hit;const f=this.foe,near=f&&abs(f.s-this.s)<3.5&&abs(f.u-this.u)<3.2;let x=null;if(hit){x=within(this);if(x||!near&&hail(this)||nears(this)){hit=false;this.asks=this.time+PATIENT}}
    if(!x&&this.asks){if(this.time>this.asks)this.asks=0;else x=within(this)}x??=within(this,true);
    if(x&&this.slideW<.35&&!this.punch){this.tow=new Tow(this,...x);this.asks=0;this.held=this.flick=this.down=0;this.events.push(['tow','on',x[0]])}
    else{const q=hail(this);if(q&&q!==this.hailed&&!q.wait&&q.s-this.s<30){this.hailed=q;this.events.push(['tow','near',q])}}
    return hit===inp.hit?inp:{...inp,hit}}
  // he lets go, and swings out to the left with what speed he has. he is still right behind it: his hand does not take hold of the same one again by itself (freed), only with the key
  loose(how){const T=this.tow;if(!T)return;T.q.free=FREE;this.freed=T.q;this.tow=null;this.v=max(3,this.v);this.vu=min(this.vu,0)-.9;this.slip=atan2(this.vu,this.v);this.events.push(['tow',how,T.q])}
  // one step behind it. in a race the cars have moved already when he takes hold
  hang(dt,inp){const T=this.tow,P=this.path,Y=this.build;this.traffic.step(dt,this);if(this.crash||this.tow!==T)return;
    if(!T.t&&this.mates)T.ds+=T.q.v*dt;const u0=this.u,S=T.step(this,dt,inp.steer),k=P.at(S.s).k,v=S.v,d=(this.moves.step(dt*Y.quick,0,1,false,this.vehicle.skid),this.brakes=0,this.skew=this.skew_=ease(this.skew,0,8,dt),this.slideW=this.moves.depth);this.kick.step(dt,max(v,3),false,false,false);this.surge=0;this.moves.struck=false;
    this.s=S.s;this.u=S.u;this.v=v;this.vu=clamp((S.u-u0)/dt,-3,3);this.turns=this.held=this.flick=this.down=this.guide=0;this.tuck=ease(this.tuck,0,3.4,dt);this.draft=ease(this.draft,0,2,dt);
    const p=P.at(this.s),a=this.acc=v*v*k;this.lean=ease(this.lean,clamp(atan2(a,G)*(1-sst(0,.85,d)),-.4,.4),6,dt);{const h=S.h-p.h;this.slip=ease(this.slip,h-2*PI*round(h/2/PI),7,dt)}
    {const w=this.vehicle.drift?DRIFT.looks(this):.42;this.gaze=ease(this.gaze,clamp((P.at(this.s+24).h-p.h)*.55-this.slip-(this.drift||0),-w,w),w>.43?7:3.2,dt)}this.feel.step(dt,this.mirrored);here(this.vehicle)?.steps?.(dt,this.mirrored);if(this.chain&&this.time-this.chainT>CHAIN)this.chain=0;if(this.slideRun&&d<.05){this.lastRun=[this.slideRun,this.runPts];this.slideRun=this.runPts=0}}
  // his hand on the tailgate, for his bones: where it lies, and how firmly. let go of, it stays a moment where it was, longer for whoever has a bar to come back to: that is farther behind him
  get grip_(){const T=this.tow,G=this.grasp;if(T){const p=inOwn(T.hand(this),this.root(),this.goofy);this.grasp={p,w:T.w,t:this.time,k:T};return this.grasp}
    if(!G)return null;const w=G.w*(1-sst(0,this.vehicle.size.long?.6:.35,this.time-G.t));if(w<=.01){this.grasp=null;return null}return{...G,w}}
  // people on foot, cows and sheep. in a race they belong to everybody, and are moved there (race.js)
  meet_(dt){const L=this.beings;if(!L)return;if(!this.mates&&!this.boss){L.step(dt,[this,this.mate?.r].filter(Boolean),this.traffic.list);this.hears(L);const o=!this.crash&&!this.done&&L.past(this);if(o){const pts=150*this.link();this.score+=pts;this.passes+=pts;this.events.push(['clear',o.kind,pts])}}
    if(this.crash||this.done||this.aside_)return;const q=L.touch(this);if(q&&!q.hit){this.tumble();if(this.crash){q.hit=1;q.goes=q.goes||1;q.wait=0;this.fall.beast=q;this.events.push([q.k===4?'moo':'baa',q])}}}
  hears(L){for(const[what,q]of L.said)if(abs(q.s-this.s)<90)this.events.push([what,q]);if(!this.mates)L.said.length=0}
  // off the board: into the gravel, or into a car. the body then moves by itself (fall.js) and this place on the road follows it
  // hit: thrown off by the other rider: o which way, 1 right, push: how much faster that made him, to the right and ahead, m/s
  tumble(by=null,hit=null){this.tow=this.grasp=null;this.brakes=0;if(this.rest){this.rest.struck(by);return}const p=this.path.at(this.s),h=p.h+this.slip,o=hit?.o||sign(this.u)||1;this.crash=1e-3;this.hit=1;
    this.fall={by,s:this.s,u:this.u,v:[sin(h)*this.v,cos(h)*this.v,-p.g*this.v],out:[cos(p.h)*o,-sin(p.h)*o,0],car:by?[sin(p.h)*by.v*by.dir,cos(p.h)*by.v*by.dir,0]:null,root:this.root(true),cur:this.moves.cursors(this.goofy),life:this.life(),lean:this.feel.bank.x,drift:this.goofy?-this.drift:this.drift,low:this.slideW,slip:this.build.slip,falls:this.vehicle.falls,P:null,V:null,...(hit?{[hit.tips?'tips':'mate']:hit.tips||1,push:[cos(p.h)*hit.push[0]+sin(p.h)*hit.push[1],-sin(p.h)*hit.push[0]+cos(p.h)*hit.push[1],0]}:{})};
    this.punch=null;this.events.push(['crash',by])}
  // after a fall: up again and back on the board, on the road where he came off it. the clock has run on and so has Nico, that is what a fall costs. points and everything met on the way stay. RUN.FALLEN: how fast he starts again (from), and how long he takes to get up however much in a hurry he is (least), where a road wants more than the usual
  getUp(){const was=along(this.path);this.up_();back_(was)}
  up_(){const f=this.fall,s=clamp(f?.s??this.s,START[0]+1,FINISH-6),h=halfAt(s),way=this.rocks?.way(s,6)||this.cones?.way(s,6)||this.beings?.way(s,6),u=way?clamp((way[0]+way[1])/2,-h+.6,h-.6):clamp((f?.u??0)*.35,-h+.8,h-.8);
    Object.assign(this,DRIFT.zero(),{s,u,v:RUN.FALLEN?.from??3,vu:0,lean:0,slideW:0,slip:0,tuck:0,flick:0,down:0,held:0,thrown:-9,moves:new Moves(),slideRun:0,runPts:0,lastRun:null,crash:0,fall:null,near:null,gaze:0,feel:new Feel(STYLES.rider),ps:s,chain:0,chainT:-9,sway:null,jog:0,brakes:0,skew:0,skew_:0,hit:0,back:0,kick:new(this.vehicle.pump?Pump:Push)(),punch:null,rested:0,draft:0,drafted:0,guide:0,turns:0,rest:null,tow:null,grasp:null,asks:0});this.falls=(this.falls||0)+1;
    this.traffic.list=this.traffic.list.filter(q=>q.parked||q.tow&&q.s>s+4||!q.stop&&Math.abs(q.s-s)>(q.dir<0?45:12));   // the car he lay under has driven off, and none is right upon him
    const m=this.mate;if(m&&!m.pal){m.since=9;m.by=m.o=0;m.past=[];if(m.r.crash){const a=clamp(s+7,s,FINISH-2);m.r.reset(a,4,clamp(-u||.6,-h+.8,h-.8));m.r.pose=null}}
    const[,,,,H0=0,B0=0]=this.vehicle.seen;this.cam={s:s-3.1-B0,u:u*.8,up:1.04+H0,roll:-.03,fov:64,back:3.1+B0,sh:0,look:0,side:fly(s)[0],lv:1};for(let i=0;i<30;i++)this.camera(1/60)}
  // far down the bank, or so deep inside a hairpin that the road is no longer a place to look from
  // why he went off the road, for whoever hasn't learnt it yet: 'fast' for the bend, or 'cut' it on the inside. nothing on a straight, and nothing for cars and stones, which can be seen
  get why(){if(!this.crash||this.fall?.by||this.fall?.rock||this.fall?.mate)return'';let k=0;for(let a=-14;a<8;a+=2){const q=this.path.at(this.s+a).k;if(abs(q)>abs(k))k=q}return abs(k)<.006?'':this.u*k>0?'cut':this.v*this.v*abs(k)>5?'fast':''}
  get gone(){return this.u<-30||this.u*this.path.at(this.s).k>.6}
  sprawl(dt){const f=this.fall;if(f.P){for(let i=0;i<2;i++){const q=this.path.at(this.s),x=f.P[0]-q.x,y=f.P[1]-q.y;this.s+=clamp(x*sin(q.h)+y*cos(q.h),-20*dt,20*dt);this.u=x*cos(q.h)-y*sin(q.h)}this.v=Math.hypot(...f.V);f.off=abs(this.u);
      // every hard knock shakes the camera and is heard. the fall is over once the body has lain still for a moment
      const j=f.sim?.jolt||0;if(j>.25){this.hit=max(this.hit||0,.95*j);this.events.push(['knock',j])}if(f.sim)f.sim.jolt=0;f.still=this.v<.9&&(f.sim?.rest??1)>.95?(f.still||0)+dt:0}
    else{this.v=max(0,this.v-(6+(f.by?40:0))*dt);this.s+=this.v*dt}
    this.slideW=ease(this.slideW,0,3,dt);this.lean=ease(this.lean,0,3,dt)}
  camera(dt){
    // a fall is watched from the road beside it. the body slows and the camera does not at once, so it comes closer. when the body goes far down the bank the camera goes after it: never farther off than REACH,
    // high enough to see it over the ground, and zoomed so that it stays about the same size
    if(this.crash){const c=this.cam,P=this.path,B=this.fall.P||this.root().P,V=this.fall.V||[0,0,0];c.lv=ease(c.lv,.3,3,dt);c.back=ease(c.back,this.fall.by?4.8:3.0,this.fall.by?6:2.6,dt);c.side=ease(c.side,0,2.6,dt);c.roll=ease(c.roll,0,2.5,dt);c.turn=ease(c.turn||0,0,4,dt);
      if(!c.at){const a=place(P,c.s,this.lens(c.u,c.s),0);c.at=[a[0],a[1]];c.vel=[V[0],V[1]]}
      const q=P.at(this.s),S=sin(q.h),C=cos(q.h),lat=clamp(this.u*.62,-RHW+1,RHW-1)-this.u,o=[-S*c.back+C*lat,-C*c.back-S*lat],far=Math.hypot(...o),k=far>REACH?REACH/far:1,w=[0,0];
      for(let i=0;i<2;i++){c.vel[i]=ease(c.vel[i],V[i],8,dt);c.at[i]+=c.vel[i]*dt;c.at[i]=ease(c.at[i],B[i]+o[i]*k,2.8,dt)}
      // where that is beside the road: not inside the rock, and how high the ground is there
      const land=(x,y)=>{let s=c.s;for(let i=0;i<2;i++){const p=P.at(s);s+=clamp((x-p.x)*sin(p.h)+(y-p.y)*cos(p.h),-4,4)}const p=P.at(s),u=(x-p.x)*cos(p.h)-(y-p.y)*sin(p.h);return[s,u,(abs(u)>RHW?this.fall.sim?.land?.high(x,y,B[2]+4):null)??p.z+(abs(u)<RHW?crown(u):profile(s,u))]};
      let[s,u,z]=land(...c.at);c.s=s;const T=this.fall.sim?.wall;if(T&&!(T.behind&&abs(land(B[0],B[1])[1])>4.6)){const l=T[u>0?'R':'L'],m=l[clamp(round(s/2),0,l.length-1)]-.7;if(abs(u)>m&&m>0){const p=P.at(s),d=(abs(u)-m)*sign(u);c.at[0]-=cos(p.h)*d;c.at[1]+=sin(p.h)*d;u-=d;z=land(...c.at)[2]}}c.u=u;
      // it steps around trunks, poles and signs, both those it would stand against and those between it and the body, and looks up to half a second ahead, since it flies along with the body
      const A=c.at,lx=B[0]-A[0],ly=B[1]-A[1],L=Math.hypot(lx,ly)||1;
      for(const T of this.fall.sim?.things||[]){if(abs(A[0]-T[0])>16||abs(A[1]-T[1])>16||T[3]<z+c.up-.6)continue;let m=0,wx=0,wy=0;for(const t of[0,.15,.3,.45]){const x=A[0]+V[0]*t-T[0],y=A[1]+V[1]*t-T[1],a=clamp(-(x*lx+y*ly)/L,0,L-.6),px=x+lx/L*a,py=y+ly/L*a,d=Math.hypot(px,py)||1e-3,room=T[4]+mix(1.15,.3,a/L),k=(room-d)/max(.35,1-a/L)*(1-t);if(k>m){m=k;wx=px/d*k;wy=py/d*k}}w[0]+=wx;w[1]+=wy}
      // all of him stays in the picture until he lies still: from helmet to shoes, wherever he is thrown. first the aim gives way, and only what is still outside then opens the view a little
      {const N=this.fall.sim?.N,q=c.seen;let go=0,wide=1;if(N&&q){let lo=9,hi=-9,sd=0;for(const p of Object.values(N)){const d=sub(p.x,q.at),z=max(.6,dot(d,q.f)),y=dot(d,q.U)/z/q.T,e=(p.r+.05)/z/q.T;lo=min(lo,y-e);hi=max(hi,y+e);sd=max(sd,abs(dot(d,q.R))/z/q.T*.5625+e)}
        const half=(hi-lo)/2;wide=clamp(max(half/.86,sd/.92),1,1.7);go=half>.86?(hi+lo)/2:lo<-.90?lo+.90:hi>.82?hi-.82:0}
        c.aim=ease(c.aim||0,clamp(go,-1.2,1.2),abs(go)>abs(c.aim||0)?16:3,dt);c.wide=ease(c.wide||1,wide,wide>(c.wide||1)?12:1.6,dt)}
      {const q=Math.hypot(...w),k=q>1.8?1.8/q:1;c.av=[0,1].map(i=>ease(c.av?.[i]||0,w[i]*k,6,dt))}
      let up=(this.fall.by?1.25:1.02)+.25*clamp(L-2.6,0,2.4);for(const k of[.2,.35,.5,.65,.8]){const g=land(A[0]+lx*k,A[1]+ly*k)[2];up=max(up,(g+.34-(B[2]+.1)*k)/(1-k)-z)}c.up=ease(c.up,min(up,3.6),up>c.up?5:2.4,dt);c.z=ease(c.z??z,z,9,dt);
      const D=Math.hypot(A[0]+c.av[0]-B[0],A[1]+c.av[1]-B[1],c.z+c.up-B[2]);c.fov=ease(c.fov,clamp(114.6*Math.atan(1.5/D),24,54),2.4,dt);
      c.hit=ease(c.hit||0,0,5,dt);if(this.hit){c.hit=max(c.hit,this.hit);this.hit=0}this.free(dt);return}
    const c=this.cam,d=this.slideW,[,up,back]=fly(this.s),low=this.lain*(1-d),[H_,B_,,,H0=0,B0=0]=this.vehicle.seen,high=(1-this.tuck)*(1-d),o=this.intro?1:0,was=c.slid??d;if(abs(d-was)>.03+9*dt){c.lag=was+this.sideways-2*d;c.lagged=0}else if(c.lag&&(c.lagged+=dt)>LAG)c.lag=0;c.slid=d;c.lv=ease(c.lv,o?0:1,1.6,dt);c.back=ease(c.back,mix(mix(back+OPENING.room+.022*(this.v-18)+.55*(1-this.tuck)+.45*(c.tow||0)+B_*low+B0*high,3.55+OPENING.room*.6,d),OPENING.back,o),2.6,dt);c.tow=ease(c.tow||0,this.tow?1:0,this.tow?1.6:1.1,dt);if(c.tow<1e-4)c.tow=0;
    c.up=ease(c.up,mix(mix(up+.12*(1-this.tuck)+.62*c.tow+H_*low+H0*high,.94,d),OPENING.up,o),mix(1.7,2.4,o),dt);c.fov=ease(c.fov,mix(62,72,sst(14,34,this.felt))+2*d,1.5,dt);if(this.vehicle.feels!==1)c.open=ease(c.open||0,10*(sst(14,34,this.felt)-sst(14,34,this.v)),1.5,dt);this.aim(dt,o);if(c.turned&&(c.turned.t+=dt)>TURNS)c.turned=null;
    c.hit=max(ease(c.hit||0,0,5,dt),.36*this.strain);if(this.hit){c.hit=max(c.hit,this.hit);this.hit=0}this.climb(dt);this.hold(dt);this.free(dt)}
  // how much of its own place the camera has (seen in vehicles.js): as far as he is folded up or lies back, and all of it where he lies all the time
  get lain(){return this.vehicle.seen[3]?1:this.tuck}
  // how far over he is seen to lean, for the camera, which leans along a little. whoever holds a bar leans more calmly than what draws him to the side (holds in motion.js)
  get leans(){return this.vehicle.bar?this.feel.bank.x*(this.goofy?-1:1):this.lean}
  // what of the camera goes by the line of the road: where it stands along and beside it, how it leans and where it looks
  aim(dt,o){const c=this.cam,d=this.slideW,k=this.path.at(this.s+4).k,side=fly(this.s)[0];
    // how much of a bend is coming up in the next second and a half: the camera then moves in behind the rider and turns to where the road goes, before the rider gets there
    let b=0;for(let a=-3;a<this.v*1.5;a+=3)b=max(b,abs(this.path.at(this.s+a).k)*(a>this.v?1.5-a/this.v/2*1:1));c.bend=ease(c.bend||0,sst(1/150,1/70,b),3.2,dt);
    c.s=this.s-c.back;c.side=ease(c.side,mix(side*(1-d)*(1-.62*c.bend),-.75,c.tow||0),2.6,dt);
    if(RUN.SIDES){const x=this.yard(c.s+this.v*.35,this.u,this.yard(c.s,this.u,this.berth-RHW-.3));if(dt>1){c.room=x;c.room_=0}else{const w=3.5;c.room??=0;c.room_=(c.room_||0)+(w*w*(x-c.room)-2*w*(c.room_||0))*dt;c.room+=c.room_*dt}}
    // past: how far it stands to the side of one who lies back, so that it sees his legs past his helmet. slowly, or it would swing each time he sits up, and not out over the edge of the road
    const X=this.vehicle.seen[2];c.past=X?ease(c.past||0,X*this.lain*(1-d)*(1-o)*clamp((halfAt(this.s)-this.u*sign(X))/1.2,0,1),1.6,dt):0;
    // it keeps up with the rider: aimed a little ahead of the sideways move, so that nothing trails behind. where it stands to the side of him all the time it comes to the edge of the road before he does, and is to slow down there: it stopped dead, and the picture swung round to him in one step
    {const u=(this.u+this.vu*.13)*mix(.94,.80,o)-k*16*.35-.30*d*sign(k||1)+c.side+c.past;c.u=ease(c.u,this.vehicle.seen[3]?this.lens(u,c.s):u,mix(8,3.4,o),dt)}c.roll=ease(c.roll,(-.055*k*44-.05*this.leans)*mix(.4,1,this.vehicle.hand),3,dt);c.look=ease(c.look,clamp(k*30,-1,1),2.5,dt);this.look(dt,o)}
  // how far from the middle of the road the camera may be: over the road, and out beside it only as far as he himself is out there. in the mouth of the fork it goes with him. less: so much closer
  get berth(){return RHW+.3+(RUN.SIDES?max(0,abs(this.u)-widthOf(this.path,this.s)):0)}
  // and only as far as the paving goes where it stands itself, some metres behind him (c.room). RUN.EYE: where a wall stands in the lane it stays before that (stones.js)
  lens(u,s,less=0,most=min(this.berth,RHW+.3+(this.cam.room??9))){const w=max(most,RHW+.3+(this.path.mouth?.wide(s)||0))-less;u=clamp(u,-w,w);return RUN.EYE?RUN.EYE(u,s):u}
  // how far beside the road, on the side of u, the paving goes on at the metre s, m at most
  yard(s,u,m){if(m<=0)return 0;const P=this.path,o=sign(u),w=widthOf(P,s);let x=0;while(x<m&&over(P,s,o*(w+x+.5))<-.2)x+=.5;return min(x,m)}
  // how much higher than the middle of the road the ground lies beside it. M: the mouth of the fork, if it is near
  soil(s,u,M){const P=this.path;if(M?.near(s)){const[x,y]=place(P,s,u,0);return M.ground(x,y,1)-P.at(s).z}const w=widthOf(P,s);return abs(u)<=w?0:over(P,s,u)<.1?lift(P,s,u):P.main?0:max(0,profile(s,u))}
  // c.rise: how much higher than the middle of the road the ground lies below it, or where he is
  climb(dt){const c=this.cam,P=this.path,M=P.mouth?.near(c.s)?P.mouth:this.mouth;if(!RUN.SIDES&&!M)return;if(!M&&this.berth<=RHW+.3&&!(c.rise>.005||c.rise<-.005)){c.rise=0;return}
    const g=(s,u)=>this.soil(s,u,M);let z=max(g(c.s,this.lens(c.u,c.s)),g(this.s-c.back*.5,(this.u+c.u)/2),.8*g(this.s,this.u));
    // the hand holds it somewhat behind that place, where the ground may lie higher
    if(c.h){const q=add(place(P,c.s,this.lens(c.u,c.s),0),c.h.off),[s,u]=project(P,q[0],q[1],c.s);z=max(z,P.at(s).z+g(s,u)-q[2]-.15)}c.rise=ease(c.rise||0,z,z>(c.rise||0)?12:4,dt)}
  // a house between the camera and him (walls.js): the camera swings round him to where the view is open. c.free: a: how far it is turned, k: at which share of its distance it stands, z: how much higher, for the ground there. it is kept apart from the ride like c.h, and is gone (null) wherever no house is in the way
  // it looks ahead along the road for as long as such a swing takes. what it finds is only an aim: a, k and z follow softly, and let go more slowly than they take hold
  free(dt){const T=RUN.WALLS,c=this.cam,P=this.path,f=this.fall;if(!T||this.alone&&!this.mates)return;let q=c.free;if(!q){c.wait=((c.wait||0)+1)%4;if(c.wait)return}
    const chest=(s,u)=>{const p=place(P,s,u,0);return[p[0],p[1],p[2]+(c.rise||0)+.95]},C=f?.P?[f.P[0],f.P[1],f.P[2]+.1]:chest(this.s,this.u),B=T.near(C[0],C[1]);if(!q&&!B)return;
    if(!q||!(q.n++%4)){let V=null;if(B){const X=c.turned&&!f?c.turned:null,up=c.up+(c.rise||0),off=c.h&&!f?c.h.off:[0,0,0],A=c.at?[c.at[0]+c.av[0],c.at[1]+c.av[1],c.z+c.up]:add(place(P,c.s,this.lens(c.u,c.s),up),off);
        if(X){const k=1-sst(0,TURNS,X.t),o=spun([0,0,1],X.z*k)(sub(A,C));for(let i=0;i<3;i++)A[i]=C[i]+o[i]+X.p[i]*k}
        V=[[A,C]];if(f)for(const t of[.2,.4]){const d=mul(f.V||[0,0,0],t);V.push([add(A,d),add(C,d)])}
        // where he will be, and where the camera will be then, if no house were there
        else if(!X)for(const t of[.2,.4,.65]){const k=P.at(this.s).k,s=this.s+this.v*cos(this.slip)*t/clamp(1-k*this.u,.6,3),u=this.u+this.vu*t,n=chest(s,u);if(over(P,s,u)>0||at(B,n))break;
          const m=max(0,abs(u)-widthOf(P,s)),r=mix(c.room||0,this.yard(s-c.back,u,m),1-(1+3.5*t)*Math.exp(-3.5*t));V.push([add(place(P,s-c.back,this.lens(c.u+u-this.u,s-c.back,0,RHW+.3+min(m,r)),up),spun([0,0,1],P.at(this.s).h-P.at(s).h)(off)),n])}}
      if(!q){if(!inWay(B,V))return;q=c.free={a:0,k:1,z:0,va:0,vk:0,n:1,to:[0,1]};dt*=4}
      q.to=V?open(B,V,q.a):[0,1];q.o=V?sub(V[0][0],C):null}
    const go=(k,to,w)=>{const v='v'+k;q[v]+=(w*w*(to-q[k])-2*w*q[v])*dt;q[k]+=q[v]*dt},[a,k]=q.to;go('a',a,abs(a)>abs(q.a)?6:3);go('k',k,k<q.k?7:3);
    // the ground under where it stands now
    {const x=q.o;let z=0;if(x){const cs=cos(q.a)*q.k,sn=sin(q.a)*q.k,X=C[0]+x[0]*cs+x[1]*sn,Y=C[1]+x[1]*cs-x[0]*sn,[s,u]=project(P,X,Y,c.s);z=max(0,P.at(s).z+this.soil(s,u,P.mouth?.near(s)?P.mouth:null)+.5-C[2]-x[2])}q.z=ease(q.z,z,z>q.z?9:3,dt)}
    if(!q.to[0]&&q.to[1]===1&&abs(q.a)<2e-4&&abs(q.va)<1e-3&&1-q.k<2e-4&&abs(q.vk)<1e-3&&q.z<1e-3)c.free=null}
  // somebody rides behind with the camera in his hand. all of it is kept in c.h, which only view() reads: Nico keeps clear of the line from c.s and c.u through the rider, so those stay what the ride makes of them
  hold(dt){const K=GRASP[HAND.k]||0,Q=ROUGH[HAND.k],c=this.cam;if(!K){c.h=null;return}
    const P=this.path,t=this.time,v=this.v,d=this.slideW,q=sst(8,27,this.felt),on=c.lv,h=c.h=c.h||{v,gap:0,x:0,z:0,nod:0,yaw:0,tip:0,gust:0,in:0,low:0,wide:0,turn:0,road:0,step:0,off:[0,0,0]};
    // a weight on a spring, pushed: f swings a second, z how soon they die away
    const swing=(k,push,f,z)=>{const w=2*PI*f,V=k+'_';h[V]=(h[V]||0)+(push-w*w*h[k]-2*z*w*(h[V]||0))*dt;h[k]+=h[V]*dt},kick=(k,x)=>{h[k+'_']=(h[k+'_']||0)+x};
    // he gets away while he gains speed and is caught up with while he brakes, both a moment late
    const acc=(v-h.v)/dt;h.v=v;swing('gap',1.9*K*Math.tanh(acc/3.2),.27,.62);kick('gap',.45*K*(this.surge||0)); // with every push of the foot he shoots ahead
    // the road comes through to the hand: a small knock every few metres, a harder one now and then
    const slab=this.s<(RUN.PLATES_TO||0),i=Math.floor(this.s/(slab?2:5.5));if(i!==h.step){h.step=i;const r=rough(i),b=sin(i*47.3)*24634.633,e=b-Math.floor(b),j=Q*q*(r>.86?1:.42*r)*(slab?.8:1)*this.vehicle.rough;kick('nod',.11*j);kick('z',-.10*j);kick('tip',.13*j*(e-.5));kick('yaw',.06*j*(e-.5))}
    // a car that rips past pushes the air before it and drags some behind: away from it, then back
    let w=0;const cs=c.s+h.in*c.back;for(const o of this.traffic.list){const a=(o.s-cs)/3,r=abs(v-o.v*o.dir);if(o.parked||abs(a)>3||r<4)continue;const e=Math.exp(-a*a)*(r/40)**2/max(.8,abs(o.u-c.u)-.6);w+=sign(c.u-o.u)*e*(a>0?1:-.35);h.gust=max(h.gust,min(1,1.5*e))}
    h.gust=ease(h.gust,0,3.2,dt);swing('x',16*K*w,1.1,.42);swing('yaw',-2.8*K*w,1.7,.30);swing('tip',5*K*w,1.5,.32);swing('nod',0,4.6,.26);swing('z',0,3.4,.32);
    // the way into a bend: he looks to where the road goes a second and a half ahead, sooner than the rider
    {const L=clamp(v*1.45,18,44),a=place(P,c.s,c.u),b=place(P,this.s+L,0),p=P.at(this.s+2).h;let u=atan2(b[0]-a[0],b[1]-a[1])-p;u-=2*PI*round(u/2/PI);let m=0;for(let a=0;a<v*2;a+=4)m=max(m,abs(P.at(this.s+a).k));h.turn=ease(h.turn,on*sst(1/170,1/75,m)*clamp(u*.62-c.turn,-.13,.13),3.4,dt)}
    // where it feels faster than it is (feels), the lens opens by that and the road streams past faster. he himself is to stay as large as at his true speed: so much nearer the camera comes, k, on the line from it to him, and nothing of him moves in the picture. open: how many degrees wider the lens is by that. across in a drift he needs the room
    const fast=this.vehicle.feels!==1,q_=fast?mix(sst(8,27,v),q,d):q;h.in=ease(h.in,on*min(.36,.25*q_+.05*d+.03*(K-1)),2.2,dt);h.low=ease(h.low,on*(.13*d*clamp((c.up-.55)/.4,0,1)-.08*q_),2.4,dt);h.wide=ease(h.wide,on*(9*sst(11,28,this.felt)-2*d)*mix(1,K,.5),1.3,dt);if(fast){h.open=ease(h.open||0,on*9*(sst(11,28,this.felt)-sst(11,28,v))*mix(1,K,.5),1.3,dt);h.calm=ease(h.calm??1,1-d,3,dt)}const half=(c.fov+h.wide)*PI/360,k=fast?mix(1,Math.tan(half-((c.open||0)+h.open)*PI/360)/Math.tan(half),on*h.calm):1;
    // low in a slide, and at speed a hand higher than it would be, so that he sees past the back in front of him: to the inner side of the next bend and to whoever rides ahead (test/eye.mjs --rides counts it)
    // where that puts the camera: along the line to the rider, hardly ever nearer than two and a half metres, farther back while he holds it high, and beside it. nearer, the board would leave the picture and the view would have to dip after it
    const near=2.5+1.4*sst(1.0,1.4,c.up-h.low)+this.vehicle.shows.back*sst(.05,.5,abs(this.drift||0)),D=c.back*(1-h.in)+(h.gap+.9*K*q*wob(t,36,.13))*on,x=1-k*(near+.3*Math.log(1+Math.exp((D-near)/.3)))/c.back*on-(1-on)*(D/c.back),m=K*on*mix(.4,1,q)*this.vehicle.hand,A=place(P,c.s,this.lens(c.u,c.s),0),B=place(P,c.s+x*c.back,this.lens(mix(c.u,this.u,x)+h.x+m*(.62*wob(t,21,.15)+.10*wob(t,22,.5)),c.s+x*c.back,.1),0);
    h.off=sub(B,A);h.off[2]+=h.z-h.low-(c.up-h.low-.55)*(1-k)+m*.05*wob(t,23,.33)+on*Q*.006*wob(t,24,1.7);
    // the hand itself: it drifts, it corrects, it trembles. nothing of it is faster than thirty pictures a second can show
    const g=Q*on*mix(.4,1,q)*(1+.9*d)*(1+1.8*h.gust);h.a=[h.yaw+m*.034*wob(t,25,.24)+g*(.0085*wob(t,26,.9)+.0016*wob(t,27,2.7)+.0006*wob(t,28,6.1)),h.nod+m*.010*wob(t,29,.3)+g*(.0045*wob(t,30,1.1)+.0014*wob(t,31,2.9)+.0008*wob(t,32,6.4)),h.tip+m*.016*wob(t,33,.35)+g*(.0045*wob(t,34,1.3)+.0012*wob(t,35,4.1))-(K-1)*on*1.5*(.040*P.at(this.s+4).k*44+.055*this.leans)];
    // he looks down the road, to where it is in a second and a third, about as much as at the rider: so the rider wanders through the picture, and a bend opens before it is reached
    {const b=place(P,this.s+clamp(v*1.35,18,40),0);h.far=atan2(b[0]-A[0]-h.off[0],b[1]-A[1]-h.off[1]);h.road=ease(h.road,.5*on,1.6,dt)}}
  // the turn, to the right, that brings the road two thirds of a second to a second ahead toward the middle of the picture. only in bends: on a straight the picture stays as it was
  look(dt,o){const c=this.cam,P=this.path,a=place(P,c.s,c.u),L=clamp(this.v*.9,12,28),q=place(P,this.s+L,c.u*.5),t=atan2(q[0]-a[0],q[1]-a[1])-P.at(this.s+2).h;
    c.turn=ease(c.turn||0,(1-o)*c.bend*clamp((t-2*PI*round(t/2/PI))*TURN,-.36,.36),5,dt)}
  // what his body does on top of the clip that runs (motion.js)
  // which way round he stands: chosen on the start screen, for each of the two. his movements are worked out as if he stood regular, on a road seen in a mirror, and the picture is turned over (root)
  get goofy(){return goofy(this.no??(this.alone?1:0))}
  get mirrored(){if(!this.goofy)return this;const s=this.sway,m=this.moves;return Object.create(this,{acc:{value:-this.acc},vu:{value:-this.vu},gaze:{value:-this.gaze},moves:{value:Object.create(m,{clip:{value:1-m.clip}})},sway:{value:s&&{...s,o:-s.o}}})}
  life(){let l=this.feel.life(this.mirrored);const K=this.kick.now;if(K)l={...l,rest:l.rest*(1-shares(K).arms),kick:K};{const q=this.grip_;if(q)l={...l,rail:q}}return this.punch?{...l,jab:{t:this.punch.t/JAB.len,o:this.punch.o*(this.goofy?-1:1),q:this.punch}}:l}
  // where the rider's own frame sits in the world
  // the three directions stand exactly at right angles. a fall keeps this frame while the body slides on, and half a degree off had put him 30 cm into the bank after 40 m
  // flat: not turned over, for a body that falls
  root(flat){const p=this.path.at(this.s),M=this.mouth,w=this.skew,U=w?this.u-SWUNG*sin(w):this.u,P=place(this.path,this.s,U,M?0:lift(this.path,this.s,U)),t=this.slip+(this.drift||0),h=p.h+t+(this.jog||0)+w,cs=cos(t+w),sn=sin(t+w);let a,b;   // a, b: how the ground slopes, the way the board points and to its right
    // in the mouth of the fork the ground lies between the two roads, and leans as it does there
    if(M){const[x,y]=P,z=M.ground(x,y,1);P[2]=M.ground(x,y);a=(M.ground(x+sin(h)*.4,y+cos(h)*.4,1)-z)/.4;b=(M.ground(x+cos(h)*.4,y-sin(h)*.4,1)-z)/.4}
    else{let g=-p.g,o=0;if(RUN.SIDES&&(this.path.main||abs(this.u)>widthOf(this.path,this.s)||sunk(this.path,this.s))){const d=.45,z=(s,u)=>this.path.at(s).z+lift(this.path,s,u);g=(z(this.s+d,this.u)-z(this.s-d,this.u))/(2*d*max(.4,1-p.k*this.u));o=(z(this.s,this.u+d)-z(this.s,this.u-d))/(2*d)}a=g*cs+o*sn;b=o*cs-g*sn}   // g, o: along the road and to its right
    const f=nrm([sin(h),cos(h),a]);let up=nrm(cross(nrm([cos(h),-sin(h),b]),f)),r=cross(f,up);
    // up on one runner: it is that one which stays on the snow
    if(this.tilt){const o=this.leads,c=cos(this.tilt),q=o*sin(this.tilt),w=this.vehicle.size.wide*o,R=r;r=add(mul(R,c),mul(up,q));up=sub(mul(up,c),mul(R,q));for(let i=0;i<3;i++)P[i]+=w*(r[i]-R[i])}return{P,r,f,up,s:this.way,at:this.s,on:this.path,floor:M&&((x,y)=>M.ground(x,y)),u:this.u,m:this.fall?this.fall.root.m:new Float32Array([...(this.goofy&&!flat?mul(r,-1):r),0,...f,0,...up,0,...P,1])}}
  // on a steep road a camera that looks at the rider looks down the hill, the horizon leaves the picture and the road seems flat. it is turned back up by most of the slope,
  // so that the rider stands low in the picture and the road falls away under the horizon
  level(){const g=this.path.at(this.s).g,w=.27;return OPENING.level*g*(this.cam.back*(1-w)+(this.cam.back+7)*w)*this.cam.lv}
  // how far the picture has to turn to the right and down so that all of him stays in it, with room to the edge: tail and wheels of the board, the hand on the road, the helmet, the free hand (to the side of that hand, ahead, up, in metres).
  // where a wheel stands farther back than a board has its tail (size.long), it is the wheel on the road that counts, with room under it for the line with the points
  // it gives way softly and a little before it has to. T: half the picture's width at one metre. a narrower window shows as much to the sides and more above and below
  // how far sideways the camera takes him to be. where one slide goes over into the next the depth itself can skip by a third in one step (Moves.depth), and the picture would turn with it: it takes a quarter of a second for that
  // what the others are told of it in the place of slideW (net.js), by a sledge
  get across(){return this.vehicle.drift?DRIFT.sent(this):undefined}
  get sideways(){const c=this.cam;return this.vehicle.drift?0: this.slideW+(c.lag?c.lag*(1-sst(0,LAG,c.lagged)):0)}
  // whoever is as long as he who lies with his legs out behind has an outline of his own (shows in vehicles.js), and in a drift the camera stays farther behind him. its points give way to each other softly: which one sticks out farthest changes with every degree
  fit(r,at,R,U,F,T){const S=this.vehicle.snow?SHAPE:null,d=this.sideways,g=this.moves.clip?-1:1,m=sst(0,.3,d),w=.05,soft=o=>o>w?o:o<-w?0:(o+w)**2/(4*w);let lo=9,hi=-9,low=9;const seen=l=>{for(const[x,y,z]of l){const q=sub(add(add(add(r.P,mul(r.r,x*g)),mul(r.f,y)),mul(r.up,z)),at),n=dot(q,F),a=dot(q,R)/n;lo=less(lo,a);hi=-less(-hi,-a);low=less(low,dot(q,U)/n)}},H=this.vehicle.shows,back=S?sst(PI*2/3,PI,abs(this.drift||0)):0,near=H.all?.12:.12*back,less=near?(a,b)=>{const o=a-b,w=near;return o>w?b:o<-w?a:a-(o+w)**2/(4*w)}:min;
    if(H.all)seen(H.all);else seen([[-mix(.18,.61,d),mix(-.35,.05,d),0],[-mix(.10,.45,d),mix(min(-.47,this.vehicle.size.long?.[0]||0),-.11,d),(this.vehicle.size.long?-.06:.11)*(1-d)],[mix(.10,.86,m),-.05,0],[mix(.20,.95,m),.42,.75],[-.45*m,.2,1]]);
    // across on a sledge: its end sticks out to the outer side, and on the inner side foot and hand are out in the snow. they count more and more, or the picture would jump as they come in. o: which side that is. with its back ahead the outer side becomes the inner one, and so the two go over into each other before that
    const w_=S?sst(.05,.4,abs(this.drift||0)):0,o=((this.drift||0)*g>0?1:-1)*(1-back);if(w_){const a=[lo,hi,low];seen(H.across?H.across.map(([x,y,z])=>[x*o,y,z]):[[.45*o,.5,0],[.66*o,-.2,0],[.16,-.56,0],[-.16,-.56,0]]);[lo,hi,low]=[lo,hi,low].map((x,i)=>mix(a[i],x,w_))}
    const b=Math.atan((S?S.sides:SIDES)*T);return[soft(Math.atan(hi)-b)-soft(-Math.atan(lo)-b),soft(-Math.atan(low)-Math.atan(S?S.low*T:FOOT*T*.5625))]}
  view(){if(this.rest){const o=this.rest.view();return RUN.shot?RUN.shot(this,o):o}const c=this.cam,t=this.time,P=this.path,fall=this.fall,h=c.h,e=h?fall?1-sst(0,.45,this.crash):1:0,sh=mix(.55,1.6,sst(12,34,this.felt))*(1+.5*this.slideW)*(1-e)+3*(c.hit||0),r=this.root();   // e: how much of the hand is in it. in a crash it lets go within half a second
    const at=c.at?[c.at[0]+c.av[0],c.at[1]+c.av[1],c.z]:place(P,c.s,this.lens(c.u+.05+.08*wob(t,5,.5),c.s),0);at[2]+=c.up+(c.at?0:c.rise||0)+.025*wob(t,1,1.1)+sh*(.005*wob(t,2,6.5)+.0020*wob(t,3,17));const from=at.slice();if(e)for(let i=0;i<3;i++)at[i]+=h.off[i]*e;{const q=steps(this,at);if(q)for(const p of[at,from])for(let i=0;i<2;i++)p[i]+=q[i]}const w0=c.free,mid=w0&&(fall?.P||r.P),near=w0?r=>({...r,...Object.fromEntries(['r','f','up'].map(k=>[k,spun([0,0,1],w0.a)(r[k])]))}):r=>r;if(w0){for(const p of[at,from]){for(let i=0;i<2;i++)p[i]=mid[i]+(p[i]-mid[i])*w0.k;p[2]+=w0.z}}
    const ah=place(P,this.s+7,mix(this.u,.5,.35)+c.look*.5,.55),w=mix(.28,.23,sst(0,1.6,c.side))*(fall?mix(1,.4,sst(.15,1,this.crash)):1),lift=this.level()*(fall?mix(1,.42,sst(.05,.5,this.crash)):1),l=add(mul(add(fall?.P||r.P,mul(r.up,fall?mix(.56,.12,sst(0,.6,this.crash)):.56+.20*(1-this.tuck)*(1-this.sideways))),1-w),mul(ah,w));l[2]+=lift;let f=nrm(sub(l,from));   // how far up or down it looks goes by the place on its path, not by where the hand is: the horizon holds still, and the rider sinks in the picture as he comes near
    // within half a second it looks at the body alone, which then lies a little under the middle of the picture
    if(fall?.P){const m=sst(.05,.6,this.crash),b=nrm(sub(add(fall.P,[0,0,.08]),at)),a=Math.tan(c.fov*PI/360)*.20,R=nrm(cross(b,[0,0,1]));f=nrm(add(mul(f,1-m),mul(nrm(add(b,mul(cross(R,b),a))),m)))}
    let zoom=c.fov+(e?h.wide*e:0);if(fall?.sim){const T=Math.tan(c.fov*PI/360)*.5625,R=nrm(cross(f,[0,0,1])),U=cross(R,f);c.seen={at,f,R,U,T};if(c.aim)f=nrm(add(f,mul(U,c.aim*T)));if(c.wide>1)zoom=2*Math.atan(Math.tan(zoom*PI/360)*c.wide)*180/PI}
    f=nrm(add(f,mul([.0030*wob(t,7,5.5)+.0012*wob(t,8,15),.0030*wob(t,9,5.1),.0035*wob(t,10,6.2)+.0014*wob(t,11,18)],sh)));
    const turn=(c.turn||0)+(e?(h.turn+h.a[0])*e:0);if(e)f=nrm(add(f,[0,0,h.a[1]*e]));
    let q=turn;if(e&&!fall){const b=sub(r.P,at),g=sub(l,at),to=a=>a-2*PI*round(a/2/PI),y=atan2(g[0],g[1]),z=atan2(b[0],b[1]),k=Math.atan(.62*Math.tan(zoom*PI/360));let a=to(y+q+h.road*to(h.far-y-q)-z);a/=(1+(abs(a)/k)**4)**.25;h.more=to(z+a-atan2(f[0],f[1])-q)}if(e)q+=(h.more||0)*e;   // never so far that he leaves the picture
    if(q){const x=f[0],y=f[1];f=[x*cos(q)+y*sin(q),y*cos(q)-x*sin(q),f[2]]}
    // the board never leaves the picture at the bottom: on a steep hairpin the aim gives way, and the horizon moves up instead. in the hand, fit() sees to that and to the sides as well
    if(!fall&&!e){const q=sub(sub(r.P,mul(r.f,max(.5,-(this.vehicle.size.long?.[0]||0)))),at),R=nrm(cross(f,[0,0,1])),U=cross(R,f),a=-Math.atan2(dot(q,U),dot(q,f)),b=Math.atan(Math.tan(zoom*PI/360)*(this.vehicle.snow?SHAPE.low/FOOT:.5625))*FRAME,o=a-b,w=.05,x=o>w?o:o<-w?0:(o+w)**2/(4*w);if(x)f=nrm(sub(mul(f,cos(x)),mul(U,sin(x))))}
    const roll=c.roll+.009*wob(t,12,1.3)*(1-e)+.003*sh*wob(t,13,8)+(e?h.a[2]*e:0),R0=nrm(cross(f,[0,0,1])),U0=cross(R0,f),cr=cos(roll),sr=sin(roll);let R=add(mul(R0,cr),mul(U0,sr)),U=sub(mul(U0,cr),mul(R0,sr));
    if(e){if(!fall)h.fit=this.fit(near(r),at,R,U,f,Math.tan(zoom*PI/360));const[x,y]=h.fit||[0,0],turn=(a,b,q)=>[add(mul(a,cos(q)),mul(b,sin(q))),sub(mul(b,cos(q)),mul(a,sin(q)))];[f,R]=turn(f,R,x*e);[U,f]=turn(U,f,y*e)}
    if(w0){const t=spun([0,0,1],-w0.a),o=t(sub(at,mid));for(let i=0;i<3;i++)at[i]=mid[i]+o[i];[R,U,f]=[R,U,f].map(t);if(fall?.sim)for(const k of['f','R','U'])c.seen[k]=t(c.seen[k])}
    if(c.turned&&!fall){const q=c.turned,k=1-sst(0,TURNS,q.t),turn=spun([0,0,1],q.z*k),rest=spun(q.w,q.a*k),o=turn(sub(at,r.P));[R,U,f]=[R,U,f].map(v=>turn(rest(v)));for(let i=0;i<3;i++)at[i]=r.P[i]+o[i]+q.p[i]*k}
    const o={t,r,c:{c:at,R,U,F:f,fov:zoom},cur:fall?fall.cur:this.moves.cursors(this.goofy),life:fall?fall.life:this.life(),lean:fall?fall.lean:this.feel.bank.x,goofy:this.goofy,build:this.build.key,vehicle:this.vehicle.key,fall,depth:this.slideW,drift:this.goofy?-this.drift:this.drift,flung:this.vehicle.snow?DRIFT.throws(this):null,brakes:this.brakes,skew:this.goofy?-this.skew:this.skew,slid:this.slid,stuck:this.stuck,side:this.moves.clip?-1:1,v:this.v,lee:this.draft||0,rush:e*(GRASP[HAND.k]||0)*sst(12,27,this.felt)*(1+.35*(this.draft||0)),cars:this.traffic.view(this.others.flatMap(r=>r.rest||[])),mate:this.mate?.seen?this.mate.view():null,loose:this.alone?null:[...this.rocks.view(),...this.cones.view()],knocks:this.alone?null:this.rocks.hits,folk:this.beings?.view(this.s)||null,birds:this.birds,wx:this.wx?.view(),under:this.wx?.on};return RUN.shot?RUN.shot(this,o):o}
}
// ---------- looking round with the right stick: the head turns where the stick points, all the way back over the shoulder, and comes round again when it is let go
export class Glance{
  constructor(){this.a=0;this.b=0;this.va=0;this.vb=0}
  // x: right, y: down, -1 to 1. answers the view as it is seen with the head turned
  turn(v,x,y,dt){const w=11,go=(k,to)=>{const V='v'+k,n=max(1,Math.ceil(dt*120));for(let i=0;i<n;i++){this[V]+=(w*w*(to-this[k])-2*w*this[V])*dt/n;this[k]+=this[V]*dt/n}};go('a',2.75*x*(.45+.55*abs(x)));go('b',-.62*y);const{a,b}=this;if(abs(a)<1e-3&&abs(b)<1e-3)return v;
    const c=v.c,z=p=>[p[0]*cos(a)+p[1]*sin(a),p[1]*cos(a)-p[0]*sin(a),p[2]];let F=z(c.F),R=z(c.R),U=z(c.U);const up=clamp(b+Math.asin(clamp(F[2],-1,1)),-1.2,1.2)-Math.asin(clamp(F[2],-1,1)),F1=add(mul(F,cos(up)),mul(U,sin(up)));U=sub(mul(U,cos(up)),mul(F,sin(up)));return{...v,c:{...c,F:F1,R,U}}}
}
// ---------- a rider that plays by itself: used before anyone takes over, and for test pictures
// slim and heavy look farther back than the strong one always did, for they are slower in one place or another and are caught up there. and they leave more room for whoever cuts a bend: a slide may still pull them over that way
const PASS=[2.4,1.25],dodge=(g,u)=>{let lo=-9,hi=9;const far=g.room||g.vehicle.room;const own=g.build!==STRONG,back=own?16:3;for(const q of g.traffic.list){if(q.parked)continue;const d=q.s-g.s;if(d<(q.dir>0&&q.v>g.v?-back:-3)||d>(q.dir<0?95:46)+(g.room?25:0))continue;if(q.wild){const x=meetsAt(q,g),m=1.4+(g.room||0)*.5+(own?.5:0);if(x>.2)hi=min(hi,x-m);else lo=max(lo,x+m)}else{if(kindOf(q).rush){lo=max(lo,min(q.u+kindOf(q).half+.75,halfAt(q.s)-.45));continue}const w=max(0,kindOf(q).half-.80)*(kindOf(q).half>.87?1.4:0);if(q.dir<0)lo=max(lo,.05+w+far,RUN.HALF?1.38+w-abs(q.u):-9);else hi=min(hi,-.36-w-(g.room||0))}}u=lo>hi?(lo+hi)/2+.15:clamp(u,lo,hi);
  // whoever pumps comes up behind the other one much faster than on a board: who rides PASS[0] seconds ahead of him or less is passed at PASS[1] metres, on the side where he already is, or on the other one if cars or the edge leave no room there
  let by=false;if(g.vehicle.pump)for(const q of g.others){const d=q.s-g.s,w=g.v-q.v;if(q.crash||q.path!==g.path||d<0||w<1||d>w*PASS[0])continue;const at=q.u+q.vu*.4,H=min(halfAt(q.s)-.4,3),o=g.u<at?-1:1,fits=o=>{const x=at+o*PASS[1];return x>max(lo,-H)&&x<min(hi,H)},e=fits(o)||!fits(-o)?o:-o;if((u-at)*e<PASS[1]){u=at+e*PASS[1];by=true}}
  // stones or cones ahead leave one way past. with a car coming as well it goes between the two
  const w=g.rocks?.way(g.s,g.v)||g.cones?.way(g.s,g.v)||g.beings?.way(g.s,g.v);if(w){g.duck=true;return clamp(u,lo>-9?-.60:w[0]+.75,w[1]-(lo>-9?.35:.75))}
  g.duck=by;return u};
// brake: from what force in a bend it slides and down to what, and how hard it lets itself have to brake for the next one, before and during a slide, and folded up, m/s2
// PULLS, SIGHT: with brakes. how hard he has to brake is held against what they do on this very slope and not against a slide, which does next to nothing where it is steep: he begins when he needs a good six tenths of it (PULLS m/s2 stand for all of it), and looks SIGHT metres ahead for a bend that asks for it
const PULLS=7,SIGHT=100;
// LOOKS: on a vehicle that comes round late (room in vehicles.js) he looks to both sides before he throws the board out to brake, for that pulls him a metre over at first. is a car on that side, or will it be in so many seconds, the first number, he throws it out to the other one. is one there as well, or in so many seconds, the second number, he waits until it is past. only where the road hardly bends: in a narrow bend the board has to go the way of the bend, or it carries him off the road
const LOOKS=[2.2,1];
// EVENLY: whoever holds a bar (bar in vehicles.js) goes over to the line that a bend asks for in one long soft move, and not all at once as soon as the bend is in sight. how fast, radians a second, and how far out before it and in on its inner side he goes, as a share of what one on a board does. on a straight he runs straight. Nico keeps to the outer half as ever. x: where to on a board, y: the same without weaving
const EVENLY=[1.6,.45],evenly=(g,x,y)=>{if(!g.vehicle.bar)return x;const q=g.even,dt=q?g.time-q.t:9,w=EVENLY[0];if(!(dt>=0&&dt<.2)){g.even={x:g.u,v:g.vu,t:g.time};return g.u}q.v+=(w*w*(y*(g.wide?1:EVENLY[1])-q.x)-2*w*q.v)*dt;q.x+=q.v*dt;q.t=g.time;return q.x};
export function autopilot(g){const was=along(g.path),b=RUN.RUSH?yields(g,steers(g)):steers(g),a=tamed(g,b);back_(was);return a}
function steers(g){const P=g.path,v=g.v,Y=g.build,W=(g.wx?.grip??1)*Y.grip,skid=g.vehicle.skid,own_=swings(g.vehicle),far=g.wx?.ahead,WB=far?Y.grip:W,aside=g.aside||g.wx?.line,B=(g.brake||(own_?RUN.BRAKE:null)||[9,6.4,4.4,3,1.3]).map((x,i)=>i>1?x*Y.care:own_?x:x*.9),
    // C: what a bend may ask of the wheels when he comes to it, and for that he stays folded up. in a slide they hold more than upright, and with brakes there is no slide
    C=skid?[12,13]:[8.2,9],
    // asks: how hard he would have to brake for a bend k that lies a metres ahead, if c is what it may ask of the wheels. the strong one rides as he always did. for the others it is reckoned
    // against what a slide of theirs can do there, against the pull of the slope, compared with one of his (can), and with how long it takes until it does (late): who still has a slide to the other side going comes round first, and gets faster meanwhile (gains)
    M=g.moves,own=Y!==STRONG,rest=!own||M.state==='tuck'?0:M.state==='out'?max(0,HOME-M.t)/1.45+.34*M.w:.86,late=k=>own?Y.lead+(M.clip!==(k<0?1:0)?rest/Y.quick:0):0,gains=own?max(0,G*P.at(g.s).g*steep(P.at(g.s).g)-DRAG[0]*v*v)*.5:0,
    can=(b,air,m,a,q=1)=>max(.8,b*stops(m,q)+DRAG[0]*air*m*m-G*P.at(g.s+a).g*steep(P.at(g.s+a).g)+(g.wx?.roll??0)),
    asks=(a,k,c)=>{const vm=sqrt(c*(far?far(g.s+a)*Y.grip:W)*(g.vehicle.drift?DRIFT.rounds(k):1)/max(1e-4,abs(k))),t=late(k),w=v+t*gains;if(w<=vm)return 0;const x=(w*w-vm*vm)/(2*max(2,a-v*t)),m=(w+vm)/2;return own?x*(own_?can(1,1,m,a):PULLS)/can(Y.brake,Y.air*(1-WAKE[1]*Y.wake*(g.draft||0)),m,a,skid):x};let kmax=0;for(let a=2;a<14+v*(g.wide?1.1:.55);a+=3){const k=P.at(g.s+a).k;if(abs(k)>abs(kmax))kmax=k}
  const now=P.at(g.s+3).k,H=RUN.HALF?min(halfAt(g.s),halfAt(g.s+v)):9,L=min(g.wide?2.6:2.5,H-(H<2.4?.95:1.15));let kk=now;for(const a of[7,12,17]){const k=P.at(g.s+a*v/22).k;if(abs(k)>abs(kk)&&(abs(now)<.004||sign(k)===sign(now)))kk=k}   // the bend it is in, or about to be in
  const out=-sign(kmax)*min(g.wide?3:1.8,abs(kmax)*(g.wide?167:90)),apex=sign(now)*min(1.7,abs(now)*70),bend=sst(.004,.016,abs(now)),line=(x=>clamp(x,-H+.4,H-.4))((g.keep||(x=>x))(dodge(g,(g.aside||(x=>x))((g.wx?.line||(x=>x))(clamp(evenly(g,mix(abs(kmax)>.006?out:.9*sin(g.s*.021),apex,bend),mix(abs(kmax)>.006?out:0,apex,bend))-(g.wide||0)*sign(now)*bend,-L,L)),bend)))),steer=clamp((line-g.u)*(g.duck?.95:aside?1.1:.55)-g.vu*(g.duck?.5:aside?.55:.38),-1,1);
  // a stiff board may be carried out at the very end of a hairpin, however he leans: then the bend counts in which he is, and not what comes three metres on
  if(g.vehicle.stiff&&!g.brake){const k=P.at(g.s).k;if(abs(k)>abs(kk)&&steer*sign(k)>.85)kk=k}
  // slide while a bend holds more than carving can take, or when there is only just room left to brake for the next one
  const on=g.slideW>.3||g.held;let sl=v>min(12,sqrt(8/max(1e-4,abs(kk))))&&v*v*abs(kk)>(on?B[1]:B[0])*W*narrow(g,kk);const must=sl;for(let a=6;a<(own_?62:SIGHT)&&!sl;a+=4){const k=P.at(g.s+a).k;if(asks(a,k,C[0])>(on?B[3]:B[2])*WB){sl=true;kk=k}}
  // folded up where the road runs free, up on the board before a bend and while there is much to steer
  let soon=0;for(let a=0;a<v*1.1;a+=4)soon=max(soon,abs(P.at(g.s+a).k));let free=!sl;for(let a=4;a<v*2.6&&free;a+=5){if(asks(a,P.at(g.s+a).k,C[1])>B[4])free=false}let tuck=free&&v*v*soon<(g.fold||5.5)*W&&abs(steer)<(g.tuck>.5?.7:.4),sure=false;
  // carried toward a car although it leans all it can: the board is thrown out
  if(!sl&&v>14&&abs(steer)>.85&&g.vu*steer<-.3&&g.traffic.list.some(q=>!q.parked&&q.s-g.s>-3&&q.s-g.s<(q.dir>0?34:60))){sl=sure=true;tuck=false;kk=steer}
  let side=sign(kk);if(sl&&!must&&!on&&!sure&&g.vehicle.room&&v*v*now*side<5){const beside=(o,t)=>g.traffic.list.some(q=>{const d=q.s-g.s,x=(q.u-g.u)*o;return !q.parked&&d>-3&&d<4+t*(v-q.v*q.dir)&&x>0&&x<2.4});if(beside(side,LOOKS[0])){if(!beside(-side,LOOKS[1]))side=-side;else sl=false}}
  return{steer:sl&&skid?clamp(steer*.7+side*.12,-1,1):steer,slide:sl,tuck,side,to:steer,line,need:v*v*soon,free,sure}}
