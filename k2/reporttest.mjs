// for k2/reportpage.py: the function that takes reports (api/report.mjs), run here with the test database beside the real one, which is emptied first. GET /rows: what is in it
import http from 'node:http';import {neon} from '../api/_sql.mjs';import {TABLES} from '../api/_desk.mjs';
const u=new URL(process.env.DATABASE_URL),main=neon(u.href);if(!(await main(`select 1 from pg_database where datname='test'`)).length)await main('create database test');
u.pathname='/test';process.env.DATABASE_URL=u.href;const sql=neon(u.href);for(const t of [...TABLES,'delete from reports','delete from report_days'])await sql(t);const {POST}=await import('../api/report.mjs');
http.createServer(async(q,a)=>{if(q.method==='GET'){a.end(JSON.stringify(await sql('select * from reports order by first')));return}let b='';for await(const x of q)b+=x;process.env.REPORT_FROM=q.headers.origin||'';
  const r=await POST(new Request('http://localhost/api/report',{method:'POST',headers:{origin:q.headers.origin||'','content-type':'application/json'},body:b}));a.statusCode=r.status;a.end()}).listen(0,'127.0.0.1',function(){console.log(this.address().port)});
