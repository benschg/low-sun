// What of a world is seen from where on its roads, second part, in the browser: from every place four pictures all round, in which every piece of ground, every triangle and nothing else has its own number. The graphics card notes for each number from which stretches of the road it is seen
// and what is not seen but throws its shade there: from every sun of the road a picture of what its shadow map would hold (wideOf in site/main.js). one sees through the lakes: they are looked at once more, over what lies in them
// Runs in outlook.py. Files: job.json, raw.bin and inst.bin of outlook.mjs. Hands back one line of bits for every piece: a bit for every stretch
import {See,Sheet} from '/site/see.js';
const get=async n=>(await fetch('/job/'+n)).arrayBuffer();
const ROW=8,NONE=0xffffffff;
// near: so many metres round every place count as seen. size: of the pictures
export async function look({near,size:SIZE=2560}){
  const job=await(await fetch('/job/job.json')).json(),[raw,ins]=await Promise.all([get('raw.bin'),get('inst.bin')]),ad=await navigator.gpu.requestAdapter({powerPreference:'high-performance'}),l=ad.limits,D=await ad.requestDevice({requiredLimits:{maxStorageBufferBindingSize:l.maxStorageBufferBindingSize,maxBufferSize:l.maxBufferSize,maxStorageBuffersPerShaderStage:8}});
  let bad='';D.addEventListener('uncapturederror',e=>{bad+=e.error.message+'\n'});const B=GPUBufferUsage,T=GPUTextureUsage;
  const buf=(a,usage)=>{const b=D.createBuffer({size:Math.ceil(a.byteLength/4)*4,usage:usage|B.COPY_DST});const u=new Uint8Array(a.buffer??a,a.byteOffset??0,a.byteLength);for(let i=0;i<u.length;i+=1<<26)D.queue.writeBuffer(b,i,u,i,Math.min(1<<26,u.length-i));return b};
  // ---------- everything gets a number: the strips along the road one for every ROW rows, the nets one for every triangle, then what stands there
  const strips=[],nets=[],parts=[];let N=0;const balls=[];
  for(const[k,m]of Object.entries(job.mesh)){if(!m.grid)continue;const V=new Float32Array(raw,m.off,m.n*12),sh=(()=>{const g=Sheet.make(m.grid);let r;do r=g.next();while(!r.done);return r.value})(),nb=Math.ceil((m.grid.rows-1)/ROW);for(let b=0;b<nb;b++)sh.lay(V,b);
    strips.push({k,at:N,cols:m.grid.cols,rows:m.grid.rows,sh,vb:buf(new Uint8Array(raw,m.off,m.n*48),B.VERTEX),ib:buf(sh.index,B.INDEX)});parts.push({k,at:N,n:nb,kind:'rows'});
    for(let b=0;b<nb;b++){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let c=0;c<sh.wide;c++){const o=(b*sh.wide+c)*4,q=sh.B.subarray(o,o+4);if(q[2]<-1e6)continue;for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],q[a]-q[3]);hi[a]=Math.max(hi[a],q[a]+q[3])}}balls.push(...(hi[0]<lo[0]?[0,0,-1e7,0]:[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2,Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2]))}N+=nb}
  const LOT=512;for(const[k,m]of Object.entries(job.mesh)){if(m.grid)continue;const st=m.stride/4,V=new Float32Array(raw,m.off,m.n*st),lid=m.lid||[],I=new Uint32Array(m.ni+lid.length);I.set(new Uint32Array(raw,m.ioff,m.ni));I.set(lid,m.ni);const nt=I.length/3,nb=Math.ceil(nt/LOT),C=new Float32Array(nb*4),E=new Float32Array(nt*4);
    for(let b=0;b<nb;b++){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let t=b*LOT;t<Math.min(nt,(b+1)*LOT);t++){const l=[1e9,1e9,1e9],h=[-1e9,-1e9,-1e9];for(let j=0;j<3;j++)for(let a=0;a<3;a++){const v=V[I[t*3+j]*st+a];l[a]=Math.min(l[a],v);h[a]=Math.max(h[a],v)}E.set([(l[0]+h[0])/2,(l[1]+h[1])/2,(l[2]+h[2])/2,Math.hypot(h[0]-l[0],h[1]-l[1],h[2]-l[2])/2],t*4);for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],l[a]);hi[a]=Math.max(hi[a],h[a])}}C.set([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2,Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2],b*4)}
    const P=new Float32Array(m.n*3);for(let i=0;i<m.n;i++){P[i*3]=V[i*st];P[i*3+1]=V[i*st+1];P[i*3+2]=V[i*st+2]}
    nets.push({k,at:N,nt,nb,C,E,I:buf(I,B.STORAGE),P:buf(P,B.STORAGE)});parts.push({k,at:N,n:nt,kind:'triangles'});N+=nt}
  const F=new Float32Array(ins),NI=job.ninst;for(const q of job.lists)parts.push({k:q.k,at:N+q.at,n:q.n,kind:'things'});const things=N;N+=NI;
  const W=Math.ceil(job.lots/32),pos=new Float32Array(N*4);pos.set(balls);for(const q of nets)pos.set(q.E,q.at*4);for(let i=0;i<NI;i++)pos.set([F[i*8],F[i*8+1],F[i*8+2]+F[i*8+3]/2,Math.hypot(F[i*8+3]/2,F[i*8+4])],(things+i)*4);
  const bits=D.createBuffer({size:N*W*4,usage:B.STORAGE|B.COPY_SRC}),posB=buf(pos,B.STORAGE),insB=buf(F,B.STORAGE);
  // ---------- the looking
  const HEAD='struct C{m:mat4x4f,eye:vec4f,lot:vec4u,far:vec4f}   // lot: the word and the bit of the stretch, and for a sun its number. far: what counts as near, and for a sun 1 and how high a metre toward it is in the picture\n\n@group(0) @binding(0) var<uniform> c:C;\n';
  const code=D.createShaderModule({code:HEAD+`struct K{at:u32,cols:u32}
@group(1) @binding(0) var<uniform> k:K;
@group(2) @binding(0) var<storage,read> I:array<u32>;
@group(2) @binding(1) var<storage,read> P:array<f32>;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat,first) id:u32}
// what lies ever so far toward the sun throws its shade as well
fn put(x:vec3f)->vec4f{var p=c.m*vec4f(x,1.);if(c.far.y>0.){p.z=min(p.z,1.);}return p;}
@vertex fn strip(@location(0) x:vec3f,@builtin(vertex_index) i:u32)->O{return O(put(x),k.at+i/(k.cols*${ROW}u));}
@vertex fn net(@builtin(vertex_index) i:u32)->O{let v=I[i]*3u;return O(put(vec3f(P[v],P[v+1u],P[v+2u])),k.at+i/3u);}
@fragment fn fs(o:O)->@location(0) u32{return o.id;}`});
  const markC=D.createShaderModule({code:HEAD+`@group(1) @binding(0) var ids:texture_2d_array<u32>;
@group(1) @binding(1) var<storage,read_write> bits:array<atomic<u32>>;
@compute @workgroup_size(8,8) fn mark(@builtin(global_invocation_id) g:vec3u){let v=textureLoad(ids,g.xy,g.z,0).r;if(v==${NONE}u){return;}if((g.x&7u)>0u&&textureLoad(ids,g.xy-vec2u(1u,0u),g.z,0).r==v){return;}atomicOr(&bits[v*${W}u+c.lot.x],c.lot.y);}`});
  const seeC=D.createShaderModule({code:HEAD+`struct Q{x:vec3f,h:f32,r:f32,far:f32,at:f32,reach:f32}
@group(1) @binding(0) var dep:texture_depth_2d_array;
@group(1) @binding(1) var<storage,read_write> bits:array<atomic<u32>>;
@group(1) @binding(2) var<storage,read> q:array<Q>;
@group(1) @binding(3) var<storage,read> pos:array<vec4f>;
const S=${SIZE}.;
// how far the solid things are that stand in front in this direction. the farthest of the four dots round it
fn open(d:vec3f)->bool{let a=abs(d);if(max(a.x,a.y)<.5){return true;}var f=0;var z=a.x;var u=0.;if(a.x>a.y){if(d.x>0.){f=0;u=-d.y;}else{f=1;u=d.y;}}else{z=a.y;if(d.y>0.){f=2;u=d.x;}else{f=3;u=-d.x;}}
 let v=vec2f(u,-d.z)/z;if(abs(v.y)>=1.){return false;}let p=(v*.5+.5)*S-.5;let i=vec2i(floor(p));var m=1.;for(var j=0;j<4;j++){let w=clamp(i+vec2i(j&1,j>>1),vec2i(0),vec2i(${SIZE-1}));m=min(m,textureLoad(dep,w,f,0));}return m<=0.||z*.997-1.<.1/m;}
@compute @workgroup_size(64) fn things(@builtin(global_invocation_id) g:vec3u){let i=g.x+g.y*4096u;if(i>=${NI}u){return;}let t=q[i];let d=t.x-c.eye.xyz;let l=length(d.xy);if(l>t.far||(t.at>=0.&&abs(t.at-c.eye.w)>t.reach)){return;}
 let e=vec3f(-d.y,d.x,0.)/max(l,.1)*t.r;var on=l<30.;for(var j=0;j<4&&!on;j++){on=open(d+vec3f(0.,0.,t.h*(1.-.28*f32(j))));}if(!on){on=open(d+e+vec3f(0.,0.,t.h*.6))||open(d-e+vec3f(0.,0.,t.h*.6));}
 if(on){atomicOr(&bits[(${things}u+i)*${W}u+c.lot.x],c.lot.y);}}
// things that throw shade into the picture of a sun: nothing solid lies more than three metres nearer to it
fn sunny(p:vec3f)->bool{let q=c.m*vec4f(p,1.);if(abs(q.x)>=1.||abs(q.y)>=1.||q.z<0.){return false;}let i=vec2i((vec2f(q.x,-q.y)*.5+.5)*S-.5);var m=1.;for(var j=0;j<4;j++){m=min(m,textureLoad(dep,clamp(i+vec2i(j&1,j>>1),vec2i(0),vec2i(${SIZE-1})),i32(c.lot.z),0));}return min(q.z,1.)+3.*c.far.z>=m;}
@compute @workgroup_size(64) fn casts(@builtin(global_invocation_id) g:vec3u){let i=g.x+g.y*4096u;if(i>=${NI}u){return;}let t=q[i];let e=vec3f(c.m[0].x,c.m[1].x,0.)/max(length(vec2f(c.m[0].x,c.m[1].x)),1e-9)*t.r;var on=false;for(var j=0;j<4&&!on;j++){on=sunny(t.x+vec3f(0.,0.,t.h*(1.-.3*f32(j))));}if(!on){on=sunny(t.x+e+vec3f(0.,0.,t.h*.5))||sunny(t.x-e+vec3f(0.,0.,t.h*.5));}
 if(on){atomicOr(&bits[(${things}u+i)*${W}u+c.lot.x],c.lot.y);}}
@compute @workgroup_size(64) fn near(@builtin(global_invocation_id) g:vec3u){let i=g.x+g.y*4096u;if(i>=${N}u){return;}let p=pos[i];if(p.z<-1e6||length(p.xy-c.eye.xy)-p.w>c.far.x){return;}atomicOr(&bits[i*${W}u+c.lot.x],c.lot.y);}`});
  const ub={buffer:{type:'uniform',hasDynamicOffset:true}},vis=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT|GPUShaderStage.COMPUTE,g0=D.createBindGroupLayout({entries:[{binding:0,visibility:vis,...ub}]}),g1=D.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{}}]}),ro={buffer:{type:'read-only-storage'}},g2=D.createBindGroupLayout({entries:[0,1].map(b=>({binding:b,visibility:GPUShaderStage.VERTEX,...ro}))}),
    gm=D.createBindGroupLayout({entries:[{binding:0,visibility:4,texture:{sampleType:'uint',viewDimension:'2d-array'}},{binding:1,visibility:4,buffer:{type:'storage'}}]}),gs=D.createBindGroupLayout({entries:[{binding:0,visibility:4,texture:{sampleType:'depth',viewDimension:'2d-array'}},{binding:1,visibility:4,buffer:{type:'storage'}},{binding:2,visibility:4,...ro},{binding:3,visibility:4,...ro}]}),pl=(...l)=>D.createPipelineLayout({bindGroupLayouts:l});
  const pipe=(vs,layout,buffers=[])=>D.createRenderPipeline({layout,vertex:{module:code,entryPoint:vs,buffers},fragment:{module:code,entryPoint:'fs',targets:[{format:'r32uint'}]},primitive:{topology:'triangle-list'},depthStencil:{format:'depth32float',depthCompare:'greater',depthWriteEnabled:true}}),
    pS=pipe('strip',pl(g0,g1),[{arrayStride:48,attributes:[{shaderLocation:0,offset:0,format:'float32x3'}]}]),pN=pipe('net',pl(g0,g1,g2)),pM=D.createComputePipeline({layout:pl(g0,gm),compute:{module:markC,entryPoint:'mark'}}),pT=D.createComputePipeline({layout:pl(g0,gs),compute:{module:seeC,entryPoint:'things'}}),pR=D.createComputePipeline({layout:pl(g0,gs),compute:{module:seeC,entryPoint:'near'}}),pC=D.createComputePipeline({layout:pl(g0,gs),compute:{module:seeC,entryPoint:'casts'}});
  const tex=(f,u)=>D.createTexture({size:[SIZE,SIZE,4],format:f,usage:T.RENDER_ATTACHMENT|u}),ids=tex('r32uint',T.TEXTURE_BINDING),dep=tex('depth32float',T.TEXTURE_BINDING),face=t=>[0,1,2,3].map(i=>t.createView({dimension:'2d',baseArrayLayer:i,arrayLayerCount:1})),fi=face(ids),fd=face(dep),arr=t=>t.createView({dimension:'2d-array'}),res=b=>({buffer:b}),bg=(layout,...r)=>D.createBindGroup({layout,entries:r.map((resource,binding)=>({binding,resource}))});
  const small=(...n)=>buf(new Uint32Array([...n,0,0]),B.UNIFORM);for(const q of strips)q.g=bg(g1,res(small(q.at,q.cols)));for(const q of nets){q.g=bg(g1,res(small(q.at,0)));q.g2=bg(g2,res(q.I),res(q.P))}
  const bM=bg(gm,arr(ids),res(bits)),bS=bg(gs,arr(dep),res(bits),res(insB),res(posB)),see=new See(D,{VERTEX:0x20,COPY_DST:8}),F4=[[1,0],[-1,0],[0,1],[0,-1]],m4=(...r)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=r[i][j];return o};
  // everything in one picture. l: the nets to draw
  const all=nets.filter(q=>q.k!=='lake'),lakes=nets.filter(q=>q.k==='lake'),E=job.eyes,CB=D.createBuffer({size:256*4*16,usage:B.UNIFORM|B.COPY_DST}),bC=bg(g0,{buffer:CB,size:256}),t0=performance.now();let on=0;
  const draw=(p,l)=>{p.setPipeline(pN);for(const s of l){p.setBindGroup(1,s.g);p.setBindGroup(2,s.g2);let a=0,b=0;const go=()=>{if(b>a){p.draw((Math.min(s.nt,b*LOT)-a*LOT)*3,1,a*LOT*3);on+=(b-a)*LOT}};for(let n=0;n<s.nb;n++){const o=n*4;if(!see.ball(s.C[o],s.C[o+1],s.C[o+2],s.C[o+3]))continue;if(n!==b){go();a=n}b=n+1}go()}},
    look=(enc,k,at,over,f)=>{const p=enc.beginRenderPass({colorAttachments:[{view:fi[k],loadOp:'clear',storeOp:'store',clearValue:[NONE,0,0,0]}],depthStencilAttachment:{view:fd[k],depthClearValue:0,depthLoadOp:over?'load':'clear',depthStoreOp:'store'}});p.setBindGroup(0,bC,[at]);f(p);p.end()},
    solid=p=>{p.setPipeline(pS);for(const s of strips){p.setBindGroup(1,s.g);p.setVertexBuffer(0,s.vb);p.setIndexBuffer(s.ib,'uint32');on+=s.sh.draw(p,see,0,1e9)}draw(p,all)},go=(p,q,n)=>{p.setPipeline(q);p.dispatchWorkgroups(64,Math.ceil(n/4096))},mark=(p,at)=>{p.setBindGroup(0,bC,[at]);p.setPipeline(pM);p.setBindGroup(1,bM);p.dispatchWorkgroups(SIZE/8,SIZE/8,4)};
  for(let i=0;i<E.length;i+=16){const l=E.slice(i,i+16),U=new ArrayBuffer(256*64),f=new Float32Array(U),u=new Uint32Array(U),cam=[];l.forEach((e,j)=>F4.forEach(([x,y],k)=>{const c=e.slice(0,3),F=[x,y,0],R=[y,-x,0],Z=[0,0,1],d=v=>-(v[0]*c[0]+v[1]*c[1]+v[2]*c[2]),o=(j*4+k)*64,lot=Math.floor(e[3]/job.LOT);f.set(m4([...R,d(R)],[...Z,d(Z)],[0,0,0,.1],[...F,d(F)]),o);f.set([...c,e[3]],o+16);u.set([lot>>5,(1<<(lot&31))>>>0,0,0],o+20);f.set([near,0,0,0],o+24);cam.push({c,R,U:Z,F})}));D.queue.writeBuffer(CB,0,U);
    const enc=D.createCommandEncoder();l.forEach((e,j)=>{const at=k=>(j*4+k)*256,eye=k=>see.camera(cam[j*4+k],1,1,SIZE);F4.forEach((_,k)=>{eye(k);look(enc,k,at(k),false,solid)});
      {const p=enc.beginComputePass();mark(p,at(0));p.setBindGroup(1,bS);go(p,pT,NI);if(near)go(p,pR,N);p.end()}
      // the lakes, over what is seen in them
      if(lakes.some(s=>F4.some((_,k)=>{eye(k);for(let n=0;n<s.nb;n++)if(see.ball(s.C[n*4],s.C[n*4+1],s.C[n*4+2],s.C[n*4+3]))return true}))){F4.forEach((_,k)=>{eye(k);look(enc,k,at(k),true,p=>draw(p,lakes))});const p=enc.beginComputePass();mark(p,at(0));p.end()}});
    D.queue.submit([enc.finish()]);await D.queue.onSubmittedWorkDone()}
  const eyes_=performance.now()-t0,tris=on/E.length;
  // from the suns, four at most. spots: the middles of the shadow maps. half, high: how much they show on either side of it, below: how far behind it, FAR: how far toward the sun depth is told apart
  const{spots,suns,half,high,below}=job,FAR=12000,Z_=1/(FAR+below),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};if(suns.length>4)throw new Error('more than four suns');
  for(let i=0;i<spots.length;i+=16){const l=spots.slice(i,i+16),U=new ArrayBuffer(256*64),f=new Float32Array(U),u=new Uint32Array(U),M=[];l.forEach((e,j)=>suns.forEach((L,k)=>{const Z=L.map(x=>-x),X=nrm(cross(Z,[0,0,1])),Y=cross(X,Z),d=v=>-dot(v,e),o=(j*4+k)*64,lot=Math.floor(e[3]/job.LOT),x=[...X.map(v=>v/half),d(X)/half],y=[...Y.map(v=>v/high),d(Y)/high];
      f.set(m4(x,y,[...L.map(v=>v*Z_),(d(L)+below)*Z_],[0,0,0,1]),o);u.set([lot>>5,(1<<(lot&31))>>>0,k,0],o+20);f.set([0,1,Z_,0],o+24);M[j*4+k]=m4(x,y,[...Z.map(v=>v/(2*below)),(d(Z)+below)/(2*below)],[0,0,0,1])}));D.queue.writeBuffer(CB,0,U);
    const enc=D.createCommandEncoder();l.forEach((e,j)=>{const at=k=>(j*4+k)*256;F4.forEach((_,k)=>{if(k<suns.length)see.light(M[j*4+k]);look(enc,k,at(k<suns.length?k:0),false,k<suns.length?p=>{solid(p);draw(p,lakes)}:()=>{})});
      const p=enc.beginComputePass();mark(p,at(0));p.setBindGroup(1,bS);suns.forEach((_,k)=>{p.setBindGroup(0,bC,[at(k)]);go(p,pC,NI)});p.end()});
    D.queue.submit([enc.finish()]);await D.queue.onSubmittedWorkDone()}
  const time=performance.now()-t0,rb=D.createBuffer({size:N*W*4,usage:B.COPY_DST|B.MAP_READ}),enc=D.createCommandEncoder();enc.copyBufferToBuffer(bits,0,rb,0,N*W*4);D.queue.submit([enc.finish()]);await rb.mapAsync(1);{const all=rb.getMappedRange();for(let i=0;i<all.byteLength;i+=1<<23)await fetch('/put/bits.bin?'+i,{method:'POST',body:all.slice(i,Math.min(all.byteLength,i+(1<<23)))})}
  return{N,W,parts,seconds:time/1e3,eyes:eyes_/1e3,triangles:tris,bad}}
