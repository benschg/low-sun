// What a report of something that went wrong consists of. The page makes one (report.js), the server checks it once more and writes it down (api/). Knows neither page nor server. It is called .mjs for the server's sake
// Anybody can send anything here, and later an issue on GitHub may quote it: so only what stands in FORM gets through, short and without signs that mean something to GitHub. Nothing in it says who somebody is
const text=n=>v=>typeof v==='string'?v.replace(/https?:\/\/[^\s)]*\/([^\s/)]*)/g,'$1').replace(/[^\x20-\x7e\n]/g,'').replace(/[`<>@]/g,'').slice(0,n)||undefined:undefined,num=(a,b,d=0)=>v=>Number.isFinite(v)?+Math.min(b,Math.max(a,v)).toFixed(d):undefined,word=v=>typeof v==='string'&&/^[a-z0-9-]{1,20}$/i.test(v)?v:undefined,yes=v=>v===true||undefined;
// kind: error: there was a message. broke: the page was gone in the middle of it, without a word. stuck: somebody left while it did not go on
export const KINDS={error:'stopped with a message',broke:'the page was closed by the browser',stuck:'it did not go on'};
const FORM={kind:v=>typeof v==='string'&&Object.hasOwn(KINDS,v)?v:undefined,message:text(1500),stage:text(40),version:word,road:word,light:word,players:num(1,16),bots:num(0,16),
  seconds:num(0,86400),   // since the page was opened
  metres:num(0,50000),still:num(0,86400),fps:num(0,500),   // how far down the road, for how long no picture had come, pictures a second
  made:num(0,999),asked:num(0,999),   // programs for the graphics card: how many were there, of how many (turns.js)
  again:num(0,99),   // how often in a row
  browser:text(260),card:text(120),screen:text(40),lite:yes,cores:num(1,512),memory:num(0,1024,2)};
export const clean=o=>{if(!o||typeof o!=='object')return null;const r={};for(const[k,f]of Object.entries(FORM)){const v=f(o[k]);if(v!==undefined)r[k]=v}return r.kind&&(r.kind!=='error'||r.message)?r:null};
export const family=(b='')=>(/iPhone|iPad/.test(b)?'iPhone or iPad':/Android/.test(b)?'Android':/Macintosh/.test(b)?'Mac':/Windows/.test(b)?'Windows':/Linux|CrOS/.test(b)?'Linux':'other')+', '+(/Firefox|FxiOS/.test(b)?'Firefox':/Edg/.test(b)?'Edge':/Chrome|CriOS/.test(b)?'Chrome':/Safari|AppleWebKit/.test(b)?'Safari':'other browser');
const first=r=>(r.message||'').split('\n').map(l=>l.trim()).filter(l=>l&&!/^The graphics card reported a problem/.test(l))[0]||'';
// two reports with the same mark are about the same fault: numbers do not count
export const same=r=>[r.kind,family(r.browser),r.kind==='error'?first(r).replace(/\d+(\.\d+)*/g,'#').slice(0,120):r.stage||''].join(' | ').toLowerCase();
export const title=r=>`${family(r.browser)}: ${r.kind==='error'?first(r).replace(/[^\w .,:'()/-]/g,' ').replace(/\s+/g,' ').slice(0,90):`${KINDS[r.kind]}${r.stage?` (${r.stage.replace(/[^\w ]/g,'')})`:''}`}`;
export const lines=r=>Object.entries(r).map(([k,v])=>`${k}: ${String(v).replace(/\n/g,'\n  ')}`).join('\n');
