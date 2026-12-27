// puts a game with the road from the Heuberge together, for riding it without the graphics: the game of fork/site, the run files of ../site, the entry in the list of roads, and four corrections of the game that this road needs (NEEDS). node mix.mjs   GAME=<folder>: another game than fork/site. writes ../play, which is not in git
import fs from 'fs';
const HERE=new URL('.',import.meta.url).pathname,FROM=process.env.GAME||HERE+'../../fork/site/',NEW=HERE+'../site/',TO=HERE+'../play/';
// what the list of roads (roads.js) needs. hidden: until the world is built
const ENTRY="{name:'heuberg',title:'Heuberge',say:'The real road from the Fideriser Heuberge, 2000 m, down through Fideris to its station',hidden:true,own:/^(world|probes)/}";
// what this road needs of the game itself. each of these belongs into the game (HANDOFF.md). they change nothing on the other roads up to 10 km (same.mjs); on the one to Schiers Nico keeps a steadier pace, riders dodge a little more where it is narrow, and its map is a little coarser
const NEEDS=[
  // Nico takes metre 10,000 for the end of the road, and would plan for a shorter one than this
  ['game.js','need(s,t,to=1e4)','need(s,t,to=1e9)'],
  // whoever rides by himself keeps five centimetres to the right of the middle when a car comes up. on a lane of 3.3 m that is not enough: it takes the car's place and its width into account
  ['game.js','else if(q.dir<0)lo=max(lo,.05+(g.room||0));','else if(q.dir<0)lo=max(lo,.05+(g.room||0),RUN.HALF?1.38-laneAt(q.s):-9);'],
  // with several people cars turn in between them, anywhere, and one in five of them cuts the bends. not on a lane of 3.3 m with blind bends: as far as RUN.NARROW nobody does
  ['race.js','const wild=!!RUN.WILD&&Math.random()<.22','const wild=!!RUN.WILD&&!(s<RUN.NARROW)&&Math.random()<.22'],
  // the map in the corner draws the whole road on one canvas, for this one 12,600 x 5,800 pixels or 290 MB, and with four people there are four of them. it is kept to 36 million pixels, a little more than Küblis has, and drawn a little coarser instead (map.py)
  ['map.js','q=Math.min(2,devicePixelRatio||1),c=this.road','q=Math.min(2,devicePixelRatio||1,Math.sqrt(36e6/(this.w*this.h))/k),c=this.road']];
fs.rmSync(TO,{recursive:true,force:true});fs.mkdirSync(TO);
for(const[dir,want]of[[FROM,/\.(js|html)$/],[NEW,/\.js$/]])for(const f of fs.readdirSync(dir))if(want.test(f))fs.copyFileSync(dir+f,TO+f);
const f=TO+'roads.js',t=fs.readFileSync(f,'utf8');if(!t.includes("name:'heuberg'")){const i=t.indexOf('}];');if(i<0)throw new Error('the list of roads looks different');fs.writeFileSync(f,t.slice(0,i+1)+','+ENTRY+t.slice(i+1))}
for(const[f,a,b]of NEEDS){const t=fs.readFileSync(TO+f,'utf8');if(t.includes(a))fs.writeFileSync(TO+f,t.replace(a,b));else if(!t.includes(b))throw new Error(f+' looks different: '+a)}
console.log('written play/ from',process.env.GAME||'fork/site');
