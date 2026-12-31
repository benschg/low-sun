// How cars drive: which line they take, how fast they go through a bend, how they keep their distance, and how somebody in a hurry gets past another car. Knows the road and the cars, nothing of graphics.
// q is a car in Traffic.list (game.js): s, u, v, dir -1 comes up the road and 1 goes down it, wild: in a hurry, kind: which car (kinds.js)
import {RUN,FINISH,along,back_,halfAt,clamp,mix,sst} from './world.js';
import {KINDS,PAINTS} from './kinds.js';import {beside} from './tow.js';import {rush,rushAt,dash} from './rush.js';
const {abs,min,max,sqrt,atan2,round,floor,sign}=Math;
export const kindOf=q=>KINDS[q.wild?1:q.kind||0];
// how hard they go round bends, brake and pick up speed, m/s2, and how fast at most, m/s: everybody, and somebody in a hurry
const EASY={side:4.6,brake:3.6,go:2.2,top:17},HURRY={side:9.5,brake:7,go:4.6,top:26},
  TOWS={side:4.6,brake:2.6,go:2.2,top:26.5},FLEES={side:7.5,brake:5,go:3,top:26.5};   // the pickup that draws riders along (tow.js): faster where it is straight, and gentler on the brake, for somebody stands behind it. flees: when they have let go it has to get away from them
// how much of that large ones do
const CALM=[1,1,.95,.80,1,.72,1];
const LANE=1.88;
// a cut is at least so long, m, begins so far before the bend and ends so far behind it, and goes on over a gap shorter than the last
const CUT=[44,9,34];
// ---------- the road as a driver sees it, metre by metre. made once for each road, in two to four thousandths of a second
// lane: how far from the middle one drives. cut: the line of somebody in a hurry who comes up: he goes to the inside of every bend, over the middle line where it turns away from him, and gets there and back in one long sweep. k: how much it bends
// easy, hurry, down: how fast one is there at most, coming up, in a hurry, and going down. each is so slow before a bend that he can brake for it
const made=new WeakMap();
const soft=(a,r)=>{const n=a.length,o=new Float32Array(n);for(let i=0,t=0,lo=0,hi=-1;i<n;i++){const A=max(0,i-r),B=min(n-1,i+r);while(hi<B)t+=a[++hi];while(lo<A)t-=a[lo++];o[i]=t/(hi-lo+1)}return o},smooth=(a,r)=>soft(soft(soft(a,r),r),r);
export const road=path=>{let R=made.get(path);if(R&&R.run===RUN)return R;const was=along(null),n=Math.floor(path.len),j=round(1/path.step),K=new Float32Array(n),half=new Float32Array(n),raw=new Float32Array(n);
  for(let i=0;i<n;i++){K[i]=path.K[min(path.n-1,i*j)];half[i]=RUN.HALF?halfAt(i):LANE*2}back_(was);
  const k=smooth(K,4),wide=smooth(K,8),lane=smooth(half,6).map(h=>h*.5);
  // a bend is cut or it isn't: half a cut leaves the car in the middle of the road, where nobody gets past it on either side. so it is one that is sharp enough, and what is short is made longer, or the sweep there and back would take most of it away
  const bend=new Uint8Array(n);for(let i=0;i<n;i++)if(wide[i]>.012){const a=i;while(i<n&&wide[i]>.007)i++;let b=a;while(b>0&&wide[b]>.007)b--;const more=max(CUT[1],(CUT[0]-(i-b))/2);if(i-b>12)bend.fill(1,max(0,round(b-more)),min(n,round(i+more)))}
  // two bends close together are one sweep
  for(let i=0,last=-1e9;i<n;i++)if(bend[i]){if(i-last>1&&i-last<CUT[2])bend.fill(1,last,i);last=i}
  for(let i=0;i<n;i++){const q=wide[i],l=lane[i];raw[i]=bend[i]?min(l*.68,half[i]-1):mix(-l,max(-l*1.22,1-half[i]),sst(.0035,.012,-q))}
  const cut=smooth(raw,12),lim=(A,dir)=>{const v=new Float32Array(n);for(let i=0;i<n;i++)v[i]=min(A.top**2,A.side/max(1e-4,abs(k[i])));
    // before the bend he brakes, behind it he picks up speed
    const run=(from,to,st,a)=>{for(let i=from;i!==to;i+=st)v[i]=min(v[i],v[i-st]+2*a)};if(dir<0){run(1,n,1,A.brake);run(n-2,-1,-1,A.go)}else{run(n-2,-1,-1,A.brake);run(1,n,1,A.go)}return v.map(sqrt)};
  made.set(path,R={run:RUN,n,k,half,lane,cut,easy:lim(EASY,-1),hurry:lim(HURRY,-1),down:lim(EASY,1),tows:lim(TOWS,1),flees:lim(FLEES,1)});return R};
const get=(a,s)=>{const f=clamp(s,0,a.length-1.001),i=f|0;return a[i]+(a[i+1]-a[i])*(f-i)};
// where somebody in a hurry drives at s, and how much the road bends there as he feels it
// shy: 1 while another car comes toward him, then he stays on his side
export const cutAt=(path,s,shy=0)=>{const R=road(path),c=get(R.cut,s);return shy?mix(c,min(c,-get(R.lane,s)),shy):c},bendAt=(path,s)=>get(road(path).k,s);
// where car q drives at s if nobody is in its way. a wide one keeps off the middle line, as far as the road lets it
export const lineAt=(path,q,s=q.s)=>{const R=road(path);if(q.wild&&q.dir<0)return cutAt(path,s,q.shy);const h=kindOf(q).half,l=get(R.lane,s);if(kindOf(q).rush)return rushAt(path,s);const u=q.dir*(h<.9||!RUN.HALF?l:max(l,min(h+.22,get(R.half,s)-h-.10)));return q.tow?beside(q,u,s):u};
// how fast car q goes at s at most
const most=(R,q,s,path)=>kindOf(q).rush?dash(path,q,s):(q.wild?get(R.hurry,s):get(q.dir<0?R.easy:q.tow?q.flees?R.flees:R.tows:R.down,s)*CALM[q.kind||0]);
// how many seconds car q needs from where it is to the place at, if it drives v where the road lets it. behind it: 0
export const until=(path,q,at,v)=>{const R=road(path),d=(at-q.s)*q.dir;if(d<=0)return 0;let t=0;for(let x=0;x<d;x+=4)t+=min(4,d-x)/max(1,min(v,most(R,q,q.s+q.dir*(x+2),path)));return t};
// and from where it has to start to be there in t seconds
export const whence=(path,q,at,v,t)=>{const R=road(path);let x=0;while(t>0&&x<900){const w=max(1,min(v,most(R,q,at-q.dir*(x+1.5),path)));t-=3/w;x+=3}return clamp(at-q.dir*x,7,path.len-7)};
// ---------- one step. want: how fast it would like to go. list: all cars. folk: everybody who rides
const GAP=[4,.95,3.5,.55];   // how far behind the car ahead it stays: metres, and seconds of its own speed. the same in a hurry
const STICK=3;
const SWING=1.7;             // seconds from one side of the road to the other
// beasts: cows and sheep that stand on the road (life.js): nobody drives into them, nor overtakes where they are
export const go=(path,q,want,dt,list,folk,beasts)=>{if(kindOf(q).rush)return rush(path,q,want,dt,list,folk,beasts);const R=road(path),me=kindOf(q),A=q.wild?HURRY:EASY,past=q.past&&list.includes(q.past)?q.past:null;if(!past)q.past=null;
  if(!(want>=0))want=q.set=q.v;   // a car that was put on the road without a speed of its own keeps the one it has
  want=min(want,most(R,q,q.s)*(q.past?1.12:1));
  // who drives ahead of it on the same side. cars that stand behind cones or past the line are no part of this
  let first=null,gap=1e9;for(const o of list){if(o===q||o===past||o.dir!==q.dir||o.parked||o.stood||o.out&&o.edge>.6)continue;const d=(o.s-q.s)*q.dir;if(d<0||d===0&&o.id<q.id)continue;const g=d-kindOf(o).long-me.long;if(g<gap&&!(past&&(q.w||0)>.5&&g<0)){gap=g;first=o}}
  let hold=1e9;const keep=(g,v)=>{const w=q.wild?GAP[2]+GAP[3]*q.v:GAP[0]+GAP[1]*q.v;if(g<w+25)hold=min(hold,max(0,v+(g-w)*(g<w?1.1:.55)))};
  if(first)keep(gap,first.v);
  if(beasts?.length)for(const b of beasts){const d=(b.s-q.s)*q.dir-me.long-b.long;if(d>-1.5&&d<60&&(abs(b.u-q.u)<me.half+b.wide+.3||abs(b.u-lineAt(path,q,b.s))<me.half+b.wide+.2))keep(d-1.6+(q.wild?GAP[2]:GAP[0]),0)}
  // nobody who drives down runs into a rider who is slower
  if(q.dir>0)for(const r of folk){const d=r.s-q.s;if(!r.done&&!r.aside_&&d>0&&d<70&&abs(r.u-q.u)<me.half+.75)keep(d-me.long-1.2,r.v)}
  // and whoever is over the line and still on the road, rolling out or walking off it, is waited for
  if(q.dir>0)for(const r of folk)if(r.rest?.at_){const[s,u]=r.rest.at_,d=s-q.s;if(d>0&&d<60&&abs(u-min(q.u,.26-me.half))<me.half+1&&u<get(R.half,s)+.2)keep(d-me.long-1.5,r.rest.rolls?r.rest.v:0)}
  // somebody in a hurry looks whether he gets past: how long it takes, whether the road is wide and straight enough for so long, and whether anybody comes
  const free=(o,g,spare,on)=>{const top=min(HURRY.top,max(q.v,o.v+(q.dir<0?7:11))),t=(g+2*(kindOf(o).long+me.long)+7)/max(3,top-o.v)+spare,far=top*t;if(beasts?.some(b=>(b.s-q.s)*q.dir>-3&&(b.s-q.s)*q.dir<far+20))return false;
    for(let x=0;x<far;x+=6){const s=q.s+q.dir*x;if(s<8||s>path.len-8||!on&&abs(get(R.k,s))>.020||RUN.HALF&&get(R.half,s)<kindOf(o).half+me.half+.42)return false}
    for(const r of folk){if(r.done||r.aside_)continue;const d=(r.s-q.s)*q.dir;
      // on the way down nobody blocks both sides before a rider who comes up from behind, nor goes over while one is ahead there
      if(q.dir>0&&(d>-4?d<far+45:-d<max(0,r.v-o.v)*t+20))return false;if(d>-4&&(r.crash?d<far+25:d/max(1,q.v+r.v*(q.dir<0?1:-1))<t+1.1))return false}
    for(const c of list){if(c===q||c===o||c.parked)continue;const d=(c.s-q.s)*q.dir;if(d<-4)continue;if(c.dir!==q.dir){if(d/(top+c.v)<t+.9)return false}
      else if((c.s-o.s)*q.dir>0&&(c.s-o.s)*q.dir<kindOf(o).long+kindOf(c).long+2*me.long+12)return false}   // no room to go in again between the two
    return true};
  q.tired=max(0,(q.tired||0)-dt);if(q.wild&&!past&&first&&!q.stop&&!q.tired&&gap<10+q.v&&want>first.v+2.5&&free(first,gap,1)){q.past=first;q.since=q.yield=0;hold=1e9}
  // whether he cuts the bend: not with another car before his nose or one that comes toward him, and not where a rider would meet him just as he goes from one side to the other. he makes up his mind STICK seconds before a rider is there and then stays with it, so that one can see what he is going to do
  if(q.wild&&q.dir<0){let t=9,m=q.s;for(const r of folk){const d=r.done||r.aside_?-1:(r.s-q.s)*q.dir,w=d/max(4,q.v+(q.dir<0?r.v:-r.v));if(d>0&&w<t){t=w;m=q.s+q.dir*q.v*w}}
    const c=first&&gap<22||list.some(c=>c!==q&&!c.parked&&c.dir!==q.dir&&(c.s-q.s)*q.dir>-7&&(c.s-q.s)*q.dir<3.4*(q.v+c.v)+8);
    if(t>STICK||c)q.bid=c||t<STICK+1.5&&[-20,-10,0,10,20].map(x=>get(R.cut,m+x)).some((x,_,l)=>Math.max(...l)>-.7&&x<.35)?1:0;
    q.shy_=clamp((q.shy_||0)+(q.bid?1:-1)*dt/1.3,0,1);q.shy=(q.shy||0)+(q.shy_-(q.shy||0))*(1-Math.exp(-dt*5));if(q.shy<1e-3)q.shy=0}
  let out=0;if(q.past){const o=q.past,ds=(q.s-o.s)*q.dir,L=kindOf(o).long+me.long;
    q.since+=dt;if(ds>L+4)q.past=null;
    // it takes too long, or a rider comes up from behind: he lets it go, brakes until he is behind it, and goes in again
    else if(q.yield||ds<L*.4&&(q.since>5||q.dir>0&&folk.some(r=>!r.done&&q.s-r.s>0&&q.s-r.s<14+1.5*max(0,r.v-q.v))||list.some(c=>!c.parked&&c.dir!==q.dir&&(c.s-q.s)*q.dir>0&&(c.s-q.s)*q.dir<1.6*(q.v+c.v)))){q.yield=1;out=1;hold=min(hold,max(0,o.v-6));if(ds<-L-1){q.past=null;q.tired=8}}
    // somebody comes after all: he goes in behind it again as long as he is not beside it
    else if(ds<-L-1&&(q.w||0)<.6&&!free(o,-ds-L,.2,1)){q.past=null;keep(-ds-L,o.v)}
    else{out=1;want=max(want,min(o.v+(q.dir<0?7:11),most(R,q,q.s)*1.12));if(ds<-L&&(q.w||0)<.72)keep(-ds-L+GAP[3]*q.v,o.v+3)}}
  if(q.past){const o=q.past;const l=clamp(o.u-q.dir*(kindOf(o).half+me.half+.62),me.half+.12-get(R.half,q.s),get(R.half,q.s)-me.half-.12);q.lane=(q.w||0)<.02?l:q.lane+(l-q.lane)*(1-Math.exp(-dt*2.5))}
  const to=q.stop?min(q.v,hold):min(want,hold),v0=q.v;q.v=max(0,q.v+clamp(to-q.v,-(hold<want?9:max(6,A.brake))*dt,(q.past?6:A.go+1.5)*dt));
  // nobody ever drives into the one ahead
  if(first&&gap<1.2&&!(past&&(q.w||0)>.5))q.v=min(q.v,first.v);
  move(path,q,out,dt);q.lit=q.v<v0-2.2*dt&&q.v>.5?.35:max(0,(q.lit||0)-dt)};
// a car goes on for dt seconds: along the road, and across it to its line, or to the other side and back, all in one smooth sweep
export const move=(path,q,out,dt)=>{q.s+=q.v*q.dir*dt;
  q.goal=clamp((q.goal||0)+clamp(out-(q.goal||0),-dt/SWING,dt/SWING),0,1);const w=q.w||0,a=3.2;q.wv=(q.wv||0)+(a*a*(q.goal-w)-2*a*(q.wv||0))*dt;q.w=w+q.wv*dt;if(!out&&abs(q.w)<1e-3&&!q.goal)q.w=q.wv=0;
  const u=lineAt(path,q),n=q.w?mix(u,q.lane??-u,q.w):u;place_(path,q,n,dt)};
// q.yaw: how far it points away from the road, along the way it really takes. in a hurry the tail hangs out a little in bends
export const place_=(path,q,n,dt)=>{const ds=q.v*q.dir*dt,du=n-(q.u??n);q.u=n;const to=abs(ds)>.02&&abs(du)<.5?clamp(du/ds,-.35,.35)-(q.wild?.05*clamp(bendAt(path,q.s)*60,-1,1)*min(1,q.v/14):0):q.yaw||0;q.yaw=(q.yaw||0)+(to-(q.yaw||0))*(1-Math.exp(-dt*10))};
// ---------- who touches a car. how far g is from its middle, across it: a long one stands straight in a bend, not along it
export const across=(path,q,g)=>{const d=g.s-q.s,K=kindOf(q);return abs(q.u-g.u-(K.long>3?bendAt(path,q.s)*d*d*.5:0))};
export const hits=(path,q,g)=>{const K=kindOf(q),d=q.s-g.s,l=g.vehicle?.size.long;return abs(d)<K.long+(l&&d>0?l[1]:.25)/* a wheel far ahead of him gets there first */&&across(path,q,g)<K.half+.27+(g.drift?.28*abs(Math.sin(g.drift)):0)};   // a sledge that stands across needs more room
// whether the two have just gone past each other: d0, d1: how far the car was ahead of the rider, and is now. one that rushes past from behind counts as well
export const passes=(q,d0,d1)=>d0>0&&d1<=0||kindOf(q).rush&&d0<0&&d1>=0;
// ---------- what kind of car comes. out of a bag that holds each of them, so that all of them are met on every ride
const BAG=[2,3,4,5,0,4,2,3,0],SLOW=[3,2,5];
const room=(R,a,b)=>{let m=9;for(let s=max(0,a);s<=b&&s<R.n;s+=4)m=min(m,R.half[s|0]);return m};
export const kinds=(path,cars,luck)=>{const R=road(path);let bag=[];const fill=()=>{bag=BAG.map(k=>[luck(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])};
  return cars.map(c=>{if(c.wild||c.stand)return c;const h=RUN.HALF?room(R,c.at-70,c.at+190):9,bend=Math.max(...Array.from({length:23},(_,i)=>abs(get(R.k,c.at-44+i*4)))),fits=k=>KINDS[k].half<(h-.25)*.5&&(k!==5||bend<1/16);if(!bag.length)fill();
    let i=c.slow?-1:bag.findIndex(fits);const kind=c.slow?SLOW.find(k=>fits(k)&&luck()<.6)??2:i<0?0:bag.splice(i,1)[0],P=PAINTS[KINDS[kind].name];return{...c,kind,v:c.slow?c.v:c.v*(kind===5?.86:kind===3?.92:1),col:P?P[luck()*P.length|0]:c.col}})};
export const colour=(kind,i)=>{const P=PAINTS[KINDS[kind].name];return P&&P[i%P.length]};
// who else is on the road beside those that come up: some who drive down as the rider does, and now and then somebody slow with one in a hurry right behind him, who gets past before the rider is there
// meet: places where one sees far enough. free: whether nothing else is planned at a place. ahead: how much earlier than usual such a pair is sent out, m
export const more=(path,cars,luck,meet,free)=>{const R=road(path),l=[...cars],off=(at,a,b,w)=>l.every(c=>abs(c.at-at)>(c.wild?w:c.dir>0?b:a)),mixed=meet.map(p=>[luck(),p]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  // and one that drives down before the rider's eyes and is overtaken there, by somebody in a hurry who drives down as well: he is over on the other side while the rider is still far behind the two, and gone before he gets there
  // hunt: the place of the car he is after. such a stretch is wide and nearly straight, and nobody is met on it who comes up
  const from=RUN.START[0]+260,to=(path.len<FINISH?path.len:FINISH)-90,start=luck();let hunts=cars.length?to-from>4500?2:1:0;for(let i=0,n=floor((to-from)/20);i<n&&hunts;i++){const p=from+20*((i*37+floor(start*n))%n),a=p-190,b=p-25;
    if(!free(p)||!free(p-120)||room(R,a,b)<2.4||l.some(c=>c.hunt||c.dir<0?c.at>p-270&&c.at<p+(c.hunt?900:20):abs(c.at-p)<160))continue;let bent=0;for(let s=a;s<b;s+=5)bent=max(bent,abs(get(R.k,s)));if(bent>.018)continue;
    l.push({at:p,dir:1,v:11,far:115,slack:1,slow:1,col:[.40,.40,.38]},{at:p+1,dir:1,v:25,far:135,wild:1,hunt:p,keep:1e9,col:[.008,.045,.34]});hunts--}
  let pairs=cars.length>12?2:1;for(const c of cars){if(!pairs)break;if(!c.wild||c.far||luck()<.35)continue;const at=c.at+60;if(at+260>path.len||!free(at)||room(R,c.at-10,at+40)<2.3||l.some(o=>o!==c&&abs(o.at-at)<44))continue;l[l.indexOf(c)]={...c,far:110};l.push({at,dir:-1,v:10.5,far:170,slack:1,col:[.40,.40,.38]});pairs--}
  let n=cars.length?round(cars.length/5)+1:0;for(const p of mixed){if(!n)break;const at=p+(luck()-.5)*14;if(!free(at)||!off(at,72,150,125)||room(R,at-50,at+50)<2.4||at-190<RUN.START[0])continue;l.push({at,dir:1,v:10.5+2.5*luck(),col:[.40,.40,.38]});n--}
  return l.sort((a,b)=>a.at-b.at)};
