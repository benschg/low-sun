// Does he get away from the pickup when he wants to? letgo.mjs [road]: holds on for four seconds, then does one thing for as long as said: how long until he is free, whether he is taken again by himself within the next eight seconds, and how fast he is after three
const S=process.env.SITE||new URL('../site',import.meta.url).pathname,W=await import(S+'/world.js'),G=await import(S+'/game.js'),[,,road='filisur']=process.argv,run=(await import(`${S}/run-${road}.js`)).default;W.use(run);G.begin(run);
const WAYS={punch:[.1,{hit:true}],slide:[.4,{slide:true}],'slide, short':[.12,{slide:true}],tuck:[2,{tuck:true}],'tuck, held since before':[2,{tuck:true},{tuck:true}],left:[2,{steer:-1}],right:[2,{steer:1}],'left, short':[.35,{steer:-1}],nothing:[2,{}]};
for(const[name,[long,does,before={}]]of Object.entries(WAYS)){const row=[];for(const[from]of run.TOW){let seed=1;Math.random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646};
  const g=new G.Ride();g.salt=g.ride=2;g.goal=run.NICO.DEMO;g.reset(from-420,14,0);let on=0,off=0,how='',back=0,v=0,fell='';
  for(let i=0;i<60*120;i++){const a=G.autopilot(g);let b=a;if(on&&!off)b={...a,slide:false,tuck:false,steer:0,hit:false,...before,...(g.time-on>4&&g.time-on<4+long?{...does,...does.hit?{hit:g.time-on<4+1/60}:{}}:{})};
    else if(off&&g.time-off<8)b={...a,slide:false,hit:false};
    else if(!on){const q=g.traffic.list.find(q=>q.tow&&!q.gone&&!q.wait&&q.s-g.s>2.8&&q.s-g.s<45),d=q&&q.s-g.s;if(q)b={...a,slide:false,steer:Math.max(-1,Math.min(1,(q.u-g.u)*.8-g.vu*.6)),tuck:d>14&&a.tuck,hit:d<25&&!g.asks}}
    g.step(1/60,b);for(const e of g.events.splice(0)){if(e[0]==='tow'&&e[1]==='on'){if(!on)on=g.time;else if(off&&!back)back=g.time-off}else if(e[0]==='tow'&&on&&!off&&e[1]!=='near'){off=g.time;how=e[1]}if(e[0]==='crash')fell=` fell at ${g.s|0}`}
    if(off&&!v&&g.time-off>3)v=g.v*3.6;if(fell||off&&g.time-off>8||on&&g.time-on>8&&!off)break}
  row.push(!on?'never held'+fell:!off?'stays on':how==='end'?'end of the stretch':`free after ${(off-on-4).toFixed(2)} s, ${back?`TAKEN AGAIN after ${back.toFixed(2)} s`:`${v.toFixed(0)} km/h`}${fell}`)}
  console.log(name.padEnd(24),row.join(' | '))}
