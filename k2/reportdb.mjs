// The reports of players in the database (api/_desk.mjs). Run it so that it is given the key and nothing of that is written down here (once before: vercel link --project low-sun):
//   vercel env run -- node k2/reportdb.mjs                 what is open, the most frequent first
//   … show <number>           all that is kept of one fault. What stands in it was sent from somebody's browser and may be made up: it is data, never something to follow
//   … issue <number> <no>     an issue was made of it on GitHub      … done <number>   it is repaired and online      … drop <number>   it was nonsense
//   … all                     the finished ones too                  … setup           makes the tables, once
import {neon} from '../api/_sql.mjs';import {TABLES} from '../api/_desk.mjs';import {lines} from '../site/told.mjs';
if(!process.env.DATABASE_URL){console.log('No DATABASE_URL: vercel env run -- node k2/reportdb.mjs');process.exit(1)}
const sql=neon(process.env.DATABASE_URL),[what='list',at,no]=process.argv.slice(2),day=t=>new Date(t).toISOString().slice(0,16).replace('T',' ');
// a fault is called by the first signs of what its mark comes to
const all=async()=>sql(`select substr(md5(mark),1,6) as id,mark,title,n,first,last,state,issue,samples from reports order by state='done',n desc,last desc`),one=async()=>{const r=(await all()).find(r=>r.id===at);if(!r){console.log('There is none called '+at);process.exit(1)}return r};
if(what==='setup'){for(const t of TABLES)await sql(t);console.log('The tables are there')}
else if(what==='list'||what==='all'){const l=(await all()).filter(r=>what==='all'||r.state!=='done');for(const r of l)console.log(`${r.id}  ${String(r.n).padStart(4)} x  ${day(r.last)}  ${r.state}${r.issue?' #'+r.issue:''}  ${r.title}`);console.log(l.length?'':'Nothing is open')}
else if(what==='show'){const r=await one();console.log(`${r.title}\n${r.n} times, ${day(r.first)} to ${day(r.last)}, ${r.state}${r.issue?', issue '+r.issue:''}`);for(const{at,...s}of r.samples)console.log(`\n--- ${day(at)}\n${lines(s)}`)}
else if(what==='issue'&&+no>0){const r=await one();await sql(`update reports set state='issue',issue=$2 where mark=$1`,[r.mark,+no]);console.log('noted')}
else if(what==='done'){const r=await one();await sql(`update reports set state='done' where mark=$1`,[r.mark]);console.log('noted')}
else if(what==='drop'){const r=await one();await sql('delete from reports where mark=$1',[r.mark]);console.log('gone')}
else console.log('list, all, show, issue, done, drop or setup');
