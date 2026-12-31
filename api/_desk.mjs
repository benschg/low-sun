// What becomes of a report from a player (site/report.js): it is checked once more and written down. The same fault again only counts up, and of each the first and the latest few reports are kept. Nothing says who sent it, and after 90 days nothing of it is left
// sql(text,values) answers with the rows: so the tests can ask another database. The tables are made by k2/reportdb.mjs
import {clean,same,title} from '../site/told.mjs';
export const DAYS=90,MOST=300,KEEP=8;   // MOST: reports a day, from everybody together. KEEP: reports of one fault
const YOUNG=`(select coalesce(jsonb_agg(x order by x->>'at'),'[]'::jsonb) from jsonb_array_elements(reports.samples) x where (x->>'at')::timestamptz>now()-interval '${DAYS} days')`;
export const TABLES=[`create table if not exists reports(mark text primary key,title text not null,n integer not null default 1,first timestamptz not null default now(),last timestamptz not null default now(),samples jsonb not null,state text not null default 'new',issue integer)`,
  `create table if not exists report_days(day date primary key,n integer not null)`];
// what is older than it may be. a fault that is still reported stays, without its old reports
export const sweep=async sql=>{await sql(`delete from reports where last<now()-interval '${DAYS} days'`);await sql(`update reports set samples=${YOUNG} where exists(select 1 from jsonb_array_elements(samples) x where (x->>'at')::timestamptz<=now()-interval '${DAYS} days')`);await sql(`delete from report_days where day<current_date-7`)};
// state: new, issue: one was made of it, done: repaired, again: it came back after that
export const take=async(sql,raw)=>{const r=clean(raw);if(!r)return 400;
  const[{n}]=await sql(`insert into report_days(day,n) values(current_date,1) on conflict(day) do update set n=report_days.n+1 returning n`);if(n>MOST)return 429;
  await sql(`insert into reports(mark,title,samples) values($1,$2,jsonb_build_array($3::jsonb||jsonb_build_object('at',now()))) on conflict(mark) do update set n=reports.n+1,last=now(),state=case when reports.state='done' then 'again' else reports.state end,
    samples=(select case when jsonb_array_length(y)>=${KEEP} then y-1 else y end from (select ${YOUNG} y) q)||excluded.samples`,[same(r).slice(0,300),title(r).slice(0,200),JSON.stringify(r)]);return 201};
