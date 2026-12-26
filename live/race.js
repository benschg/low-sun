// Two people on one road: two riders of the same kind, the same cars for both, and what happens when they touch. Knows nothing about the graphics card.
import {Ride,Traffic,Mate,START,autopilot} from './game.js';
import {RUN,Path,halfAt,clamp} from './world.js';
const {abs,max,min,round}=Math;
// the cars belong to both. they are sent out ahead of whoever leads, and are gone once they are far behind the last one
class Cars extends Traffic{
  constructor(path){super(path);this.most=12;this.n=0}
  step(dt,g){for(const q of this.list){if(q.was===undefined)continue;const n=g.no,d0=q.was-g.ps,d1=q.s-g.s,du=abs(q.u-g.u)+(g.aside_?99:0);this.heed(q,g);if(!g.crash&&abs(d1)<2.55&&du<1.13)g.tumble(q);
      // whoever lies in the road ahead makes a car stop
      const far=(g.s-q.s)*q.dir,own=g.fall?.by===q;if(g.fall&&(own||far>-2&&far<60)){q.v=max(0,q.v-(own?11:8)*dt);q.stop=1}
      if(!q['by'+n]&&d0>0&&d1<=0){q['by'+n]=1;if(!g.crash&&du<2.45&&!g.done){g.near={t:g.time,gap:max(0,du-1.13),pts:round(60*clamp((2.6-du)/1.4,.4,1))};g.close=min(g.close,g.near.gap);g.events.push(['near',q])}}}}
  move(dt,a,b){const f=a.way>b.way?a:b,l=f===a?b:a;for(const q of this.list)q.was=q.s;super.step(dt,{s:f.way,ps:f.way,u:99,v:max(f.v,8),time:max(a.time,b.time),tail:l.way,crash:0,fall:null,mate:null,no:9,tumble(){}});for(const q of[...this.list])if(q.id>=1000){q.s-=q.v*dt;q.u=this.lineOf(q);if(q.s<l.way-45||q.s<6)this.list.splice(this.list.indexOf(q),1)}this.between(l.way,f.way,min(a.time,b.time))}
  // the road between the two is never empty: where the leader has left a long stretch behind him without a car, another one turns in there, out of sight of both, and comes up toward the one behind
  between(lo,hi,t){if(hi-lo<300||t<8||this.list.length>=this.most-3)return;const P=[lo,...this.list.map(q=>q.s).filter(s=>s>lo&&s<hi),hi].sort((x,y)=>x-y);
    for(let i=1;i<P.length;i++){const near=i===1?185:95,far=i===P.length-1?105:95,s=P[i]-far-Math.random()*20;if(P[i]-P[i-1]<near+far+20||s>this.path.len-60)continue;
      const wild=!!RUN.WILD&&Math.random()<.22,v=wild?21+2*Math.random():11.5+2.5*Math.random();this.list.push({id:1000+this.n++,s,v,set:v,u:-halfAt(s)*.5,dir:-1,wild:wild?1:0,col:wild?[.008,.045,.34]:COLS[Math.random()*COLS.length|0],seen:0});return}}
}
const COLS=[[.34,.045,.028],[.40,.40,.38],[.58,.52,.40],[.030,.13,.16],[.52,.21,.025],[.050,.10,.050],[.09,.10,.12],[.42,.30,.10],[.16,.035,.05]];
const RUBS=Mate.prototype.touch;
export class Race{
  constructor(path=new Path()){const a=this.a=new Ride(path,true),b=this.b=new Ride(path,true);this.path=path;this.both=[a,b];this.traffic=new Cars(path);this.races=0;
    this.both.forEach((q,i)=>{const o=i?a:b;q.no=i;q.alone=false;q.traffic=this.traffic;q.birds=null;q.mate={pal:1,r:o,seen:false,get gap(){return o.way-q.way},step(){},reset(){},view(){return null}};q.plan=()=>{q.now={cars:[]};q.parts=[];q.birds=null}});
    // the same rules of touching as between the player and Nico (game.js)
    this.pair={g:a,r:b,bumps:[],since:9,falls:0};this.reset()}
  // salt: another number, other cars. rocks and roadworks are left out: they are timed for one rider
  reset(salt=Math.random()*1e5|0){const{a,b}=this;this.races++;const p=new Ride(this.path,true);p.ride=2+salt%5;p.salt=salt;Ride.prototype.plan.call(p);const cars=p.traffic.cars.filter(c=>!c.stand&&!c.lock);
    const tuck=RUN.ENTRY==='tuck',w=min(1.35,halfAt(START[0])*.42),o=this.races%2?1:-1;
    a.reset(START[0],START[1],tuck?-w:START[2]);b.reset(START[0],START[1],tuck?w:START[2]);
    if(!tuck){const f=o>0?a:b;f.s+=2.9;f.ps=f.s;f.cam.s+=2.9}   // into the first slide one goes a little ahead, the next time the other
    for(const q of this.both){q.mine=true;q.events.length=0;q.ride=2;q.first=0;q.falls=0}this.traffic.cars=cars;this.traffic.clear();this.pair.since=9;this.pair.bumps.length=0;this.winner=null}
  step(dt,inA,inB){const{a,b,traffic}=this;traffic.move(dt,a,b);
    [[a,inA],[b,inB]].forEach(([q,inp])=>{q.step(dt,inp||autopilot(q));
      // over the line he rolls out and stands, and waits for the other one
      if(q.done){q.v=min(q.v,max(0,(RUN.STOP-q.s)*.9));if(!this.winner)this.winner=q}});
    const P=this.pair,n=P.bumps.length,ea=a.events.length;P.since+=dt;
    const same=a.path===b.path||!a.aside_&&!b.aside_;if(!same);else if(!a.crash&&!b.crash){RUBS.call(P,dt);if(P.bumps.length>n&&!a.crash)for(const e of a.events.slice(ea))if(e[0]==='bump')b.events.push(e)}
    else if(!(a.crash&&b.crash)){const[up,lies]=a.crash?[b,a]:[a,b],d=lies.s-up.s,w=up.v-(lies.fall?.P?lies.v:0);   // over whoever lies there
      if(!up.done&&lies.crash>(lies.fall?.jab?1.3:.35)&&d>-.3&&d<.55+w*dt&&abs(lies.u-up.u)<.45&&w>2&&(lies.fall?.P?.[2]??0)<up.root().P[2]+1)up.tumble(null,{o:Math.sign(up.u-lies.u)||1,push:[0,-w*.3]})}}
  get over(){return!!(this.a.done&&this.b.done)}
  // back on the board, on the side where the other one is not
  up(q){const o=q.mate.r;q.getUp();if(!o.crash&&o.path===q.path&&abs(o.s-q.s)<4){const h=halfAt(q.s)-.7;q.u=o.u>0?-h:h;q.cam.u=q.u*.8}}
  views(){const[a,b]=this.both.map(q=>q.view());a.mate=b;return[a,b]}
}
