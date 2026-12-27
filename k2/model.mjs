// The mountains of the start screen, first part: the roads as they are ridden, from START to FINISH, in the frame of their mountain, with their facts, and the land above the sea (modelsea.mjs). Everything goes into k2/model/, which git leaves alone; model.py makes the files of the game from it
// node k2/model.mjs, then .venv/bin/python k2/model.py. a further road is one more line in MOUNTAINS, once its run file is there
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {land} from './modelsea.mjs';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),OUT=ROOT+'k2/model/',D=Math.PI/180;fs.mkdirSync(OUT,{recursive:true});
// frame: from the world of the roads into that of the mountain: x east, y north, z above the sea.
// the real one: Swiss grid less 2775000 and 1201000 (HANDOFF.md, schiers/HANDOFF.md section 4). the imagined one: its three worlds are one already, for each road is tied to the next by its JOINT; it is turned so that the way down leads south, as the start screen has always drawn it, and its sea lies 150 m below height 0
const c1=Math.cos(119*D),s1=Math.sin(119*D),c2=Math.cos(162*D),s2=Math.sin(162*D);
// the world of the Heuberge is turned by 63 degrees round 2775000 and 1196250 (heuberg/HANDOFF.md, section 3)
const c3=Math.cos(63*D),s3=Math.sin(63*D),heu=(x,y,z)=>[x*c3-y*s3,x*s3+y*c3-4750,z+690];
const real=(x,y,z)=>[1115.86038391+x*c1-y*s1,-515.63898931+y*c1+x*s1,z+690],sea=(x,y,z)=>[x*c2-y*s2,x*s2+y*c2,z+150];
// box: what is shown of the mountain. cell: metres between two heights. level: 1 easy, 2 needs practice, 3 hard, in the order in which roads.js sends a newcomer over them. from: the folder of the run file. beyond: how the painted road goes on before the first start and after the last finish, so that it does not end in nowhere
const MOUNTAINS=[
  {name:'praettigau',title:'Prättigau',say:'Meadows, villages and hairpins above the Landquart',real:true,picture:'start_kueblis.webp',frame:real,box:[-3300,-3200,3300,3200],cell:8,
    roads:[{name:'kueblis',level:3,from:'site/'},{name:'schiers',level:3,from:'site/'},{name:'rueti',level:3,from:'site/'}]},
  {name:'heuberge',title:'Fideriser Heuberge',say:'From an open alp at 2000 metres down into the valley, on concrete, gravel and asphalt',real:true,picture:'start_heuberg.webp',frame:heu,box:[-2600,-9300,2800,-600],cell:8,
    roads:[{name:'heuberg',level:3,from:'site/'}]},
  {name:'sea',title:'Above the sea',say:'Three roads in a row, from old trees down to the coast',real:false,picture:'start_coast.webp',frame:sea,box:[-1680,-1140,720,2460],cell:6,beyond:[[[-770,2230],[-800,2330],[-775,2490]],[[-880,-640],[-1000,-650],[-1130,-690],[-1280,-800],[-1450,-870],[-1710,-890]]],
    roads:[{name:'forest',level:2,from:'site/'},{name:'canyon',level:2,from:'site/'},{name:'coast',level:1,from:'site/'}]}];

const r=(x,n=0)=>+x.toFixed(n);
for(const m of MOUNTAINS){for(const o of m.roads){const S=ROOT+o.from,W=await import(S+'world.js'),run=(await import(S+`run-${o.name}.js`)).default,said=(await import(S+'roads.js')).ROADS.find(q=>q.name===o.name);W.use(run);
    const P=new W.Path(),A=run.START[0],B=W.FINISH,L=B-A,k=[],g=[];for(let s=A;s<=B;s++){const p=P.at(s);k.push(p.k);g.push(p.g)}
    // needle curves, as in facts.mjs: more than 100 degrees one way without straightening for 14 m
    const turns=[];let q=null;k.forEach((v,i)=>{if(Math.abs(v)<=1/45)return;if(q&&Math.sign(v)===q.d&&i-q.b<14){q.b=i;q.t+=v}else turns.push(q={b:i,d:Math.sign(v),t:v})});
    // the longest straight: the longest stretch that nowhere leaves the line between its two ends by more than a metre. a bend counts by how far it leads away and not by its radius, for the surveyed lines have kinks of a few metres
    const X=[],Y=[];for(let s=A;s<=B;s++){const p=P.at(s);X.push(p.x);Y.push(p.y)}let long=[0,0];for(let i=0;i<X.length;i++)for(let j=i+long[1]-long[0]+1;j<X.length;j++){const u=X[j]-X[i],v=Y[j]-Y[i],l=Math.hypot(u,v)||1;let d=0;for(let q=i+1;q<j&&d<=2;q++)d=Math.max(d,Math.abs((X[q]-X[i])*v-(Y[q]-Y[i])*u)/l);if(d<=1)long=[i,j];else if(d>2)break}
    // the steepest place: over 50 m on every road, as the page reads it out (said() in plan.js). told by its middle
    const over=50;let st=[0,0];for(let i=0;i+over<g.length;i++){const v=(P.at(A+i).z-P.at(A+i+over).z)/over;if(v>st[0])st=[v,i+over/2]}
    let t=0;k.forEach((v,i)=>{if(Math.abs(v)>Math.abs(k[t]))t=i});
    const n=Math.round(L/(L>5000?5:4)),step=L/n,at=s=>{const p=P.at(s);return m.frame(p.x,p.y,p.z)};
    Object.assign(o,{title:said.title,say:said.say,km:r(L/1000,1),down:r(P.at(A).z-P.at(B).z),hairpins:turns.filter(q=>Math.abs(q.t)>100*D).length,longest:long[1]-long[0],nico:run.NICO.FIRST,steep:[r(st[1]),r(st[0]*100,1),over],tight:[t,r(1/Math.abs(k[t]),1)],step:r(step,5)});delete o.from;
    console.log(JSON.stringify(o));
    o.points=Array.from({length:n+1},(_,i)=>at(A+i*step).map(v=>r(v,2)));o.fine=Array.from({length:Math.floor(P.len)},(_,i)=>[...at(i),run.HALF?.(i)??W.RHW].map(v=>r(v,2)));o.ends=[A,B]}   // fine: every metre of the whole road, also before the start and after the finish, and half its width
  delete m.frame}
const L=land(ROOT,MOUNTAINS.find(m=>m.name==='sea'),sea);for(const[n,a]of Object.entries(L))fs.writeFileSync(OUT+`sea_${n}.f32`,Buffer.from(a.buffer,a.byteOffset,a.byteLength));
fs.writeFileSync(OUT+'mountains.json',JSON.stringify(MOUNTAINS));
