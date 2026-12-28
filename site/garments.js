// Clothes as pieces: what a rider wears in the place of his T-shirt or his jeans, and the skin that shows under them. How the files are laid out stands in rider/FORM.md ("Clothes as pieces"), which pieces there are in looks.js (top, legs).
// Each piece is a small figure of its own: its points, shapes and pictures lie apart from his, the same shaders move and draw it, and what is his own in its place is left out of his triangles. So nothing is made for a pairing, a piece lies on the card once however many wear it, and whoever wears T-shirt and jeans costs nothing of all this.
// The game (main.js) and the wardrobe (fitting.js) both have one of these for their graphics card. A piece is fetched when somebody first wears it, and until then he goes on in what he has on.
import {file,read,rested,lying,ankles} from './own.js';import {round,weaving,knit,cut,upload,laid,pieces as islands} from './pictures.js';
const TYPE={f32:Float32Array,u32:Uint32Array,u16:Uint16Array,i16:Int16Array,u8:Uint8Array},lists=(h,b)=>{const o={};for(const k in h)if(TYPE[h[k]?.type]){const T=TYPE[h[k].type];o[k]=new T(b,h[k].off,h[k].len/T.BYTES_PER_ELEMENT)}return o};
// what has been fetched once is kept, for the wardrobe and the ride alike. what failed is asked for again
const had=new Map(),once=(k,f)=>{let p=had.get(k);if(!p)had.set(k,p=f().catch(e=>{had.delete(k);throw e}));return p};
// a list that takes long is worked through a little at a time while somebody rides. rest: what he has to wait for when his time is up, or nothing (breath in main.js)
const slowly=async(g,rest)=>{for(;;){const r=g.next();if(r.done)return r.value;const w=rest?.();if(w)await w}};
// ---------- a piece, or the skin: what all builds share
// which of its points keep their place from afar as well: those along an edge, and where two parts of the picture meet. else a hem frays there, and thin gaps open between the parts
const borders=(T,same)=>{const n=same.length,k=new Uint8Array(n),c=new Uint16Array(n),m=new Map();for(const i of same)c[i]++;for(let t=0;t<T.length;t+=3)for(let q=0;q<3;q++){const a=same[T[t+q]],b=same[T[t+(q+1)%3]],e=a<b?a*65536+b:b*65536+a;m.set(e,(m.get(e)||0)+1)}for(const[e,x]of m)if(x===1)c[e>>>16]=c[e&65535]=2;for(let i=0;i<n;i++)k[i]=c[same[i]]>1?1:0;return k};
// a hood hangs over the straps of the road crew and has the second colour of a raglan. so for the patterns it lies beside him
const beside=h=>h?(x,i)=>i&3||i>>2<h[0]||i>>2>=h[0]+h[1]?x:x+.42:x=>x;
// from afar points that lie close together become one, and a hood or a pocket would lose its inside to its outside. so there only what faces the same of six ways goes together. of: which piece of the picture each point belongs to
const parted=(s,of)=>{if(!s.m.hood)return of;const{P,T,same,n}=s,N=new Float32Array(n*3);for(let t=0;t<T.length;t+=3){const[i,j,k]=[T[t]*3,T[t+1]*3,T[t+2]*3],a=[0,1,2].map(q=>P[j+q]-P[i+q]),b=[0,1,2].map(q=>P[k+q]-P[i+q]),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];for(let q=0;q<3;q++){const m=same[T[t+q]]*3;for(let r=0;r<3;r++)N[m+r]+=c[r]}}
  return of.map((x,i)=>{const v=N.subarray(same[i]*3,same[i]*3+3),w=[0,1,2].reduce((a,q)=>Math.abs(v[q])>Math.abs(v[a])?q:a,0);return x*6+w*2+(v[w]<0?1:0)})};
const net=(x,rest)=>once(x,async()=>{const[h,b]=await Promise.all([read(x+'.json'),file(x+'.bin')]),o=lists(h,b),m=h.meta,n=o.pid.length,shirt=m.kind==='top'?m.parts[0].n:0,uv=new Uint32Array(n+shirt),hang=new Uint32Array(n*4),four=a=>new Uint32Array(a.buffer.slice(a.byteOffset,a.byteOffset+n*4)),bi=four(o.bi),bw=four(o.bw);
  for(let i=0;i<n;i++){uv[i]=(o.uv[i*2]|Math.min(65534,o.uv[i*2+1])<<16)>>>0;hang[i*4]=bi[i];hang[i*4+1]=bw[i]}
  // where it ends, for the wind (wind.js), millimetres: how far out the sleeves go, or how high up the legs begin. still: by how many thousandths it gives way less than a T-shirt
  const end=m.parts[0],edge=m.kind==='top'||m.kind==='legs'?Math.round(1e3*Array.from({length:end.n},(_,i)=>i+end.off).reduce(m.kind==='top'?(a,i)=>Math.max(a,Math.abs(o.P[i*3])):(a,i)=>Math.min(a,o.P[i*3+2]),m.kind==='top'?0:9)):0,still=Math.round(1e3*(1-(m.give??1)));if(shirt)uv.set(knit(await slowly(weaving(o.P,o.T,o.uv,o.same,m.parts[0]),rest)),n);
  const[off,adj]=round(o.T,n,o.same);return{...o,x,m,edge,still,builds:h.builds,n,ncl:m.ncl||0,shirt,uv,hang,off,adj,whole:borders(o.T,o.same)}});
// and what each build has of its own: its places at rest and how open they lie, and the shapes
const body=(s,b)=>once(`${s.x} ${b}`,async()=>{const h=s.builds[b],o=lists(h,await file(`${s.x}_${b}.bin`)),P=s.P.slice();o.way?.forEach((x,i)=>P[i]+=x*h.step);return{P,over:o.skin_open,...lying(s.P,o.folds||new Int16Array(0),o.open,s.n,s.shirt)}});
// ---------- the same with fewer triangles, for somebody some way off: every point goes to the one nearest the middle of its cell. c: size of a cell in metres. of: what may not be joined with anything else. whole: points that stay as they are
export const coarse=(P,tri,c,of,whole)=>{const NV=P.length/3,at=new Map(),d=new Float32Array(NV),key=new Float64Array(NV),out=[];for(let i=0;i<NV;i++){let k=of[i],e=0;if(whole?.(i)){key[i]=-1-i;at.set(-1-i,i);continue}for(let j=0;j<3;j++){const u=P[i*3+j]/c+2048,f=Math.floor(u);k=k*4096+f;e+=(u-f-.5)**2}key[i]=k;d[i]=e;const o=at.get(k);if(o===undefined||e<d[o])at.set(k,i)}
  const to=key.map(k=>at.get(k));for(let t=0;t<tri.length;t+=3){const x=to[tri[t]],y=to[tri[t+1]],z=to[tri[t+2]];if(x!==y&&y!==z&&z!==x)out.push(x,y,z)}return out};
// ---------- where each part of him begins and ends in a list of triangles: [name, from, how many]. without: the same as [from, how many] without some of them, for what is drawn of his own
export const runs=(tri,parts)=>{const o=[];let p=null,r=null;for(let t=0;t<tri.length;t+=3){const i=tri[t];if(!p||i<p.off||i>=p.off+p.n)p=parts.find(q=>i>=q.off&&i<q.off+q.n)||{off:i,n:1};if(!r||r[0]!==p.name)o.push(r=[p.name,t,0]);r[2]+=3}return o};
const without=(list,gone)=>{const o=[];for(const[n,at,k]of list){if(gone.has(n))continue;const l=o.at(-1);if(l&&l[0]+l[1]===at)l[1]+=k;else o.push([at,k])}return o};
// ---------- the skin under what he wears. a, b: how far top and trousers lie over each point (cover): 0 bare, up to 254 drawn in by so many times .05 mm, 255 under cloth. P: its places on this build
const under=(s,P,a,b)=>{const{n,T,same}=s,N=new Float32Array(n*3),o=P.slice(),c=a.map((x,i)=>Math.max(x,b[i])),on=[[],[]];
  for(let t=0;t<T.length;t+=3){const i=T[t]*3,j=T[t+1]*3,k=T[t+2]*3,ax=P[j]-P[i],ay=P[j+1]-P[i+1],az=P[j+2]-P[i+2],bx=P[k]-P[i],by=P[k+1]-P[i+1],bz=P[k+2]-P[i+2];for(let q=0;q<3;q++){const m=same[T[t+q]]*3;N[m]+=ay*bz-az*by;N[m+1]+=az*bx-ax*bz;N[m+2]+=ax*by-ay*bx}}
  for(let i=0;i<n;i++){if(!c[i])continue;const m=same[i]*3,k=Math.min(c[i],254)*5e-5/(Math.hypot(N[m],N[m+1],N[m+2])||1);for(let r=0;r<3;r++)o[i*3+r]-=N[m+r]*k}
  // his own pictures hold arms and neck, those of the skin the rest. whatever lies under cloth with all three corners is left out
  const own=s.m.parts.filter(p=>p.picture==='body'),his=i=>own.some(p=>i>=p.off&&i<p.off+p.n);for(let t=0;t<T.length;t+=3)if(c[T[t]]<255||c[T[t+1]]<255||c[T[t+2]]<255)on[his(T[t])?0:1].push(T[t],T[t+1],T[t+2]);return{P:o,on,whole:s.whole.map((x,i)=>x||c[i]&&c[i]<255?1:0)}};
const bare=l=>l.some(q=>q?.bare),name=(l,b)=>[...l.map(q=>q?.file||'-'),b].join(' ');
// only trousers bare his ankles. how open his shoes lie then. he goes out without it as well
const ankle=l=>!!l[1]?.bare,shoes=()=>ankles().catch(e=>console.warn(e.message));
// the files alone, before there is anything to put them on. l: [top, legs], entries of looks.js or nothing, b: the build
export const ahead=(l,b,rest)=>Promise.all([...[...l.filter(Boolean).map(q=>q.file),...bare(l)?['skin']:[]].map(x=>net(x,rest).then(s=>body(s,b))),...ankle(l)?[shoes()]:[]]);
// ---------- for one graphics card
export class Garments{
  // D: the card. put(list), index(list): make a buffer of it. move, ring: what moves the points and what finds which way they face, both as they come (SKIN in own.js, NORM in shaders.js). layout: group 1 of the rider's shader. M: his header, own: his own pictures on the card, or a promise of them, print(name): a picture below assets/own as a blob, half: 1 where pictures come at half their size (lite.js). rest: see slowly(). still: one picture at a time and none before it, so nothing has to know where it was (the wardrobe)
  constructor(o){Object.assign(this,o);this.got=new Map();this.asked=new Map();this.here=new Map();this.on=[];this.none=this.put(new Uint32Array(4))}
  // what is on the card already, or on its way there
  card(k,f){let p=this.got.get(k);if(!p)this.got.set(k,p=f().catch(e=>{this.got.delete(k);throw e}));return p}
  shared(x,q){return this.card(x,async()=>{const s=await net(x,this.rest),{D,M}=this,U=GPUBufferUsage;const says=D.createBuffer({size:96,usage:U.UNIFORM|U.COPY_DST}),head=D.createBuffer({size:16,usage:U.UNIFORM|U.COPY_DST});D.queue.writeBuffer(says,0,cut({shirt:s.shirt,cloth:s.n,canvas:q?.canvas?1:0,marks:{...M.marks,...s.m.marks}}));D.queue.writeBuffer(head,0,new Uint32Array([s.n,s.ncl,M.NB,s.edge|s.still<<16]));
    return{s,says,head,isl:null,...Object.fromEntries(['uv','hang','off','adj'].map(n=>[n,this.put(s[n])])),bind:this.put(rested(s.P,s.pid).map(beside(s.m.hood)))}})}
  pictures(x,m){return this.card('pictures of '+x,async()=>upload(this.D,await Promise.all([m.pictures.colour,m.pictures.relief].map(n=>this.print(x.replace(/[^/]*$/,'')+n))),m.size>>(this.half?1:0)))}
  // the two lists of triangles, near and far, one behind the other in one buffer. on: a list for each pair of pictures, isl: which piece of the picture each point belongs to, whole: 1 for a point that stays from afar
  drawn(P,on,isl,whole){const l=[];let n=0;const at=[on,on.map(t=>coarse(P,t,.018,isl,i=>whole[i]))].map(q=>q.map(t=>{l.push(t);n+=t.length;return[n-t.length,t.length]})),a=new Uint16Array(n+(n&1));let o=0;for(const t of l){a.set(t,o);o+=t.length}return{ib:this.index(a),at}}
  // one piece on one build
  async piece(x,b,q){const g=await this.shared(x,q);const[y,pics]=await Promise.all([body(g.s,b),this.pictures(x,g.s.m)]);return this.card(`${x} ${b}`,async()=>({g,sewn:{at:i=>y.P.subarray(i*3,i*3+3),folds:y.folds,hang:i=>g.s.hang.subarray(i*4,i*4+2)},...this.drawn(y.P,[g.s.T],g.isl??=parted(g.s,islands(g.s.T,g.s.n)),g.s.whole),pics:[pics],rest:this.put(rested(y.P,g.s.pid)),folds:this.put(y.folds),light:this.put(y.light)}))}
  // the skin under two of them, each of which may be missing: then it is under his own
  async skin(top,legs,b){const g=await this.shared('skin'),{s}=g,y=await body(s,b),of=async(x,own)=>x?(await net(x.file)).cover:own,[c,d]=await Promise.all([of(top,s.cover_shirt),of(legs,s.cover_pants)]),over=top?.bare&&(await body(await net(top.file),b)).over,light=await this.card(`light on the skin ${over?top.file:''} ${b}`,async()=>{/* a top that leaves more bare than the T-shirt says itself how open arms, neck and shoulders lie under it, the legs stay as they are */if(!over)return this.put(y.light);const l=y.light.slice();for(const p of s.m.parts)if(p.name!=='legs')for(let i=p.off;i<p.off+p.n;i++)l[i*4]=over[i]/255;return this.put(l)});
    return this.card(`skin ${top?.file} ${legs?.file} ${b}`,async()=>{const u=under(s,y.P,c,d),pics=[await this.own,u.on[1].length?await this.pictures('skin',s.m):null];return{g,...this.drawn(u.P,u.on,g.isl??=islands(s.T,s.n),u.whole),pics,rest:this.put(rested(u.P,s.pid)),folds:this.none,light}})}
  // all that somebody wears who is built like b. l: [top, legs], entries of looks.js or nothing. gone: the parts of his own it takes the place of
  outfit(l,b){return this.card(name(l,b),async()=>{const p=(await Promise.all([...l.filter(Boolean).map(q=>this.piece(q.file,b,q)),...bare(l)?[this.skin(...l,b)]:[],...ankle(l)?[shoes()]:[]])).filter(Boolean),gone=new Set(l.flatMap(q=>q?.gone||[]));if(bare(l))for(const w of this.M.parts)if(w.pid===5)gone.add(w.name);return{p,gone,bare:ankle(l)}})}
  // asks for it, and again after five seconds if it did not come, then after ten, up to three minutes. best: the best there is of it now, all or one of the two or nothing
  need(l,b){if(!l[0]&&!l[1])return Promise.resolve();const k=name(l,b);let a=this.asked.get(k);if(!a){this.asked.set(k,a=this.outfit(l,b).then(o=>{this.here.set(k,o);this.pause=0}));a.catch(e=>{console.warn(e.message);setTimeout(()=>this.asked.delete(k),this.pause=Math.min(18e4,2*this.pause||5000))})}return a}
  best(l,b){if(!l[0]&&!l[1])return null;const at=q=>this.here.get(name(q,b)),o=at(l);if(o)return o;this.need(l,b).catch(()=>{});return at([l[0],null])||at([null,l[1]])||null}
  // whether something of it is still on its way
  waits(l,b){return!!(l[0]||l[1])&&!this.here.has(name(l,b))}
  // what of it belongs to rider i alone: where his points stand now and stood before. dyn: the numbers his bones are in
  given(o,dyn){const{D,M}=this,ST=GPUBufferUsage.STORAGE,res=b=>({buffer:b}),set=(l,...r)=>D.createBindGroup({layout:l,entries:r.map((q,i)=>({binding:i,resource:q}))}),mine=[],store=n=>{const b=D.createBuffer({size:n*16,usage:ST});mine.push(b);return b};
    const p=o.p.map(q=>{const{g}=q,n=g.s.n,a=store(n),pos=this.still?[a,a]:[a,store(n)],nor=store(n),prt=store(n),L=this.layout;return{n,q,pos,move:pos.map(x=>set(this.move.getBindGroupLayout(0),...[g.head,q.rest,g.hang,q.folds,q.light,dyn,x,prt].map(res))),ring:pos.map(x=>set(this.ring.getBindGroupLayout(0),...[x,g.off,g.adj,nor].map(res))),
      look:q.pics.map(P=>P&&pos.map((x,k)=>D.createBindGroup({layout:L,entries:[...[x,pos[1-k],nor,prt,g.bind,g.uv].map((b,binding)=>({binding,resource:res(b)})),...laid(P),{binding:8,resource:res(g.says)}]})))}});return{o,p,ran:!!this.still,free(){for(const b of mine)b.destroy();for(const w of p)w.net?.free()}}}
  // once a picture for each rider, before anything is moved: what is to be drawn of him besides his own, or nothing. something new is moved once before it is shown, so that it knows where it was
  dress(i,l,b,dyn){const s=this.on[i]??={now:null,next:null},w=this.best(l,b);if(!w){s.now?.free();s.next?.free();s.now=s.next=null;return null}if(s.next&&s.next.o!==w){s.next.free();s.next=null}if(!s.next&&s.now?.o!==w)s.next=this.given(w,dyn);if(s.next?.ran){s.now?.free();s.now=s.next;s.next=null}return s.now}
  // whether his ankles are bare in this picture: then his shoes lie open (Closet.bare in own.js)
  low(i){return!!this.on[i]?.now?.o.bare}
  // j: 0 moves the points of rider i, 1 finds which way they face. flip: which of the two places is the new one
  run(k,i,flip,j){const s=this.on[i];for(const w of s?[s.now,s.next]:[]){if(!w)continue;for(const p of w.p){k.setBindGroup(0,(j?p.ring:p.move)[flip]);k.dispatchWorkgroups(Math.ceil(p.n/64))}if(j)w.ran=true}}
  // draws rider i in the pipeline that is set: his own without what is gone, then the pieces. b: his own triangles (ib, n, runs), far: whether they are the coarse ones. group 1 is that of his own already
  draw(k,i,b,flip,far=b.far){k.setIndexBuffer(b.ib,'uint32');const w=this.on[i]?.now;if(!w){k.drawIndexed(b.n);return}for(const[at,n]of(b.cut??=new Map()).get(w.o)||b.cut.set(w.o,without(b.runs,w.o.gone)).get(w.o))k.drawIndexed(n,1,at);
    for(const{q,look}of w.p){k.setIndexBuffer(q.ib,'uint16');q.at[far?1:0].forEach(([at,n],j)=>{if(!n)return;k.setBindGroup(1,look[j][flip]);k.drawIndexed(n,1,at)})}}
}
