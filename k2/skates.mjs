// The freeskates while they are ridden (site/v-skates.js, site/pump.js): do all four wheels stay on the road and both soles on their plates, whatever he does? node k2/skates.mjs [build=heavy] [seed=7 n=12] [all=1] [road=schiers goofy=1]
// random keys through the whole chain of the game (Ride, Feel, Figure.pose), slowly and fast, regular and goofy, the player and Nico, with punches. looked at: how far each wheel is off the road, how far a plate is tilted, whether the foot lies flat on it, joints and limbs (limits.mjs), hands over the road, how fast and how suddenly he moves
// a punch goes through him here and there, on the longboard as well (Figure.fist in motion.js): that is told, but it does not count as wrong. how fast he moves in it and how suddenly does count, with limits of its own (HIT)
// road: no random keys but a whole ride there by the autopilot, with cars and Nico, up to the line. only there does he really brake and swerve, and swings his arms for it
// and how he falls off them, 24 times from 20 to 80 km/h: do the plates part, does none sink into the road, fly up or get shot away
// and how he gets going: evenly, as hard as the numbers in vehicles.js say, and without a shoe on the road
const A=process.argv.slice(2),val=(n,d)=>A.find(x=>x.startsWith(n+'='))?.slice(n.length+1)??d,build=val('build','strong');
const{measure,faults,M,spots,SITE}=await import('./limits.mjs'),mo=await import(SITE+'/motion.js'),W=await import(SITE+'/world.js'),ROAD=val('road',''),K=(await import(`${SITE}/run-${ROAD||'kueblis'}.js`)).default;W.use(K);
const G=await import(SITE+'/game.js');G.begin(K);const V=await import(SITE+'/vehicles.js'),{looks}=await import(SITE+'/looks.js'),{rig,NC,STAGE}=await import(SITE+'/moves.js'),{lift}=await import(SITE+'/sides.js');await V.need('skates');
const H=V.here('skates'),{fig,boneQ,boneT,joints}=rig(M,spots,build,H),{xf,rotv}=mo,{abs,hypot,min,max,floor,asin,atan2,sin,cos}=Math,J=fig.skel.J,bone=n=>M.bones.indexOf(n),path=new W.Path(),DEG=180/Math.PI;let bad=0;mo.MOVES.build=[build,build];
const ok=(t,is,x)=>{if(!is)bad++;console.log(is?'ok   ':'WRONG',t,...(x===undefined?[]:[x]))};
// ---------- how he gets going
if(!ROAD){const still={list:[],step(){},clear(){},view:()=>[]},run=(on,v0)=>{const r=new G.Ride(path);r.vehicle=on;r.mate=null;r.reset(6484,v0);r.traffic=still;r.mine=true;const l=[];let said=0;for(let i=0;i<60*4;i++){r.step(1/60,{steer:0,slide:false,tuck:true});said+=r.events.splice(0).filter(e=>e[0]==='push').length;l.push([r.v,r.surge*60])}return{l,said}},p=run('skates',2),q=run('board',2),at=(l,v)=>l.findIndex(x=>x[0]>v)/60;
  ok('no shoe on the road',p.said===0&&q.said>0,`${p.said}, longboard ${q.said}`);const s=p.l.slice(60,90).map(x=>x[1]);ok('he gains speed all the time and not in pushes',min(...s)>.4*max(...s),`${min(...s).toFixed(2)} to ${max(...s).toFixed(2)} m/s2`);
  const a=at(p.l,8),b=at(q.l,8);ok('from a walk to 29 km/h about as soon as on the longboard',a>0&&a<b*1.35,`${a.toFixed(1)} s, longboard ${b.toFixed(1)} s`)}
// ---------- rides
const aloft=(r,p)=>{const m=r.m,P=[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);let s=r.s,u=r.u;for(let i=0;i<5;i++){const a=W.place(path,s,u,0),h=path.at(s).h,x=P[0]-a[0],y=P[1]-a[1];s+=x*sin(h)+y*cos(h);u+=x*cos(h)-y*sin(h)}aloft.off=abs(u)-W.halfAt(s);return P[2]-W.place(path,s,u,lift(path,s,u))[2]};
const pose=v=>{fig.mix(v.cur.map(c=>{const k=c.clip*NC+min(NC-1.001,max(0,c.t*60)),i=floor(k);return{i,f:k-i,w:c.w}}),boneQ,boneT);return fig.pose(v,path)},WHEELS=['wheel_fl','wheel_fr','wheel_bl','wheel_br'].map(bone);
// one picture: what is wrong in it goes to add, the worst of all into W_
const W_={},look=(Q,o,at,add)=>{H.PLATES.forEach((P,i)=>{const z=Q[bone(P.bones[0])],F=Q[bone(P.foot)],B=Q[bone(P.foot.replace('foot','ball'))],a=rotv(z,P.ahead),u=rotv(z,[0,0,1]),yaw=atan2(a[0],a[1]),g=abs(asin(max(-1,min(1,u[0]*cos(yaw)-u[1]*sin(yaw)))))*DEG;W_.tilt=max(W_.tilt,g);if(g>29)add('a plate is tilted',g,at,'°');
      for(const k of[i,i+2]){const c=xf(Q[WHEELS[k]],H.wheels[k]),h=abs(aloft(o.r,[c[0],c[1],c[2]-(c[2]-H.lowest(z,k))]))*1e3;W_.off=max(W_.off,h);if(h>(ROAD?4:1.5))add('a wheel off the road',h,at,'mm')}
      // under heel and ball the sole and the plate it stands on
      for(const e of[-.03,.03]){const s=xf(F,[P.c[0],P.c[1]+e,-STAGE.GRIP]),d=xf(z,[P.c[0],P.c[1]+e,0]),b=xf(B,[P.c[0],P.c[1]+e,-STAGE.GRIP]),h=max(hypot(...s.map((x,j)=>x-d[j])),hypot(...b.map((x,j)=>x-d[j])))*1e3;if(h>.5)add('a sole off its plate',h,at,'mm')}});
    for(const[k,v,unit]of faults(Q,{fig,joints},{push:true,jab:!!o.life.jab}).l)if(!/board/.test(k))add((o.life.jab?'(punch) ':'')+k,unit==='cm'?v*100:v,at,unit);
    for(const a of fig.arms){const z=xf(Q[a.hand],a.puck)[2];W_.low=min(W_.low,z);if(z<.04)add('a hand at the road',(.04-z)*100,at,'cm')}};
let seed=+val('seed',7);const rnd=()=>(seed=seed*16807%2147483647)/2147483647,N=+val('n',12),LIM={pelvis:[5.6,260],spine_03:[5.4,280],head:[8,330],hand_l:[15,900],hand_r:[15,900],calf_l:[6,380],calf_r:[6,380],foot_l:[4,300],foot_r:[4,300]},PTS=Object.keys(LIM),
  // in a punch more is let through: about a tenth more than there is of it on the longboard with the same keys
  HIT={...LIM,pelvis:[6,360],spine_03:[7.3,320],head:[14,380],hand_l:[20.5,1100],hand_r:[20.5,1100]};
const says=(o,when,v)=>`${when}, ${(v*3.6).toFixed(0)} km/h: ${o.cur.map(c=>['toe','heel','up'][c.clip]+' '+c.t.toFixed(2)+' x '+c.w.toFixed(2)).join(' + ')}, lean ${(o.lean*57.3).toFixed(0)}°${o.life.kick.k>.02?', pumping '+o.life.kick.k.toFixed(2):''}${o.life.jab?', punch':''}`,where=Q=>PTS.map(n=>xf(Q[bone(n)],J[bone(n)])),
  fast=(x,p,q,at,add,jab)=>PTS.forEach((n,k)=>{const L=(jab?HIT:LIM)[n],v=hypot(...x[k].map((z,j)=>z-p[k][j]))*60;if(v>L[0])add(`${n} is fast${jab?' in a punch':''}`,v,at,'m/s');if(q){const a=hypot(...x[k].map((z,j)=>z-2*p[k][j]+q[k][j]))*3600;if(a>L[1])add(`${n} jerks${jab?' in a punch':''}`,a,at,'m/s2')}}),
  book=()=>{const w=new Map();Object.assign(W_,{off:0,tilt:0,low:9});return[w,(k,v,at,unit)=>{const q=w.get(k)??{n:0,v:0,at,unit};q.n++;if(v>q.v){q.v=v;q.at=at}w.set(k,q)}]},
  tell=(who,w,n)=>{const l=[...w].sort((a,b)=>b[1].n-a[1].n);ok(`${who}: ${n} pictures, wheels up to ${W_.off.toFixed(1)} mm off the road, plates tilted up to ${W_.tilt.toFixed(0)}°, hands ${(W_.low*100).toFixed(0)} cm over the road`,!l.some(q=>q[0][0]!=='('));for(const[k,q]of l.slice(0,A.includes('all=1')?99:12))console.log(`   ${k}: ${q.n} times, worst ${q.v.toFixed(1)} ${q.unit} at ${q.at}`)};
// ---------- falls. h: how high a plate is over the road, by its middle, as long as it is on it
if(!ROAD){const{Fall}=await import(SITE+'/body.js'),l=[];let low=9,top=0,fast=0,spin=0,broken=0;const T0=performance.now();
  for(let k=0;k<24;k++){const v=[20,50,80][k%3]/3.6,g=new G.Ride(path);g.vehicle='skates';g.build=build;g.traffic.clear();g.traffic.step=()=>{};g.mate=null;g.reset(6400+k*7.7,v,0);looks[0][5]=k>>1&1;for(let i=0;i<170;i++){g.step(1/120,{steer:G.autopilot(g).steer,slide:k%4>1&&i>60,side:k&1?1:-1,tuck:k%4===1});g.events.length=0;g.v=v}g.tumble();const o=g.view(),Q=pose({...o,fall:null}),
      f=new Fall(Q,o.r.m,joints,bone,spots.slice(0,4).map(q=>({...q,p:xf(Q[q.b],q.c)})),path,o.fall,{...mo,names:M.bones,pieces:q=>H.pieces(q,fig),wall:null,walls:null,land:null,things:[]});
    for(let i=1;i<=960;i++){f.step();if(i%4===0)for(const b of f.more){const h=aloft({m:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],s:g.s,u:g.u},b.x);if(!isFinite(h))broken++;if(aloft.off<-.1){low=min(low,h);top=max(top,h)}fast=max(fast,hypot(...b.v)-v);spin=max(spin,hypot(...b.w))}if(i===480)l.push(hypot(...f.more[0].x.map((x,j)=>x-f.more[1].x[j])))}}
  looks[0][5]=0;l.sort((a,b)=>a-b);ok('falls: the plates part and stay on the road',!broken&&l[2]>.5&&low>.0&&top<2.5&&fast<4&&spin<46,`after 2 s ${l[0].toFixed(1)} to ${l.at(-1).toFixed(1)} m apart, a plate ${(low*100).toFixed(1)} to ${(top*100).toFixed(0)} cm over the road, at most ${fast.toFixed(1)} m/s faster than he was, ${spin.toFixed(0)} rad/s`)}
// ---------- a whole ride down a road
if(ROAD){const goofy=+val('goofy',0),[w,add]=book();looks.forEach(l=>l[5]=goofy);const r=new G.Ride();r.vehicle='skates';r.build=build;r.goal=K.NICO.DEMO;r.reset();r.mine=true;let n=0,falls=0,p=null,q=null;
  for(let f=0;f<60*1900&&!r.done;f++){r.step(1/60,G.autopilot(r));for(const e of r.events.splice(0))if(e[0]==='crash')falls++;if(r.crash>1.5)r.getUp();if(r.done)break;if(r.crash){p=q=null;continue}   // over the line it is rest.js that moves him (rest.mjs)
    const o=r.view(),Q=pose(o),at=says(o,`${r.s.toFixed(0)} m`,r.v),x=where(Q);if(f%4===0){n++;look(Q,o,at,add)}if(p)fast(x,p,q,at,add,o.life.jab);q=p;p=x}
  ok(`${ROAD} to the end`,r.done,`${r.done?.t.toFixed(0)} s, ${falls} falls`);tell(`${build}, ${goofy?'goofy':'regular'}`,w,n)}
else for(const goofy of[0,1])for(const nico of[0,1]){const[w,add]=book();let n=0;
  for(let i=0;i<N;i++){looks.forEach(l=>l[5]=goofy);const r=new G.Ride(path);r.vehicle='skates';r.build=build;if(nico)r.feel=new mo.Feel(mo.STYLES.nico);r.traffic.list.length=0;r.traffic.step=()=>{};const v=i%3?8+rnd()*17:2+rnd()*6;r.reset(6484,v);r.mine=true;r.mate=null;let st=0,tk=false,sl=0,hit=0,next=0,p=null,q=null;
    for(let f=0;f<60*10;f++){const t=f/60;if(t>next){next=t+.10+rnd()*1.5;st=rnd()<.3?0:rnd()*2-1;tk=rnd()<.5;sl=rnd()<.4?(rnd()<.5?1:-1):0;hit=rnd()<.15}
      for(let k=0;k<2;k++){r.step(1/120,{steer:st,tuck:tk,slide:!!sl,side:sl,hit:hit&&!k});hit=0;if(r.s>6490)r.s=6486;r.u*=.97;r.v=v;r.events.length=0}
      const o=r.view(),Q=pose(o),at=says(o,`ride ${i} ${t.toFixed(2)} s`,v);
      if(f%4===0){n++;look(Q,o,at,add)}
      const x=where(Q);if(p&&f>30)fast(x,p,q,at,add,o.life.jab);q=p;p=x}}
  tell(`${build}, ${goofy?'goofy':'regular'}, ${nico?'Nico':'rider'}`,w,n)}
console.log(bad?bad+' WRONG':'skates: all right');process.exit(bad?1:0);
