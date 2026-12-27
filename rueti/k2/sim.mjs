// the autopilot from top to bottom, on the empty road and with the cars of the first ride: node sim.mjs [road]   (k2/sim.mjs, riding in ../play, in steps of 1/120 s as the game does)
const S=process.env.SITE||'/home/claude/rueti/play/',W=await import(S+'world.js'),run=(await import(S+`run-${process.argv[2]||'rueti'}.js`)).default;W.use(run);const G=await import(S+'game.js');G.begin(run);
const mk=empty=>{const r=new G.Ride();if(empty)r.traffic={list:[],step(){},clear(){}};r.reset(...run.START);return r};
for(const e of[true,false]){const r=mk(e);let falls=0,mx=0,sp=[],last='';for(let i=0;i<900*120&&!r.done;i++){r.step(1/120,G.autopilot(r));if(r.crash&&last!=='c'){falls++;console.log('fall at',r.s|0,'v',r.v.toFixed(1));last='c'}if(!r.crash)last='';mx=Math.max(mx,r.v);if(i%480===0)sp.push((r.s|0)+':'+r.v.toFixed(0))}
 console.log(run.name,e?'empty':'traffic','done',r.done?.t.toFixed(1)??'no','s',r.s|0,'falls',falls,'vmax',mx.toFixed(1));console.log(sp.join(' '))}
const g=new G.Ride();g.reset(...run.START);console.log('Nico from the start, z 0 to 1:',g.mate.left(run.START[0]+14).map(x=>x.toFixed(1)).join(' '))
