// puts a game together with the road from the Heuberge, for riding it without the graphics: a game, the run files of ../site, the entry in the list of roads, and five corrections of the game (NEEDS). node mix.mjs   GAME=<folder>: which game, else ../../site if it has the forks, else ../../fork/site. writes ../play, which is not in git
// node mix.mjs patch: writes the corrections as game.patch, against site/ of that game
import fs from 'fs';import {spawnSync} from 'child_process';
const HERE=new URL('.',import.meta.url).pathname,OWN=HERE+'../../site/',FROM=(process.env.GAME||(fs.existsSync(OWN+'fork.js')?OWN:HERE+'../../fork/site/')).replace(/\/?$/,'/'),NEW=HERE+'../site/',TO=HERE+'../play/';
// what the list of roads (roads.js) needs. hidden: until the world is built
const ENTRY="{name:'heuberg',title:'Heuberge',say:'The real road from the Fideriser Heuberge, 2000 m, down through Fideris to its station',hidden:true,own:/^(world|probes)/}";
// each of these belongs into the game. what they are good for, and how it was measured: ../HANDOFF.md, section 6
const NEEDS=[
  // Nico takes metre 10,000 for the end of the road
  ['game.js','need(s,t,to=1e4)','need(s,t,to=1e9)'],
  // whoever rides by himself kept five centimetres to the right of the middle when a car comes up. where a road is less than 5.3 m wide that is not enough: he goes by the car's place and its width
  ['game.js','else if(q.dir<0)lo=max(lo,.05+(g.room||0));','else if(q.dir<0)lo=max(lo,.05+(g.room||0),RUN.HALF?1.38-laneAt(q.s):-9);'],
  // a car that goes the rider's way came into being beside him or on top of him, if he was slow or far behind Nico
  ['game.js','if(ahead<135+max(0,g.mate?.gap||0)&&ahead>','if(ahead<135+clamp(g.mate?.gap||0,0,c.dir>0?150:1e9)&&ahead>'],
  ['game.js','let s=c.at-c.dir*ahead*c.v/max(g.v,14);','let s=c.at-c.dir*ahead*c.v/max(g.v,14);if(c.dir>0)s=max(s,g.s+45);'],
  // while the start rides by itself, the key for tucking took the brakes off before a bend
  ['play.js','slide=a.slide||q.slide&&!(a.tuck&&need<8.5);','slide=a.slide||q.slide;'],
  ['play.js','tuck:!slide&&(q.tuck||a.tuck&&need<5.8)','tuck:!slide&&(q.tuck||a.tuck&&need<5.8&&q.free)'],
  // the map in the corner draws the whole road on one canvas: at most 36 million pixels, as for Küblis
  ['map.js','q=Math.min(2,devicePixelRatio||1),c=this.road','q=Math.min(2,devicePixelRatio||1,Math.sqrt(36e6/(this.w*this.h))/k),c=this.road']];
const put=(t,f,a,b)=>{if(t.includes(b))return t;if(t.split(a).length!==2)throw new Error(f+' looks different: '+a);return t.replace(a,()=>b)};
if(process.argv[2]==='patch'){let out='';for(const f of new Set(NEEDS.map(n=>n[0]))){const t=NEEDS.filter(n=>n[0]===f).reduce((t,[,a,b])=>put(t,f,a,b),fs.readFileSync(FROM+f,'utf8'));out+=spawnSync('diff',['-u','--label','a/site/'+f,'--label','b/site/'+f,FROM+f,'-'],{input:t,encoding:'utf8',maxBuffer:1e8}).stdout}fs.writeFileSync(HERE+'game.patch',out);console.log('written game.patch',out.length)}
else{
  fs.rmSync(TO,{recursive:true,force:true});fs.mkdirSync(TO);
  for(const[dir,want]of[[FROM,/\.(js|html)$/],[NEW,/\.js$/]])for(const f of fs.readdirSync(dir))if(want.test(f))fs.copyFileSync(dir+f,TO+f);
  const f=TO+'roads.js',t=fs.readFileSync(f,'utf8');if(!t.includes("name:'heuberg'")){const i=t.indexOf('}];');if(i<0)throw new Error('the list of roads looks different');fs.writeFileSync(f,t.slice(0,i+1)+','+ENTRY+t.slice(i+1))}
  for(const[f,a,b]of NEEDS)fs.writeFileSync(TO+f,put(fs.readFileSync(TO+f,'utf8'),f,a,b));
  console.log('written play/',process.env.GAME?'from GAME':'from '+(FROM===OWN?'site':'fork/site'))}
