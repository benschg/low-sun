// Races over a network that is only thought up: the room (room/room.js), the line (site/net.js) and the race (site/netrace.js) are the real ones, the clock and the way the messages take are not. node k2/net.mjs [road] [computers] [riders at each] [delay there and back, ms] [what: lost, boss, stall, away, end, next, across] [seconds]
// end: a line breaks right before the finish and comes back. next: three races in a row, the first two of them short, and in the second somebody is away
// Says how far somebody is seen from where he is, whether all have the same end, whether anybody fell who was not told so, and how far apart the cars are, and whether they are there at all: the room once threw every one of them away
const ROOT=new URL('../site/',import.meta.url),ROOM=new URL('../room/room.js',import.meta.url);
// BOTS=2: so many riders at the first computer ride by themselves. WATCH=1: nobody else rides there
const BOTS=+(process.env.BOTS||0),WATCH=!!process.env.WATCH;
const[road='kueblis',N='4',M='1',DELAY='100',WHAT='',LAST='900']=process.argv.slice(2),n=+N,m=+M;
globalThis.localStorage={getItem:()=>null,setItem(){}};
let seed=+(process.env.SEED||7);const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};Math.random=rnd;
const W=await import(new URL('world.js',ROOT)),run=(await import(new URL(`run-${road}.js`,ROOT))).default;W.use(run);const G=await import(new URL('game.js',ROOT));G.begin(run);
const{Online,Party}=await import(new URL('netrace.js',ROOT)),R=await import(ROOM);
// ---------- the clock and the wires
let now=1e6;const jobs=[];let nr=0;const at=(t,f)=>{const j={t,k:nr++,f};let i=jobs.length;while(i>0&&(jobs[i-1].t>t||jobs[i-1].t===t&&jobs[i-1].k>j.k))i--;jobs.splice(i,0,j)};
const room=new(class extends R.Room{count(){return n*m>R.MOST?0:super.count()}})({now:()=>now,after:(ms,f)=>at(now+ms,f),wake:t=>at(t,()=>room.tick()),keep:s=>JSON.parse(JSON.stringify(s))});
let sent=0,came=0,letters=0;const STALL=WHAT==='stall'?.004:0;
// one way of a wire: everything arrives in order, and what follows on something that was lost waits with it
const wire=f=>{let last=0;return x=>{const t=Math.max(last,now+(+DELAY/2)*(.85+.5*rnd()**3)+(rnd()<STALL?200+150*rnd():0));last=t;at(t,()=>f(x))}};
const dial=p=>()=>{const ws={readyState:0,dead:false};if(p.cut)ws.dead=true;const link={say:wire(x=>{if(!ws.dead){letters+=x.length;ws.onmessage?.({data:x})}}),shut:c=>{end(c)}},end=c=>{if(ws.readyState>1)return;ws.readyState=3;at(now+ +DELAY/2,()=>ws.onclose?.({code:c}));at(now+ +DELAY/2,()=>room.left(link))};
  const up=wire(x=>{if(!ws.dead){came++;room.hear(link,x)}});ws.send=x=>{sent++;up(x)};ws.close=()=>end(1000);ws.break=()=>{ws.dead=true;end(1006)};p.ws=ws;if(!ws.dead)at(now+ +DELAY,()=>{ws.readyState=1;room.enter(link);ws.onopen()});else at(now+500,()=>end(1006));return ws};
// ---------- the computers. each has a clock that shows something else, and pictures of its own pace
const P=[];const falls={own:0,odd:0},put=[];
const BUILT=['heavy','slim','','strong'];const player=i=>{const p={i,off:rnd()*1e6,rate:[1/60,1/60,1/30,1/50][i%4],log:[]};p.party=new Party({url:'x',key:'key-of-'+i+'-0000',riders:[...Array.from({length:!i&&WATCH?0:m},(_,k)=>({name:`R${i}${k}`,look:[1,2,3,4,1,(i+k)%2],build:BUILT[(i+k)%4]})),...Array.from({length:i?0:BOTS},(_,k)=>({name:`B${k}`,look:[1,2,3,4,1,k%2],build:BUILT[k%4],bot:1}))],made:i?null:{road,light:''},open:dial(p),now:()=>now+p.off,no:w=>put.push([i,w]),starts(){p.begun=now;p.path=[];p.starts=(p.starts||0)+1},missed(){p.missed=(p.missed||0)+1}});
  {const race=new Online(new W.Path(),!i&&WATCH?0:m);race.here.forEach((q,k)=>q.build=BUILT[(i+k)%4]);p.party.ready(race)}
  // how each of them rides: by himself, but no two alike, now and then too fast, over to the others and with the fist
  p.ways=Array.from({length:4},()=>({a:.12+.25*rnd(),b:.5+rnd()*1.2,c:rnd()*9,lazy:rnd()*.3}));p.x=Array(4).fill(0);
  const frame=()=>{const o=p.party,race=o.race;o.net.tick(o.racing);if(!p.gone){o.ride(p.rate,h=>{race.step(h,...race.here.map((q,k)=>{const w=p.ways[k],a=G.autopilot(q),t=race.T,r=q.mate?.r;let x=a.steer+w.a*Math.sin(t*w.b+w.c);if(r&&Math.abs(r.way-q.way)<3)x+=(r.u-q.u)*.35;
        // across: on a sledge, every seven seconds he throws it across
        const out=WHAT==='across'&&(t+w.c)%7<1.1;if(out)x=w.b>1.1?1:-1;else if(WHAT==='across'&&(t+w.c)%7<2)x=Math.abs(q.drift)>.2?-Math.sign(q.drift):0;
        // a keyboard knows only left, right and nothing: he taps
        x=Math.max(-1,Math.min(1,x));const key=x>.33?1:x<-.33?-1:0,hit=!!r&&Math.abs(r.way-q.way)<1.6&&Math.floor(t*120)%(260+40*k+30*i)===0;q.st=(q.st||0)+(key-(q.st||0))*(1-Math.exp(-h*(key?9:14)));
        const kb=i%3!==2;return{x:kb?key:x,steer:kb?q.st:(q.st2=(q.st2||0)+(x-(q.st2||0))*(1-Math.exp(-h*9))),slide:a.slide||out,tuck:a.tuck&&Math.sin(t*.21+w.c)>-.8+w.lazy,hit}}));
      for(const q of race.here){if(!race.all.includes(q))continue;for(const e of q.events.splice(0)){if(e[0]==='crash')falls.own++;if(e[0]==='jab'||e[0]==='bump')p.ev=(p.ev||0)+1;p.log.push(e[0]+(e[0]==='jab'?e[1]:''))}if(q.crash>2.4)race.up(q)}});
      if(o.riding&&race.T>0){p.path.push([race.T,...race.all.map(q=>[q.nr,q.absent||q.rest||q.end?null:q.crash?1:0,q.way,q.u,q.drift||0])]);if(p.path.length>400)p.path.shift()}}
    at(now+p.rate*1000,frame)};at(now+i*137,frame);return p};
const to=t=>{while(jobs.length&&jobs[0].t<=t){const j=jobs.shift();now=j.t;j.f()}now=t};
for(let i=0;i<n;i++){P.push(player(i));if(!i)to(now+1000)}
const say=(...x)=>console.log(road,`${n}x${m}`,DELAY+' ms',WHAT,'|',...x),bad=[];const check=(x,t)=>{if(!x)bad.push(t)};
to(now+3000);check(P.every(p=>p.party.room?.seats.length===n),'not everybody got in: '+JSON.stringify(put));
// the way down is cut short: everybody is put before the finish
const near_=()=>{for(const p of P)for(const q of p.party.race.here)if(p.party.race.all.includes(q)&&!q.end){if(q.crash)p.party.race.up(q);q.s=q.ps=W.FINISH-90-25*q.nr;p.party.race.up(q)}};
P[0].party.go();
if(WHAT==='next'){for(let k=0;k<2;k++){const L=P.at(-1);to(room.race?.start+12000||now+20000);if(k){L.party.away(1);L.gone=true}near_();for(let i=0;i<300&&!P.every(p=>p.gone||p.party.race.over);i++)to(now+100);check(P.every(p=>p.gone||p.party.race.over),'race '+(k+1)+' did not end');to(now+4000);const s0=came;to(now+5000);const quiet=came-s0;check(quiet<n*8,'they go on talking after the end: '+quiet);
    P[0].party.go();const nr=room.race.n;to(now+400+ +DELAY*2);if(k){check(room.race.n===3,'no third race');break}check(room.race.n===2,'no second race')}
  const L=P.at(-1);L.party.away(0);L.gone=false;to(now+500+ +DELAY*2);check(L.missed>0&&!L.party.riding,'nobody told him that he missed the start');check(!Object.keys(room.race.ends).length,'ends of the race before');L.gone=true}
to(now+400+ +DELAY*2);const t0=room.race.start;check(P.every(p=>p.gone||p.party.riding),'not everybody was called to the start');
// ---------- the ride. ten times a second: where each is drawn at the others', against where he is by his own computer at the same moment of the race
const D=[],U=[],X=[],Y=[],near=[],C=[];let beats=0,hung=0,had=0,seen=0;const where=(p,T,no)=>{const l=p.path;for(let i=l.length-1;i>0;i--)if(l[i-1][0]<=T&&l[i][0]>=T){const a=l[i-1].find(x=>x[0]===no),b=l[i].find(x=>x[0]===no);if(!a||!b||a[1]===null||b[1]===null)return null;const f=(T-l[i-1][0])/(l[i][0]-l[i-1][0]||1);return[a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f,a[1]||b[1],f<.5?a[4]:b[4]]}return null};
const owner=no=>P.find(p=>p.party.race.here.some(q=>q.nr===no));let second=false;
const T=()=>(now-t0)/1000;while(T()<+LAST){to(now+100);const t=T();beats++;
  if(WHAT==='lost'){const p=P.at(-1);if(t>30&&!p.did){p.did=1;p.cut=true;p.ws.break()}if(t>36&&p.did===1){p.did=2;p.cut=false}}
  if(WHAT==='boss'){const p=P[0];if(t>40&&!p.did){p.did=1;p.cut=true;p.gone=true;p.ws.break()}}
  if(WHAT==='away'){const p=P.at(-1);if(t>30&&!p.did){p.did=1;p.party.away(1);p.gone=true}if(t>45&&p.did===1){p.did=2;p.gone=false;p.party.away(0)}}
  if(WHAT==='end'){const p=P.at(-1),q=p.party.race.here[0];if(t>15&&!p.near){p.near=1;near_()}if(p.near&&!p.did&&q.s>W.FINISH-12&&!q.end){p.did=1;p.back=t+9;p.cut=true;p.ws.break()}if(p.did===1&&t>p.back){p.did=2;p.cut=false}}
  if(t<1)continue;const S=t-.25;
  for(const p of P)for(const q of p.party.race?.all||[]){if(p.gone||!q.far||q.absent)continue;const o=owner(q.nr);if(!o||o.gone||o.cut)continue;const a=where(p,S,q.nr),b=where(o,S,q.nr);if(!a||!b||a[2]||b[2])continue;const d=Math.abs(a[0]-b[0]),u=Math.abs(a[1]-b[1]);D.push(d);U.push(u);if(a[3]||b[3]){const t=Math.abs(a[3]-b[3])*57.3;X.push(Math.min(t,360-t));Y.push(Math.abs(b[3])*57.3)}const me=p.party.race.here[0];if(me&&Math.abs(me.way-q.way)<12)near.push(Math.hypot(d,u))}
  // every car that drives at the computer that has them: is it there at the others?
  {const c=P.find(p=>p.party.race.driving&&!p.cut);if(c)for(const p of P)if(p!==c&&!p.gone&&!p.cut&&!p.party.race.over)for(const o of c.party.race.traffic.list)if(o.v>1&&!o.parked){had++;const q=p.party.race.traffic.list.find(q=>q.id===o.id);if(q&&q.kind===(o.kind||0))seen++}
  if(c)for(const p of P)if(p!==c&&!p.gone&&!p.cut)for(const q of p.party.race.traffic.list){const o=c.party.race.traffic.list.find(x=>x.id===q.id);if(o&&q.v>1&&o.v>1)C.push(Math.abs(q.s+(c.party.race.T-p.party.race.T)*q.v*q.dir-o.s))}}
  for(const p of P)for(const q of p.party.race.all){if(!Number.isFinite(q.s+q.u+q.v+q.vu))bad.push(`numbers ${p.i} ${q.nr} ${t}`)}if(bad.length>5)break;
  if((WHAT!=='end'||P.at(-1).did===2&&t>P.at(-1).back+3)&&P.every(p=>p.gone||p.party.race.over)){hung=t;break}}
to(now+1500);
const pc=(l,q)=>l.length?l.sort((a,b)=>a-b)[Math.min(l.length-1,l.length*q|0)].toFixed(2):'-',three=l=>`half ${pc(l,.5)} 95 % ${pc(l,.95)} most ${pc(l,1)}`;
const L=P.filter(p=>!p.gone),orders=L.map(p=>p.party.race.order.filter(q=>q.end).map(q=>q.nr).join(' ')),times=L.map(p=>p.party.race.order.filter(q=>q.end).map(q=>q.end[0]).join(' '));
if(WHAT==='end')check(Object.keys(room.race.ends).length===Math.min(R.MOST>=n*m?R.MOST:99,n*m-(WATCH?m:0)+BOTS),'an end is missing: '+JSON.stringify(room.race.ends));if(+LAST>=900){check(hung,'the race did not end');check(new Set(orders).size===1,'different ends: '+[...new Set(orders)].join(' / '));check(new Set(times).size===1,'different times')}
// falls: as many here as there
const told=L.map(p=>p.party.race.all.map(q=>[q.nr,q.falls||0]).sort((a,b)=>a[0]-b[0]).join(' '));if(!WHAT)check(new Set(told).size===1,'different falls: '+[...new Set(told)].join(' / '));
if(WHAT==='boss'){check(room.boss!==0,'nobody took over');check(L.some(p=>p.party.race.driving),'nobody drives the cars')}
say(`after ${T().toFixed(0)} s`,'end',orders[0]||'none','falls',falls.own,'touches',P.reduce((a,p)=>a+(p.ev||0),0),'knocked down',P.reduce((a,p)=>a+p.log.filter(x=>x==='jabdown').length,0));
say('off along the road, m:',three(D),'| across:',three(U),'| both, within 12 m:',three(near),'| cars:',three(C));if(X.length)say('sledges, how far they stand across, degrees off:',three(X),'| they stand:',three(Y));
if(n>1&&had>20)check(seen>had*(WHAT==='away'?.6:.85),`of ${had} looks at a car only ${seen} found it at the other computers too`);say(`cars at the others too: ${seen} of ${had} looks`);say(`messages in ${(came/T()).toFixed(0)}/s, letters out ${(letters/T()/n/1000).toFixed(1)} k/s each`,bad.length?'NOT GOOD: '+bad.slice(0,6).join('; '):'good');process.exit(bad.length?1:0);
