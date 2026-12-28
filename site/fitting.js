// The rider in front of the mirror: the picture in the wardrobe (wardrobe.js). It is the very rider of the game, his own points, bones and folds, coloured by the same shaders (shaders.js), so what is seen here is what rides. Only the world is a small one: an evening sky, a piece of road, and the sun over the shoulder of whoever looks.
// It has a graphics device of its own, which is given back when the wardrobe closes: the game has not begun yet and asks for one later
import {COMMON,NORM} from './shaders.js';import {SKIN,told,PRINT,Closet,folds} from './own.js';
import {MOVES} from './motion.js';import {rig,NC} from './moves.js';
import {Soft,SOFT} from './light.js';
import {NOISE} from './noise.js';
import {looks,packed,figure,high} from './looks.js';import {upload,round as ring,layout as sheeted,laid} from './pictures.js';import {LITE} from './lite.js';
const {sin,cos,PI,max,min,sqrt,exp,hypot,abs}=Math,clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=hypot(...a)||1;return a.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul=(a,k)=>a.map(x=>x*k);
const m4=(...r)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=r[i][j];return o};
const camMat=({c,R,U,F},fx,fy,jx=0,jy=0)=>{const d=v=>-dot(v,c),r=[...R,d(R)],u=[...U,d(U)],f=[...F,d(F)];return m4(r.map((x,i)=>x*fx+f[i]*jx),u.map((x,i)=>x*fy+f[i]*jy),[0,0,0,.05],f)};
const ortho=(c,L,half,back,front,hv=half)=>{const Z=mul(L,-1),X=nrm(cross(Z,[0,0,1])),Y=cross(X,Z),d=v=>-dot(v,c);return m4([...mul(X,1/half),d(X)/half],[...mul(Y,1/hv),d(Y)/hv],[...mul(Z,1/(back+front)),(d(Z)+back)/(back+front)],[0,0,0,1])};
// ---------- the light. SUN: where it stands, seen from the camera that looks along y: low, over his left shoulder. E: how strong it is
const SUN=nrm([-.80,-.44,.46]),E=[12.4,8.9,5.4],ROAD=[.105,.102,.100];
const sky=d=>{const el=Math.asin(clamp(d[2],0,1)),h=hypot(d[0],d[1])||1e-6,to=.5+.5*(d[0]*SUN[0]+d[1]*SUN[1])/h/hypot(SUN[0],SUN[1]),m=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const hor=m([1.95,1.16,.74],[2.9,1.9,1.05],to**2),low=m([1.02,.86,.92],[1.7,1.36,1.06],to**1.7);let c=m(hor,low,sst(0,.30,el));return m(c,[.27,.45,.90],1-exp(-max(0,el-.06)*2.3))};
const up=(()=>{let e=[0,0,0];const n=24;for(let j=0;j<n;j++)for(let i=0;i<2*n;i++){const z=sqrt((j+.5)/n),r=sqrt(1-z*z),a=(i+.5)/n*PI,c=sky([r*sin(a),r*cos(a),z]);for(let k=0;k<3;k++)e[k]+=c[k]/(2*n*n)}return e})();   // what falls on flat ground, over pi
const ground=ROAD.map((a,i)=>a*(up[i]+E[i]*SUN[2]/PI)),seen=d=>d[2]>0?sky(d):ground;
const e9=c=>{const m=max(...c,1e-9);let e=max(-15,Math.floor(Math.log2(m)))+1,k=2**(9-e);if(Math.round(m*k)>511){e++;k/=2}const q=v=>min(511,max(0,Math.round(v*k)));return(q(c[0])|q(c[1])<<9|q(c[2])<<18|(e+15)<<27)>>>0};
// the same light from all sides, once even and then as reflections from sharp to dull, laid out as the world's file has it
const lightOf=()=>{const w=64,h=32,sw=40,sh=20,S=[],A=new Uint32Array(w*h*6);for(let j=0;j<sh;j++)for(let i=0;i<sw;i++){const el=((j+.5)/sh-.5)*PI,a=(i+.5)/sw*2*PI,d=[sin(a)*cos(el),cos(a)*cos(el),sin(el)];S.push([...d,cos(el),...seen(d)])}
  [0,220,70,26,11,5].forEach((K,l)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const el=((j+.5)/h-.5)*PI,a=(i+.5)/w*2*PI,x=sin(a)*cos(el),y=cos(a)*cos(el),z=sin(el);if(l===1){A[(l*h+j)*w+i]=e9(seen([x,y,z]));continue}let r=0,g=0,b=0,n=1e-9;for(const s of S){const c=x*s[0]+y*s[1]+z*s[2];if(c<(l?.2:0))continue;const q=(l?exp((c-1)*K):c)*s[3];r+=q*s[4];g+=q*s[5];b+=q*s[6];n+=q}A[(l*h+j)*w+i]=e9([r/n,g/n,b/n])}});
  const W=128,H=64,B=new Uint32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=(j+.5)/H*2-1,el=Math.sign(v)*v*v*PI/2,a=(i+.5)/W*2*PI;B[j*W+i]=e9(seen([sin(a)*cos(el),cos(a)*cos(el),sin(el)]))}
  // and as six colours, low over the road and higher up (light.js)
  const six=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(n=>{let c=[0,0,0],m=0;for(const s of S){const q=max(0,n[0]*s[0]+n[1]*s[1]+n[2]*s[2])*s[3];m+=q;for(let k=0;k<3;k++)c[k]+=q*s[4+k]}return e9(c.map(x=>x/m))}),P=new Uint32Array(2*2*4*6).map((_,i)=>six[i%6]);
  return{env:A,w,h,sky:B,W,H,probes:{ds:500,n:2,u:[-3.6,-1.2,1.2,3.6],h:[.22,1.25],light:btoa(String.fromCharCode(...new Uint8Array(P.buffer)))}}};
// ---------- behind him: the sky, and the road he stands on, with his shadow
const BACK=/*wgsl*/`
struct B{@builtin(position) p:vec4f,@location(0) u:vec2f};
@vertex fn vb(@builtin(vertex_index) i:u32)->B{var o:B;let q=vec2f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.);o.p=vec4f(q,0.,1.);o.u=q;return o;}
// an evening sky over the mountains, drawn for the narrow strip that the long lens takes in
fn dusk(a:f32,e:f32)->vec3f{let t=clamp(e/.19,0.,1.);var c=mix(vec3f(3.5,1.95,.95),vec3f(1.75,1.22,1.05),smoothstep(0.,.42,t));c=mix(c,vec3f(.50,.70,1.16),smoothstep(.26,1.,t));c*=1.+.42*smoothstep(.12,-.24,a);
 let n=fb2(vec2f(a*7.+3.,e*52.))*.62+fb2(vec2f(a*19.,e*120.+5.))*.38;return mix(c,vec3f(3.2,1.72,1.22),smoothstep(.50,.78,n)*smoothstep(.02,.07,e)*.62);}
fn ridge(x:f32,s:f32)->f32{var h=0.;var k=.50;var q=x*.8;for(var i=0;i<6;i++){h+=k*(1.-abs(vn2(vec2f(q,s+f32(i)*3.7))*2.-1.));k*=.5;q=q*2.13+1.7;}return h;}
@fragment fn fb(o:B)->@location(0) vec4f{let d=normalize(F.cF.xyz+F.cR.xyz*o.u.x+F.cU.xyz*o.u.y);let a=atan2(d.x,d.y);let e=d.z/length(d.xy);let hz=dusk(a,0.)*.62;var c=dusk(a,e);let w=F.res.w*F.cU.w*0.+.0011;
 // three ridges behind each other, each deeper in the haze than the one before it. the farthest carries snow, lit from the left
 {let x=a*6.5+2.;let h=.052+.062*ridge(x,1.);let q=vec2f(x*2.1+(h-e)*(18.+9.*sin(x*3.)),(h-e)*34.);let l=smoothstep(.30,.66,.5+(fb2(q+vec2f(.22,0.))-fb2(q-vec2f(.22,0.)))*1.5+(ridge(x+.035,1.)-ridge(x-.035,1.))*2.5);let snow=smoothstep(.46,.62,(e-.03)/max(h-.03,.01)+.22*(fb2(vec2f(a*60.,e*90.))-.5));let k=mix(mix(vec3f(.30,.36,.62),vec3f(.72,.50,.44),l),mix(vec3f(.66,.72,1.02),vec3f(2.5,1.62,1.10),l),snow);c=mix(c,mix(k,hz,.34),smoothstep(w,-w,e-h));}
 {let x=a*8.+7.;let h=.026+.050*ridge(x,5.);c=mix(c,mix(vec3f(.13,.20,.24),hz,.36),smoothstep(w,-w,e-h));}
 {let x=a*11.+1.;let h=.004+.030*fb2(vec2f(x,3.))+.0065*fb2(vec2f(a*150.,2.));c=mix(c,mix(vec3f(.045,.085,.050),hz,.17),smoothstep(w,-w,e-h));}
 if(d.z<0.){let t=-F.cam.z/d.z;let P=F.cam.xyz+d*t;let N=vec3f(0.,0.,1.);let px=t*F.cR.w/max(-d.z,.05);let s=shadowR(P,N,o.p.xy).x;let ao=under(P,N);
  // asphalt: small stones, pale and dark, that run together farther off
  let q=P.xy*165.;let g=mix(.5,vn2(q)*.55+vn2(q*2.3+7.)*.45,smoothstep(.012,.002,px));let m=fb2(P.xy*1.7+3.)*.5+fb2(P.xy*6.1)*.5;let alb=vec3f(${ROAD.map(x=>x.toFixed(3)).join()})*(.62+.76*g)*(.80+.40*m);
  // a white line at the edge, and behind it the meadow
  let ed=P.y-2.75-.05*(fb2(P.xy*2.3)-.5);let wl=smoothstep(.065,.055,abs(P.y-2.40))*smoothstep(.30,.42,fb2(P.xy*vec2f(9.,14.))+.12);var al=mix(alb,vec3f(.50,.48,.44)*(.8+.4*g),wl*.85);let gr=smoothstep(0.,.10,ed+.16*(vn2(P.xy*vec2f(21.,5.))-.5));
  let bl=vn2(vec2f(P.x*46.,P.y*4.))*.5+vn2(vec2f(P.x*19.+3.,P.y*2.1))*.5;al=mix(al,mix(vec3f(.052,.078,.016),vec3f(.17,.19,.045),bl)*(.65+.7*fb2(P.xy*.8)),gr);
  let sun=F.sunE.rgb*mix(F.sun.z,F.sun.z*.55+.38,gr)*s*(.55+.45*touch_);var r=al*(sun/PI+env(N,0)*ao*touch_);r+=envR(normalize(vec3f(d.xy,-d.z+.10)),.6)*envB(vec3f(.04),.6,max(-d.z,.02))*.5*ao*touch_*(1.-gr*.8);
  c=mix(r,mix(hz,vec3f(.11,.17,.055),.94),smoothstep(8.,60.,t));}
 return vec4f(c,1.);}
`;
// the last step: many dots become one, light becomes colour
const FINAL=/*wgsl*/`
@group(0) @binding(0) var a:texture_2d<f32>;@group(0) @binding(1) var<uniform> K:vec4f;
struct B{@builtin(position) p:vec4f};
@vertex fn vb(@builtin(vertex_index) i:u32)->B{var o:B;o.p=vec4f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.,0.,1.);return o;}
fn aces(c0:vec3f)->vec3f{let m1=mat3x3f(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);let m2=mat3x3f(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);let c=m1*c0;let q=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(m2*q,vec3f(0.),vec3f(1.));}
@fragment fn ff(o:B)->@location(0) vec4f{let n=i32(K.x);let q=vec2i(o.p.xy)*n;var c=vec3f(0.);for(var y=0;y<n;y++){for(var x=0;x<n;x++){let v=textureLoad(a,q+vec2i(x,y),0).rgb*K.y;c+=aces(max(v,vec3f(0.)));}}c/=f32(n*n);
 let u=o.p.xy*K.zw-.5;c*=1.-.34*dot(u,u)*1.3;let s=select(1.055*pow(c,vec3f(1./2.4))-.055,c*12.92,c<vec3f(.0031308));return vec4f(s+(fract(sin(dot(o.p.xy,vec2f(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`;
// get: answers him, as dressed() in own.js hands him out. cv: the canvas. who(): whose clothes, 0 to 3. failed: called when there will be no picture. answers {close, turn}. turn: with a stick, -1 to 1
export function fitting(cv,get,who,failed){
  let D=null,gone=false,stick=0;const over=()=>{gone=true;D?.destroy();D=null};
  const go=async()=>{
    const[{meta:M,lists},ad]=await Promise.all([get(),navigator.gpu?.requestAdapter({powerPreference:'high-performance'})]);if(gone)return;if(!ad)throw new Error('no graphics adapter');
    D=await ad.requestDevice({requiredLimits:{maxStorageBuffersPerShaderStage:min(10,ad.limits.maxStorageBuffersPerShaderStage)}});if(gone){D.destroy();return}let bad='';D.addEventListener('uncapturederror',e=>{bad=bad||e.error.message;console.error(e.error.message)});D.lost.then(i=>{if(!gone){over();failed?.(new Error(i.message))}});
    const BU=GPUBufferUsage,TU=GPUTextureUsage,VF=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,ST=BU.STORAGE,buf=(a,usage)=>{const b=D.createBuffer({size:Math.ceil(a.byteLength/4)*4,usage:usage|BU.COPY_DST,mappedAtCreation:true});new Uint8Array(b.getMappedRange()).set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));b.unmap();return b};
    // ---------- the rider, unpacked as in main.js
    const{NV,ncl,NB}=M,{rest:bnd,pid,bi,bw:bww,tri}=lists,bA=new Float32Array(NV*4),bw=new Uint32Array(NV*4);
    for(let i=0;i<NV;i++){bA.set([bnd[i*3],bnd[i*3+1],bnd[i*3+2],pid[i]],i*4);const k=i*4;bw[k]=bi[k]|bi[k+1]<<8|bi[k+2]<<16|bi[k+3]<<24;bw[k+1]=(bww[k]|bww[k+1]<<8|bww[k+2]<<16|bww[k+3]<<24)>>>0}
    const PICS=M.pictures||null,[cnt,adj]=ring(tri,NV,M.same),B={bind:buf(bA,ST),bw:buf(bw,ST),off:buf(cnt,ST),adj:buf(adj,ST),tri:buf(tri.slice(),BU.INDEX),uv:PICS&&buf(lists.uv,ST)};
    const{O,dyn,head}=told(NV,ncl,NB),store=n=>D.createBuffer({size:n*16,usage:ST}),pos=store(NV),nor=store(NV),prt=store(NV),dynB=D.createBuffer({size:dyn.byteLength,usage:ST|BU.COPY_DST}),skU=buf(head,BU.UNIFORM);
    const spots=['wheel_fl','wheel_fr','wheel_bl','wheel_br','puck_l','puck_r'].map(n=>{const p=M.parts.find(q=>q.name===n),c=[0,0,0];for(let i=p.off;i<p.off+p.n;i++)for(let j=0;j<3;j++)c[j]+=bnd[i*3+j]/p.n;return{c,b:M.bones.indexOf(n[0]==='w'?n:'hand_'+n[5])}}),L=lightOf(),soft=new Soft(L.probes,M,bnd,spots,{at:()=>({x:0,y:0,z:0,h:0,k:0,g:0}),len:1000});
    // a body for each build (own.js), and his movements for each (moves.js), reckoned once. body: whose he wears now
    const closet=new Closet(M,a=>buf(a,ST),D),wanted=i=>MOVES.build[i]||figure(i);await closet.need(wanted(who()));if(gone)return;let body;
    const rigs={},rigOf=i=>{body=closet.wear(wanted(i));return rigs[body.name]??=rig(M,spots,body.name)};
    // ---------- pictures: the print. everything else that the shaders could ask for is one grey dot
    const T=(w,h,f,n=1,u=0,l=1)=>D.createTexture({size:[w,h,n],format:f,mipLevelCount:l,usage:TU.TEXTURE_BINDING|TU.COPY_DST|TU.RENDER_ATTACHMENT|u}),sL=D.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear'}),sW=D.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',addressModeU:'repeat',addressModeV:'repeat',maxAnisotropy:8}),sC=D.createSampler({magFilter:'linear',minFilter:'linear',compare:'less-equal'});
    const pics=await Promise.all([PRINT].map(async n=>{const r=await fetch(n);if(!r.ok)throw new Error(n+' '+r.status);return createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'premultiply'})}));if(gone)return;
    // the pictures on our own rider (pictures.js), if he has any
    const file=async p=>{for(const q of LITE?['lite/'+p,p]:[p]){const r=await fetch(q);if(r.ok)return r.blob()}throw new Error(p+' is missing')},his=PICS?await upload(D,await Promise.all(PICS.files.map(file)),LITE?PICS.size>>1:PICS.size):null;if(gone)return;
    const{width:w0,height:h0}=pics[0],nl=Math.floor(Math.log2(w0))+1,art=T(w0,h0,'rgba8unorm',pics.length,0,nl),mipM=D.createShaderModule({code:`@group(0) @binding(0) var t:texture_2d<f32>;@group(0) @binding(1) var s:sampler;struct O{@builtin(position) p:vec4f,@location(0) u:vec2f};@vertex fn vs(@builtin(vertex_index) i:u32)->O{var o:O;let q=vec2f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.);o.p=vec4f(q,0.,1.);o.u=q*vec2f(.5,-.5)+.5;return o;}@fragment fn fs(o:O)->@location(0) vec4f{return textureSampleLevel(t,s,o.u,0.);}`}),mipP=D.createRenderPipeline({layout:'auto',vertex:{module:mipM},fragment:{module:mipM,targets:[{format:'rgba8unorm'}]},primitive:{topology:'triangle-list'}});
    {const e=D.createCommandEncoder();pics.forEach((b,z)=>{D.queue.copyExternalImageToTexture({source:b},{texture:art,origin:[0,0,z],premultipliedAlpha:true},[w0,h0]);const v=m=>art.createView({dimension:'2d',baseMipLevel:m,mipLevelCount:1,baseArrayLayer:z,arrayLayerCount:1});for(let i=1;i<nl;i++){const r=e.beginRenderPass({colorAttachments:[{view:v(i),loadOp:'clear',storeOp:'store'}]});r.setPipeline(mipP);r.setBindGroup(0,D.createBindGroup({layout:mipP.getBindGroupLayout(0),entries:[{binding:0,resource:v(i-1)},{binding:1,resource:sL}]}));r.draw(3);r.end()}});D.queue.submit([e.finish()])}
    const grey=T(1,1,'rgba8unorm');D.queue.writeTexture({texture:grey},new Uint8Array([128,128,128,255]),{bytesPerRow:4},[1,1]);const lit=(a,w,h)=>{const t=D.createTexture({size:[w,h,1],format:'rgb9e5ufloat',usage:TU.TEXTURE_BINDING|TU.COPY_DST});D.queue.writeTexture({texture:t},a,{bytesPerRow:w*4,rowsPerImage:h},[w,h,1]);return t},skyT=lit(L.sky,L.W,L.H),envT=lit(L.env,L.w,L.h*6);
    const SR=2048,shR=T(SR*2,SR,'depth32float'),none=T(4,4,'depth32float'),vR=shR.createView();
    // ---------- the numbers every shader reads (struct Frame), and what draws
    const FL=416,f=new Float32Array(FL),FN=FL*4+4096+SOFT(2)*16,uni=()=>{const b=D.createBuffer({size:FN,usage:BU.UNIFORM|BU.COPY_DST});D.queue.writeBuffer(b,FL*4,NOISE);return b},fB=uni(),tx=(b,o={})=>({binding:b,visibility:VF,texture:o}),a2={viewDimension:'2d-array'},dp={sampleType:'depth'};
    // nothing of the world's pictures for a rider who has some himself: a device need not offer more than sixteen at once
    const GREYS=PICS?[]:[8,9,12,13,15,16,18,19],bgl=D.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}},{binding:1,visibility:VF,sampler:{}},{binding:2,visibility:VF,sampler:{}},{binding:3,visibility:VF,sampler:{type:'comparison'}},tx(4),tx(5,a2),tx(6,dp),tx(7,dp),tx(10),tx(11,dp),...[...GREYS,17].map(i=>tx(i,a2))]}),sbgl=D.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}}]}),rbgl=D.createBindGroupLayout({entries:[...[0,1,2,3,4].map(b=>({binding:b,visibility:GPUShaderStage.VERTEX,buffer:{type:'read-only-storage'}})),...(PICS?sheeted(GPUShaderStage.VERTEX,GPUShaderStage.FRAGMENT):[])]});
    const flat=t=>t.createView({dimension:'2d'}),all=t=>t.createView({dimension:'2d-array'}),G=all(grey),bg=D.createBindGroup({layout:bgl,entries:[[0,{buffer:fB}],[1,sL],[2,sW],[3,sC],[4,flat(skyT)],[5,all(envT)],[6,flat(shR)],[7,flat(none)],[10,flat(grey)],[11,flat(none)],...GREYS.map(i=>[i,G]),[17,all(art)]].map(([binding,resource])=>({binding,resource}))}),sbg=D.createBindGroup({layout:sbgl,entries:[{binding:0,resource:{buffer:fB}}]}),rbg=D.createBindGroup({layout:rbgl,entries:[...[pos,pos,nor,prt,B.bind,...(PICS?[B.uv]:[])].map((b,i)=>({binding:i,resource:{buffer:b}})),...(PICS?laid(his):[])]});
    const mod=c=>D.createShaderModule({code:c}),pl=(...l)=>D.createPipelineLayout({bindGroupLayouts:l}),rM=mod(COMMON+M.shader()),bM=mod(COMMON+BACK),fM=mod(FINAL),hdr='rgba16float',fmt=navigator.gpu.getPreferredCanvasFormat(),tl={topology:'triangle-list'};
    const[kS,kN,pR,pS,pB,pF]=await Promise.all([D.createComputePipelineAsync({layout:'auto',compute:{module:mod(SKIN)}}),D.createComputePipelineAsync({layout:'auto',compute:{module:mod(NORM)}}),
      D.createRenderPipelineAsync({layout:pl(bgl,rbgl),vertex:{module:rM,entryPoint:'vs'},fragment:{module:rM,entryPoint:'fs',targets:[{format:hdr},{format:hdr,writeMask:0}]},primitive:tl,depthStencil:{format:'depth32float',depthCompare:'greater',depthWriteEnabled:true}}),
      D.createRenderPipelineAsync({layout:pl(sbgl,rbgl),vertex:{module:rM,entryPoint:'vsS'},primitive:tl,depthStencil:{format:'depth32float',depthCompare:'less',depthWriteEnabled:true,depthBias:1,depthBiasSlopeScale:1.5}}),
      D.createRenderPipelineAsync({layout:pl(bgl),vertex:{module:bM,entryPoint:'vb'},fragment:{module:bM,entryPoint:'fb',targets:[{format:hdr},{format:hdr,writeMask:0}]},primitive:tl,depthStencil:{format:'depth32float',depthCompare:'always',depthWriteEnabled:false}}),
      D.createRenderPipelineAsync({layout:'auto',vertex:{module:fM,entryPoint:'vb'},fragment:{module:fM,entryPoint:'ff',targets:[{format:fmt}]},primitive:tl})]);if(gone)return;
    const res=b=>({buffer:b}),set=(p,l)=>D.createBindGroup({layout:p.getBindGroupLayout(0),entries:l.map((r,i)=>({binding:i,resource:r}))}),bS=()=>body.on??=set(kS,[skU,body.rest,B.bw,body.folds,body.light,dynB,pos,prt].map(res)),edges=()=>set(kN,[pos,B.off,B.adj,nor].map(res)),ctx=cv.getContext('webgpu');ctx.configure({device:D,format:fmt,alphaMode:'opaque'});const kU=D.createBuffer({size:16,usage:BU.UNIFORM|BU.COPY_DST});
    // the high-top (own.js): it comes when somebody chooses it. tall: the triangles with it
    let bN=edges(),tall=null,asked=null;const low={ib:B.tri,n:tri.length,points:M.low||NV},net=i=>{if(M.low===NV||!high(i))return low;asked??=closet.shoes(B,adj).then(h=>{if(gone)return;tall={ib:buf(h.tri,BU.INDEX),n:h.tri.length,points:NV};bN=edges()}).catch(e=>{console.warn(e.message);setTimeout(()=>asked=null,5000)});return tall||low};
    // ---------- how he stands: upright on his board as he rides (clip 2), a little to and fro. t: which moment of it
    const HEM=(p=>{let m=9;for(let i=p.off;i<p.off+p.n;i++)m=min(m,bnd[i*3+2]);return m})(M.parts[0]);
    const pose=(t,m)=>{const{fig,boneQ:bq,boneT:bt}=rigOf(who());dyn.fill(0);const kf=2*NC+clamp(t*60,0,NC-1.001),i=Math.floor(kf),g=kf-i;
      fig.mix([{i,f:g,w:1}],bq,bt);const Q=fig.pose({lean:0},null);folds(dyn,Q,M.bones,{},body.name);for(let b=0;b<NB;b++){const[w,x,y,z,a,c,d]=Q[b];dyn.set([x,y,z,w,.5*(a*w+c*z-d*y),.5*(c*w+d*x-a*z),.5*(d*w+a*y-c*x),-.5*(a*x+c*y+d*z)],O+b*8)}D.queue.writeBuffer(dynB,0,dyn);
      const v={r:{m,P:[0,0,0],s:0}};soft.body(0,v,Q);soft.body(1,v,Q);D.queue.writeBuffer(fB,FL*4+4096,soft.pack([v,v],[]))};
    // ---------- the picture. it turns slowly, until somebody takes hold of it
    let a=2.1,va=.42,held=null,still=0,n=0,SS=2,W=0,Hh=0,col,vel,dep,fin,slow=0,last=performance.now(),first=true;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(calm)va=0;
    cv.onpointerdown=e=>{held=[e.clientX,a];va=0;cv.setPointerCapture?.(e.pointerId);cv.classList.add('held')};cv.onpointermove=e=>{if(!held)return;const x=held[1]-(e.clientX-held[0])*.0125;va=clamp((x-a)*30,-7,7);a=x;still=0};cv.onpointerup=cv.onpointercancel=()=>{held=null;still=0;cv.classList.remove('held')};
    const size=()=>{const r=cv.getBoundingClientRect(),q=min(2,devicePixelRatio||1),w=max(8,Math.round(r.width*q)),h=max(8,Math.round(r.height*q));if(w===W&&h===Hh&&col?.width===w*SS)return;W=cv.width=w;Hh=cv.height=h;for(const t of[col,vel,dep])t?.destroy();[col,vel]=[0,1].map(()=>D.createTexture({size:[w*SS,h*SS],format:hdr,usage:TU.RENDER_ATTACHMENT|TU.TEXTURE_BINDING}));dep=D.createTexture({size:[w*SS,h*SS],format:'depth32float',usage:TU.RENDER_ATTACHMENT});fin=set(pF,[col.createView(),res(kU)]);D.queue.writeBuffer(kU,0,new Float32Array([SS,.70/(E[1]*SUN[2]/PI*.62+up[1]*.6),1/w,1/h]))};
    const draw=(t,dt)=>{if(stick){va=stick*3.2;still=0}if(!held){still+=dt;if(!calm&&still>2.6)va+=(.42-va)*min(1,dt*1.4);else va*=exp(-dt*2.2);a+=va*dt}size();const i=who(),g=looks[i][5]===1,RW=W*SS,RH=Hh*SS;
      // the camera: a long lens at the height of his chest, so that he stands straight. put: numbers into their places in struct Frame
      const fov=24.5*PI/180,far=2.26*max(1,.56/(W/Hh))/2/Math.tan(fov/2),at=[0,0,.93],C=[0,-far,1.26],F_=nrm([at[0]-C[0],at[1]-C[1],at[2]-C[2]]),R=nrm(cross(F_,[0,0,1])),U=cross(R,F_),fy=1/Math.tan(fov/2),fx=fy*RH/RW,cam={c:C,R,U,F:F_},put=(o,l)=>f.set(l,o),I=[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1],m=new Float32Array(I.map((x,j)=>j<3&&g?-x:x));
      pose(1.95+.55*sin(t*.55),m);f.fill(0);put(0,camMat(cam,fx,fy));put(16,camMat(cam,fx,fy));put(32,camMat(cam,fx,fy));put(48,ortho([0,0,.92],SUN,1.5,2.5,6,1.12));f[79]=1;f[78]=2;put(80,m);put(96,m);put(112,[...C,1,...C,28,...mul(R,1/fx),2/(RW*fx),...mul(U,1/fy),-1,...F_,1,...mul(R,1/fx),0,...mul(U,1/fy),0,...F_,0,...SUN,0,...E,0,RW,RH,1/RW,1/RH]);
      put(156,[t,0,1,n,1.5,.045,0,0,0,1,0,HEM,.001,8.5,3,2.24,0,.85,0,0,W,Hh,1,0,0,0,.0007,.5]);put(184,[0,0,0,-1]);put(188,[1,.3,.6,0]);put(192,packed(i,g));f[199]=body.smooth||0;f[266]=2;f[267]=1;put(268,[0,min(i,1),0,0]);for(let k=0;k<3;k++){f[348+k*4+2]=-1e4;f[360+k*4+2]=-1e4}D.queue.writeBuffer(fB,0,f);
      const e=D.createCommandEncoder(),him=net(i),dz=(view,x)=>({view,depthClearValue:x,depthLoadOp:'clear',depthStoreOp:'store'});{const k=e.beginComputePass(),q=Math.ceil(him.points/64);k.setPipeline(kS);k.setBindGroup(0,bS());k.dispatchWorkgroups(q);k.setPipeline(kN);k.setBindGroup(0,bN);k.dispatchWorkgroups(q);k.end()}
      if(first){first=false;e.beginRenderPass({colorAttachments:[],depthStencilAttachment:dz(none.createView(),1)}).end()}
      {const k=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:dz(vR,1)});k.setViewport(0,0,SR,SR,0,1);k.setPipeline(pS);k.setBindGroup(0,sbg);k.setBindGroup(1,rbg);k.setIndexBuffer(him.ib,'uint32');k.drawIndexed(him.n);k.end()}
      {const c0={loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]},k=e.beginRenderPass({colorAttachments:[{view:col.createView(),...c0},{view:vel.createView(),loadOp:'clear',storeOp:'discard'}],depthStencilAttachment:{...dz(dep.createView(),0),depthStoreOp:'discard'}});k.setBindGroup(0,bg);k.setPipeline(pB);k.draw(3);k.setPipeline(pR);k.setBindGroup(1,rbg);k.setIndexBuffer(him.ib,'uint32');k.drawIndexed(him.n);k.end()}
      {const k=e.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]});k.setPipeline(pF);k.setBindGroup(0,fin);k.draw(3);k.end()}D.queue.submit([e.finish()]);n=(n+1)%64};
    // one picture at a time, and fewer dots when the graphics card falls behind
    let t=0;while(!gone){const now=performance.now(),dt=min(.05,(now-last)/1000);last=now;t+=dt;draw(t,dt);await D.queue.onSubmittedWorkDone();if(gone)break;if(bad)throw new Error(bad);const ms=performance.now()-now;if(n>6||n===0){slow=ms>30?slow+1:max(0,slow-.5);if(slow>12&&SS>1){SS=1;slow=0}}if(!cv.classList.contains('on'))cv.classList.add('on');await new Promise(requestAnimationFrame)}};
  go().catch(e=>{if(gone)return;console.error(e);over();failed?.(e)});return{close:over,turn:x=>{stick=abs(x)>.15?-x:0}}}
