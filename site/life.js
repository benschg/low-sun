// Who else is about: people who walk up or down the road, cows with bells and sheep, beside the road and now and then on it. Where they are, what they do, and when they get out of the way. Knows nothing about the graphics card.
// The same numbers give the same company, and from the same rides comes the same behaviour. So in a race over the network every computer reckons it by itself
import {RUN,FINISH,clamp,mix,halfAt,crown} from './world.js';import * as W from './world.js';
import {dice} from './rocks.js';import VERGES,{EVERY} from './verges.js';
const {abs,min,max,sin,cos,PI,hypot,floor,round,sign,exp}=Math;
// who there is. the numbers are the order of the files (beings.js). wide, long: half of what it takes up, metres. bell: which one it wears
export const WHO=['hiker_a','hiker_b','hiker_c','hiker_d','cow','sheep'],COW=4,SHEEP=5,BODY={cow:{wide:.36,long:1.12,high:1.4},sheep:{wide:.24,long:.52,high:.8}};
// whose files did not arrive: nobody is there who cannot be seen
export const GONE=new Set();
const NEAR=260;            // farther than this from everybody they wait
const STEP=1/60;
// how fast each clip goes ahead, metres a second, at its own speed. the files say the same (stride), and beings.js plays a clip as fast as somebody really moves
export const PACE={hiker:{walk:1.25},cow:{walk:.95,trot:2.2},sheep:{walk:.8,run:4.6}};
const HOP=.8;              // how long the clip lasts in which somebody jumps aside, seconds
// ---------- the verge, as it was measured in the finished world (verges.js)
const val=(k,s)=>{const t=VERGES[RUN.of||RUN.name]?.[k];return t?parseInt(t[clamp(floor(s/EVERY),0,t.length-1)],36):0};
// how much free and level ground there is beside the asphalt, m, o: 1 right, -1 left. from how far back one sees somebody there. how many trunks stand around
export const roomAt=(s,o)=>val(o>0?0:1,s)*.25,sightAt=s=>val(2,s)*5,woodAt=s=>val(3,s);
const least=(f,a,b)=>{let m=1e9;for(let s=a;s<=b;s+=EVERY)m=min(m,f(s));return m},bent=(path,a,b)=>{let m=0;for(let s=a;s<=b;s+=4)m=max(m,abs(path.at(s).k));return m};
const village=(path,s)=>{if(!RUN.WALLS)return false;for(const d of[-20,0,20]){const p=path.at(s+d);if(RUN.WALLS.near(p.x,p.y))return true}return false};
// how much of the road a herd may take from its edge inward: whoever comes gets past on the other side
const takes=(k,h)=>k==='cow'?clamp(2*h-2.7,.7,2.3):clamp(2*h-2.3,.8,h+.2);
// ---------- who is there on a ride. luck: numbers of its own, cars: what the ride has planned, busy: stretches where something else happens
export const company=(path,luck,cars=[],busy=[],n=2)=>{if(RUN.FOLK===false)return[];const from=max(RUN.START[0]+200,(RUN.GUIDED??0)+70),to=FINISH-130,L=to-from,out=[];if(L<150||!VERGES[RUN.of||RUN.name])return out;
  const free=(s,a,b)=>busy.every(([p,q])=>s+b<p||s-a>q)&&out.every(o=>s-a>o.at+o.off||s+b<o.at-o.off),
    // cars that are met or overtaken there: none at a herd, but they pass it before or after
    calm=(s)=>cars.every(c=>c.dir<0?c.at<s-(c.wild?230:140)||c.at>s+(c.wild?80:55):c.at<s-70||c.at>s+150),
    // all along the road: each of n in a piece of its own, and only if there is no place in it anywhere else
    pick=(tries,i,n,ok)=>{for(let k=0;k<tries;k++){const s=k<tries*.7?from+(i+luck())/n*L:from+luck()*L;if(ok(s))return s}return null};
  let herds=RUN.HERDS===false?0:max(L>1800?1:luck()<.7?1:0,round(L/2700+luck()*.9-.45)),groups=max(1,round(L/1500+luck()-.5));let kind=n<=1||luck()<.6?'cow':'sheep';
  for(let i=0;i<herds;i++){let o=0;const s=pick(110,i,herds,s=>{if(!free(s,130,90)||!calm(s)||sightAt(s)<75||least(sightAt,s-15,s+10)<55||bent(path,s-25,s+15)>.016||least(q=>-woodAt(q),s-10,s+10)<-5||village(path,s))return false;const r=least(q=>roomAt(q,1),s-9,s+9),l=least(q=>roomAt(q,-1),s-9,s+9);if(max(r,l)<2.25)return false;o=r>=l?1:-1;return true});if(s===null)break;
    out.push(herd(path,s,o,kind,luck,luck()<(out.some(h=>h.on)?.6:.85)));kind=kind==='cow'?'sheep':'cow'}
  for(let i=0;i<groups;i++){const dir=luck()<.6?-1:1;let o=-dir;   // on the left, where one sees who comes toward one: that is how one walks where there is no pavement
    const s=pick(80,i,groups,s=>{if(!free(s,70,70)||sightAt(s)<45||bent(path,s-25,s+25)>.03)return false;for(const q of luck()<.8?[-dir,dir]:[dir,-dir])if(least(s=>roomAt(s,q),s-22,s+22)>=1.25){o=q;return true}return false});if(s===null)break;
    out.push(walkers(path,s,o,dir,luck))}
  return out.sort((a,b)=>a.at-b.at)};
const shuffled=(l,luck)=>l.map(q=>[luck(),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
const walkers=(path,at,side,dir,luck)=>{const n=1+(luck()<.62)+(luck()<.25),who=shuffled([0,1,2,3],luck),v=(dir<0?1.12:1.32)*(.93+.14*luck());let s=at,gap=0;
  return{kind:'walk',at,off:60,side,dir,on:false,free:null,list:Array.from({length:n},(_,i)=>{const q={k:who[i],s:s-dir*gap,u:0,edge:.34+.16*luck()+(i%2)*.22,side,dir,v,pace:v,h:dir>0?0:PI,do:'walk',t:9*luck(),was:null,mix:1,out:0,scale:.965+.07*luck(),tint:luck(),flip:side*dir<0,voice:luck(),wait:.10+.28*luck()*i,mood:luck()};gap+=1.15+.9*luck();q.u=side*(halfAt(q.s)-q.edge);return q})}};
const herd=(path,at,side,kind,luck,on)=>{const cow=kind==='cow',n=cow?4+luck()*3|0:8+luck()*5|0,B=BODY[kind],h=halfAt(at),deep=takes(kind,h),room=min(4.6,least(q=>roomAt(q,side),at-9,at+9)),len=cow?6.5:5,list=[],apart=(s,u)=>list.every(q=>((q.s-s)/(cow?2.5:1.25))**2+((q.u-u)/(cow?1.15:.8))**2>1);
  const want=on?cow?1+(luck()<.55):round(n*.45):0;
  for(let i=0;i<n;i++)for(let t=0;t<40;t++){const road=i<want,s=at+(luck()-.5)*2*len*(road?.6:1),e=halfAt(s),a=road?e-deep+B.wide+.22+luck()*max(.05,deep-B.wide-.2):e+(cow?.75:.45)+luck()*max(.1,room-(cow?1.1:.7)),u=side*a;if(!apart(s,u))continue;
      // on the road they stand along it more or less, beside it as they like
      const turn=road?(luck()<.5?0:PI)+(luck()-.5)*(cow?.75:1.6):luck()*2*PI;
      list.push({k:cow?COW:SHEEP,s,u,side,h:turn,v:0,do:!road&&luck()<.62||road&&!cow&&luck()<.4?'graze':'stand',t:9*luck(),was:null,mix:1,scale:(cow?.94:.90)+.12*luck(),tint:luck(),flip:luck()<.5,voice:luck(),wait:.45*luck()*luck(),road,next:4+9*luck(),bell:cow?luck()<.8?1:0:luck()<.3?1:0,far:min(room-.3,(cow?1.35:.7)+luck()*1.6),calm:road&&cow&&(luck()<.55||i===0),lead:luck()});break}
  return{kind,at,off:cow?75:70,side,on,deep,free:side>0?[-h+.12,h-deep-.05]:[-h+deep+.05,h-.12],room,list}};
// ---------- all of them on one ride
export class Life{
  constructor(path){this.path=path;this.groups=[];this.said=[];this.left=0;this.time=0}
  set(groups){this.groups=groups;this.said.length=0;this.left=0;this.time=0;this.blocks=[]}
  get list(){return this.groups.flatMap(g=>g.list)}
  // the road forks at F and goes on another way (fork.js)
  over(path,groups,F){this.path=path;this.groups=this.groups.filter(g=>g.at<F-g.off).concat(groups.filter(g=>g.at>F+90))}
  // folk: everybody who rides. cars: all of them. what somebody says or an animal is put into said: [what, who, by whom]
  step(dt,folk,cars=[]){this.left=min(this.left+dt,.12);while(this.left>=STEP-1e-6){this.left-=STEP;this.go(STEP,folk,cars)}}
  go(dt,folk,cars){this.time+=dt;if(GONE.size)this.groups=this.groups.filter(g=>!g.list.some(q=>GONE.has(q.k)));const blocks=[];const at=folk.map(r=>r.way??r.s);
    for(const g of this.groups){let near=false;for(const s of at)if(abs(s-g.at)<NEAR){near=true;break}for(const c of cars)if(!c.parked&&abs(c.s-g.at)<90){near=true;break}if(!near)continue;
      // who comes: seconds until he is there, how far that is, and whether it is a rider
      const come=[];folk.forEach((r,i)=>{if(!r.done&&!r.aside_&&!r.absent)come.push({s:at[i],u:r.u,v:r.crash?0:r.v,dir:1,r,lies:!!r.crash})});for(const c of cars)if(!c.parked&&abs(c.s-g.at)<120)come.push({s:c.s,u:c.u,v:c.v,dir:c.dir,car:c});
      for(const q of g.list){let t=99,by=null,close=99;for(const c of come){const d=(q.s-c.s)*c.dir;if(d<-3)continue;if(c.lies){close=min(close,abs(d));continue}const w=d<(c.car?13:8)?min(d/max(c.v,1),1):d/max(c.v,2);if(w<t){t=w;by=c}}
        if(q.was)q.was.t+=dt;if(g.kind==='walk')this.walk(g,q,t,by,dt);else this.graze(g,q,t,by,dt);q.t+=dt;q.way=(q.way||0)+q.v*dt;q.mix=min(1,q.mix+dt*(q.do==='aside'?9:4.5));if(g.kind!=='walk'&&q.v>.05){for(const o of g.list)if(o!==q){const a=o.s-q.s,b=o.u-q.u,m=q.k===COW?1.25:.62,l=hypot(a,b);if(l<m){const k=(m-l)*min(1,dt*5)/max(l,.05);q.s-=a*k;q.u-=b*k;if(abs(o.u)>halfAt(o.s)+.3)o.u+=o.side*abs(b)*k*.5}}}
        if(g.kind!=='walk'){const B=q.k===COW?BODY.cow:BODY.sheep,e=abs(sin(q.h))*B.long+abs(cos(q.h))*B.wide;if(q.u*q.side-e<halfAt(q.s)-.15)blocks.push({s:q.s,u:q.u,wide:e,long:abs(cos(q.h))*B.long+abs(sin(q.h))*B.wide,g})}}}
    this.blocks=blocks}
  // another clip from now on, blended in
  play(q,what){if(q.do===what)return;q.was={do:q.do,t:q.t,way:q.way};q.do=what;q.t=what==='shout'||what==='aside'?0:q.t%7;q.mix=0}
  // somebody who walks. t: in how many seconds the next one is here, by: who that is
  walk(g,q,t,by,dt){const h=halfAt(q.s),line=q.side*(h-q.edge),out=q.side*(h+.74),behind=by&&by.dir===q.dir,soon=t<(behind?1.35:1.75)+q.wait*.6;
    if(q.do==='walk'||q.do==='stand'){const ahead=q.s+q.dir*6,on=roomAt(ahead,q.side)>=1&&ahead>RUN.START[0]+60&&ahead<FINISH-40;q.v+=((on?q.pace:0)-q.v)*min(1,dt*4);if(!on&&q.v<.25)this.play(q,'stand');else if(on)this.play(q,'walk');
      q.u+=(line-q.u)*min(1,dt*1.6);this.turn(q,q.dir>0?0:PI,dt,3);if(soon){q.from=q.u;q.twice=0;q.by=by;q.calm=0;q.shy=!by.car;this.play(q,'aside')}}
    else if(q.do==='aside'){q.v=0;const f=clamp((q.t-.24)/.30,0,1);q.u=mix(q.from,out,mix(f,f*f*(3-2*f),.5));if(q.t>=HOP){if(q.shy){this.play(q,'shout');this.said.push(['shout',q,q.by?.r])}else this.play(q,'stand2')}}
    else{// he looks after the one who has frightened him, and shouts after him
      const c=q.by,s=c?.r?(c.r.way??c.r.s):c?.car?c.car.s:q.s,u=c?.r?.u??c?.car?.u??0;q.u+=(out-q.u)*min(1,dt*3);if(c&&abs(s-q.s)<60)this.turn(q,Math.atan2(u-q.u,s-q.s),dt,q.do==='shout'?5:2.2);
      if(q.do==='shout'&&q.mood>.35&&!q.twice&&q.t>1.7+q.mood*.9){q.twice=1;this.said.push(['shout',q,c?.r])}   // and once more, after him
      if(q.do==='shout'&&q.t>2.4+1.6*q.mood)this.play(q,'stand2');q.calm=t<3?0:q.calm+dt;
      if(q.do==='stand2'&&soon&&by?.r&&by.r!==c?.r){q.by=by;this.play(q,'shout');this.said.push(['shout',q,by.r])}   // the next one of a race
      if(q.do==='stand2'&&q.calm>2.2+q.mood){this.play(q,'walk');q.v=0}}
    q.s+=q.v*q.dir*dt*(q.do==='walk'?1:0)}
  // turns toward the heading h, measured from the way down the road, by at most w a second
  turn(q,h,dt,w){let d=h-q.h;d-=2*PI*round(d/2/PI);q.h+=clamp(d,-w*dt,w*dt)*min(1,.25+abs(d)*2)}
  // a cow or a sheep. calm: a cow that stays where she is for somebody on a board. for a car she goes
  graze(g,q,t,by,dt){const cow=q.k===COW,h=halfAt(q.s),B=cow?BODY.cow:BODY.sheep,e=abs(sin(q.h))*B.long+abs(cos(q.h))*B.wide,in_=q.u*q.side-e<h+.05||q.u*q.side<h+.4,flee=cow?1.7:2.75;
    if(q.goes){const out=q.side*(h+q.far),far=(out-q.u)*q.side,top=cow?PACE.cow.trot*(.85+.3*q.lead):PACE.sheep.run*(.85+.3*q.lead),way=q.side*(far>.1?1.15+.2*q.lead:.35);
      q.goes+=dt;if(q.goes<1+q.wait)return;this.turn(q,q.up?PI-way:way,dt,cow?2.4:6.5);let d=(q.up?PI-way:way)-q.h;d-=2*PI*round(d/2/PI);
      const to=far>.05?top*(abs(d)>1.1?.35:1):0;q.v+=clamp(to-q.v,-7*dt,(cow?3.2:9)*dt);this.play(q,cow?'trot':'run');if(far<=.05&&q.v<.4||q.goes>9){q.goes=0;q.v=0;q.next=3+4*q.lead;q.road=false;this.play(q,cow?'look':'stand')}}
    else{q.v+=(0-q.v)*min(1,dt*5);
      if(t<flee&&in_&&(!q.calm||by.car)){q.goes=1;q.up=cos(q.h)<0;if(!g.told){g.told=1;this.said.push([cow?'moo':'baa',q,by?.r])}else if(!cow&&q.lead<.3)this.said.push(['baa',q,by?.r])}
      else if(cow&&t<3.6){if(q.do!=='look'&&q.lead<.8){q.next=2.5+2*q.lead;this.play(q,'look')}}
      else if(!cow&&t<2&&q.do==='graze'&&q.lead<.7){q.next=2+2*q.lead;this.play(q,'stand')}
      else if((q.next-=dt)<0){q.next=5+9*((q.lead*7.13+q.t*.37)%1);this.play(q,q.do==='graze'?'stand':'graze')}}
    q.s+=cos(q.h)*q.v*dt;q.u+=sin(q.h)*q.v*dt;const lim=h+g.room;if(q.u*q.side>lim)q.u=q.side*lim}
  // between which places across the road one gets past what stands on it ahead. null: nothing there
  way(s,v){if(!this.groups.length)return null;for(const g of this.groups){if(!g.on||g.at+9<s||g.at-s>v*4.4+12)continue;const l=g.list.filter(q=>q.s>s-2&&q.u*q.side-abs(sin(q.h))*(q.k===COW?BODY.cow:BODY.sheep).long-.36<halfAt(q.s)-.1);if(l.length)return g.free}return null}
  // the one a rider runs into
  touch(g){for(const o of this.groups){if(abs(o.at-g.s)>26||o.kind==='walk')continue;for(const q of o.list){const a=g.s-q.s,b=g.u-q.u;if(abs(a)>1.6||abs(b)>1.6)continue;const B=q.k===COW?BODY.cow:BODY.sheep,c=cos(q.h),s=sin(q.h),y=a*c+b*s,x=b*c-a*s;if(abs(x)<B.wide+.16&&abs(y)<B.long+.14)return q}}return null}
  // a herd on the road that somebody has just got past: once for everybody
  past(g){for(const o of this.groups)if(o.on&&!(o.by||=new Set()).has(g)&&g.s>o.at+7){o.by.add(g);if(g.s<o.at+25)return o}return null}
  // as they stand in the world, those within reach of the metre s. P: the place, h: which way it looks, clockwise from +y, up: how the ground rises that way and to its right
  view(s,back=30,ahead=230){const l=[];for(const g of this.groups){if(g.at<s-back-40||g.at>s+ahead+40)continue;for(const q of g.list){if(q.s<s-back||q.s>s+ahead)continue;const p=this.path.at(q.s),high=(s,u)=>this.path.at(s).z+(abs(u)<halfAt(s)?crown(u):W.profile(s,u)),z=high(q.s,q.u),c=cos(q.h),n=sin(q.h);let up=[0,0];
        if(q.k>=COW){const e=q.k===COW?.75:.35,a=(high(q.s+e*c,q.u+e*n)-high(q.s-e*c,q.u-e*n))/(2*e),b=(high(q.s-.25*n,q.u+.25*c)-high(q.s+.25*n,q.u-.25*c))/.5;up=[clamp(a,-.35,.35),clamp(b,-.3,.3)*.6]}
        const N=x=>x==='stand2'?'stand':x;l.push({k:q.k,o:q,P:[p.x+cos(p.h)*q.u,p.y-sin(p.h)*q.u,z],h:p.h+q.h,up,s:q.s,u:q.u,do:N(q.do),t:q.t,way:(q.way||0)+q.voice*3,was:q.was&&q.mix<1?{do:N(q.was.do),t:q.was.t,way:(q.way||0)+q.voice*3}:null,g,ahead:q.s>s-6,mix:q.mix,v:q.v,scale:q.scale,flip:q.flip,tint:q.tint})}}return l}
}
