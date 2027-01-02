// Cuts a finished world into pieces, so that a ride begins as soon as there is what one sees from its start, and the rest comes while somebody rides. node schiers/k2/split.mjs <road> <folder> [try]
// folder: where k2/outlook.py has written what is seen from which stretch of the road. try: only says how large the pieces would be. it can be run again at any time, on a world that is whole as on one that has been cut up already, and has to be after the shape was built anew. all lights are cut in the same way, and must be there. SITE_=<folder>/: another folder with the game's files than site/
// how: every thing in the world is marked with the stretches of road from where it is seen. so it is known how far each ride, long or short, has got when it first needs it. what all rides need at nearly the same time is one piece, and then the smallest pieces are put together where that costs the rides least
import fs from 'fs';import zlib from 'zlib';import {world,squeeze,shapes,lights,AT} from './pack.mjs';import {HEAD} from '../../site/pieces.js';
const [,,NAME,FROM,...REST]=process.argv,TRY=REST.includes('try'),opt=(k,d)=>+(REST.find(a=>a.startsWith(k+'='))||'='+d).split('=')[1],at=p=>new URL('../../'+p,import.meta.url),W=await import(at('site/world.js')),{ROADS}=await import(at('site/roads.js')),{twins,stored}=await import(at('site/twin.js')),{LIGHTS}=await import(at('site/lights.js'));
const run=(await import(at(`site/run-${NAME}.js`))).default;W.use(run);const dir=(process.env.SITE_||at('site/').pathname)+run.dir,tw=await twins(W,run),line=tw?.line||new W.Path(),runs=tw?.runs||[run],paths=tw?.paths||[line];
const LEAST=opt('least',300)*1e3,MOST=opt('most',50),LARGE=opt('large',2500)*1e3;   // how small the pieces may be, how many, and how large before they are cut in two, in thousands of bytes to fetch
const job=JSON.parse(fs.readFileSync(FROM+'/job.json')),seen=JSON.parse(fs.readFileSync(FROM+'/seen.json')),{LOT,lots}=job,B_=fs.readFileSync(FROM+'/bits.bin'),BITS=new Uint32Array(B_.buffer.slice(B_.byteOffset,B_.byteOffset+B_.length)),N=seen.W;
// ---------- the rides in this world: every road, every short ride on it, and the rest of a road after a fork where one comes over from another world. each as the stretches it goes through, in order, and how far it has got when it comes to one
const lot=(r,s)=>Math.min(lots-1,Math.floor(stored(r,s)/LOT)),rides=[],beside=Array.from({length:lots},()=>new Set());
for(const[i,r]of runs.entries()){const l=[r];for(const q of ROADS)if(q.of===r.name)l.push((await import(at(`site/run-${q.name}.js`))).default);const go=(name,a,b)=>{const way=[],far=[];for(let s=a;s<=b;s+=5){const k=lot(r,s);if(way.at(-1)!==k){if(way.length){beside[k].add(way.at(-1));beside[way.at(-1)].add(k)}way.push(k);far.push(s-a)}}rides.push({name,way,far})};
  for(const q of l){W.use(q);go(q.name,q.START[0],Math.min(paths[i].len-1,(q.STOP||W.FINISH)+60))}for(const f of[r.FORK,r.FORK2])if(f&&!runs.some(q=>q.name===f.TO)){W.use(r);go(r.name+' from the fork',f.AT,Math.min(paths[i].len-1,(r.STOP||W.FINISH)+60))}}
W.use(run);
// what is seen from one stretch counts for the ones before and after it as well: so it is there early enough, and nothing hangs on where the look was taken from
const wide=(b,o)=>{const t=new Uint32Array(N);for(let k=0;k<lots;k++)if(b[o+(k>>5)]>>>(k&31)&1){t[k>>5]|=1<<(k&31);for(const j of beside[k])t[j>>5]|=1<<(j&31)}for(let i=0;i<N;i++)b[o+i]=t[i]};
// how far a ride has got when it first needs something with these bits: 0 at once, 1e9 never. it begins with what the first stretch wants, and the next one if that begins right behind the start
const first=(b,o,q)=>{for(let i=0;i<q.way.length;i++){const k=q.way[i];if(b[o+(k>>5)]>>>(k&31)&1)return q.far[i]<HEAD?0:q.far[i]}return 1e9};
// the same in steps, for things that are needed at nearly the same time go together
const STEP=d=>d===0?0:d>=1e9?99:d<400?1:d<700?2:d<1000?3:3+Math.floor(d/500);
// ---------- what is in the world, and from where each part of it is seen
const {lists}=await import(at('site/pieces.js')),LIT=Object.keys(LIGHTS[NAME]).filter(k=>k!=='first'&&(!LIGHTS[NAME][k].snow||fs.existsSync(`${dir}${k}/light.json`))),whole=world(dir,LIT[0]),{J,W:C,raw,L:LB,cols}=whole,part=k=>seen.parts.find(p=>p.k===k),or=(o,a,b,i)=>{for(let w=0;w<N;w++)o[a+w]|=b[i+w]};
const REACH=k=>{for(const[r,d]of[...(run.REACH||[]),[/^g[A-E]$/,150],[/^(stone|chip)/,38]])if(r.test(k))return d;return 420};
for(const[k,q]of Object.entries(C.inst))if(!q.all&&q.n){if(part(k))delete q.small;else q.small=1}   // what outlook.mjs has left out is drawn close by only
const L=lists(C),U=C.units;
// from where a stretch of plants is seen that are drawn only close by, by the metres of the road alone. at a fork both ways are seen from either
const along=(a,b,reach,behind=Math.min(reach,170))=>{const m=new Uint32Array(N),J_=tw?tw.runs[1].TWIN.JUMP:0,lane=tw&&a>=tw.line.second-1,p=lane?a-J_:a,q=lane?b-J_:b;runs.forEach((r,i)=>{const x=Math.max(0,p-reach),y=Math.min(paths[i].len-1,q+behind);for(let s=x;s<=y+LOT/2;s+=LOT/2){const l=lot(r,Math.min(s,y));m[l>>5]|=1<<(l&31)}});return m};
// groups: things that are cut in the same places. n: how many places, size: how much lies in each, bits: from where it is seen
const pack=b=>zlib.deflateSync(b,{level:6,memLevel:9}).length,groups=[],group=(what,k,n,bits)=>{let g=groups.find(g=>g.what===what&&g.k===k);if(!g)groups.push(g={what,k,n,bits,size:new Float64Array(n),mine:null});return g};
const each=(e,buf=raw)=>{const st=e.stride,A=AT[st],o=buf.slice(e.off,e.off+e.n*st);let l=0;if(A!==undefined){const x=new Uint8Array(e.n*8);for(let i=0;i<e.n;i++){x.set(o.subarray(i*st+A,i*st+A+8),i*8);o.fill(0,i*st+A,i*st+A+8)}l=pack(squeeze(x,[[0,e.n,8,cols[e.i]]]))}return(pack(squeeze(o,[[0,e.n,st,e.cols]]))+l)/e.n};
for(const e of L){const p=part(e.k),b=p&&BITS.subarray(p.at*N,(p.at+p.n)*N),z=each(e);
  // the strips along the road come together: what one sees of one of them, one sees nearly always of the others, and the rim of the ground is shaped by what the road is like beside it
  if(e.what==='road'){const g=group('road','',U,groups.find(g=>g.what==='road')?.bits||new Uint32Array(U*N)),blocks=Math.round(C.unit/e.m.grid.ds)/8;for(let i=0;i<U;i++)g.size[i]+=(e.at(i+1)-e.at(i))*z;
    // a block of eight rows needs the first row of the next one. and one block more on either side of what was seen
    for(let i=0;i<p.n;i++)for(const j of[i-1,i,i+1,i+2])if(j>=0&&j<p.n)or(g.bits,Math.min(U-1,Math.floor(j/blocks))*N,b,i*N)}
  // of a net: what is seen, and a ring of its neighbours. points in the same place count as one
  else if(e.what==='points'){const I=new Uint32Array(raw.buffer,e.m.ioff,e.m.ni),F=new Float32Array(raw.buffer,e.off,e.n*e.stride/4),nt=I.length/3,one=new Uint32Array(e.n),m=new Map();for(let i=0;i<e.n;i++){const q=i*e.stride/4,s=Math.round(F[q]*20)+'_'+Math.round(F[q+1]*20)+'_'+Math.round(F[q+2]*20);let j=m.get(s);if(j===undefined)m.set(s,j=i);one[i]=j}
    const near=new Uint32Array(e.n*N),t=new Uint32Array(nt*N),v=new Uint32Array(e.n*N);for(let i=0;i<I.length;i++)or(near,one[I[i]]*N,b,Math.floor(i/3)*N);for(let i=0;i<I.length;i++)or(t,Math.floor(i/3)*N,near,one[I[i]]*N);for(let i=0;i<I.length;i++)or(v,I[i]*N,t,Math.floor(i/3)*N);
    if(e.m.lid?.length)throw new Error('this world has lids: '+e.k);group('points',e.k,e.n,v).size.fill(z);group('triangles',e.k,nt,t)}
  else if(e.what==='triangles')group('triangles',e.k).size.fill(z*3);
  else if(e.what==='trees')group('trees',e.k,e.n,b.slice()).size.fill(z);
  // plants and stones of all kinds: those that are drawn far off in one, those that end after some metres in another
  else if(e.what==='all')group('all','',1,null).size[0]+=z*e.n;
  else{const g=group(e.what,'',U,groups.find(g=>g.what===e.what)?.bits||new Uint32Array(U*N));for(let i=0;i<U;i++){g.size[i]+=(e.at(i+1)-e.at(i))*z;if(p)for(let j=e.at(i);j<e.at(i+1);j++)or(g.bits,i*N,b,j*N);else if(e.at(i+1)>e.at(i))or(g.bits,i*N,along(i*C.unit,(i+1)*C.unit,REACH(e.k)),0)}}}
// the light of the surroundings, one every ENV metres of the road: that of the place where he is and the next, and on the asphalt that is seen from a little behind him to 430 m ahead (alongside() in site/shaders.js)
const nE=J.env.layers/6,oneE=J.env.w*J.env.h*24;{const g=group('env','',nE,new Uint32Array(nE*N));g.size.fill(pack(LB.subarray(J.env.off,J.env.off+nE*oneE))/nE);const d=run.ENV||20,way=groups.find(g=>g.what==='road').bits,u=s=>Math.max(0,Math.min(U-1,Math.floor(s/C.unit)));
  for(let i=0;i<nE;i++){const a=(i-1)*d,b=(i+1)*d,r=along(a,b,440,160),v=new Uint32Array(N);for(let j=u(a);j<=u(b);j++)or(v,0,way,j*N);g.bits.set(along(a,b,60,60).map((x,w)=>x|r[w]&v[w]),i*N)}group('all','').size[0]+=pack(LB.subarray(0,J.env.off))}
for(const g of groups)if(g.bits)for(let o=0;o<g.bits.length;o+=N)wide(g.bits,o);
// ---------- the smallest pieces: whatever every ride needs at the same time. then the ones that cost least are put together, until none is too small and there are not too many
const atoms=new Map(),atom=k=>{let a=atoms.get(k);if(!a)atoms.set(k,a={k,id:atoms.size,size:0,see:new Uint32Array(N),t:rides.map(()=>1e9),by:{}});return a};
for(const g of groups){g.a=new Uint32Array(g.n);const known=new Map();for(let i=0;i<g.n;i++){const same=g.bits?g.bits.subarray(i*N,i*N+N).join():'';let a=known.get(same);if(!a){const t=rides.map(q=>g.bits?first(g.bits,i*N,q):0);a=atom(t.map(STEP).join());if(g.bits)or(a.see,0,g.bits,i*N);else a.see.fill(0xffffffff);t.forEach((d,j)=>a.t[j]=Math.min(a.t[j],d));known.set(same,a)}g.a[i]=a.id;a.size+=g.size[i];const k=g.k||g.what;a.by[k]=(a.by[k]||0)+g.size[i]}}
// what it costs a ride to have something so far ahead: much at the start, nothing where it is not needed
const cost=d=>d===0?1:d>=1e9?0:d<1000?.4-.3*d/1000:Math.max(.02,.1-.02*(d-1000)/1000);
let P=[...atoms.values()].map(a=>({...a,of:[a.id],c:a.t.map(cost)}));const all=P.reduce((s,p)=>s+p.size,0),n0=P.length;
const more=(a,b)=>{let s=0;for(let i=0;i<rides.length;i++){const d=a.c[i]-b.c[i];s+=d>0?d*b.size:-d*a.size}return s+2000},join=(a,b)=>({size:a.size+b.size,of:[...a.of,...b.of],see:a.see.map((v,i)=>v|b.see[i]),t:a.t.map((d,i)=>Math.min(d,b.t[i])),c:a.c.map((d,i)=>Math.max(d,b.c[i])),by:Object.fromEntries([...new Set([...Object.keys(a.by),...Object.keys(b.by)])].map(k=>[k,(a.by[k]||0)+(b.by[k]||0)]))});
while(true){const small=P.filter(p=>p.size<LEAST);if(!small.length&&P.length<=MOST)break;let best=null,low=1e18;for(const a of small.length?[small.reduce((x,y)=>y.size<x.size?y:x)]:P)for(const b of P)if(b!==a){const m=more(a,b);if(m<low){low=m;best=[a,b]}}const[a,b]=best;P=P.filter(p=>p!==a&&p!==b);P.push(join(a,b))}
P.sort((a,b)=>{for(let i=0;i<rides.length;i++)if(a.t[i]!==b.t[i])return a.t[i]-b.t[i];return 0});
// ---------- what lies in each. those that are too large go in parts, list by list
const home=new Uint32Array(atoms.size),out=[],full=P.map(p=>({n:Math.ceil(p.size/LARGE),size:p.size,got:0,at:[]}));P.forEach((p,i)=>{for(const a of p.of)home[a]=i;for(let j=0;j<full[i].n;j++){full[i].at.push(out.length);out.push({p,has:{},num:{},size:0})}});
for(const g of groups){const of=new Uint32Array(g.n);for(let i=0;i<g.n;i++){const f=full[home[g.a[i]]],o=f.at[Math.min(f.n-1,Math.floor(f.got/f.size*f.n+1e-9))];f.got+=g.size[i];out[o].size+=g.size[i];of[i]=o}
  const runs_=o=>{const l=[];for(let i=0;i<g.n;i++)if(of[i]===o){if(l.at(-1)===i)l[l.length-1]=i+1;else l.push(i,i+1)}return l};
  if(/^(road|big|small|env)$/.test(g.what))out.forEach((q,o)=>{const l=runs_(o);if(l.length)q.has[g.what]=l});else if(g.what==='all')out[of[0]].has.all=1;
  else{const l=out.map(()=>[]);for(let i=0;i<g.n;i++)l[of[i]].push(i);out.forEach((q,o)=>{if(!l[o].length)return;q.num[g.what+' '+g.k]=Uint32Array.from(l[o]);if(g.what==='trees')q.has[g.k]=l[o].length;else(q.has[g.k]??=[0,0])[g.what==='points'?0:1]=l[o].length})}}
const pieces=out.map(({p,has})=>{const see=[];for(let k=0;k<lots;k++)if(p.see[k>>5]>>>(k&31)&1){if(see.at(-1)===k)see[see.length-1]=k+1;else see.push(k,k+1)}if(has.all)see.splice(0,see.length,0,lots);return{see,has}});
const who=out.map(q=>Object.fromEntries(L.filter(e=>q.num[e.what+' '+e.k]).map(e=>[e.i,q.num[e.what+' '+e.k]])));
const MB=x=>(x/1e6).toFixed(2);console.log(NAME,MB(all),'MB,',n0,'smallest pieces,',out.length,'pieces of',MB(Math.min(...out.map(p=>p.size))),'to',MB(Math.max(...out.map(p=>p.size))),'MB');
rides.forEach((q,j)=>{const l=P.filter(p=>p.t[j]<1e9).sort((a,b)=>a.t[j]-b.t[j]),o=new Map();for(const p of l){const d=p.t[j]&&Math.max(100,Math.floor(p.t[j]/100)*100);o.set(d,(o.get(d)||0)+p.size)}const by={};for(const p of l)if(!p.t[j])for(const[k,z]of Object.entries(p.by))by[k]=(by[k]||0)+z;
  console.log(q.name.padEnd(24),'all',MB(l.reduce((s,p)=>s+p.size,0)),'in',l.length,'| from metre',[...o].slice(0,12).map(([d,z])=>`${d}: ${MB(z)}`).join(', '),'\n    at once:',Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,z])=>`${k} ${Math.round(z/1e3)}`).join(', '))});
if(!TRY){const Z={...C,lot:LOT,pieces};for(const l of LIT){const q=l===LIT[0]?whole:world(dir,l),{id,sunE,sun,Es,sky,env}=q.J;const o=lights(dir+l+'/',Z,{id,sunE,sun,Es,sky:{w:sky.w,h:sky.h},env:{w:env.w,h:env.h,layers:env.layers},cols:q.cols},{sky:q.L.subarray(0,env.off),env:q.L.subarray(env.off)},q.raw,who);console.log(l,MB(o.pieces.reduce((s,p)=>s+p.b,0)),'MB')}
  const o=shapes(dir,Z,raw,who);console.log('shape',MB(o.pieces.reduce((s,p)=>s+p.b,0)),'MB, world.json',Math.round(fs.statSync(dir+'world.json').size/1e3),'kB')}
