// Short rides: the best pieces of the long roads, each with a start, a finish, traffic, times and races of its own. World, light and line are those of the whole road, and its metres are counted on: a stretch from metre 3030 begins at metre 3030.
// A stretch is a run file like any other (k2/RUNS.md), run-<name>.js, made by cut() from that of the whole road; `of` says which. In roads.js it stands behind the roads, with the same `of`, and k2/model.mjs measures it for the start screen.
// from, to: start and finish, metres of the road. speed: how fast one sets off, m/s. a start wants a straight, a finish 60 m of nearly straight road behind it to roll out. free: so many metres steer themselves for somebody who has never ridden here. PAR, NICO: as in any run file, told by albula/k2/nico.mjs. more: whatever else is to be different
// Nobody forks off a stretch: at a fork inside it the ride goes the way of its road
const among=(l,at,a,b)=>(l||[]).filter(x=>{const s=at(x);return s>a&&s<b}),itself=x=>x,where=x=>x.at;
export const cut=(road,{name,from,to,speed,free=90,PAR,NICO,...more})=>{
  const part=x=>Math.round(from+x*(to-from)),a=from+150,b=to-60,MEET=among(road.MEET,itself,a,b),WILD=among(road.WILD,itself,a,b),share=(l,all,n)=>n&&all?.length?[Math.floor(n[0]*l.length/all.length),Math.ceil(n[1]*l.length/all.length)]:[0,0],
    // the bends a newcomer is warned of, chosen as on the whole roads: the first sharp one, and the first two needle curves
    B=(road.ROAD||[]).filter(q=>q.from>from+free&&q.to<to),first=B.find(q=>Math.abs(q.deg)>40),warn=[...new Set([first,...B.filter(q=>Math.abs(q.deg)>110).slice(0,2)])].filter(Boolean);
  return{...road,name,of:road.name,START:[from,speed,0],GUIDED:from+free,
    BENDS:warn.map(q=>({at:Math.round(q.from-45),end:Math.round(q.to-4),v:.92*Math.sqrt(15*q.R)})),TIPS:[from+25,Math.round((first?.from??from+300)-55)],
    CARS:among(road.CARS,where,a,b),MEET,WILD,BUSY:share(MEET,road.MEET,road.BUSY),WILDS:share(WILD,road.WILD,road.WILDS),PAIRS:among(road.PAIRS,itself,a,b),
    EVENTS:Object.fromEntries(Object.entries(road.EVENTS||{}).map(([k,l])=>[k,among(l,where,a,to-120)])),
    PLACES:[from,part(.5),to],TEST:undefined,STOP:to+30,PAR,LATE:undefined,FORK:undefined,FORK2:undefined,CUT:road.CUT?.FROM>from&&road.CUT.TO<to?road.CUT:undefined,
    NICO:{...road.NICO,OWN:[part(.5),part(.7)],RISE:[from,part(.12)],TIRE:[part(.54),part(.91)],...NICO},
    make(kit){const q=road.make(kit);return{...q,FINISH:to,PARK:[to+22,-(road.HALF(to+22)+1.62)]}},...more}};
// The six flags at the finish of a short ride: those in the world stand at that of its road. They stand like them, three on either side and seven metres apart, turned towards whoever comes, but not where a yard or a side road opens. The light on each is that of the grass next to it
// path: the line, W: the world, grass: what is held of its grass (along.js), which has to be there round the finish. answers a list as those of the world, [n, data, bins], or nothing where the flags of the road stand already
const near=(q,FINISH,a,b)=>[a,b].map(d=>q.bins[Math.min(q.bins.length-1,Math.max(0,Math.floor((FINISH+d)/4)))]);
export const unflagged=(run,FINISH,W)=>{const q=W.inst.flag;if(!run.of||!q)return false;const[i,j]=near(q,FINISH,-16,28);return i===j};
export const green=W=>W.inst.gA?'gA':'gC';   // the grass their light is taken from
export const flags=(run,path,FINISH,profile,W,grass)=>{const q=W.inst.flag,L=grass.raw,G=new Float32Array(L.buffer,L.byteOffset,L.length),[from,to]=near(grass,FINISH,-16,32);
  const o=[];for(let i=0;i<3;i++)for(const d of[1,-1]){const s=FINISH-1+i*7,p=path.at(s),u=d*(run.HALF(s)+1.1),x=p.x+Math.cos(p.h)*u,y=p.y-Math.sin(p.h)*u;if(run.SIDES?.find(x,y).room>-.6)continue;
    let k=0,e=1e9;for(let j=from*7;j<to*7;j+=7){const a=(G[j]-x)**2+(G[j+1]-y)**2;if(a<e){e=a;k=j}}
    const turn=((-p.h+(d<0?Math.PI:0))/(2*Math.PI)%1+1)%1;o.push([s,x,y,p.z+profile(s,u)-.05,turn,L[k+5],L[k+6]])}
  const data=new Float32Array(o.length*7),I=new Uint32Array(data.buffer);o.forEach(([,x,y,z,t,a,b],i)=>{data.set([x,y,z,1],i*7);I.set([Math.floor(t*255)|128<<8|128<<16|128<<24,a,b],i*7+4)});
  return[o.length,I,q.bins.map((_,b)=>o.filter(f=>f[0]<b*4).length)]};
