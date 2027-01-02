// The still world of a road, as it is drawn: ground and road, the country, houses, plants and stones, the light of its surroundings. It is made at once, with a place for everything, but empty: what is not there yet counts as lying far below the ground, so nobody sees it.
// Then the pieces of the world come in (pieces.js), in any order, only the one with the shapes of the plants has to be the first. lay() puts one of them in its place, and drop() takes one out again: on a phone only the stretch of a long road round the rider is held (arrivals.js). All of this is done by generators: every yield is a place where they may stop for now, so that while somebody rides no picture has to wait for them (main.js)
// RUN has to be the road of this world while they work: the one that comes first, where two lie in it (twin.js)
import {RUN,RHW,FINISH,builtAt as halfAt,place,crown,profile,clamp,mix,sst,cross,nrm,mul} from './world.js';
import {AT,lists,layout,lit} from './pieces.js';import {unpacking} from './unpack.js';import {See,Sheet} from './see.js';import {Strip} from './strips.js';import {Net} from './nets.js';import {Along} from './along.js';import {Land,posts} from './land.js';import {flags,unflagged,green} from './parts.js';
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
    // in: which pieces are there. here: which units of the road are. few: whether pieces go again, so that there is only a place for what is there
    const L=this.L=lists(W),{units,unit}=W,few=this.few=!!(lite&&W.hold);this.in=new Uint8Array(W.pieces.length);this.here=Object.fromEntries(['road','big','small'].map(k=>[k,new Uint8Array(units)]));
    const sky=(w,h,n)=>D.createTexture({size:[w,h,n],format:'rgb9e5ufloat',usage:TU.TEXTURE_BINDING|TU.COPY_DST});this.sky=sky(J.sky.w,J.sky.h,1);this.env=sky(J.env.w,J.env.h*6,J.env.layers/6);this.skyT=this.sky.createView({dimension:'2d'});this.envT=this.env.createView({dimension:'2d-array'});
    const put=(a,usage)=>{const b=this.empty(a.byteLength,usage);D.queue.writeBuffer(b,0,a.buffer,a.byteOffset,a.byteLength);return b};
    // shapes: geo: one that lies in the world, and comes with its first piece (late: where it goes, by its place in the world). own: one that all roads share
    const F=(b,m)=>new Float32Array(b,m.off,m.n*10),late=this.late=new Map(),geo=m=>{const vb=this.empty(m.n*40,BU.VERTEX),ib=this.empty(m.ni*4,BU.INDEX);late.set(m.off,vb).set(m.ioff,ib);return{vb,ib,n:m.ni}},own=m=>({vb:put(new Uint8Array(PB,m.off,m.n*40),BU.VERTEX),ib:put(new Uint32Array(PB,m.ioff,m.ni),BU.INDEX),n:m.ni});
    // ---------- what is drawn. first the nets: the strips along the road, whose triangles are known beforehand (strips.js), and the others, which get theirs piece by piece (nets.js)
    const world=this.world=[],nets=this.nets={},tools={unit,units,make:(n,usage)=>this.empty(n,usage),send:(...a)=>this.send(...a),VERTEX:BU.VERTEX,INDEX:BU.INDEX,lite,middle:RUN.MIDDLE};this.water=null;   // water: the lakes (water.js), drawn after everything else, for one sees through it
    for(const[k,m]of Object.entries(W.mesh)){if(m.stride!==48)continue;yield;const cut=nets[k]=m.grid?new Strip(m,tools):new Net(m,tools);if(m.grid)yield*this.send(cut.ib,0,cut.index);if(k==='lake'){this.water=cut;continue}
      const s=STRIP.test(k);world.push({name:k,cut,ds:m.grid?.ds,fs:netAs(k),shadow:s,near:false,far:s||k==='road'?430:200,back:s?26:12})}
    // things that stand in many places: those along the road (along.js, held), and far trees, which every piece brings as a load of its own (loads)
    const things=this.lists={},held=this.held={};this.wires=W.inst.wires&&W.mesh.wires?geo(W.mesh.wires):null;
    for(const[k,q]of Object.entries(W.inst)){if(k==='wires'||!q.n)continue;yield;const m=W.mesh[k],h=PJ[k],st=LOD(k),leaf=LEAF.test(k),more=['1','2'].map(l=>(m?W.mesh:PJ)[k+l]).filter(m=>m&&st),o={name:k,inst:true,ni:q.n,all:q.all,far:REACH(k),back:/tree|fir|boul|block|crag/.test(k)?11:/^(pole|sign)/.test(k)?6:3,shadow:!/^g[A-E]$|stone|chip|^far_/.test(k),near:!/tree|fir|boul|block|crag|pole|car|^far_/.test(k),leaf,wind:GRASS.test(k)||(k==='flag'?0:false),
        dims:m?null:See.size([h,...more].map(m=>F(PB,m))),measure:at=>See.size([m,...more].map(at))};   // dims: how large its shapes are, ni: how many there are in the whole world
      if(m){Object.assign(o,geo(m),{fs:thingAs(k)});if(st)o.lod=[{...o,to:st[0]},...st.slice(0,2).map((_,i)=>({...geo(W.mesh[k+(i+1)]),to:st[i+1]??o.far}))];if(o.lod&&leaf&&!/^shrub/.test(k))o.fade=st.map(d=>[d,d*.27]);if(o.lod&&/^fall/.test(k)){o.fade=st.slice(0,2).map(d=>[d,0]);o.size=st[2]}}
      else{Object.assign(o,own(h),{fs:Math.round(new Float32Array(PB,h.off+36,1)[0])===6?'fsProp':'fsRock'});if(PJ[k+1]&&st)o.lod=[{...o,to:st[0]},...st.map((_,i)=>({...own(PJ[k+(i+1)]),to:st[i+1]??o.far}))]}
      if(skip?.test(k)||RUN.SKIP?.test(k))continue;const list=()=>{const l={...o};world.push(l);return l},l=things[k]=list();if(q.all){l.loads=[];continue}if(RIM[k])l.rim=list();held[k]=new Along(q,units,unit/4,!few,l.rim?[l,l.rim]:[l]);   // rim: the copy of each on the rim of the road, at the same place in a list of its own
      if(k==='flag'&&unflagged(RUN,FINISH,W)){const u=d=>clamp(Math.floor((FINISH+d)/unit),0,units-1),l=list();held.flags=new Along({n:6,bins:q.bins.map(()=>0)},units,unit/4,true,[l]);this.flag={l,a:u(-16),b:u(32)}}}
    // the light on those flags is that of the grass beside them. where none is drawn it is kept as far as it is needed
    {const k=green(W),f=this.flag;if(f)f.grass=held[k]||(held[k]=new Along(W.inst[k],units,unit/4,false,[{}]))}
    // the order things are drawn in: leaves are cut out first (pz), then comes all that is solid, then the leaves are coloured in where they still are in front, and last what cuts itself out while it is coloured in.
    // that pays where crowns stand in front of much (RUN.CROWNS). elsewhere most trees stand behind the slope and would be cut out for nothing, so there what is solid comes first
    for(const w of world)w.last=/^fs(Misc|Prop|FarT)$/.test(w.fs);world.sort((a,b)=>a.last-b.last);
    // something more along the road, a net that is made while one rides (RIDGE). it comes first, for it hides what lies under it
    if(RUN.RIDGE)world.unshift(RUN.RIDGE(this));
    // the same land for whoever falls on it, and what he can run into. what is paved beside the road lies among the houses (kind 9, with a fourth value)
    this.things=[];this.posted=[];const land=this.land=new Land(path);for(const k of['terrR','terrL','road'])if(nets[k])land.add(nets[k],k==='road');if(nets.far)land.add(nets.far);if(RUN.SIDES&&nets.tunnel)land.add(nets.tunnel,true,(V,o)=>V[o+8]>=9&&V[o+8]<10&&V[o+9]>.1)}
  empty(size,usage){return this.kit.D.createBuffer({size:Math.max(4,size),usage:usage|this.kit.BU.COPY_DST})}
  // onto the graphics card, a million bytes at a time. at: where in the buffer, a: what
  *send(b,at,a){for(let i=0,n=a.byteLength;i<n;i+=1048576){this.kit.D.queue.writeBuffer(b,at+i,a.buffer,a.byteOffset+i,Math.min(1048576,n-i));yield}}
  // ---------- piece i, the bytes of its two files: its shape and its light
  *lay(i,shape,light){const{W,J,L,nets,held,lists:all,here,flag:f,kit:{D}}=this,has=W.pieces[i].has,{parts,plan}=layout(L,has),l=lit(L,has,J),A=new Uint32Array(shape.buffer),B=new Uint32Array(light.buffer),at_=new Map(),loose=new Map(),stood=[],woods=[],each=(k,g)=>{const l=has[k]||[];for(let r=0;r<l.length;r+=2)for(let u=l[r];u<l[r+1];u++)g(u)};yield*unpacking(shape,plan);yield*unpacking(light,l.plan);
    for(const[j,{e,n,num,at}]of parts.entries()){const w=e.stride>>2,from=at>>2;
      // first its light, into the records as they lie in the piece
      if(l.at[j]>=0){const c=from+(AT[e.stride]>>2),b=l.at[j]>>2;for(let k=0;k<n;k++){if(!(k&65535))yield;A[c+k*w]=B[b+k*2];A[c+k*w+1]=B[b+k*2+1]}}
      // then each list goes where it belongs: d is where the next of its units begins in the piece
      let d=from;const part=u=>{const m=(e.at(u+1)-e.at(u))*w;return A.subarray(d,d+=m)};
      if(e.what==='road'){each('road',u=>{const a=part(u);if(a.length)nets[e.k].open(u,a)});yield}
      else if(e.what==='big'||e.what==='small'){const q=held[e.k];if(!q)continue;if(!q.all){const g=new Set();each(e.what,u=>{if(all[e.k]||!f.done&&u>=f.a&&u<=f.b)g.add(u)});q.hold(u=>q.on[u]||g.has(u))}each(e.what,u=>{const a=part(u);if(q.on[u])q.to[0].raw.set(a,q.at(u)*7)});if(all[e.k])stood.push(e);yield}
      else if(e.what==='points'||e.what==='triangles'){const q=loose.get(e.k)||{};if(e.what==='points'){q.num=A.slice(num>>2,(num>>2)+n);q.V=new Float32Array(A.slice(from,from+n*w).buffer);if(e.k==='tunnel'&&RUN.BURIED)this.sink(q.V,n)}else q.T=A.subarray(from,from+n);loose.set(e.k,q);yield}
      else if(e.what==='trees'){const w=all[e.k];if(w)woods.push([w,yield*See.round(A.slice(from,from+n*7),...RUN.MIDDLE)])}   // far trees: see round() in see.js
      else at_.set(e.off,from)}
    // the shapes of the plants, and what of the surroundings is lit
    if(has.all){const v=m=>new Float32Array(A.buffer,at_.get(m.off)*4,m.n*10);for(const e of L)if(this.late.has(e.off))yield*this.send(this.late.get(e.off),0,A.subarray(at_.get(e.off),at_.get(e.off)+e.n*(e.stride>>2)));for(const w of this.world)if(w.inst)w.dims??=w.measure(v);this.posts=posts(RUN,W,m=>[v(m),A.subarray(at_.get(m.ioff),at_.get(m.ioff)+m.ni)])}
    const{w,h}=J.env,e=has.env||[];let a=l.env;const sky=(texture,z,at,w,h,n)=>D.queue.writeTexture({texture,origin:[0,0,z]},B.buffer,{offset:at,bytesPerRow:w*4,rowsPerImage:h},[w,h,n]);for(let r=0;r<e.length;r+=2){const n=e[r+1]-e[r];sky(this.env,e[r],a,w,h*6,n);a+=n*w*h*24;yield}if(l.sky>=0)sky(this.sky,0,l.sky,J.sky.w,J.sky.h,1);
    for(const k in here)each(k,u=>here[k][u]=1);const mine=this.posted[i]=[];if(has.road)yield*this.ground(has.road);for(const e of stood)yield*this.stand(e.k,has[e.what],mine);for(const[w,F]of woods)yield*this.wood(w,i,F);for(const[k,{num,V,T}]of loose)yield*nets[k].take(i,num,V,T||new Uint32Array(0));
    if(f&&!f.done&&here.small.subarray(f.a,f.b+1).every(x=>x)){f.done=true;const[n,data,bins]=flags(RUN,this.path,FINISH,profile,W,f.grass.to[0]);f.l.raw.set(data);f.l.bins=bins;this.show(f.l,0,n);if(!all[green(W)])f.grass.hold(()=>false)}
    this.land.news();this.in[i]=1}
  // piece i is held no longer: nobody sees any of it from where the riders are. what it has lit of the surroundings stays, and so do the shapes of the plants
  *drop(i){const{W,nets,held,here,land,things,posted}=this,has=W.pieces[i].has,own=k=>{const on=new Uint8Array(W.units),l=has[k]||[];for(let r=0;r<l.length;r+=2)on.fill(1,l[r],l[r+1]);return on};this.in[i]=0;
    for(const k in here){const on=own(k);if(!has[k])continue;on.forEach((x,u)=>{if(!x)return;here[k][u]=0;if(k==='road')for(const n in nets)nets[n].close?.(u)});if(k!=='road')for(const n in held)if(W.inst[n]&&!!W.inst[n].small===(k==='small')){held[n].hold(u=>held[n].on[u]&&!on[u]);yield}}
    for(const k in nets)nets[k].drop?.(i);for(const w of this.world)if(w.loads)w.loads=w.loads.filter(l=>l.i!==i||l.inst.destroy());
    const gone=new Set(posted[i]);posted[i]=null;if(gone.size){let n=0;for(const p of things)if(!gone.has(p))things[n++]=p;things.length=n}land.less()}
  // far trees of piece i: a load for itself
  *wood(w,i,F){const n=F.length/7,inst=this.empty(F.byteLength,this.kit.BU.VERTEX),ball=See.none(n);this.bare(F,0,n);for(let a=0;a<n;a+=4096){See.balls(ball,F,new Uint8Array(F.buffer),w.dims,w.wind,a,Math.min(n,a+4096));yield}yield*this.send(inst,0,F);w.loads.push({i,n,ball,inst})}
  // the things from i up to j of a list get their balls, and are drawn from then on
  show(l,i,j){See.balls(l.ball,new Float32Array(l.raw.buffer),new Uint8Array(l.raw.buffer),l.dims,l.wind,i,j)}
  // RUN.BURIED: [metre, to the right of the middle, how far round it], where a wall is to lie under the snow on a run in winter: its points go down by a metre. a post stays (kinds 6 and 7)
  sink(V,n){for(const[s,u,r]of RUN.BURIED){const[x,y]=place(this.path,s,u);for(let i=0;i<n;i++){const o=i*12;if(Math.hypot(V[o]-x,V[o+1]-y)<r&&(V[o+8]<6||V[o+8]>=8))V[o+2]-=1}}}
  // the strips along the road: units has come
  *ground(units){const heap=RUN.HEAP,{W,nets,path}=this,rd=RUN.SIDES&&nets.road;
    // none where paved ground joins the road: there the builder made the normals of its strip longer (k2/build.mjs). from 2.3 on: a road whose lines come one by one (PAINT)
    const joins=(s,sg)=>{const{rows,cols,ds}=rd?rd.m.grid:{},q=rd&&rd.row(clamp(Math.round(s/ds),0,rows-1));if(!q)return false;const[V,a]=q,o=a+(sg>0?cols-1:0)*12+3,l=Math.hypot(V[o],V[o+1],V[o+2]);return(l<2.3?l-1:3*(l<3.2?2.9-l:l<4.2?l-3.5:l-4.5))>.3};
    for(const[k,sg]of[['terrR',1],['terrL',-1],['road',0]]){const q=nets[k];if(!q)continue;const{rows,ds}=q.m.grid,{per}=q,row=u=>u>=W.units?rows:Math.min(rows,u*per);
      for(let i=0;i<units.length;i+=2){const a=row(units[i]),b=row(units[i+1]),lo=Math.max(0,a-1),hi=Math.min(rows,b+1);
        if(sg){for(let r=a;r<b;r++){if(!(r&255))yield;const[V,at]=q.row(r),s=V[at+6],[w,lip]=tongue(s,sg);if(joins(s,sg)||aloft(s)){heap?.(path,r,ds,sg,V,at,false);continue}if(Math.hypot(V[at+36]-V[at],V[at+37]-V[at+1])<.05){heap?.(path,r,ds,sg,V,at,false);continue}   // no strip there, for the edge lies on the asphalt of the other road (twin.js)
            [[0,4.07-w,-.022],[1,4.24-w*.62,lip],[2,4.46-w*.2,lip*.5-.035]].forEach(([c,u,z])=>{const o=at+c*12,g=place(path,s,sg*(u-RHW+halfAt(s)),crown(Math.min(u,4.1))+z);if(c===2&&g[2]<V[o+2])return;V[o]=g[0];V[o+1]=g[1];V[o+2]=g[2];V[o+7]=sg*u});
            if(!W.mesh.lake)for(let o=at+24;o>=at;o-=12){const q=o+12;V[o+8]=V[q+8]-Math.hypot(V[o]-V[q],V[o+1]-V[q+1],V[o+2]-V[q+2])}   // the pebbles keep their shape. on a road with lakes that number is how deep the water is, and stays
            heap?.(path,r,ds,sg,V,at,true)}   // the snow, and the bank a plough has left (bank.js)
          // the slope of the first points hangs on the rows before and behind, so those next to what has come get theirs anew
          for(let r=lo;r<hi;r++){const o_=q.row(r);if(!o_)continue;if(!(r&255))yield;const[V,at]=o_,[A,a]=r&&q.row(r-1)||o_,[B,b]=r<rows-1&&q.row(r+1)||o_;for(let c=0;c<(heap?25:4);c++){const C=at+Math.max(c-1,0)*12,D=at+(c+1)*12,e=[0,1,2].map(i=>B[b+c*12+i]-A[a+c*12+i]),f=[0,1,2].map(i=>V[D+i]-V[C+i]);let N=nrm(cross(e,f));if(N[2]<0)N=mul(N,-1);const o=at+c*12+3;V[o]=N[0];V[o+1]=N[1];V[o+2]=N[2]}}}
        // onto the card, with what has changed of the stretches next to it
        const u0=units[i],u1=Math.min(W.units,units[i+1]);if(u0)yield*q.show(u0-1,per-1);for(let u=u0;u<u1;u++)yield*q.show(u);if(u1<W.units)yield*q.show(u1,0,1);
        for(let n=Math.floor(lo/Sheet.row),e=Math.ceil(q.rows/Sheet.row);n<e&&n*Sheet.row<b;n++){if(!(n&31))yield;q.settle(n)}}}}
  // RUN.GONE: places, metre and to the right of the middle, whose things are left out: for a run on which rider and camera get where nobody gets on the other runs of this road
  bare(F,i,j){for(const[s,u]of RUN.GONE||[]){const[x,y]=place(this.path,s,u);for(let n=i;n<j;n++)if(Math.hypot(F[n*7]-x,F[n*7+1]-y)<.4)F[n*7+3]=0}}
  // plants, stones and the like have come, those of these units. what he can run into of them goes to the list mine as well
  *stand(k,units,mine){const{path}=this,l=this.lists[k],q=this.held[k],rim=RIM[k],{bins,raw}=l,F=new Float32Array(raw.buffer);
    for(let r=0;r<units.length;r+=2){const from=q.at(units[r]),end=from+q.of(units[r+1])-q.of(units[r]),more=q.of(units[r])-from;this.bare(F,from,end);   // more: so much farther back they stand in the list of the whole world, and what chance decides hangs on that place
      for(let i=from;i<end;i+=4096){const j=Math.min(end,i+4096);this.show(l,i,j);for(const p of this.posts(k,raw,i,j)){mine.push(p);this.things.push(p)}yield;if(!rim)continue;
      const[keep,lo,hi,z0,z1,dirt]=rim,D=new Float32Array(l.rim.raw.buffer);let b=0,any=false;for(let a=0,c=bins.length-1;a<c;){const m=a+c+1>>1;if(bins[m]<=i)a=m;else c=m-1;b=a}   // b: which four metres it stands in
      for(let n=i;n<j;n++){if(!(n&1023))yield;while(b<bins.length-1&&bins[b+1]<=n)b++;const x=F[n*7],y=F[n*7+1],N=n+more;let s=b*4+2,u=0;for(let j=0;j<2;j++){const p=path.at(s),dx=x-p.x,dy=y-p.y;s=clamp(s+dx*Math.sin(p.h)+dy*Math.cos(p.h),0,path.len-2);u=dx*Math.cos(p.h)-dy*Math.sin(p.h)}
        const wd=RHW-halfAt(s),a=Math.abs(u)+wd;if(a<4||a>5.3)continue;const own=place(path,s,u);if(Math.hypot(own[0]-x,own[1]-y)>.3||some(N+.3)>keep||aloft(s))continue;const[far,up]=dirt?tongue(s,Math.sign(u)):[0,0];if(dirt&&far<.17)continue; // grass stands in earth, so only where a tongue of it lies there, and behind its tip
        const w=(dirt?4.07-far:0)+lo+(hi-lo)*some(N+.7)**.7,t=place(path,s,Math.sign(u)*(w-wd),crown(Math.min(w,4.1))-.006+up*.6);l.rim.raw.set(raw.subarray(n*7,n*7+7),n*7);D.set([t[0],t[1],t[2],F[n*7+3]*(z0+(z1-z0)*some(N+.9))],n*7);any=true}
      if(any)this.show(l.rim,i,j)}}}
}
