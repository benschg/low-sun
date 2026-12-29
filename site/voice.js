// What the riders, Nico and the drivers call out. The lines are recorded with voice/serve.py; assets/voice/voices.json says which there are: {who:{line:[files]}}. The people on foot (walk_…) are not in it but in sound.js. A line nobody has recorded is left out, one with several takes changes between them
// Talk belongs to one player's Sound. hear() gets what happens (the events of game.js and race.js), step() looks after every picture for what no event tells
import {options} from './options.js';import {Sound} from './sound.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),RATE=48000,DIR='assets/voice/';
// how much a line counts: a higher one breaks off a lower one of the same mouth, any other has to wait. AGAIN: seconds until the same line may come again
const COUNTS={start:2,wild:2,hit:2,up:2,crash:2,fall:3,hurt:4,finish:5,won:5,lost:5,fork:3},AGAIN={start:0,fall:0,hurt:0,up:0,finish:0,won:0,lost:0,close:7,draft:25,past:15,passed:15,bump:4,jab:3,hit:3};
let bank=null;const load=()=>bank||=(async()=>{const o={};try{const r=await fetch(DIR+'voices.json');if(!r.ok)return o;const l=[];for(const[who,lines]of Object.entries(await r.json()))if(!who.startsWith('walk_'))for(const[line,files]of Object.entries(lines))for(const f of files)l.push((async()=>{const q=await fetch(DIR+f);if(!q.ok)throw Error(f);const b=await new OfflineAudioContext(1,1,RATE).decodeAudioData(await q.arrayBuffer());((o[who]||={})[line]||=[]).push(b)})().catch(()=>{}));await Promise.all(l)}catch(e){}return o})();
const all=new Set();options.tell((k,on)=>{if(k!=='voices')return;if(on)load().then(b=>all.forEach(t=>t.bank=b));else all.forEach(t=>t.hush())});
// to listen in the options: one line after the other as it sounds at 60 km/h, wheels and wind as Sound.set mixes them. it has a Sound of its own, for the one of the ride stands still in the pause. gives back why nothing is heard, if so
let ear=null,rest=0,no=0;const still=()=>{clearTimeout(rest);ear?.talk.hush();ear?.snd.rest(true)};
options.quiet=still;options.sample=async()=>{if(!ear){const snd=new Sound(),talk=new Talk(snd);ear={snd,talk}}const{snd,talk}=ear;snd.wake();const[b]=await Promise.all([load(),snd.ready]);if(!options.on)return'';const l=Object.entries(b).flatMap(([w,q])=>Object.keys(q).map(n=>[w,n]));if(!l.length)return'No line has been recorded for the game yet';if(!snd.on)return'The sounds of the ride did not load';
  talk.bank=b;clearTimeout(rest);talk.hush();talk.last={};snd.rest(false);const k=60/3.6/29,t=snd.a.currentTime;for(const[q,v,r]of[['rollA',.8*k**1.5,.62+.5*k],['rollB',.62*k*k,.55+.55*k],['windA',.88*k*k,.92+.14*k],['windB',.62*k**3,.9+.2*k]]){snd[q]?.g.setTargetAtTime(v,t,.05);snd[q]?.r.setTargetAtTime(r,t,.05)}snd.rollF.frequency.value=1200+5200*k;snd.windF.frequency.value=900+3200*k;
  const[w,n]=l[no++%l.length];rest=setTimeout(()=>{talk.say(w,n);rest=setTimeout(still,1e3*((talk.busy[w]?.end??0)-snd.a.currentTime)+500)},350);return''};
export class Talk{
  // nico: g.mate is Nico. where people ride against each other it is one of them, who calls for himself
  constructor(snd,nico=false){this.snd=snd;this.solo=nico;this.bank=null;this.last={};this.turn={};this.busy={};all.add(this);this.clear();if(options.voices)load().then(b=>this.bank=b)}
  // a new ride
  clear(){this.later=[];this.said={};this.down=false;this.his=false;this.ahead=0;this.t=-1;this.struck=-9;this.since=null}
  hush(){this.later=[];const a=this.snd.a;for(const k in this.busy){const q=this.busy[k];if(a&&q.end>a.currentTime){q.g.setTargetAtTime(0,a.currentTime,.02);q.s.stop(a.currentTime+.15)}}this.busy={}}
  // vol and pan: how loud and from which side. gives back whether it is heard
  say(who,line,vol=1,pan=0){const s=this.snd,a=s.a,l=this.bank?.[who]?.[line];if(!options.voices||!l?.length||!a||!s.on||vol<.06)return false;const t=a.currentTime,k=who+line,n=COUNTS[line]||1,q=this.busy[who];
    if(t-(this.last[k]??-1e9)<(AGAIN[line]??6))return false;if(q&&t<q.end){if(q.n>=n)return false;q.g.setTargetAtTime(0,t,.02);q.s.stop(t+.15)}
    const i=this.turn[k]=((this.turn[k]??(Math.random()*l.length|0))+1)%l.length,b=a.createBufferSource(),g=s.G(vol*options.level),p=a.createStereoPanner();b.buffer=l[i];p.pan.value=clamp(pan,-.8,.8);s.line(b,g,p,s.sum);b.start();this.last[k]=t;this.busy[who]={s:b,g:g.gain,n,end:t+l[i].duration};this.heard?.push(who+' '+line);return true}
  // wait: seconds of the ride
  soon(wait,who,line,vol,pan){this.later.push({at:this.t+wait,go:()=>this.say(who,line,vol,pan)})}
  // Nico: quieter the farther he is
  nico(g,line){const m=this.solo&&g.mate;if(!m)return false;return this.say('nico',line,1/(1+(m.gap/14)**2),(m.r.u-g.u)*.25)}
  // the events, as play.js and duo.js get them
  hear(what,x,k,g){if(!options.voices)return;const m=this.solo&&g.mate;
    if(what==='near'){const side=x.u<g.u?-.6:.6;this.say('rider','close');this.soon(.12,'driver',x.wild?'hurry':'close',.8,side)}
    else if(what==='wild')this.say('rider','wild');
    else if(what==='bump'){if(x==='bump'){this.say('rider','bump');if(m)this.later.push({at:this.t+.5,go:()=>this.nico(g,'bump')})}}
    else if(what==='jab'){if(x==='swing')return;this.say('rider','jab');if(m){this.struck=this.t;this.later.push({at:this.t+.2,go:()=>this.nico(g,'hit')})}}
    else if(what==='mate'){this.say('rider','past');this.later.push({at:this.t+1.1,go:()=>this.nico(g,'passed')})}
    else if(what==='draft')this.say('rider','draft');
    else if(what==='fork'){if(m)this.say('nico','fork')}
    else if(what==='finish'){this.later=[];this.say('rider','finish');if(m)this.soon(2.2,'nico',m.gap<0?'lost':'won')}
    else if(what==='crash'){this.later=[];this.say('rider','fall');if(g.fall?.by)this.soon(.9,'driver','crash',.8)}}
  // mine: a person rides. dt: seconds since the last picture
  step(g,mine,dt){const T=g.time;if(T<(this.time??T)-.5){const heard=this.said.start;this.clear();if(heard)this.last={}}this.time=T;this.t=Math.max(0,this.t)+dt;if(!mine||!options.voices){this.later=[];this.down=!!g.crash;return}
    if(this.later.length){const l=this.later.filter(q=>q.at<=this.t);this.later=this.later.filter(q=>q.at>this.t);l.forEach(q=>q.go())}
    const S=this.said,m=this.solo&&g.mate,r=m&&m.r;
    // since: he may take over only after some seconds, until then the board rides by itself (play.js)
    const A=T-(this.since??=T<.5?0:T);if(A>.1&&A<3&&!S.start&&this.say('rider','start'))S.start=1;if(m&&A>2&&A<4&&!S.nico){S.nico=1;this.nico(g,'start')}
    // the ground, on the first hard blow of a fall (Sound.breaks), but not before the call with which it began is heard. then on his feet again
    if(g.crash){const n=this.snd.broke?.[0]?.n;if(!this.down){this.down=true;S.hurt=0;this.fell=this.t}if(n&&!S.hurt&&this.t-this.fell>.3){S.hurt=1;this.say('rider','hurt')}}else if(this.down){this.down=false;if(!g.done)this.soon(.6,'rider','up')}
    if(r){const d=m.gap,side=d>1.5?1:d<-1.5?-1:0;if(side&&side!==this.ahead){if(side>0&&this.ahead<0&&!g.crash&&!g.done)this.nico(g,'past');this.ahead=side}
      if(!!r.crash!==this.his){this.his=!!r.crash;if(this.his&&this.t-this.struck>.6)this.nico(g,'fall')}}
    // a car that brakes hard because of him
    if(!g.crash&&!g.done)for(const q of g.traffic?.list||[])if(q.stop&&!q.parked&&q.v>6&&Math.abs(q.s-g.s)<25&&!q.called){q.called=1;this.say('driver','brake',1/(1+((q.s-g.s)/16)**2),(q.u-g.u)*.2)}}
}
