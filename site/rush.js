// Small buses in a hurry on one lane between two banks of snow (RUN.RUSH, the winter of the Heuberge): how they drive, when they sound their horn, and how a sledger makes room for them. drive.js asks here for every kind of car that rushes (kinds.js), whichever way it goes
// They come up at fifty and down at ninety, keep so close to the bank on the left of whoever rides down that he gets past on the right, and never cut a bend. It is crazy, and it has to be fair: one hears them long before they are there, they meet him only where he can make room, and they brake for whoever is still in their track, and stand until he is out of it
import {RUN,FINISH,halfAt,clamp} from './world.js';import {kindOf,road,across,place_} from './drive.js';import {PAINTS} from './kinds.js';
const {abs,min,max,sqrt,sign,round}=Math,G=9.81;
// everything first for those that come up, then for the one from behind. top: how fast at most, m/s. side, brake: how hard they go round bends and brake, on snow and on ice, m/s2, go: how hard they pick up speed. the one from behind holds far better than a true one, for the slope pulls the sledges more than three times as hard as a true one, and a true bus would never catch up with them. late: seconds until the driver brakes for somebody he sees
// horn: so many seconds before he is there, coming up and from behind, and again after so many as long as somebody is in his way. bank: how far he stays off it, m. ease: how much slower he may come up so that both are at the right place together
// word: from behind it is told in words once it is so near, m, and again after so many seconds as long as he is not over on the right. When it has hooted at his heels three times in vain it leaves as long between two horns, and each of them comes with the words
// sure: so many seconds somebody has to be over on the right before one from behind goes past: a moment is not enough, he may only have swung wide in a bend. whoever sways a little does not begin anew. stands: so many seconds it stands before somebody who does not move, then he shuffles aside
const RUSH={top:[13.9,26],side:[[5.6,3.8],[10,6.5]],brake:[[5,3],[8,5]],go:[3,4],late:.4,horn:[5.5,6,3.5],word:[30,10],bank:.10,ease:.5,sure:.8,stands:2.2};
const KIND=6,NOSE=.7,SPAN=26,SLOW=4.5,NEXT=14,IN=15;   // NOSE: how much of a sledger lies before his middle. SPAN: metres from one bus of a convoy to the next, NEXT: and so much farther down the road one meets it. SLOW: up to this speed between the two he only bumps into it, m/s. IN: how far inside a place where one can meet a bus it is to be, m
const PAST=-NOSE-.3;   // from here on a bumper is past him (ahead). as long as it is not he is before the bus, even if he leans against it
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',far=t=>Uint16Array.from(t||'',c=>letters.indexOf(c)*5);
// how fast one may be at every metre, up and down: what the bends hold, what lies under its wheels (RUN.ICE), and never so fast that it could not stop within what the driver sees. made once for each road
const made=new WeakMap();
const tables=(path,R)=>{let T=made.get(R);if(T)return T;const n=R.n,g=Float32Array.from({length:n},(_,i)=>path.at(i).g),L=kindOf({kind:KIND}).long,ice=Uint8Array.from({length:n},(_,i)=>(RUN.ICE?.(i,lineOf(R,i))||0)>.5?1:0),
    see={up:far(RUN.RUSH?.UP),down:far(RUN.RUSH?.DOWN)},holds=(i,o)=>max(.5,RUSH.brake[+(o>0)][ice[clamp(i,0,n-1)]]-o*G*g[clamp(i,0,n-1)]),
    lim=(o,top,see)=>{const v=new Float32Array(n);for(let i=0;i<n;i++){let b=99;for(let d=0;d<=32;d+=8){let m=0;for(let x=0;x<12;x+=3)m+=holds(i+o*(d+x),o)/4;b=min(b,m)}
        v[i]=min(top,sqrt(RUSH.side[+(o>0)][ice[i]]/max(1e-4,abs(R.k[i]))),see.length?sqrt(2*b*max(1,see[min(see.length-1,i/5|0)]-L-2)+(b*.6)**2)-b*.6:99)}
      // before a bend it brakes, behind it it picks up speed
      const run=(from,to,st,a)=>{for(let i=from;i!==to;i+=st)v[i]=min(v[i],sqrt(v[i-st]**2+2*a(i)))},b=i=>holds(i,o)*.8,go=()=>RUSH.go[+(o>0)];if(o<0){run(1,n,1,b);run(n-2,-1,-1,go)}else{run(n-2,-1,-1,b);run(1,n,1,go)}return v};
  // plan: how long somebody needs who knows the road, seconds up to every metre, out of the middle one of Nico's (paces in game.js). off: how far every metre is from where one can meet a bus, well inside such a place
  const plan=new Float32Array(n),P=RUN.PACES,D=P&&atob(P.steps),N=D&&D.length/5,off=new Float32Array(n).fill(999);for(let i=1;i<n;i++)plan[i]=plan[i-1]+(D&&i>P.from&&i-P.from<=N?D.charCodeAt(N*2+i-P.from-1)/P.rate:.085);
  for(const[x,y]of RUN.RUSH?.MEET||[]){const[a,b]=inside(x,y);for(let i=max(0,a-400|0);i<min(n,b+400);i++)off[i]=min(off[i],i<a?a-i:i>b?i-b:0)}
  // pace: how many times as long as that somebody has needed of late, over some twelve seconds. asked for in every step (waits)
  const lately=new WeakMap(),pace=r=>{let w=lately.get(r);const p=at(plan,r.s);if(!w||r.time<w.t||r.time>w.t+40||p<w.p-3)lately.set(r,w={t:r.time,p,A:9,B:9});const d=r.time-w.t;if(d>0){const k=Math.exp(-d/12);w.A=w.A*k+d;w.B=w.B*k+max(0,p-w.p);w.t=r.time;w.p=p}return clamp(w.A/max(.1,w.B),.7,3)};
  made.set(R,T={ice,g,see,plan,off,pace,up:lim(-1,RUSH.top[0],see.up),down:lim(1,RUSH.top[1],see.down),free:lim(1,RUSH.top[1],[])});return T};   // free: as fast as the bends let it
// a place without its two ends, for one never is there to the metre. more: how much longer it has to be for those that come close behind. a short one is only its middle
const inside=(x,y,more=0)=>{const e=min(IN,max(0,y-x-more)/2);return[x+e,y-e-more]};
const at=(a,s)=>a[clamp(round(s),0,a.length-1)],seen=(a,s)=>a.length?a[clamp(s/5|0,0,a.length-1)]:120;
// where it drives, up and down alike: hard at the bank on the rider's left. where the lane is much wider than elsewhere it does not follow every bay
const lineOf=(R,s)=>{const h=kindOf({kind:KIND}).half;return-(min(at(R.half,s),2*at(R.lane,s),2.6)-RUSH.bank-h)};
export const rushAt=(path,s)=>{const R=road(path),i=clamp(s|0,0,R.n-2),f=clamp(s-i,0,1);return lineOf(R,i)*(1-f)+lineOf(R,i+1)*f};
export const dash=(path,q,s)=>{const T=tables(path,road(path));return at(q.dir<0?T.up:T.down,s)};
// how much room there is between a rider and the track of the bus where the two meet. a long one takes more of the road in a bend
const clear=(path,q,r)=>{const K=kindOf(q);return r.u-.35-(rushAt(path,abs(r.s-q.s)<12?q.s:r.s)+K.half+abs(at(road(path).k,q.s))*K.long**2/2)},ahead=(q,r)=>(r.s-q.s)*q.dir-kindOf(q).long-NOSE;
// ---------- one step of a bus, instead of go() in drive.js, with the same words
export const rush=(path,q,want,dt,list,folk,beasts)=>{const R=road(path),T=tables(path,R),K=kindOf(q),o=q.dir,ice=at(T.ice,q.s),brk=max(.4,RUSH.brake[+(o>0)][ice]-o*G*at(T.g,q.s)),v0=q.v;q.eyes??={};
  // beside somebody, and when it has just gone past him, it makes haste, whatever it sees ahead: else he runs into it from behind
  const heel=o>0?max(0,...folk.map(r=>!r.done&&!r.crash&&q.s-r.s>-K.long-NOSE&&q.s-r.s<60?r.v+3:0)):0,top=o<0?at(T.up,q.s):max(at(T.down,q.s),min(heel,at(T.free,q.s)));
  // on its way up it may wait a little for the right place, but not where he hears it already: then it comes as fast as it can
  let to=o>0||folk.some(r=>!r.done&&q.s>r.s&&q.s-r.s<HEARS*(max(0,r.v)+q.v))?top:top*waits(T,q,folk,dt),stop=false;
  for(const c of list){if(c===q||c.dir!==o||c.parked)continue;const d=(c.s-q.s)*o-K.long-kindOf(c).long,w=6+1.3*q.v;if(d>-2*K.long&&(c.s-q.s)*o>0&&d<w+25)to=min(to,max(0,c.v+(d-w)*(d<w?1.1:.55)))}
  for(const b of beasts||[]){const d=(b.s-q.s)*o-K.long-b.long;if(d>-1.5&&d<60&&b.u-b.wide<q.u+K.half+.3)to=min(to,sqrt(max(0,d-2)*2*brk*.7))}
  let hard=null;for(const[no,r]of folk.entries()){const gap=ahead(q,r);if(r.done||r.aside_||gap<PAST||gap>150)continue;const lies=!!r.crash,free=lies?-1:clear(path,q,r);
    if(o<0){// somebody comes down toward it. it brakes only for whoever is in its track or lies there, and goes on as soon as he is out of it
      if(gap>seen(T.see.up,q.s))continue;const e=q.eyes[no]=(q.eyes[no]||0)+dt,l=q.before?.get(r),leant=l&&r.time-l[1]<.7&&!lies;
      // who has leant against it for a while without steering out of its way shuffles aside, and it waits until he is well clear of it
      // and it brakes earlier for whoever does not even begin to make room
      const b=min(brk,max(.4,RUSH.brake[0][at(T.ice,q.s+o*20)]-o*G*at(T.g,q.s)));if(leant&&free<.35&&r.time-l[0]>RUSH.stands)r.vu=max(r.vu,.6);if(e>RUSH.late&&free<(leant?.35:.12)&&gap<(q.v*q.v/(2*b)+max(0,r.v)*max(r.vu>.3?.3:min(2.5,q.v/b*.7),(.12-free)/1.2)+4)*1.5+4){to=0;stop=true;if(gap<.05){q.v=max(0,q.v-6*dt);if(q.v<.6)q.v=0}}}   // and whoever leans against it already is not pushed along
    else{// it comes from behind: stays at his heels until he is over on the right and the road ahead leaves room for both. never past where a bend to the right is about to carry him over to the left
      const e=q.eyes[no]=free>.2&&r.vu>-.8?(q.eyes[no]||0)+dt:max(0,(q.eyes[no]||0)-2*dt);let room=e>RUSH.sure&&at(T.down,q.s)>r.v;for(let d=0;d<=45&&room;d+=5){const k=at(R.k,r.s+d);if(k>1/60||d<=25&&2*at(R.half,r.s+d)-RUSH.bank-2*K.half-abs(k)*6<1.05)room=false}
      // and whoever swings back right before it gets his room at once: the camera rides four metres behind him, and would look out of the inside of the bus
      if(!room){const w=3+.5*q.v;if(gap<w+max(0,q.v*q.v-r.v*r.v)/(2*brk*.8))to=min(to,max(0,r.v-clamp((w-gap)*1.2,0,7)))}
      if(free<.1&&(!hard||r.s<hard.s))hard=r}}
  q.v=max(0,q.v+clamp(to-q.v,-brk*dt,RUSH.go[+(o>0)]*dt));q.touched=max(0,(q.touched||0)-dt);q.gives=stop;q.waits=stop&&q.v<1;let s=q.s+q.v*o*dt;
  // and whatever the brakes do: its nose never comes nearer than 1.2 m to somebody who is before it
  if(hard){const last=hard.s-K.long-NOSE-1.2;if(s>last){s=min(s,max(q.s,last));q.v=min(q.v,max(0,hard.v))}}
  q.s=s;q.goal=q.w=q.wv=0;place_(path,q,rushAt(path,q.s),dt);q.lit=q.v<v0-2.2*dt&&q.v>.5?.35:max(0,(q.lit||0)-dt)};
// how much slower than it could it comes up, so that they meet where he can make room. whom: the player, or else whoever is first there. it reckons for every place on the way when he will be there and when it would, if from the horn on it comes as fast as it can, and takes the one that costs the least. those behind it (many) are to find room there too
const HEARS=RUSH.horn[0]+1.5;
const waits=(T,q,folk,dt)=>{let g=null;for(const r of folk){const s=T.pace(r);if(r.done||r.s>q.s-10)continue;if(!g||!r.alone&&g.alone||r.s>g.s&&!g.alone===!r.alone)g=r}if(!g)return 1;q.look=(q.look||0)-dt;if(q.look>0)return q.slow;q.look=.2;
  const k=T.pace(g),more=NEXT*((q.many||1)-(q.nr||1));let up=0,best=1e9,f=1;for(let m=q.s;m>g.s+20;m-=4){up+=4/max(1,at(T.up,m-2));const his=(at(T.plan,m)-at(T.plan,g.s))*k,room=his-HEARS,x=room>.5?(up-HEARS)/room:9,late=x>1?up-his:x<RUSH.ease?(RUSH.ease-x)*room:0,cost=late*25+max(at(T.off,m),at(T.off,m+more))+(1-clamp(x,RUSH.ease,1))*6;if(cost<best){best=cost;f=clamp(x,RUSH.ease,1)}}
  return q.slow=f};
// ---------- the horn. by time, so that it is as long before the bus is there on ice as in the snow, and for every rider for himself. heard: for each of them when it first sounded for him, when last, how often at his heels, and when it was last said in words. event: rush, the bus, and whether to say so
export const hoots=(q,g)=>{if(g.crash||g.done||!g.build)return;const h=(q.heard??=new Map()).get(g),gap=ahead(q,g),now=g.time,down=q.dir>0,heel=down&&gap<RUSH.word[0];if(gap<(down?0:PAST)||h&&now-h[1]<(heel&&h[2]>2?RUSH.word[1]:RUSH.horn[2]))return;
  // who has made room is not hooted at again. told: when it was last said to him in words: a bus far behind only sounds its horn, or he has forgotten by the time it is there
  if(h&&heel&&clear(g.path,q,g)>.2)return;const word=!down?!h:heel&&!(now-h?.[3]<RUSH.word[1]);
  if(!h?!down?gap/max(1,g.v+q.v)<RUSH.horn[0]:gap<14||gap<80&&gap/max(1,q.v-g.v)<RUSH.horn[1]:gap<30&&(down||q.waits)){q.heard.set(g,[h?h[0]:now,now,(h?.[2]||0)+(heel?1:0),word&&down?now:h?.[3]]);if(!g.alone)g.events.push(['rush',q,word?1:0])}};
// whoever slides slowly into a bus, or into one that stands, is stopped by it and does not fall. it does not drive on as long as he is there. before: since when somebody has leant against its front, and until when (rush)
export const bumps=(q,g)=>{const K=kindOf(q);if(!K.rush||q.parked)return false;const w=g.v-q.v*q.dir,side=abs(g.s-q.s)<K.long-.2;if((side?Math.hypot(w*.6,g.vu):g.s<q.s?w:-w)>SLOW)return false;   // its side only brushes past him
 
  if(side){g.u=max(g.u,q.u+K.half+.29);g.vu=max(g.vu,.3)}else if(g.s<q.s){g.s=min(g.s,q.s-K.long-.27);g.v=max(0,min(g.v,q.v*q.dir));const l=q.before??=new Map(),h=l.get(g),t=g.time,a=h&&t-h[1]<.7&&t>=h[1]?h[0]:t;l.set(g,[a,t])}else g.v=max(g.v,q.v*q.dir);
  if(!(q.touched>0))g.hit=max(g.hit||0,.12);q.touched=.5;return true};
// ---------- which ones come on a ride: three or four times one, two or three on their way up, close behind each other, and once or twice a single one from behind. luck: the dice of the ride. up and down never come close together: the ride is cut into as many parts as there are meetings, each has its own
export const convoys=(path,luck)=>{const S=RUN.RUSH,from=RUN.START[0],L=FINISH-from,a=from+min(655,L*.25),b=FINISH-150,ups=L>6000?3+(luck()<.5):L>2500?1+(luck()<.6):1,downs=L>6000?1+(luck()<.4):luck()<.35?1:0,n=ups+downs,o=[],
    turn=Array.from({length:n},(_,i)=>[luck(),i<ups?-1:1]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),red=()=>PAINTS.skibus[luck()*PAINTS.skibus.length|0];
  turn.forEach((dir,i)=>{let s=a+(b-a)*(i+.5+(luck()-.5)*.4)/n;let many=dir<0?1+luck()*3|0:1;if(dir<0){
      // a place that is long enough for all of them, and not too far from where they were to come. else there are fewer
      const near=n=>S.MEET.filter(([x,y])=>y-x>=2*IN+NEXT*(n-1)).map(([x,y])=>clamp(s,...inside(x,y,NEXT*(n-1)))).filter(p=>p>=a&&p<=b).reduce((x,y)=>abs(y-s)<abs(x-s)?y:x,1e9);let p=near(many);while(many>1&&abs(p-s)>300)p=near(--many);if(p>1e8)return;s=p}
    for(let k=0;k<many;k++)o.push({at:s,dir,v:RUSH.top[dir<0?0:1],kind:KIND,nr:k+1,many,col:red()})});return o};
// and from where it starts, for the traffic of the game: far enough down the road that the two are at that place together, or out of sight behind the last of the riders. nothing: not yet
// it is one lane, and up and down they drive on the same side of it: so those that come up and one from behind are never on it together, or they would have to drive through each other. nor are two from behind. whichever is there already has the road. AHEAD: so many metres before the next ones that come up none is sent from behind any more, for it needs that long to get past and away. AFAR: from so many metres on nobody sees one that was not there before. those that come up do not wait for it: they come at the next place where there is room for all of them, or not at all if the line is too near
const AHEAD=900,LATE=200,AFAR=260;
const busy=(tr,c,g)=>{const other=tr.list.some(q=>!q.parked&&(c.dir>0||q.dir>0)&&kindOf(q).rush),up=n=>tr.cars.some(x=>x!==c&&x.dir<0&&x.at-g.s>-60&&n(x));
  if(c.dir>0){if(!other&&!up(x=>x.at-g.s<AHEAD))return false;c.at=g.s+240;if(c.at>FINISH-150)c.at=-1e5;return true}
  if(!other)return false;if(c.at-g.s<LATE){const e=NEXT*(c.many-1),p=RUN.RUSH.MEET.filter(([x,y])=>y-x>=2*IN+e).map(([x,y])=>inside(x,y,e)[0]).find(p=>p>g.s+250&&p<FINISH-150&&!up(x=>x.at!==c.at&&abs(x.at-p)<350));for(const x of tr.cars)if(x!==c&&x.at===c.at)x.at=p??-1e5;c.at=p??-1e5}return true};
export const sets=(tr,c,id,g)=>{if(c.at-g.s<=240&&c.at-g.s>=40&&busy(tr,c,g))return null;const d=c.at-g.s,   // 240 as well: for so long as one from behind has to wait busy() puts it just there, and he may stand still
   T=tables(tr.path,road(tr.path)),f=g.folk?g.folk.reduce((a,b)=>b.s>a.s?b:a):g,k=d<600?T.pace(f):1;if(d>=240||d<40)return null;const q={id,v:c.v,dir:c.dir,kind:c.kind,nr:c.nr,many:c.many,col:c.col,seen:0};
  if(c.dir>0)q.s=tr.last(g)-110;else{let t=(at(T.plan,c.at)-at(T.plan,f.s))*k,s=c.at;for(;t>0&&s<tr.path.len-10;s+=3)t-=3/max(1,dash(tr.path,q,s)*.9);
    // Nico may be there already: never out of nothing before him or in him, but behind his back, where the player does not see that far yet, or so far ahead of him that he hears them in time
    const r=g.mate?.r,end=(c.many-1)*SPAN;if(r&&!r.done&&r.s>g.s){const back=r.s-12-end,on=r.s+HEARS*(r.v+RUSH.top[0]);if(s>back&&s<on)s=back>g.s+AFAR?back:on}q.s=s+(c.nr-1)*SPAN}
  // and none is set down in another one. one that comes up goes behind it, and what finds no room even so waits until that has driven on
  if(c.dir<0)for(const x of [...tr.list].sort((x,y)=>x.s-y.s))if(x.dir<0&&!x.parked&&abs(x.s-q.s)<NEXT)q.s=x.s+SPAN;
  if(q.s<8||q.s>tr.path.len-8||tr.list.some(o=>!o.parked&&kindOf(o).rush&&abs(o.s-q.s)<SPAN*.9))return null;q.v=dash(tr.path,q,q.s);q.u=rushAt(tr.path,q.s);return q};
// when it is of no more use: a good way behind everybody, or, one from behind, ahead of the first of those who play (lead). not of Nico or a bot: it would stay at his heels far ahead, where nobody sees it, and as long as it is on the road none comes up (busy)
export const gone=(q,last,lead)=>q.dir>0?q.s<last-190||q.s>lead+230:q.s<last-45;
// ---------- how a rider that plays by itself makes room, a: what he was about to do. once it has sounded for him and he has had time to think he goes over to the right, sits up for it, and brakes when he is not there in time
export const yields=(g,a)=>{let b=null;for(const q of g.traffic.list){const h=q.heard?.get(g);if(!h||q.parked||g.time-h[0]<(g.wits??.5))continue;const d=ahead(q,g);if(d>-2*kindOf(q).long-NOSE-(q.dir>0?30:1)&&d<160&&(!b||d<b.d))b={q,d}}if(!b)return a;
  const h=halfAt(g.s+g.v*.4),goal=h-.42,st=clamp((goal-g.u)*1.7-g.vu,-1,1),r={...a,line:goal,to:st,steer:st,tuck:a.tuck&&abs(st)<.35};
  if(!a.slide&&b.q.dir<0&&g.v>4&&b.d>0&&b.d/(g.v+b.q.v)<2.5&&clear(g.path,b.q,g)<.15){r.slide=true;r.side=1;r.tuck=false}
  if(r.slide)r.steer=clamp(st*.8+(r.side||0)*.12,-1,1);return r};
