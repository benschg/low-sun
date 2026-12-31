// How people on foot, cows and sheep are drawn (what they do: life.js, their files: life/pack.py). All of a kind in one go, each with bones of its own, worked out here for every picture. They have a shade map of their own, laid tightly round the group that is nearest, and lay it on road, verge and themselves.
import {WHO,COW,SHEEP,GONE} from './life.js';import {stored} from './twin.js';import {RUN,cross,nrm,dot,clamp} from './world.js';
// which coat each of a herd wears, one after the other: most are brown, and no two neighbours look alike. the numbers are those of coats in the file (cow.json). of sheep one in every flock is black (the second coat)
const COATS=[0,1,3,0,2,4,0,2,1,3];
const {sin,cos,min,max,hypot,floor,abs}=Math;
const MOST=44,MORE=8,SHELLS=10,FURRY=10,WOOLLY=4,INST=16,BLOBS=16,REACH=230,TALL=[1.9,1.9,1.9,1.9,1.7,1.0];
// the numbers of one picture: the light's view of the group, a ball round it (radius 0: nobody), a dot of the map in the light's frame, how deep the map is, how many soft spots; then the soft spots under them: where and how much, which way and how long
const DATA=/*wgsl*/`
struct Beings{sun:mat4x4f,ball:vec4f,info:vec4f,spot:array<vec4f,${BLOBS*2}>};
@group(0) @binding(22) var shB:texture_depth_2d;@group(0) @binding(23) var<uniform> B_:Beings;
fn beingS(P:vec3f,N:vec3f,px:f32)->f32{let R=B_.ball.w;if(R<=0.){return 1.;}let L=F.sun.xyz;let g=B_.ball.xyz-P;let t0=dot(g,L);if(t0<-R||length(g-L*t0)>R){return 1.;}
 let q=B_.sun*vec4f(P+N*(.012+.020*(1.-sat(dot(N,L)))),1.);let e=max(abs(q.x),abs(q.y));if(e>.995||q.z<0.){return 1.;}let z=min(q.z,.9999);let uv=q.xy*vec2f(.5,-.5)+.5;let R2=rot2(px*6.283);let dim=vec2f(textureDimensions(shB));var bz=0.;var bn=0.;
 for(var i=0;i<6;i++){let o=R2*PD[i*2]*min(.05,.012+z*B_.info.y*.004)*B_.info.x;let d=textureLoad(shB,vec2i(clamp((uv+o)*dim,vec2f(0.),dim-1.)),0);if(d<z-.0002){bz+=d;bn+=1.;}}
 if(bn<.5){return 1.;}let rad=clamp((z-bz/bn)*B_.info.y*.0047,.007,.10)*B_.info.x;var s=0.;for(var i=0;i<8;i++){s+=textureSampleCompareLevel(shB,sC,uv+R2*PD[i]*rad,z-.0002);}return s/8.;}
// what is left of the soft light on the ground beneath them
fn beingAO(P:vec3f,N:vec3f)->f32{let R=B_.ball.w;if(R<=0.){return 1.;}let g=P-B_.ball.xyz;if(dot(g,g)>(R+1.)*(R+1.)){return 1.;}var v=1.;let n=i32(B_.info.z);for(var i=0;i<n;i++){let a=B_.spot[i*2];let b=B_.spot[i*2+1];let d=P-a.xyz;if(abs(d.z)>.7||dot(d.xy,d.xy)>9.){continue;}let y=dot(d.xy,b.xy);let x=d.x*b.y-d.y*b.x;let k=x*x/(b.w*b.w)+y*y/(b.z*b.z);v*=1.-a.w*exp(-k*.9)*smoothstep(.7,.1,abs(d.z));}return v;}
`;
// the world's shaders learn of them: wherever stones and cones take light from the ground, these do as well
export const met=c=>{const put=(a,b)=>{if(!c.includes(a))throw new Error('beings.js: not in the shader: '+a);c=c.replace(a,()=>b)};if(!c.includes('fn looS(P:vec3f)'))return c;put('fn looS(P:vec3f)','fn looS0(P:vec3f)');put('fn looAO(P:vec3f,N:vec3f)','fn looAO0(P:vec3f,N:vec3f)');
  put('fn carAO(P:vec3f)',DATA+'fn looS(P:vec3f)->f32{return looS0(P)*beingS(P,vec3f(0.,0.,1.),fract(dot(P.xy,vec2f(37.7,19.3))*7.+F.t.w*.618));}\nfn looAO(P:vec3f,N:vec3f)->f32{return looAO0(P,N)*beingAO(P,N);}\nfn carAO(P:vec3f)');return c};
const OWN=/*wgsl*/`
// wool: the same body drawn SHELLS times over, each a little farther out, and of each only the hairs that reach so far. how long they are stands in the colour picture's alpha: 1 none, .5 the longest (LONG)
const SH=${SHELLS}u;const LONG=.026;
fn h2_(p:vec2f)->vec2f{let q=fract(vec3f(p.xyx)*vec3f(.1031,.1030,.0973));let r=q+dot(q,q.yzx+33.33);return fract((r.xx+r.yz)*r.zy);}
fn hair(uv:vec2f,t:f32,len:f32)->f32{let lock=uv*vec2f(95.);let li=floor(lock);var best=9.;var id=vec2f(0.);for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){let c=li+vec2f(f32(x),f32(y));let d=length(c+.15+.7*h2_(c)-lock);if(d<best){best=d;id=c;}}}
 let tip=h2_(id+7.3);let g=uv*620.+(tip-.5)*t*5.;let hi=floor(g);let e=h2_(hi);let d=length(g-hi-.3-.4*e);let reach=(.62+.38*tip.x)*(1.-.55*smoothstep(.15,.8,best))*(.7+.3*e.x)*min(len*1.4,1.);return select(0.,1.,reach>t&&d<mix(.62,.26,t/max(reach,.01)));}
struct One{at:vec4f,ex:vec4f,look:vec4f,pad:vec4f,prb:array<vec4f,12>}; // at: first bone now and one picture ago, which pictures, how light its coat is. ex: whether the sun is on the ground there, the bone of the bell, what it is (0 somebody on foot, 1 cow, 2 sheep). look: the picture of its coat
@group(1) @binding(0) var<storage,read> bones:array<vec4f>;@group(1) @binding(1) var<storage,read> all:array<One>;@group(1) @binding(2) var pics:texture_2d_array<f32>;@group(1) @binding(3) var sP:sampler;
struct BI{@location(0) p:vec3f,@location(1) n:vec4f,@location(2) uv:vec2f,@location(3) b:vec4u,@location(4) w:vec4f};
struct BO{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) c:vec4f,@location(4) q:vec4f,@location(5) r:vec3f,@location(6) @interpolate(flat) i:u32,@location(7) bell:f32};
struct FO{@location(0) c:vec4f,@location(1) v:vec4f};
fn put(a:u32,b:vec4u,w:vec4f,p:vec4f)->vec3f{var o=vec3f(0.);for(var k=0u;k<4u;k++){if(w[k]<=0.){continue;}let i=a+b[k]*3u;o+=w[k]*vec3f(dot(bones[i],p),dot(bones[i+1u],p),dot(bones[i+2u],p));}return o;}
@vertex fn vsBe(v:BI,@builtin(instance_index) ii:u32)->BO{var o:BO;let i=ii;let a=all[i];let P=vec4f(put(u32(a.at.x),v.b,v.w,vec4f(v.p,1.)),1.);o.w=P.xyz;o.p=F.vp*P;o.c=F.vpN*P;o.q=F.vpP*vec4f(put(u32(a.at.y),v.b,v.w,vec4f(v.p,1.)),1.);o.n=put(u32(a.at.x),v.b,v.w,vec4f(v.n.xyz,0.));o.uv=v.uv;o.r=v.p;o.i=i;o.bell=select(0.,1.,f32(v.b.x)==a.ex.y&&v.w.x>.6);return o;}
@vertex fn vsBeS(v:BI,@builtin(instance_index) i:u32)->@builtin(position) vec4f{return S_.sun*vec4f(put(u32(all[i].at.x),v.b,v.w,vec4f(v.p,1.)),1.);}
fn around(i:u32,P:vec3f,n:vec3f)->vec3f{let q=n*n;let x=select(1u,0u,n.x>0.);let y=select(3u,2u,n.y>0.);let z=select(5u,4u,n.z>0.);let h=sat((P.z-all[i].prb[0].w)*all[i].prb[1].w);
 return mix(all[i].prb[x].rgb*q.x+all[i].prb[y].rgb*q.y+all[i].prb[z].rgb*q.z,all[i].prb[x+6u].rgb*q.x+all[i].prb[y+6u].rgb*q.y+all[i].prb[z+6u].rgb*q.z,h);}
@fragment fn fsBe(o:BO)->FO{let V=normalize(F.cam.xyz-o.w);let L=F.sun.xyz;let E=F.sunE.rgb;let k=i32(all[o.i].at.z);let kind=i32(all[o.i].ex.z+.5);let t4=textureSample(pics,sP,o.uv,i32(all[o.i].look.x));let t=t4.rgb;let len=sat((1.-t4.a)*2.);var alb=pow(t,vec3f(2.2))*all[o.i].at.w;let thin=mix(1.,.58,len*all[o.i].ex.w);let m=textureSample(pics,sP,o.uv,k*2+1).xy*2.-1.;
 var G=normalize(o.n);if(dot(G,V)<-.2){G=-G;}let e1=dpdx(o.w);let e2=dpdy(o.w);let u1=dpdx(o.uv);let u2=dpdy(o.uv);let c1=cross(e2,G);let c2=cross(G,e1);let T=c1*u1.x+c2*u2.x;let B=-(c1*u1.y+c2*u2.y);let im=1./sqrt(max(max(dot(T,T),dot(B,B)),1e-12));
 let N=normalize(T*im*m.x+B*im*m.y+G*sqrt(max(1.-dot(m,m),.05)));near_(F.brd.x,.5);let nl=dot(N,L);let nv=max(dot(N,V),.03);
 let wool=kind==2;let hide=kind==1;let metal=o.bell>.5;let wrap_=select(select(.10,.06,hide),.28,wool);
 let sun_=shadowW(o.w,G,noiseT(o.p.xy),6,all[o.i].ex.x)*carS(o.w)*beingS(o.w,G,noiseT(o.p.xy+vec2f(11.,5.)))*shadowR(o.w,G,o.p.xy).x;
 // under the belly and between the legs less gets in
 let low=select(1.,mix(.42,1.,sat(max(smoothstep(.15,.42,abs(o.r.x)),max(smoothstep(select(.80,.42,wool),select(1.05,.60,wool),o.r.z),smoothstep(0.,-.25,N.z)*.0)))),kind>0);
 let foot=mix(.55,1.,smoothstep(0.,.22,o.r.z));let am=around(o.i,o.w,N)*low*foot*thin;let lum=dot(am,vec3f(.2126,.7152,.0722));
 var c=alb*mix(am,vec3f(lum)*vec3f(1.04,.99,.93),.35);
 let dif=sat((nl+wrap_)/(1.+wrap_)/(1.+wrap_*.5));c+=alb/PI*E*dif*sun_*thin*thin*smoothstep(-.35,.10,dot(G,L));
 // hair, wool and cloth: light that grazes them is caught in the fringe, most of all with the sun behind
 let rim=pow(1.-nv,select(select(4.,3.2,hide),2.4,wool));let back=pow(sat(dot(-V,L)),2.);c+=(alb*.6+.10)*E/PI*rim*sun_*(select(select(.10,.28,hide),.70,wool)*(.25+back*1.6))*smoothstep(-.75,.15,dot(G,L));c+=alb*lum*rim*select(.25,.55,wool);
 let rg=select(select(select(.74,.58,hide),.95,wool),.36,metal);let f0=select(vec3f(.04),vec3f(.38,.31,.20),metal);c+=sunSpec(N,V,L,rg,f0)*E*sun_*select(select(.6,1.,hide),.15,wool);
 let mir=envR(reflect(-V,N),rg);c+=mir*envB(f0,rg,nv)*select(.30,1.,metal)*low;
 var fo:FO;let a=o.c.xy/o.c.w;let b=o.q.xy/max(o.q.w,1e-3);fo.v=vec4f((a-b)*vec2f(.5,-.5),1.,0.);fo.c=vec4f(fog(c,o.w),1.);return fo;}
`;
// the strands: light is worked out at the corners of the body only, for they are many and thin
const FUR=/*wgsl*/`
struct FU{@builtin(position) p:vec4f,@location(0) am:vec3f,@location(1) su:vec3f,@location(2) uv:vec2f,@location(3) c:vec4f,@location(4) q:vec4f,@location(5) t:f32,@location(6) f0:vec3f,@location(7) f1:vec3f,@location(8) @interpolate(flat) k:i32};
@vertex fn vsFu(v:BI,@builtin(instance_index) ii:u32)->FU{var o:FU;let i=ii/SH;let a=all[i];let t=1.-f32(ii%SH)/f32(SH);o.t=t;o.k=i32(a.look.x);let len=sat((1.-textureSampleLevel(pics,sP,v.uv,o.k,0.).a)*2.);
 let rest=vec4f(v.p+(normalize(v.n.xyz)-vec3f(0.,.25,.55)*t*t)*t*len*LONG*a.ex.w,1.);let P=vec4f(put(u32(a.at.x),v.b,v.w,rest),1.);o.p=F.vp*P;o.c=F.vpN*P;o.q=F.vpP*vec4f(put(u32(a.at.y),v.b,v.w,rest),1.);o.uv=v.uv;
 let N=normalize(put(u32(a.at.x),v.b,v.w,vec4f(v.n.xyz,0.)));let V=normalize(F.cam.xyz-P.xyz);let L=F.sun.xyz;let nl=dot(N,L);let sun_=shadowW(P.xyz,N,.5,4,a.ex.x)*carS(P.xyz)*beingS(P.xyz,N,.37);
 let low=mix(.42,1.,sat(max(smoothstep(.10,.30,abs(v.p.x)),smoothstep(.42,.60,v.p.z))))*mix(.55,1.,smoothstep(0.,.22,v.p.z));let am=around(i,P.xyz,N)*low;let lum=dot(am,vec3f(.2126,.7152,.0722));
 let rim=pow(1.-max(dot(N,V),.03),2.4);let back=pow(sat(dot(-V,L)),2.);
 o.am=(mix(am,vec3f(lum)*vec3f(1.04,.99,.93),.35)+lum*rim*.55)*mix(1.,mix(.62,1.12,t),a.ex.w)*a.at.w;
 o.su=F.sunE.rgb/PI*sun_*(sat((nl+.28)/1.28/1.14)*smoothstep(-.35,.10,nl)+rim*.55*(.25+back*1.6)*smoothstep(-.75,.15,nl))*mix(1.,mix(.40,1.25,t),a.ex.w)*a.at.w;
 o.f0=fog(vec3f(0.),P.xyz);o.f1=fog(vec3f(1.),P.xyz)-o.f0;return o;}
@fragment fn fsFu(o:FU)->FO{let x=textureSample(pics,sP,o.uv,o.k);let len=sat((1.-x.a)*2.);if(len<.06||hair(o.uv,o.t,len)<.5){discard;}near_(F.brd.x,.5);let c=pow(x.rgb,vec3f(2.2))*(o.am+o.su);
 var fo:FO;let a=o.c.xy/o.c.w;let b=o.q.xy/max(o.q.w,1e-3);fo.v=vec4f((a-b)*vec2f(.5,-.5),1.,0.);fo.c=vec4f(c*o.f1+o.f0,1.);return fo;}
`;
const mulBone=(o,at,R,q,t)=>{const[w,x,y,z]=q,a=1-2*(y*y+z*z),b=2*(x*y-w*z),c=2*(x*z+w*y),d=2*(x*y+w*z),e=1-2*(x*x+z*z),f=2*(y*z-w*x),g=2*(x*z-w*y),h=2*(y*z+w*x),i=1-2*(x*x+y*y);for(let r=0;r<3;r++){const p=R[r],u=R[3+r],v=R[6+r],k=at+r*4;o[k]=p*a+u*d+v*g;o[k+1]=p*b+u*e+v*h;o[k+2]=p*c+u*f+v*i;o[k+3]=p*t[0]+u*t[1]+v*t[2]+R[9+r]}};
export class Beings{
  // common: the text all shaders share, already through met(). size: dots of the shade map. half: pictures at half size. layout: what of group 0 is used, frame(w,n): that group, for the two pairs of shade maps
  constructor({D,lite=false}){const U=GPUTextureUsage,G=GPUBufferUsage;Object.assign(this,{D,lite,packs:[],here:false,n:0,more:0,runs:[],last:[],bones:new Float32Array(2*MOST*40*12),ones:new Float32Array(MOST*INST*4),num:new Float32Array(24+BLOBS*8)});this.size=lite?1024:2048;
    this.map=D.createTexture({size:[this.size,this.size],format:'depth32float',usage:U.RENDER_ATTACHMENT|U.TEXTURE_BINDING});this.view=this.map.createView();this.nums=D.createBuffer({size:this.num.byteLength,usage:G.UNIFORM|G.COPY_DST});this.boneB=D.createBuffer({size:this.bones.byteLength,usage:G.STORAGE|G.COPY_DST});this.oneB=D.createBuffer({size:this.ones.byteLength,usage:G.STORAGE|G.COPY_DST})}
  static entries(VF){return[{binding:22,visibility:VF,texture:{sampleType:'depth'}},{binding:23,visibility:VF,buffer:{}}]}
  get entries(){return[{binding:22,resource:this.view},{binding:23,resource:{buffer:this.nums}}]}
  // load(name,kind): fetches a file. they are fetched while somebody rides already, and nobody is seen before all of a kind is there
  // made: the programs for them, which Safari has to have before a ride (turns.js)
  async fetch(load,{common,layout,targets,ds,sh}){const D=this.D,G=GPUBufferUsage,S=GPUShaderStage,side=this.lite?512:1024,levels=Math.log2(side)+1;
    this.pic=D.createTexture({size:[side,side,WHO.length*2+MORE],format:'rgba8unorm',mipLevelCount:levels,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});
    const own=D.createBindGroupLayout({entries:[{binding:0,visibility:S.VERTEX,buffer:{type:'read-only-storage'}},{binding:1,visibility:S.VERTEX|S.FRAGMENT,buffer:{type:'read-only-storage'}},{binding:2,visibility:S.VERTEX|S.FRAGMENT,texture:{viewDimension:'2d-array'}},{binding:3,visibility:S.VERTEX|S.FRAGMENT,sampler:{}}]}),bones=D.createBindGroupLayout({entries:[{binding:0,visibility:S.VERTEX,buffer:{type:'read-only-storage'}},{binding:1,visibility:S.VERTEX,buffer:{type:'read-only-storage'}}]}),light=D.createBindGroupLayout({entries:[{binding:0,visibility:S.VERTEX,buffer:{}}]});
    this.group=D.createBindGroup({layout:own,entries:[{binding:0,resource:{buffer:this.boneB}},{binding:1,resource:{buffer:this.oneB}},{binding:2,resource:this.pic.createView({dimension:'2d-array'})},{binding:3,resource:D.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',maxAnisotropy:this.lite?2:8})}]});
    this.groupS=D.createBindGroup({layout:bones,entries:[{binding:0,resource:{buffer:this.boneB}},{binding:1,resource:{buffer:this.oneB}}]});this.groupL=D.createBindGroup({layout:light,entries:[{binding:0,resource:{buffer:this.nums}}]});
    const at=(shaderLocation,offset,format)=>({shaderLocation,offset,format}),buffers=[{arrayStride:28,attributes:[at(0,0,'float32x3'),at(1,12,'snorm8x4'),at(2,16,'unorm16x2'),at(3,20,'uint8x4'),at(4,24,'unorm8x4')]}],pl=(...l)=>D.createPipelineLayout({bindGroupLayouts:l});
    const M=D.createShaderModule({code:common+FUR+OWN.replace(/@vertex fn vsBeS[^\n]*\n/,''),label:'beings'}),MS=D.createShaderModule({code:DATA.match(/struct Beings\{[^\n]*/)[0]+'\n@group(0) @binding(0) var<uniform> S_:Beings;\n'+OWN.match(/struct One\{[^;]*;/)[0]+'\n@group(1) @binding(0) var<storage,read> bones:array<vec4f>;@group(1) @binding(1) var<storage,read> all:array<One>;\n'+OWN.match(/struct BI\{[^\n]*/)[0]+'\n'+OWN.match(/fn put\([^\n]*/)[0]+'\n'+OWN.match(/@vertex fn vsBeS[^\n]*/)[0],label:'beings, shade'});
    const body=fur=>D.createRenderPipelineAsync({layout:pl(layout,own),vertex:{module:M,entryPoint:fur?'vsFu':'vsBe',buffers},fragment:{module:M,entryPoint:fur?'fsFu':'fsBe',targets},primitive:{topology:'triangle-list'},depthStencil:ds});
    this.made=Promise.all([body(0),this.lite?null:body(1),D.createRenderPipelineAsync({layout:pl(light,bones),vertex:{module:MS,entryPoint:'vsBeS',buffers},primitive:{topology:'triangle-list'},depthStencil:sh})]);const[P,PF,PS]=await this.made;this.P=P;this.PF=PF;this.PS=PS;
    for(const[k,name]of WHO.entries())await this.one(k,name,load,side,levels).catch(e=>{GONE.add(k);console.warn(name,'stays away',e.message||e)});this.here=true}
  async one(k,name,load,side,levels){const D=this.D,G=GPUBufferUsage,dir='assets/life/'+name;const[h,b,...pics]=await Promise.all([load(dir+'.json','json'),load(dir+'.bin','blob').then(b=>b.arrayBuffer()),load(dir+'_c.webp','blob'),load(dir+'_n.webp','blob')]);const layers=[k*2,k*2+1],coats=[k*2];
    for(const c of(h.coats||[]).slice(1)){if(this.more>=MORE)break;const p=await load(`${dir}_${c}.webp`,'blob').catch(()=>null);if(!p)continue;const z=WHO.length*2+this.more++;layers.push(z);coats.push(z);pics.push(p)}   // a coat that does not arrive: the first one is worn
    const buf=(a,usage)=>{const q=D.createBuffer({size:a.byteLength+3&~3,usage:usage|G.COPY_DST});D.queue.writeBuffer(q,0,a);return q},{verts,index,clips}=h.at;
    for(const[j,p]of pics.entries()){let im=await createImageBitmap(p,{colorSpaceConversion:'none',premultiplyAlpha:'none',resizeWidth:side,resizeHeight:side,resizeQuality:'high'});for(let l=0;l<levels;l++){const w=side>>l;D.queue.copyExternalImageToTexture({source:im},{texture:this.pic,mipLevel:l,origin:[0,0,layers[j]]},[w,w]);if(l<levels-1){const n=await createImageBitmap(im,{resizeWidth:w>>1,resizeHeight:w>>1,resizeQuality:'medium',premultiplyAlpha:'none',colorSpaceConversion:'none'});im.close();im=n}else im.close()}}
    const nb=h.bones.length,clip={};for(const[n,c]of Object.entries(h.clips))clip[n]=c;this.packs[k]={...h,nb,coats,clips:clip,bell:h.bones.indexOf('bell'),collar:h.bones.indexOf('collar'),fur:!!h.fur,vb:buf(new Uint8Array(b,verts[0],verts[1]*28),G.VERTEX),ib:buf(new Uint32Array(b,index[0],index[1]),G.INDEX),F:new Float32Array(b,clips[0],clips[1]*nb*8)}}
  // which two pictures of a clip, and how far between them. t: seconds, way: metres gone, by which a gait is played
  when(p,c,t,way,scale){let f=c.stride>0?way/(c.stride*scale)*c.n:t*c.fps;if(c.loop){f=(f%c.n+c.n)%c.n;const a=floor(f);return[c.first+a%c.n,c.first+(a+1)%c.n,f-a]}f=clamp(f,0,c.n-1);const a=min(floor(f),c.n-2);return[c.first+a,c.first+a+1,f-a]}
  pose(p,q,out,at,R){const F=p.F,nb=p.nb,clip=n=>p.clips[n]||p.clips.stand,A=this.when(p,clip(q.do),q.t,q.way,q.scale),W=q.was?this.when(p,clip(q.was.do),q.was.t,q.was.way,q.scale):null,m=q.mix*q.mix*(3-2*q.mix),a=[0,0,0,0,0,0,0],b=[0,0,0,0,0,0,0];
    const mixed=(o,x,y,f,o1)=>{let d=0;for(let i=0;i<4;i++)d+=x[y[0]+i]*x[y[1]+i];const s=d<0?-f:f;let l=0;for(let i=0;i<4;i++){o[i]=x[y[0]+i]*(1-f)+x[y[1]+i]*s;l+=o[i]*o[i]}l=1/Math.sqrt(l);for(let i=0;i<4;i++)o[i]*=l;for(let i=4;i<7;i++)o[i]=x[y[0]+i]*(1-f)+x[y[1]+i]*f};
    for(let j=0;j<nb;j++){mixed(a,F,[(A[0]*nb+j)*8,(A[1]*nb+j)*8],A[2]);if(W){mixed(b,F,[(W[0]*nb+j)*8,(W[1]*nb+j)*8],W[2]);let d=0;for(let i=0;i<4;i++)d+=a[i]*b[i];const s=d<0?-(1-m):1-m;let l=0;for(let i=0;i<4;i++){a[i]=a[i]*m+b[i]*s;l+=a[i]*a[i]}l=1/Math.sqrt(l);for(let i=0;i<4;i++)a[i]*=l;for(let i=4;i<7;i++)a[i]=a[i]*m+b[i]*(1-m)}
      if((j===p.bell||j===p.collar)&&!q.o.bell&&q.k>=COW)out.fill(0,at+j*12,at+j*12+12),out[at+j*12+3]=R[9]+R[6]*.6,out[at+j*12+7]=R[10]+R[7]*.6,out[at+j*12+11]=R[11]+R[8]*.6;else mulBone(out,at+j*12,R,a,[a[4],a[5],a[6]])}}
  // the ground may come in later than whoever stands on it (arrivals.js), so everybody asks again how high it is, about every second
  // list: from Life.view. cam: where one looks from, see: what is in the picture (see.js), sun, road: {soft, land, lit(s,u)}. nth: whose picture
  pack(list,{cam,sees,sun,road,nth=0,cut=false}){this.n=0;this.runs.length=0;this.num[19]=0;const old=this.last[nth]||new Map(),now=this.last[nth]=new Map();if(!this.here||!list?.length){this.D.queue.writeBuffer(this.nums,0,this.num);return}
    const near=[];for(const q of list){const p=this.packs[q.k];if(!p)continue;const o=q.o;
        if(!o.at_||--o.look<0||hypot(o.at_[0]-q.P[0],o.at_[1]-q.P[1])>.02){const z=road.land?.high(q.P[0],q.P[1],q.P[2]+.8);o.dz=z!==null&&z!==undefined&&abs(z-q.P[2])<.9?z-q.P[2]:0;o.at_=[q.P[0],q.P[1]];o.look=40+q.k*3}o.dz_=o.dz_===undefined?o.dz:o.dz_+(o.dz-o.dz_)*.35;q.P[2]+=o.dz_;q.d=hypot(q.P[0]-cam[0],q.P[1]-cam[1],q.P[2]-cam[2]);if(q.d<REACH)near.push(q)}
    // the group whose shade is drawn: the nearest that is not behind
    let G=null,best=1e9;for(const q of near){const d=q.d+(q.ahead?0:60);if(d<best){best=d;G=q.g}}
    const seen=near.filter(q=>q.g===G||sees(q.P[0],q.P[1],q.P[2]+.7,1.6)).sort((a,b)=>a.d-b.d).slice(0,MOST),far=this.lite?6:10;for(const q of seen){const d=q.d/(q.k===SHEEP?.75:1);q.l=min(this.packs[q.k].lods.length-1,d<far?0:d<far*4?1:2)}{let n=0;for(const q of seen)q.furry=!!(this.packs[q.k].fur&&this.PF&&q.d<FURRY&&n<WOOLLY&&++n)}seen.sort((a,b)=>a.k-b.k||a.l-b.l||b.furry-a.furry);
    const B=this.bones,O=this.ones,F32=O;let nb=0;for(const[i,q]of seen.entries()){const p=this.packs[q.k],o=q.o,s=q.scale,f=nrm([sin(q.h),cos(q.h),q.up[0]]),r0=[cos(q.h),-sin(q.h),q.up[1]],k=dot(r0,f),r=nrm(r0.map((x,j)=>x-f[j]*k)),u=cross(r,f),e=q.flip?-s:s,R=[r[0]*e,r[1]*e,r[2]*e,f[0]*s,f[1]*s,f[2]*s,u[0]*s,u[1]*s,u[2]*s,q.P[0],q.P[1],q.P[2]],size=p.nb*12,at=nb;this.pose(p,q,B,at,R);nb+=size;
        const mine=B.slice(at,at+size),was=!cut&&old.get(o);now.set(o,mine);B.set(was||mine,nb);const w=i*INST*4;O[w]=at/4;O[w+1]=nb/4;nb+=size;O[w+2]=q.k;O[w+3]=q.k===COW?.86+.28*q.tint:q.k===SHEEP?.86+.22*q.tint:1;
        if(!o.sun_||hypot(o.sun_[0]-q.P[0],o.sun_[1]-q.P[1])>.4){o.sun_=[q.P[0],q.P[1]];o.lit_=road.lit(q.s,q.u);const l=Object.create(road.soft,{a:{value:o.soft_||(o.soft_=new Float32Array(48))}});l.at(q.P[0],q.P[1],q.s,0);o.soft_[3]=q.P[2]+road.soft.head.h[0]}
        O[w+4]=o.lit_;O[w+5]=p.bell>=0?p.bell:-1;O[w+6]=q.k===COW?1:q.k===SHEEP?2:0;const at_=q.g?.list?.indexOf(o)??-1,coat=q.coat??(at_<0?floor(q.tint*9.99):at_+floor(q.g.at));O[w+8]=p.coats[(q.coat??(q.k===SHEEP?at_>=0&&at_===floor(q.g.at)%q.g.list.length?1:0:COATS[coat%COATS.length]))%p.coats.length];const furry=!!q.furry;O[w+7]=furry?clamp((FURRY-q.d)/3,0,1):0;O.set(o.soft_,w+16);const run=this.runs.at(-1);if(run&&run.k===q.k&&run.l===q.l&&run.furry===furry)run.n++;else this.runs.push({k:q.k,l:q.l,at:i,n:1,furry})}
    this.n=seen.length;if(!this.n){this.D.queue.writeBuffer(this.nums,0,this.num);return}
    // the light's view of the group, and the soft spots
    const mine=seen.filter(q=>q.g===G),N=this.num,c=[0,1,2].map(i=>mine.reduce((a,q)=>a+q.P[i]+(i===2?TALL[q.k]*.5:0),0)/mine.length);let rad=0;for(const q of mine)rad=max(rad,hypot(q.P[0]-c[0],q.P[1]-c[1],q.P[2]+TALL[q.k]*.5-c[2])+(q.k===COW?1.5:q.k===SHEEP?.85:1.25));rad=min(rad,17);
    const Z=sun.map(x=>-x),X=nrm(cross(Z,abs(Z[2])>.95?[1,0,0]:[0,0,1])),Y=cross(X,Z),back=rad+1,deep=back+rad+70,col=[[...X.map(x=>x/rad),-dot(X,c)/rad],[...Y.map(x=>x/rad),-dot(Y,c)/rad],[...Z.map(x=>x/deep),(back-dot(Z,c))/deep],[0,0,0,1]];for(let a=0;a<4;a++)for(let b=0;b<4;b++)N[a*4+b]=col[b][a];
    N.set([...c,rad],16);const spots=mine.sort((a,b)=>a.d-b.d).slice(0,BLOBS);N.set([.5/rad,deep,spots.length,0],20);spots.forEach((q,i)=>{const cow=q.k===COW,sheep=q.k===SHEEP;N.set([q.P[0],q.P[1],q.P[2],cow?.62:sheep?.66:.55,sin(q.h),cos(q.h),(cow?1.0:sheep?.50:.26)*q.scale,(cow?.42:sheep?.27:.24)*q.scale],24+i*8)});
    const S=N.subarray(0);this.D.queue.writeBuffer(this.nums,0,S);this.D.queue.writeBuffer(this.boneB,0,B,0,nb);this.D.queue.writeBuffer(this.oneB,0,F32,0,this.n*INST*4)}
  // plainer: with one step fewer triangles, for their shade
  all(k,own,plainer=0){for(const q of this.runs){const p=this.packs[q.k],[a,n]=p.lods[min(p.lods.length-1,max(q.l,plainer))];k.setVertexBuffer(0,p.vb);k.setIndexBuffer(p.ib,'uint32');k.drawIndexed(n,q.n,a,0,q.at);if(own)own(n/3*q.n)}}
  shade(e){if(!this.n)return;const k=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:this.view,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}});k.setPipeline(this.PS);k.setBindGroup(0,this.groupL);k.setBindGroup(1,this.groupS);this.all(k,null,1);k.end()}
  // tris: is told how many triangles
  draw(k,frame,tris){if(!this.n)return;k.setBindGroup(0,frame);k.setBindGroup(1,this.group);
    if(this.PF&&this.runs.some(q=>q.furry)){k.setPipeline(this.PF);for(const q of this.runs)if(q.furry){const p=this.packs[q.k],[a,n]=p.lods[1];k.setVertexBuffer(0,p.vb);k.setIndexBuffer(p.ib,'uint32');k.drawIndexed(n,q.n*SHELLS,a,0,q.at*SHELLS);tris?.(n/3*q.n*SHELLS)}}   // the strands before the bodies, and of those the outermost first: most of what lies beneath is hidden by then
    k.setPipeline(this.P);this.all(k,tris)}
}
