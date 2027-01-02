// The still world of a road, as it is drawn: ground and road, the country, houses, plants and stones, the light of its surroundings. It is made at once, with a place for everything, but empty: what is not there yet counts as lying far below the ground, so nobody sees it.
// Then the pieces of the world come in (pieces.js), in any order, only the one with the shapes of the plants has to be the first. lay() puts one of them in its place. All of this is done by generators: every yield is a place where they may stop for now, so that while somebody rides no picture has to wait for them (main.js)
// RUN has to be the road of this world while they work: the one that comes first, where two lie in it (twin.js)
import {RUN,RHW,FINISH,builtAt as halfAt,place,crown,profile,clamp,mix,sst,cross,nrm,mul} from './world.js';
import {AT,lists,layout,lit} from './pieces.js';import {unpacking} from './unpack.js';import {See,Sheet,Heap} from './see.js';import {Land,posts} from './land.js';import {flags,unflagged} from './parts.js';
// earth and gravel spill over the rim of the asphalt in tongues, instead of ending along a ruler-straight line. the first points of the ground are moved for it, a few centimetres high and never as far as the wheels may go. how far one reaches at a place, and how high it is
const tongue=(()=>{const h=x=>{const k=Math.sin(x*127.1)*43758.5453;return k-Math.floor(k)},n1=x=>{const i=Math.floor(x),f=x-i;return mix(h(i),h(i+1),f*f*(3-2*f))};return(s,sg)=>{const q=sg*37,n=.62*n1(s*.31+q)+.38*n1(s*.93+q*2),t=sst(.36,.78,n);return[.03+.34*t,.012+.050*t*n1(s*1.31+q*3)]}})();
const aloft=s=>!!RUN.BRIDGES?.some(([a,b])=>s>a-.5&&s<b+.5);   // on a bridge the ground beside the road lies far below, and nothing comes over its rim
// small stones and tufts of grass lie over the rim as well: copies of those on the verge, moved in to where the asphalt breaks off. which kinds, how many of those there, from where to where across, how large, and which only where earth lies
const RIM={stoneA:[.8,3.70,4.20,.30,.80],stoneB:[.8,3.66,4.20,.30,.75],stoneC:[.8,3.68,4.20,.30,.75],gC:[.45,.05,.34,.35,.62,1],gE:[.45,.07,.34,.35,.60,1]},some=x=>{const v=Math.sin(x*91.7)*43758.5453;return v-Math.floor(v)};
// how far ahead things are drawn, and metres ahead at which the plainer copies take over
const REACH=k=>{for(const[r,d]of[...(RUN.REACH||[]),[/^g[A-E]$/,150],[/^shrubB/,150],[/^shrub/,230],[/^bush/,90],[/^bit/,170],[/^(stone|chip)/,38],[/^(rock|shard)/,90],[/^(sign|chev)/,220]])if(r.test(k))return d;return 420},
  LOD=k=>{for(const[r,d]of[...(RUN.LOD||[]),[/^g[A-E]$/,[12,38]],[/^shrub/,[18,56]],[/^tree4/,[70,115]],[/^(tree|fir)/,[36,115]],[/^(boul|block)/,[24,80]],[/^crag/,[46,130]],[/^bit/,[26]],[/^(rock|shard)/,[13,36]],[/^(stone|chip)/,[7,17]]])if(r.test(k))return d;return null};
const STRIP=/^terr[LR]$/,GRASS=/^g[A-E]$/,LEAF=/^(tree|fir|shrub)/;   // STRIP: the ground beside the road
// in which way a thing is drawn (the colours in shaders.js), by its name: a net, or one that stands in many places and has its shape in the world
const netAs=k=>({road:'fsRoad',far:'fsFar',tunnel:'fsTun'})[k]||(STRIP.test(k)?'fsTerr':'fsMisc'),thingAs=k=>LEAF.test(k)?'fsTree':/^far_/.test(k)?'fsFarT':GRASS.test(k)?'fsLeaf':/^(block|shard|chip)/.test(k)?'fsRock':/^fall/.test(k)?'fsFall':'fsMisc';
// all the ways there are in a world, known from its list alone, before any of it is there (programs.js). of the shapes that all roads share only the bushes wear a picture, the others are stone
export const drawnAs=W=>[...Object.entries(W.mesh).filter(([k,m])=>m.stride===48&&k!=='lake').map(([k])=>({fs:netAs(k)})),...Object.entries(W.inst).filter(([k,q])=>k!=='wires'&&q.n).map(([k])=>({inst:true,fs:W.mesh[k]?thingAs(k):/^bush/.test(k)?'fsProp':'fsRock',leaf:LEAF.test(k)}))];
export class Scene{
  // kit: D the graphics card, BU and TU what buffers and textures are for, PJ and PB the shapes that all roads share, lite: on a phone, skip: names that are left out. W: world.json, J: light.json, path: the line of the road, or of both as one
  static*make(kit,W,J,path){const o=new Scene();yield*o.build(kit,W,J,path);return o}
  *build(kit,W,J,path){Object.assign(this,{kit,W,J,path});const{D,BU,TU,PJ,PB,lite,skip}=kit;
    // WB: the world as it lies on disk when everything is in. in: which pieces are. here: which units of the road are
    this.L=lists(W);const WB=this.WB=new ArrayBuffer(W.size);this.in=new Uint8Array(W.pieces.length);this.here=Object.fromEntries(['road','big','small'].map(k=>[k,new Uint8Array(W.units)]));
    const sky=(w,h,n)=>D.createTexture({size:[w,h,n],format:'rgb9e5ufloat',usage:TU.TEXTURE_BINDING|TU.COPY_DST});this.sky=sky(J.sky.w,J.sky.h,1);this.env=sky(J.env.w,J.env.h*6,J.env.layers/6);this.skyT=this.sky.createView({dimension:'2d'});this.envT=this.env.createView({dimension:'2d-array'});
    const put=(a,usage)=>{const b=this.empty(a.byteLength,usage);D.queue.writeBuffer(b,0,a.buffer,a.byteOffset,a.byteLength);return b};
    // shapes: geo: one that lies in the world, and comes with its first piece. own: one that all roads share
    const F=(b,m)=>new Float32Array(b,m.off,m.n*10),late=this.late=[],geo=m=>{const vb=this.empty(m.n*40,BU.VERTEX),ib=this.empty(m.ni*4,BU.INDEX);late.push([vb,m.off,m.n*40],[ib,m.ioff,m.ni*4]);return{vb,ib,n:m.ni}},own=m=>({vb:put(new Uint8Array(PB,m.off,m.n*40),BU.VERTEX),ib:put(new Uint32Array(PB,m.ioff,m.ni),BU.INDEX),n:m.ni});
    // ---------- what is drawn. first the nets: the strips along the road, whose triangles are known beforehand, and the others, which get theirs piece by piece
    const world=this.world=[],nets=this.nets={};this.water=null;   // water: the lakes (water.js), drawn after everything else, for one sees through it
    for(const[k,m]of Object.entries(W.mesh)){if(m.stride!==48)continue;yield;const cut=m.grid?yield*Sheet.make(m.grid,lite):new Heap(m.ni),vb=this.empty(m.n*48,BU.VERTEX),ib=this.empty((m.grid?cut.index.length:m.ni)*4,BU.INDEX),V=new Float32Array(WB,m.off,m.n*12);if(m.grid)yield*this.send(ib,0,cut.index);
      // to: the place of each point among those that have come, -1 for one that has not. wait: triangles that lack a point
      nets[k]={m,cut,vb,ib,V,...m.grid?{}:{to:new Int32Array(m.n).fill(-1),got:0,wait:[]}};if(k==='lake'){this.water={cut,vb,ib};continue}
      const s=STRIP.test(k);world.push({name:k,cut,ds:m.grid?.ds,vb,ib,n:m.grid?cut.index.length:m.ni,fs:netAs(k),shadow:s,near:false,far:s||k==='road'?430:200,back:s?26:12})}
    // things that stand in many places. ball: a ball round each, raw: seven numbers for each, bins: the first of every four metres of road
    const things=this.lists={};this.wires=W.inst.wires&&W.mesh.wires?geo(W.mesh.wires):null;
    for(const[k,q]of Object.entries(W.inst)){if(k==='wires'||!q.n)continue;yield;const m=W.mesh[k],h=PJ[k],st=LOD(k),leaf=LEAF.test(k),more=['1','2'].map(l=>(m?W.mesh:PJ)[k+l]).filter(m=>m&&st),o={name:k,raw:new Uint32Array(WB,q.off,q.n*7),ni:q.n,bins:q.bins,all:q.all,far:REACH(k),back:/tree|fir|boul|block|crag/.test(k)?11:/^(pole|sign)/.test(k)?6:3,shadow:!/^g[A-E]$|stone|chip|^far_/.test(k),near:!/tree|fir|boul|block|crag|pole|car|^far_/.test(k),leaf,got:0,wind:GRASS.test(k)||(k==='flag'?0:false),
        dims:m?null:See.size([h,...more].map(m=>F(PB,m))),measure:()=>See.size([m,...more].map(m=>F(WB,m)))};   // dims: how large its shapes are
      if(m){Object.assign(o,geo(m),{fs:thingAs(k)});if(st)o.lod=[{...o,to:st[0]},...st.slice(0,2).map((_,i)=>({...geo(W.mesh[k+(i+1)]),to:st[i+1]??o.far}))];if(o.lod&&leaf&&!/^shrub/.test(k))o.fade=st.map(d=>[d,d*.27]);if(o.lod&&/^fall/.test(k)){o.fade=st.slice(0,2).map(d=>[d,0]);o.size=st[2]}}
      else{Object.assign(o,own(h),{fs:Math.round(new Float32Array(PB,h.off+36,1)[0])===6?'fsProp':'fsRock'});if(PJ[k+1]&&st)o.lod=[{...o,to:st[0]},...st.map((_,i)=>({...own(PJ[k+(i+1)]),to:st[i+1]??o.far}))]}
      if(skip?.test(k)||RUN.SKIP?.test(k))continue;const list=(n,raw=new Uint32Array(n*7),bins=q.bins)=>{const l={...o,raw,ni:n,bins,ball:See.none(n),inst:this.empty(n*28,BU.VERTEX)};world.push(l);return l};
      things[k]=list(q.n,o.raw);if(RIM[k])things[k].rim=list(q.n);   // rim: the copy of each on the rim of the road, at the same place in a list of its own
      if(k==='flag'&&unflagged(RUN,FINISH,W)){const u=d=>clamp(Math.floor((FINISH+d)/W.unit),0,W.units-1);this.flag={l:list(6,undefined,q.bins.map(()=>0)),a:u(-16),b:u(32)}}}
    // the order things are drawn in: leaves are cut out first (pz), then comes all that is solid, then the leaves are coloured in where they still are in front, and last what cuts itself out while it is coloured in.
    // that pays where crowns stand in front of much (RUN.CROWNS). elsewhere most trees stand behind the slope and would be cut out for nothing, so there what is solid comes first
    for(const w of world)w.last=/^fs(Misc|Prop|FarT)$/.test(w.fs);world.sort((a,b)=>a.last-b.last);
    // something more along the road, a net that is made while one rides (RIDGE). it comes first, for it hides what lies under it
    if(RUN.RIDGE)world.unshift(RUN.RIDGE(this));
    // the same land for whoever falls on it, and what he can run into. what is paved beside the road lies among the houses (kind 9, with a fourth value)
    this.things=[];const land=this.land=new Land(path);for(const k of['terrR','terrL','road'])if(nets[k])land.add(nets[k].V,nets[k].cut,k==='road');if(nets.far)land.add(nets.far.V,nets.far.cut);if(RUN.SIDES&&nets.tunnel){const V=nets.tunnel.V;land.add(V,nets.tunnel.cut,true,o=>V[o+8]>=9&&V[o+8]<10&&V[o+9]>.1)}}
  empty(size,usage){return this.kit.D.createBuffer({size:Math.max(4,size),usage:usage|this.kit.BU.COPY_DST})}
  // onto the graphics card, a million bytes at a time. at: where in the buffer, a: what
  *send(b,at,a){for(let i=0,n=a.byteLength;i<n;i+=1048576){this.kit.D.queue.writeBuffer(b,at+i,a.buffer,a.byteOffset+i,Math.min(1048576,n-i));yield}}
  // ---------- piece i, the bytes of its two files: its shape and its light
  *lay(i,shape,light){const{W,J,L,WB,nets,lists:all,kit:{D}}=this,has=W.pieces[i].has,{parts,plan}=layout(L,has),l=lit(L,has,J),A=new Uint32Array(shape.buffer),B=new Uint32Array(light.buffer),to=new Uint32Array(WB),runs=[],touched=new Set();yield*unpacking(shape,plan);yield*unpacking(light,l.plan);
    for(const[j,{e,n,runs:R,num,at}]of parts.entries()){const w=e.stride>>2,from=at>>2,O=e.off>>2;
      // first its light, into the records as they lie in the piece
      if(l.at[j]>=0){const c=from+(AT[e.stride]>>2),b=l.at[j]>>2;for(let k=0;k<n;k++){if(!(k&65535))yield;A[c+k*w]=B[b+k*2];A[c+k*w+1]=B[b+k*2+1]}}
      if(R){let d=from;for(let r=0;r<R.length;r+=2){const m=(R[r+1]-R[r])*w;to.set(A.subarray(d,d+m),O+R[r]*w);d+=m;yield}if(e.q&&all[e.k])runs.push([e.k,R])}
      else if(e.what==='points'){const q=nets[e.k],g=q.got;for(let k=0;k<n;k++)q.to[A[(num>>2)+k]]=g+k;to.set(A.subarray(from,from+n*w),O+g*w);if(e.k==='tunnel'&&RUN.BURIED)this.sink(q.V,g,n);yield;yield*this.send(q.vb,g*48,new Uint8Array(WB,e.off+g*48,n*48));q.got+=n;touched.add(q)}
      else if(e.what==='triangles'){nets[e.k].wait.push(A.subarray(from,from+n));touched.add(nets[e.k])}
      else{const q=all[e.k],g=q?.got;if(!q)continue;to.set(new Uint32Array((yield*See.round(A.slice(from,from+n*7),...RUN.MIDDLE)).buffer),O+g*7);q.got+=n;runs.push([e.k,[g,g+n]])}}   // far trees: see round() in see.js
    // the shapes of the plants, and what of the surroundings is lit
    if(has.all){for(const[b,at,n]of this.late)yield*this.send(b,0,new Uint8Array(WB,at,n));for(const w of this.world)if(w.inst)w.dims??=w.measure();this.posts=posts(RUN,W,WB)}
    const{w,h}=J.env,e=has.env||[];let a=l.env;const sky=(texture,z,at,w,h,n)=>D.queue.writeTexture({texture,origin:[0,0,z]},B.buffer,{offset:at,bytesPerRow:w*4,rowsPerImage:h},[w,h,n]);for(let r=0;r<e.length;r+=2){const n=e[r+1]-e[r];sky(this.env,e[r],a,w,h*6,n);a+=n*w*h*24;yield}if(l.sky>=0)sky(this.sky,0,l.sky,J.sky.w,J.sky.h,1);
    for(const k in this.here)for(let u=has[k]||[],r=0;r<u.length;r+=2)this.here[k].fill(1,u[r],u[r+1]);if(has.road)yield*this.ground(has.road);for(const[k,R]of runs)yield*this.stand(k,R);for(const q of touched)yield*this.join(q);
    const f=this.flag;if(f&&!f.done&&this.here.small.subarray(f.a,f.b+1).every(x=>x)){f.done=true;const[n,data,bins]=flags(RUN,this.path,FINISH,profile,W,WB);f.l.raw.set(data);f.l.bins=bins;this.show(f.l,0,n)}
    this.land.news();this.in[i]=1}
  // the things from i up to j of a list get their balls, and are drawn from then on
  show(l,i,j){this.kit.D.queue.writeBuffer(l.inst,i*28,l.raw.buffer,l.raw.byteOffset+i*28,(j-i)*28);See.balls(l.ball,new Float32Array(l.raw.buffer,l.raw.byteOffset,l.raw.length),new Uint8Array(l.raw.buffer,l.raw.byteOffset,l.raw.byteLength),l.dims,l.wind,i,j)}
  // a net has got more points or more triangles: those that have all three of their points now
  // RUN.BURIED: [metre, to the right of the middle, how far round it], where a wall is to lie under the snow on a run in winter: its points go down by a metre. a post stays (kinds 6 and 7)
  sink(V,from,n){for(const[s,u,r]of RUN.BURIED){const[x,y]=place(this.path,s,u);for(let i=from;i<from+n;i++){const o=i*12;if(Math.hypot(V[o]-x,V[o+1]-y)<r&&(V[o+8]<6||V[o+8]>=8))V[o+2]-=1}}}
  *join(q){const l=q.wait,n=l.reduce((s,a)=>s+a.length,0),I=new Uint32Array(n),rest=[];q.wait=[];let k=0;for(const a of l)for(let i=0;i<a.length;i+=3){if(!(i%98304))yield;const x=q.to[a[i]],y=q.to[a[i+1]],z=q.to[a[i+2]];if(x<0||y<0||z<0)rest.push(a[i],a[i+1],a[i+2]);else{I[k++]=x;I[k++]=y;I[k++]=z}}
    if(rest.length)q.wait.push(Uint32Array.from(rest));const me=this;if(k)yield*q.cut.add(I.subarray(0,k),q.V,12,RUN.MIDDLE,(at,o)=>me.send(q.ib,at*4,o))}
  // the strips along the road: units has come
  *ground(units){const heap=RUN.HEAP,{W,nets,path,here:{road:on}}=this,rd=RUN.SIDES&&nets.road;
    // none where paved ground joins the road: there the builder made the normals of its strip longer (k2/build.mjs). from 2.3 on: a road whose lines come one by one (PAINT)
    const joins=(s,sg)=>{if(!rd)return false;const{V,m:{grid:{rows,cols,ds}}}=rd,o=(clamp(Math.round(s/ds),0,rows-1)*cols+(sg>0?cols-1:0))*12+3,l=Math.hypot(V[o],V[o+1],V[o+2]);return(l<2.3?l-1:3*(l<3.2?2.9-l:l<4.2?l-3.5:l-4.5))>.3};
    for(const[k,sg]of[['terrR',1],['terrL',-1],['road',0]]){const q=nets[k];if(!q)continue;const{V,cut,vb,m:{grid:{rows,cols,ds}}}=q,per=Math.round(W.unit/ds),row=u=>u>=W.units?rows:Math.min(rows,u*per),there=r=>!!on[Math.min(W.units-1,Math.floor(r/per))],at=(r,c)=>(r*cols+c)*12;
      for(let i=0;i<units.length;i+=2){const a=row(units[i]),b=row(units[i+1]),lo=Math.max(0,a-1),hi=Math.min(rows,b+1);
        if(sg){for(let r=a;r<b;r++){if(!(r&255))yield;const s=V[at(r,0)+6],[w,lip]=tongue(s,sg);if(joins(s,sg)||aloft(s)){heap?.(path,r,ds,sg,V,at(r,0),false);continue}if(Math.hypot(V[at(r,3)]-V[at(r,0)],V[at(r,3)+1]-V[at(r,0)+1])<.05){heap?.(path,r,ds,sg,V,at(r,0),false);continue}   // no strip there, for the edge lies on the asphalt of the other road (twin.js)
            [[0,4.07-w,-.022],[1,4.24-w*.62,lip],[2,4.46-w*.2,lip*.5-.035]].forEach(([c,u,z])=>{const o=at(r,c),g=place(path,s,sg*(u-RHW+halfAt(s)),crown(Math.min(u,4.1))+z);if(c===2&&g[2]<V[o+2])return;V[o]=g[0];V[o+1]=g[1];V[o+2]=g[2];V[o+7]=sg*u});
            if(!W.mesh.lake)for(let c=2;c>=0;c--){const o=at(r,c),q=at(r,c+1);V[o+8]=V[q+8]-Math.hypot(V[o]-V[q],V[o+1]-V[q+1],V[o+2]-V[q+2])}   // the pebbles keep their shape. on a road with lakes that number is how deep the water is, and stays
            heap?.(path,r,ds,sg,V,at(r,0),true)}   // the snow, and the bank a plough has left (bank.js)
          // the slope of the first points hangs on the rows before and behind, so those next to what has come get theirs anew
          for(let r=lo;r<hi;r++){if(!there(r))continue;if(!(r&255))yield;for(let c=0;c<(heap?25:4);c++){const A=at(r&&there(r-1)?r-1:r,c),B=at(r<rows-1&&there(r+1)?r+1:r,c),C=at(r,Math.max(c-1,0)),D=at(r,c+1),e=[0,1,2].map(i=>V[B+i]-V[A+i]),f=[0,1,2].map(i=>V[D+i]-V[C+i]);let N=nrm(cross(e,f));if(N[2]<0)N=mul(N,-1);const o=at(r,c)+3;V[o]=N[0];V[o+1]=N[1];V[o+2]=N[2]}}}
        const x=there(lo)?lo:a,y=there(hi-1)?hi:b;yield*this.send(vb,x*cols*48,V.subarray(at(x,0),at(y,0)));
        for(let q=Math.floor(lo/Sheet.row),e=Math.ceil(cut.rows/Sheet.row);q<e&&q*Sheet.row<b;q++){if(!(q&31))yield;if(there(q*Sheet.row)&&there(Math.min(rows-1,(q+1)*Sheet.row)))cut.lay(V,q)}}}}
  // plants, stones and the like: runs of a list have come
  // RUN.GONE: places, metre and to the right of the middle, whose things are left out: for a run on which rider and camera get where nobody gets on the other runs of this road
  *stand(k,runs){const{path,WB}=this,l=this.lists[k],rim=RIM[k],bins=l.bins,F=new Float32Array(WB,l.raw.byteOffset,l.raw.length);
    for(const[s,u]of RUN.GONE||[]){const[x,y]=place(path,s,u);for(let r=0;r<runs.length;r+=2)for(let i=runs[r];i<runs[r+1];i++)if(Math.hypot(F[i*7]-x,F[i*7+1]-y)<.4)F[i*7+3]=0}
    for(let r=0;r<runs.length;r+=2)for(let i=runs[r],e=runs[r+1];i<e;i+=4096){const j=Math.min(e,i+4096);this.show(l,i,j);for(const p of this.posts(k,i,j))this.things.push(p);yield;if(!rim)continue;
      const[keep,lo,hi,z0,z1,dirt]=rim,D=new Float32Array(l.rim.raw.buffer);let b=0,any=false;for(let a=0,c=bins.length-1;a<c;){const m=a+c+1>>1;if(bins[m]<=i)a=m;else c=m-1;b=a}   // b: which four metres it stands in
      for(let n=i;n<j;n++){if(!(n&1023))yield;while(b<bins.length-1&&bins[b+1]<=n)b++;const x=F[n*7],y=F[n*7+1];let s=b*4+2,u=0;for(let j=0;j<2;j++){const p=path.at(s),dx=x-p.x,dy=y-p.y;s=clamp(s+dx*Math.sin(p.h)+dy*Math.cos(p.h),0,path.len-2);u=dx*Math.cos(p.h)-dy*Math.sin(p.h)}
        const wd=RHW-halfAt(s),a=Math.abs(u)+wd;if(a<4||a>5.3)continue;const own=place(path,s,u);if(Math.hypot(own[0]-x,own[1]-y)>.3||some(n+.3)>keep||aloft(s))continue;const[far,up]=dirt?tongue(s,Math.sign(u)):[0,0];if(dirt&&far<.17)continue; // grass stands in earth, so only where a tongue of it lies there, and behind its tip
        const w=(dirt?4.07-far:0)+lo+(hi-lo)*some(n+.7)**.7,t=place(path,s,Math.sign(u)*(w-wd),crown(Math.min(w,4.1))-.006+up*.6);l.rim.raw.set(l.raw.subarray(n*7,n*7+7),n*7);D.set([t[0],t[1],t[2],F[n*7+3]*(z0+(z1-z0)*some(n+.9))],n*7);any=true}
      if(any)this.show(l.rim,i,j)}}
}
