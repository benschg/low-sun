// The line to a room of a race over the network (room/ is the other end): keeps it open, compares the clocks, and packs what is sent. Knows nothing of the page and has no timers of its own, tick() is called from outside: so the tests run it with a clock of their own (k2/net.mjs)
// The messages travel over a WebSocket. That is one part, open(url): anything with send(text), close() and the four on… does it as well
export const HOME='';   // where the rooms are online, wss://…workers.dev. empty: nowhere yet, and the page offers no race. nor does it on a page that is not the game's own: the rooms would not let it in (room/worker.js)
const LOCAL=/^(localhost|127\.0\.0\.1)$/,OURS=/^low-sun[a-z0-9-]*\.vercel\.app$/;
// on one's own computer the rooms are there too (npx wrangler dev, in room/). ?rooms=home asks those online
export const rooms=(at=location,Q=new URLSearchParams(at.search))=>LOCAL.test(at.hostname)&&Q.get('rooms')!=='home'?`ws://${at.hostname}:${/^\d+$/.test(Q.get('rooms')||'')?Q.get('rooms'):8787}`:LOCAL.test(at.hostname)||OURS.test(at.hostname)?HOME:'';
// the name of a room: six letters and numbers, without those that are taken for one another
const SIGNS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';export const CODE=/^[A-HJKMNP-Z2-9]{6}$/;
export const fresh=(n=6)=>Array.from(crypto.getRandomValues(new Uint32Array(n)),x=>SIGNS[x%SIGNS.length]).join('');
const WAITS=[300,700,1500,3000],PINGS=12;
export class Net{
  // hello(): what is said on coming in, {key,new,road,light,riders}. hears(m): gets every message but those of the clock
  constructor({url,hello,hears,open=u=>new WebSocket(u),now=()=>performance.now()}){Object.assign(this,{url,hello,hears,open,clock:now,tries:0,next:0,trips:[],asked:-1e9,base:null,ws:null,on:false,shut:false,since:now(),got:0,fast:0});this.connect()}
  connect(){this.next=Infinity;let ws;const t0=this.clock();try{ws=this.ws=this.open(this.url)}catch(e){this.again();return}this.began=t0;
    ws.onopen=()=>{if(this.ws!==ws)return;this.on=true;this.got=this.clock();this.trips=[];this.asked=-1e9;this.fast=6;this.send('hi',this.hello());this.tick()};
    ws.onmessage=e=>{if(this.ws!==ws)return;this.got=this.clock();let m;try{m=JSON.parse(e.data)}catch(x){return}if(!Array.isArray(m))return;if(m[0]==='p')this.trip(m);else{if(m[0]==='room')this.tries=0;this.hears(m)}};
    ws.onclose=e=>{if(this.ws!==ws)return;this.on=false;this.ws=null;if(e?.code===4001){this.shut=true;this.hears(['no','elsewhere'])}else this.again()};ws.onerror=()=>{}}
  again(){if(this.shut)return;this.next=this.clock()+WAITS[Math.min(this.tries++,WAITS.length-1)];if(this.tries===3)this.hears(['no','line'])}
  send(...m){if(!this.on||this.ws?.readyState>1)return false;try{this.ws.send(JSON.stringify(m));return true}catch(e){return false}}
  close(){if(this.shut)return;this.send('bye');this.shut=true;this.on=false;const ws=this.ws;this.ws=null;try{ws?.close(1000)}catch(e){}}
  // the other clock: of the last messages there and back the quickest tells best. racing: asks more often
  trip([,t0,at]){const t=this.clock();this.trips.push({way:t-t0,off:at-(t0+t)/2});if(this.trips.length>PINGS)this.trips.shift();const b=this.trips.reduce((a,b)=>b.way<a.way?b:a);this.base=b.off;this.way=b.way;if(this.fast>0){this.fast--;this.asked=-1e9;this.tick()}}
  get now(){return this.base===null?null:this.clock()+this.base}
  tick(racing=this.racing){const t=this.clock();if(this.shut)return;if(t>=this.next){this.connect();return}
    if(!this.on){if(this.ws&&t-this.began>8000){const ws=this.ws;this.ws=null;try{ws.close()}catch(e){}this.again()}return}
    // a line that has said nothing for so long is dead, even if nobody has said so
    if(t-this.got>(racing?6000:40000)){const ws=this.ws;this.on=false;this.ws=null;try{ws.close()}catch(e){}this.again();return}
    if(t-this.asked>=(racing?1500:15000)){this.asked=t;this.send('p',t)}}
}
// ---------- a rider in eleven numbers: place along the road and across it, speed ahead and across, how far he is folded up, how deep in a slide, KEYS and the like as bits, where he steers, how he sways and to which side, his falls
export const SLIDE=1,TUCK=2,DOWN=4,HOME_=8,SELF=16,ASIDE=32;
const lim=(x,a,b)=>Number.isFinite(x)?Math.min(b,Math.max(a,x)):Math.max(a,Math.min(b,0)),cut=(x,n)=>+x.toFixed(n);
export const pack=(q,x,b)=>[cut(lim(q.s,-50,3e4),3),cut(lim(q.u,-400,400),3),cut(lim(q.v,0,90),3),cut(lim(q.vu,-60,60),3),cut(lim(q.tuck,0,1),2),cut(lim(q.slideW,0,1),2),(b&3)|(q.crash?DOWN:0)|(q.done?HOME_:0)|(q.mine?SELF:0)|(q.aside_?ASIDE:0),cut(lim(x,-1,1),2),cut(lim(q.swayed,0,2),2),Math.sign(q.sway?.o||0),Math.min(999,q.falls||0)];
export const packCar=q=>[q.id,cut(q.s,2),cut(q.v,2),(q.stop?1:0)|(q.dir<0?2:0)|(q.wild?4:0)|(q.parked?8:0),q.tint??-1];
