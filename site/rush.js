// Small buses in a hurry on one lane between two banks of snow (RUN.RUSH, the winter of the Heuberge): how they drive, when they sound their horn, and how a sledger makes room for them. drive.js asks here for every kind of car that rushes (kinds.js), whichever way it goes
// They come up at fifty and down at seventy, keep so close to the bank on the left of whoever rides down that he gets past on the right, and never cut a bend. It is crazy, and it has to be fair: one hears them long before they are there, they meet him only where he can make room, and they brake for whoever is still in their track
import {RUN,FINISH,halfAt,clamp} from './world.js';import {kindOf,road,across,place_} from './drive.js';import {PAINTS} from './kinds.js';
const {abs,min,max,sqrt,sign,round}=Math,G=9.81;
// top: how fast at most, up and down, m/s. side, brake: how hard they go round bends and brake, on snow and on ice, m/s2. they hold better than true ones, for the slope pulls the sledges twice as hard as a true one, and a true bus would never catch up with them. late: seconds until the driver brakes for somebody he sees
// horn: so many seconds before he is there, coming up and from behind, and again after so many as long as somebody is in his way. bank: how far he stays off it, m. ease: how much slower he may come up so that both are at the right place together
const RUSH={top:[13.9,19.4],side:[5.6,3.8],brake:[5,3],go:3,late:.4,horn:[5.5,6,3.5],bank:.10,ease:.62};
const KIND=6,NOSE=.7,SPAN=26,SLOW=4.5;   // NOSE: how much of a sledger lies before his middle. SPAN: metres from one bus of a convoy to the next. SLOW: up to this speed between the two he only bumps into it, m/s
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',far=t=>Uint16Array.from(t||'',c=>letters.indexOf(c)*5);
// how fast one may be at every metre, up and down: what the bends hold, what lies under its wheels (RUN.ICE), and never so fast that it could not stop within what the driver sees. made once for each road
const made=new WeakMap();
const tables=(path,R)=>{let T=made.get(R);if(T)return T;const n=R.n,g=Float32Array.from({length:n},(_,i)=>path.at(i).g),L=kindOf({kind:KIND}).long,ice=Uint8Array.from({length:n},(_,i)=>(RUN.ICE?.(i,lineOf(R,i))||0)>.5?1:0),
    see={up:far(RUN.RUSH?.UP),down:far(RUN.RUSH?.DOWN)},holds=(i,o)=>max(.5,RUSH.brake[ice[clamp(i,0,n-1)]]-o*G*g[clamp(i,0,n-1)]),
    lim=(o,top,see)=>{const v=new Float32Array(n);for(let i=0;i<n;i++){let b=99;for(let d=0;d<=32;d+=8){let m=0;for(let x=0;x<12;x+=3)m+=holds(i+o*(d+x),o)/4;b=min(b,m)}
        v[i]=min(top,sqrt(RUSH.side[ice[i]]/max(1e-4,abs(R.k[i]))),see.length?sqrt(2*b*max(1,see[min(see.length-1,i/5|0)]-L-2)+(b*.6)**2)-b*.6:99)}
      // before a bend it brakes, behind it it picks up speed
      const run=(from,to,st,a)=>{for(let i=from;i!==to;i+=st)v[i]=min(v[i],sqrt(v[i-st]**2+2*a(i)))},b=i=>holds(i,o)*.8,go=()=>RUSH.go;if(o<0){run(1,n,1,b);run(n-2,-1,-1,go)}else{run(n-2,-1,-1,b);run(1,n,1,go)}return v};
  made.set(R,T={ice,g,see,up:lim(-1,RUSH.top[0],see.up),down:lim(1,RUSH.top[1],see.down),off:lim(1,RUSH.top[1],[])});return T};   // off: as fast as the bends let it
const at=(a,s)=>a[clamp(round(s),0,a.length-1)],seen=(a,s)=>a.length?a[clamp(s/5|0,0,a.length-1)]:120;
// where it drives, up and down alike: hard at the bank on the rider's left. where the lane is much wider than elsewhere it does not follow every bay
const lineOf=(R,s)=>{const h=kindOf({kind:KIND}).half;return-(min(at(R.half,s),2*at(R.lane,s),2.6)-RUSH.bank-h)};
export const rushAt=(path,s)=>{const R=road(path),i=clamp(s|0,0,R.n-2),f=clamp(s-i,0,1);return lineOf(R,i)*(1-f)+lineOf(R,i+1)*f};
export const dash=(path,q,s)=>{const T=tables(path,road(path));return at(q.dir<0?T.up:T.down,s)};
// how much room there is between a rider and the track of the bus where the two meet. a long one takes more of the road in a bend
const clear=(path,q,r)=>{const K=kindOf(q);return r.u-.35-(rushAt(path,abs(r.s-q.s)<12?q.s:r.s)+K.half+abs(at(road(path).k,q.s))*K.long**2/2)},ahead=(q,r)=>(r.s-q.s)*q.dir-kindOf(q).long-NOSE;
// ---------- one step of a bus, instead of go() in drive.js, with the same words
export const rush=(path,q,want,dt,list,folk,beasts)=>{const R=road(path),T=tables(path,R),K=kindOf(q),o=q.dir,ice=at(T.ice,q.s),brk=max(.4,RUSH.brake[ice]-o*G*at(T.g,q.s)),v0=q.v;q.eyes??={};
  // beside somebody, and when it has just gone past him, it makes haste, whatever it sees ahead: else he runs into it from behind
  const heel=o>0?max(0,...folk.map(r=>!r.done&&!r.crash&&q.s-r.s>-K.long-NOSE&&q.s-r.s<60?r.v+3:0)):0,top=o<0?at(T.up,q.s):max(at(T.down,q.s),min(heel,at(T.off,q.s)));
 
  // on its way up it may wait a little for the right place, but not where he hears it already: then it comes as fast as it can
  let to=o>0||folk.some(r=>!r.done&&q.s>r.s&&q.s-r.s<(RUSH.horn[0]+1.5)*(max(0,r.v)+q.v))?top:min(top,max(want,top*RUSH.ease)),stop=false;
  for(const c of list){if(c===q||c.dir!==o||c.parked)continue;const d=(c.s-q.s)*o-K.long-kindOf(c).long,w=6+1.3*q.v;if(d>-2*K.long&&(c.s-q.s)*o>0&&d<w+25)to=min(to,max(0,c.v+(d-w)*(d<w?1.1:.55)))}
  for(const b of beasts||[]){const d=(b.s-q.s)*o-K.long-b.long;if(d>-1.5&&d<60&&b.u-b.wide<q.u+K.half+.3)to=min(to,sqrt(max(0,d-2)*2*brk*.7))}
  let hard=null;for(const[no,r]of folk.entries()){const gap=ahead(q,r);if(r.done||r.aside_||gap<0||gap>150)continue;const lies=!!r.crash,free=lies?-1:clear(path,q,r);
    if(o<0){// somebody comes down toward it. it brakes only for whoever is in its track or lies there, and goes on as soon as he is out of it
      if(gap>seen(T.see.up,q.s))continue;const e=q.eyes[no]=(q.eyes[no]||0)+dt;if(e>RUSH.late&&free<.12&&gap<(q.v*q.v/(2*brk)+max(0,r.v)*max(.3,(.12-free)/1.2)+4)*1.5+4){to=0;stop=true}}
    else{// it comes from behind: stays at his heels until he is over on the right and the road ahead leaves room for both. never past where a bend to the right is about to carry him over to the left
      let room=free>.2&&at(T.down,q.s)>r.v;for(let d=0;d<=45&&room;d+=5){const k=at(R.k,r.s+d);if(k>1/60||d<=25&&2*at(R.half,r.s+d)-RUSH.bank-2*K.half-abs(k)*6<1.05)room=false}
      if(!room){const w=3+.5*q.v;if(gap<w+max(0,q.v*q.v-r.v*r.v)/(2*brk*.8))to=min(to,max(0,r.v-(gap<w?1:0)))}
      if(free<.1&&(!hard||r.s<hard.s))hard=r}}
  q.v=max(0,q.v+clamp(to-q.v,-brk*dt,RUSH.go*dt));q.touched=max(0,(q.touched||0)-dt);q.gives=stop;q.waits=stop&&q.v<1;let s=q.s+q.v*o*dt;
  // and whatever the brakes do: its nose never comes nearer than 1.2 m to somebody who is before it
  if(hard){const last=hard.s-K.long-NOSE-1.2;if(s>last){s=min(s,max(q.s,last));q.v=min(q.v,max(0,hard.v))}}
  q.s=s;q.goal=q.w=q.wv=0;place_(path,q,rushAt(path,q.s),dt);q.lit=q.v<v0-2.2*dt&&q.v>.5?.35:max(0,(q.lit||0)-dt)};
// ---------- the horn. by time, so that it is as long before the bus is there on ice as in the snow, and for every rider for himself. heard: for each of them when it first sounded for him, and when last. event: rush, the bus, and whether it is the first time
export const hoots=(q,g)=>{if(g.crash||g.done||!g.build)return;const h=(q.heard??=new Map()).get(g),gap=ahead(q,g),now=g.time;if(gap<0||h&&now-h[1]<RUSH.horn[2])return;
  if(!h?q.dir<0?gap/max(1,g.v+q.v)<RUSH.horn[0]:gap<14||gap<80&&gap/max(1,q.v-g.v)<RUSH.horn[1]:gap<30&&(q.dir>0||q.waits)){q.heard.set(g,h?[h[0],now]:[now,now]);if(!g.alone)g.events.push(['rush',q,h?0:1])}};
// whoever slides slowly into a bus, or into one that stands, is stopped by it and does not fall
export const bumps=(q,g)=>{const K=kindOf(q);if(!K.rush||q.parked)return false;const w=g.v-q.v*q.dir,side=abs(g.s-q.s)<K.long-.2;if((side?Math.hypot(w,g.vu):g.s<q.s?w:-w)>SLOW)return false;
  if(side){g.u=max(g.u,q.u+K.half+.29);g.vu=max(g.vu,.3)}else if(g.s<q.s){g.s=min(g.s,q.s-K.long-.27);g.v=max(0,min(g.v,q.v*q.dir))}else g.v=max(g.v,q.v*q.dir);
  if(!(q.touched>0))g.hit=max(g.hit||0,.12);q.touched=.5;return true};
// ---------- which ones come on a ride: three or four times one, two or three on their way up, close behind each other, and once or twice a single one from behind. luck: the dice of the ride. up and down never come close together: the ride is cut into as many parts as there are meetings, each has its own
export const convoys=(path,luck)=>{const S=RUN.RUSH,from=RUN.START[0],L=FINISH-from,a=from+min(655,L*.25),b=FINISH-150,ups=L>6000?3+(luck()<.5):L>2500?1+(luck()<.6):1,downs=L>6000?1+(luck()<.4):luck()<.35?1:0,n=ups+downs,o=[],
    turn=Array.from({length:n},(_,i)=>[luck(),i<ups?-1:1]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),red=()=>PAINTS.skibus[luck()*PAINTS.skibus.length|0];
  turn.forEach((dir,i)=>{let s=a+(b-a)*(i+.5+(luck()-.5)*.4)/n;const many=dir<0?1+luck()*3|0:1;if(dir<0){const p=S.MEET.map(([x,y])=>clamp(s,x,y)).filter(p=>p>=a&&p<=b);if(!p.length)return;s=p.reduce((x,y)=>abs(y-s)<abs(x-s)?y:x)}
    for(let k=0;k<many;k++)o.push({at:s,dir,v:RUSH.top[dir<0?0:1],kind:KIND,nr:k+1,col:red()})});return o};
// and from where it starts, for the traffic of the game: far enough down the road that the two are at that place together, or out of sight behind the last of the riders. nothing: not yet
export const sets=(tr,c,id,g)=>{const d=c.at-g.s;if(d>225||d<40)return null;const q={id,v:c.v,dir:c.dir,kind:c.kind,nr:c.nr,col:c.col,seen:0};
  if(c.dir>0)q.s=tr.last(g)-110;else{let t=d/(.4*max(0,g.v)+7.5),s=c.at;for(;t>0&&s<tr.path.len-10;s+=3)t-=3/max(1,dash(tr.path,q,s)*.9);q.s=s+(c.nr-1)*SPAN}
  if(q.s<8||q.s>tr.path.len-8)return null;q.v=dash(tr.path,q,q.s);q.u=rushAt(tr.path,q.s);return q};
// when it is of no more use: a good way behind everybody, or ahead of them
export const gone=(q,last,first)=>q.dir>0?q.s<last-190||q.s>first+230:q.s<last-45;
// ---------- how a rider that plays by itself makes room, a: what he was about to do. once it has sounded for him and he has had time to think he goes over to the right, sits up for it, and brakes when he is not there in time
export const yields=(g,a)=>{let b=null;for(const q of g.traffic.list){const h=q.heard?.get(g);if(!h||q.parked||g.time-h[0]<(g.wits??.5))continue;const d=ahead(q,g);if(d>-2*kindOf(q).long-NOSE-(q.dir>0?30:1)&&d<160&&(!b||d<b.d))b={q,d}}if(!b)return a;
  const h=halfAt(g.s+g.v*.4),goal=h-.42,st=clamp((goal-g.u)*1.7-g.vu,-1,1),r={...a,line:goal,to:st,steer:st,tuck:a.tuck&&abs(st)<.35};
  if(!a.slide&&b.q.dir<0&&g.v>4&&b.d>0&&b.d/(g.v+b.q.v)<2.5&&clear(g.path,b.q,g)<.15){r.slide=true;r.side=1;r.tuck=false}
  if(r.slide)r.steer=clamp(st*.8+(r.side||0)*.12,-1,1);return r};
