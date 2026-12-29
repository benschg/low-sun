// A lift behind a pickup (site/tow.js), in numbers: tow.mjs [road] [rides] [who: grab|roll|pass|slow|hold|drop|race2..4] [first ride]
// grab: presses the key as soon as it is within 25 m, roll: rolls up to it without a key, pass: wants nothing of it, slow: stands all the way and grabs. hold: steers to the right all the while and goes on doing so, folded up, when the ride is over. drop: lets go after four seconds and stays behind it. race: so many people who all want it
// tells for each stretch how fast it was, against the same ride without, and looks for jumps of rider, camera and speed, for falls and for cars that touch the two
const S=process.env.SITE||new URL('../site',import.meta.url).pathname,W=await import(S+'/world.js'),G=await import(S+'/game.js'),D=await import(S+'/drive.js'),{Race}=await import(S+'/race.js');
let seed=1;Math.random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646};
const[,,road='filisur',rides=4,who='grab',first=2]=process.argv,run=(await import(`${S}/run-${road}.js`)).default;W.use(run);G.begin(run);const T=run.TOW,N=who.startsWith('race')?+who[4]:1,{abs,hypot,max}=Math;
const person=(g,mem)=>{const a=G.autopilot(g),near=T.some(([x,y])=>g.s>x-300&&g.s<y);if(who==='slow')a.tuck=false;if(g.tow)return{...a,tuck:false,slide:false,steer:who==='hold'?.6:0,hit:who==='drop'&&g.tow.t>4};if((who==='hold'||who==='drop')&&g.time-mem.t<2.5&&!g.crash)return{...a,tuck:true,slide:false,hit:false,steer:who==='hold'?.35:0};if(!near||who==='pass'||g.crash)return a;
  const q=g.traffic.list.find(q=>q.tow&&!q.gone&&!q.wait&&q.s-g.s>2.8&&q.s-g.s<60&&(mem.off!==q||g.time-mem.t>4));if(!q)return a;
  if(g.others.filter(o=>o.tow?.q===q).length>1)return a;
  const u=q.u,steer=Math.max(-1,Math.min(1,(u-g.u)*.8-g.vu*.6)),d=q.s-g.s;return{...a,steer:d<45?steer:a.steer,tuck:who!=='slow'&&d>14&&a.tuck,hit:who!=='roll'&&d<(N>1?7.5:25)&&!g.asks}};
const times={},out=[];let falls=0,taken=0,ends=0,jumps=[],touch=[],mate=0,wide=[0,0];
for(let n=+first;n<+first+ +rides;n++)for(const[from,to]of T){let all,step,R;
  if(N>1){R=new Race(undefined,N);R.reset(n*31);all=R.all;all.forEach((q,i)=>{q.s=from-420-i*(+process.env.GAP||22);q.ps=q.s;q.v=13;q.cam.s=q.s-3;q.u=i%2?1:-1});step=()=>R.step(1/60,...all.map((q,i)=>person(q,mem[i])))}
  else{const g=new G.Ride();g.salt=n;g.ride=n;g.goal=run.NICO.DEMO;g.reset(from-420,14,0);all=[g];step=()=>g.step(1/60,person(g,mem[0]))}
  const mem=all.map(()=>({})),was=[],on=new Set();let lead=0;
  for(let i=0;i<60*170&&all.some(g=>g.s<to+160);i++){step();for(const[j,g]of all.entries()){const m=mem[j],w=was[j],v=g.view();
      for(const e of g.events.splice(0)){if(e[0]==='tow'){if(e[1]==='on'){taken++;m.on=g.s;m.ton=g.time}if(e[1]==='end'||e[1]==='off'){ends++;m.off=e[2];m.t=g.time;out.push([n,from,m.on|0,g.s|0,(g.s-m.on)/(g.time-m.ton)*3.6])}}if(e[0]==='crash'){falls++;jumps.push(`fall ride ${n} s ${g.s|0} ${g.fall.by?D.kindOf(g.fall.by).name+(g.fall.by.tow?' (tow)':''):g.fall.mate?'rider':'edge'}`)}}
      if(g.crash>1.5)R?R.up(g):g.getUp();const P=v.r.P,c=v.c.c;if(w&&!g.crash&&!w.crash){const s=hypot(P[0]-w.P[0],P[1]-w.P[1],P[2]-w.P[2]),cc=hypot(...c.map((x,i)=>x-w.c[i])),a=abs(g.v-w.v);if(abs(s-w.s_)>.05&&w.s_)jumps.push(`rider ${(s-w.s_).toFixed(3)} at ${g.s|0} ${g.tow?'on t '+g.tow.t.toFixed(2):'free'}`);if(w.c_&&abs(cc-w.c_)>.06)jumps.push(`camera ${(cc-w.c_).toFixed(3)} at ${g.s|0} ${g.tow?'on t '+g.tow.t.toFixed(2):'free'}`);
        was[j]={P,c,v:g.v,s_:s,c_:cc,s:g.s}}else was[j]={P,c,v:g.v,crash:g.crash};
      if(g.tow){const q=g.tow.q;wide=[Math.min(wide[0],g.u-(-W.halfAt(g.s))),max(wide[1],g.u-W.halfAt(g.s)+0)];for(const o of g.traffic.list)if(o!==q&&!o.parked&&abs(o.s-q.s)<D.kindOf(o).long+2.6&&abs(o.u-q.u)<D.kindOf(o).half+.95)touch.push(`${n}: car ${D.kindOf(o).name} in the truck at ${q.s|0}`);if(q.wait&&g.tow.t>1)touch.push('waits with him')}
      if(!m.in&&g.s>from){m.in=g.time}if(!m.out&&g.s>to){m.out=g.time;m.took=m.out-m.in;lead+=m.took/all.length}}}
  (times[from]??=[]).push(lead)}

console.log(`${road} ${who}: ${rides} rides, taken ${taken}, let go ${ends}, falls ${falls}`);for(const[a,b]of T){const l=out.filter(o=>o[1]===a),m=l.reduce((t,o)=>t+o[4],0)/l.length,t=times[a].reduce((x,y)=>x+y)/times[a].length;console.log(`  ${a} to ${b}: ${t.toFixed(1)} s for the stretch, held from ${l.map(o=>o[2]+'-'+o[3]).slice(0,5).join(' ')}, ${m.toFixed(0)} km/h`)}
if(touch.length)console.log(' touch',[...new Set(touch)].slice(0,8));if(jumps.length)console.log(` jumps ${jumps.length}`,jumps.slice(0,14).join('\n   '));
