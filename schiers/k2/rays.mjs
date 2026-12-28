// the light that falls on the land of a road: whether the sun reaches a place, and how bright the sky, the slopes round about and the crowns of the trees are from there. land.mjs makes it from its nets; so do the helpers that work it out for many places at once (many.mjs), from the same nets in shared memory, and come to the same numbers
import * as W from '/home/claude/schiers/site/world.js';const{clamp,mix,sst}=W;
// o: the sun and the light of the sky, the near net (NX by NY points CELL apart from GX, GY; G2 its heights, TREE how high trees stand there), the one of the whole valley (FN by FN points FC apart from FX, FY; FH, FCOV), COV the woods on the near net, decks (slabs in the air), LT the light (lights.mjs), TOP how high the mountains reach, LIFT what makes shade brighter on the way, NORM the measure of the calculated sky if it is known
export const rays=o_=>{const{sun,sunE,ES,LT,G2,TREE,COV,NX,NY,GX,GY,CELL,FC,FN,FX,FY,FH,FCOV,decks,TOP=2300}=o_;let LIFT=o_.LIFT;
const grid=(G,x,y)=>{const f=clamp((x-GX)/CELL,0,NX-1.001),g=clamp((y-GY)/CELL,0,NY-1.001),i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j,q=j*NX+i;return mix(mix(G[q],G[q+1],u),mix(G[q+NX],G[q+NX+1],u),v)},inside=(x,y)=>x>GX+2*CELL&&y>GY+2*CELL&&x<GX+(NX-3)*CELL&&y<GY+(NY-3)*CELL;
const sl=Math.hypot(sun[0],sun[1]),sh=[sun[0]/sl,sun[1]/sl],mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));let NORM=[1,1,1];
function sky(d){if(LT?.sky)return LT.sky(d);const z=Math.max(d[2],0),el=Math.asin(Math.min(1,z)),h=Math.hypot(d[0],d[1])||1e-6,ca=(d[0]*sh[0]+d[1]*sh[1])/h,to=.5+.5*ca,cs=d[0]*sun[0]+d[1]*sun[1]+Math.max(d[2],0)*sun[2],g=Math.acos(clamp(cs,-1,1));
  const hor=mix3([.50,.47,.56],[1.55,1.12,.70],to**2.2),low=mix3([.36,.44,.66],[.95,.86,.76],to**2),top=[.105,.225,.50];let c=mix3(hor,low,sst(0,.20,el));c=mix3(c,top,1-Math.exp(-Math.max(0,el-.03)*2.3));
  const m=[1,.80,.50].map(k=>k*(5.2*Math.exp(-g/.062)+1.5*Math.exp(-g/.20)+.42*Math.exp(-g/.62)));return c.map((v,i)=>(v+m[i])*NORM[i])}
if(o_.NORM)NORM=o_.NORM;else if(!LT?.sky){let E=[0,0,0];const n=64;for(let j=0;j<n;j++)for(let i=0;i<4*n;i++){const u=(j+.5)/n,z=Math.sqrt(u),r=Math.sqrt(1-u),a=(i+.5)/(4*n)*2*Math.PI,c=sky([r*Math.cos(a),r*Math.sin(a),z]);for(let k=0;k<3;k++)E[k]+=c[k]*Math.PI/(4*n*n)}NORM=ES.map((v,k)=>v/E[k]);console.log('sky norm',NORM)}
const farAt=(A,x,y)=>{const f=clamp((x-FX)/FC,0,FN-1.001),g=clamp((y-FY)/FC,0,FN-1.001),i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j,q=j*FN+i;return mix(mix(A[q],A[q+1],u),mix(A[q+FN],A[q+FN+1],u),v)};
const hAt=(x,y)=>inside(x,y)?grid(G2,x,y):farAt(FH,x,y);
// the slabs are looked up by squares of 70 m, since a road can have a hundred of them
let DN=-1,DM=new Map();const decksAt=(x,y)=>{if(DN!==decks.length){DN=decks.length;DM=new Map();for(const k of decks){const i=Math.floor(k.x/70),j=Math.floor(k.y/70);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=(i+a)*65536+j+b;(DM.get(q)||DM.set(q,[]).get(q)).push(k)}}}return DM.get(Math.floor(x/70)*65536+Math.floor(y/70))||NONE},NONE=[];
const roofed=(x,y,z,d)=>{for(const k of decksAt(x,y)){if(Math.abs(x-k.x)>70||Math.abs(y-k.y)>70||z>k.z-.05||d[2]<=.01)continue;const t=(k.z-z)/d[2],X=x+d[0]*t-k.x,Y=y+d[1]*t-k.y;if(Math.abs(X*k.d[0]+Y*k.d[1])<k.hl&&Math.abs(X*k.e[0]+Y*k.e[1])<k.hw)return true}return false};
const HIT={x:0,y:0,z:0,t:0,tr:1};
// follows a line of sight. answers how much of it gets through (the crowns of trees are thin), HIT: where it ends
function look(x,y,z,d,far=8500,jit=.5){let t=1.2+jit*1.5,st=1.5,tr=1;const top=TOP;HIT.t=0;while(t<far){const X=x+d[0]*t,Y=y+d[1]*t,Z=z+d[2]*t;if(Z>top)break;const near_=inside(X,Y);if(!near_&&(X<FX||Y<FY||X>FX+(FN-1)*FC||Y>FY+(FN-1)*FC))break;const h=near_?grid(G2,X,Y):farAt(FH,X,Y);if(Z<h){HIT.x=X;HIT.y=Y;HIT.z=h;HIT.t=t;break}
   if(near_){const T=grid(TREE,X,Y);if(T>.4&&Z<h+T*1.0){tr*=Math.exp(-st*.115*sst(1,.35,(Z-h)/T));if(tr<.03){HIT.x=X;HIT.y=Y;HIT.z=h;HIT.t=t;break}}}else if(Z<h+9&&farAt(FCOV,X,Y)>.4)tr*=Math.exp(-st*.03);
   st=near_?Math.max(1.5,Math.min(9,.35*(Z-h)+t*.02)):Math.max(14,Math.min(160,.45*(Z-h)));t+=st}HIT.tr=tr;return HIT.t?0:tr}
const sunAt=(x,y,z)=>{let s=0;for(let k=0;k<3;k++){const d=[sun[0]+(k-1)*.0045*sh[1],sun[1]-(k-1)*.0045*sh[0],sun[2]+(k-1)*.004];s+=roofed(x,y,z,d)?0:look(x,y,z,d,8500,k/3)}return s/3};
// what the ground gives back
const nrmAt=(x,y)=>{const e=inside(x,y)?CELL:FC,a=hAt(x+e,y)-hAt(x-e,y),b=hAt(x,y+e)-hAt(x,y-e),l=Math.hypot(a,b,2*e);return[-a/l,-b/l,2*e/l]};
const LIT={n:null,f:null};function relight(){const f=(x,y,cov)=>{const h=hAt(x,y),n=nrmAt(x,y),nl=Math.max(0,n[0]*sun[0]+n[1]*sun[1]+n[2]*sun[2]),v=nl>0?sunAt(x,y,h+1+cov*8):0,up=h+690,sn=sst(2350,2650,up)*sst(.5,.75,n[2]),al=mix3(mix3([.135,.175,.050],[.030,.043,.018],cov),[.70,.72,.78],sn),o=.5+.5*n[2];return al.map((a,i)=>a/Math.PI*(sunE[i]*Math.max(nl,.02+.35*cov*sst(0,.05,nl))*v+ES[i]*o*.85))};
  const n2=Math.ceil(NX/4)*Math.ceil(NY/4);LIT.nx=Math.ceil(NX/4);LIT.ny=Math.ceil(NY/4);LIT.n=new Float32Array(n2*3);for(let j=0;j<LIT.ny;j++)for(let i=0;i<LIT.nx;i++){const q=Math.min(j*4,NY-1)*NX+Math.min(i*4,NX-1);LIT.n.set(f(GX+i*4*CELL,GY+j*4*CELL,COV[q]),(j*LIT.nx+i)*3)}
  LIT.f=new Float32Array(FN*FN*3);for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)LIT.f.set(f(FX+i*FC,FY+j*FC,FCOV[j*FN+i]),(j*FN+i)*3)}
const give=(x,y,o)=>{let q,A;if(inside(x,y)){q=(clamp(Math.round((y-GY)/CELL/4),0,LIT.ny-1)*LIT.nx+clamp(Math.round((x-GX)/CELL/4),0,LIT.nx-1))*3;A=LIT.n}else{q=(clamp(Math.round((y-FY)/FC),0,FN-1)*FN+clamp(Math.round((x-FX)/FC),0,FN-1))*3;A=LIT.f}o[0]=A[q];o[1]=A[q+1];o[2]=A[q+2];return o};
const O=[0,0,0];const AIR=c=>c;
function seen(x,y,z,d,jit){if(roofed(x,y,z,d))return[.045,.043,.036];const t=look(x,y,z,d,8500,jit),s=HIT.t&&HIT.tr>=.03?null:sky(d),o=[0,0,0];const g=d[2]<=0||HIT.t?give(HIT.t?HIT.x:x+d[0]*900,HIT.t?HIT.y:y+d[1]*900,O):[.02,.026,.012];const a=HIT.tr;
  // haze over the far slopes
  const hz=HIT.t?1-Math.exp(-HIT.t*.00016):0;for(let i=0;i<3;i++){let gi=g[i];const k=HIT.t?HIT.tr:HIT.tr;o[i]=HIT.t?(gi*k+[.040,.054,.024][i]*(1-k)):s[i]*k+[.048,.062,.029][i]*(1-k)}if(hz>.02){const q=sky([d[0],d[1],.02]);for(let i=0;i<3;i++)o[i]=mix(o[i],q[i]*.7,hz)}return o}
const basis=n=>{const a=Math.abs(n[2])>.9?[1,0,0]:[0,0,1],t=W.nrm(W.cross(a,n)),b=W.cross(n,t);return[t,b]};
function ambient(x,y,z,n,N=24,R=Math.random){const[t,b]=basis(n),o=[0,0,0],r0=R(),r1=R();for(let k=0;k<N;k++){const u=(k+r0)/N,a=2*Math.PI*((k*.61803398875+r1)%1),r=Math.sqrt(u),h=Math.sqrt(1-u),p=r*Math.cos(a),q=r*Math.sin(a),d=[0,1,2].map(i=>t[i]*p+b[i]*q+n[i]*h),c=seen(x,y,z,d,R());for(let i=0;i<3;i++)o[i]+=c[i]*1.38/N}return LT?LT.shade(o):LIFT?LIFT.shade(o,x,y):o}   // light over pi
return{sky,hAt,look,sunAt,nrmAt,relight,AIR,seen,ambient,LIT,get NORM(){return NORM},set LIFT(v){LIFT=v}}};
