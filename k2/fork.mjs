// the fork, without the graphics. node fork.mjs [riders] [which way the leader steers: left or right] [metres between them]. LOG=1: the leader's way in numbers
const root=process.env.ROOT||'/home/claude/fork/site';
const W=await import(root+'/world.js'),run=(await import(root+'/run-kueblis.js')).default;W.use(run);const G=await import(root+'/game.js');G.begin(run);
const{Race}=await import(root+'/race.js'),{Fork}=await import(root+'/fork.js'),{project}=await import(root+'/lane.js');
const other=(await import(root+`/run-${run.FORK.TO}.js`)).default,home=W.RUN;
const go=n=>{const r=[home,other].find(r=>r.name===n);W.use(r);G.begin(r);return true},prepare=async(r,more)=>{const was=W.RUN;W.use(r);for(const _ of more());W.use(was)};
const N=+(process.argv[2]||2),want=process.argv[3]||'right',GAP=+(process.argv[4]||50);
const R=new Race(undefined,N),fork=R.fork=new Fork({prepare,go});await fork.load();console.log('ready',fork.ready,'line',fork.line(other).len);
for(let k=0;k<3;k++){if(W.RUN!==home){go('kueblis');R.path=fork.line(home);for(const q of R.all)q.path=R.path;R.traffic.path=R.path}R.reset(100+k);
  // begin a little above the fork
  R.all.forEach((q,i)=>{const s=home.FORK.AT-120-i*(k===1?1.2:GAP);q.reset(s,12,(i%2?-.6:.6));q.own=true;q.mine=true});
  let t=0,chose=null,log=[];const dt=1/120;
  for(let i=0;i<120*60;i++){const A=R.all,inp=A.map((q,no)=>{if(q.crash)return{steer:0};let a=G.autopilot(q);const f=home.FORK.AT;
      if(!chose&&no===0&&want==='right'&&q.way>f-60){ // brakes early, then steers onto the other line
        // whoever wants to go right is steered by the autopilot of the other road, on its own line
        const o=fork.line(other),p=W.place(q.path,q.s,q.u,0),x=project(o,p[0],p[1],q.s),turn=q.path.at(q.s).h+q.slip-o.at(x[0]).h,slip=turn-2*Math.PI*Math.round(turn/2/Math.PI),was=W.RUN;
        W.use(other);a=G.autopilot(Object.create(q,{path:{value:o},s:{value:x[0]},u:{value:x[1]},slip:{value:slip},vu:{value:q.v*Math.tan(Math.max(-1.2,Math.min(1.2,slip)))}}));W.use(was);
        if(process.env.LOG&&i%12===0)console.log(q.s.toFixed(1),q.u.toFixed(2),'v',q.v.toFixed(1),'slip',q.slip.toFixed(2),'other',x[0].toFixed(1),x[1].toFixed(2),'steer',a.steer.toFixed(2),'half',W.halfAt(q.s).toFixed(2),'slide',a.slide?1:0,q.slideW.toFixed(2))}
      return a});
    R.step(dt,...inp);t+=dt;const r=fork.step(R.all,(p,F)=>R.change(p,F));
    if(r){chose=r.name;log.push(`chosen ${r.name} by ${fork.by.no+1} at ${t.toFixed(2)} s: `+R.all.map(q=>`${q.s.toFixed(1)}/${q.u.toFixed(2)} v${q.v.toFixed(1)} vu${q.vu.toFixed(1)} slip${q.slip.toFixed(2)}`).join('  '))}
    for(const q of R.all){for(const e of q.events.splice(0))if(['crash','fall','off','wall'].includes(e[0]))log.push(`${t.toFixed(1)} ${q.no+1} ${e[0]} ${e[1]??''} at ${q.s.toFixed(1)}/${q.u.toFixed(2)}`);if(q.crash&&!q.said){q.said=1;log.push(`${t.toFixed(1)} rider ${q.no+1} falls at ${q.s.toFixed(1)}/${q.u.toFixed(2)} v${q.v.toFixed(1)} ${JSON.stringify(q.fall?.why??'')}`)}if(q.crash>2.4){R.up(q);q.said=0}if(!Number.isFinite(q.s+q.u+q.v))throw new Error('nan')}
    if(chose&&R.all.every(q=>q.way>home.FORK.AT+300))break}
  console.log(`run ${k}, ${W.RUN.name}, ${t.toFixed(1)} s\n  `+log.join('\n  '));console.log('  now',R.all.map(q=>`${q.s.toFixed(0)}/${q.u.toFixed(1)} v${q.v.toFixed(1)}`).join('  '),'cars',R.traffic.list.length,'to come',R.traffic.cars.filter(c=>c.at>0).length,'cones',R.a.cones?.list.length,'finish',W.FINISH)}
