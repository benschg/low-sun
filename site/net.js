// The line to a room of a race over the network (room/ is the other end): keeps it open, compares the clocks, and packs what is sent. Knows nothing of the page and has no timers of its own, tick() is called from outside: so the tests run it with a clock of their own (k2/net.mjs)
// The messages travel over a WebSocket. That is one part, open(url): anything with send(text), close() and the four on… does it as well
export const HOME='wss://low-sun-rooms.praetigau-ride.workers.dev';   // where the rooms are online. empty: nowhere, and the page offers no race. nor does it on a page that is not the game's own: the rooms would not let it in (room/worker.js)
const LOCAL=/^(localhost|127\.0\.0\.1)$/,OURS=/^(low-sun[a-z0-9-]*\.vercel\.app|low-sun\.arthurfaehndrich\.ch)$/;
// on one's own computer the rooms are there too (npx wrangler dev, in room/). ?rooms=home asks those online
export const rooms=(at=location,Q=new URLSearchParams(at.search))=>LOCAL.test(at.hostname)&&Q.get('rooms')!=='home'?`ws://${at.hostname}:${/^\d+$/.test(Q.get('rooms')||'')?Q.get('rooms'):8787}`:LOCAL.test(at.hostname)||OURS.test(at.hostname)?HOME:'';
// the name of a room: six letters and numbers, without those that are taken for one another
const SIGNS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';export const CODE=/^[A-HJKMNP-Z2-9]{6}$/;
export const fresh=(n=6)=>Array.from(crypto.getRandomValues(new Uint32Array(n)),x=>SIGNS[x%SIGNS.length]).join('');
// how many people have a place in the room. riders who ride by themselves (bot) take none away from them: they make room
export const people=l=>l.filter(r=>!r.bot).length,taken=room=>room.seats.reduce((n,s)=>n+people(s.riders),0);
// whether somebody who is there is still on his way down. room: as the server tells it, or the server's own (room/room.js)
export const riding=({race,seats})=>!!race&&race.grid.some(n=>!race.ends[n]&&seats.some(s=>!s.lost&&!s.away&&s.riders.some(r=>r.no===n)));
// whether the next race has to wait for that. two minutes after the first one is down it need not, nor after half an hour. t: the clock of the room, in milliseconds
export const busy=(room,t)=>{const r=room.race;return !!r&&(t<r.start+5000||t<r.start+Math.min(1800,118+Math.min(...Object.values(r.ends).map(e=>e[0])))*1000&&riding(room))};
const WAITS=[300,700,1500,3000],PINGS=12;
export class Net{
  // hello(): what is said on coming in, {key,new,road,light,riders}. hears(m): gets every message but those of the clock
  constructor({url,hello,hears,open=u=>new WebSocket(u),now=()=>performance.now()}){Object.assign(this,{url,hello,hears,open,clock:now,tries:0,next:0,trips:[],asked:-1e9,base:null,ws:null,on:false,shut:false,since:now(),got:0,fast:0});this.connect()}
  connect(){this.next=Infinity;let ws;const t0=this.clock();try{ws=this.ws=this.open(this.url)}catch(e){this.again();return}this.began=t0;
    ws.onopen=()=>{if(this.ws!==ws)return;this.on=true;this.got=this.clock();this.open_=null;this.trips=[];this.asked=-1e9;this.fast=6;this.send('hi',this.hello());this.tick()};
    ws.onmessage=e=>{if(this.ws!==ws)return;this.got=this.clock();this.open_=null;let m;try{m=JSON.parse(e.data)}catch(x){return}if(!Array.isArray(m))return;if(m[0]==='p')this.trip(m);else{if(m[0]==='room')this.tries=0;this.hears(m)}};
    ws.onclose=e=>{if(this.ws!==ws)return;this.on=false;this.ws=null;if(e?.code===4001){this.shut=true;this.hears(['no','elsewhere'])}else if(e?.code!==4008&&this.clock()-this.began>5000)this.connect();else this.again()};ws.onerror=()=>{}}
  again(){if(this.shut)return;this.next=this.clock()+WAITS[Math.min(this.tries++,WAITS.length-1)];if(this.tries===3)this.hears(['no','line'])}
  send(...m){if(!this.on||this.ws?.readyState>1)return false;try{this.ws.send(JSON.stringify(m));return true}catch(e){return false}}
  close(){if(this.shut)return;this.send('bye');this.shut=true;this.on=false;const ws=this.ws;this.ws=null;try{ws?.close(1000)}catch(e){}}
  // the other clock: of the last messages there and back the quickest tells best. racing: asks more often
  trip([,t0,at]){const t=this.clock(),way=t-t0,off=at-(t0+t)/2;
    // each can be wrong by half of its way and no more. if they are farther apart, this computer has slept, and its clock with it: what was known before is worth nothing
    if(this.trips.length&&Math.abs(off-this.base)>(way+this.way)/2+20){this.trips=[];this.fast=6}this.trips.push({way,off});if(this.trips.length>PINGS)this.trips.shift();const b=this.trips.reduce((a,b)=>b.way<a.way?b:a);this.base=b.off;this.way=b.way;if(this.fast>0){this.fast--;this.asked=-1e9;this.tick()}}
  get now(){return this.base===null?null:this.clock()+this.base}
  tick(racing=this.racing){const t=this.clock();if(this.shut)return;if(t>=this.next){this.connect();return}
    if(!this.on){if(this.ws&&t-this.began>8000){const ws=this.ws;this.ws=null;try{ws.close()}catch(e){}this.again()}return}
    // a line that has not answered for so long is dead, even if nobody has said so. open_: the first question that is still without an answer. only that counts: a page nobody looks at gets round to asking once a minute
    if(this.open_!=null&&t-this.open_>(racing?6000:40000)){const ws=this.ws;this.on=false;this.ws=null;try{ws.close()}catch(e){}this.again();return}
    if(t-this.asked>=(racing?1500:15000)){this.asked=t;this.open_??=t;this.send('p',t)}}
}
// ---------- a rider in eleven numbers: place along the road and across it, speed ahead and across, how far he is folded up, how deep in a slide, KEYS and the like as bits, where he steers, how he sways and to which side, his falls
export const SLIDE=1,TUCK=2,DOWN=4,HOME_=8,SELF=16,ASIDE=32;
const lim=(x,a,b)=>Number.isFinite(x)?Math.min(b,Math.max(a,x)):Math.max(a,Math.min(b,0)),cut=(x,n)=>+x.toFixed(n);
export const pack=(q,x,b)=>[cut(lim(q.s,-50,3e4),3),cut(lim(q.u,-400,400),3),cut(lim(q.v,0,90),3),cut(lim(q.vu,-60,60),3),cut(lim(q.tuck,0,1),2),cut(lim(q.across??q.slideW,0,1),2),(b&3)|(q.crash?DOWN:0)|(q.done?HOME_:0)|(q.mine?SELF:0)|(q.aside_?ASIDE:0),cut(lim(x,-1,1),2),cut(lim(q.swayed,0,2),2),Math.sign(q.sway?.o||0),Math.min(999,q.falls||0)];
// w: how far a car is off its own line just now, getting past another one
export const packCar=(q,w=0)=>[q.id,cut(q.s,2),cut(q.v,2),(q.stop?1:0)|(q.dir<0?2:0)|(q.wild?4:0)|(q.parked?8:0)|(q.kind||0)<<4,q.tint??-1,cut(lim(w,-20,20),2)];
