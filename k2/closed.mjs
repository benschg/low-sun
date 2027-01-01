// Whether only the buses of the run are on a road in winter, and none at all where the road is closed: node k2/closed.mjs [road ...]. Two ride at one screen, and the second falls far behind: then the race lets one more car come between them on every other road (between() in race.js), and on the closed pass road that was an ordinary one until this was looked at. Nothing of it is drawn
const S=new URL('../site/',import.meta.url).href,W=await import(S+'world.js');let bad=0;
for(const road of process.argv.length>2?process.argv.slice(2):['heusnow','preda']){const run=(await import(S+`run-${road}.js`)).default;W.use(run);const G=await import(S+'game.js'),{Race}=await import(S+'race.js'),{kindOf}=await import(S+'drive.js');G.begin(run);const R=new Race(new W.Path(),2,0);
  for(let n=0;n<2;n++){R.reset(n*37);const seen=new Map();let far=0;
    // the second brakes half of the time
    for(let i=0;i<60*1800&&!R.over;i++){R.step(1/60,...R.all.map((q,k)=>{if(q.crash)return{steer:0};const p=G.autopilot(q);return k&&q.v>7?{...p,tuck:false,slide:p.slide||i%240<110}:p}));far=Math.max(far,Math.abs(R.a.s-R.b.s));for(const q of R.all){q.events.length=0;if(q.crash>2.3)R.up(q)}
      for(const q of R.traffic.list)if(!q.parked)seen.set(q.id,kindOf(q))}
    const all=[...seen.values()],not=run.RUSH?all.filter(k=>!k.rush):all,ok=!not.length&&far>400&&(!run.RUSH||all.length);bad+=!ok;
    console.log(ok?'ok   ':'WRONG',road,'ride',n+1,`${far|0} m apart,`,all.length,run.RUSH?'buses':'cars',not.length?'of which must not be there: '+not.map(k=>k.name).join(', '):far>400?'':'too near to each other to say anything')}}
process.exitCode=bad?1:0;
