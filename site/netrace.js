// A race over the network. Everybody's own riders (1 to 4) are ridden at this computer and nowhere else: no key ever waits for the network. The riders of the others are ridden on here as well, with the keys that were sent, by the same rules (game.js knows no chance). So between two messages they are where they most likely are, and what a message says otherwise is blended in within a quarter of a second
// Who is hit decides: somebody far away falls here only when his own computer says so. One computer drives the cars, the others follow it
import {Race,Cars,paint} from './race.js';
import {Ride,Mate,autopilot} from './game.js';
import {RUN,FINISH,PARK,halfAt,clamp} from './world.js';
import {KINDS} from './kinds.js';import {laneOf} from './lane.js';import {place_} from './drive.js';import {dress,build,vehicle} from './looks.js';import {unworded} from './vehicles.js';
import {mood,ways} from './bots.js';
import * as DRIFT from './drift.js';
import {Net,busy,people,taken,pack,packCar,SLIDE,TUCK,DOWN,HOME_,SELF,ASIDE} from './net.js';
const {abs,max,min,exp,sign}=Math;
const EVERY=.05,BLEND=13,KEEP=1.5,FAR=[9,3.5];   // seconds between two states, how fast a difference goes (1/s), how long is remembered where somebody was, and what is too far off to blend: metres along and across
const DEAF=.45,LOST=3,ROLL=1.6;   // seconds without news: after which he rides by himself, after which he is not there, and how long somebody who left can still be seen rolling out
const {tumble}=Ride.prototype,least=q=>q.build.floor??3;   // least: so slow nobody gets on what he rides (vehicles.js), m/s
class Fleet extends Cars{
  // the cars as the computer that drives them says, ridden on to now
  follow(dt){for(const q of[...this.list]){q.was=q.s;const e=(q.off||0)*(1-exp(-dt*8));q.off=(q.off||0)-e;q.s+=q.v*q.dir*dt+e;if(!q.parked){q.w=(q.w||0)+((q.to||0)-(q.w||0))*(1-exp(-dt*5));place_(this.path,q,this.lineOf(q)+q.w,dt)}if(q.s<6||q.s>this.path.len-6)this.list.splice(this.list.indexOf(q),1)}}
  told(age,l,T){const ids=new Set(l.map(c=>c[0]));this.list=this.list.filter(q=>ids.has(q.id));for(const[id,s,v,b,tint,w]of l){const dir=b&2?-1:1,to=s+v*dir*age;let q=this.list.find(q=>q.id===id);
      if(!q){const wild=b&4?1:0,kind=KINDS[b>>4&7]?b>>4&7:0;q={id,s:to,v,set:v,dir,wild,kind,tint,seen:0,w:w||0,...b&8?{u:PARK[1],parked:1,col:[.42,.40,.34]}:{col:id>=1000?paint(wild,max(0,tint),kind):this.cars[id]?.kind===kind&&this.cars[id].col||paint(0,id,kind)}};if(!q.parked)q.u=this.lineOf(q)+q.w;q.was=q.s;this.list.push(q)}
      q.to=w||0;
      // one that has just braked for somebody who fell here: the other computer hears of it in a moment
      if(q.stop&&!(b&1)&&T-(q.held??=T)<1)continue;q.held=undefined;q.stop=b&1?1:0;q.v=v;q.off=to-q.s;if(abs(q.off)>12){q.s=to;q.was=to;q.off=0}}}
}
export class Online extends Race{
  // mine: how many ride here. send(...): out to the room
  constructor(path,mine=1,send=()=>{}){super(path,mine);this.traffic=new Fleet(path=this.path);this.here=this.all;this.send=send;this.T=0;this.driving=false;this.grid=null;this.pile=[];this.stats={off:0,n:0,worst:0};this.watching=false;
    this.folk=[...this.here];this.here.forEach((q,i)=>this.own(q,i))}
  own(q,i){q.seat=i;q.traffic=this.traffic;q.tumble=(by,hit)=>{q.blow=hit||null;tumble.call(q,by,hit)};return q}
  // ---------- the start. grid: the numbers of all riders from the front to the back. mine, others: {no,look,build,bot} of those at this computer and of all the rest. bot: he rides by himself, here if he is mine. without people here this page only watches
  begin({salt,grid,ends={}},mine,others){const folk=mine.filter(o=>!o.bot).length;this.watching=!folk;while(this.folk.length<folk)this.folk.push(Object.assign(new Ride(this.path,true),{build:build(this.folk.length),vehicle:vehicle(this.folk.length)}));
    this.here=mine.map((o,i)=>{const q=this.own(o.bot?new Ride(this.path,true):this.folk[i],i);if(o.bot){[q.build,q.vehicle]=unworded(o.build);q.bot=mood(i-folk)}q.wears=o.bot?o.look:null;return q});
    this.here.forEach((q,i)=>{q.nr=mine[i].no;q.sent=null;q.told=false;q.end=null;q.absent=false});this.grid=grid;this.T=0;this.next=0;this.turn=0;this.pile.length=0;
    const far=others.filter(o=>grid.includes(o.no)).map(o=>{const q=new Ride(this.path,true);q.nr=o.no;[q.build,q.vehicle]=unworded(o.build);q.traffic=this.traffic;q.wears=o.look||[0,0,0,0,0,0];q.person=!o.bot;if(!this.watching)q.camera=()=>{};q.far={x:0,b:0,steer:0,hit:0,late:0,heard:0,keyed:-1,at:-1,E:[0,0,0,0],C:[0,0,0,0],D:0,B:0,H:[],gone:0};
      // here he never falls by himself. whatever would throw him down holds him on the road until his own computer has spoken
      q.tumble=()=>{const h=halfAt(q.s)+q.spare-.05;q.u=clamp(q.u,-h,h);q.vu*=.3};return q});
    this.meet([...this.here.filter(q=>grid.includes(q.nr)),...far]);this.all.forEach((q,i)=>dress(i,q.wears));this.friends();this.reset(salt);for(const n in ends)this.end(+n,...ends[n])}
  meet(all){super.meet(all);if(all.some(q=>q.far))this.pairs=this.pairs.filter(p=>!p.g.far||!p.r.far)}
  // whoever only watches sees the first of them all, with his camera (main.js draws it round the first one)
  watch(q){const l=this.all;l.splice(l.indexOf(q),1);l.unshift(q);l.forEach((q,i)=>{q.no=i;dress(i,q.wears)})}
  // who is there for whom: those who are away neither, to be hit, nor to hide behind from the wind
  friends(){for(const q of this.all){q.mates=this.all.filter(o=>o!==q&&!o.absent);if(!q.mates.length)q.mate=null;else if(!q.mate)q.mate={pal:1,get r(){return q.mates.reduce((a,b)=>abs(b.way-q.way)<abs(a.way-q.way)?b:a)},seen:false,get gap(){return this.r.way-q.way},step(){},reset(){},view(){return null}}}}
  stands(i){return this.grid?max(0,this.grid.indexOf(this.all[i].nr)):super.stands(i)}
  // no pickups to hold on to (tow.js): who holds on to a car that is driven at another computer would be drawn to and fro with every message
  get noTow(){return true}
  row(k){const n=this.grid?.length||0;return n>4?((Math.ceil(n/2)-1)/2-k)*3.5:super.row(k)}
  by(no){return this.all.find(q=>q.nr===no)}
  get there(){return this.all.filter(q=>!q.absent)}
  // ---------- one step
  step(dt,...inp){super.step(dt,...inp);
    for(const[i,q]of this.all.entries()){if((q.far||q.bot)&&!(this.watching&&!i))q.events.length=0;if(!q.far&&q.fall&&!q.told){q.told=true;const f=q.fall,h=q.blow;this.send('f',q.seat,this.ms,pack(q,0,0),[f.from?.nr??-1,f.by?.id??-1,f.jab?1:0,h?sign(h.o)||0:0,clamp(h?.push[0]||0,-40,40),clamp(h?.push[1]||0,-40,40)])}}
    if(this.T>=this.next){this.next=max(this.next+EVERY,this.T);if(!this.over)this.report()}}   // once all are down nobody needs to know where they stand, and the room can sleep
  get ms(){return Math.round(this.T*1000)}
  report(){const rows=[];for(const q of this.here)rows[q.seat]=this.all.includes(q)?pack(q,q.sent?.x||0,q.sent?.b||0):0;const cars=this.driving&&++this.turn%2===0?this.traffic.list.slice(0,24).map(q=>packCar(q,q.w&&!q.parked?q.u-this.traffic.lineOf(q):0)):0;this.send('s',this.ms,rows,cars)}
  drive(dt){if(this.driving)this.traffic.move(dt,this.there);else this.traffic.follow(dt)}
  // from now on, or no longer, the cars are driven here
  wheel(on){if(on&&!this.driving)this.traffic.n=max(this.traffic.n,...this.traffic.list.map(q=>q.id-999));this.driving=on}
  go(q,dt,a){if(q.far)return this.follow(q,dt);if(q.bot)a=ways(q,this.T);
    // the keys as they are, before anything is smoothed: that is done over there in the same way
    if(a&&!q.end){const x=a.x??a.steer,b=(a.slide?SLIDE:0)|(a.tuck?TUCK:0),w=q.sent||(q.sent={x:0,b:0,t:-1}),d=abs(x-w.x),[few,seldom]=q.bot?[.12,.1]:[.08,.05];if(a.hit||b!==w.b||d>.45||d>0&&!x||d>few&&this.T-w.t>seldom){this.send('k',q.seat,this.ms,+x.toFixed(2),b|(a.hit?4:0));Object.assign(w,{x,b,t:this.T})}}
    const n=q.events.length;super.go(q,dt,a);
    // that he has knocked somebody down is told only when that one's computer agrees
    for(let i=q.events.length;i-->n;){const e=q.events[i];if(e[0]==='jab'&&e[1]==='down'&&e[3]?.far){q.events.splice(i,1);e[3].far.claim={by:q,o:e[2],t:this.T}}}}
  touch(P,dt){if(!P.g.absent&&!P.r.absent)super.touch(P,dt)}
  arrive(q){if(!q.done)return;q.v=min(q.v,max(0,(RUN.STOP-q.s)*.9));if(q.far){if(q.end)q.done.t=q.end[0];return}if(!q.end){this.send('end',q.seat,q.done.t=+q.done.t.toFixed(3),q.falls);this.settle(q,q.done.t,q.falls)}}
  settle(q,t,falls){q.end=[t,falls];const l=this.all.filter(q=>q.end).sort((a,b)=>a.end[0]-b.end[0]);l.forEach((q,i)=>q.place=i+1);this.home=l.length;this.winner=l[0]}
  get over(){return this.all.every(q=>q.end||q.absent)}
  get order(){return[...this.all].sort((a,b)=>(a.place||99)-(b.place||99)||!!a.absent-!!b.absent||b.way-a.way)}
  up(q){super.up(q);q.told=false;if(!q.far)this.send('u',q.seat,this.ms,pack(q,0,0))}
  // the clock of the room has gone on without this page
  skip(T){const d=T-this.T;this.T=T;this.next=T;for(const q of this.all)q.time+=d;this.traffic.clear()}
  // ---------- the riders of the others
  follow(q,dt){const F=q.far,quiet=this.T-F.heard;if(q.absent){if(!F.gone||(F.gone-=dt)<=0||q.crash){F.gone=0;return}q.v=max(least(q),q.v-7*dt)}
    if(!q.absent&&quiet>LOST&&!q.end){this.away(q.nr,true);return}
    F.steer+=(F.x-F.steer)*(1-exp(-dt*(F.x?9:14)));const hit=F.hit,a=quiet>DEAF||q.absent?{...autopilot(q),...q.absent?{tuck:false}:{}}:{steer:F.steer,slide:!!(F.b&SLIDE),tuck:!!(F.b&TUCK),hit};
    if(q.end&&!q.done){if(q.crash)this.rise(q);q.s=max(q.s,FINISH+.02)}
    F.hit=0;q.own=true;q.step(dt,this.helped(q,a));if(hit&&q.punch&&q.punch.t<dt*1.5)q.punch.t+=clamp(F.late,0,.14);   // the fist lands when it does over there
    if(q.crash||q.rest)return;const{E,C}=F,k=1-exp(-dt*BLEND),d=E.map(e=>e*k);for(let i=0;i<4;i++){E[i]-=d[i];C[i]+=d[i]}q.s+=d[0];q.u+=d[1];q.v=max(least(q),q.v+d[2]);q.vu+=d[3];if(F.D){const d=F.D*k;F.D-=d;F.B+=d;DRIFT.onto(q,d)}
    F.H.push([this.T,q.s,q.u,q.v,q.vu,...C,q.drift,F.B]);while(F.H.length&&F.H[0][0]<this.T-KEEP)F.H.shift()}
  rise(q){Ride.prototype.getUp.call(q);this.clean(q)}
  clean(q){const F=q.far;F.H.length=0;F.E.fill(0);F.C.fill(0);F.D=F.B=0}
  // puts him where he is said to be. age: how old that is
  put(q,r,age){const F=q.far;this.side(q,!!(r[6]&ASIDE));q.v=max(least(q),r[2]);q.vu=r[3];const s=r[0]+(q.done?0:q.v*age);if(abs(s-q.s)>FAR[0])q.cam.s+=s-q.s;q.s=s;q.u=r[1];q.ps=q.s;if(q.vehicle.drift)Object.assign(q,{drift:DRIFT.heard(r[5]),spin:0,tilt:0,tips:0});this.clean(q)}
  // the shortcut is a line of its own, with metres of its own (lane.js)
  side(q,on){if(on===q.aside_)return false;const C=laneOf(this.path);if(!C)return false;q.path=on?C:this.path;return true}
  // ---------- what the room says
  hears([what,no,t,...m]){
    if(what==='s'){for(const[n,at,...r]of no)this.state(n,at/1000,r);if(t&&!this.driving)this.traffic.told(this.T-t[0]/1000,t[1],this.T);return}
    if(what==='end')return this.end(no,t,m[0]);const q=this.by(no);if(!q?.far)return;const F=q.far,at=t/1000,late=clamp(this.T-at,0,1);F.heard=this.T;F.lag=F.lag===undefined?late:F.lag+(late-F.lag)*.1;
    if(what==='k'){const[x,b]=m;if(at<F.keyed)return;F.keyed=at;F.late=late;
      // the key went down a moment ago: so far he has already leaned
      F.steer=x+(F.steer-x)*exp(-late*(x?9:14));F.x=x;F.b=b&3;if(b&4)F.hit=1}
    else if(what==='f')this.fell(q,at,...m);
    else if(what==='u'){const r=m[0];if(q.crash)Ride.prototype.getUp.call(q);F.at=at;this.put(q,r,late);q.falls=r[10];Object.assign(F,{x:0,b:0,steer:0})}}
  end(no,t,falls){const q=this.by(no);if(!q||q.end)return;this.settle(q,t,falls);q.falls=falls}
  fell(q,at,r,h){const F=q.far;if(q.end)return;if(q.done){q.done=null;q.rest=null}F.at=at;if(q.crash)return;const[from,car,jab,o,x,y]=h||[-1,-1,0,0,0,0],by=car>=0?this.traffic.list.find(c=>c.id===car)||null:null,e=clamp(r[0]-q.s+r[2]*(this.T-at),-2,2);
    this.side(q,!!(r[6]&ASIDE));q.s+=e;q.u=r[1];q.v=max(least(q),r[2]);q.vu=r[3];tumble.call(q,by,o?{o,push:[x,y],tips:from<0&&!jab?q.vehicle.dives?3:q.vehicle.drift?1:0:0}:null);const f=q.fall,who=from>=0?this.by(from):null;if(who)f.from=who;if(jab)f.jab=1;this.clean(q);
    const c=F.claim;if(jab&&who&&!who.far&&c?.by===who&&this.T-c.t<1.5)who.events.push(['jab','down',c.o,q]);F.claim=null}
  state(no,at,r){const q=this.by(no);if(!q?.far||this.T-at>LOST)return;   // so old: his computer has slept, and its clock is not right yet
    const F=q.far,late=max(0,this.T-at),b=r[6];
    // the longest time without a word, and how old news are: both can be seen with the key F
    F.stall=max(F.stall||0,this.T-F.heard);F.lag=F.lag===undefined?late:F.lag+(late-F.lag)*.1;F.heard=this.T;if(q.absent&&!F.out){this.away(no,false)}
    if(at<=F.at)return;F.at=at;if(at>=F.keyed){F.x=r[7];F.b=b&3}if(b&SELF)q.mine=true;if(q.end||q.rest)return;
    if(b&DOWN){if(!q.crash)this.fell(q,at,r);return}if(q.crash){this.rise(q);this.put(q,r,late);q.falls=r[10];return}
    if(b&HOME_)return;const H=F.H;let i=H.length-1;while(i>=0&&H[i][0]>at+.004)i--;if(this.side(q,!!(b&ASIDE))||i<0||at-H[i][0]>.1){this.put(q,r,late);return}
    // where he was here at that time, against where he really was. what has been blended in since then counts already
    const h=H[i],E=[0,1,2,3].map(j=>r[j]-h[j+1]-(F.C[j]-h[j+5]));E[0]+=E[2]*late;E[1]+=E[3]*late*.7;
    this.stats.n++;const o=Math.hypot(E[0],E[1]);this.stats.off+=o;this.stats.worst=max(this.stats.worst,o);F.off=F.off===undefined?o:F.off+(o-F.off)*.1;
    if(abs(E[0])>FAR[0]||abs(E[1])>FAR[1])this.put(q,r,late);else{F.E=E;if(q.vehicle.drift)F.D=DRIFT.off(r[5],h[9])-(F.B-h[10])}   // how far a sledge stands across (D), and what of it has been blended in (B)
    if(r[8]>.25&&!q.sway)q.struck(min(1,r[8]),r[9]||1,0)}
  // somebody has gone or comes back. out: the room has said so, and only the room says that he is there again
  away(no,on,out=false){const q=this.by(no);if(!q?.far)return;q.far.out=on&&out;if(!!q.absent===on)return;q.absent=on;q.far.gone=on?ROLL:0;if(!on){q.time=this.T;this.clean(q);q.far.heard=this.T}this.friends()}
  views(){const v=this.all.map((q,i)=>!q.far||this.watching&&!i?q.view():q.absent&&!q.far.gone?null:Mate.prototype.view.call({r:q}));v.forEach((w,i)=>{if(w&&this.all[i].far)w.far=true});if(v[0])v[0].mate=v[1];return v}
}
// ---------- what a page has of a room: the line, the room as it was last told, and the race, once the road is there
export class Party{
  // key: what this page is known by, so that it finds its seat again. riders: {name,look,build} of those here. made: {road,light} if this page opens the room. changed(): the room is another. starts(): a race has been set. missed(): one has been set in which nobody from here rides, unless they only watch: they may come in at any time. no(why): something is not possible
  constructor({url,key,riders,made=null,open,now,changed=()=>{},starts=()=>{},missed=()=>{},no=()=>{}}){Object.assign(this,{key,riders,made,changed,starts,missed,no,room:null,race:null,n:0,start:0,hurry:0,share:0,gone:0,in_:false,where:null,asks:false,out:''});this.net=new Net({url,open,now,hears:m=>this.hears(m),hello:()=>this.hello()})}
  // back: only the line was lost. the road goes along, in case the room has been given up meanwhile
  hello(){this.asks=true;return{key:this.key,riders:this.riders,...this.in_?{back:true,...this.where}:this.made?{new:true,...this.made}:{}}}
  get you(){return this.room?.seats.find(s=>s.id===this.room.you)}
  // how many people ride here, and whether nobody does
  get folk(){return people(this.riders)}
  get watch(){return !this.folk}
  get boss(){return !!this.room&&this.room.you>=0&&this.room.boss===this.room.you}
  // the next race has to wait: somebody is still riding
  get busy(){const t=this.net.now;return !!this.room&&t!==null&&busy(this.room,t)}
  // seconds since the start, before it less than none. null: there is no race, or not with those here
  get at(){const r=this.room?.race,t=this.net.now;return r&&this.is(r)&&t!==null?(t-r.start)/1000:null}
  // a room that was given up and opened again counts its races from one again, so when it starts belongs to its name
  is(r){return r.n===this.n&&r.start===this.start}
  get riding(){return this.at!==null&&!!this.race}
  // for the line: while somebody rides it is watched more closely
  get racing(){const r=this.room?.race;return this.riding&&(!this.race.over||!!this.you&&this.race.here.some(q=>q.end&&r.grid.includes(q.nr)&&!r.ends[q.nr]))}   // or an end from here has not arrived yet
  loaded(x){x=x>=1?1:Math.min(.99,Math.floor(x*20)/20);if(x>this.share){this.share=x;this.net.send('in',x)}}
  // the road is there, and this is the race on it
  ready(race){this.race=race;race.send=(...m)=>this.net.send(...m);this.loaded(1);this.look()}
  // hurry: whoever has pressed the button wants to know soon whether the line is dead
  go(){this.net.send('go');this.net.asked=-1e9;this.hurry=this.net.clock()+8000}
  away(on){if(!!on===!!this.gone)return;this.gone=on?1:0;this.net.send('away',this.gone)}
  leave(){this.net.close()}
  hears(m){const[what,x,...y]=m;
    if(what==='room'){const first=!this.in_;if(!first&&x.you<0&&!this.out)return;   // a new line hears of the room before it has its seat again
      this.room=x;if(x.you>=0){this.in_=true;this.asks=false;this.out='';this.where={road:x.road,light:x.light};const s=this.you;if(s&&s.in!==this.share)this.net.send('in',this.share);if(s&&s.away!==this.gone)this.net.send('away',this.gone)}
      else if(first){if(x.seats.length&&this.made)this.made=null}
      // his seat was given to somebody else. as soon as there is one again he asks for it
      else if(x.most-taken(x)>=this.folk&&!this.asks)this.net.send('hi',this.hello());
      this.look();this.changed()}
    else if(what==='no'){if(this.asks&&/^(none|full|taken)$/.test(x)){this.asks=false;if(this.in_){this.out=x;this.room={...this.room,you:-1}}}this.no(x,y[0])}
    else{const r=this.room?.race;if(what==='end'&&r)r.ends[x]=y;if(this.race&&r&&this.is(r))this.race.hears(m);if(what==='end')this.changed()}}
  look(){const r=this.room?.race,race=this.race,me=this.you;if(!r||!race||!me){if(race&&this.n&&!(r&&this.is(r)))this.missed();return}const mine=me.riders.map(q=>q.no),all=this.room.seats.flatMap(s=>s.riders.map(q=>({...q,seat:s})));
    if(!this.is(r)){if(!(mine.some(n=>r.grid.includes(n))||!people(me.riders)&&this.busy)||this.share<1){this.missed();return}this.n=r.n;this.start=r.start;this.net.fast=6;this.net.asked=-1e9;race.begin(r,me.riders,all.filter(q=>!mine.includes(q.no)));this.starts(all)}
    // who came down while the line was gone has told nobody. the room takes the first word only, so it may be said again
    for(const q of race.here)if(q.end&&r.grid.includes(q.nr)&&!r.ends[q.nr])this.net.send('end',q.seat,...q.end);
    race.wheel(this.room.driver===this.room.you);for(const q of race.all)if(q.far){const o=all.find(o=>o.no===q.nr);race.away(q.nr,!o||!!o.seat.lost||!!o.seat.away,true)}for(const n in r.ends)race.end(+n,...r.ends[n])}
  // rides on to where the clock of the room is. dt: how long the last picture was. it is hurried or held back a little, so that nobody sees it. step(h): one small step. false: more was missing than can be made up, and that has been left out
  ride(dt,step){const at=this.at,race=this.race;if(at===null||at<=0)return true;const e=at-(race.T+dt);if(e>1||e<-1){race.skip(at);return false}const go=Math.max(0,dt+(Math.abs(e)>.12?e*.5:Math.min(.12*dt,Math.max(-.12*dt,e*.1)))),n=Math.ceil(go*120-.01);for(let i=0;i<n;i++)step(go/n);return true}
}
