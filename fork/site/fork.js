// Where the road forks (RUN.FORK) whoever gets there first chooses the way, simply by riding it, and that is the road for everybody else: cones close the other one.
// Down to the place AT both ways are the same road, metre for metre. What lies beyond is another world, which is fetched and built while they ride down to it (prepare and go, main.js). As long as that isn't done the road doesn't fork.
// RUN.FORK, in the file of either way: AT. TO: which road the other way is. NAME: where this one leads. SAY: how one gets onto it. PAST: whoever is on it beyond this metre has taken it. SHUT: at which metre of it the cones stand when the other one was taken
import {RUN,use,Path,place} from './world.js';
import {project} from './lane.js';
import {Rocks,Cones,dice} from './rocks.js';
import {paces} from './game.js';
const {abs}=Math;
export class Fork{
  constructor({prepare,go}){Object.assign(this,{prepare,go,ways:[RUN],paths:[],ready:false,asked:false});this.reset()}
  // salt: which way somebody goes who rides by himself, Nico for one, if he is the first to get there
  reset(salt=0){this.way=this.by=this.soon=null;this.toss=dice(salt*31+17)()<.5}
  async load(){const q=RUN.FORK;if(!q||this.asked)return;this.asked=true;
    try{const here=RUN,other=(await import(`./run-${q.TO}.js`)).default,line=r=>{const was=RUN;use(r);const p=new Path();use(was);return p};this.ways=[here,other];this.paths=this.ways.map(line);await this.prepare(other,()=>paces());this.ready=true}
    catch(e){console.warn('the other way of the fork stays closed',e)}}
  // the other way, seen from the one that is ridden
  get other(){return this.ways.find(r=>r!==RUN)}
  // the line of a road
  line(r){return this.paths[this.ways.indexOf(r)]}
  // which way somebody goes at the place where the two part, or nothing while it can still be both. he has taken the other one as soon as he is over the edge of this one and on the asphalt of that one
  goes(q){const o=this.other,F=RUN.FORK,p=place(q.path,q.s,q.u,0),[s,u]=project(this.line(o),p[0],p[1],q.s),here=abs(q.u)-RUN.HALF(q.s),there=abs(u)-o.HALF(s);return there<0&&here>-.15?o:q.s>F.PAST&&here<.3?RUN:null}
  // once a step. all: everybody who rides. over(path, from): how they and the traffic change to another line. answers the road that has just been chosen
  step(all,over){const F=RUN.FORK;if(!F||this.way)return null;const q=all.reduce((a,b)=>b.way>a.way?b:a),d=F.AT-q.way;if(d>400)return null;
    // the other world isn't there yet: then there is only this road
    if(!this.ready){if(d<150)this.take(RUN,q,all,over);return null}
    this.soon=q;if(q.crash||q.path.main)return null;
    const r=q.alone||q.own===false?d<8?this.toss?this.other:RUN:null:d<0?this.goes(q):null;return r?this.take(r,q,all,over):null}
  take(r,by,all,over){const was=RUN,F=was.FORK.AT;if(r!==was&&!this.go(r.name))r=was;this.way=r;this.by=by;this.soon=null;if(r!==was)over(this.line(r),F);if(this.ready)this.shut(all);return r}
  // five cones across the way that nobody takes now
  shut(all){const o=this.other,P=this.line(o),here=this.line(RUN),s=o.FORK.SHUT,h=o.HALF(s)-.25,c=new Cones(new Rocks(here));for(let i=-2;i<=2;i++){const p=place(P,s+i*.12,i/2*h,0),x=project(here,p[0],p[1],s),a=P.at(s);c.list.push({s:x[0],u:x[1],h:a.h,x:[p[0],p[1],p[2]+.36],q:[1,0,0,0],e:.2*(i+2),up:1})}c.site={at:o.FORK.AT+15,shut:1};for(const q of all)q.cones=c}
}
