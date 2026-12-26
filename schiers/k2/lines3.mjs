// The Küblis line of the start screen: north is up, as high as the mountain road beside it, and close beside it. node lines3.mjs [write]
import fs from 'fs';import * as W from '/home/claude/schiers/site/world.js';import {toEN} from './land.mjs';
const run=(await import('/home/claude/schiers/site/run-kueblis.js')).default,F='/home/claude/schiers/site/lines.js',L=(await import(F)).default;W.use(run);const P=new W.Path(),STEP=10,n=Math.floor((P.len-1)/STEP),A=Array.from({length:n+1},(_,i)=>{const p=P.at(i*STEP),[e,N]=toEN(p.x,p.y);return[e,-N]});
const col=k=>A.map(p=>p[k]),lo=[0,1].map(k=>Math.min(...col(k))),hi=[0,1].map(k=>Math.max(...col(k))),k=1000/(hi[1]-lo[1]);console.log('metres',hi.map((v,i)=>(v-lo[i]).toFixed(0)),'units a metre',k.toFixed(4));
const Q=A.map(([x,y])=>[(x-lo[0])*k,(y-lo[1])*k]),M=L.filter(l=>!l.apart).flatMap(l=>{const v=l.line.split(' ').map(Number),o=[];for(let i=0;i<v.length;i+=2)o.push([v[i],v[i+1]]);return o});
// as near as the two may come to each other: room for a name between them
const GAP=+(process.env.GAP||150);let off=-1e9;for(const[a,b]of M)for(const[x,y]of Q)if(Math.abs(y-b)<70)off=Math.max(off,a+GAP-x);const O=Q.map(([x,y])=>[x+off,y]);const wide=Math.ceil(Math.max(...O.map(p=>p[0]),...M.map(p=>p[0])));
const s0=run.START[0],s1=W.FINISH,z=s=>P.at(s).z,at=s=>Math.round(s/STEP);
const near=(E,N)=>{let b=[1e9];for(let s=0;s<P.len;s+=5){const p=P.at(s),[e,n]=toEN(p.x,p.y),d=Math.hypot(e-E,n-N);if(d<b[0])b=[d,s]}return b};
console.log('wide',wide,'offset',off.toFixed(0),'width of Küblis',((hi[0]-lo[0])*k).toFixed(0),'points',O.length);
for(const s of[75,1000,2026,3000,3500,4000,4500,5000,5500,6000,6500,7000,7500,8000,8500,9000,9500]){const p=P.at(s),[e,N]=toEN(p.x,p.y);console.log(s,e.toFixed(0),N.toFixed(0),(p.z+690).toFixed(0),O[at(s)].map(v=>v.toFixed(0)).join())}
if(process.argv[2]){const stops=JSON.parse(process.argv[2]).map(([t,s])=>[t,at(s)]);let t=fs.readFileSync(F,'utf8');const r=/\{"name":"kueblis"[^}]*\}/,o={name:'kueblis',apart:true,from:at(s0),to:at(s1),km:+((s1-s0)/1000).toFixed(1),down:Math.round((z(s0)-z(s1))/10)*10,stops,line:O.flat().map(v=>+v.toFixed(1)).join(' ')};t=t.replace(r,()=>JSON.stringify(o)).replace(/export const WIDE=\d+;/,`export const WIDE=${wide};`);fs.writeFileSync(F,t);console.log('written',t.length,o.from,o.to,o.km,o.down)}
