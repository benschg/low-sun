// of two riders one drops far behind: how many cars he meets, how many of them where nobody gets past, and how often he falls. node apart.mjs [road] [metres behind] [races], about 25 s a race
const S='../site/',n=process.argv[2]||'kueblis',GAP=+process.argv[3]||450,N=+process.argv[4]||1,W=await import(S+'world.js'),run=(await import(S+`run-${n}.js`)).default,NAR=run.WIDE?.[0]??0;W.use(run);const G=await import(S+'game.js');G.begin(run);const{Race}=await import(S+'race.js'),DT=1/120;
let met=0,one=0,falls=0,byCar=0,t=[0,0],home=0;for(let k=0;k<N;k++){const R=new Race(new W.Path(),2);R.reset(700+k*31);const[a,b]=R.all,seen=new Map();let was=0,free=false;
 for(let i=0;i<1300*120&&!R.over;i++){free||=a.s-b.s>=GAP;if(!free)b.v=Math.min(b.v,3.1);R.step(DT,...[a,b].map(q=>q.crash?{steer:0}:G.autopilot(q)));
  for(const c of R.traffic.list){if(c.parked)continue;const d=c.s-b.s;if(seen.get(c)>0&&d<=0&&!b.crash&&!b.done){met++;one+=c.s<NAR}seen.set(c,d)}
  if(b.crash&&!was){falls++;byCar+=!!b.fall?.by}was=b.crash;for(const q of[a,b]){if(q.crash>2.6){R.up(q);if(q===b)was=0}q.events.length=0}}
 t[0]+=(a.done?.t||0)/N;t[1]+=(b.done?.t||0)/N;home+=R.over}
console.log(n,GAP,'m: home',home+'/'+N,t.map(v=>v.toFixed(0)).join(' and '),'s | cars met',(met/N).toFixed(1),'on one lane',(one/N).toFixed(1),'| falls',(falls/N).toFixed(1),'over a car',(byCar/N).toFixed(1));
