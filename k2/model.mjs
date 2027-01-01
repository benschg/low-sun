// The mountains of the start screen, first part: the roads as they are ridden, from START to FINISH, in the frame of their mountain, with their facts. Everything goes into k2/model/, which git leaves alone; model.py makes the files of the game from it
// node k2/model.mjs, then .venv/bin/python k2/model.py [mountain ...]: with names only those are made anew, the others stay as they are in site/mountains.js. node k2/model.mjs short, then k2/model.py short: only the short rides (parts.js), the rides in winter, what a mountain is called then, and what is only tried out (trial in roads.js) are made anew, everything else stays. a further road is one more line in MOUNTAINS, once its run file is there
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),OUT=ROOT+'k2/model/',D=Math.PI/180;fs.mkdirSync(OUT,{recursive:true});
// frame: from the world of the roads into that of the mountain: x east, y north, z above the sea.
// the real one: Swiss grid less 2775000 and 1201000 (HANDOFF.md, schiers/HANDOFF.md section 4).
const c1=Math.cos(119*D),s1=Math.sin(119*D);
// the world of the Heuberge is turned by 63 degrees round 2775000 and 1196250 (heuberg/HANDOFF.md, section 3)
const c3=Math.cos(63*D),s3=Math.sin(63*D),heu=(x,y,z)=>[x*c3-y*s3,x*s3+y*c3-4750,z+690];
// the Albula: the world of its southern side lies round 2787000 and 1162000, that of its northern one round 2778000 and 1166000
const laPunt=(x,y,z)=>[12000+x*c1-y*s1,-39000+x*s1+y*c1,z+690],filisur=(x,y,z)=>[3000+x*c1-y*s1,-35000+x*s1+y*c1,z+690];
const real=(x,y,z)=>[1115.86038391+x*c1-y*s1,-515.63898931+y*c1+x*s1,z+690];
// winter: what is said of it and shown of it when there is snow, for a mountain with roads in winter (snow in roads.js). those need no line here: each takes that of the summer road it comes from
// box: what is shown of the mountain. cell: metres between two heights. photo: metres to a dot of the photograph, 2 without it. frame at a road: when its world is another one than that of the mountain. level: 1 easy, 2 needs practice, 3 hard, in the order in which roads.js sends a newcomer over them. from: the folder of the run file. beyond: how the painted road goes on before the first start and after the last finish, so that it does not end in nowhere
const MOUNTAINS=[
  {name:'praettigau',title:'Pany',say:'Meadows, villages and hairpins above the Landquart',real:true,picture:'start_kueblis.webp',frame:real,box:[-3300,-3200,3300,3200],cell:8,
    roads:[{name:'kueblis',level:3,from:'site/'},{name:'schiers',level:3,from:'site/'},{name:'rueti',level:3,from:'site/'}]},
  {name:'heuberge',title:'Fideriser Heuberge',say:'From an open alp at 2000 metres down into the valley, on concrete, gravel and asphalt',real:true,picture:'start_heuberg.webp',winter:{say:'From the open alp at 2000 metres down through the cold wood, on packed snow between high banks',picture:'start_heusnow.webp'},frame:heu,box:[-2600,-9300,2800,-600],cell:8,
    roads:[{name:'heuberg',level:3,from:'site/'}]},
  {name:'albula',title:'Albulapass',say:'From the pass down either side: south into the Engadin, north beside the railway to Filisur',real:true,picture:'start_filisur.webp',winter:{say:'Closed for cars in winter: the sledge run from Preda down to Bergün, under the viaducts of the railway',picture:'start_preda.webp'},frame:laPunt,box:[-3492,-41004,15900,-29100],cell:16,photo:4,
    roads:[{name:'lapunt',level:2,from:'site/'},{name:'filisur',level:3,from:'site/',frame:filisur}]}];

const r=(x,n=0)=>+x.toFixed(n),{ROADS}=await import(ROOT+'site/roads.js');
// what the start screen tells of a road, measured on its line from START to FINISH
async function facts(name,from){const S=ROOT+from,W=await import(S+'world.js'),run=(await import(S+`run-${name}.js`)).default,said=ROADS.find(q=>q.name===name);W.use(run);
    const P=new W.Path(),A=run.START[0],B=W.FINISH,L=B-A,k=[],g=[];for(let s=A;s<=B;s++){const p=P.at(s);k.push(p.k);g.push(p.g)}
    // needle curves, as in facts.mjs: more than 100 degrees one way without straightening for 14 m
    const turns=[];let q=null;k.forEach((v,i)=>{if(Math.abs(v)<=1/45)return;if(q&&Math.sign(v)===q.d&&i-q.b<14){q.b=i;q.t+=v}else turns.push(q={b:i,d:Math.sign(v),t:v})});
    // the longest straight: the longest stretch that nowhere leaves the line between its two ends by more than a metre. a bend counts by how far it leads away and not by its radius, for the surveyed lines have kinks of a few metres
    const X=[],Y=[];for(let s=A;s<=B;s++){const p=P.at(s);X.push(p.x);Y.push(p.y)}let long=[0,0];for(let i=0;i<X.length;i++)for(let j=i+long[1]-long[0]+1;j<X.length;j++){const u=X[j]-X[i],v=Y[j]-Y[i],l=Math.hypot(u,v)||1;let d=0;for(let q=i+1;q<j&&d<=2;q++)d=Math.max(d,Math.abs((X[q]-X[i])*v-(Y[q]-Y[i])*u)/l);if(d<=1)long=[i,j];else if(d>2)break}
    // the steepest place: over 50 m on every road, as the page reads it out (said() in plan.js). told by its middle
    const over=50;let st=[0,0];for(let i=0;i+over<g.length;i++){const v=(P.at(A+i).z-P.at(A+i+over).z)/over;if(v>st[0])st=[v,i+over/2]}
    let t=0;k.forEach((v,i)=>{if(Math.abs(v)>Math.abs(k[t]))t=i});
    const n=Math.round(L/(L>5000?5:4)),step=L/n;
    return{P,A,B,n,run,W,step,told:{title:said.title,say:said.say,km:r(L/1000,1),down:r(P.at(A).z-P.at(B).z),hairpins:turns.filter(q=>Math.abs(q.t)>100*D).length,longest:long[1]-long[0],nico:run.NICO.FIRST,steep:[r(st[1]),r(st[0]*100,1),over],tight:[t,r(1/Math.abs(k[t]),1)],step:r(step,5)}}}
// the short rides (parts.js): how hard they are. they belong to the mountain of their road and take their line from its: at: from where to where, metres from its start
const HARD={hairpins:2,lake:2,bergun:1,preda:2,snowalp:2},SHORT=process.argv[2]==='short';
// a road in winter lies on that of summer and takes its line from there (on), from where to where (at). it is a road like any other all the same, and has short rides
const line=n=>{const m=MOUNTAINS.flatMap(m=>m.roads).find(o=>o.name===n);if(m)return m;const q=ROADS.find(q=>q.name===n);return line(q.from||q.of)},
  piece=async(q,w)=>{const{A,B,told}=await facts(q.name,'site/');return{name:q.name,...q.of?{of:q.of}:{},on:w.name,...q.snow?{snow:true}:{},level:HARD[q.name]||3,...told,at:[A-w.ends[0],B-w.ends[0]]}};
for(const m of MOUNTAINS){for(const o of m.roads){const{P,A,B,n,run,W,step,told}=await facts(o.name,o.from),at=s=>{const p=P.at(s);return(o.frame||m.frame)(p.x,p.y,p.z)};delete o.from;Object.assign(o,told);console.log(JSON.stringify(o));
    o.points=Array.from({length:n+1},(_,i)=>at(A+i*step).map(v=>r(v,2)));o.fine=Array.from({length:Math.floor(P.len)},(_,i)=>[...at(i),run.HALF?.(i)??W.RHW].map(v=>r(v,2)));o.ends=[A,B];delete o.frame}   // fine: every metre of the whole road, also before the start and after the finish, and half its width
  m.short=[];for(const q of ROADS.filter(q=>m.roads.some(o=>o.name===q.of))){const{A,B,told}=await facts(q.name,'site/'),a=m.roads.find(o=>o.name===q.of).ends[0],o={name:q.name,of:q.of,level:HARD[q.name]||3,...told,at:[A-a,B-a]};console.log(JSON.stringify(o));m.short.push(o)}
  for(const q of ROADS.filter(q=>q.snow&&!q.trial)){const w=line(q.name);if(!m.roads.includes(w))continue;const o=await piece(q,w);console.log(JSON.stringify(o));m.short.push(o)}
  delete m.frame}
// roads that are only tried out (trial in roads.js) stand on no mountain yet. the page shows them while they load, as a piece of the road in whose world they lie
const tried=[];
for(const q of ROADS.filter(q=>q.trial)){const o=await piece(q,line(q.name));if(SHORT)console.log(JSON.stringify(o));tried.push(o)}
fs.writeFileSync(OUT+'tried.json',JSON.stringify(tried));
fs.writeFileSync(OUT+(SHORT?'short.json':'mountains.json'),JSON.stringify(SHORT?MOUNTAINS.map(({name,winter,short})=>({name,winter,short})):MOUNTAINS));
