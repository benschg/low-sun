// the end of a ride (site/rest.js) with the real rider's bones and skin, on every road, on slopes and in tilted bends, both ways round, in the build that is asked for: do the feet stand still, do knees and elbows bend as far as they may, does a joint jump, is the hand on the board, does the board go through him? node rest.mjs [road] [build=heavy] [all=1: what every one did] [vehicle=cruise: on what else, vehicles.js] [solo=1: without the others] [rest=30: rolls out so many metres, to try]
// a vehicle with an end of its own (ending) is measured in that one, and two plates (freeskates) besides: do they jump, are they in the road or over it, is he on them, is anything of him in them?
// and then two to four of them together: does anybody stand in, or roll through, another one or a car?
const S=new URL(process.env.SITE?`file://${process.env.SITE}/`:'../site/',import.meta.url).href,want=process.argv[2]&&!process.argv[2].includes('=')?[process.argv[2]]:['kueblis','schiers','rueti','heuberg','lapunt','filisur'],all=process.argv.includes('all=1');
const{Feel,STYLES,MOVES,rotv,xf}=await import(S+'motion.js'),W=await import(S+'world.js'),G=await import(S+'game.js'),{Rest,around}=await import(S+'rest.js'),{Race}=await import(S+'race.js'),{looks}=await import(S+'looks.js');
const{abs,min,max,hypot,acos,floor,round,PI}=Math,DEG=PI/180,{sub,add,mul,dot,nrm,cross,mix,clamp}=W,len=a=>hypot(...a);
const{M,spots,points,faults}=await import('./limits.mjs'),{rest:bnd,bi,bw}=points(),N=M.bones,ix=n=>N.indexOf(n),word=process.argv.find(x=>x.startsWith('build='))?.slice(6);if(word)MOVES.build=Array(4).fill(word);
const V=await import(S+'vehicles.js'),on=V.mount(process.argv.find(x=>x.startsWith('vehicle='))?.slice(8)),Z_=on.size,{fig,joints,boneQ:bq,boneT:bt}=(await import(S+'moves.js')).rig(M,spots,word||'strong',await V.need(on)),J=fig.skel.J;
// an end of its own, if the vehicle has one, and its two plates, if it is a pair of them (v-skates.js)
const GAP=(await import(S+"moves.js")).STAGE.GRIP,H=V.here(on),End=H?.ending?.(Rest)||Rest,PL=H?.ending&&H.PLATES||null;
const list=cur=>cur.map(c=>{const k=c.clip*M.clip+min(M.clip-1.001,max(0,c.t*60)),i=floor(k);return{i,f:k-i,w:c.w}});
// the skin that must stay clear of the board: trousers, shirt, bare skin, but neither shoes nor the arms, one point of every few
const own=N.map(n=>/^(thigh|calf|pelvis|spine)/.test(n)),skin=[];for(const p of M.parts)if(!/deck|wheel|truck|grip|puck/.test(p.name))for(let i=p.off;i<p.off+p.n;i+=5){let w=0;for(let k=0;k<4;k++)if(own[bi[i*4+k]])w+=bw[i*4+k];let t=0;for(let k=0;k<4;k++)t+=bw[i*4+k];if(w>.9*t)skin.push(i)}
const at_=(Q,i)=>{const p=[bnd[i*3],bnd[i*3+1],bnd[i*3+2]],o=[0,0,0];let t=0;for(let k=0;k<4;k++){const w=bw[i*4+k];if(!w)continue;const q=xf(Q[bi[i*4+k]],p);t+=w;for(let j=0;j<3;j++)o[j]+=w*q[j]}return o.map(x=>x/t)};
// his shoes, for what must not lie in them
const sole=N.map(n=>/^(foot|ball)/.test(n)),shoe=[];if(PL)for(const p of M.parts)if(!/deck|wheel|truck|grip|puck/.test(p.name))for(let i=p.off;i<p.off+p.n;i+=3)if(sole[bi[i*4]]&&bw[i*4]>200)shoe.push(i);
const JOINTS=['pelvis','spine_03','head','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r','calf_l','calf_r','foot_l','foot_r','deck'],BAR=[Z_.axle,-.066],HOOK=[.118,.034],SOLE=.0201;
const ang=(a,b)=>acos(clamp(dot(a,b)/len(a)/len(b),-1,1))/DEG;
// the limits. jumps are high because he stamps on the tail and catches the board, and a foot that comes down stops at once; without that nothing comes near them
// ---------- one of them, from the line until he has waited a while. answers with what was worst, and when
function one(R,path,secs=17){const w={},pl=[],top=(k,x,t,p='')=>{if(!(w[k]?.[0]>=x))w[k]=[x,t,p]};let last=null,was=null,stand=[null,null],n=0;
  for(let i=0;i<secs*120;i++){R.g.events.length=0;R.step(1/120);if(!R.g.rest)return{fell:[1,R.t,'']};if(i&1)continue;const v=R.view();fig.mix(list(v.cur),bq,bt);const Q=fig.pose(v,path),t=R.t,o=R.root(),x0=R.c.hx.x,y0=R.c.hy.x,go=p=>{const[X,Y]=R.out(x0+p[0],y0+p[1]);return[X,Y,o.P[2]+p[2]]},P=Object.fromEntries(JOINTS.map(k=>[k,xf(Q[ix(k)],J[ix(k)])])),Z=JOINTS.map(k=>go(P[k]));
    if(PL)plates(R,Q,go,top,t,pl,i>>1);
    // jumps: how much the way of a joint in one picture differs from that in the one before, in cm. 60 pictures a second
    if(last&&was)JOINTS.forEach((k,j)=>top(k==='deck'?'jump of the board':/hand/.test(k)?'jump of a hand':/foot/.test(k)?'jump of a foot':'jump',len(sub(sub(Z[j],last[j]),sub(last[j],was[j])))*100,t,k));was=last;last=Z;
    // feet: the ball stays where it came down, on the ground
    R.feet.forEach((f,j)=>{const g=fig.legs[j],bl=g.sole.find(q=>q!==g.ft),p=go(xf(Q[bl],J[bl]));p[2]-=H?.SHOE||0;if(R.rolls||f.on||f.air){stand[j]=null;return}stand[j]??=p;top('foot slides, cm',hypot(p[0]-stand[j][0],p[1]-stand[j][1])*100,t,'lr'[j]);top('foot over or in the ground, cm',abs(p[2]-SOLE-R.ground(p[0],p[1]))*100,t,'lr'[j])});
    if(R.w<1)continue;
    // knees and elbows: 180 is straight. a knee goes ahead of the line from hip to ankle, an elbow behind that from shoulder to wrist
    fig.legs.forEach((g,j)=>{const s=xf(Q[g.th],g.S),e=xf(Q[g.ca],g.E),f=xf(Q[g.ft],g.W),k=ang(sub(s,e),sub(f,e)),n=nrm(sub(f,s)),u=sub(sub(e,s),mul(n,dot(sub(e,s),n))),face=rotv(Q[ix('pelvis')],[0,-1,0]),toe=rotv(Q[g.ft],[0,-1,0]);top('knee bent, degrees',180-k,t,'lr'[j]);if(len(u)>.02)top('knee off the way of toes and hips, degrees',ang([u[0],u[1],0],nrm(add(nrm([face[0],face[1],0]),nrm([toe[0],toe[1],0])))),t,'lr'[j]);
      const tw=Math.atan2(cross(face,toe)[2],dot(face,toe))/DEG*(j?-1:1);top('foot turned in against the hips, degrees',-tw,t,'lr'[j]);top('foot turned out, degrees',tw,t,'lr'[j])});
    fig.arms.forEach((a,j)=>{const s=xf(Q[a.up],a.S),e=xf(Q[a.lo],a.E),f=xf(Q[a.hand],a.W);top('elbow bent, degrees',180-ang(sub(s,e),sub(f,e)),t,'lr'[j])});
    const yaw=q=>{const d=rotv(q,[0,-1,0]);return Math.atan2(d[0],d[1])/DEG},d_=(a,c)=>abs(a-c-360*round((a-c)/360));// a chest that is bent right down to the road looks no way
    if(hypot(...rotv(Q[ix('spine_03')],[0,-1,0]).slice(0,2))>.35)top('chest against hips, degrees',d_(yaw(Q[ix('spine_03')]),yaw(Q[ix('pelvis')])),t),top('head against chest, degrees',d_(yaw(Q[ix('head')]),yaw(Q[ix('spine_03')])),t);
    const D=Q[ix('deck')],c=xf(D,J[ix('deck')]),Y=rotv(D,[0,1,0]),U=rotv(D,[0,0,1]),X=rotv(D,[1,0,0]);
    // the hand and the bar it holds
    if(R.grip===1){const a=fig.arms[R.In],q=Q[a.hand],bar=add(c,add(mul(Y,BAR[0]),mul(U,BAR[1]))),hd=add(xf(q,a.W),add(mul(rotv(q,a.along),HOOK[0]),mul(rotv(q,a.palm),HOOK[1])));top('hand off the board, cm',len(sub(bar,hd))*100,t)}
    // how low the board goes
    if(!R.rolls){for(const y of[-Z_.half,Z_.half])for(const x of[-.08,.08]){const p=go(add(c,add(mul(Y,y),add(mul(X,x),mul(U,-.012+(y<0?Z_.tail:0))))));top('board in the ground, cm',(R.ground(p[0],p[1])-p[2])*100,t,y<0?'tail':'nose')}}
    // and the skin in it: how many points, and how deep
    if(!R.rolls&&!PL&&n++%4===0){let k=0,deep=0;for(const i of skin){const p=sub(at_(Q,i),c),x=abs(dot(p,X)),y=abs(dot(p,Y)),z=dot(p,U);if(x<Z_.wide-.0035&&y<Z_.half-.01&&z>-.012&&z<.010){k++;deep=max(deep,min(Z_.wide-.0035-x,Z_.half-y))}}top('board in him, cm',k>2?deep*100:0,t,k+' points')}}
  return w}
// two plates that he leaves, takes up and carries. where each is, how it moves, whether it stands on the road, whether he stands on it, and whether anything of him is in it. m: what was there before
function plates(R,Q,go,top,t,m,n){const h=(p,g)=>p[2]-g;PL.forEach((P,i)=>{const q=Q[ix(P.bones[0])],c=xf(q,P.c),A=rotv(q,P.ahead),T=rotv(q,P.toes),U=rotv(q,[0,0,1]),[L,D,E]=P.half,at=[go(c),go(add(c,mul(T,L))),go(add(c,mul(A,D)))],k=m[i]??={},side='lr'[i],on=R.feet[i].on,held=!R.rolls&&R.q>=R.T.take;
    if(k.a&&k.b)top('jump of a plate',max(...at.map((z,j)=>len(sub(sub(z,k.a[j]),sub(k.a[j],k.b[j])))*100)),t,side);k.b=k.a;k.a=at;
    // how low it goes, by its wheels and by its edges, over the road there
    let low=9;for(const w of[i,i+2]){const z=xf(q,H.wheels[w]),p=go([z[0],z[1],H.lowest(q,w)]);low=min(low,p[2]-R.ground(p[0],p[1]))}for(const[x,y]of[[1,0],[.885,.7],[.7,.885],[0,1]])for(const k of[[1,1],[1,-1],[-1,1],[-1,-1]]){const p=go(add(add(c,mul(T,x*L*k[0])),add(mul(A,y*D*k[1]),mul(U,-H.UNDER))));low=min(low,p[2]-R.ground(p[0],p[1]))}
    top('plate in the road, cm',-low*100,t,side);if(!held)top('plate over the road, cm',low*100,t,side);
    if(on){const F=Q[fig.legs[i].ft],s=xf(F,P.c);top('sole off the plate, cm',len(sub(s,c).map((x,j)=>x-U[j]*dot(sub(s,c),U)))*100+abs(dot(sub(s,c),U)-GAP)*100,t,side)}
    // his skin and his shoes in the plate and in its wheels: how deep. the shoe that stands on it is left out
    if(n%4===0){let deep=0,hits=0;for(const l of on?[]:[skin,shoe])for(const v of l){const p=sub(at_(Q,v),c),x=abs(dot(p,T)),y=dot(p,A),z=dot(p,U);if(x>L||abs(y)>E||z>(l===shoe?-.003:.004)||z<-.11)continue;let e=z>-.013&&z<0&&abs(y)<D?min(L-x,D-abs(y),.02):0;for(const o of[-1,1]){const d=.036-hypot(y-o*(E-.036),z+.0595);if(x<.0215&&d>0)e=max(e,min(d,.0215-x+.004))}if(e>.003){hits++;deep=max(deep,e)}}top('plate in him, cm',hits>2?deep*100:0,t,`${side}, ${hits} points`)}});
  if(R.rolls||R.w<1||n%4)return;const d=Q[fig.deck],z=d[6];d[6]=-9;for(const[k,e,u]of faults(Q,{fig,joints},{push:1}).l)if(!/board|road/.test(k)&&!(R.akimbo>.02&&/shoulder/.test(k)))top(u==='cm'?'one part of him in another, cm':/ankle/.test(k)?'an ankle past its stop, degrees':'a joint past its stop, degrees',u==='cm'?e*100:e,t,k);d[6]=z}
const LIMIT={'jump of a plate':4,'plate in the road, cm':.8,'plate over the road, cm':.8,'sole off the plate, cm':.6,'plate in him, cm':1.2,'one part of him in another, cm':4,'a joint past its stop, degrees':12,'an ankle past its stop, degrees':18,'jump':9,'jump of a hand':5,'jump of a foot':6,'jump of the board':5.5,'foot slides, cm':.6,'foot over or in the ground, cm':1.5,'knee bent, degrees':112,'knee off the way of toes and hips, degrees':50,'foot turned in against the hips, degrees':45,'foot turned out, degrees':75,'elbow bent, degrees':120,'chest against hips, degrees':50,'head against chest, degrees':72,'hand off the board, cm':1.6,'board in the ground, cm':1.5,'board in him, cm':1.6,fell:0};
// where nobody ever stops, in tilted bends and on the steepest metres, his hands and the plates may be a little less exact
const FAR={'jump of a plate':6,'plate in the road, cm':1.3,'plate over the road, cm':1.3,'plate in him, cm':2.1,'a joint past its stop, degrees':22,'an ankle past its stop, degrees':22,'jump of a hand':6},most=(k,name)=>(PL&&name!=='finish'?FAR[k]:0)||LIMIT[k]||(k==='fell'?0:1e9);
let bad=0;const all_={};
// how fast one comes to a finish that has no number of its own below, such as those of the short rides (parts.js)
const arrives=(run,F)=>{const g=new G.Ride();g.reset(Math.max(run.START[0],F-700),15,0);g.traffic.clear();g.traffic.cars=[];for(let i=0;i<120*90&&g.s<F-1;i++)g.step(1/120,G.autopilot(g));return Math.round(g.v)};
for(const n of want){const run=(await import(S+`run-${n}.js`)).default;W.use(run);G.begin(run);const path=new W.Path(),F=W.FINISH,rest0=+(process.argv.find(a=>/^rest=/.test(a))?.slice(5)||0)||(run.REST??max(14,run.STOP-F-6)),v0={kueblis:10,schiers:10,rueti:10,heuberg:17,lapunt:15,filisur:13}[n]??arrives(run,F);
  // the finish, and the steepest and the most tilted places of the road besides, where nobody ever stops: what holds there holds everywhere
  const places=[['finish',F,rest0]];{let st=[0,0],le=[0,0],ri=[0,0];for(let s=150;s<F-150;s+=5){const p=path.at(s),k=p.k;if(abs(p.g)>st[0])st=[abs(p.g),s];if(k>ri[0])ri=[k,s];if(-k>le[0])le=[-k,s]}places.push([`${(st[0]*100).toFixed(0)} % steep`,st[1]-30,30],['bend to the right',ri[1]-28,30],['bend to the left',le[1]-28,30])}
  for(const[name,s,far]of places)for(const goofy of[false,true])for(const no of[0,1,2,3]){const g=new G.Ride(path,false);g.vehicle=on;g.reset(s,name==='finish'?v0:9,[.4,-.9,1.2,-.2][no]);g.traffic.clear();g.traffic.cars=[];g.no=no;Object.defineProperty(g,'goofy',{value:goofy});g.feel=new Feel(no===1?STYLES.nico:STYLES.rider);g.mate.r.s=10;g.time=100;g.done={t:100};run.REST=s+far-F;W.RUN.REST=run.REST;g.rest=new End(g);const w=one(g.rest,path);
    const over=Object.entries(w).filter(([k,[x]])=>x>most(k,name));for(const[k,q]of Object.entries(w))if(!(all_[k]?.[0]>=q[0]))all_[k]=[...q,`${n}, ${name}, ${goofy?'goofy':'regular'}, build ${no}`];bad+=over.length;
    if(all||over.length)console.log(over.length?'WRONG':'ok   ',n,name,goofy?'goofy':'regular',no,(all?Object.entries(w):over).map(([k,[x,t,p]])=>`${k} ${x.toFixed(2)} ${p} at ${t.toFixed(2)} s`).join(' | '))}
  delete W.RUN.REST;if(process.argv.includes("solo=1"))continue;if(rest0!==max(14,run.STOP-F-6))W.RUN.REST=rest0;
  // ---------- over the line: from the pose of the ride into that of the end, and the picture of the camera with it. nothing may start with a jerk
  {let most=[0],cam=[0],turn=[0];for(const goofy of[0,1])for(const v of[4,8,v0*.8,v0,v0*1.12])for(const slide of[0,1]){looks[0][5]=goofy;const g=new G.Ride(path);if(H?.ending)g.vehicle=on;g.reset(F-14,v,slide?.8:-.6);g.traffic.clear();g.traffic.cars=[];let a=null,b=null,n=0;
      for(let i=0;i<1200&&n<14;i++){g.step(1/120,{steer:slide?.3:0,slide:!!slide&&v>8,tuck:false});g.events.length=0;if(g.crash)break;if(i&1)continue;const V=g.view();fig.mix(list(V.cur),bq,bt);const Q=fig.pose(V,path),m=V.r.m,Z=[...JOINTS.map(k=>{const p=xf(Q[ix(k)],J[ix(k)]);return[0,1,2].map(j=>m[j]*p[0]+m[4+j]*p[1]+m[8+j]*p[2]+m[12+j])}),V.c.c,V.c.F.map(x=>x*100/57.3)];
        if(g.rest)n++;if(a&&b&&g.s>F-1)Z.forEach((z,j)=>{const d=len(sub(sub(z,a[j]),sub(a[j],b[j])))*100,q=j<JOINTS.length?most:j===JOINTS.length?cam:turn;if(d>q[0]){q[0]=d;q[1]=`${JOINTS[j]||''} ${goofy?'goofy':'regular'} ${v.toFixed(0)} m/s${slide?', sliding':''}, ${g.rest?g.rest.t.toFixed(2)+' s after':'before'} the line`}});b=a;a=Z}}
    looks[0][5]=0;const no=most[0]>4||cam[0]>5||turn[0]>100;bad+=!!no;console.log(no?'WRONG':'ok   ',n,`over the line: a joint jumps ${most[0].toFixed(1)} cm (${most[1]}) | the camera ${cam[0].toFixed(1)} cm (${cam[1]}) | its view ${(turn[0]/100).toFixed(2)} degrees (${turn[1]})`)}
  // ---------- together. as a ride with Nico and as a race, close behind each other and far apart
  let near=9,where='',car=9,cw='',left=0,falls=0;const long=H?.ending?36:30;   // seconds. who is slower on the way there, and walks with something in his hand, needs longer
  for(const P of[1,2,3,4])for(const gap of[3,8,20,45])for(let k=0;k<4;k++){looks.forEach((l,i)=>l[5]=(k>>(i&1))&1);let A,step;const u=i=>[.5,-.6,.1,-.9][(i+k)%4],v=v0*(1-.06*k);
    if(P<2){const g=new G.Ride(new W.Path());if(H?.ending)g.vehicle=on;g.reset(F-30,v,u(0));const m=g.mate.r;m.s=m.ps=F-30+(k&1?gap:-gap);m.v=v;m.u=u(1);A=[g,m];step=()=>g.step(1/120,G.autopilot(g))}
    else{const R=new Race(new W.Path(),P);R.reset(9+k);A=R.all;A.forEach((q,i)=>{if(H?.ending)q.vehicle=on;q.reset(F-30-i*gap,v,u(i));q.own=q.mine=true});step=()=>R.step(1/120,...A.map(q=>G.autopilot(q)))}
    let still=0;for(let i=0;i<120*long;i++){step();const C=A[0].traffic;if(W.halfAt(F)>2.6&&i%420===200&&A.every(q=>q.s>F-50))C.list.push({id:900+i,s:F-90,v:13,set:13,u:1.7,dir:1,col:[.5,.5,.5],seen:1});if(P<2)for(const q of C.list)if(q.id>=900&&q.id<999e3&&!q.parked)q.s+=q.v/120;   // in a race they drive by themselves
        // cars from behind besides, one every three and a half seconds. on a lane there are none
      A.forEach(q=>{q.events.length=0;if(q.crash>2.5){falls++;q.getUp?.()}});const L=A.filter(q=>q.rest).map(q=>q.rest),T=A[0].traffic;
      for(let a=0;a<L.length;a++)for(let b=0;b<a;b++){const d=hypot(L[a].pos[0]-L[b].pos[0],L[a].pos[1]-L[b].pos[1]);if(d<near){near=d;where=`${P} riders, gap ${gap}, ${k}, at ${L[a].t.toFixed(1)} s, ${L[a].phase} ${L[b].phase}`}}
      if(i%4===0)for(const q of T.list)if(!q.parked&&!T.off?.has(q))for(const r of L){const[s,u]=r.at_;if(r.t<1.5&&u<.3)continue;/* one that draws level with him at the line while he is still left of the middle: a car of the ride sees him and brakes, these here do not */const d=abs(q.s-s)<2.4?abs(around(q,L)-u):9;if(d<car){car=d;cw=`${P} riders, gap ${gap}, ${k}, at ${r.t.toFixed(1)} s, ${r.phase}`}}
      if(L.length===A.length&&L.every(r=>r.phase==='wait'))still++}
    if(!still)left++}
  looks.forEach(l=>l[5]=0);const no=near<(W.halfAt(F)<1.6?.35:.62)||car<1.15||left;   // on a lane three metres wide they come closer
  bad+=!!no;console.log(no?'WRONG':'ok   ',n,`together: closest ${near.toFixed(2)} m (${where}) | a car as near as ${car.toFixed(2)} m to the side (${cw}) | not all waiting after ${long} s: ${left} of 64 | falls ${falls}`)}
console.log('\nthe worst of everything:');for(const[k,[x,t,p,who]]of Object.entries(all_))console.log(`  ${k}: ${x.toFixed(2)} ${p} at ${t.toFixed(2)} s (${who})`);console.log(bad?`${bad} WRONG`:'all right')
