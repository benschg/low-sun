// Two to four riders on one road, people and bots (bots.js): riders of the same kind, the same cars for all of them, and what happens when they touch. Knows nothing about the graphics card.
import {Ride,Traffic,Mate,START,autopilot} from './game.js';
import {RUN,Path,halfAt,clamp} from './world.js';import {go,hits,across,kindOf,passes,colour,kinds as kindsOf} from './drive.js';import {bumps} from './rush.js';import {build,vehicle} from './looks.js';import {leans} from './tow.js';import {bot,mood,ways} from './bots.js';import {STRONG} from './builds.js';import {Life} from './life.js';
const {abs,max,min,round,sign}=Math;
// the cars belong to everybody. they are sent out ahead of whoever leads, and are gone once they are far behind the last one
export class Cars extends Traffic{
  constructor(path){super(path);this.most=12;this.n=0}
  step(dt,g){for(const q of this.list){if(q.was===undefined)continue;const n=g.no,d0=q.was-g.ps,d1=q.s-g.s,K=kindOf(q),du=across(this.path,q,g)+(g.aside_?99:0);this.heed(q,g);if(!g.crash&&!g.aside_&&g.tow?.q!==q&&hits(this.path,q,g)&&!leans(q,g)&&!bumps(q,g))g.tumble(q);
      // whoever lies in the road ahead makes a car stop
      const far=(g.s-q.s)*q.dir,own=g.fall?.by===q;if(g.fall&&(own||far>-2&&far<60)){q.v=max(0,q.v-(own?11:8)*dt);q.stop=1}
      if(!q['by'+n]&&passes(q,d0,d1)){q['by'+n]=1;if(!g.crash&&du<K.half+(K.near??1.59)&&!g.done){g.near={t:g.time,gap:max(0,du-K.half-.27),pts:round(60*clamp((K.half+1.74-du)/1.4,.4,1))};g.close=min(g.close,g.near.gap);g.events.push(['near',q])}}}}
  move(dt,all){const f=all.reduce((a,b)=>b.way>a.way?b:a),l=all.reduce((a,b)=>b.way<a.way?b:a);for(const q of this.list)q.was=q.s;super.step(dt,{s:f.way,ps:f.way,u:99,v:max(f.v,8),time:max(...all.map(q=>q.time)),tail:l.way,lead:max(l.way,...all.filter(q=>!q.bot).map(q=>q.way)),crash:0,fall:null,mate:null,folk:all.map(q=>q.way===q.s?q:{s:q.way,u:q.u,v:q.v,crash:q.crash,done:q.done,aside_:q.aside_,rest:q.rest}),no:9,tumble(){}});for(const q of[...this.list])if(q.id>=1000){go(this.path,q,q.set,dt,this.list,all,this.beings?.blocks);if(q.s<l.way-45||q.s<6)this.list.splice(this.list.indexOf(q),1)}const[lo,hi]=RUN.WIDE||[-1e9,1e9];for(const q of[...this.list])if(!q.parked&&!kindOf(q).rush&&(q.s<lo||q.s>hi+60)&&all.every(r=>abs(r.way-q.s)>150))this.list.splice(this.list.indexOf(q),1);this.between(all.map(q=>q.way),min(...all.map(q=>q.time)))}
  // the road between the riders is never empty: where there is a long stretch without a car another one turns in there, out of sight of everybody, and comes up toward the one behind. only where two get past each other (WIDE, from where to where, in the file of the road): on one lane nobody could make room, and a car that comes up there is gone as soon as nobody is near enough to see it. way: where each of them is
  between(way,t){const lo=min(...way),hi=max(...way);if(hi-lo<300||RUN.WIDE&&lo<RUN.WIDE[0]-60||t<8||this.list.length>=this.most-3)return;const P=[...way.map(s=>[s,1]),...this.list.filter(q=>q.s>lo&&q.s<hi).map(q=>[q.s,0])].sort((x,y)=>x[0]-y[0]);
    for(let i=1;i<P.length;i++){const near=P[i-1][1]?185:220,far=P[i][1]?105:220,s=P[i][0]-far-Math.random()*20;if(P[i][0]-P[i-1][0]<near+far+20||s>this.path.len-60||RUN.WIDE&&s>RUN.WIDE[1])continue;
      const wild=!!RUN.WILD&&Math.random()<.22,v=wild?21+2*Math.random():11.5+2.5*Math.random(),kind=wild?1:kindsOf(this.path,[{at:s-60,v}],Math.random)[0].kind,tint=wild?-1:Math.random()*COLS.length|0,q={id:1000+this.n++,s,v,set:v,dir:-1,wild:wild?1:0,kind,tint,col:paint(wild,tint,kind),seen:0};q.u=this.lineOf(q);this.list.push(q);return}}
}
export const paint=(wild,i,kind=0)=>wild?[.008,.045,.34]:colour(kind,i)||COLS[i%COLS.length];
const COLS=[[.34,.045,.028],[.40,.40,.38],[.58,.52,.40],[.030,.13,.16],[.52,.21,.025],[.050,.10,.050],[.09,.10,.12],[.42,.30,.10],[.16,.035,.05]];
const RUBS=Mate.prototype.touch;
export class Race{
  // n: how many people, and behind them so many bots
  constructor(path=new Path(),n=2,bots=0){this.path=path;this.traffic=new Cars(path);this.beings=this.traffic.beings=new Life(path);this.races=0;this.T=0;this.meet(Array.from({length:n+bots},(_,i)=>Object.assign(new Ride(path,true),i<n?{build:build(i),vehicle:vehicle(i)}:{build:STRONG,bot:mood(i-n),name:bot(i-n).name})));this.reset()}
  // these ride against each other
  meet(all){this.all=all;this.traffic.most=all.length>2?14:12;
    all.forEach((q,i)=>{q.no=i;q.alone=false;q.traffic=this.traffic;q.beings=this.beings;q.birds=null;q.mates=all.filter(o=>o!==q);
      // mate: the nearest of the others
      q.mate={pal:1,get r(){return q.mates.reduce((a,b)=>abs(b.way-q.way)<abs(a.way-q.way)?b:a)},seen:false,get gap(){return this.r.way-q.way},step(){},reset(){},view(){return null}};q.plan=()=>{q.now={cars:[]};q.parts=[];q.birds=null}});
    // the same rules of touching as between the player and Nico (game.js), for every two of them
    this.pairs=all.flatMap((g,i)=>all.slice(i+1).map(r=>({g,r,bumps:[],since:9,falls:0})))}
  get a(){return this.all[0]}get b(){return this.all[1]}
  // salt: another number, other cars. rocks and roadworks are left out: they are timed for one rider
  reset(salt=Math.random()*1e5|0){const{all}=this,n=all.length;this.races++;this.T=0;this.salt=salt;const cars=this.sent();this.fork?.reset(salt);
    const tuck=RUN.ENTRY==='tuck',w=min(1.35,halfAt(START[0])*.42);
    all.forEach((q,i)=>{
      // two stand side by side. into the first slide one goes a little ahead, the next time the other. more of them stand in rows of two, and whoever stood in front stands behind the next time
      const k=this.stands(i),rows=n>2||!!this.grid,o=rows?k%2?1:-1:i?1:-1,on=rows?tuck?this.row(k>>1):(n-1-k)*3.1:!tuck&&i===(this.races%2?0:1)?2.9:0;
      q.reset(START[0],START[1],tuck?o*w:START[2]);if(on){q.s+=on;q.ps=q.s;q.cam.s+=on}
      q.mine=false;q.events.length=0;q.ride=2;q.first=0;q.falls=0;q.place=0;if(q.bot)q.bot=mood(q.bot.i)});
    this.traffic.cars=cars;this.traffic.clear();this.beings.path=this.path;this.beings.set(this.about);for(const p of this.pairs){p.since=9;p.bumps.length=0}this.winner=null;this.home=0}
  // his place at the start, counted from the front, and how far ahead of the middle a row stands
  stands(i){return(i+this.races)%this.all.length}
  row(k){return(1-k)*5.2}
  // the cars that come on this ride
  sent(){const p=new Ride(this.path,true);p.ride=2+this.salt%5;p.salt=this.salt;p.noTow=this.noTow;p.people=this.all.filter(q=>!q.bot).length;p.race=1;Ride.prototype.plan.call(p);this.about=p.about;return p.traffic.cars.filter(c=>!c.stand&&!c.lock)}
  // from the place F on the road is another one (fork.js)
  change(path,F){this.path=path;const cars=this.sent();for(const q of this.all)q.over(path,F);this.traffic.over(path,cars,F);this.beings.over(path,this.about,F)}
  // the first bend comes a second after the start. until it is behind him he is steered, as somebody alone is, but only as long as he does not steer himself
  helped(q,a){if(a.slide||abs(a.steer)>.3)q.mine=true;if(!q.guided)return a;const o=autopilot(q);return{...o,steer:clamp(o.steer+a.steer*.3,-1,1),hit:a.hit}}
  // inp: for each of them what he does, or nothing, then he rides by himself. a bot gets up by himself too
  step(dt,...inp){this.T+=dt;this.drive(dt);this.beings.step(dt,this.there||this.all,this.traffic.list);this.all.forEach((q,i)=>{this.go(q,dt,inp[i]);this.arrive(q)});for(const P of this.pairs)this.touch(P,dt);for(const q of this.all)q.hears(this.beings);this.beings.said.length=0;for(const q of this.all)if(q.bot&&q.crash>q.bot.lies)this.up(q)}
  drive(dt){this.traffic.move(dt,this.all)}
  go(q,dt,a){if(q.bot)a??=ways(q,this.T);q.own=!!a&&!q.bot;q.step(dt,a?this.helped(q,a):autopilot(q))}
  // over the line he rolls out and stands, and waits for the others
  arrive(q){if(q.done){q.v=min(q.v,max(0,(RUN.STOP-q.s)*.9));if(!q.place)q.place=++this.home;if(!this.winner)this.winner=q}}
  touch(P,dt){const{g:a,r:b}=P,n=P.bumps.length,ea=a.events.length;P.since+=dt;if(a.path!==b.path&&(a.aside_||b.aside_))return;
    if(!a.crash&&!b.crash){RUBS.call(P,dt);if(P.bumps.length>n){if(a.fall)a.fall.from=b;if(b.fall)b.fall.from=a;for(const e of a.events.slice(ea))if(e[0]==='bump')e[3]=b;const his=P.bumps.at(-1).his;if(!b.crash&&!(a.rest&&b.rest))b.events.push(['bump',...his,a])}}
    else if(!(a.crash&&b.crash)){const[up,lies]=a.crash?[b,a]:[a,b],d=lies.s-up.s,w=up.v-(lies.fall?.P?lies.v:0);   // over whoever lies there
      if(!up.done&&lies.crash>(lies.fall?.jab?1.3:.35)&&d>-.3&&d<.55+w*dt&&abs(lies.u-up.u)<.45&&w>2&&(lies.fall?.P?.[2]??0)<up.root().P[2]+1){up.tumble(null,{o:sign(up.u-lies.u)||1,push:[0,-w*.3]});if(up.fall)up.fall.from=lies}}}
  get over(){return this.all.every(q=>q.done)}
  // who is where: whoever is down in the order he came, then the others as they ride
  get order(){return[...this.all].sort((a,b)=>(a.place||99)-(b.place||99)||b.way-a.way)}
  // back on the board, on the side where the others are not, those who still lie there neither: two who came down at the same place would ride over each other again and again
  up(q){q.getUp();const l=q.mates.filter(o=>o.path===q.path&&abs(o.s-q.s)<4);if(l.length){const h=halfAt(q.s)-.7;q.u=l.reduce((t,o)=>t+o.u,0)>0?-h:h;q.cam.u=q.u*.8}}
  views(){const v=this.all.map(q=>q.view());v[0].mate=v[1];return v}
}
