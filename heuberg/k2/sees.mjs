// How far one sees along the lane of the Heuberge, for the buses of the winter (site/rush.js): they never drive faster than they can stop within that. From real/sight.json (every 5 m, without the gaps behind a tree) into site/run-heusnow-bus.js, one letter for each 5 m
//   node heuberg/k2/sees.mjs
import{readFileSync,writeFileSync}from'fs';
const V=JSON.parse(readFileSync(new URL('../real/sight.json',import.meta.url))),ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',N=11400,{min,round}=Math;
const sees=(s,d)=>{if(d<=5)return true;const r=V.own[round((s-V.start)/V.step)];return!!r&&r[min(r.length,round(d/V.step))-1]==='1'};
let down='',up='';for(let s=0;s<N;s+=5){let d=5;while(d<315&&sees(s,d+5))d+=5;down+=ABC[d/5];d=5;while(d<315&&s-d-5>0&&sees(s-d-5,d+5))d+=5;up+=ABC[d/5]}
// the places: not where, from 45 m before to 15 m behind, a right-hand bend is tighter than 90 m, nor within 25 m of any bend tighter than 18 m: there one is carried over to the left, where the bus is
const S=new URL('../../site/',import.meta.url).href,W=await import(S+'world.js');W.use((await import(S+'run-heuberg.js')).default);const P=new W.Path(),K=Float32Array.from({length:N},(_,s)=>P.at(s).k),at=s=>K[min(N-1,s)];
const ok=s=>{let r=0,k=0;for(let a=-45;a<=15;a++)r=Math.max(r,at(s+a));for(let a=-25;a<=25;a++)k=Math.max(k,Math.abs(at(s+a)));return r<1/90&&k<1/18},l=[];
for(let s=140;s<11040;){if(!ok(s)){s++;continue}const b=s;while(s<11040&&ok(s))s++;if(s-b>=8)l.push([b,s-1])}
writeFileSync(new URL('../../site/run-heusnow-bus.js',import.meta.url),`// The buses on the lane of the Fideriser Heuberge (rush.js), made by heuberg/k2/sees.mjs
// MEET: from where to where one comes up to meet a rider. UP, DOWN: how far one sees up the road and down it, a letter for every 5 m from metre 0, each step of the alphabet 5 m more
export default{MEET:${JSON.stringify(l)},\n  UP:'${up}',\n  DOWN:'${down}'};\n`);
console.log(l.length,'places',l.reduce((a,x)=>a+x[1]-x[0]+1,0),'m',l.slice(0,5).join(' '),l.at(-1));
