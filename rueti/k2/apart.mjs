// riders far apart: as soon as two of them are more than 300 m from each other, race.js keeps putting cars onto the road between them, on the one-lane stretches too, where nobody gets past. here the second rider starts so many metres behind, and what he meets is counted, first with race.js as it is, then with a small change in a copy of the game (../play2): node apart.mjs [road] [metres behind] [races]
// GAME=<folder> as for mix.mjs. the change is told in ../HANDOFF.md, section 4
import fs from 'fs';import {execFileSync} from 'child_process';
const ROOT='/home/claude/',OUT=ROOT+'rueti/play2/',n=process.argv[2]||'rueti',GAP=+process.argv[3]||450,N=+process.argv[4]||3,WIDE={rueti:[6745,7790],schiers:[6745,1e9],kueblis:[4041,1e9]};
if(process.env.FIXED===undefined){for(const FIXED of['','1'])execFileSync(process.execPath,[ROOT+'rueti/k2/apart.mjs',n,GAP,N],{env:{...process.env,FIXED},stdio:'inherit'});process.exit()}
execFileSync(process.execPath,[ROOT+'rueti/k2/mix.mjs'],{env:{...process.env,OUT}});const put=(f,a,b)=>{const t=fs.readFileSync(OUT+f,'utf8');if(t.split(a).length!==2)throw new Error(`${f} looks different: ${a}`);fs.writeFileSync(OUT+f,t.replace(a,()=>b))};
if(process.env.FIXED){
  const call='this.between(all.map(q=>q.way),min(...all.map(q=>q.time)))';
  put('race.js',call,'const[lo,hi]=RUN.WIDE||[-1e9,1e9];for(const q of[...this.list])if(!q.parked&&(q.s<lo||q.s>hi+60)&&all.every(r=>abs(r.way-q.s)>150))this.list.splice(this.list.indexOf(q),1);'+call);
  put('race.js','if(hi-lo<300||t<8||','if(hi-lo<300||RUN.WIDE&&lo<RUN.WIDE[0]-60||t<8||');put('race.js','||s>this.path.len-60)continue;','||s>this.path.len-60||RUN.WIDE&&s>RUN.WIDE[1])continue;')}
const W=await import(OUT+'world.js'),run=(await import(OUT+`run-${n}.js`)).default;if(process.env.FIXED)run.WIDE=WIDE[n];W.use(run);const G=await import(OUT+'game.js');G.begin(run);const{Race}=await import(OUT+'race.js'),DT=1/120,lane=s=>s<WIDE[n][0]||s>WIDE[n][1]+20;
let met=0,onLane=0,falls=0,byCar=0,t=[0,0];for(let k=0;k<N;k++){const R=new Race(new W.Path(),2);R.reset(700+k*31);const[a,b]=R.all,seen=new Map();let was=0,free=false;
  for(let i=0;i<1500*120&&!R.over;i++){free||=a.s-b.s>=GAP;if(!free)b.v=Math.min(b.v,3.1);R.step(DT,...[a,b].map(q=>q.crash?{steer:0}:G.autopilot(q)));
    for(const c of R.traffic.list){if(c.parked)continue;const d=c.s-b.s;if(seen.get(c)>0&&d<=0&&!b.crash&&!b.done){met++;onLane+=lane(c.s)}seen.set(c,d)}
    if(b.crash&&!was){falls++;byCar+=!!b.fall.by}was=b.crash;for(const q of[a,b]){if(q.crash>2.6){R.up(q);if(q===b)was=0}q.events.length=0}}
  t[0]+=a.done?.t/N;t[1]+=b.done?.t/N}
console.log(n,process.env.FIXED?'changed:':'as it is:','of two riders, the second',GAP,'m behind: home after',t.map(v=>v.toFixed(0)).join(' and '),'s | cars he meets a race',(met/N).toFixed(1),'of them on one lane',(onLane/N).toFixed(1),'| he falls',(falls/N).toFixed(1),'times, over a car',(byCar/N).toFixed(1));
