// Snow that flies up off a sledge and comes to the bank: it does not go through it. What the edge of the runner throws up strikes the face and stays there, crumbs roll down it, and the fine dust, which weighs nothing, is turned upward and drifts off over the crest.
// Fx (fx.js) moves everything that flies and knows no ground, for on a road there is nothing in the way. So this comes after it, in winter only (LANDS in snowed(), snow.js), and looks at what lies beyond the edge of the lane. What falls onto the road is hidden by it as before
import {RUN,halfAt,profile} from './world.js';import {SPRAY,MIST} from './drift.js';
const {abs,sign,min,max,sin,cos,round,floor,hypot}=Math;
// how high the snow lies there is asked a thousand times in a picture and is slow to reckon: so once for each piece of so many metres along the road (LONG), at N places WIDE apart from its edge outward, and kept
const LONG=.2,WIDE=.1,N=20,kept=new WeakMap(),high=(path,s,u)=>{let M=kept.get(path);if(!M||M.run!==RUN)kept.set(path,M=Object.assign(new Map(),{run:RUN}));const i=round(s/LONG),o=sign(u),k=i*2+(o>0?1:0),e=(abs(u)-halfAt(s))/WIDE;let l=M.get(k);
  if(!l){if(M.size>6000)M.clear();const q=i*LONG,h=halfAt(q);M.set(k,l=Float32Array.from({length:N},(_,j)=>profile(q,o*(h+j*WIDE+.001))))}
  const j=min(N-1.001,max(0,e)),n=floor(j);return l[n]+(l[n+1]-l[n])*(j-n)};
// STAYS: how long what sticks to the face is seen, and crumbs that roll, seconds. ROLLS: how fast they do, UP: how fast the dust goes up there, m/s
const STAYS=[.12,.55],ROLLS=.55,UP=.5;
// P: all that flies. crew: who rides, as the picture has them
export const lands=(P,crew)=>{for(const p of P){if(p.m!==SPRAY&&p.m!==MIST&&p.m!==2)continue;
  // at which metre of the road it is: from where it was in the last picture, or from the rider who is nearest
  if(p.at===undefined){let d=1e9;for(const o of crew){if(!o?.r.on)continue;const m=o.r.m,x=hypot(m[12]-p.x,m[13]-p.y);if(x<d){d=x;p.at=o.r.at;p.on=o.r.on}}if(p.at===undefined)continue}
  const c=p.on.at(p.at),C=cos(c.h),S=sin(c.h),x=p.x-c.x,y=p.y-c.y,ds=x*S+y*C,u=x*C-y*S;p.at+=ds;if(abs(ds)>6||abs(u)<halfAt(p.at))continue;
  const o=sign(u),z=c.z-c.g*ds+high(p.on,p.at,u),soft=p.m===MIST?p.s*.6:0;if(p.z>z+soft)continue;
  const out=(p.vx*C-p.vy*S)*o;   // how fast it goes outward, into the bank
  if(p.m===MIST){if(out>0){p.vx-=out*o*C;p.vy+=out*o*S}p.vz=max(p.vz,UP*min(1,.3+out*.3));p.z=max(p.z,z+soft*.5);continue}
  p.z=z+.004;if(p.m===SPRAY){if(!p.stuck){p.stuck=1;p.l=min(p.l,p.t+STAYS[0]);p.g=.25}p.vx=p.vy=p.vz=0}
  else{if(!p.stuck){p.stuck=1;p.l=min(p.l,p.t+STAYS[1]*(.5+p.e))}const v=ROLLS*(.4+p.e);p.vx=-o*C*v;p.vy=o*S*v;p.vz=0}}};
