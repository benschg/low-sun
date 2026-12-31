// When something goes wrong: notices it, asks whether a report may be sent, and sends it if so. Nothing leaves the device before somebody has pressed Send, and what would be sent can be read before. It becomes a public issue on GitHub (room/reports.js), what may stand in it says told.js
// A page that the browser closes, as phones do when memory runs short, cannot say anything any more. So each page leaves a trace: every second it notes where it is. Whoever leaves takes it along; if it is still there the next time, and no other page holds it, that page came to a sudden end
import {clean,lines} from './told.js';import {rooms} from './net.js';import {turns} from './turns.js';import {LITE} from './lite.js';
const Q=new URLSearchParams([location.search,location.hash].map(t=>t.slice(1)).join('&')),ASK='low-sun-reports',TRACE='low-sun-trace-',AGAIN='low-sun-broke',kept=(s,k)=>{try{return s.getItem(k)}catch(e){return null}},keep=(s,k,v)=>{try{v===null?s.removeItem(k):s.setItem(k,v)}catch(e){}};
// where reports go: to the rooms (net.js). a page that is not the game's own has nowhere to send them and does not ask
const to=()=>rooms().replace(/^ws/,'http'),STEERED=Q.has('step')||Q.has('slow')||Q.get('report')==='0';
export const asks=()=>kept(localStorage,ASK)!=='no',ask=on=>keep(localStorage,ASK,on?null:'no');
export const able=()=>!!to()&&!STEERED;
// LONG: s without a picture after which a ride counts as stuck. SLOW: s of loading after which somebody who leaves has probably given up
const LONG=8,SLOW=90,t0=performance.now(),id=Math.random().toString(36).slice(2,10),now=()=>(performance.now()-t0)/1e3;
let about=()=>({}),card='',pictures=0,fps=0,still=0,looked=now(),open=false,told=0,last='';
// what main.js knows of the ride: {road,light,players,bots}
export const riding=f=>about=f,onCard=t=>card=String(t).trim();
const stage=()=>{const l=window.LOAD?.at(-1)?.[0];return window.RIDE&&l==='done'?'riding':l||'start screen'},metres=()=>{const r=window.RIDE;return r?.g?.s??r?.race?.all?.[0]?.s};
const state=()=>({...about(),stage:stage(),version:document.querySelector('meta[name=version]')?.content,seconds:now(),metres:metres(),still:still>2?still:undefined,fps,made:turns.done||undefined,asked:turns.asked||undefined,browser:navigator.userAgent,card,screen:`${innerWidth}x${innerHeight} at ${devicePixelRatio}`,lite:LITE||undefined,cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory});
const count=()=>{pictures++;still=0;requestAnimationFrame(count)};
const note=()=>{const t=now(),d=t-looked;looked=t;if(document.hidden){pictures=0;still=0}else{fps=pictures/d;still=pictures?0:still+d;pictures=0}keep(localStorage,TRACE+id,JSON.stringify({...state(),hidden:document.hidden||undefined,at:Date.now()}))};
// whether whoever leaves now does so because it did not go on
const stuck=()=>{const s=stage();return s==='riding'?still>LONG:s!=='start screen'&&now()>SLOW};
const leave=()=>{clearInterval(clock);clock=0;if(!told&&stuck()){note();const l=JSON.parse(kept(localStorage,TRACE+id)||'{}');keep(localStorage,TRACE+id,JSON.stringify({...l,left:true}))}else keep(localStorage,TRACE+id,null)};let clock=0;
// pages that are still open hold a lock with their name. where there are no locks a trace counts as left behind when nothing was added to it for 10 s
const alive=async()=>{try{return new Set((await navigator.locks.query()).held.map(l=>l.name))}catch(e){return null}};
const remains=async()=>{const held=await alive(),l=[];let k=[];try{k=Object.keys(localStorage).filter(k=>k.startsWith(TRACE)&&k!==TRACE+id)}catch(e){}
  for(const q of k){let r;try{r=JSON.parse(kept(localStorage,q))}catch(e){}if(r&&(held?held.has(q):Date.now()-r.at<1e4))continue;keep(localStorage,q,null);if(r&&!r.hidden&&Date.now()-r.at<7*864e5)l.push(r)}   // hidden: phones put away pages that nobody looks at, that is no fault
  return l.sort((a,b)=>b.at-a.at)[0]};
const send=async r=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{const a=await fetch(to()+'/report',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify(r),signal:c.signal});return a.ok?await a.json():{status:a.status}}catch(e){return{status:0}}finally{clearTimeout(t)}};
const SAY={error:'Something went wrong',broke:'The game was cut off last time',stuck:'The game got stuck last time'};
const show=async raw=>{const r=clean(raw);if(!r||open||!able()||!asks())return;open=true;const{sheet}=await import('./panels.js'),el=(t,x,p,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;if(t==='button')e.type='button';p?.append(e);return e};
  const s=sheet(SAY[r.kind],()=>open=false,{first:()=>no}),no=s.end.querySelector('button');no.textContent='Not now';s.e.classList.add('report');
  el('p','May a report be sent, so that it can be repaired? It goes to a public list on GitHub that anybody can read. It holds what stands below and nothing else: no name, no location, no picture.',s.main);
  el('pre',lines(r),s.main).tabIndex=0;const yes=el('button','Send',null,'yes'),never=el('button','Do not ask again');s.end.prepend(yes);s.end.append(never);const more=el('p','',s.main);more.setAttribute('role','status');
  never.onclick=()=>{ask(false);s.close()};
  yes.onclick=async()=>{yes.disabled=true;more.textContent='Sending';const a=await send(r);if(a.url&&/^https:\/\/github\.com\//.test(a.url)){more.textContent='Thank you. It is ';const l=el('a',`number ${a.no}`,more);l.href=a.url;l.target='_blank';l.rel='noopener';yes.remove();never.remove();no.textContent='Close';no.focus()}
    else{more.textContent=a.status===429?'There are many reports just now. Please try again later':'It could not be sent';yes.disabled=false}};s.go()};
// what cannot be helped by anybody here: a browser without WebGPU, a line that is down
const NOT=/needs a browser with WebGPU|No graphics adapter|Load failed|Failed to fetch|NetworkError|AbortError/i;
// something stands on the screen that says what went wrong. several messages in a row are usually about one fault, so it waits a moment and takes them all
let wait=0;export const failed=message=>{const m=String(message);if(NOT.test(m)){told=1;return}if(m===last)return;last=m;clearTimeout(wait);if(told)return;wait=setTimeout(()=>{told=1;show({...state(),kind:'error',message:last})},1200)};
// what nobody caught. index.html loads this file by itself and before main.js, so it also hears when that one does not get going. while somebody rides a single slip is no reason to stand in the way: only one that comes again and again
let slips=0;addEventListener('error',e=>{const s=e.target?.tagName==='SCRIPT',own=s?e.target.src:e.filename;if(!own?.startsWith(location.origin))return;if(stage()==='riding'&&++slips<30)return;failed(s?`did not load: ${own}`:`${e.message} (${own.split('/').pop()}:${e.lineno})`)},true);
// up(): whether the start screen is there. what is asked about the last time waits for it
export const begin=async up=>{if(!able())return;try{navigator.locks?.request(TRACE+id,()=>new Promise(()=>{})).catch(()=>{})}catch(e){}
  const was=await remains();requestAnimationFrame(count);note();clock=setInterval(note,1000);addEventListener('pagehide',leave);addEventListener('pageshow',e=>{if(e.persisted&&!clock)clock=setInterval(note,1000)});document.addEventListener('visibilitychange',()=>clock&&note());
  if(!was)return;for(let i=0;i<50&&!up();i++)await new Promise(f=>setTimeout(f,100));const n=was.left?0:+(kept(localStorage,AGAIN)||0)+1;keep(localStorage,AGAIN,n||null);show({...was,kind:was.left?'stuck':'broke',again:n>1?n:undefined})};
