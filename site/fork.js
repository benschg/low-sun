// Where the road forks (RUN.FORK) whoever leads shortly before it chooses the way, simply by riding it, and that is the road for everybody else: cones close the other one.
// Down to the place AT both ways are the same road, metre for metre. What lies beyond is another world, which is fetched and built while they ride down to it (prepare and go, main.js). As long as that isn't done the road doesn't fork.
// RUN.FORK, in the file of either way: AT. TO: which road the other way is. NAME: where this one leads. SAY: how one gets onto it. PAST: whoever is on it beyond this metre has taken it. SHUT: at which metre of it the cones stand when the other one was taken. SLOW: [m/s, metre], how fast at most one may be there to get round into it
// RUN.FORK2, in the same form: a road that forks once more farther down, below Buchen. as soon as everybody has left the first fork behind the second one is the next (at: 0 or 1). its two ways lie in one world (twin.js), so there nothing is fetched
import {RUN,use,Path,place} from './world.js';
import {project} from './lane.js';
import {Rocks,Cones,dice} from './rocks.js';
import {paces} from './game.js';import {Mouth,MOUTHS} from './mouth.js';
const {abs,max,PI}=Math,turn=a=>abs(a-2*PI*Math.round(a/2/PI)),far=l=>l.reduce((a,b)=>b.way>a.way?b:a),own=q=>q.alone||q.own===false;   // own: who rides by himself
const SLOW=[4,2],LEAD=[80,150],BRAKE=5,AWAY=.12;   // LEAD: from how many metres before the fork on the one in front keeps the choice, and how far ahead another one has to be to take it from him before he is there. SLOW: under how many m/s somebody hardly moves, and after how many seconds of it another one may choose. BRAKE: how hard somebody can brake for a bend on this slope, m/s2. AWAY: how far somebody has to have turned off this road, radians
// a phone hasn't got the memory for a second world. nothing of it is fetched there, and the road doesn't fork
const phone=()=>!!globalThis.matchMedia?.('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600||globalThis.navigator?.deviceMemory<4;
const next=()=>new Promise(f=>(globalThis.requestAnimationFrame||setTimeout)(()=>setTimeout(f)));   // the next picture
export class Fork{
  constructor({prepare,go}){Object.assign(this,{prepare,go,at:0,ways:[RUN],paths:[],ready:false,asked:false});this.reset()}
  // salt: which way somebody goes who rides by himself, Nico for one, if he is the first to get there
  // way: the road that was chosen, by: by whom. first: who chooses, soon: who will as it looks now. sent: who had to be set back to the fork when the road was chosen
  // from the top again: the road that was chosen last is the one that is ridden, its world stays, and at the fork both ways are open as before. so the cones go (cones: those that closed the other way)
  reset(salt=0){this.salt=salt;this.cones?.set(null);const back=this.at;this.turn(0);if(back)this.load(true)}
  // which fork is the next, both of its ways open
  turn(at){if(this.mouth)this.mouth.open=false;this.at=at;this.way=this.by=this.soon=this.first=this.moved=null;this.sent=[];this.toss=dice(this.salt*31+17+at)()<.5}
  // what either road says of the fork that is the next one
  of(r){return this.at?r.FORK2:r.FORK}
  // the road has been chosen, and it forks once more: from now on that fork counts, but not before the last one is out of the mouth of this one
  next(all){const F=!this.at&&RUN.FORK2;if(!F||F.AT-far(all).way>600&&all.some(q=>!q.done&&q.way<MOUTHS[0].to+15))return false;this.turn(1);this.load(true);return true}
  // somebody is riding meanwhile, so the ground of the other road, its line, and this one's with the mouth are made in a picture each
  async load(again){if(again)this.asked=this.ready=false;const q=this.of(RUN);if(!q||this.asked||phone()&&RUN.TWIN?.TO!==q.TO)return;this.asked=true;const job=this.job={};   // whoever begins again while the other road is still being made waits for that one no longer
    try{const here=RUN,other=(await import(`./run-${q.TO}.js`)).default,on=(r,f)=>{const was=RUN;use(r);const x=f?.();use(was);return x},line=()=>new Path();
      await next();on(other);await next();const there=on(other,line);await next();
      if(job!==this.job)return;const mine=this.line(here)||on(here,line);this.ways=[here,other];this.paths=[mine,there];this.mouth=new Mouth(this.ways,this.paths,MOUTHS[this.at]);for(const p of this.paths)p.mouth=this.mouth;await this.prepare(other,this.of(other).AT,()=>paces());if(job===this.job)this.ready=true}
    catch(e){console.warn('the other way of the fork stays closed',e)}}
  // the other way, seen from the one that is ridden
  get other(){return this.ways.find(r=>r!==RUN)}
  // the line of a road
  line(r){return this.paths[this.ways.indexOf(r)]}
  // where somebody is, seen from a road: metre, metres beside its middle, how far beyond its edge, and the angle between the way he goes and the way it runs there
  seen(q,r){const p=place(q.path,q.s,q.u,0),[s,u]=this.mouth.find(r,p[0],p[1]),h=this.line(r).at(s).h;return{p,s,u,e:abs(u)-r.HALF(s),h,a:turn(q.path.at(q.s).h+q.slip-h)}}
  // which way somebody goes at the place where the two part, or nothing while it can still be both. he goes the other way as soon as he is on its asphalt, no longer in the middle of this one, and heads that way rather than this where the two point apart.
  // or as soon as he has left the road for the mouth, slow enough to get round, and turned away from it: whoever comes over the parking strip (junction 10) rolls through a corner of the mouth on his way back. whoever comes too fast for the needle curve goes straight on
  goes(q){const o=this.other,F=this.of(RUN),W=this.of(o).SLOW,W0=F.SLOW,h=q.path.at(q.s).h,x=this.seen(q,o),here=abs(q.u)-RUN.HALF(q.s);
    if(W0&&q.v*q.v-this.mouth.M.fast**2>2*BRAKE*max(0,W0[1]-6-q.way))return o;
    if(x.e<0&&(!W||here>-.15)&&turn(x.h-h)>(W?.35:.6)&&x.a<turn(q.slip)||W&&here>.2&&q.u>0&&q.slip>AWAY&&q.v<this.mouth.M.fast&&this.mouth.out(x.p[0],x.p[1])<0)return o;return q.s>F.PAST&&here<.3?RUN:null}
  // who chooses: the person who leads LEAD[0] metres before AT, and if nobody has been chosen by then, the first one to pass AT. he stays the one until the road is chosen, whoever overtakes him, for he has to brake if he means to turn off.
  // he is let go only if he falls, if before AT he drops LEAD[1] metres behind, or if he hardly moves for SLOW[1] seconds while somebody else is past AT who does: then it is the turn of whoever is farthest. who rides by himself has no such claim: he makes up his mind in step()
  chooser(all){const A=this.of(RUN).AT,up=all.filter(q=>!q.crash&&!q.done),past=up.filter(q=>q.way>=A),rolls=q=>q.v>=SLOW[0];let c=this.first;if(c&&rolls(c))this.moved=c.time;
    if(c&&(c.crash||c.way<A&&far(all).way-c.way>LEAD[1]||c.time-this.moved>SLOW[1]&&past.some(q=>q!==c&&rolls(q))))c=null;
    if(!c){const l=up.length&&far(up);c=past.length?far(past.some(rolls)?past.filter(rolls):past):l&&!own(l)&&A-l.way<LEAD[0]?l:null;if(c)this.moved=c.time}return this.first=c}
  // whether somebody can still take a road from where he is: a needle curve only if there is room left to brake for it (FORK.SLOW of that road: how fast at most he may come to which metre)
  fits(q,r){const w=this.of(r).SLOW;return!w||q.v*q.v-w[0]*w[0]<2*BRAKE*max(0,w[1]-q.way)}
  // once a step. all: everybody who rides. over(path, from): how they and the traffic change to another line. answers the road that has just been chosen
  step(all,over){if(this.way&&!this.next(all))return null;const F=this.of(RUN);if(!F)return null;const l=far(all),d=F.AT-l.way;if(d>400)return null;
    // the other world isn't there yet: then there is only this road
    if(!this.ready){if(d<150)this.take(RUN,l,all,over);return null}
    // from here on the mouth is open: whoever leaves the road there is not in the grass
    if(d<60){this.mouth.open=true;for(const q of all)(q.path.main||q.path).mouth=this.mouth}
    const c=this.chooser(all);this.soon=c||l;if(c){const r=own(c)?RUN:c.way<F.AT?null:this.goes(c);if(r)return this.take(r,c,all,over);
      // somebody else is already riding out of the mouth on the other road, and it isn't his to choose: back to the fork with him, the choice has yet to be made
      for(const q of all)if(q!==c&&!q.crash&&!q.done&&q.way>F.AT&&this.gone(q)){q.setBack(F.AT-6,(q.u<0?-1:1)*(RUN.HALF(F.AT-6)-.7));q.events.push(['fork',c])}return null}
    // who rides by himself makes up his mind before he is there, so that he can brake: early if no person can get to the fork before him, else at the last moment
    if(l.crash||!own(l)||d>(all.every(q=>own(q)||(F.AT-q.way)/max(5,q.v)>d/max(5,l.v)+1)?70:8))return null;
    const r=this.toss&&this.fits(l,this.other)?this.other:RUN;return this.take(r,l,all,over)}
  // whether somebody who is off the road that is ridden, on the asphalt of the other one, is so far along it that he will soon leave the mouth as well
  gone(q){if(abs(q.u)-RUN.HALF(q.s)<.2)return false;const x=this.seen(q,this.other);return x.e<.2&&x.s>this.mouth.M.apart}
  // the road is chosen. whoever is past the fork by then and not on that road is set back to the fork: as after a fall, but none is counted. so is whoever comes so fast that he cannot get round into it any more, for until now it went straight on, or he was turning off it that way; if he isn't at the fork yet he stays where he is
  take(r,by,all,over){const was=RUN,F=this.of(was).AT;if(r!==was&&!this.go(r.name))r=was;this.way=r;this.by=by;this.soon=null;if(this.mouth)this.mouth.open=false;const lost=this.ready?all.filter(q=>q!==by&&!q.crash&&!q.done&&(q.way>F&&this.off(q,r,was)||(r!==was||q.way>F&&q.slip<-.4)&&!this.fits(q,r))):[];
    if(r!==was)over(this.line(r),F);this.sent=lost;lost.forEach((q,i)=>q.setBack(Math.min(q.way,F-6-5*(i>>1)),(i&1?-1:1)*max(0,r.HALF(F-6)-.7)));if(this.ready)this.shut(all);return r}
  // whether somebody is off a road: beside its asphalt, and not on the parking strip, which lies beside both, nor in the mouth if it is the one that turns off, or on his way elsewhere
  off(q,r,was){if(q.way>this.mouth.M.to)return r!==was;const x=this.seen(q,r),[X,Y]=x.p;return x.e>.2&&!(x.s<this.mouth.M.strip&&RUN.SIDES?.find(X,Y).room>-.2)&&!(this.of(r).SLOW&&this.mouth.out(X,Y)<0)||x.a>(this.of(r).SLOW?1.1:.4)}
  // five cones across the way that nobody takes now
  shut(all){const o=this.other,P=this.line(o),here=this.line(RUN),s=this.of(o).SHUT,h=o.HALF(s)-.25,c=new Cones(new Rocks(here));for(let i=-2;i<=2;i++){const p=place(P,s+i*.12,i/2*h,0),x=project(here,p[0],p[1],s),a=P.at(s);c.list.push({s:x[0],u:x[1],h:a.h,x:[p[0],p[1],p[2]+.36],q:[1,0,0,0],e:.2*(i+2),up:1})}c.site={at:this.of(o).AT+15,shut:1};this.cones=c;for(const q of all)q.cones=c}
}
