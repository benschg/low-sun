// riders far apart: the second one starts so many metres behind, and the cars he meets are counted. race.js used to put cars onto the road between two who are far from each other, on the one-lane stretches too, where nobody gets past; since then every run file says where two cars get past each other (WIDE). node apart.mjs [road] [metres behind] [races]
const n=process.argv[2]||'rueti',GAP=+process.argv[3]||450,N=+process.argv[4]||3,OUT=process.env.SITE||'/home/claude/site/';
const W=await import(OUT+'world.js'),run=(await import(OUT+`run-${n}.js`)).default;W.use(run);const G=await import(OUT+'game.js');G.begin(run);const{Race}=await import(OUT+'race.js'),DT=1/120,lane=s=>s<run.WIDE[0]||s>run.WIDE[1]+20;
let met=0,onLane=0,falls=0,byCar=0,t=[0,0];for(let k=0;k<N;k++){const R=new Race(new W.Path(),2);R.reset(700+k*31);const[a,b]=R.all,seen=new Map();let was=0,free=false;
  for(let i=0;i<1500*120&&!R.over;i++){free||=a.s-b.s>=GAP;if(!free)b.v=Math.min(b.v,3.1);R.step(DT,...[a,b].map(q=>q.crash?{steer:0}:G.autopilot(q)));
    for(const c of R.traffic.list){if(c.parked)continue;const d=c.s-b.s;if(seen.get(c)>0&&d<=0&&!b.crash&&!b.done){met++;onLane+=lane(c.s)}seen.set(c,d)}
    if(b.crash&&!was){falls++;byCar+=!!b.fall.by}was=b.crash;for(const q of[a,b]){if(q.crash>2.6){R.up(q);if(q===b)was=0}q.events.length=0}}
  t[0]+=a.done?.t/N;t[1]+=b.done?.t/N}
console.log(n,'of two riders, the second',GAP,'m behind: home after',t.map(v=>v.toFixed(0)).join(' and '),'s | cars he meets a race',(met/N).toFixed(1),'of them on one lane',(onLane/N).toFixed(1),'| he falls',(falls/N).toFixed(1),'times, over a car',(byCar/N).toFixed(1));
