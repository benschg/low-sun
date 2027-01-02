// The one thing the game has on a server at Vercel. POST: takes a report from a player. GET: throws away what is too old, called once a day (crons in vercel.json); it says nothing, so anybody may call it
import {take,sweep} from './_desk.mjs';import {neon} from './_sql.mjs';
const OURS=/^https:\/\/(low-sun[a-z0-9-]*\.vercel\.app|low-sun\.arthurfaehndrich\.ch)$/,LONG=8000,say=status=>new Response(null,{status,headers:{'cache-control':'no-store'}});
// nobody sends more than a few in a minute. only this instance knows it and for no longer than that: addresses are written down nowhere
const doors=new Map(),often=who=>{const t=Date.now();for(const[k,l]of doors)if(t-l.at(-1)>6e4)doors.delete(k);const l=(doors.get(who)||[]).filter(q=>t-q<6e4);if(l.length>=4)return true;doors.set(who,[...l,t]);return false};
const ask=()=>process.env.DATABASE_URL&&neon(process.env.DATABASE_URL);
export const POST=async q=>{const from=q.headers.get('origin')||'';if(!OURS.test(from)&&!(process.env.REPORT_FROM&&from===process.env.REPORT_FROM))return say(403);if(often(q.headers.get('x-real-ip')||'-'))return say(429);
  if(+(q.headers.get('content-length')||0)>LONG)return say(413);let raw;try{const t=await q.text();if(t.length>LONG)return say(413);raw=JSON.parse(t)}catch(e){return say(400)}
  const sql=ask();if(!sql)return say(503);try{return say(await take(sql,raw))}catch(e){console.error(e.message);return say(502)}};
export const GET=async()=>{const sql=ask();if(!sql)return say(503);try{await sweep(sql);return say(204)}catch(e){console.error(e.message);return say(502)}};
