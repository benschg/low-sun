// what a gamepad is told on a ride, without the page: node rumble.mjs [course] [metres]. a made-up pad writes down every shake, and each is put down to what the rider is doing. at the end: falls still when nobody rides, a pad that says no does no harm
const S=process.env.SITE||'/home/claude/site',on={};let T=0,said=[],bad=0;
globalThis.addEventListener=(k,f)=>(on[k]??=[]).push(f);const cl=new Set();globalThis.document={body:{classList:{contains:x=>cl.has(x),add:x=>cl.add(x),remove:x=>cl.delete(x)}},querySelectorAll:()=>[]};
Object.defineProperty(globalThis,'performance',{value:{now:()=>T*1000},configurable:true});
const motor=no=>({playEffect:(k,o)=>{said.push([T,o.strongMagnitude,o.weakMagnitude,o.duration]);return no?Promise.reject(new Error('no')):Promise.resolve('complete')},reset:()=>{said.push([T,0,0,0]);return Promise.resolve('complete')}});
const PAD={id:'Xbox',index:2,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:motor()};
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[null,null,PAD,null]},configurable:true});process.on('unhandledRejection',e=>{bad++;console.log('NOT CAUGHT',e.message)});
const W=await import(S+'/world.js');W.use((await import(`${S}/run-${process.argv[2]||'kueblis'}.js`)).default);const G=await import(S+'/game.js'),{Rumble}=await import(S+'/rumble.js'),P=await import(S+'/pad.js');
const ok=(x,t)=>{console.log(x?'ok  ':'BAD ',t);if(!x)bad++},r=new G.Ride(),R=new Rumble(),sum={},far=+process.argv[3]||1e9;
const ride=(sec,steer,why)=>{const a=said.length;for(let i=0;i<sec*30;i++){for(let k=0;k<4;k++)r.step(1/120,steer(r));for(const e of r.events.splice(0))R.hear(...e);T+=1/30;R.set(r,1/30);const n=said.length;for(const q of said.slice(R.n||0)){const w=why||(r.rest?'after the end':r.crash?'fall':r.slideW>.3?'slide':r.strain>.3?'wheels skip':r.s<(W.RUN.PLATES_TO||0)?'on the slabs':W.RUN.GRAVEL&&r.s>W.RUN.GRAVEL[0]&&r.s<W.RUN.GRAVEL[1]?'on gravel':'rolling');(sum[w]??=[]).push(q)}R.n=n}return said.slice(a)};
r.reset();r.events.length=0;ok(!ride(3,G.autopilot).length,'no pad was touched: nothing is told');
PAD.axes[0]=.5;P.read();PAD.axes[0]=0;r.reset();while(!r.done&&r.s<far&&T<1500){ride(1,G.autopilot);if(r.crash>4)r.getUp()}ride(8,G.autopilot);
// off the edge on purpose, and pushing off from a stand
for(const s of[400,1500,3000]){r.reset(s,17);ride(5,()=>({steer:1,slide:false,tuck:true}));r.crash?r.getUp():console.log('no fall at',s);ride(4,()=>({steer:0,slide:false,tuck:true}),'pushing')}
r.reset(1500,20,0);r.hit=0;const J=ride(.3,()=>({steer:0,slide:false,tuck:false,hit:false}),'x');void J;delete sum.x;r.events.push(['jab','down']);R.hear('jab','down');ride(.1,G.autopilot,'punch lands');
for(const[k,l]of Object.entries(sum)){const m=i=>l.reduce((a,q)=>a+q[i],0)/l.length,x=i=>Math.max(...l.map(q=>q[i]));console.log(k.padEnd(14),String(l.length).padStart(6),'times  heavy motor',m(1).toFixed(2),'at most',x(1).toFixed(2),'  light',m(2).toFixed(2),'at most',x(2).toFixed(2))}
// a crash at 17 m/s, off the edge and into a car: how long the heavy motor is above .8 and above .3, seconds
const long=by=>{r.reset(1500,17);r.events.length=0;const a=said.length;r.tumble(by);ride(4,G.autopilot,by?'into a car':'off the edge');const l=said.slice(a),f=x=>l.reduce((s,q,i)=>s+(q[1]>x?Math.min(.18,(l[i+1]?.[0]??q[0]+.18)-q[0]):0),0);r.getUp();return[f(.8),f(.3)]},edge=long(null),car=long({s:1501,u:0,v:14,dir:-1,kind:0,id:1});
console.log('heavy motor above .8 / .3:  off the edge',edge.map(x=>x.toFixed(2)).join(' / '),' into a car',car.map(x=>x.toFixed(2)).join(' / '));ok(edge[0]>.2&&car[0]>.55&&car[1]>edge[1],'a crash is hard, into a car harder');
const gap=Math.min(...said.slice(1).map((q,i)=>q[0]-said[i][0]));ok(gap>.029,`never told more often than every ${(gap*1000).toFixed(0)} ms`);ok(said.every(q=>q[1]>=0&&q[1]<=1&&q[2]>=0&&q[2]<=1),'always between 0 and 1');
const n=said.length;for(let i=0;i<30;i++){T+=1/30;R.set(r,1/30,undefined,false)}ok(said.slice(n).length<=2&&!(said.at(-1)[1]+said.at(-1)[2]),'falls still when nobody rides');
const m=said.length;for(const f of on.keydown)f();r.reset(1500,20);ride(2,()=>({steer:0,slide:true,tuck:false}));ok(said.length===m,'after a key was pressed the pad is left alone');
PAD.axes[0]=.5;P.read();PAD.axes[0]=0;PAD.vibrationActuator=motor(true);r.reset(1500,20);ride(2,()=>({steer:0,slide:true,tuck:false}));PAD.vibrationActuator=undefined;ride(1,G.autopilot);await new Promise(f=>setTimeout(f,20));ok(!bad,'a pad that says no, or has no motor, does no harm');process.exit(bad?1:0);
