// One room of a race over the network: who is in it, how far each has loaded, when the race starts, and what is passed on from one computer to the others. It knows nothing of the road and nothing of Cloudflare (that is worker.js), so the tests run it as it is (k2/net.mjs)
// A computer has a seat, and 1 to 4 riders on it. Every message is a list, its first entry says what it is. All that comes in is looked at field by field, and only what was looked at goes out again
export const MOST=4,EACH=4;   // riders in a room, riders at one computer
export const GRACE=20000,LEAD=4500,BUNDLE=50;   // milliseconds: how long a lost connection keeps its place, from the word to the start, and between two bundles of states
const LONG=4096,RATE=150,BURST=400;   // letters in a message, messages a second from one computer, and how many it may have saved up
class Bad extends Error{}
const num=(x,a,b,d=3)=>{if(typeof x!=='number'||!(x>=a&&x<=b))throw new Bad('number');return+x.toFixed(d)},whole=(x,a,b)=>{if(!Number.isInteger(x)||x<a||x>b)throw new Bad('whole');return x},word=(x,r)=>{if(typeof x!=='string'||!r.test(x))throw new Bad('word');return x},list=(x,a,b)=>{if(!Array.isArray(x)||x.length<a||x.length>b)throw new Bad('list');return x};
const name=x=>typeof x==='string'?[...x.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').replace(/\s+/gu,' ').trim()].slice(0,12).join('').trim():'';
const rider=o=>{if(!o||typeof o!=='object')throw new Bad('rider');return{name:name(o.name),look:list(o.look,6,6).map(x=>whole(x,0,31)),build:word(o.build??'',/^[a-z]{0,12}$/)}};
// a rider's state (pack in site/net.js says what each number is): from where to where each may go, and how many places behind the point are passed on
const ROW=[[-50,30000,3],[-400,400,3],[0,90,3],[-60,60,3],[0,1,2],[0,1,2],[0,1023,0],[-1,1,2],[0,2,2],[-1,1,0],[0,999,0]],row=r=>list(r,ROW.length,ROW.length).map((x,i)=>num(x,...ROW[i]));
const CAR=[[0,99999,0],[-50,30000,2],[0,60,2],[0,15,0],[-1,31,0]],car=r=>list(r,CAR.length,CAR.length).map((x,i)=>num(x,...CAR[i]));
const T=x=>num(x,-10000,7200000,0);
export class Room{
  // out: {now() in milliseconds, after(ms,fn), wake(at): calls tick() at that time even if the room has slept meanwhile, keep(state): writes it down}. was: what was written down
  constructor(out,was){this.out=out;this.links=new Set();this.waiting=new Map();this.cars=0;this.due=false;Object.assign(this,{road:'',light:'',seats:[],boss:-1,driver:-1,race:null,ids:0,nos:0},was)}
  get state(){const{road,light,seats,boss,driver,race,ids,nos}=this;return{road,light,seats,boss,driver,race,ids,nos}}
  seat(id){return this.seats.find(s=>s.id===id)}
  linkOf(s){for(const l of this.links)if(l.seat===s.id)return l}
  count(){return this.seats.reduce((n,s)=>n+s.riders.length,0)}
  // ---------- coming and going. link: {say(text), shut(code,why), seat}
  enter(link){this.links.add(link);link.seat??=-1;this.view(link)}
  view(link){const{road,light,boss,driver,race}=this;link.say(JSON.stringify(['room',{road,light,boss,driver,race,most:MOST,you:link.seat,now:this.out.now(),seats:this.seats.map(({key,...s})=>s)}]))}
  tell(){this.roles();this.out.keep(this.state);if(!this.seats.length)this.out.wake(this.out.now()+1000);for(const l of this.links)this.view(l)}
  // whoever opened the room starts the races, and in a race one computer drives the cars. if that one is gone the next in line takes over
  roles(){const here=s=>s&&!s.lost,boss=this.seat(this.boss);if(!here(boss))this.boss=(this.seats.find(here)||boss||this.seats[0])?.id??-1;
    const rides=s=>here(s)&&!s.away&&!!this.race&&s.riders.some(r=>this.race.grid.includes(r.no));if(!rides(this.seat(this.driver)))this.driver=(rides(this.seat(this.boss))?this.seat(this.boss):this.seats.find(rides))?.id??-1}
  left(link){if(!this.links.delete(link))return;const s=this.seat(link.seat);if(!s||this.linkOf(s))return;s.lost=this.out.now();this.out.wake(s.lost+GRACE);this.tell()}
  drop(id){const n=this.seats.length;this.seats=this.seats.filter(s=>s.id!==id);if(this.seats.length!==n)this.tell()}
  tick(){const t=this.out.now(),lost=this.seats.filter(s=>s.lost),gone=lost.filter(s=>t-s.lost>=GRACE-50);if(gone.length){this.seats=this.seats.filter(s=>!gone.includes(s));this.tell()}const next=Math.min(...lost.filter(s=>!gone.includes(s)).map(s=>s.lost+GRACE));if(next<1e300)this.out.wake(next);return this.seats.length>0||this.links.size>0}
  // ---------- what comes in
  hear(link,text){const t=this.out.now();link.saved=Math.min(BURST,(link.saved??BURST)+(t-(link.at??t))/1000*RATE)-1;link.at=t;if(link.saved<0)return link.shut(4008,'too much');
    try{if(typeof text!=='string'||text.length>LONG)throw new Bad('size');const m=JSON.parse(text);list(m,1,8);const f=Object.hasOwn(SAYS,m[0])?SAYS[m[0]]:null;if(!f)throw new Bad('what');const s=this.seat(link.seat);if(!s&&m[0]!=='hi'&&m[0]!=='p')return;f.call(this,link,m,s)}
    catch(e){if(!(e instanceof Bad)&&!(e instanceof SyntaxError))throw e;link.say(JSON.stringify(['no','odd',e.message]))}}
  // which of the riders at this computer, and only while he rides
  his(s,i){const r=s.riders[whole(i,0,EACH-1)];return r&&this.race?.grid.includes(r.no)?r.no:-1}
  pass(link,m){const t=JSON.stringify(m);for(const l of this.links)if(l!==link&&l.seat>=0)l.say(t)}
  bundle(){this.due=false;if(!this.waiting.size&&!this.cars)return;const t=JSON.stringify(['s',[...this.waiting.values()],this.cars]);this.waiting.clear();this.cars=0;for(const l of this.links)if(l.seat>=0)l.say(t)}
}
const SAYS={
  // the clock of the room, for whoever wants to compare
  p(link,[,t]){link.say(JSON.stringify(['p',num(t,0,1e15,3),this.out.now()]))},
  // takes a seat, or the one he had. new: he opens the room. either all of his riders get in or none
  hi(link,[,o]){if(!o||typeof o!=='object')throw new Bad('hi');const key=word(o.key,/^[\w-]{8,64}$/),riders=list(o.riders,1,EACH).map(rider),no=why=>link.say(JSON.stringify(['no',why]));let s=this.seats.find(s=>s.key===key);
    if(link.seat>=0&&link.seat!==s?.id)throw new Bad('seat');
    if(s){const old=this.linkOf(s);link.seat=s.id;if(old&&old!==link){old.seat=-1;old.shut(4001,'elsewhere')}s.lost=0;s.away=0;
      // back: only the line was lost, and he is still in the race. a page that was loaded anew is not: its riders get new numbers, and those of before are gone
      if(!o.back||riders.length!==s.riders.length){if(this.count()-s.riders.length+riders.length>MOST)return no('full');s.in=0;s.riders=riders.map(r=>({no:this.nos++,...r}))}}
    else{if(!this.road){if(!o.new)return no('none');this.road=word(o.road,/^[a-z]{1,20}$/);this.light=word(o.light??'',/^[a-z]{0,20}$/)}else if(o.new)return no('taken');
      if(this.count()+riders.length>MOST)return no('full');
      s={id:this.ids++,key,in:0,away:0,lost:0,riders:riders.map(r=>({no:this.nos++,...r}))};this.seats.push(s);link.seat=s.id}
    this.tell()},
  // other names or clothes, and between two races also another number of riders
  me(link,[,l],s){const riders=list(l,1,EACH).map(rider),same=riders.length===s.riders.length;if(!same){if(this.count()-s.riders.length+riders.length>MOST)return link.say(JSON.stringify(['no','full']));if(s.riders.some(r=>this.race?.grid.includes(r.no)))return}s.riders=riders.map((r,i)=>({no:s.riders[i]?.no??this.nos++,...r}));this.tell()},
  in(link,[,x],s){const v=num(x,0,1,2);if(v===s.in)return;s.in=v;this.tell()},
  away(link,[,x],s){const v=whole(x,0,1);if(v===s.away)return;s.away=v;this.tell()},
  bye(link,m,s){link.seat=-1;this.drop(s.id)},
  // the next race. everybody who is there and has loaded is in it. the first time it is drawn who stands where, afterwards whoever came down last stands in front
  go(link,m,s){if(s.id!==this.boss)return;const t=this.out.now();if(this.race&&t<this.race.start+5000)return;const l=this.seats.filter(s=>!s.lost&&!s.away&&s.in===1).flatMap(s=>s.riders.map(r=>r.no));if(!l.length)return;
    const was=this.race,ends=was?.ends||{},at=n=>was?ends[n]?ends[n][0]:was.grid.includes(n)?1e9:-1:0,lot=new Map(l.map(n=>[n,Math.random()]));l.sort((a,b)=>at(b)-at(a)||lot.get(a)-lot.get(b));
    this.race={n:(was?.n||0)+1,salt:Math.random()*1e5|0,start:t+LEAD,grid:l,ends:{}};this.driver=-1;this.waiting.clear();this.cars=0;this.tell()},
  // what somebody does with the keys goes out this moment, and so do a fall and getting up again
  k(link,[,i,t,x,b],s){const n=this.his(s,i);if(n>=0)this.pass(link,['k',n,T(t),num(x,-1,1,2),whole(b,0,7)])},
  // from: who threw him down, or -1, car: which one he ran into, or -1. jab: with the fist. then which way, and the push to the right and ahead
  f(link,[,i,t,r,h],s){const n=this.his(s,i);if(n<0)return;const a=list(h,6,6);this.pass(link,['f',n,T(t),row(r),[whole(a[0],-1,1e6),whole(a[1],-1,99999),whole(a[2],0,1),whole(a[3],-1,1),num(a[4],-40,40),num(a[5],-40,40)]])},
  u(link,[,i,t,r],s){const n=this.his(s,i);if(n>=0)this.pass(link,['u',n,T(t),row(r)])},
  end(link,[,i,t,falls],s){const n=this.his(s,i);if(n<0||this.race.ends[n])return;const e=this.race.ends[n]=[num(t,5,7200),whole(falls,0,999)];this.pass(link,['end',n,...e]);this.out.keep(this.state)},
  // the regular states only correct, so they may wait a moment and go out together
  s(link,[,t,rows,cars],s){const at=T(t);list(rows,0,EACH).forEach((r,i)=>{const n=this.his(s,i);if(r&&n>=0)this.waiting.set(n,[n,at,...row(r)])});if(cars&&s.id===this.driver)this.cars=[at,list(cars,0,24).map(car)];if(!this.due){this.due=true;this.out.after(BUNDLE,()=>this.bundle())}}
};
