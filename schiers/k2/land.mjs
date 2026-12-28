// the real terrain round the road, and the light on it. heights, woods, houses and streams come from real/ (swisstopo, land register)
import fs from 'fs';import * as W from '/home/claude/schiers/site/world.js';import {LT,lift} from './lights.mjs';import {rays} from './rays.mjs';import {run,first,second,third,DIR,REAL,NEAR as N_,MAP,NEW,FORK,FORKED,OFF,ROAD} from './place.mjs';import {line} from './pair.mjs';const TURN=ROAD.TURN,HALF=run.HALF;
W.use(first);export const PATH0=new W.Path();W.use(second);export const PATH1=new W.Path();W.use(third);const PATH2=new W.Path();W.use(run);const{clamp,mix,sst,fbm,noise,RHW}=W;import {laneOf,project} from '/home/claude/schiers/site/lane.js';import {Mouth,MOUTH,MOUTHS} from '/home/claude/schiers/site/mouth.js';import * as SD from './sides.mjs';import * as LK from './lakes.mjs';export {W,run,HALF,SD};const BASE=690;
export const path=line(W),FIN=W.FINISH,
 // the lane beside the road to Küblis, through Luzein. arm: from the fork on, the other one of the two roads, as far as one sees it from there
 lane=NEW?null:laneOf(path),ARM=NEW?PATH0:PATH1,armW=(NEW?first:second).HALF,arm=FORKED?{a:FORK+2,L:328,len:ARM.len,at:s=>ARM.at(s)}:null;
// what is paved where the two part, and how high it lies: the same for both worlds, and for the riding (site/mouth.js). at: that height, or null outside. box: a place in its middle and how far round it one has to look
const mouthOf=(M,ways,lines,s,o)=>{const m=new Mouth(ways,lines,M),p=lines[ways.findIndex(r=>r.name===M.ON)].at(s),box=[p.x+Math.cos(p.h)*o,p.y-Math.sin(p.h)*o,34];return{m,box,out:(x,y)=>Math.hypot(x-box[0],y-box[1])<box[2]?m.out(x,y):99}};
// at the second fork (site/twin.js) both roads belong to this world, and the lane, which goes straight on, says how high it lies. near: metres of either road, or of the lane where it is kept
const MO_=!FORKED?[]:[mouthOf(MOUTHS[0],[first,second],[PATH0,PATH1],2226,4),...(OFF?[mouthOf(MOUTHS[1],[second,third],[PATH1,PATH2],7804,4)]:[])],JUMP=OFF?third.TWIN.JUMP:0,which=(x,y)=>MO_.length>1&&Math.hypot(x-MO_[1].box[0],y-MO_[1].box[1])<200?MO_[1]:MO_[0];
export const second_=OFF?s=>MO_[1].m.near(s)||MO_[1].m.near(s-JUMP):()=>false,mouth=!FORKED?{out:()=>99,at:()=>null,high:()=>null,near:()=>false,boxes:[],cut:()=>99}:{out:(x,y)=>which(x,y).out(x,y),at:(x,y)=>mouth.out(x,y)<.8?mouth.high(x,y):null,high:(x,y)=>which(x,y).m.high(x,y),near:s=>MO_[0].m.near(s)||second_(s),boxes:MO_.map(q=>q.box),
 // how far inside the paving a place may lie at most: outside the needle curve of the road to Schiers it ends .75 m from the edge, at the parapet (fences.mjs), and .3 m beside the lane. the survey, a grid of a metre, lets it run on into the meadow
 cut:(x,y)=>{if(!OFF||which(x,y)!==MO_[1]||Math.hypot(x-MO_[1].box[0],y-MO_[1].box[1])>30)return 99;const[s,u]=MO_[1].m.find(second,x,y),[t,v]=MO_[1].m.find(third,x,y);return s<7803||s>7828||u>0?99:Math.max(.75-(-u-second.HALF(s)),t>7788&&t<7829?.3-(Math.abs(v)-third.HALF(t)):-99)}};
const D=Math.PI/180,cT=Math.cos(TURN*D),sT=Math.sin(TURN*D),X0=0,Y0=0,C0=JSON.parse(fs.readFileSync(DIR+'course.json')),OE=C0.e,ON=C0.n;
// e, n: Swiss grid
export const TURN_=TURN;export const toEN=(x,y)=>{x-=X0;y-=Y0;return[OE+x*cT-y*sT,ON+y*cT+x*sT]},toXY=(e,n)=>{e-=OE;n-=ON;return[X0+e*cT+n*sT,Y0+n*cT-e*sT]};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const f32=n=>{const b=fs.readFileSync(DIR+n);return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},u8=n=>fs.readFileSync(DIR+n);
const NEAR=f32('near.f32'),FAR=(d=>{const b=fs.readFileSync(d+'far12.f32');return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))})(fs.existsSync(DIR+'far12.f32')?DIR:REAL),CVR=u8('cover.u8'),RDS=u8('roads.u8'),bil=(A,w,h,f,g)=>{f=clamp(f,0,w-1.001);g=clamp(g,0,h-1.001);const i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j,q=j*w+i;return mix(mix(A[q],A[q+1],u),mix(A[q+w],A[q+w+1],u),v)};
export function macro(e,n){const f=(e-N_.e)/2.5,g=(n-N_.n)/2.5,k=clamp(Math.min(f,g,N_.w-1-f,N_.h-1-g)/60,0,1),a=k<1?bil(FAR,2369,2369,(e-ROAD.FAR.e)/12.5,(n-ROAD.FAR.n)/12.5):0;return(k>0?mix(a,bil(NEAR,N_.w,N_.h,f,g),k):a)-BASE}
export const roadAt=(x,y)=>{const[e,n]=toEN(x,y),i=Math.floor(e-MAP.e),j=Math.floor(MAP.n-n);return i>=0&&j>=0&&i<MAP.w&&j<MAP.hr?RDS[j*MAP.w+i]:0};
export const CELL=2.5;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<(OFF?PATH1:path).n;i++){x0=Math.min(x0,path.X[i]);x1=Math.max(x1,path.X[i]);y0=Math.min(y0,path.Y[i]);y1=Math.max(y1,path.Y[i])}export const MX=(x0+x1)/2,MY=(y0+y1)/2;for(let i=0;i<path.n;i++){x0=Math.min(x0,path.X[i]);x1=Math.max(x1,path.X[i]);y0=Math.min(y0,path.Y[i]);y1=Math.max(y1,path.Y[i])}   // MX, MY: the middle of the road to Schiers alone, so that the wide nets lie where they lay before the lane came along
export const PAD=230,[GX,GY]=[[PATH0.X,x0],[PATH0.Y,y0]].map(([A,q])=>{const g=Math.floor(A.reduce((a,b)=>Math.min(a,b))-PAD);return g+40*Math.floor((q-PAD-g)/40)}),NX=Math.ceil(((NEW?x1-GX-PAD:x1-x0)+2*PAD)/CELL/8)*8+1,NY=Math.ceil(((NEW?y1-GY-PAD:y1-y0)+2*PAD)/CELL/8)*8+1;
export const dist=new Float32Array(NX*NY).fill(1e3),near=new Float32Array(NX*NY);
{const R=Math.ceil(70/CELL);for(let i=0;i<path.n;i+=2){const s=i*.5,X=path.X[i],Y=path.Y[i],ci=Math.round((X-GX)/CELL),cj=Math.round((Y-GY)/CELL);for(let j=cj-R;j<=cj+R;j++)for(let k=ci-R;k<=ci+R;k++){if(j<0||k<0||j>=NY||k>=NX)continue;const dx=GX+k*CELL-X,dy=GY+j*CELL-Y,d=Math.hypot(dx,dy),q=j*NX+k;if(d<dist[q]){dist[q]=d;near[q]=s}}}}
// in a loop the land between its arms hangs on both of them. far2: how far off the other stretch of road is, one more than 25 m farther on or back, near2: which metre of it
const far2=new Float32Array(NX*NY).fill(99),near2=new Float32Array(NX*NY);
if(NEW)for(let i=0;i<path.n;i+=2){const s=i*.5;if(path.gap&&s>=path.gap[0]&&s<path.gap[1])continue;const ci=Math.round((path.X[i]-GX)/CELL),cj=Math.round((path.Y[i]-GY)/CELL);for(let j=cj-6;j<=cj+6;j++)for(let k=ci-6;k<=ci+6;k++){if(j<0||k<0||j>=NY||k>=NX)continue;const d=Math.hypot(GX+k*CELL-path.X[i],GY+j*CELL-path.Y[i]),q=j*NX+k;if(d<far2[q]&&Math.abs(s-near[q])>25){far2[q]=d;near2[q]=s}}}
// the same for a lane: how many metres from its middle, and which metre of it
const lie=(w,a,b)=>{const D=new Float32Array(NX*NY).fill(1e3),N=new Float32Array(NX*NY),R=Math.ceil(16/CELL);if(w)for(let s=a;s<b;s+=.5){const p=w.at(s),ci=Math.round((p.x-GX)/CELL),cj=Math.round((p.y-GY)/CELL);for(let j=cj-R;j<=cj+R;j++)for(let k=ci-R;k<=ci+R;k++){if(j<0||k<0||j>=NY||k>=NX)continue;const d=Math.hypot(GX+k*CELL-p.x,GY+j*CELL-p.y),q=j*NX+k;if(d<D[q]){D[q]=d;N[q]=s}}}return[D,N]};
export const[d2,n2]=lie(lane,lane?.a+8,lane?.a+lane?.L-8),[d3,n3]=lie(arm,arm?.a,arm?.a+arm?.L);
// where a point lies beside it, or null
const on=(w,D,N,x,y,end)=>{if(!w||!inside(x,y))return null;const q=Math.round((y-GY)/CELL)*NX+Math.round((x-GX)/CELL);if(D[q]>13)return null;let[s,u]=project(w,x,y,N[q]),p=w.at(s);if(Math.abs(Math.hypot(x-p.x,y-p.y)-Math.abs(u))>.15||Math.abs(s-N[q])>5){s=N[q];let b=1e9;for(let k=-4;k<=4;k+=.5){const o=w.at(N[q]+k),e=Math.hypot(x-o.x,y-o.y);if(e<b){b=e;s=N[q]+k}}p=w.at(s);u=b*Math.sign((x-p.x)*Math.cos(p.h)-(y-p.y)*Math.sin(p.h)||1)}return s>w.a+2&&s<end?{s,u,d:Math.abs(u)}:null};
export const onLane=(x,y)=>on(lane,d2,n2,x,y,END+3),onArm=(x,y)=>on(arm,d3,n3,x,y,arm?.a+arm?.L-1);
// how far its asphalt goes to either side. where it leaves the road the two are one surface, until the gap between them is wide enough for grass. it opens bluntly, at once 1.3 m wide: the grid of 1 m that says where he can ride cannot show a narrower one
// END: which metre of the lane comes back onto the asphalt of the road at the bottom. there it opens into a mouth, wide on the side up the road, as on the land register map
export const END=lane?(()=>{for(let s=lane.a+60;s<lane.a+lane.L;s+=.25){const p=lane.at(s),f=foot(p.x,p.y);if(f.d<HALF(f.s))return s}return 0})():0;
const TOP_=[];export const laneW=(s,o=1)=>{const w=1.55;if(!lane)return w;const q=s-END;if(q>-8.5)return w+(o<0?4.7*clamp((q+8.5)/8.5,0,1)**1.4:1.5*sst(-7,0,q));if(o>0)return w;const i=clamp(s-lane.a,0,69.99),j=Math.floor(i);if(s-lane.a>70)return w;
  if(!TOP_.length){let M=[];const G=[];for(let k=0;k<=70;k++){const p=lane.at(lane.a+k),f=foot(p.x,p.y),g=f.u-edge(f.s);G.push(g);M.push(Math.max(w,mix(g+.4,w,Math.max(sst(2.3,3.3,g-w),sst(.35,.75,path.at(f.s).z-p.z)))))}for(let t=0;t<4;t++)M=M.map((v,k)=>(M[Math.max(0,k-1)]+2*v+M[Math.min(70,k+1)])/4);TOP_.push(...M.map((v,k)=>G[k]-v<.5?Math.max(v,G[k]+.4):Math.min(v,G[k]-1.3)))}return mix(TOP_[j],TOP_[j+1],i-j)};
// how far a point lies from paved ground beside the road, metres. 0 on it, 99 far from any
export const beside=(x,y)=>{const l=onLane(x,y),a=onArm(x,y),q=SD.by(x,y);return Math.min(l?Math.max(0,l.d-laneW(l.s,l.u)):99,a?Math.max(0,a.d-armW(a.s)):99,q>-7.5?Math.max(0,-q):99)};
// at the bottom it meets the road square, so there its surface has to take on the slope of the road from side to side. at the top it is level over its own width, and only the wedge beside it climbs to the road
export const laneZ=(s,u)=>{const p=lane.at(s),w=laneW(s,-1);if(s>END-9){const f=foot(p.x,p.y),g=foot(p.x+Math.cos(p.h)*u,p.y-Math.sin(p.h)*u);return p.z+(path.at(g.s).z-path.at(f.s).z)*sst(7,1,g.d-HALF(g.s))}if(u>-1.2||w<1.7)return p.z;const f=foot(p.x,p.y);return mix(p.z,path.at(f.s).z-.02,clamp((-1.2-u)/(w-1.35),0,1))};
// the surface of its asphalt: that, and rounded a little like the road
export const laneTop=(s,u)=>laneZ(s,u)+.035*(1-Math.min(1,Math.abs(u)/3.75)**2);
// the same for the other road at the fork, which in the mouth goes over into this one
export const armTop=(s,u)=>{const p=arm.at(s);return mouth.near(s)?mouth.high(p.x+Math.cos(p.h)*u,p.y-Math.sin(p.h)*u):p.z+W.crown(clamp(u,-RHW,RHW))};
// and of this road itself. in the mouth the one to Schiers lies up to 13 cm off its line, level with the one to Küblis
export const roadTop=(s,u)=>{const p=path.at(s);if(!NEW||!mouth.near(s))return p.z+W.crown(u);const v=clamp(u,-HALF(s),HALF(s));return mouth.high(p.x+Math.cos(p.h)*v,p.y-Math.sin(p.h)*v)+W.crown(u)-W.crown(v)};
const roadZ=(x,y,s)=>{const p=path.at(s);return NEW&&mouth.near(s)?roadTop(s,(x-p.x)*Math.cos(p.h)-(y-p.y)*Math.sin(p.h))-.02:p.z};
// a bridge: there the land stays as it is, with the stream in it. over: how much of a bridge there is at metre s, 0 to 1
export const over=s=>{let k=0;for(const[a,b]of run.BRIDGES||[])k=Math.max(k,Math.min(sst(a-.4,a+.4,s),sst(b+.4,b-.4,s)));return k};
// beside the deck the bank falls away to the stream from a few metres before the bridge
const bank=s=>{let k=0;for(const[a,b]of run.BRIDGES||[])k=Math.max(k,Math.min(sst(a-4.2,a+.4,s),sst(b+4.2,b-.4,s)));return k};
export const M=new Float32Array(NX*NY),H=new Float32Array(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)M[j*NX+i]=macro(...toEN(GX+i*CELL,GY+j*CELL));
{let C=null;for(const f of[8,4,2,1]){const nx=(NX-1)/f+1,ny=(NY-1)/f+1,c=new Float32Array(nx*ny),pin=new Uint8Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=j*nx+i;if(C){const x=i/2,y=j/2,a=Math.min(Math.floor(x),C.nx-2),b=Math.min(Math.floor(y),C.ny-2),u=x-a,v=y-b,g=(p,r)=>C.c[r*C.nx+p];c[q]=mix(mix(g(a,b),g(a+1,b),u),mix(g(a,b+1),g(a+1,b+1),u),v)}const o=j*f*NX+i*f;if(dist[o]<16&&over(near[o])>0){c[q]=0;pin[q]=1}else if(dist[o]<Math.max(4.2,f*CELL*.75)){c[q]=path.at(near[o]).z-.1-M[o];pin[q]=1}else if(d2[o]<Math.max(2.1,f*CELL*.6)){c[q]=lane.at(n2[o]).z-.1-M[o];pin[q]=1}else if(d3[o]<Math.max(2.1,f*CELL*.6)){c[q]=arm.at(n3[o]).z-.1-M[o];pin[q]=1}else if(!i||!j||i===nx-1||j===ny-1){c[q]=0;pin[q]=1}}
  const k=(f*CELL/26)**2;for(let it=0;it<(f===8?1500:260);it++)for(let par=0;par<2;par++)for(let j=1;j<ny-1;j++)for(let i=1+((j+par)&1);i<nx-1;i+=2){const q=j*nx+i;if(!pin[q])c[q]+=1.72*((c[q-1]+c[q+1]+c[q-nx]+c[q+nx])/(4+k)-c[q])}C={c,nx,ny}}
 for(let q=0;q<H.length;q++)H[q]=M[q]+C.c[q]}
{const T=new Float32Array(H);for(let it=0;it<1;it++){for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const q=j*NX+i;if(dist[q]>7)T[q]=(H[q]*4+H[q-1]+H[q+1]+H[q-NX]+H[q+NX])/8}H.set(T)}}
export const grid=(G,x,y)=>{const f=clamp((x-GX)/CELL,0,NX-1.001),g=clamp((y-GY)/CELL,0,NY-1.001),i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j,q=j*NX+i;return mix(mix(G[q],G[q+1],u),mix(G[q+NX],G[q+NX+1],u),v)};
export const inside=(x,y)=>x>GX+2*CELL&&y>GY+2*CELL&&x<GX+(NX-3)*CELL&&y<GY+(NY-3)*CELL;
const cub=(G,x,y)=>{const f=clamp((x-GX)/CELL,1,NX-3.001),g=clamp((y-GY)/CELL,1,NY-3.001),i=Math.floor(f),j=Math.floor(g),w=t=>{const a=1-t;return[a*a*a/6,(3*t*t*t-6*t*t+4)/6,(3*a*a*a-6*a*a+4)/6,t*t*t/6]},U=w(f-i),V=w(g-j);let s=0;for(let b=0;b<4;b++)for(let a=0;a<4;a++)s+=U[a]*V[b]*G[(j+b-1)*NX+i+a-1];return s};
// how far from its middle the asphalt of the road ends, with the strip along its rim
export const edge=s=>HALF(s)+.35;
// own: whether what is paved at a place belongs to the new road, or to the one to Küblis that it shares or that goes on beside it
const FAR_=OFF?Array.from({length:180},(_,i)=>PATH0.at(FORK+i*4)):[];
// where the lane leaves the road to Schiers two roads lie side by side: a place there belongs to the one whose edge is nearer, not to the one whose middle is
const rim=(x,y)=>{const f=foot(x,y);if(!second_(f.s))return f;const g=foot(x,y,f.s>path.first?Math.min(f.s-JUMP,7803):f.s+JUMP);return{...(g.d-HALF(g.s)<f.d-HALF(f.s)?g:f),two:1}};
SD.lay({toEN,toXY,foot:rim,HALF,top:roadTop,mouth,own:(x,y)=>{if(!inside(x,y)||grid(dist,x,y)>65)return false;const f=foot(x,y);return f.s>MOUTH.to&&!FAR_.some(p=>Math.hypot(p.x-x,p.y-y)<f.d)},land:(x,y)=>cub(H,x,y),lane:(x,y)=>{const l=onLane(x,y),a=onArm(x,y),el=l&&l.s<END+2?l.d-laneW(l.s,l.u):99,ea=a?a.d-armW(a.s):99;if(el>98&&ea>98)return null;
  if(ea<el)return{lane:2,e:ea,z:armTop(a.s,clamp(a.u,-armW(a.s),armW(a.s))),on:armTop(a.s,a.u)};return{lane:1,e:el,z:laneTop(l.s,clamp(l.u,-laneW(l.s,-1),laneW(l.s,1))),on:laneTop(l.s,l.u)}}});
// how the land meets the asphalt at metre s, d metres from its middle: level with its edge, and from there up or down to its natural height b
const meet=(b,d,s,x,y)=>{const w=edge(s),zr=roadZ(x,y,s);return d<w?zr-.07:mix(zr-.07-.10*Math.exp(-(((d-w-1.2)/.5)**2))+.06*sst(w,w+.5,d),b,sst(w+.9,w+6.2,d))};
// how high the ground lies. d: how far from the middle of the road, s: which metre of it. both are looked up when left out
export function ground(x,y,d,s){if(!inside(x,y)){const p=toEN(x,y),z=macro(...p);return LK.ON?LK.bed(...p,z):z}if(d===undefined){d=grid(dist,x,y);if(d<16){const q=foot(x,y);d=q.d;s=q.s}}
  const b=cub(H,x,y)+fbm(x*.085,y*.085,3)*.28*sst(6,16,d);let z=b;if(d<=13){const w=edge(s),br=over(s);if(d<w&&!br)return roadZ(x,y,s)-.07;z=meet(b,d,s,x,y);
    if(NEW){const q=clamp(Math.round((y-GY)/CELL),0,NY-1)*NX+clamp(Math.round((x-GX)/CELL),0,NX-1);if(far2[q]<15){const s2=Math.abs(near2[q]-s)>25?near2[q]:near[q],f=Math.abs(s2-s)>25?foot(x,y,s2):null;if(f&&f.d<15&&Math.abs(f.s-s)>20){const m=clamp(d+f.d-2*Math.max(w,edge(f.s))-1.2,.3,8);z=mix(meet(b,f.d,f.s,x,y),z,sst(-m,m,f.d-d))}}
      const k=mix(br,bank(s),sst(w+.36,w+.56,d));if(k)z=mix(z,Math.min(b,mix(path.at(s).z-.85,b,sst(w+.55,w+1.7,d))),k)}}
  if(LK.ON&&d>6)z=LK.bed(...toEN(x,y),z,fbm(x*.31,y*.31,3)*.16);
  // below the paving of a side street, and beside it up or down to the land. a steep bank begins a step farther out, or the coarse net of the ground would lie over the last half metre of the asphalt
  const q=SD.by(x,y);if(q>-3.9){const zp=SD.high(x,y);if(zp!==null)z=q>-.35?zp-.13:mix(zp-.10,z,z>zp?sst(.85,3.8,-q):sst(.35,2.95,-q))}
  const l=onLane(x,y);if(l){const w=laneW(l.s,l.u)+.35,zl=laneZ(l.s,l.u);z=l.d<w?zl-.13:mix(zl-.10,z,sst(w,w+2.6,l.d))}const a=onArm(x,y);if(a){const w=armW(a.s)+.35,za=armTop(a.s,clamp(a.u,-w,w));z=a.d<w?Math.min(z,za-.13):mix(za-.10,z,Math.max(sst(w,w+2.6,a.d),sst(-1.8,-.35,q)))}return z}   // but where other paving lies beside the arm, the ground stays below that
export function foot(x,y,s){if(s===undefined){const i=clamp(Math.round((x-GX)/CELL),0,NX-1),j=clamp(Math.round((y-GY)/CELL),0,NY-1);s=near[j*NX+i]}let p;const[lo,hi]=OFF?path.part(s):[0,path.len-1];for(let k=0;k<5;k++){p=path.at(s);s=clamp(s+(x-p.x)*Math.sin(p.h)+(y-p.y)*Math.cos(p.h),lo,hi)}p=path.at(s);const u=(x-p.x)*Math.cos(p.h)-(y-p.y)*Math.sin(p.h);return{s,u,d:Math.hypot(x-p.x,y-p.y)}}
// ---------- what covers it: how much wood, 0 to 1. near the road as surveyed, farther off after height and slope
export const known=(e,n)=>NEW?(i=>i>=0&&CVR[i]<255)(e>MAP.e&&e<MAP.e+MAP.w-1&&n<MAP.n&&n>MAP.n-MAP.h+1?Math.floor(MAP.n-n)*MAP.w+Math.floor(e-MAP.e):-1):n>1200482&&e<2777096?e>2774702&&n<1202456:e<2775900?e>2774702&&n>1199790:e<2778298&&n<1200773&&n>1197807+(e<2776500||e>2777700?990:0);   // where the trees are counted
export function wood(x,y){const[e,n]=toEN(x,y),i=Math.floor(e-MAP.e),j=Math.floor(MAP.n-n);let c=known(e,n)?CVR[j*MAP.w+i]/(NEW?254:255):null;const lim=c===null?1:0;if(!lim)return c;
  const h=macro(e,n)+BASE,E=60,gx=(macro(e+E,n)-macro(e-E,n))/(2*E),gy=(macro(e,n+E)-macro(e,n-E))/(2*E),sl=Math.hypot(gx,gy),north=clamp(gy/Math.max(.05,sl),-1,1),p=fbm(e/420+5,n/420+2,4)+.4*fbm(e/110,n/110,2);
  return sst(-.10,.25,p+.62*north+.9*(sl-.42))*sst(...ROAD.TREES,h+190*p)*sst(.10,.24,sl)}
// ---------- snow that is left in summer (SNOW in place.mjs: how much of it, 1 for a twelfth of the ground at 2300 m): in hollows, below steps, on slopes that look north, never on the road. a number for every place, above a half it lies there: hills and hollows of the land say where, and how high a place lies says how much of all the land is white
const SNOW=ROAD.SNOW||0,line_=(P,h)=>{if(h<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(h<P[i][0])return mix(P[i-1][1],P[i][1],(h-P[i-1][0])/(P[i][0]-P[i-1][0]));return P.at(-1)[1]},SHARE=[[2010,0],[2080,.006],[2150,.024],[2300,.085],[2450,.15],[2600,.24]],WIDE=[[2050,0],[2150,.01],[2300,.05],[2500,.14],[2700,.26],[2900,.38]],cl=v=>clamp(v,-1.5,2);
export const SNW=SNOW?new Float32Array(NX*NY):null;let faint=()=>0;
if(SNOW){const blur=(A,r)=>{for(let t=0;t<2;t++){const B=new Float32Array(A.length),C=new Float32Array(A.length),k=2*r+1;for(let j=0;j<NY;j++){let v=0;for(let i=-r;i<=r;i++)v+=A[j*NX+clamp(i,0,NX-1)];for(let i=0;i<NX;i++){B[j*NX+i]=v/k;v+=A[j*NX+Math.min(NX-1,i+r+1)]-A[j*NX+Math.max(0,i-r)]}}for(let i=0;i<NX;i++){let v=0;for(let j=-r;j<=r;j++)v+=B[clamp(j,0,NY-1)*NX+i];for(let j=0;j<NY;j++){C[j*NX+i]=v/k;v+=B[Math.min(NY-1,j+r+1)*NX+i]-B[Math.max(0,j-r)*NX+i]}}A=C}return A},A3=blur(H,2),A9=blur(H,7),S=new Float32Array(NX*NY).fill(-9),all=[];
 for(let j=2;j<NY-2;j++)for(let i=2;i<NX-2;i++){const q=j*NX+i;if(H[q]<1300)continue;const gx=(A3[q+2]-A3[q-2])/(4*CELL),gy=(A3[q+2*NX]-A3[q-2*NX])/(4*CELL),sl=Math.hypot(gx,gy),up=-(gx*sT+gy*cT)/Math.max(.08,sl),x=GX+i*CELL,y=GY+j*CELL;S[q]=.85*cl((A3[q]-H[q])/.22)+.95*cl((A9[q]-H[q])/.9)+.85*up*sst(.08,.45,sl)-2.4*sst(.72,1.05,sl)+1.1*fbm(x/38+3,y/38,3)+.5*fbm(x/9,y/9+7,2);if((i+j*3)%11===0)all.push(S[q])}
 const T=Float32Array.from(all).sort(),lim=(A,f)=>A[clamp(Math.floor((1-f)*A.length),0,A.length-1)];
 // farther off than the near net the same from heights 30 m apart, for what one sees of the mountains
 const far_=(e,n)=>{const h=macro(e,n);if(h<1360)return-9;const E=30,o=[[E,0],[-E,0],[0,E],[0,-E]].map(([a,b])=>macro(e+a,n+b)),gx=(o[0]-o[1])/(2*E),gy=(o[2]-o[3])/(2*E),sl=Math.hypot(gx,gy);return .95*cl(((o[0]+o[1]+o[2]+o[3])/4-h)/1.6)-.85*gy/Math.max(.08,sl)*sst(.08,.45,sl)-2.0*sst(.85,1.3,sl)+1.1*fbm(e/150+3,n/150,3)},r=rng(5),F_=[];while(F_.length<9000){const v=far_(OE+(r()-.5)*9000,ON+(r()-.5)*9000);if(v>-8)F_.push(v);else if(r()<1e-6)break}const T2=Float32Array.from(F_).sort(),most=(A,W,s,h)=>{const f=SNOW*line_(W,h+BASE);return f>0&&s>-8?clamp(.5+(s-lim(A,f))*.42,0,1.4):0};
 faint=(x,y)=>{const[e,n]=toEN(x,y);return most(T2,WIDE,far_(e,n),macro(e,n))};
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const q=j*NX+i,k=clamp(Math.min(i,j,NX-1-i,NY-1-j)/28,0,1);if(H[q]>1300)SNW[q]=k<1?mix(faint(GX+i*CELL,GY+j*CELL),most(T,SHARE,S[q],H[q]),k):most(T,SHARE,S[q],H[q])}
 let w=0,c=0,near_=0;for(let q=0;q<SNW.length;q+=3)if(H[q]>1560){c++;if(SNW[q]>.5){w++;if(dist[q]<60)near_++}}console.log('snow: above 2250 m',(w/c*100).toFixed(1)+' % of the ground, of it nearer than 60 m to the road, ha',(near_*3*CELL*CELL/1e4).toFixed(2))}
// what the plough left beside the road in spring: low walls, some ten metres long, a good metre off its edge, on ground where nothing stands. [from, to, which side, how high, how wide]
export const BANKS=[];if(SNOW){const r=rng(77),ON_=new Set(),k=(x,y)=>Math.round(x/2)*1e5+Math.round(y/2);for(const t of JSON.parse(fs.readFileSync(DIR+'things.json')))for(const p of t.p){const[x,y]=toXY(...p);for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)ON_.add(k(x+a*2,y+b*2))}
 for(let s=30;s<path.len-30;){const h=path.at(s).z+BASE,o=r()<.5?1:-1,L=10+34*r()**1.5,want=SNOW*4.5*line_(SHARE,h);if(h<2040&&s>4000)break;let free=0;const at=(m,u)=>{const p=path.at(m);return[p.x+Math.cos(p.h)*u*o,p.y-Math.sin(p.h)*u*o]};if(r()<want)for(free=0;free<L;free++){const m=s+free,w=edge(m),a=at(m,w+1.4),b=at(m,w+3.2),z=ground(...b,w+3.2,m)-path.at(m).z;if([a,b].some(p=>ON_.has(k(...p))||roadAt(...p)>0||beside(...p)<3)||z<-.9||z>1.9||over(m)>0)break}if(free>8)BANKS.push([s,s+free,o,.34+.42*r(),1.9+1.6*r()]);s+=free>8?free+6+30*r():9+14*r()}console.log('walls of snow beside the road',BANKS.length,'in all',Math.round(BANKS.reduce((a,b)=>a+b[1]-b[0],0)),'m')}
// at a place: [the number, how thick it lies]. d, s as in ground()
const NONE=[0,0];export const snow=(x,y,d,s)=>{if(!SNOW)return NONE;if(!inside(x,y))return[faint(x,y),0];if(d===undefined){d=grid(dist,x,y);if(d<16){const q=foot(x,y);d=q.d;s=q.s}}let q=grid(SNW,x,y),t=0;if(q>.2)q+=.13*fbm(x*.33,y*.33,2);if(d<14){const e=d-edge(s),n=noise(s*.23,3)*.5+.5;q*=sst(.8+.7*n,2.5+1.2*n,e)}
  t=.03*sst(.47,.53,q)+.52*sst(.48,1.2,q);if(d<14)for(const[a,b,o,h,w]of BANKS)if(s>a&&s<b){const p=path.at(s);if(((x-p.x)*Math.cos(p.h)-(y-p.y)*Math.sin(p.h))*o<0)continue;const e=d-edge(s)-.25*noise(s*.31+o,7),k=sst(1.05,1.55,e)*(1-.93*sst(1.45,1.1+w,e))*sst(0,3.5,s-a)*sst(0,3.5,b-s)*(.72+.38*noise(s*.47+9,1));t=Math.max(t,h*k);q=Math.max(q,Math.min(1.3,k*3.2))}
  if(q>.3&&(roadAt(x,y)>0||beside(x,y)<1.2)){q=Math.min(q,.3);t=0}return[q,t]};
// the ground with what lies on it, and what the shaders are told of it: how much wood, or, below zero, that number of the snow
export const surf=(x,y,d,s)=>SNOW?ground(x,y,d,s)+snow(x,y,d,s)[1]:ground(x,y,d,s),cov=(x,y,d,s)=>{const c=inside(x,y)?grid(COV,x,y):wood(x,y);if(!SNOW||c>.25)return c;const q=snow(x,y,d,s)[0];return q>.05?-q:c};
// how deep the water stands over a place, metres below zero, or how far off its shore is, up to .4: the shaders draw the bed of a lake and its wet rim by it
export const shoal=(x,y)=>{const q=LK.at(...toEN(x,y));return q?clamp(q[1],-8,.4):.4};
// whether nothing grows at a place: there is water, or snow
export const bald=(x,y)=>{if(LK.ON){const q=LK.at(...toEN(x,y));if(q&&q[1]<.35)return true}return SNOW?snow(x,y)[0]>.44:false};
// ---------- light. sunE: the sun, sky(d): the evening sky without it
export const sun=LT?LT.sun:[.5114150437472745,.8511375642739817,.11840396830650095],sunE=LT?LT.sunE:[12.890317735892717,6.66041619334272,2.1780894764591467],ES=LT?LT.Es:[.585,.72,.965];
// two nets to look along: the near one and the whole valley. in memory that helpers can share (many.mjs)
const shared=n=>new Float32Array(new SharedArrayBuffer(n*4));
export const FC=40,FN=ROAD.FN||440,FX=MX-FN*FC/2,FY=MY-FN*FC/2,FH=shared(FN*FN);for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)FH[j*FN+i]=macro(...toEN(FX+i*FC,FY+j*FC));
export const G2=shared(NX*NY),TREE=shared(NX*NY),COV=shared(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=GX+i*CELL,y=GY+j*CELL,q=j*NX+i;G2[q]=surf(x,y);COV[q]=wood(x,y)}
const FCOV=shared(FN*FN);for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)FCOV[j*FN+i]=wood(FX+i*FC,FY+j*FC);
// slabs in the air, such as a railway bridge: x, y the middle, d along, e across, hl, hw half as long and wide, z its underside
export const decks=[];const DECK={n:0};
// what the light needs of it, and the light itself (rays.mjs)
export const NETS={sun,sunE,ES,LT,G2,TREE,COV,NX,NY,GX,GY,CELL,FC,FN,FX,FY,FH,FCOV,decks,TOP:ROAD.HIGHEST||2300},RAYS=rays(NETS),{sky,hAt,look,sunAt,nrmAt,relight,AIR,seen,ambient}=RAYS;
export const LIFT=lift?.(path,ES);   // a road whose evening gets brighter on the way (lights.mjs) RAYS.LIFT=LIFT;
