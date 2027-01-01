// One room of a race over the network: who is in it, how far each has loaded, when the race starts, and what is passed on from one computer to the others. It knows nothing of the road and nothing of Cloudflare (that is worker.js), so the tests run it as it is (k2/net.mjs)
// A computer has a seat, and up to 4 riders on it. Some of them may be bots, which ride by themselves at that computer. One without any rider only watches. Every message is a list, its first entry says what it is. All that comes in is looked at field by field, and only what was looked at goes out again
import {busy,riding,people,taken} from '../site/net.js';
export const MOST=4,EACH=4;   // riders in a room, riders at one computer
export const GRACE=20000,LEAD=4500,BUNDLE=50;   // milliseconds: how long a lost connection keeps its place, from the word to the start, and between two bundles of states
export const SILENT=90000,DEAF=10000,HAND=8000,PATIENCE=45000;   // after how long without a word a line counts as dead (a page nobody looks at says something once a minute at least), and while he rides, when he is heard 20 times a second. how long whoever starts the races may be without a line, and how long away or still loading, while somebody else is ready: then that one starts them
const LONG=4096,RATE=150,BURST=400,TURNS=1,TURNED=60;   // letters in a message, messages a second from one computer, and how many it may have saved up. the same for what changes the room: that is told to everybody and written down each time
class Bad extends Error{}
const num=(x,a,b,d=3)=>{if(typeof x!=='number'||!(x>=a&&x<=b))throw new Bad('number');return+x.toFixed(d)},whole=(x,a,b)=>{if(!Number.isInteger(x)||x<a||x>b)throw new Bad('whole');return x},word=(x,r)=>{if(typeof x!=='string'||!r.test(x))throw new Bad('word');return x},list=(x,a,b)=>{if(!Array.isArray(x)||x.length<a||x.length>b)throw new Bad('list');return x};
const name=x=>typeof x==='string'?[...x.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').replace(/\s+/gu,' ').trim()].slice(0,12).join('').trim():'';
const rider=o=>{if(!o||typeof o!=='object')throw new Bad('rider');return{name:name(o.name),look:list(o.look,6,6).map(x=>whole(x,0,31)),build:word(o.build??'',/^[a-z]{0,12}$/),...o.bot?{bot:1}:{}}},
  // all at one computer, the people first. as: whether two lists have the same people and bots in them. numbered: whoever stays keeps his number
  crew=l=>list(l,0,EACH).map(rider).sort((a,b)=>(a.bot||0)-(b.bot||0)),as=(a,b)=>a.length===b.length&&people(a)===people(b),numbered=(room,was,l)=>{const old=[was.filter(r=>!r.bot),was.filter(r=>r.bot)];return l.map(r=>({no:old[r.bot?1:0].shift()?.no??room.nos++,...r}))};
// a rider's state (pack in site/net.js says what each number is): from where to where each may go, and how many places behind the point are passed on
const ROW=[[-50,30000,3],[-400,400,3],[0,90,3],[-60,60,3],[0,1,2],[0,1,2],[0,1023,0],[-1,1,2],[0,2,2],[-1,1,0],[0,999,0]],row=r=>list(r,ROW.length,ROW.length).map((x,i)=>num(x,...ROW[i]));
// a car (packCar there): its number, its place, how fast, bits, the upper ones of them what kind of car, its colour, and how far it is off its own line. the last one came later and may be missing. one number out of its bounds and the others see no car at all
const CAR=[[0,99999,0],[-50,30000,2],[0,60,2],[0,127,0],[-1,31,0],[-20,20,2]],car=r=>list(r,CAR.length-1,CAR.length).map((x,i)=>num(x,...CAR[i]));
const T=x=>num(x,-10000,7200000,0);
export class Room{
  // out: {now() in milliseconds, after(ms,fn), wake(at): calls tick() at that time even if the room has slept meanwhile, keep(state): writes it down}. was: what was written down
  constructor(out,was){this.out=out;this.links=new Set();this.waiting=new Map();this.cars=0;this.due=false;Object.assign(this,{road:'',light:'',seats:[],boss:-1,driver:-1,race:null,ids:0,nos:0,stuck:0},was)}
  get state(){const{road,light,seats,boss,driver,race,ids,nos,stuck}=this;return{road,light,seats,boss,driver,race,ids,nos,stuck}}
  seat(id){return this.seats.find(s=>s.id===id)}
  linkOf(s){for(const l of this.links)if(l.seat===s.id)return l}
  count(){return taken(this)}
  // ---------- coming and going. link: {say(text), shut(code,why), seat}
  enter(link){this.links.add(link);link.seat??=-1;link.at=this.out.now();this.view(link)}
  view(link){const{road,light,boss,driver,race}=this;link.say(JSON.stringify(['room',{road,light,boss,driver,race,most:MOST,you:link.seat,now:this.out.now(),seats:this.seats.map(({key,...s})=>s)}]))}
  tell(){this.roles();this.out.keep(this.state);if(!this.seats.length)this.out.wake(this.out.now()+1000);for(const l of this.links)this.view(l)}
  // whoever opened the room starts the races. if he goes, the next in line does, and also if he keeps somebody waiting who is ready. in a race one computer drives the cars, and only one that is heard
  roles(){const t=this.out.now(),here=s=>s&&!s.lost,able=s=>here(s)&&!s.away&&s.in===1;let b=this.seat(this.boss);if(!b){b=this.seats.find(able)||this.seats.find(here)||this.seats[0];this.boss=b?.id??-1;this.stuck=0}
    const o=b&&!able(b)&&(this.seats.find(s=>s!==b&&able(s))||b.lost&&this.seats.find(here));if(!o)this.stuck=0;else if(!this.stuck){this.stuck=t;this.out.wake(this.turn(b))}else if(t>=this.turn(b)-50){this.boss=o.id;this.stuck=0}
    const r=this.race;if(!r||t>r.start+5000&&!riding(this))return;const rides=s=>here(s)&&!s.away&&s.riders.some(q=>r.grid.includes(q.no))&&(t<r.start+5000||t-(this.linkOf(s)?.at??t)<5000);if(!rides(this.seat(this.driver)))this.driver=(rides(this.seat(this.boss))?this.seat(this.boss):this.seats.find(rides))?.id??-1}
  // when somebody else gets to start the races
  turn(b){return this.stuck+(b.lost?HAND:PATIENCE)}
  // the same once more, and told only if something has changed
  again(more){const was=this.boss+' '+this.driver;this.roles();if(more||was!==this.boss+' '+this.driver)this.tell()}
  // not every line that is dead gets closed (a computer that was shut, a radio that is gone). whenever somebody is heard, at most once a second, the others are looked at as well
  look(t){if(t-(this.looked??0)<1000)return;this.looked=t;for(const l of[...this.links]){l.at??=t;if(l.seat>=0&&t-l.at>(this.rides(l,t)?DEAF:SILENT)){l.shut(4000,'silent');this.left(l)}}this.again()}
  rides(l,t){const r=this.race,s=this.seat(l.seat);return !!r&&!!s&&t>r.start+5000&&!s.away&&s.riders.some(q=>r.grid.includes(q.no)&&!r.ends[q.no])}
  left(link){if(!this.links.delete(link))return;const s=this.seat(link.seat);if(!s||this.linkOf(s)){if(this.road&&!this.seats.length&&!this.links.size)this.out.wake(this.out.now()+1000);return}s.lost=this.out.now();this.out.wake(s.lost+GRACE);this.tell();const b=this.seat(this.boss);if(b&&this.stuck)this.out.wake(this.turn(b))}
  // the server was started anew, and not all lines have come through it: whoever has none is lost from now on
  woke(){const t=this.out.now(),l=this.seats.filter(s=>!s.lost&&!this.linkOf(s));if(!l.length)return;for(const s of l)s.lost=t;this.out.wake(t+GRACE);this.tell()}
  drop(id){const n=this.seats.length;this.seats=this.seats.filter(s=>s.id!==id);if(this.seats.length!==n)this.tell()}
  tick(){const t=this.out.now(),n=this.seats.length;this.seats=this.seats.filter(s=>!s.lost||t-s.lost<GRACE-50);this.again(this.seats.length!==n);const b=this.seat(this.boss),next=Math.min(...this.seats.filter(s=>s.lost).map(s=>s.lost+GRACE),...b&&this.stuck?[this.turn(b)]:[]);if(next<1e300)this.out.wake(next);return this.seats.length>0||this.links.size>0}
  // ---------- what comes in
  hear(link,text){const t=this.out.now();link.saved=Math.min(BURST,(link.saved??BURST)+(t-(link.at??t))/1000*RATE)-1;link.at=t;if(link.saved<0)return link.shut(4008,'too much');this.look(t);
    try{if(typeof text!=='string'||text.length>LONG)throw new Bad('size');const m=JSON.parse(text);list(m,1,8);const f=Object.hasOwn(SAYS,m[0])?SAYS[m[0]]:null;if(!f)throw new Bad('what');const s=this.seat(link.seat);if(!s&&m[0]!=='hi'&&m[0]!=='p')return;
      // a page says how far it has loaded until it hears that this has arrived. what changes nothing costs nothing
      if(s&&/^(in|away)$/.test(m[0])&&m[1]===s[m[0]])return;
      if(!/^([pskfu]|end)$/.test(m[0])){link.turns=Math.min(TURNED,(link.turns??TURNED)+(t-(link.turned??t))/1000*TURNS)-1;link.turned=t;if(link.turns<0)return link.shut(4008,'too much')}f.call(this,link,m,s)}
    catch(e){if(!(e instanceof Bad)&&!(e instanceof SyntaxError))throw e;link.say(JSON.stringify(['no','odd',e.message]))}}
  // which of the riders at this computer, and only while he rides. t: the time of the race it is about. what the race cannot have reached yet comes from the one before: it was on its way when the next one was set
  his(s,i,t){const r=s.riders[whole(i,0,EACH-1)];return r&&this.race?.grid.includes(r.no)&&!this.early(t)?r.no:-1}
  early(t){return t>this.out.now()-this.race?.start+1000}
  pass(link,m){const t=JSON.stringify(m);for(const l of this.links)if(l!==link&&l.seat>=0)l.say(t)}
  bundle(){this.due=false;if(!this.waiting.size&&!this.cars)return;const t=JSON.stringify(['s',[...this.waiting.values()],this.cars]);this.waiting.clear();this.cars=0;for(const l of this.links)if(l.seat>=0)l.say(t)}
}
const SAYS={
  // the clock of the room, for whoever wants to compare
  p(link,[,t]){link.say(JSON.stringify(['p',num(t,0,1e15,3),this.out.now()]))},
  // takes a seat, or the one he had. new: he opens the room. either all of his riders get in or none
  hi(link,[,o]){if(!o||typeof o!=='object')throw new Bad('hi');const key=word(o.key,/^[\w-]{8,64}$/),riders=crew(o.riders),no=why=>link.say(JSON.stringify(['no',why]));let s=this.seats.find(s=>s.key===key);
    if(link.seat>=0&&link.seat!==s?.id)throw new Bad('seat');
    if(s){const old=this.linkOf(s);link.seat=s.id;if(old&&old!==link){old.seat=-1;old.shut(4001,'elsewhere')}s.lost=0;s.away=0;
      // back: only the line was lost, and he is still in the race. a page that was loaded anew is not: its riders get new numbers, and those of before are gone
      if(!o.back||!as(riders,s.riders)){if(this.count()-people(s.riders)+people(riders)>MOST)return no('full');s.in=0;s.riders=riders.map(r=>({no:this.nos++,...r}))}
      else s.riders=riders.map((r,i)=>({no:s.riders[i].no,...r}))}
    else{if(!this.road){if(!o.new&&!(o.back&&o.road))return no('none');   // he was here, and everybody had gone for so long that the room was given up: it is there again
        this.road=word(o.road,/^[a-z]{1,20}$/);this.light=word(o.light??'',/^[a-z]{0,20}$/)}else if(o.new)return no('taken');
      if(this.count()+people(riders)>MOST)return no('full');
      s={id:this.ids++,key,in:0,away:0,lost:0,riders:riders.map(r=>({no:this.nos++,...r}))};this.seats.push(s);link.seat=s.id}
    this.tell()},
  // other names or clothes, and between two races also another number of riders
  me(link,[,l],s){const riders=crew(l);if(!as(riders,s.riders)){if(this.count()-people(s.riders)+people(riders)>MOST)return link.say(JSON.stringify(['no','full']));if(busy(this,this.out.now())&&s.riders.some(r=>this.race.grid.includes(r.no)))return}s.riders=numbered(this,s.riders,riders);this.tell()},
  in(link,[,x],s){const v=num(x,0,1,2);if(v===s.in)return;s.in=v;this.tell()},
  away(link,[,x],s){const v=whole(x,0,1);if(v===s.away)return;s.away=v;this.tell()},
  bye(link,m,s){link.seat=-1;this.drop(s.id)},
  // the next race, once the last one is over. everybody who is there and has loaded is in it, and bots as long as there is room. the first time it is drawn who stands where, afterwards whoever came down last stands in front
  go(link,m,s){if(s.id!==this.boss)return;const t=this.out.now();if(busy(this,t))return;const l=this.seats.filter(s=>!s.lost&&!s.away&&s.in===1).flatMap(s=>s.riders).sort((a,b)=>(a.bot||0)-(b.bot||0)).slice(0,MOST).map(r=>r.no);if(!l.length)return;
    const was=this.race,ends=was?.ends||{},at=n=>was?ends[n]?ends[n][0]:was.grid.includes(n)?1e9:-1:0,lot=new Map(l.map(n=>[n,Math.random()]));l.sort((a,b)=>at(b)-at(a)||lot.get(a)-lot.get(b));
    this.race={n:(was?.n||0)+1,salt:Math.random()*1e5|0,start:t+LEAD,grid:l,ends:{}};this.driver=-1;this.waiting.clear();this.cars=0;this.tell()},
  // what somebody does with the keys goes out this moment, and so do a fall and getting up again
  k(link,[,i,t,x,b],s){const n=this.his(s,i,T(t));if(n>=0)this.pass(link,['k',n,T(t),num(x,-1,1,2),whole(b,0,7)])},
  // from: who threw him down, or -1, car: which one he ran into, or -1. jab: with the fist. then which way, and the push to the right and ahead
  f(link,[,i,t,r,h],s){const n=this.his(s,i,T(t));if(n<0)return;const a=list(h,6,6);this.pass(link,['f',n,T(t),row(r),[whole(a[0],-1,1e6),whole(a[1],-1,99999),whole(a[2],0,1),whole(a[3],-1,1),num(a[4],-40,40),num(a[5],-40,40)]])},
  u(link,[,i,t,r],s){const n=this.his(s,i,T(t));if(n>=0)this.pass(link,['u',n,T(t),row(r)])},
  // everybody hears it, and so does he who came down: a page that does not find its own end in the room says it again
  end(link,[,i,t,falls],s){const e=[num(t,5,7200),whole(falls,0,999)],n=this.his(s,i,e[0]*1000);if(n<0||this.race.ends[n])return;this.race.ends[n]=e;this.pass(null,['end',n,...e]);this.out.keep(this.state)},
  // the regular states only correct, so they may wait a moment and go out together
  s(link,[,t,rows,cars],s){const at=T(t);list(rows,0,EACH).forEach((r,i)=>{const n=this.his(s,i,at);if(r&&n>=0)this.waiting.set(n,[n,at,...row(r)])});if(cars&&s.id===this.driver&&!this.early(at))this.cars=[at,list(cars,0,24).map(car)];if(!this.due){this.due=true;this.out.after(BUNDLE,()=>this.bundle())}}
};
