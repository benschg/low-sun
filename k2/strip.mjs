// the parking strip above the fork (junction 10) together with the fork, without the graphics: node strip.mjs. it comes from the grid of sides.js, the mouth beside it from mouth.js, and somebody rides from the one onto the other while it is still open which way they go
// 1. alone over the strip and back onto the road: that is Kueblis. 2. alone from the strip into the road to Schiers. 3. the first one chooses while a second one is on the strip: that one is not set back
// for each: what was chosen, how hard the board and the camera are jerked, m/s from one step to the next, and where. ! marks what is wrong. a fall is right only beyond everything paved. LOG=1: every ride, not only a line for each kind
const root=process.env.ROOT||'/home/claude/site';
const W=await import(root+'/world.js'),K=(await import(root+'/run-kueblis.js')).default,S=(await import(root+'/run-schiers.js')).default;W.use(K);const G=await import(root+'/game.js');G.begin(K);
const{Race}=await import(root+'/race.js'),{Fork}=await import(root+'/fork.js'),{project}=await import(root+'/lane.js'),{over}=await import(root+'/sides.js');
const go=n=>{const r=[K,S].find(r=>r.name===n);W.use(r);G.begin(r);return true},prepare=async(r,from,more)=>{const was=W.RUN;W.use(r);for(const _ of more());W.use(was)};
const DT=1/120,AT=K.FORK.AT,CARE=[8,5.5,2.2,.6,.8],{clamp,mix,sst}=W,{abs,max,round,hypot,sin,PI}=Math;   // CARE: see fork.mjs
// keeps to a line u(s). out: over the strip, U metres to the right, back: and back onto the road before it ends
const keep=(q,line)=>{const x=q.s+q.v*.12,vu=(line(x+.5)-line(x-.5))*q.v,need=q.v*q.v*q.path.at(q.s).k;return{steer:clamp((26*(line(x)-q.u)+9*(vu-q.vu)+.18*need+1.5*q.vu)/9.4,-1,1),slide:false,tuck:false}};
const out=U=>s=>mix(.8,U,sst(2160,2178,s)),back=U=>{const[a,b]=U>4?[2196,2216]:U>3?[2204,2224]:[2212,2234];return s=>mix(out(U)(s),.6,sst(a,b,s))};
// the autopilot of another road than the one that is ridden, on its line
const pilot=(q,road,L)=>{const p=W.place(q.path,q.s,q.u,0),x=project(L,p[0],p[1],q.s),t=q.path.at(q.s).h+q.slip-L.at(x[0]).h,slip=t-2*PI*round(t/2/PI),was=W.RUN;W.use(road);const a=G.autopilot(Object.create(q,{path:{value:L},s:{value:x[0]},u:{value:x[1]},slip:{value:slip},vu:{value:q.v*sin(slip)}}));W.use(was);return a};
// how much faster board and camera get from one step to the next. a jump on purpose, when somebody is set back, is no jerk
const jerks=()=>{const o={board:0,cam:0};let was=null;return[o,(q,cut)=>{if(q.crash||cut){was=null;return}const P=q.root().P[2],C=q.view().c.c,v=was&&[(P-was.P)/DT,...[0,1,2].map(i=>(C[i]-was.C[i])/DT)];
  if(was?.v){const a=abs(v[0]-was.v[0]),b=hypot(...[1,2,3].map(i=>v[i]-was.v[i])),at=`${q.s.toFixed(0)}/${q.u.toFixed(1)}`;if(a>o.board){o.board=a;o.at=at}if(b>o.cam){o.cam=b;o.cs=at}}was={P,C,v}}]};
async function start(n){go('kueblis');const R=new Race(undefined,n);R.fork=new Fork({prepare,go});await R.fork.load();R.reset(1);R.traffic.cars=[];for(const q of R.all){q.own=q.mine=true;q.brake=CARE}return R}
// beyond: whether he lies beyond everything paved, so that the fall is right
const beyond=(R,q)=>{const p=W.place(q.path,q.s,q.u,0);return over(q.path,q.s,q.u)>.15&&R.fork.mouth.out(p[0],p[1])>.15};
let bad=0,line=null;const say=(kind,ok,o,text)=>{if(line?.kind!==kind){tell();line={kind,n:0,ok:0,fell:0,board:0,cam:0}}line.n++;line.ok+=ok;line.fell+=!!o.fell;bad+=!ok;if(o.board>line.board){line.board=o.board;line.at=o.at}if(o.cam>line.cam){line.cam=o.cam;line.cs=o.cs}if(!ok||process.env.LOG)console.log(ok?'   ':' ! ',text,'chose',o.chose||'nothing',o.when||'',o.fell||'','board',o.board.toFixed(2),'at',o.at,'camera',o.cam.toFixed(2),'at',o.cs)};
const tell=()=>line&&console.log(`${line.kind}: ${line.ok} of ${line.n} right, ${line.fell} fell over the edge of the paving, board at most ${line.board.toFixed(2)} m/s at ${line.at}, camera ${line.cam.toFixed(2)} at ${line.cs}`);
const where=q=>`${q.s.toFixed(1)}/${q.u.toFixed(1)} v${q.v.toFixed(1)}`;
for(const U of[2.6,3.2,4,5])for(const v of[9,12,13.5,16,19]){const R=await start(1),q=R.a,[o,see]=jerks();q.reset(2150,v,.6);for(let i=0;i<120*20&&q.s<2275&&!q.crash;i++){R.step(DT,keep(q,back(U)));q.v=Math.min(q.v,v);const r=R.fork.step(R.all,(p,F)=>R.change(p,F));if(r){o.chose=r.name;o.when=where(q)}q.events.length=0;see(q)}if(q.crash)o.fell='FELL '+where(q);
  say('over the strip and back onto the road',o.chose==='kueblis'&&!o.fell,o,`u ${U} v ${v}`)}
for(const U of[2.6,3.2,4,5])for(const from of[2190,2200,2208,2213])for(const v of[8,10.5]){const R=await start(1),q=R.a,L=R.fork.line(S),[o,see]=jerks();q.reset(2150,v,.6);for(let i=0;i<120*20&&q.s<2275&&!q.crash;i++){R.step(DT,o.chose==='schiers'?G.autopilot(q):q.way>from?pilot(q,S,L):keep(q,out(U)));if(q.way<from)q.v=Math.min(q.v,v);const r=R.fork.step(R.all,(p,F)=>R.change(p,F));if(r){o.chose=r.name;o.when=where(q)}q.events.length=0;see(q)}if(q.crash)o.fell='FELL '+where(q);
  say('from the strip into the road to Schiers',o.fell?beyond(R,q):o.chose==='schiers',o,`u ${U} v ${v} from ${from} on`)}
for(const road of[K,S])for(const U of[2.6,4,5])for(const gap of[4,8,12,16,22,30,40])for(const v of[9,12.5]){const R=await start(2),[a,b]=R.all,L=R.fork.line(road),[o,see]=jerks();a.reset(AT-60,11,-.4);b.reset(AT-60-gap,v,.6);let sent=false;
  for(let i=0;i<120*30&&b.way<2290&&!b.crash&&!a.crash;i++){R.step(DT,o.chose||a.way<AT-40?G.autopilot(a):pilot(a,road,L),o.chose&&b.way>(o.chose==='schiers'?2190:2212)||b.way>2240?G.autopilot(b):keep(b,back(U)));if(!o.chose)b.v=Math.min(b.v,v);const r=R.fork.step(R.all,(p,F)=>R.change(p,F));let cut=b.events.some(e=>e[0]==='fork');
    if(r){o.chose=r.name;o.when=where(b);cut=cut||R.fork.sent.includes(b)}sent=sent||cut;for(const q of R.all)q.events.length=0;see(b,cut)}const q=b.crash?b:a;if(q.crash)o.fell='FELL '+where(q);
  say(`the first one goes to ${road.FORK.NAME}, the second is on the strip`,o.chose===road.name&&!o.fell&&!sent,o,`u ${U} v ${v} ${gap} m behind${sent?' SET BACK':''}`)}
tell();console.log(bad?`${bad} WRONG`:'all right');process.exit(bad?1:0);
