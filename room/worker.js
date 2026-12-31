// The room server on Cloudflare: wss://…/room/CODE is one room, and each room is an object of its own (Durable Object) that all who have the link are connected to. What happens in a room stands in room.js
// A room in which nobody rides sleeps, and costs nothing: its state is written down, and who is on which line is kept with the line
import {DurableObject} from 'cloudflare:workers';
import {Room} from './room.js';import {Reports} from './reports.js';
// only the game may ask: where it is online, and on one's own computer
const OURS=/^(https:\/\/low-sun[a-z0-9-]*\.vercel\.app|https:\/\/low-sun\.arthurfaehndrich\.ch|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const EMPTY=600000;   // so long an empty room is kept, in milliseconds
export class Rooms extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.lines=new Map();ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.','.'));
    ctx.blockConcurrencyWhile(async()=>{this.open(await ctx.storage.get('room'));
      for(const ws of ctx.getWebSockets())this.room.links.add(this.line(ws));this.room.woke()})}
  open(was){this.room=new Room({now:()=>Date.now(),after:(ms,f)=>setTimeout(f,ms),keep:s=>this.ctx.storage.put('room',s),wake:at=>this.wake(at)},was)}
  // which seat a line has, and when it was last heard, is kept with it: that is all that is left of it after a sleep
  line(ws){let l=this.lines.get(ws);if(!l){let{seat=-1,at}=ws.deserializeAttachment()||{},kept=at||0;const keep=()=>{kept=at||0;try{ws.serializeAttachment({seat,at})}catch(e){}};l={say:t=>{try{ws.send(t)}catch(e){}},shut:(c,w)=>{try{ws.close(c,w)}catch(e){}},get seat(){return seat},set seat(v){if(v!==seat){seat=v;keep()}},get at(){return at},set at(v){at=v;if(v-kept>5000)keep()}};this.lines.set(ws,l)}return l}
  // there is one alarm only, so the earliest counts. one after the other, or two at once would both find none
  wake(at){return this.set=(this.set||Promise.resolve()).catch(()=>{}).then(async()=>{const had=await this.ctx.storage.getAlarm();if(had===null||at<had)await this.ctx.storage.setAlarm(at)})}
  // since when nobody has been here is written down as well: until the time is up this object will have been put away
  async alarm(){const{storage}=this.ctx;if(this.room.tick())return this.set;const t=Date.now(),since=await storage.get('empty');if(since&&t-since>=EMPTY-1000){await storage.deleteAll();this.open();return}if(!since)await storage.put('empty',t);await this.wake((since||t)+EMPTY)}
  async fetch(){const[mine,theirs]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(theirs);await this.ctx.storage.delete('empty');this.room.enter(this.line(theirs));return new Response(null,{status:101,webSocket:mine})}
  webSocketMessage(ws,text){this.room.hear(this.line(ws),text);return this.set}
  off(ws){const l=this.line(ws);this.lines.delete(ws);this.room.left(l);return this.set}
  webSocketClose(ws,code){try{ws.close(code===1006||code===1005?1000:code)}catch(e){}return this.off(ws)}
  webSocketError(ws){return this.off(ws)}
}
// one object for all reports (reports.js): it knows which fault has which issue. GITHUB_TOKEN is a secret (npx wrangler secret put GITHUB_TOKEN); without it nothing is taken
export class Desk extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.reports=new Reports({keep:ctx.storage,ask:(...a)=>fetch(...a),repo:env.REPO,token:env.GITHUB_TOKEN,...(env.GITHUB_API?{api:env.GITHUB_API}:{})})}
  take(raw){return this.reports.take(raw).catch(e=>{console.error(e.message);return{status:502}})}
}
const report=async(q,env)=>{const from=q.headers.get('Origin')||'',say=(status,o={})=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json','access-control-allow-origin':OURS.test(from)?from:'null',vary:'Origin'}});
  if(q.method!=='POST')return say(405);if(!OURS.test(from))return say(403);if(env.POST&&!(await env.POST.limit({key:q.headers.get('CF-Connecting-IP')||'-'})).success)return say(429);
  if(+(q.headers.get('content-length')||1e9)>8000)return say(413);let raw;try{const t=await q.text();if(t.length>8000)return say(413);raw=JSON.parse(t)}catch(e){return say(400)}
  const{status,...o}=await env.DESK.get(env.DESK.idFromName('desk')).take(raw);return say(status,o)};
export default{async fetch(q,env){const u=new URL(q.url);if(u.pathname==='/report')return report(q,env);const m=/^\/room\/([A-HJKMNP-Z2-9]{6})$/.exec(u.pathname),no=(s,t)=>new Response(t,{status:s});if(!m)return no(u.pathname==='/'?200:404,'The rooms of Low Sun');
  if(q.headers.get('Upgrade')!=='websocket')return no(426,'Only for the game');if(!OURS.test(q.headers.get('Origin')||''))return no(403,'Only for the game');
  // nobody tries out one code after another
  if(env.DOOR&&!(await env.DOOR.limit({key:q.headers.get('CF-Connecting-IP')||'-'})).success)return no(429,'Too often');
  return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(q)}};
