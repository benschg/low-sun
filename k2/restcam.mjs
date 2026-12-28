// the camera at the end of a ride (site/rest.js), in every layout of the screen and with one to four of them: is the rider covered by another one, is he in the free part beside or above the words, and all of them once everybody is there? node restcam.mjs [road] [all=1] [only=four] [rest=30: rolls out so many metres, to try]
const S=new URL(process.env.SITE?`file://${process.env.SITE}/`:'../site/',import.meta.url).href,want=process.argv[2]&&!process.argv[2].includes('=')?[process.argv[2]]:['kueblis','schiers','rueti','heuberg','lapunt','filisur'],all=process.argv.includes('all=1'),only=process.argv.find(a=>/^only=/.test(a))?.slice(5);
const W=await import(S+'world.js'),G=await import(S+'game.js'),{Race}=await import(S+'race.js'),{looks}=await import(S+'looks.js'),{inWay}=await import(S+'walls.js');
const{abs,min,max,hypot,tan,PI,cos,sin}=Math,{sub,add,mul,dot}=W;
// the screens: name, players, width, height, and what is left free of words, from left to right and from below to the top (-1..1)
const SCREENS=[['one, desktop',1,1440,810,-.14,-1],['one, phone',1,390,844,-1,.10],['two side by side',2,1440,810,-1,-.22],['two above each other',2,390,844,-.04,-1],['three',3,1440,810,-.04,-1],['four',4,1440,810,-.04,-1]];
let bad=0;
// how fast one comes to a finish that has no number of its own below, such as those of the short rides (parts.js)
const arrives=(run,F)=>{const g=new G.Ride();g.reset(Math.max(run.START[0],F-700),15,0);g.traffic.clear();g.traffic.cars=[];for(let i=0;i<120*90&&g.s<F-1;i++)g.step(1/120,G.autopilot(g));return Math.round(g.v)};
for(const n of want){const run=(await import(S+`run-${n}.js`)).default;W.use(run);G.begin(run);{const q=process.argv.find(a=>/^rest=/.test(a));if(q)W.RUN.REST=+q.slice(5)}const F=W.FINISH,v0={kueblis:10,schiers:10,rueti:10,heuberg:17,lapunt:15,filisur:13}[n]??arrives(run,F);
  for(const[name,P,w,h,left,low]of SCREENS){if(only&&!name.includes(only))continue;globalThis.innerWidth=w;globalThis.innerHeight=h;let worst=[0],out=[0],part=[9],wall=0,N=0,late=[0],cut=[0];const list=[];
    for(const gap of P<2?[-40,-14,-5,5,14,40]:[3,7,14,30])for(let k=0;k<4;k++){looks.forEach((l,i)=>l[5]=(k>>(i&1))&1);let A,step;const u=i=>[.5,-.6,.1,-.9][(i+k)%4],v=v0*(1-.06*k),tag=`gap ${gap}, ${k}`;
      if(P<2){const g=new G.Ride(new W.Path());g.reset(F-30,v,u(0));const m=g.mate.r;m.s=m.ps=F-30+gap;m.v=v;m.u=u(1);A=[g,m];step=()=>g.step(1/120,G.autopilot(g))}
      else{const R=new Race(new W.Path(),P);R.reset(9+k);A=R.all;A.forEach((q,i)=>{q.reset(F-30-i*gap,v,u(i));q.own=q.mine=true});step=()=>R.step(1/120,...A.map(q=>G.autopilot(q)))}
      const mine=P<2?[A[0]]:A,hid=mine.map(()=>0),run_=mine.map(()=>0),off=mine.map(()=>0);let there=0;
      for(let i=0;i<120*26;i++){step();A.forEach(q=>{q.events.length=0;if(q.crash>2.5)q.getUp?.()});if(A.every(q=>q.rest&&!q.rest.rolls))there+=1/120;if(i&3||there>9)continue;
        mine.forEach((q,j)=>{const R=q.rest;if(!R)return;const c=R.view().c,T=tan(c.fov*PI/360)*(P>1?.85:1),qq=P>2||P<2?h/w:w>h*1.15?2*h/w:h/w/2;
          const pr=p=>{const d=sub(p,c.c),z=dot(d,c.F);return[dot(d,c.R)/z/T,dot(d,c.U)/z/T/qq,z]},foot=(r,o)=>{const p=r.path.at(o.s);return r.rest?[...r.rest.pos,r.rest.ground(...r.rest.pos)]:[p.x+cos(p.h)*o.u,p.y-sin(p.h)*o.u,p.z]},me=foot(q,q);
          // covered: lines from the eye to six points of him, against the others as upright posts. two who roll out less than a metre apart cover each other whatever the camera does, that does not count
          let hit=0;const pts=[[0,1.72],[0,1.35],[-.2,1.3],[.2,1.3],[0,.95],[0,.4]];for(const[x,z]of pts){const p=add(add(me,mul([c.R[0],c.R[1],0],x)),[0,0,z]),d=sub(p,c.c);if(A.some(o=>{if(o===q||o.crash)return false;const f=foot(o,o);if(q.rest.rolls&&hypot(f[0]-me[0],f[1]-me[1])<1)return false;const a=[f[0]-c.c[0],f[1]-c.c[1]],l2=d[0]*d[0]+d[1]*d[1],k=(a[0]*d[0]+a[1]*d[1])/l2;if(k<.03||k>.97)return false;const y=hypot(a[0]-d[0]*k,a[1]-d[1]*k),z=c.c[2]+d[2]*k-f[2];return y<.24&&z<1.88&&z>0}))hit++}
          N++;if(hit>=2){run_[j]+=1/30;hid[j]+=1/30;if(run_[j]>worst[0])worst=[run_[j],tag,j,R.t,R.phase]}else run_[j]=0;
          const box=r=>{const f=foot(r,r),a=[];for(const x of[-.5,.5])for(const z of[.0,1.90])a.push(pr(add(add(f,mul([c.R[0],c.R[1],0],x*(z?0.75:1))),[0,0,z])));return[min(...a.map(p=>p[0]))-left+.0,1-max(...a.map(p=>p[0])),min(...a.map(p=>p[1]))-low,1-max(...a.map(p=>p[1]))]};
          // he himself, from two seconds after the words are there; all of them, four seconds after the last one has stepped off
          const words=A.every(o=>o.done),b=box(q);if(R.t>2&&(!R.rolls||words)){const m=min(b[1],b[3],words&&there>1?b[0]:9);if(-m>out[0])out=[-m,tag,j,R.t,b.map(x=>x.toFixed(2)).join(' ')]}
          if(there>5){A.forEach((o,m)=>{const b=box(o);if(b[2]<-.0&&-b[2]>cut[0])cut=[-b[2],tag,j,'of '+m];const e=min(b[0],b[1],b[3]);if(e<part[0])part=[e,tag,j,'of '+m,b.map(x=>x.toFixed(2)).join(' ')]})}
          if(W.RUN.WALLS){const B=W.RUN.WALLS.near(me[0],me[1]);if(B&&inWay(B,[[c.c,add(me,[0,0,1.2])]]))wall++}})}
      mine.forEach((q,j)=>{if(hid[j]>.25)list.push(`${tag} view ${j} ${hid[j].toFixed(1)} s`)})}
    // three who come over the line within a few metres and roll out behind each other: there it may take the camera a little longer
    const no=worst[0]>(worst[4]==='roll'?1.5:.9)||part[0]<-.02||out[0]>0;bad+=no;const f=a=>a.map(x=>typeof x==='number'?+x.toFixed(2):x).join(' ');console.log(no?'WRONG':'ok   ',n,name,'| covered at most',f(worst),'| himself out',f(out),'| all of them, room',f(part),'| feet under',f(cut),'| behind walls',wall);if(all&&list.length)console.log('   ',list.join(' | '))}
  looks.forEach(l=>l[5]=0)}
console.log(bad?`${bad} WRONG`:'all right');
