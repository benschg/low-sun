// The end of a ride. Behind the line a rider comes up, his arms sink, he rolls to a place of his own at the right side of the road and brakes there with a foot. He steps off, kicks the tail down so that the nose tips up into his hand, turns round with the board at his side and looks back up the road for the others. There he waits: weight from one leg to the other, breath, a look aside, and his eyes go with whoever comes in.
// The ride itself (game.js) goes on underneath exactly as it always did, for the cars and the clock depend on it. What is seen behind the line is this: Rest keeps a place, a speed and a body of its own, stand() puts that on the bones, and lens() is the camera that goes with it.
// Everything of the body is kept in the frame of the board: x to the side his toes point to while he rides, y ahead, z straight up. Once the board stands still that frame does too, and it stays the measure for every step after it. Knows nothing of the graphics card and runs in Node (k2/rest.mjs)
import {kindOf} from './drive.js';import {RUN,FINISH,PARK,halfAt,clamp,mix,sst,cross,nrm,sub,add,mul,dot,place,profile} from './world.js';
import {over,lift,widthOf} from './sides.js';import {open,inWay} from './walls.js';
import {drift,rotv,xf,qm,about,spin,arc,hinged,between,part,len} from './motion.js';import {STANCE} from './moves.js';import {here,BOARD} from './vehicles.js';import {throws,depth} from './drift.js';
const {sin,cos,abs,min,max,sqrt,atan2,hypot,floor,sign,round,exp,PI}=Math,DEG=PI/180,UPW=[0,0,1],AX=[1,0,0],AY=[0,1,0],back_=q=>[q[0],-q[1],-q[2],-q[3]],turn_=a=>a-2*PI*round(a/2/PI),tan_=a=>Math.tan(clamp(a,-1.4,1.4));
// ---------- numbers. metres, seconds, degrees, m/s
// where they stand: how far behind the place of the first one the others do, in the order in which these are given away. ASIDE: how far inside the edge of the asphalt the board stops, BESIDE: and how far inside he then waits. FAN: how much farther from the edge than the one before each stands for every metre behind him, so that they stand in a bow and see each other. PASS: how much room is left to somebody who stands or steps off there. ROUND: how far from one who waits in his way he walks past him. LANE: a road that is narrower than this from its middle to its edge is a lane (Rüti): there they stop THIN[0] times as far apart, so that each is back at the edge before the next one has to get past, and then walk up until it is THIN[1] times, and stand in a line
const PLACES=[0,1.7,3.4,5.1,6.8,-2.1,-4],FAN=.20,LANE=2.6,THIN=[1.9,1.35],ASIDE=.55,BESIDE=.12,PASS=1.12,ROUND=.95;
// FOOT: how hard a foot on the road brakes at most, m/s2, and from what speed on somebody dares to put it there. LEAD: how long before that he begins to take it down. HAND: from what speed at the line he throws a slide first
const FOOT=2.7,SLOW=8.2,LEAD=.85,HAND=11.6;
// the rider: how far the ball of the foot is over the sole and ahead of the ankle, how thick the deck is below and above its middle. how long it is, how high and where its axles are stands in vehicles.js (size), here Z. BAR: how far below the deck the hand holds the front truck
const SOLE=.0201,LOW=.012,TOPS=.010,HEEL=.191,BAR=-.066,HOOK=[.118,.034];   // HOOK: where that bar lies in the hand: from the wrist toward the fingers, and off the palm
// ON: how far the board rolls on when the braking foot stands still already, and how fast it is then
const ON=.30,VON=.95;
const KICK=41.5*DEG,CATCH=69*DEG;   // how far the longboard tips until its tail is on the road, and where the hand has it
// the same for another board: round its back axle until the end of the tail is down
const tips=Z=>{let a=0,b=80*DEG;for(let i=0;i<40;i++){const m=(a+b)/2;Z.r+(Z.hub-LOW+Z.tail)*cos(m)-(Z.half-Z.axle)*sin(m)>0?a=m:b=m}return a};
// a weight on a spring that never swings past, worked out exactly for a goal that holds still
export class Go{constructor(x=0){this.x=x;this.v=0}to(goal,w,dt){const e=exp(-w*dt),d=this.x-goal,c=(this.v+w*d)*dt;this.v=(this.v-w*c)*e;this.x=goal+(d+c)*e;return this.x}}
// how far the ball of the foot is over the ground when the toes are up (p<0) and the heel stands on it
const under=p=>max(SOLE,SOLE*cos(p)-HEEL*sin(p));
const h1=(i,k)=>{const a=sin(i*127.1+k*311.7)*43758.5453;return(a-floor(a))*2-1};
// a smooth line through [time, value], level at each of them
const line=(l,t)=>{if(t<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(t<l[i][0])return mix(l[i-1][1],l[i][1],sst(l[i-1][0],l[i][0],t));return l.at(-1)[1]};

export class Rest{
  // g: the ride that has just gone over the line
  constructor(g){const P=this.path=g.path,there=here(g.vehicle),Z=this.Z=(there||BOARD).size;/* what could not be fetched is not there: then he is seen on the longboard, and it counts */this.g=g;this.bar=Z.hold||[Z.axle,BAR];this.KICK=there?tips(Z):KICK;this.pop=round(1000*max(0,.805-Z.half-Z.axle))/1000;/* pop: a shorter board does not reach his hand with its tail on the road: it jumps up into it, so far */this.t=0;this.M=g.goofy?-1:1;this.no=g.no??(g.alone?1:0);this.k=g.feel.k;
    this.s=g.s;this.u=g.u;this.v=this.v0=g.v;this.vu=g.vu;this.psi=g.slip+(g.jog||0)+(g.skew||0);this.acc=0;this.dec=0;
    // a sledge that comes over the line standing across (drift.js) is not put right by somebody: it comes back in about a second, or goes on round if it was going round, and the snow it throws gets less with that
    this.across=null;this.flung=[0,0,0,0,0,0];if(g.vehicle.drift&&g.drift){const a=g.drift,round_=abs(a)+g.spin*sign(a)*.35>100*DEG,q=this.across=new Go(round_?a-2*PI*sign(a):a);q.v=g.spin;q.w=round_?2.6:4;this.psi+=q.x}
    // the way he moves on top of the clips goes on without a break, and the ride below gets a new one
    this.feel=g.feel;g.feel=new g.feel.constructor(this.k);this.moves=Object.assign(new g.moves.constructor(),g.moves,{old:g.moves.old.map(o=>({...o}))});
    // each has numbers of his own: from his style, and from which of them he is
    const own=this.own=i=>h1(i,this.k.seed*3+this.no*17+1);this.pace=(1+.07*own(1))*(this.k.loose>1?1.05:1);
    this.phase='roll';this.w=0;this.down=0;this.q=0;this.brake=0;// the ride lets go of a slide on the line itself. he holds it until he is slow enough
    const m=this.moves,on=this.v>SLOW+.5&&m.state==='out'&&m.old[0]?.w>.9;if(on){m.t=m.old.shift().t;m.state='in'}this.fast=on||this.v>HAND;this.sl=on?m.clip?-1:1:0;if(m.hold<3)m.hold-=5/120;this.steps=[];this.load=[[0,.5]];this.on=1;this.grab=0;
    const c={hx:.0,hy:-.01,hz:.94,h:62,hp:6,hr:0,c:44,cp:16,cr:0,n:4,np:0,nr:0,fx:.05};this.c={};for(const k in c)this.c[k]=new Go(c[k]);
    this.arm=[[14,22,34],[2,26,30]].map(a=>a.map(x=>new Go(x)));
    const[F,R]=this.at0=STANCE;this.feet=[F,R].map(([x,y,yaw])=>({x,y,yaw,p:0,z:0,on:1}));   // as he stands on the board in the clip: ball of the foot, where the toes point, how far the heel is up, how high it is lifted
    this.look={t:0};this.shift=0;this.set=0;this.plan();this.B=this.base();if(!g.alone||g.mates)this.see(Object.create(g,{traffic:{value:{view:()=>[]}}}).view().c)}   // the camera of the ride, without the cars
  // everybody else who is behind the line already
  get crew(){return this.g.crew.filter(q=>q.rest&&q.rest!==this).map(q=>q.rest)}
  get rolls(){return this.phase==='roll'}
  // a place of his own, past everybody who was there before him: so nobody ever stands or walks between one of them and his camera, which looks at them from up the road
  plan(){const first=RUN.REST??max(14,RUN.STOP-FINISH-6),crew=this.crew,free=S=>S-this.s>max(9,this.v*this.v/22)&&crew.every(o=>abs(o.S-S)>1.5+o.long);
    const thin=halfAt(FINISH+first)<LANE,l=PLACES.map(x=>FINISH+first+x*(thin?THIN[0]:1)),S=l.find(free)??l.find(S=>crew.every(o=>abs(o.S-S)>1.5+o.long))??l[0];this.S=S;this.slot=l.indexOf(S);const at=thin?l[0]+(S-l[0])*THIN[1]/THIN[0]:S;this.stand=[at-.05+.10*this.own(2),halfAt(at)-BESIDE-(thin?.05:FAN)*max(0,S-l[0])+.06*this.own(3)]}
  // how high the ground is at a place in the world. it is looked for beginning at the metre where he is
  ground(x,y){const P=this.path;let s=this.s,p=P.at(s),u=0;for(let i=0;i<2;i++){s+=(x-p.x)*sin(p.h)+(y-p.y)*cos(p.h);p=P.at(s)}u=(x-p.x)*cos(p.h)-(y-p.y)*sin(p.h);return p.z+this.soil(s,u)}
  soil(s,u){const P=this.path,w=widthOf(P,s),a=abs(u),o=a<=w?0:over(P,s,u);if(o<.1)return lift(P,s,u);return mix(lift(P,s,sign(u)*(w+.1)),profile(s,u),sst(.1,.4,o))}
  // the frame of the board, and from it into the world. x, y: as the body has them, so that x is turned over for whoever rides goofy
  base(){const p=this.path.at(this.s),h=p.h+this.psi;return{x:p.x+cos(p.h)*this.u,y:p.y-sin(p.h)*this.u,h,z:p.z+lift(this.path,this.s,this.u)}}
  out(x,y,B=this.B){const a=x*this.M,c=cos(B.h),s=sin(B.h);return[B.x+a*c+y*s,B.y-a*s+y*c]}
  in_(X,Y,B=this.B){const dx=X-B.x,dy=Y-B.y,c=cos(B.h),s=sin(B.h);return[(dx*c-dy*s)*this.M,dx*s+dy*c]}
  high(x,y){const[X,Y]=this.out(x,y);return this.ground(X,Y)}
  // which way the ground slopes there, as the body has it
  level(x,y,d=.12){const a=(this.high(x+d,y)-this.high(x-d,y))/(2*d),b=(this.high(x,y+d)-this.high(x,y-d))/(2*d);return nrm([-a,-b,1])}
  // ---------- dt later
  step(dt){const g=this.g;if(!this.me)dt=0;this.t+=dt;   // in the step in which he goes over the line the ride has moved him already
    if(this.rolls)this.roll(dt);else{this.q+=dt;this.v*=exp(-dt*7)}this.B=this.base();
    // the clips and what moves on top of them, as in the ride
    this.play(dt);const me=this.me=Object.create(g,{v:{value:this.v},still:{value:mix(1,.45,sst(0,1.5,this.t))},moves:{value:this.moves},slideW:{value:this.moves.depth},acc:{value:this.acc},vu:{value:this.vu},gaze:{value:this.eye(clamp((this.path.at(this.s+14).h-this.path.at(this.s).h)*.4,-.3,.3)*sst(2,8,this.v),dt)},sway:{value:null},crash:{value:0},tuck:{value:0},feel:{value:this.feel},punch:{value:null},s:{value:this.s},u:{value:this.u},slip:{value:this.psi},draft:{value:0},rest:{value:null},drift:{value:this.far},tilt:{value:0},dug:{value:0}});this.feel.step(dt,me.mirrored);
    if(this.phase==='off')this.leave();this.walk();this.body(dt);if(this.phase!=='roll')this.hold(dt);this.shot(dt);
    if(this.rolls&&this.t<3){const e=min(abs(this.u)-halfAt(this.s),RUN.SIDES?over(this.path,this.s,this.u):9);if(e>.2)this.fall()}}
  // something goes wrong after all: over the edge with too much of a swing, or into a car. then it is a fall like any other, from where he really is. c: Nico has no camera of his own
  fall(by=null){const g=this.g,c=this.view().c;Object.assign(g,{s:this.s,u:this.u,v:this.v,vu:this.vu,slip:this.psi,jog:0,moves:this.moves,feel:this.feel,rest:null});if(c){g.cam.s=this.s-3;g.cam.at=[c.c[0],c.c[1]];g.cam.av=[0,0];g.cam.vel=[sin(this.B.h)*this.v,cos(this.B.h)*this.v];g.cam.z=this.ground(c.c[0],c.c[1]);g.cam.up=c.c[2]-g.cam.z;g.cam.fov=c.fov}g.tumble(by)}
  // the ride below has met a car, or the edge of the road: that is not where he is seen. what he meets himself is a fall
  struck(by){const g=this.g,h=halfAt(g.s)-.05;if(!by){g.u=clamp(g.u,-h,h);g.vu*=.3}}
  // how he is heard: his own speed, his own slide
  get heard(){const g=this.g,o={traffic:Object.create(g.traffic,{list:{value:g.traffic.list.filter(q=>!g.traffic.off?.has(q))}}),v:this.v,s:this.s,u:this.u,slideW:this.moves.depth,drift:this.far,spin:this.across?.v||0,draft:0,strain:0,rest:null};if(g.mate?.r&&!g.mates){const m=g.mate.r,x=m.rest;o.mate=x?{r:Object.create(m,{v:{value:x.v},u:{value:x.u},slideW:{value:x.moves.depth}}),gap:x.s-this.s}:{r:m,gap:m.way-this.s}}return Object.create(g,Object.fromEntries(Object.entries(o).map(([k,value])=>[k,{value}])))}
  // two who come over the line side by side keep an arm's length between them: how hard he pulls away, m/s2, but not off the road
  apart(){let a=0;const[n0,n1]=this.beside;for(const o of this.crew)if(o.rolls||this.stays){const d=this.u-o.u,w=d||this.no-o.no,t=o.s>this.s?o.trails:this.trails,k=sst(n0+t,n1+t,abs(o.s-this.s))*max(0,1-max(0,abs(d)-o.broad-this.broad))*sign(w);a+=30*k*(k*this.u>0?sst(-.15,-.5,abs(this.u)-halfAt(this.s)):1)}return clamp(a,-9,9)}
  // what takes the speed off on the last metres: how hard he brakes in this step, m/s2, and how hard he would have to for the way that is left (D). another vehicle may do it in its own way (ending in vehicles.js)
  slows(dt,D,peg){const v=this.v,D1=peg?D:max(.02,D-ON),v1=peg?0:VON;let a=0,full=max(0,v*v-v1*v1)/(2*D1);
    // a hand down and the board across takes the speed off first, if there is a lot of it
    if(this.fast){const rest=SLOW*SLOW/(2*FOOT*.92)+SLOW*.5,need=(v*v-SLOW*SLOW)/(2*max(3,D-rest));if(!this.sl&&this.t>.22&&need>6.4)this.sl=1;if(this.sl){a=need*sst(.1,.9,this.moves.depth);if(v<SLOW+.5){this.sl=0;this.fast=false}}else a=.6;if(this.sl)a=max(a,4*this.moves.depth);if(v<SLOW)this.fast=false}
    else{if(!this.down&&(full>FOOT*.80||v*v/(2*FOOT*.85)>D-v*LEAD)&&this.t>.35&&v<11.5)this.down=this.t;
      if(this.down){this.brake=min(1,this.brake+dt/(.30));const on=sst(.62,1,this.foot);a=v<VON&&D>ON&&!peg?-1:mix(.4,full,on)}else a=v<5.5&&D>v*v/3+v?-1.3:.35}
    return[a,full]}
  // what another vehicle may have otherwise (ending). edge: how far from the middle of the road he stops. past: how far from it the others may come who roll past him where he stands, and tail: how long he himself keeps to that behind somebody. long: how much more room he needs along the road. ready: he may step off. play: what he does on it goes on. eye: how far he looks into the bend, x, he may do so more slowly. carries: how the arm hangs that has the board while he steps off: ahead, out, bent at the elbow. loaded: that hand is full, and is not laid on his hip first before it is put where it belongs
  get edge(){return halfAt(this.S)-ASIDE}
  past(a){return min(a[1],halfAt(a[0])+.3)-PASS}
  get long(){return 0}
  // beside: from how far apart along the road two who are side by side keep clear of each other, and where they do it with all their might. behind: how close to the back of another he brakes for him, how far he may be to the side of him to ride past, from where that braking grows, and how much of what the other brakes he brakes along with him
  get beside(){return[1.5,.7]}
  get behind(){return[2.6,.95,3.4,0]}
  // stays: who stands does not walk off, so there is no way through him: how far behind him he stops, metres, 0: they all walk to the edge
  get stays(){return 0}
  // trails: how much farther behind the middle something of him lies than on other sledges, metres: the legs of one who lies on his belly. whoever is behind him keeps that much more away
  get trails(){return 0}
  // broad: how much wider than other sledges it is, to each side, metres
  get broad(){return 0}
  get tail(){return halfAt(this.S)<LANE?.8:1.2}
  get ready(){return true}
  play(dt){this.moves.step(dt,this.sl,1,false)}
  eye(x){return x}
  get carries(){return[-16,12,52]}
  get loaded(){return false}
  // rolling out: aside, to the edge, slower. a constant pull brings him to a stand exactly at his place
  roll(dt){const P=this.path,D=max(.002,this.S-this.s),v=this.v,W=this.edge;let U=W;
    // room for the others: past whoever stands or steps off there, and not across somebody who rolls beside him on that side
    for(const o of this.crew){const a=o.at_;if(a[0]>this.s-this.tail&&a[0]<this.S+.9&&(!o.rolls||a[0]>this.s+1.4&&o.S<this.S||o.u>this.u+(o.no>this.no?-.05:.05)))U=min(U,o.rolls?o.u-PASS:o.past(a))}
    U=max(U,-halfAt(this.S)+(halfAt(this.S)<LANE?.6:1));this.U=U;
    const peg=this.peg;let[a,full]=this.slows(dt,D,peg);
    // nobody rolls into the back of another. and on a lane nobody through one who steps off in the middle of it, nor onto the place behind him to which that one will walk
    const lane=halfAt(this.S)<LANE;const[b0,b1,b2,b3]=this.behind,stays=this.stays;let stuck=0;for(const o of this.crew){const r=o.rolls,[o_,ou]=r?[o.s,o.u]:o.at_,to=o.stand[0]-.3,os=lane&&!stays&&to>this.s?min(o_,to):o_;if(stays&&!r){const d=os-this.s-stays-o.trails,n=v*v/(2*max(.05,d));if(os>this.s&&abs(ou-this.u)<.8+o.broad+this.broad&&(n>2.5||d<.3)){a=max(a,n,1.5);stuck=1}}else if((r||lane&&o.phase==='off')&&os>this.s&&os<this.s+b0+o.trails&&abs(ou-this.u)<(r?b1:.75)+o.broad+this.broad)a=max(a,(v-(r?o.v:0)+.6)*(b2+o.trails-os+this.s)*2.5+(r?b3*o.dec:0))}
    // too fast for the way that is left: he brakes harder than looks easy rather than roll on into somebody
    if(full>9||peg)a=max(a,full);this.dec+=(a-this.dec)*(1-exp(-dt*14));this.v=max(0,v-a*dt);
    // across: so that he gets there just before he stands
    const T=max(.35,.78*(a>1?2*D/max(v,.3):min(3.2,1.35*D/max(v,.3)))),most=min(6,.8+v*.55),b=clamp(6*(U-this.u)/(T*T)-4*this.vu/T,-most,most)+this.apart();this.acc=b*sst(1,4,v);this.vu=clamp(this.vu+b*dt,-.5*this.v,.5*this.v);
    // and never over the edge, however hard somebody beside him pushes him that way
    {const o=sign(this.vu),m=sqrt(10*max(0,halfAt(this.s)-.25-o*this.u));if(abs(this.vu)>m)this.vu=o*max(m,abs(this.vu)-9*dt)}
    const k=P.at(this.s).k;this.u+=this.vu*dt;this.s+=this.v*dt/max(.6,1-k*this.u);const z=this.across;if(z)this.psi-=z.x;this.psi+=(atan2(this.vu,max(this.v,.4))-this.psi)*(1-exp(-dt*9))*sst(0,1.2,this.v);if(z){this.psi+=z.to(0,z.w,dt);if(abs(z.x)<.003&&abs(z.v)<.01)this.across=null}
    // held up on a lane well before his place: he waits on his board until the way is free. if he stepped off there he would have to walk through the others
    const held=lane&&D>1.5&&!peg&&!stuck;if(this.v<=.02&&(!held||a>0)||D<.004){this.v=this.vu=0;this.s=min(this.s,this.S)}
    // the last bit of the way: the foot stands still on the road, he comes to stand on it, and the board rolls on under the other one until its tail is beside him
    if(!peg&&this.foot>.99&&D<ON){const b=this.B=this.base();this.peg=this.out(this.feet[1].x,this.feet[1].y,b);this.hung=this.t}
    if((this.v===0&&!held||this.v<.05&&D<.02)&&this.ready){this.phase='off';this.q=0;this.go()}}
  // how far the foot is on its way down to the road, 0 to 1
  get foot(){return this.down?clamp((this.t-this.down)/(LEAD*(1+.08*this.own(4))),0,1):0}
  // stepping off: what comes when. in: the foot on the side of the road, out: the one toward the edge. who rides goofy has the braking foot on the side of the road: he puts the other one down beyond the board first and brings that one over
  go(){this.In=this.M>0?0:1;this.Ou=1-this.In;const e=this.e=this.M,k=this.pace,f=this.feet,st=this.steps;this.v_=this.v;
    const goofy=e<0,a=goofy?.50*k:0,out=[e*.262,-.235+.03*this.own(5)];
    if(goofy)st.push({f:this.Ou,t0:.04,t1:.50*k,to:[...out,-8*e*-1],up:.19});
    const c0=this.c0=(goofy?.94:.60)*k;st.push({f:this.In,t0:goofy?.50*k:.20*k,t1:c0,to:[0,this.Z.shift-this.Z.half+.045,-16*e],up:goofy?.24:.09,deck:1});
    this.kick=[c0+.05,c0+.20*k,c0+.38*k];this.lift=c0+.46*k;this.n=this.level(0,0,.3);this.top=CATCH+Math.asin(clamp(-nrm([0,1,this.slope(0,1)])[2],-.3,.3));   // the foot presses, the tail is on the road, the hand has the truck. from lift on the board is carried
    this.load=[[-.1,goofy?.22:.75],[goofy?.02:.20,goofy?.06:.93],...(goofy?[[.20*k,.06],[.50*k,.93]]:[]),[c0,.90],[c0+.14,.62],[c0+.34*k,.93],[c0+.66*k,.93]];
    // the foot leaves the tail as the nose comes up, and stands beside it until the board is out of its way
    st.push({f:this.In,t0:this.kick[1]+.03,t1:this.kick[2]+.07,to:[e*.10,this.Z.shift-this.Z.half-.03+clamp(this.slope(0,1)*.45,-.12,.03),-10*e],up:.012,flat:1});
    this.turnTo(this.lift+.26,this.home(),0)}
  // where he will stand, in the frame of the board: x, y, and which way he looks: up the road, and a little toward it
  home(){const h=this.path.at(this.S).h,[X,Y]=place(this.path,this.stand[0],this.stand[1]),B=this.base(),[x,y]=this.in_(X,Y,B),face=180+30+9*this.own(6);return{x,y,a:this.M*(face-(B.h-h)/DEG-360)}}
  // steps from where he stands to another place and another way round. every step takes the feet a part of the way, both turned out a little. from: seconds on his own clock
  turnTo(from,to,first=null){const st=this.steps,f=i=>{const l=st.filter(s=>s.f===i).at(-1);return l?{x:l.to[0],y:l.to[1],a:l.to[2]}:{x:this.feet[i].x,y:this.feet[i].y,a:this.feet[i].yaw}},A=f(this.In),O=f(this.Ou),x0=first===0?O.x-this.e*.09:(A.x+O.x)/2,y0=first===0?O.y-.10:(A.y+O.y)/2,a0=first===0?-14*this.e:(A.a+O.a)/2,way=hypot(to.x-x0,to.y-y0),ang=to.a-a0,n=max(first===0?4:2,Math.ceil(way/.34)+1,Math.ceil(abs(ang)/48)+1);
    // past whoever has come to a stand in the way beside something longer than a board, which cannot turn to the edge as late as a board does (long): he steps down on the side of the edge, so one walks by on the side of the road, ROUND away from him
    const ways=first===0&&way>1?this.crew.filter(o=>o.long&&o.v<.8).map(o=>{const u=[(to.x-x0)/way,(to.y-y0)/way],by=w=>{const[a,b]=this.in_(...place(this.path,o.at_[0],o.at_[1]+w).slice(0,2),this.base()),x=a-x0,y=b-y0;return[x*u[0]+y*u[1],x*u[1]-y*u[0]]},[at,c]=by(.3);return{at,by:c+ROUND*sign(by(-.7)[1]-c),c,u}}).filter(o=>o.at>-.3&&o.at<way&&abs(o.c)<1.2&&o.by*(o.by-o.c)>0):[];
    let k=first===0?0:(ang*this.e<0?0:1),t=from;const T=.43*this.pace,D=.385*this.pace;
    for(let i=0;i<n;i++){const p=min(1,(i+1)/(n-1)),q=p,a=(a0+ang*q)*DEG,[X,Y]=ways.reduce(([x,y],o)=>{const d=o.by*sst(1.5,.3,abs(p*way-o.at))*sst(way,way-.8,p*way);return[x+o.u[1]*d,y-o.u[0]*d]},[mix(x0,to.x,p),mix(y0,to.y,p)]),ft=k?this.Ou:this.In,s=(k?1:-1)*this.e,last=i>=n-2,w=last?.142+.02*this.own(7):.108,toe=(last?15+7*this.own(k?22:23):7)*s;
      // his right hand side is (cos a, -sin a)
      const dx=s*w*cos(a),dy=-s*w*sin(a),ahead=last?(k?-.045:.045)*this.own(8)-.02:0;st.push({f:ft,t0:t,t1:t+D,to:[X+dx+ahead*sin(a),Y+dy+ahead*cos(a),a0+ang*q+toe],up:.065+.02*min(1,way)});
      this.load.push([max(this.load.at(-1)[0]+.02,t-.35),this.load.at(-1)[1]],[t-.03,k?.05:.95]);t+=T;k=1-k}
    this.load.push([max(this.load.at(-1)[0]+.02,t-.22),this.load.at(-1)[1]],[t+.22,.5]);this.busy=t;this.face=to.a}
  // the feet go where the steps say
  walk(){for(const s of this.steps){const f=this.feet[s.f];
      // the heel leaves the road before the toes do
      if(this.q<s.t0){if(!s.flat&&this.q>s.t0-.15&&!f.air&&f.on!==1)f.p=15*sst(s.t0-.15,s.t0+.02,this.q)*(s.deck?.4:1);continue}if(s.done)continue;if(!s.from){{const p=this.sole(f),l=under(p.p*DEG);s.p0=p.p;s.from=[p.x-p.n[0]*l,p.y-p.n[1]*l,f.yaw,p.z-p.n[2]*l]}s.g0=this.g_(f);s.g1=s.deck?this.B.z+this.slope(s.to[0],s.to[1]):this.high(s.to[0],s.to[1]);s.n0=f.n;s.n1=s.deck?null:this.level(s.to[0],s.to[1]);s.z1=s.deck?null:this.high(s.to[0],s.to[1])}
      const x=clamp((this.q-s.t0)/(s.t1-s.t0),0,1),e=x*x*x*(10-15*x+6*x*x),z1=s.deck?this.B.z+this.Z.up+TOPS+.3*this.Z.tail+this.slope(0,s.to[1]):s.z1;
      // round the leg that stands, not through it
      const o=this.feet[1-s.f],dx=s.to[0]-s.from[0],dy=s.to[1]-s.from[1],l=dx*dx+dy*dy,c=l>1e-6?clamp(((o.x-s.from[0])*dx+(o.y-s.from[1])*dy)/l,0,1):0,nx=s.from[0]+dx*c-o.x,ny=s.from[1]+dy*c-o.y,nd=hypot(nx,ny)||1,need=max(0,.165-nd),b=need*sin(PI*e);
      f.x=mix(s.from[0],s.to[0],e)+nx/nd*b;f.y=mix(s.from[1],s.to[1],e)+ny/nd*b;f.yaw=mix(s.from[2],s.to[2],sst(.05,.95,x));f.n=s.n1?nrm(add(mul(s.n0||UPW,1-e),mul(s.n1,e))):s.n0;f.z=mix(s.from[3],z1,e)+s.up*sin(PI*min(1,x*1.06))**1.0*(1-.25*x)-0;f.g=mix(s.g0,s.g1,e);f.air=1;f.on=0;f.way=x;
      // and the heel touches it first again
      f.p=x<1?(mix(s.p0,25*(s.flat?0:s.deck?.5:1),sst(0,.26,x))*(1-sst(.30,.68,x))-(s.flat?0:7*(s.deck?.5:1))*sst(.60,.84,x)*(1-sst(.93,1,x))):0;if(x>=1){s.done=1;f.air=0;f.on=s.deck?2:0;f.z=s.deck?0:s.z1;f.ball=1;f.n=s.n1||f.n;if(!s.deck)this.g.events.push(['push',.8,.07])}}
    this.steps=this.steps.filter(s=>!s.done)}
  // how high above the road under the board a foot is: on the deck, or on the ground
  z_(f){return f.on?this.B.z+this.Z.up+TOPS+this.slope(f.x,f.y)+(f.up||0):f.z}
  // the ground under a foot, wherever that foot is on its way
  g_(f){return f.on?this.B.z+this.slope(f.x,f.y):f.g}
  slope(x,y){const n=this.n||(this.n=this.level(0,0,.3));return-(n[0]*x+n[1]*y)/n[2]}
  // tail down, nose up. th: how far, from the time
  leave(){const[a,b,c]=this.kick,q=this.q;if(q>=b&&!this.hit_){this.hit_=1;this.g.events.push(['knock',.42])}if(q>=this.busy+.1&&this.phase==='off')this.phase='wait'}
  get tip(){if(this.phase==='roll')return 0;const[a,b,c]=this.kick,q=this.q;return q<a?0:q<b?this.KICK*((q-a)/(b-a))**1.7:mix(this.KICK,this.top,1-(1-clamp((q-b)/(c-b),0,1))**2.1)}
  // ---------- the body: hips over the feet, everything else on top of them. all of it follows with some weight
  body(dt){const c=this.c,k=this.foot,t=this.t,own=this.own,e=this.M,roll=this.rolls,q=this.q,to=(n,x,w)=>c[n].to(x,w,dt),A=this.arm,f=this.feet,loose=this.k.loose;
    // how much of the clip is still seen: none, once he has come up. in the slide all of it
    {const on=!this.sl&&this.moves.show<.35&&!(this.fast&&this.t>.1&&this.v>SLOW);this.w=clamp(this.w+(on?dt/.85:-dt/.22),0,1)}
    this.n=roll?this.level(0,0,.3):this.n||this.level(0,0,.3);
    if(roll){
      // the foot that stays: it turns on the board to point ahead. the other one leaves the tail and comes down beside the board
      const a=sst(.02,.50,k),b=k,F=f[0],R=f[1],x=clamp((k-.16)/.84,0,1),m=sst(0,1,x),[f0,r0]=this.at0;F.x=mix(f0[0],.030,a);F.y=mix(f0[1],.235,a);F.yaw=mix(f0[2],17,a);F.p=5*sin(PI*a);F.up=.012*sin(PI*a);
      if(k>0){const X=mix(r0[0],.246,sst(0,.8,x)),Y=mix(r0[1],.030,m)+.05*sin(PI*x),z0=this.B.z+this.Z.up+TOPS+this.slope(R.bx??X,Y),z1=this.high(X,Y);R.x=X;R.y=Y;R.yaw=mix(r0[2],9,sst(.05,.75,x));R.on=x>0?0:1;R.z=mix(z0,z1,sst(.40,1,x))+.055*sin(PI*sst(0,.75,x))+(x>=1?.0025*abs(drift(this.s*7,3))*sst(.5,3,this.v):0);R.p=14*sin(PI*sst(0,.8,x))*(1-sst(.7,1,x))-3*sst(.8,1,x)*sst(.3,2,this.v);R.g=z1;R.n=this.level(X,Y);if(this.peg){[R.x,R.y]=this.in_(...this.peg);R.p=0;R.z=R.g=this.high(R.x,R.y);R.n=this.level(R.x,R.y)}if(x>=1&&!this.scrape){this.scrape=1;this.g.events.push(['push',this.v,.14])}}
      const on=this.peg?sst(0,1,1-(this.S-this.s)/ON):0,lean=clamp(this.dec/9.81,-.1,.42)*(1-on),stop=sst(1.4,.1,this.v)*k*(1-on),bob=sst(1,5,this.v)*loose;
      to('hx',mix(mix(.012,.115,b),R.x*.72,on)+.014*drift(t*.8,11)*bob,8);to('hy',mix(mix(.035,.150,b),R.y+.085,on)-lean*mix(.10,.34,b)+.012*drift(t*.7,12)*bob+.05*stop,8);to('fx',mix(.040,.006,b)+.010*(1+drift(t*1.1,13))*bob*(1-b),8);
      to('h',mix(60,13,b)+3*drift(t*.6,14)*bob,7.5);to('hp',mix(7,6,b)-14*lean*b,8);to('hr',mix(0,-3,b)+2*drift(t*.7,15)*bob,7);
      to('c',mix(43,5,b)+5*drift(t*.5,16)*bob,6.5);to('cp',mix(12,13,b)-22*lean*b+3*drift(t*.55,17)*bob+7*stop,7);to('cr',mix(-3,-2,b)+3*drift(t*.6,18)*bob-14*this.acc*e/9.81,6);
      const side=mix(2,-2,b);to('n',side+7*drift(t*.35,19),7);to('np',mix(4,7,b)+4*drift(t*.4,20)+10*k*(1-sst(.7,1,k))*2,7);to('nr',2*drift(t*.4,21),6);
      const bal=bob*(1-.4*b);[[mix(16,-2,b),mix(21,24,b),mix(34,36,b)],[mix(-4,-8,b),mix(24,25,b),mix(28,34,b)]].forEach((g_,i)=>g_.forEach((x,j)=>A[i][j].to(x*(j===1?this.k.arms:1)+[9,6,9][j]*drift(t*[.7,.55,.6][j],22+i*3+j)*bal+(j===1?26*abs(this.acc)/9.81:0)+(j===1?10*sst(.1,.6,k)*(1-sst(.7,1,k)):0),5.2,dt)));this.height(dt,[1,1]);return}
    this.wait(dt);
    // the weight: over one foot, over both, over the other
    const In=f[this.In],Ou=f[this.Ou],L=line(this.load,q),off=this.phase==='off'&&q<this.lift+.2,mid=F=>[F.x-sin(F.yaw*DEG)*.045,F.y-cos(F.yaw*DEG)*.045],[ix,iy]=mid(In),[ox,oy]=mid(Ou),l=.5+(L-.5)*(off?.86:.74)+this.shift*(1-abs(L-.5)*2);
    const early=sst(this.kick[2],this.lift+.35,q);to('hx',mix(ix,ox,l),mix(8.5,9.5,early));to('hy',mix(iy,oy,l)+(off?-.02:0),mix(8.5,9.5,early));this.l=l;
    const ya=(In.yaw+Ou.yaw)/2,press=sst(this.c0-.12,this.c0+.04,q)*(1-sst(this.kick[1],this.kick[2]+.1,q)),still=this.still;
    to('fx',.010+.030*press+.018*(1-still)+.004*still*(1+drift(t*.23,31)),9);
    const seen=this.gaze();
    if(off){const near=sst(-.1,.5,q);to('h',-15*e*near,7);to('hp',6+3*press,8);to('hr',e*(-3*near+3*press),8);to('c',-19*e*near,6.5);to('cp',9+9*near+9*press,6.5);to('cr',-e*5*near,6)}
    else{to('h',ya+4*own(9)*still,14);const hr=(l-.5)*2*this.M;to('hp',3.5+1.5*own(10),6);to('hr',-hr*8.5*still,4);
      const turn=clamp(turn_((seen.a-c.h.x)*DEG)/DEG,-150,150),go=sign(turn)*max(0,abs(turn)-14);to('c',c.h.x+clamp(go*.42,-44,44),5.2);c.c.x=c.h.x+clamp(c.c.x-c.h.x,-47,47);to('cp',5+1.2*own(11)+1.4*this.breath+1.6*drift(t*.19,32)*still,5);to('cr',.45*hr*8.5*still+1.5*drift(t*.21,33),4.5)}
    // the head: goes ahead of the shoulders when he looks round, but never farther round than a neck turns
    {const a=turn_((seen.a-c.c.x)*DEG)/DEG,w=seen.w;c.n.x=c.c.x+clamp(turn_((c.n.x-c.c.x)*DEG)/DEG,-69,69);to('n',c.c.x+clamp(a,-68,68),w);to('np',clamp(seen.b,-22,42),w);to('nr',clamp(a,-60,60)*-.045+2.2*drift(t*.17,34),5)}
    // the arm without the board hangs and swings a little with the steps
    const h_=1-this.has,moving=1-still,sw=moving*9*sin(this.q*7.4);
    this.arm.forEach((a,i)=>{const hang=i===h_;(off?hang?[-6,20,26]:[8,15,18]:hang?[mix(1+5*own(12)+sw+2.2*drift(t*.27,35),-24,this.akimbo||0),mix(10+3*own(13)+.5*this.breath,40,this.akimbo||0),mix(17+7*own(14)+4*drift(t*.21,36),92,this.akimbo||0)]:this.carries).forEach((x,j)=>a[j].to(x,off?6.5:5,dt))});const o=[0,0];o[this.In]=1-L;o[this.Ou]=L;this.height(dt,o)}
  // which hand has what he rode on, and how far he may turn toward the others with it, degrees
  get has(){return this.In}
  get turns(){return[-30,30]}
  // how high the hips are: as high as the legs that carry him reach, with the knees a little soft. load: how much stands on each foot
  height(dt,load){const c=this.c,q=qm(spin(UPW,PI-c.h.x*DEG),qm(spin(AX,c.hp.x*DEG),spin(AY,-c.hr.x*DEG)));let z=0;for(let i=0;i<2;i++){const f=this.feet[i],s=this.sole(f),o=i?-1:1,S=rotv(q,[o*.109,-.025,-.007]),A=rotv(qm(spin(UPW,PI-f.yaw*DEG),spin(AX,s.p*DEG)),[o*.0033,.1362,.0519]),L=.862*(1-c.fx.x*(.7+.3*sst(0,.4,load[i]))),d=hypot(s.x+A[0]-c.hx.x-S[0],s.y+A[1]-c.hy.x-S[1]);z+=exp(-(s.z+A[2]-this.B.z+sqrt(max(.2,L*L-d*d))-S[2]+.09*(f.air?1-sst(.30,.88,f.way):this.rolls?1-sst(0,.35,load[i]):0))/.008)}
    z=-.008*Math.log(z);if(this.tall===undefined){this.tall=1;c.hz.x=z}c.hz.to(z,22,dt)}
  // ---------- waiting. nothing of it comes to a beat, and nobody does it in time with another
  wait(dt){const t=this.t,own=this.own;const calm=this.phase==='wait'&&this.q>this.busy;this.st=clamp((this.st||0)+(calm?dt/.8:-dt/.35),0,1);this.still=sst(0,1,this.st);this.set=clamp(this.set+(calm||this.q<this.begun?dt/.36:-dt/.26)*(this.phase==='wait'?1:0),0,1);this.breath=sin(6.2832*(.235+.03*own(15))*t+own(16)*3);
    if(this.phase!=='wait')return;this.next??=this.q+1.2+own(17)*.5;
    // the weight goes over to the other leg every few seconds
    if(this.q>this.next&&this.q>this.busy+.6){this.want=(this.want>0?-1:1)*(.30+.08*abs(own(floor(this.q*3))));this.next=this.q+5+2.6*own(floor(this.q*7))}
    // and now and then the free hand goes to the hip for a while
    if(this.q>(this.idle??=this.busy+2.6+1.6*own(24))){this.hip=!this.hip&&own(floor(this.q*5))>-.55;this.idle=this.q+(this.hip?7:4)+2.5*own(floor(this.q*9))}this.akimbo=(this.ak??=new Go(0)).to(this.hip&&calm?1:0,4.6,dt);
    this.sh??=new Go(0);this.shift=this.sh.to(this.want||0,2.7,dt);
    // when all of them are there they turn to each other a little
    const crew=this.crew,all=crew.length>=this.g.crew.length&&crew.every(o=>o.phase==='wait'&&o.q>o.busy);if(all&&!this.met&&this.q>this.busy+.7+.5*own(18)&&crew.length){this.met=1;const c=crew.reduce((p,o)=>{const a=this.in_(...o.pos);return[p[0]+a[0]/crew.length,p[1]+a[1]/crew.length]},[0,0]),a=atan2(c[0]-this.c.hx.x,c[1]-this.c.hy.x)/DEG,d=turn_((a-this.face)*DEG)/DEG,to=this.face+clamp(abs(d)>150?-this.M*abs(d):d,...this.turns)*.85;if(abs(to-this.face)>12){const f=this.feet,x=(f[0].x+f[1].x)/2,y=(f[0].y+f[1].y)/2;this.load=[[this.q,line(this.load,this.q)]];this.begun=this.q+.12;this.turnTo(this.q+.18,{x,y,a:to})}}}
  // where he looks: [round, down] as the body has it. w: how fast the head goes there
  gaze(){const q=this.q,own=this.own,c=this.c,hd=[c.hx.x,c.hy.x],Z=this.B.z+1.62,to=(X,Y,z)=>{const[x,y]=this.in_(X,Y),d=hypot(x-hd[0],y-hd[1]);return{a:atan2(x-hd[0],y-hd[1])/DEG,b:-atan2(z-Z,d)/DEG}};
    // at the board while it comes up into his hand
    if(q<this.kick[2]+.12){const w=sst(0,.35,q);return{a:-34*this.e*w,b:mix(8,36,w),w:7.5}}
    const p=this.path,road=()=>{const s=this.S-46,[X,Y,z]=place(p,s,1.2+3*drift(this.t*.13,41),1.3);return to(X,Y,z)};let r=road(),w=6;
    // whoever comes in: from far up the road until he stands, and a while longer
    let best=null,d=95;for(const o of this.g.crew){const x=o.rest,P=x?x.pos:place(p,o.s,o.u),S=x?x.s:o.s,far=this.S-S,quiet=x&&x.phase==='wait'?x.q-x.busy:0;if(o.crash||far>d||quiet>2.2+own(19))continue;d=max(abs(far),0);best=[...P.slice(0,2),x?x.B.z+1.5:P[2]+1.35]}
    if(best){r=to(...best);w=7}
    else if(this.phase==='wait'){const l=this.look,n=this.t;if(n>l.t){l.k=(l.k||0)+1;const a=own(50+l.k*3),b=own(51+l.k*3);l.kind=a>.35?'aside':a<-.55&&this.g.crew.some(o=>o.rest)?'mate':a<-.30?'board':'road';l.o=b;l.t=n+(l.kind==='road'?3.4:1.6)+.9*own(52+l.k*3)}
      if(l.kind==='aside')r={a:this.face+l.o*55,b:3+6*own(53+l.k)};else if(l.kind==='board')r={a:this.face-this.e*-38,b:33};
      if(l.kind==='mate'||this.met&&l.kind==='road'){const o=this.g.crew.filter(o=>o.rest)[(l.k||0)%max(1,this.g.crew.filter(o=>o.rest).length)];if(o){const m=to(...o.rest.pos,o.rest.B.z+1.55),far=abs(turn_((m.a-this.face)*DEG))/DEG;if(l.kind==='mate'||far<70)r=m;else if(far>70)r={a:this.face+sign(turn_((m.a-this.face)*DEG))*(16+14*l.o),b:4}}}w=l.kind==='board'?4.2:5}
    r.a+=1.6*drift(this.t*.6,42);r.b+=1.2*drift(this.t*.5,43);
    // the short way round, but not over the shoulder that is turned away from the road
    r.a=c.h.x+turn_((r.a-c.h.x)*DEG)/DEG;if(this.phase==='off'&&(r.a-c.h.x)*this.e>60)r.a-=360*this.e;return{...r,w}}
  // where he is, in the world: under his hips. at_: metre of the road and how far from its middle
  get pos(){return this.out(this.c.hx.x,this.c.hy.x)}
  get at_(){if(this.rolls)return[this.s,this.u];const p=this.path.at(this.s),[X,Y]=this.pos;return[this.s+(X-p.x)*sin(p.h)+(Y-p.y)*cos(p.h),(X-p.x)*cos(p.h)-(Y-p.y)*sin(p.h)]}
  // ---------- the board: it stands on the road, tips up on its back wheels, then on its tail, and goes along with the hand
  // answers its middle c, its long axis a toward the nose, and n, the way its upper side looks. all as the body has them, heights from the road under the board
  hold(dt){const q=this.q,c=this.c,e=this.e;
    // where it hangs beside him: from the shoulder down, a little ahead, the tail in front of the nose
    const A=(c.h.x*.6+c.c.x*.4)*DEG,R=[cos(A),-sin(A)],F=[sin(A),cos(A)],o=-e;   // R: his right hand side as the body has it. o: on which side of him the board is
    const swing=this.sw??=[new Go(0),new Go(0)],vx=c.hx.v,vy=c.hy.v,s0=swing[0].to(-(vx*R[0]+vy*R[1])*.09,6,dt),s1=swing[1].to(-(vx*F[0]+vy*F[1])*.09,6,dt);
    const down=this.pop>.05?0/* too short to stand on the road and be held at its truck */:sst(0,1,this.set),side=.335+.012*this.own(20),tail=[c.hx.x+R[0]*o*(side+.02)+F[0]*(.17+.03*this.own(21)+s1)+R[0]*s0,c.hy.x+R[1]*o*(side+.02)+F[1]*(.17+.03*this.own(21)+s1)+R[1]*s0];
    if(down>0&&!this.foot_){this.foot_=[...tail];}if(down<=0)this.foot_=this.put_=null;if(down>.98&&!this.put_){this.put_=1;this.g.events.push(['knock',.12])}
    const T=this.foot_?[mix(tail[0],this.foot_[0],down),mix(tail[1],this.foot_[1],down)]:tail,up=(1-down)*.062,gz=this.high(T[0],T[1])-this.B.z,top=[c.hx.x+R[0]*o*side+F[0]*.005,c.hy.x+R[1]*o*side+F[1]*.005],z0=gz+up+.004+this.pop;let low=0;
    const dx=top[0]-T[0],dy=top[1]-T[1],l=hypot(dx,dy),a1=nrm([dx,dy,sqrt(max(.2,.8*.8-l*l))]),n1=part([-o*R[0],-o*R[1],0],a1);
    low=abs(cross(a1,n1)[2])*.066;this.carry={a:a1,n:n1,tail:[T[0],T[1],z0+low]};}
  // the board now
  get deck(){const n=this.n,q=this.q,{up:DECK,half:HALF,axle:AXLE,hub:HUB,shift}=this.Z,KICK=this.KICK,LOW_=LOW-this.Z.tail;const a0=nrm([0,1,this.slope(0,1)]);if(this.rolls||this.tip===0)return{A:[0,0,0],c:add(mul(n,DECK),mul(a0,shift)),a:a0,n};
    const th=this.tip,up=n,N=th=>nrm(sub(mul(up,cos(th)),mul(a0,sin(th)))),L=th=>nrm(add(mul(a0,cos(th)),mul(up,sin(th)))),m=min(th,KICK),a=L(m),k=N(m),hub=add(mul(a0,shift-AXLE),mul(up,DECK-HUB));   // round the back axle until the tail is down
    let C=add(add(hub,mul(a,AXLE)),mul(k,HUB)),a_=a,n_=k;if(th>KICK){let lean;const tail=sub(sub(C,mul(a,HALF)),mul(k,LOW_));const q=spin(a0,-this.e*24*DEG*(lean=sst(KICK,this.top-6*DEG,th)));a_=rotv(q,L(th));n_=rotv(q,N(th));C=add(add(tail,mul(a_,HALF)),mul(n_,LOW_));C[0]-=this.e*.06*lean;C[2]+=.026*lean;if(this.pop){/* a short one goes aside from his shin as it jumps up */const[,b,c]=this.kick;C[2]+=this.pop*sst(b+.04,c+.04,this.q);C[0]-=this.e*this.pop*.45*sst(b,c,this.q)}}   // the hand pulls it over to its own side, clear of the knee
    const w=sst(this.kick[2]-.02,this.lift+.42*this.pace,q);if(w<=0||!this.carry)return{A:[0,0,0],c:C,a:a_,n:n_};
    // into the way it is carried: up, round its own axis and to his side
    const t=this.carry,a2=nrm(add(mul(a_,1-w),mul(t.a,w))),q1=hinged(AY,UPW,a_,n_),q2=hinged(AY,UPW,t.a,t.n),b=between(q1,q2,w),A2=rotv(b,AY),n2=rotv(b,UPW),t0=sub(C,mul(a_,HALF)),rise=.05*sin(PI*w),tail=t0.map((x,i)=>mix(x,t.tail[i],i?i<2?sst(.05,1,w):w:sst(0,.72,w))+(i===2?rise:0));return{A:[0,0,0],c:add(tail,mul(A2,HALF)),a:A2,n:n2}}
  // how firmly the hand has it
  get grip(){return this.rolls?0:sst(this.c0-.16,this.kick[2]+.02,this.q)}
  // and how much of the board hangs from it already
  get held(){return this.rolls?0:sst(this.kick[2]-.06,this.lift+.04,this.q)}
  // ---------- for Figure (stand): where the frame stands in the world: on the ground under his hips, upright, with the board's heading
  root(){const B=this.B,M=this.M,[X,Y]=this.pos,z=this.rolls?B.z:(this.g_(this.feet[0])+this.g_(this.feet[1]))/2,R=[cos(B.h),-sin(B.h),0],F=[sin(B.h),cos(B.h),0],[s,u]=this.at_;return{P:[X,Y,z],r:R,f:F,up:UPW,s,at:s,on:this.path,u,m:new Float32Array([R[0]*M,R[1]*M,0,0,...F,0,0,0,1,0,X,Y,z,1])}}
  // the frame of the road under the board, in which the clips are at home
  get road(){return this.me.root()}
  // where the ball of a foot is, and how far the toes are up because the tail under it is: on the board, or on the ground
  sole(f){if(f.on===2){const d=this.deck,x=add(d.c,add(mul(d.a,.045-this.Z.half),mul(d.n,TOPS+.3*this.Z.tail+SOLE)));return{x:x[0]+f.x,y:x[1],z:this.B.z+x[2],p:f.p-13*sst(0,this.KICK,this.tip)*(1-sst(this.KICK,this.top,this.tip)*.4),n:UPW}}
    const n=f.on?this.n:f.n||UPW,p=f.p*DEG,low=under(p);return{x:f.x+n[0]*low,y:f.y+n[1]*low,z:this.z_(f)+n[2]*low,p:f.p,n}}
  // how far a sledge still stands across, and what it throws up
  get far(){return turn_(this.across?.x||0)}
  snow(){const g=this.g,a=this.far;return{drift:g.goofy?-a:a,depth:depth({drift:a}),flung:throws({vehicle:g.vehicle,drift:a,brakes:this.halt||0,v:this.v,slip:this.psi-(this.across?.x||0),wx:g.wx,flung:this.flung,path:this.path,s:this.s,u:this.u})}}
  // the whole picture of him, as Ride.view() gives it
  view(){const g=this.g,m=this.moves,o=g.alone&&!g.mates;return{t:o?g.time+60:g.time,r:this.root(),c:o?null:this.lens(),cur:m.cursors(g.goofy),life:this.me.life(),lean:this.feel.bank.x,goofy:g.goofy,build:g.build.key,vehicle:g.vehicle.key,fall:null,rest:this,depth:m.depth,grit:0,side:m.clip?-1:1,v:this.v,s:this.s,...(g.vehicle.snow?this.snow():{}),...(o?{}:{rush:.8*sst(12,27,this.v),cars:g.traffic.view([this,...this.crew]),mate:g.mate?.seen?g.mate.view():null,loose:g.alone?null:[...g.rocks.view(),...g.cones.view()],knocks:g.alone?null:g.rocks.hits,birds:g.birds,wx:g.wx?.view()})}}
  // ---------- the camera. it is kept as he is seen from it: from which side, how far, how high, where in the picture he stands and how wide the lens is. so it begins as the ride had it, and glides over
  // from behind him it swings a little to the side of the road and comes down to his chest. when he has turned round he looks past it, and the road runs on behind him
  part(){const w=globalThis.innerWidth||1280,h=globalThis.innerHeight||720,n=this.g.mates?this.g.mates.length+1:1,side=w<=h*1.15,q=n>2||n<2?h/w:side?h/w/2:2*h/w;return{q,k:n>1?.85:1,n,side}}   // a part of the screen: its height to its width, how much closer several see (main.js), and whether two of them are one above the other
  see(v){const[X,Y]=this.pos,z=this.ground(X,Y),d=sub(v.c,[X,Y,z+.95]),R=v.R,to=mul(d,-1),n=dot(to,v.F),T=Math.tan(v.fov*PI/360);const c={az:atan2(d[0],d[1])/DEG,D:hypot(d[0],d[1]),H:d[2]+.95,x:dot(to,R)/n/T,y:dot(to,v.U)/n/T,T,roll:Math.asin(clamp(-R[2],-1,1))/DEG};this.cam={};for(const k in c)this.cam[k]=new Go(c[k]);this.cam.az.x=this.near(c.az,180);this.aim=null}
  near(a,b){return a-360*round((a-b)/360)}
  shot(dt){if(this.g.alone&&!this.g.mates)return;const c=this.cam,g=this.g,P=this.path,h=P.at(this.s).h/DEG,{q,k:nar,n,side}=this.part(),k=this.foot,wide=n===2?side:n>2||q<.9,on=this.rolls?0:sst(0,this.busy,this.q),[s,u]=this.at_;
    // how he stands in the picture, as soon as there are words in it: at its right, beside the words (board.js), which take up to 43 % of the width, 48 % of a part of the screen. or in its upper part where they stand below him: from 47 % of the height on a phone, 61 % for two side by side
    const words=n<2||g.crew.every(o=>o.done)?sst(.2,1.2,this.t):0,on_=max(on,words),D=this.rolls?mix(4.3,4.0,k):mix(4.0,4.7,on),x=wide?mix(this.rolls?.06+.14*words:.14+.08*words,n>1?.42:.36,on):0,y=wide?mix(-.10,-.05,on):mix(-.05,n>1?.36:.50,on_),fill=!wide&&words?mix(.56,n>1?.52:.42,on_):this.rolls?mix(.56,.66,k):mix(.66,wide?.76:n>1?.52:.42,on),T=1.9/(2*D*fill)/q/nar;
    if(!((this.tick=(this.tick??this.no*4)+1)&15)||!this.aim)this.aim=this.side(D,x,y,T*nar,q,on,words>.5&&wide?n>1?-.04:-.14:-.97,words>.5?wide?-.87:n>1?-.22:.10:-.97);
    const slow=.55+1.0*sst(0,1.6,this.t),w=(this.rolls?2.2:1.75)*slow;let az=h+180+this.aim.d,less=1;const far=D+this.aim.D;
    // a house in the way: farther round, or nearer
    const W=RUN.WALLS,[X,Y]=this.pos;if(W&&!(this.tick&3)){const B=W.near(X,Y);this.wall=null;if(B){const z=this.ground(X,Y),C=[X,Y,z+1],A=[X+sin(az*DEG)*far,Y+cos(az*DEG)*far,z+c.H.x];if(inWay(B,[[A,C]]))this.wall=open(B,[[A,C]],0)}}if(this.wall){az-=this.wall[0]/DEG*-1;less=this.wall[1]}
    c.az.to(this.near(az,c.az.x),w,dt);c.D.to(far*less,w,dt);{const g_=this.ground(X+sin(c.az.x*DEG)*c.D.x,Y+cos(c.az.x*DEG)*c.D.x)-this.B.z,h_=mix(this.rolls?1.45:1.40,1.62,on);c.H.to(max(h_,g_*.8+1.1)+this.aim.up,w,dt)}c.x.to(this.aim.x*nar,w,dt);c.y.to(this.aim.y*q*nar,w,dt);c.T.to(T/less,w,dt);c.roll.to(0,2.4,dt)}
  // everybody is there and off his board
  get all(){return!this.rolls&&this.crew.length===this.g.crew.length&&this.crew.every(o=>!o.rolls)}
  // somebody is still to come past him
  get due(){return this.g.crew.some(o=>!o.rest||o.rest.rolls&&o.rest.S>this.S&&o.rest.s<this.at_[0]+.7)}
  get next_(){return this.g.crew.some(o=>!o.rest||o.rest.rolls&&o.rest.S>this.S&&o.rest.s<this.at_[0]-.6)}
  // where the camera goes: d, how many degrees from straight behind him toward the middle of the road, less than 0 toward the grass. D, how much farther away than usual, up, how much higher. x, y, where in the picture he is then.
  // his face is to be seen, and nobody comes between: neither who stands there nor who rolls or walks by, now and in a second. those come past on the road, so until the last one has gone by the camera keeps to the side of the grass. then it swings round and goes back until all of them are in the picture, right of L and above low, where the words are. it stands neither in the ground nor where cars come up the road
  side(D0,x0,y0,T,q,on,L,low){const[s,u]=this.at_,P=this.path,p=P.at(this.s),W=halfAt(s),H0=this.cam.H.x-(this.aim?.up||0),now=(this.cam.az.x-p.h/DEG-180)-360*round((this.cam.az.x-p.h/DEG-180)/360),tr=this.g.traffic,[X,Y]=this.pos,z=this.ground(X,Y),old=this.aim,due=this.due,next=this.next_,all=on>.5&&!due&&this.crew.length>0,
      lo=mix(-.9,all&&!tr.list.some(q=>!q.parked&&q.dir>0&&!tr.off?.has(q)&&q.s>s-60&&q.s<s+9)?-.15:.72,sst(.2,1,this.rolls?this.foot*.7:1)),to=this.rolls?mix(8,due?2:20,this.foot):due?-7:30,lane=min(W-ASIDE,...[this,...this.crew].map(o=>o.at_[1]-PASS))+.95;   // lane: where those who are still to come ride, past whoever stands here
    // where each of the others is from him: now, in half a second and in a second, on his way on foot, and where he is going to stand
    const to_=r=>[...place(P,r.stand[0],r.stand[1])],[X1,Y1,Z1]=to_(this),who=this.g.crew.filter(o=>!o.crash).map(o=>{const r=o.rest,b=r||o,h=P.at(b.s),[x,y]=r?r.pos:[h.x+cos(h.h)*b.u,h.y-sin(h.h)*b.u],v=b.v-this.v,w=(b.vu||0)-(this.rolls?this.vu:0),walks=r&&!r.rolls&&!this.rolls&&r.q<r.busy+3,z_=(r?this.ground(x,y):h.z)-z,l=(abs(v)>.2?[0,.5,1,1.6]:[0]).map(t=>[x-X+sin(p.h)*v*t+cos(p.h)*w*t,y-Y+cos(p.h)*v*t-sin(p.h)*w*t,z_,walks&&all?.6:1]);if(walks){const[a,b,c]=to_(r),e=[a-X1,b-Y1,c-Z1,all?1:.5],o=l[0];if(all)for(const m of[.35,.7])l.push([mix(o[0],e[0],m),mix(o[1],e[1],m),mix(o[2],e[2],m),.6]);l.push(e)}return l}).filter(l=>hypot(l[0][0],l[0][1])<26),group=[[0,0,0],...all?who.flat():[]];
    let best=null,cost=1e9,kept=1e9;const by=who.filter(l=>hypot(l[0][0],l[0][1])<D0).map(l=>turn_(atan2(l[0][0],l[0][1])-p.h-PI)/DEG);
    for(const up of who.length&&!all?[0,1.2,2.4]:[0])for(const more of all?[0,.8,1.7,2.8,4,5.4,6.8,8.4,10.2,12.5,15]:who.length?[0,1.2]:[0])for(let d=-64;d<=84;d+=4){const H=H0+up,D=D0+more,a=p.h+PI+d*DEG,cx=sin(a)*D,cy=cos(a)*D,cu=u-D*sin(d*DEG),see=o=>[turn_(atan2(o[0]-cx,o[1]-cy)-a-PI),hypot(o[0]-cx,o[1]-cy),o[2]];
      let c=((d-to)/24)**2+(old?((d-old.d)/40)**2:0)+more*(all?.16:.8)+up*1.2+max(0,lo-cu)*6+(max(0,cu-W-.5)/1.6)**2+(next&&!this.rolls?max(0,min(1,(lane-cu)*2))*4:0);if(cu>W)c+=max(0,this.ground(X+cx,Y+cy)-z+.6-H)*9;
      for(const e of by)if((e-now)*(e-d)<0)c+=4;
      for(const o of who)for(const q of o){const[b,l]=see(q),wide=.36/l+.30/D;if(l<1.5)c+=7*(1.5-l);if(abs(b)<wide)c+=q[3]*(l<D?14*[.5,.3,.2].reduce((s,k,i)=>s+(H+([1.6,1.1,.5][i]-H)*l/D<1.9+q[2]?k:0),0):all?3:0)*(1.1-abs(b)/wide);else if(l<D*.65&&abs(tan_(Math.atan(x0*T)+b)/T)<1.15)c+=1.5}
      // as far to the side and as high as it takes to have them in the free part
      let x=x0,y=y0;const S=group.map(see),fit=(e0,e1,a,b)=>{const r=max(0,a-e0),l=max(0,e1-b);return r&&l?(r-l)/2:r-l};let e;for(let i=0;i<3;i++){const X=Math.atan(x*T),U=Math.atan((.95-H)/D)-Math.atan(y*q*T);e=[9,-9,9,-9];for(const[b,l,z]of S){const m=tan_(X+b)/T,h=.54/l/T;e[0]=min(e[0],m-h);e[1]=max(e[1],m+h);e[2]=min(e[2],tan_(Math.atan((z-H-.03)/l)-U)/T/q);e[3]=max(e[3],tan_(Math.atan((z+1.98-H)/l)-U)/T/q)}if(i<2){x+=fit(e[0],e[1],L+.07,.92);const h=fit(e[2],e[3],low+.03,.92);y+=e[3]+h>.92?.92-e[3]:h}}
      c+=min(16,80*(max(0,L+.04-e[0])+max(0,e[1]-.95)+max(0,e[3]-.94)))+min(4,8*max(0,low-e[2]))+abs(x-x0)*1.5+abs(y-y0)*1.5;
      const o={d,D:more,up,x,y,all};if(c<cost){cost=c;best=o}if(old&&old.all===all&&old.d===d&&old.D===more&&old.up===up){kept=c;var same=o}}
    // it does not change its mind for little. and once all of them are in the picture it stays as it is, unless somebody is badly placed in it
    return kept<cost+(all?2.5:1)?same:best}
  lens(){const c=this.cam,[X,Y]=this.pos,z=this.ground(X,Y),t=this.t,j=mix(1,.55,sst(1,6,t))*sst(0,.7,t),az=(c.az.x+.5*j*drift(t*.21,61))*DEG,T=max(.1,c.T.x),at=[X+sin(az)*c.D.x,Y+cos(az)*c.D.x,z+c.H.x+.02*j*drift(t*.3,62)],gz=this.ground(at[0],at[1])+.45;if(at[2]<gz)at[2]=gz;
    const d=nrm(sub([X,Y,z+.95],at)),wx=(c.x.x+.012*j*drift(t*.33,63)+.003*drift(t*1.7,64))*T,wy=(c.y.x+.010*j*drift(t*.29,65)+.003*drift(t*1.9,66))*T;let yaw=atan2(d[0],d[1])-Math.atan(wx),pit=Math.asin(d[2])-Math.atan(wy),F,R,U;
    for(let i=0;i<4;i++){F=[sin(yaw)*cos(pit),cos(yaw)*cos(pit),sin(pit)];R=nrm(cross(F,UPW));U=cross(R,F);const n=dot(d,F);yaw+=Math.atan(dot(d,R)/n)-Math.atan(wx);pit+=Math.atan(dot(d,U)/n)-Math.atan(wy)}
    const r=(c.roll.x+.25*j*drift(t*.27,67))*DEG,cr=cos(r),sr=sin(r);return{c:at,R:sub(mul(R,cr),mul(U,sr)),U:add(mul(U,cr),mul(R,sr)),F,fov:2*Math.atan(T)/DEG}}
}

// a car that comes by goes round those who stand or roll out at the right side, over the middle of the road. only the picture of it does: where a car really is stays the business of the ride
export const around=(q,rests)=>{if(q.parked||q.dir<0)return q.u;let w=0;for(const r of rests)w=max(w,sst(30,9,abs(r.s-q.s))*sst(0,1.2,r.t));return mix(q.u,min(q.u,.26-kindOf(q).half),w)};
// and when everybody is there, no more of them come from up the road: whoever looks at the picture for long stands on it. those that are still out of sight then are neither seen nor heard (off), and come back with the next ride
export const leave=(tr,rests)=>{if(!rests.length)tr.off=null;else if(rests.every(r=>r.all)){tr.off??=new Set();const s=min(...rests.map(r=>r.s))-22;for(const q of tr.list)if(!q.parked&&q.dir>0&&q.s<s)tr.off.add(q)}return tr.off?tr.list.filter(q=>!tr.off.has(q)):tr.list};

// ---------- on the bones. R: the rest. Q: the pose he rides in, laid under it as long as something of that is still seen (R.w<1), else whatever was there
export function stand(fig,Q,R){const{skel:{J,up,order},legs,arms}=fig,[hips,...spine]=fig.back.map(q=>q[0]),N=fig.n,P=new Array(N),w=sst(0,1,R.w),c=R.c,o=R.root(),x0=c.hx.x,y0=c.hy.x,z0=o.P[2],
    loc=(p,z,r=[0,0,0])=>[p[0]-x0+r[0],p[1]-y0+r[1],z-z0+r[2]],
    face=(a,q)=>qm(spin(UPW,PI-a*DEG),q),body=(a,p,r)=>face(a,qm(spin(AX,p*DEG),spin(AY,-r*DEG))),set=(i,q,at)=>{const r=rotv(q,J[i]);P[i]=[q[0],q[1],q[2],q[3],at[0]-r[0],at[1]-r[1],at[2]-r[2]]};
  // the clips are at home on the slope of the road
  if(w<1){const r=R.road,T=v=>[dot(v,o.r)*R.M,dot(v,o.f),v[2]],D=hinged(AY,UPW,T(r.f),T(r.up)),d=T(sub(r.P,o.P));for(const q of Q)about(q,D,[0,0,0],d)}
  // feet
  const B=R.B,feet=legs.map((g,i)=>{const f=R.feet[i],s=R.sole(f),q=qm(between([1,0,0,0],hinged(UPW,AY,s.n,part(AY,s.n)),1),face(f.yaw,spin(AX,s.p*DEG))),ball=g.sole.find(j=>j!==g.ft),low=SOLE,at=loc([s.x,s.y],s.z);return{q,ball,at,bend:clamp(s.p,0,46)*DEG,W:add(at,rotv(q,sub(g.W,J[ball])))}});
  // hips, back, head
  const H=[0,0,c.hz.x-(z0-B.z)];set(hips,body(c.h.x,c.hp.x,c.hr.x),H);const chest=body(c.c.x,c.cp.x,c.cr.x),head=body(c.n.x,c.np.x,c.nr.x);
  spine.forEach((i,j)=>set(i,between(P[hips],chest,(j+1)/3),xf(P[up[i]],J[i])));set(fig.neck,between(chest,head,.5),xf(P[up[fig.neck]],J[fig.neck]));set(fig.head,head,xf(P[fig.neck],J[fig.head]));set(fig.root,P[hips].slice(0,4),H);
  // arms: they hang from the shoulders, whichever way the chest leans
  arms.forEach((a,i)=>{const s=a.side,[A,W,E]=R.arm[i].map(g=>g.x*DEG),q=face(c.c.x,[1,0,0,0]),u=[s*sin(W),-sin(A)*cos(W),-cos(A)*cos(W)],v=part([-s*.36,-1,.05],u),l=add(mul(u,cos(E)),mul(v,sin(E))),k=cross(u,v),u0=nrm(sub(a.E,a.S)),l0=nrm(sub(a.W,a.E)),h0=nrm(cross(u0,l0));
    set(a.cl,qm(spin(rotv(chest,AY),-s*(.6+.5*(R.breath||0))*DEG),P[up[a.cl]]),xf(P[up[a.cl]],J[a.cl]));set(a.up,qm(q,hinged(u0,h0,u,k)),xf(P[a.cl],J[a.up]));set(a.lo,qm(q,hinged(l0,h0,l,k)),xf(P[a.up],J[a.lo]))});
  const d=R.deck;{let q=hinged(AY,UPW,d.a,d.n),C=loc([0,0],B.z,d.c);
    // the hand that holds it hangs from an arm of a certain length: if it does not reach the truck, the board tips on its tail toward the hand
    if(R.held>0){const a=arms[R.In],S=xf(P[a.up],a.S),L=a.A+a.B-.007;for(let i=0;i<3;i++){const A=rotv(q,AY),n=rotv(q,UPW),T=sub(C,mul(A,R.Z.half)),W=sub(add(C,mul(A,R.bar[0]+HOOK[0])),mul(n,HOOK[1]-R.bar[1])),v=sub(W,S),l=len(v);if(l<=L)break;const t=nrm(sub(W,T)),e0=mul(v,(L-l)/l*R.held),e=sub(e0,mul(t,dot(e0,t))),k=arc(t,nrm(add(sub(W,T),mul(e,1.15))));q=qm(k,q);C=add(T,rotv(k,sub(C,T)))}}
    set(fig.deck,q,C)}
  feet.forEach((f,i)=>{set(legs[i].ft,f.q,f.W);set(f.ball,qm(f.q,spin(AX,-f.bend)),xf(P[legs[i].ft],J[f.ball]))});
  for(const i of order)if(!P[i]&&!legs.some(g=>g.th===i||g.ca===i))set(i,P[up[i]].slice(0,4),xf(P[up[i]],J[i]));
  // over the pose he rode in: every bone goes over from its own joint
  const put=(i,q,at)=>{const r=rotv(q,J[i]),o=Q[i];o[0]=q[0];o[1]=q[1];o[2]=q[2];o[3]=q[3];o[4]=at[0]-r[0];o[5]=at[1]-r[1];o[6]=at[2]-r[2]},free=i=>up[i]<0||i===hips||fig.board.includes(i)&&!/^ball/.test(i);
  const knee=legs.map(g=>w<1?sub(xf(Q[g.th],g.E),xf(Q[g.th],g.S)):null);
  if(w<1){const old=Q.map(q=>[...q]);for(const i of order){if(legs.some(g=>g.th===i||g.ca===i))continue;if(free(i)){const p=xf(old[i],J[i]),q=xf(P[i],J[i]);put(i,between(old[i],P[i],w),p.map((x,j)=>mix(x,q[j],w)));continue}const p=up[i],l=qm(back_(old[p]),old[i]),m=qm(back_(P[p]),P[i]),a=xf(Q[p],J[i]);put(i,qm(Q[p],between(l,m,w)),a)}}
  else for(let i=0;i<N;i++)if(P[i])for(let j=0;j<7;j++)Q[i][j]=P[i][j];
  // the knees bend to suit. a foot whose leg is too short for that lifts its heel
  legs.forEach((g,j)=>{const S=xf(Q[hips],g.S),L=g.A+g.B-.003,ball=feet[j].ball;let W=xf(Q[g.ft],g.W);if(len(sub(W,S))>L){const at=xf(Q[ball],J[ball]),q0=Q[g.ft].slice(0,4),b0=Q[ball].slice(0,4);let lo=0,hi=50*DEG;const go=a=>{const R=qm(q0,spin(AX,a));put(g.ft,R,add(at,rotv(R,sub(g.W,J[ball]))));put(ball,b0,at);return len(sub(xf(Q[g.ft],g.W),S))};for(let i=0;i<9;i++){const m=(lo+hi)/2;go(m)>L?lo=m:hi=m}go(hi);W=xf(Q[g.ft],g.W)}
    const v=sub(W,S),n=nrm(v),D=min(len(v),L),k=clamp((g.A*g.A+D*D-g.B*g.B)/(2*g.A*D),-1,1),a=c.h.x*.45+R.feet[j].yaw*.55+(j?5:-5);let u=part([sin(a*DEG),cos(a*DEG),0],n);if(knee[j])u=part(add(mul(nrm(part(knee[j],n)),1-w),mul(u,w)),n);const E=add(S,add(mul(n,g.A*k),mul(u,g.A*sqrt(1-k*k)))),n0=nrm(sub(g.W,g.S)),h0=cross(n0,part([0,-1,0],n0)),m=cross(n,u);
    put(g.th,hinged(sub(g.E,g.S),h0,sub(E,S),m),S);put(g.ca,hinged(sub(g.W,g.E),h0,sub(W,E),m),E)});
  // the hand closes round the front truck
  const g=R.grip;arms.forEach((a,i)=>{const mine=i===R.In&&g>0;if(mine){const D=Q[fig.deck],A=rotv(D,AY),n=rotv(D,UPW),bar=add(xf(D,J[fig.deck]),add(mul(A,R.bar[0]),mul(n,R.bar[1]))),al=mul(A,-1),r=hinged(a.along,a.palm,al,n),W=sub(sub(bar,mul(al,HOOK[0])),mul(n,HOOK[1])),W0=xf(Q[a.hand],a.W);fig.reach(Q,a,W0.map((x,j)=>mix(x,W[j],g)),between(Q[a.hand],r,g),0)}
    // the other one at the hip: its heel on the bone, the fingers ahead
    else if(!(R.loaded&&i===R.has)&&R.akimbo>.002){const p=Q[hips],s=a.side,W=xf(p,[s*.212,.030,1.045]),r=hinged(a.along,a.palm,rotv(p,nrm([-s*.30,-.80,-.52])),rotv(p,[-s,.1,-.25])),W0=xf(Q[a.hand],a.W),k=sst(0,1,R.akimbo);fig.reach(Q,a,W0.map((x,j)=>mix(x,W[j],k)),between(Q[a.hand],r,k),0)}
    fig.clench(Q,a,w*(mine?mix(.25,.98,sst(.75,1,g)):mix(.30,.12,R.akimbo||0)))});
  return Q}
