// Where the camera goes while a bus in a hurry passes (rush.js). It rides some four metres behind him, and half a metre to his left while he lies back (seen in vehicles.js), and there the bus drives: he had got out of its way, and the camera had not. So it steps to the right in time, lets the bus by and steps back
// Only the picture knows of it. The ride goes by c.s and c.u (Nico keeps clear of the line from the camera to the rider), and those stay as they are
import {RUN,halfAt,sst} from './world.js';import {project} from './lane.js';import {kindOf,bendAt} from './drive.js';import {KINDS} from './kinds.js';import {rushAt} from './rush.js';
const {abs,min,max,sin,cos}=Math;
// WAY: so far from its side the camera stays, m. BEFORE, AFTER: so many seconds before the bus is there it has to stand there and begins to go there, and as many after it until it leaves and until it is back. SLOW: for one that hardly moves against it the metres count, as if it came with so much, m/s. SOFT: over so many metres it begins to matter that there is no room
const WAY=.4,BEFORE=[.12,2],AFTER=[.06,1.9],SLOW=5,SOFT=.1;
// how far to the right a bus of the kind K reaches anywhere it touches the metre s, from the middle of the road. it is long: where the road bends to the left it sticks out at both of its ends
const side=(P,s,K)=>{let m=-9;for(let d=-1;d<=1;d+=.5){const x=s+d*K.long;m=max(m,rushAt(P,x)+max(0,-bendAt(P,x))*K.long**2/2)}return m+K.half};
// how far the camera at the place at has to go for it, metres east and north
export const steps=(g,at)=>{if(!RUN.RUSH)return null;const P=g.path;let free=1,s=0,u=0,K=null;
  for(const q of g.traffic.list||[]){const k=kindOf(q);if(!k.rush||q.parked||abs(q.s-g.s)>90)continue;if(!K){[s,u]=project(P,at[0],at[1],g.cam.s);K=k}
    const d=(s-q.s)*q.dir;free*=sst(...(d>0?BEFORE:AFTER),(abs(d)-k.long)/max(SLOW,abs(q.v-g.v*q.dir)))}
  if(free===1)return null;
  // never farther than to the edge of the lane, nor into a wall (lens in game.js)
  const o=min(side(P,s,K)+WAY,halfAt(s)-.3)-u,more=o>SOFT?o:o<-SOFT?0:(o+SOFT)**2/(4*SOFT);if(!more)return null;const w=g.lens(u+more*(1-free),s)-g.lens(u,s),h=P.at(s).h;return[w*cos(h),-w*sin(h)]};
// and if it gets into one all the same, that one is not drawn (near2 in main.js): better a bus that is gone for a moment than a black picture. q: a bus as it is drawn. SKIN: what is nearer than this is cut open by the picture already, m
const SKIN=.12;
export const within=(q,at)=>{const K=KINDS[q.kind];if(!K?.rush)return false;const x=at[0]-q.P[0],y=at[1]-q.P[1],a=x*sin(q.h)+y*cos(q.h),z=at[2]-q.P[2]+a*(q.g||0);return abs(x*cos(q.h)-y*sin(q.h))<K.half+SKIN&&abs(a)<K.long+SKIN&&z>0&&z<(a<K.cabin[2]+.1?K.roof:K.body[4])+SKIN};
