// the real terrain round the road, and the light on it. heights, woods, houses and streams come from real/ (swisstopo, land register)
import fs from 'fs';import * as W from '/home/claude/schiers/site/world.js';import {LT,lift} from './lights.mjs';import {run,first,second,third,DIR,REAL,NEAR as N_,MAP,NEW,FORK,FORKED,OFF,ROAD} from './place.mjs';import {line} from './pair.mjs';const TURN=ROAD.TURN,HALF=run.HALF;
W.use(first);export const PATH0=new W.Path();W.use(second);export const PATH1=new W.Path();W.use(third);const PATH2=new W.Path();W.use(run);const{clamp,mix,sst,fbm,noise,RHW}=W;import {laneOf,project} from '/home/claude/schiers/site/lane.js';import {Mouth,MOUTH,MOUTHS} from '/home/claude/schiers/site/mouth.js';import * as SD from './sides.mjs';export {W,run,HALF,SD};const BASE=690;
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
export function ground(x,y,d,s){if(!inside(x,y))return macro(...toEN(x,y));if(d===undefined){d=grid(dist,x,y);if(d<16){const q=foot(x,y);d=q.d;s=q.s}}
  const b=cub(H,x,y)+fbm(x*.085,y*.085,3)*.28*sst(6,16,d);let z=b;if(d<=13){const w=edge(s),br=over(s);if(d<w&&!br)return roadZ(x,y,s)-.07;z=meet(b,d,s,x,y);
    if(NEW){const q=clamp(Math.round((y-GY)/CELL),0,NY-1)*NX+clamp(Math.round((x-GX)/CELL),0,NX-1);if(far2[q]<15){const s2=Math.abs(near2[q]-s)>25?near2[q]:near[q],f=Math.abs(s2-s)>25?foot(x,y,s2):null;if(f&&f.d<15&&Math.abs(f.s-s)>20){const m=clamp(d+f.d-2*Math.max(w,edge(f.s))-1.2,.3,8);z=mix(meet(b,f.d,f.s,x,y),z,sst(-m,m,f.d-d))}}
      const k=mix(br,bank(s),sst(w+.36,w+.56,d));if(k)z=mix(z,Math.min(b,mix(path.at(s).z-.85,b,sst(w+.55,w+1.7,d))),k)}}
  // below the paving of a side street, and beside it up or down to the land. a steep bank begins a step farther out, or the coarse net of the ground would lie over the last half metre of the asphalt
  const q=SD.by(x,y);if(q>-3.9){const zp=SD.high(x,y);if(zp!==null)z=q>-.35?zp-.13:mix(zp-.10,z,z>zp?sst(.85,3.8,-q):sst(.35,2.95,-q))}
  const l=onLane(x,y);if(l){const w=laneW(l.s,l.u)+.35,zl=laneZ(l.s,l.u);z=l.d<w?zl-.13:mix(zl-.10,z,sst(w,w+2.6,l.d))}const a=onArm(x,y);if(a){const w=armW(a.s)+.35,za=armTop(a.s,clamp(a.u,-w,w));z=a.d<w?Math.min(z,za-.13):mix(za-.10,z,Math.max(sst(w,w+2.6,a.d),sst(-1.8,-.35,q)))}return z}   // but where other paving lies beside the arm, the ground stays below that
export function foot(x,y,s){if(s===undefined){const i=clamp(Math.round((x-GX)/CELL),0,NX-1),j=clamp(Math.round((y-GY)/CELL),0,NY-1);s=near[j*NX+i]}let p;const[lo,hi]=OFF?path.part(s):[0,path.len-1];for(let k=0;k<5;k++){p=path.at(s);s=clamp(s+(x-p.x)*Math.sin(p.h)+(y-p.y)*Math.cos(p.h),lo,hi)}p=path.at(s);const u=(x-p.x)*Math.cos(p.h)-(y-p.y)*Math.sin(p.h);return{s,u,d:Math.hypot(x-p.x,y-p.y)}}
// ---------- what covers it: how much wood, 0 to 1. near the road as surveyed, farther off after height and slope
export const known=(e,n)=>NEW?(i=>i>=0&&CVR[i]<255)(e>MAP.e&&e<MAP.e+MAP.w-1&&n<MAP.n&&n>MAP.n-MAP.h+1?Math.floor(MAP.n-n)*MAP.w+Math.floor(e-MAP.e):-1):n>1200482&&e<2777096?e>2774702&&n<1202456:e<2775900?e>2774702&&n>1199790:e<2778298&&n<1200773&&n>1197807+(e<2776500||e>2777700?990:0);   // where the trees are counted
export function wood(x,y){const[e,n]=toEN(x,y),i=Math.floor(e-MAP.e),j=Math.floor(MAP.n-n);let c=known(e,n)?CVR[j*MAP.w+i]/(NEW?254:255):null;const lim=c===null?1:0;if(!lim)return c;
  const h=macro(e,n)+BASE,E=60,gx=(macro(e+E,n)-macro(e-E,n))/(2*E),gy=(macro(e,n+E)-macro(e,n-E))/(2*E),sl=Math.hypot(gx,gy),north=clamp(gy/Math.max(.05,sl),-1,1),p=fbm(e/420+5,n/420+2,4)+.4*fbm(e/110,n/110,2);
  return sst(-.10,.25,p+.62*north+.9*(sl-.42))*sst(...ROAD.TREES,h+190*p)*sst(.10,.24,sl)}
// ---------- light. sunE: the sun, sky(d): the evening sky without it
export const sun=LT?LT.sun:[.5114150437472745,.8511375642739817,.11840396830650095],sunE=LT?LT.sunE:[12.890317735892717,6.66041619334272,2.1780894764591467],ES=LT?LT.Es:[.585,.72,.965];
const sl=Math.hypot(sun[0],sun[1]),sh=[sun[0]/sl,sun[1]/sl],mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));let NORM=[1,1,1];
export function sky(d){if(LT?.sky)return LT.sky(d);const z=Math.max(d[2],0),el=Math.asin(Math.min(1,z)),h=Math.hypot(d[0],d[1])||1e-6,ca=(d[0]*sh[0]+d[1]*sh[1])/h,to=.5+.5*ca,cs=d[0]*sun[0]+d[1]*sun[1]+Math.max(d[2],0)*sun[2],g=Math.acos(clamp(cs,-1,1));
  const hor=mix3([.50,.47,.56],[1.55,1.12,.70],to**2.2),low=mix3([.36,.44,.66],[.95,.86,.76],to**2),top=[.105,.225,.50];let c=mix3(hor,low,sst(0,.20,el));c=mix3(c,top,1-Math.exp(-Math.max(0,el-.03)*2.3));
  const m=[1,.80,.50].map(k=>k*(5.2*Math.exp(-g/.062)+1.5*Math.exp(-g/.20)+.42*Math.exp(-g/.62)));return c.map((v,i)=>(v+m[i])*NORM[i])}
if(!LT?.sky){let E=[0,0,0];const n=64;for(let j=0;j<n;j++)for(let i=0;i<4*n;i++){const u=(j+.5)/n,z=Math.sqrt(u),r=Math.sqrt(1-u),a=(i+.5)/(4*n)*2*Math.PI,c=sky([r*Math.cos(a),r*Math.sin(a),z]);for(let k=0;k<3;k++)E[k]+=c[k]*Math.PI/(4*n*n)}NORM=ES.map((v,k)=>v/E[k]);console.log('sky norm',NORM)}
// two nets to look along: the near one and the whole valley
export const FC=40,FN=440,FX=MX-FN*FC/2,FY=MY-FN*FC/2,FH=new Float32Array(FN*FN);for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)FH[j*FN+i]=macro(...toEN(FX+i*FC,FY+j*FC));
export const G2=new Float32Array(NX*NY),TREE=new Float32Array(NX*NY),COV=new Float32Array(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=GX+i*CELL,y=GY+j*CELL,q=j*NX+i;G2[q]=ground(x,y);COV[q]=wood(x,y)}
const FCOV=new Float32Array(FN*FN);for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)FCOV[j*FN+i]=wood(FX+i*FC,FY+j*FC);
const farAt=(A,x,y)=>{const f=clamp((x-FX)/FC,0,FN-1.001),g=clamp((y-FY)/FC,0,FN-1.001),i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j,q=j*FN+i;return mix(mix(A[q],A[q+1],u),mix(A[q+FN],A[q+FN+1],u),v)};
export const hAt=(x,y)=>inside(x,y)?grid(G2,x,y):farAt(FH,x,y);
// slabs in the air, such as a railway bridge: x, y the middle, d along, e across, hl, hw half as long and wide, z its underside
export const decks=[];const DECK={n:0};
const roofed=(x,y,z,d)=>{for(const k of decks){if(Math.abs(x-k.x)>70||Math.abs(y-k.y)>70||z>k.z-.05||d[2]<=.01)continue;const t=(k.z-z)/d[2],X=x+d[0]*t-k.x,Y=y+d[1]*t-k.y;if(Math.abs(X*k.d[0]+Y*k.d[1])<k.hl&&Math.abs(X*k.e[0]+Y*k.e[1])<k.hw)return true}return false};
const HIT={x:0,y:0,z:0,t:0,tr:1};
// follows a line of sight. answers how much of it gets through (the crowns of trees are thin), HIT: where it ends
export function look(x,y,z,d,far=8500,jit=.5){let t=1.2+jit*1.5,st=1.5,tr=1;const top=2300;HIT.t=0;while(t<far){const X=x+d[0]*t,Y=y+d[1]*t,Z=z+d[2]*t;if(Z>top)break;const near_=inside(X,Y);if(!near_&&(X<FX||Y<FY||X>FX+(FN-1)*FC||Y>FY+(FN-1)*FC))break;const h=near_?grid(G2,X,Y):farAt(FH,X,Y);if(Z<h){HIT.x=X;HIT.y=Y;HIT.z=h;HIT.t=t;break}
   if(near_){const T=grid(TREE,X,Y);if(T>.4&&Z<h+T*1.0){tr*=Math.exp(-st*.115*sst(1,.35,(Z-h)/T));if(tr<.03){HIT.x=X;HIT.y=Y;HIT.z=h;HIT.t=t;break}}}else if(Z<h+9&&farAt(FCOV,X,Y)>.4)tr*=Math.exp(-st*.03);
   st=near_?Math.max(1.5,Math.min(9,.35*(Z-h)+t*.02)):Math.max(14,Math.min(160,.45*(Z-h)));t+=st}HIT.tr=tr;return HIT.t?0:tr}
export const sunAt=(x,y,z)=>{let s=0;for(let k=0;k<3;k++){const d=[sun[0]+(k-1)*.0045*sh[1],sun[1]-(k-1)*.0045*sh[0],sun[2]+(k-1)*.004];s+=roofed(x,y,z,d)?0:look(x,y,z,d,8500,k/3)}return s/3};
// what the ground gives back
export const nrmAt=(x,y)=>{const e=inside(x,y)?CELL:FC,a=hAt(x+e,y)-hAt(x-e,y),b=hAt(x,y+e)-hAt(x,y-e),l=Math.hypot(a,b,2*e);return[-a/l,-b/l,2*e/l]};
const LIT={n:null,f:null};export function relight(){const f=(x,y,cov)=>{const h=hAt(x,y),n=nrmAt(x,y),nl=Math.max(0,n[0]*sun[0]+n[1]*sun[1]+n[2]*sun[2]),v=nl>0?sunAt(x,y,h+1+cov*8):0,up=h+690,sn=sst(2350,2650,up)*sst(.5,.75,n[2]),al=mix3(mix3([.135,.175,.050],[.030,.043,.018],cov),[.70,.72,.78],sn),o=.5+.5*n[2];return al.map((a,i)=>a/Math.PI*(sunE[i]*Math.max(nl,.02+.35*cov*sst(0,.05,nl))*v+ES[i]*o*.85))};
  const n2=Math.ceil(NX/4)*Math.ceil(NY/4);LIT.nx=Math.ceil(NX/4);LIT.ny=Math.ceil(NY/4);LIT.n=new Float32Array(n2*3);for(let j=0;j<LIT.ny;j++)for(let i=0;i<LIT.nx;i++){const q=Math.min(j*4,NY-1)*NX+Math.min(i*4,NX-1);LIT.n.set(f(GX+i*4*CELL,GY+j*4*CELL,COV[q]),(j*LIT.nx+i)*3)}
  LIT.f=new Float32Array(FN*FN*3);for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)LIT.f.set(f(FX+i*FC,FY+j*FC,FCOV[j*FN+i]),(j*FN+i)*3)}
const give=(x,y,o)=>{let q,A;if(inside(x,y)){q=(clamp(Math.round((y-GY)/CELL/4),0,LIT.ny-1)*LIT.nx+clamp(Math.round((x-GX)/CELL/4),0,LIT.nx-1))*3;A=LIT.n}else{q=(clamp(Math.round((y-FY)/FC),0,FN-1)*FN+clamp(Math.round((x-FX)/FC),0,FN-1))*3;A=LIT.f}o[0]=A[q];o[1]=A[q+1];o[2]=A[q+2];return o};
const O=[0,0,0];export const AIR=c=>c;
export function seen(x,y,z,d,jit){if(roofed(x,y,z,d))return[.045,.043,.036];const t=look(x,y,z,d,8500,jit),s=HIT.t&&HIT.tr>=.03?null:sky(d),o=[0,0,0];const g=d[2]<=0||HIT.t?give(HIT.t?HIT.x:x+d[0]*900,HIT.t?HIT.y:y+d[1]*900,O):[.02,.026,.012];const a=HIT.tr;
  // haze over the far slopes
  const hz=HIT.t?1-Math.exp(-HIT.t*.00016):0;for(let i=0;i<3;i++){let gi=g[i];const k=HIT.t?HIT.tr:HIT.tr;o[i]=HIT.t?(gi*k+[.040,.054,.024][i]*(1-k)):s[i]*k+[.048,.062,.029][i]*(1-k)}if(hz>.02){const q=sky([d[0],d[1],.02]);for(let i=0;i<3;i++)o[i]=mix(o[i],q[i]*.7,hz)}return o}
export const LIFT=lift?.(path,ES);   // a road whose evening gets brighter on the way (lights.mjs)
const basis=n=>{const a=Math.abs(n[2])>.9?[1,0,0]:[0,0,1],t=W.nrm(W.cross(a,n)),b=W.cross(n,t);return[t,b]};
export function ambient(x,y,z,n,N=24,R=Math.random){const[t,b]=basis(n),o=[0,0,0],r0=R(),r1=R();for(let k=0;k<N;k++){const u=(k+r0)/N,a=2*Math.PI*((k*.61803398875+r1)%1),r=Math.sqrt(u),h=Math.sqrt(1-u),p=r*Math.cos(a),q=r*Math.sin(a),d=[0,1,2].map(i=>t[i]*p+b[i]*q+n[i]*h),c=seen(x,y,z,d,R());for(let i=0;i<3;i++)o[i]+=c[i]*1.38/N}return LT?LT.shade(o):LIFT?LIFT.shade(o,x,y):o}   // light over pi
