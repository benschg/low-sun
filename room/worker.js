// The room server on Cloudflare: wss://…/room/CODE is one room, and each room is an object of its own (Durable Object) that all who have the link are connected to. What happens in a room stands in room.js
// A room in which nobody rides sleeps, and costs nothing: its state is written down, and who is on which line is kept with the line
import {DurableObject} from 'cloudflare:workers';
import {Room} from './room.js';
// only the game may ask: where it is online, and on one's own computer
const OURS=/^(https:\/\/low-sun[a-z0-9-]*\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const EMPTY=600000;   // so long an empty room is kept, in milliseconds
export class Rooms extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.lines=new Map();ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.','.'));
    ctx.blockConcurrencyWhile(async()=>{this.open(await ctx.storage.get('room'));
      for(const ws of ctx.getWebSockets()){const l=this.line(ws);l.seat=ws.deserializeAttachment()?.seat??-1;this.room.links.add(l)}})}
  open(was){this.room=new Room({now:()=>Date.now(),after:(ms,f)=>setTimeout(f,ms),keep:s=>this.ctx.storage.put('room',s),wake:at=>this.wake(at)},was)}
  line(ws){let l=this.lines.get(ws);if(!l){let seat=-1;l={say:t=>{try{ws.send(t)}catch(e){}},shut:(c,w)=>{try{ws.close(c,w)}catch(e){}},get seat(){return seat},set seat(v){if(v!==seat){seat=v;ws.serializeAttachment({seat:v})}}};this.lines.set(ws,l)}return l}
  async wake(at){const had=await this.ctx.storage.getAlarm();if(had===null||at<had)await this.ctx.storage.setAlarm(at)}
  // since when nobody has been here is written down as well: until the time is up this object will have been put away
  async alarm(){const{storage}=this.ctx;if(this.room.tick())return;const t=Date.now(),since=await storage.get('empty');if(since&&t-since>=EMPTY-1000){await storage.deleteAll();this.open();return}if(!since)await storage.put('empty',t);await this.wake((since||t)+EMPTY)}
  async fetch(){const[mine,theirs]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(theirs);await this.ctx.storage.delete('empty');this.room.enter(this.line(theirs));return new Response(null,{status:101,webSocket:mine})}
  webSocketMessage(ws,text){this.room.hear(this.line(ws),text)}
  off(ws){const l=this.line(ws);this.lines.delete(ws);this.room.left(l)}
  webSocketClose(ws,code){try{ws.close(code===1006||code===1005?1000:code)}catch(e){}this.off(ws)}
  webSocketError(ws){this.off(ws)}
}
export default{async fetch(q,env){const u=new URL(q.url),m=/^\/room\/([A-HJKMNP-Z2-9]{6})$/.exec(u.pathname),no=(s,t)=>new Response(t,{status:s});if(!m)return no(u.pathname==='/'?200:404,'The rooms of Low Sun');
  if(q.headers.get('Upgrade')!=='websocket')return no(426,'Only for the game');if(!OURS.test(q.headers.get('Origin')||''))return no(403,'Only for the game');
  // nobody tries out one code after another
  if(env.DOOR&&!(await env.DOOR.limit({key:q.headers.get('CF-Connecting-IP')||'-'})).success)return no(429,'Too often');
  return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(q)}};
