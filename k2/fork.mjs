// the fork, without the graphics. node fork.mjs [riders] [left or right: which way the first one goes] [metres between them]. FROM=schiers: that road is ridden and the one to Kueblis is the other. LOG=1: the first one's way in numbers
// node fork.mjs all: 1 to 4 riders, both ways, many gaps, from both roads, a line for each kind and only what went wrong in full. TIGHT=1: the others come right behind him and faster, so that they overtake him at the fork
// node fork.mjs again: several rides one after another without loading again
// what has to come out: the first one past AT chooses, or if he falls before the next one, everybody ends on that road, and nobody falls in the mouth by himself (whoever runs into another one does, or was struck by one within the last 4 seconds)
const root=process.env.ROOT||'/home/claude/fork/site';
const W=await import(root+'/world.js'),K=(await import(root+'/run-kueblis.js')).default,S=(await import(root+'/run-schiers.js')).default,HOME=process.env.FROM==='schiers'?S:K;W.use(HOME);const G=await import(root+'/game.js');G.begin(HOME);
const{Race}=await import(root+'/race.js'),{Fork}=await import(root+'/fork.js'),{project}=await import(root+'/lane.js');
const go=n=>{const r=[K,S].find(r=>r.name===n);W.use(r);G.begin(r);return true},prepare=async(r,more)=>{const was=W.RUN;W.use(r);for(const _ of more());W.use(was)};
// CARE: how soon the autopilot brakes here (RUN.BRAKE): a needle curve with a radius of 9 m leaves nothing to spare, and somebody who means to take it knows that
const CARE=[8,5.5,2.2,.6,.8],DT=1/120,AT=K.FORK.AT,SIDE={left:K,right:S};
// R: a race that has been ridden before and begins again, on the road that was chosen last
async function race(home,n,want,gap,salt,{tight=false,log=false,R=null}={}){if(!R){go(home.name);R=new Race(undefined,n);R.fork=new Fork({prepare,go})}const fork=R.fork;await fork.load();if(!fork.ready)throw new Error('the fork is not ready');R.reset(salt);if(fork.way||R.all.some(q=>q.cones.list.length||q.cones.site))throw new Error('something is left of the last ride');
  // they begin a little above the fork, the first one ahead. tight: the others are as fast as he was before he brakes
  R.all.forEach((q,i)=>{q.reset(AT-120-i*gap*(1+.07*(salt%3)),(i&&tight?20:12)+salt%3*1.5,(i%2?-.6:.6)*(salt%2?1:-1));q.own=true;q.mine=true;q.brake=CARE;
    // whoever has somebody close before him rides past him on the other side, if he can, but not in a needle curve
    if(i)q.aside=x=>{if(Math.abs(q.path.at(q.s+6).k)>.05)return x;const m=q.mates.filter(o=>o.path===q.path&&o.s>q.s-1&&o.s<q.s+14).sort((a,b)=>a.s-b.s)[0];return m&&Math.abs(m.u-x)<1.3?(m.u>0?-1.2:1.2):x}});
  const road=SIDE[want],line=r=>fork.line(r),o={first:null,chose:null,by:null,falls:[],sent:0,log:[],t:0,back:[]},say=x=>o.log.push(`${o.t.toFixed(1)} ${x}`);
  // the first one is steered by the autopilot of the road he wants, on its own line, from 60 m before the fork on. so he brakes for the needle curve as somebody would who means to take it
  const pilot=q=>{const L=line(road),p=W.place(q.path,q.s,q.u,0),x=project(L,p[0],p[1],q.s),turn=q.path.at(q.s).h+q.slip-L.at(x[0]).h,slip=turn-2*Math.PI*Math.round(turn/2/Math.PI),was=W.RUN;W.use(road);
    const a=G.autopilot(Object.create(q,{path:{value:L},s:{value:x[0]},u:{value:x[1]},slip:{value:slip},vu:{value:q.v*Math.sin(slip)}}));W.use(was);return a};
  for(let i=0;i<120*70;i++){const A=R.all,inp=A.map((q,no)=>q.crash?{steer:0}:!o.chose&&no===0&&q.way>AT-60&&q.path!==line(road)?pilot(q):G.autopilot(q));
    if(log&&i%12===0){const q=A[0];console.log(q.s.toFixed(1),q.u.toFixed(2),'v',q.v.toFixed(1),'slip',q.slip.toFixed(2),'steer',inp[0].steer.toFixed(2),'slide',inp[0].slide?1:0,q.slideW.toFixed(2),'half',W.halfAt(q.s).toFixed(2),W.RUN.name)}
    const v=A.map(q=>q.v);R.step(DT,...inp);o.t+=DT;A.forEach((q,i)=>{if(q.sway||Math.abs(q.v-v[i])>1)q.hurt=o.t});const r=fork.step(A,(p,F)=>R.change(p,F));
    if(fork.first&&fork.first!==o.first){const w=o.first;o.first=fork.first;if(w&&!w.crash&&!w.fell)o.stolen=1;say(`rider ${o.first.no+1} chooses${w?` now, rider ${w.no+1} was let go`:', he is the first past the fork'}: `+A.map(q=>`${q.s.toFixed(1)}/${q.u.toFixed(1)} v${q.v.toFixed(0)}`).join('  '))}
    if(r){o.chose=r.name;o.by=fork.by;for(const q of fork.sent)q.hurt=null;o.sent=fork.sent.length;say(`chosen ${r.name} by ${fork.by.no+1}${o.sent?`, set back: ${fork.sent.map(q=>q.no+1)}`:''}: `+A.map(q=>`${q.s.toFixed(1)}/${q.u.toFixed(2)} v${q.v.toFixed(1)} slip${q.slip.toFixed(2)}`).join('  '))}
    for(const q of A){if(q.events.some(e=>e[0]==='fork')){q.hurt=null;o.early=(o.early||0)+1;say(`rider ${q.no+1} rode out of the mouth before the choice was made, set back`)}q.events.length=0;if(q.crash&&!q.said){q.said=q.fell=1;const f=q.fall,other=!!(f.mate||f.from)||o.t-(q.hurt??-9)<4,x={no:q.no+1,s:q.s,u:q.u,v:q.v,other,car:!!f.by,before:!o.chose};o.falls.push(x);say(`rider ${x.no} falls at ${x.s.toFixed(1)}/${x.u.toFixed(2)} v${x.v.toFixed(1)}${other?' over another one':f.by?' into a car':''} ${q.why}`)}
      if(q.crash>2.4){R.up(q);q.said=0}if(!Number.isFinite(q.s+q.u+q.v))throw new Error('nan')}
    if(o.chose&&A.every(q=>q.way>AT+300))break}
  // mouth: who fell there by himself. right: the first one had his way, and everybody is on that road
  o.mouth=o.falls.filter(x=>!x.other&&!x.car&&x.s>AT-30&&x.s<AT+60);const his=o.by===R.all[0]?road:home;o.right=!o.stolen&&o.by===o.first&&o.chose===his.name&&R.all.every(q=>q.path===R.path&&q.way>AT+300)&&W.RUN===his;o.other=o.by!==R.all[0];o.R=R;return o}
if(process.argv[2]==='all'){let bad=0;const opt={tight:!!process.env.TIGHT},gaps=[1.2,3,6,10,15,22,30,40,50,80];
  for(const home of[K,S])for(const want of['left','right'])for(const n of[1,2,3,4]){let ok=0,all=0,sent=0,touch=0,let_=0;const no=[];for(const g of n>1?gaps:[0])for(const salt of[1,2,3]){const o=await race(home,n,want,g,salt,opt);all++;sent+=o.sent;let_+=o.other?1:0;touch+=o.falls.filter(x=>x.other||x.car).length;if(o.right&&!o.mouth.length)ok++;else no.push(`   gap ${g} salt ${salt}\n      `+o.log.join('\n      '))}
    bad+=all-ok;console.log(`${home.name} ridden, ${n} rider${n>1?'s':''}, the first goes ${want}: ${ok} of ${all} right, ${sent} set back, ${touch} falls over each other, ${let_} times another one was there first, or he fell`);for(const l of no.slice(0,+(process.env.SHOW||2)))console.log(l)}
  console.log(bad?`${bad} WRONG`:'all right');process.exit(bad?1:0)}
// again: five rides one after another, as with R after the finish, now to the one side and now to the other. the world stays until the fork
if(process.argv[2]==='again'){let bad=0;for(const n of[1,2,3,4])for(const l of[['right','left','right','right','left'],['left','left','right','left','right']]){let R=null,home=K;const o_=[];for(const[i,want]of l.entries()){const o=await race(home,n,want,30,i+1,{R});R=o.R;home=W.RUN;const cones=R.a.cones.list.length;o_.push(`${want} ${o.chose}${o.right&&!o.mouth.length&&cones===5?'':' WRONG'}`);bad+=!(o.right&&!o.mouth.length&&cones===5)}console.log(n,'riders:',o_.join(', '))}
  console.log(bad?`${bad} WRONG`:'all right');process.exit(bad?1:0)}
const N=+(process.argv[2]||2),want=process.argv[3]||'right',GAP=+(process.argv[4]||50);
for(let k=0;k<3;k++){const o=await race(HOME,N,want,GAP,+(process.env.SALT??100)+k,{tight:!!process.env.TIGHT,log:!!process.env.LOG}),R=o.R;console.log(`run ${k}, ${W.RUN.name}, ${o.t.toFixed(1)} s, ${o.right?'right':'WRONG'}, ${o.mouth.length} falls in the mouth\n  `+o.log.join('\n  '));console.log('  now',R.all.map(q=>`${q.s.toFixed(0)}/${q.u.toFixed(1)} v${q.v.toFixed(1)}`).join('  '),'cars',R.traffic.list.length,'to come',R.traffic.cars.filter(c=>c.at>0).length,'cones',R.a.cones?.list.length,'finish',W.FINISH)}
