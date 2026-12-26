const W=await import('/home/claude/schiers/site/world.js');const run=(await import('/home/claude/schiers/site/run-kueblis.js')).default;W.use(run);const G=await import('/home/claude/schiers/site/game.js');G.begin(run);const{laneOf,project}=await import('/home/claude/schiers/site/lane.js');
const path=new W.Path(),C=laneOf(path);
for(const at of[5230,5290,5348,5390,5402])for(const o of[1,-1]){const r=new G.Ride(path);r.ride=3;r.goal=run.NICO.DEMO;r.reset(C.a-90,12);r.mine=true;let t=0,fell=null,ups=[],bad=0,done=0;
 for(let i=0;i<60*400&&!r.done;i++){t+=1/60;let a;if(r.crash)a={steer:0};else if(r.path===path&&r.s<C.a+70&&!done){const x=project(C,...W.place(path,r.s,r.u,0).slice(0,2),r.s),want=r.s>C.a-10?x[1]:0;a={steer:Math.max(-1,Math.min(1,-want*.9-r.vu*.25)),slide:r.v>12}}
  else if(r.path===C){done=1;let m=0;for(let q=0;q<22;q+=2)m=Math.max(m,Math.abs(C.at(r.s+q).k));const vm=Math.sqrt(9/Math.max(m,1e-3));a=!fell&&r.s>at?{steer:o,slide:false,tuck:true}:{steer:Math.max(-1,Math.min(1,-r.u*1.1-r.vu*.4)),slide:r.v>vm,tuck:r.v<6}}else a=G.autopilot(r);
  r.step(1/60,a);if(r.crash&&!fell)fell=[r.s|0,r.u.toFixed(1),r.path===C?'L':'M'];if(r.crash>2.6){r.getUp();ups.push((r.s|0)+(r.path===C?'L':'M'))}if(!Number.isFinite(r.s+r.u+r.v))bad++}
 console.log(at,o,'fell',fell?.join(' '),'up',ups.join(' '),'done',!!r.done,'t',t.toFixed(0),'bad',bad)}
