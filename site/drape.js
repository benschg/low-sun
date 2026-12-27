// STOPPED HALFWAY, only with ?cloth=1. It runs: 0.04 ms a rider on an M1 Pro, hem and sleeves swing by 2 to 8 cm. Not done: nobody has looked at it in motion, laying the net takes 0.7 s at the start, and it is tied to the shirt of this figure (free, below).
// The shirt of the new rider as cloth that moves, on the graphics card: a coarse net of about 800 points spread over it carries the stored fine folds (own.js, wear.js). The stored folds say where the cloth comes to rest in this posture, in a steady wind; what the net adds is what no stored fold has: it lags behind when he moves, swings out when he brakes or turns, flutters in the wind of the ride, and slumps after him in a fall.
// Every point of the net knows how far it is from where the stored folds would have it, in the axes of the world. It is pulled back there, hard on the shoulders and softly at the hem, keeps its distance from its neighbours, and cannot go into him. The fine points take the way of the eight net points nearest to them. What comes out is where his points are, before the normals are worked out.
// One step a picture, seven small jobs on the card for each rider.
export const POINTS=800;const K=8,ROW=2+K,GIVE=6,{hypot,min,max,exp}=Math,sst=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// how freely the shirt hangs at a place of the rider at rest: 0 on the shoulders, 1 at the hem, a little less at the ends of the sleeves
export const free=(x,y,z)=>{const a=Math.abs(x),al=(a-.198)*.6566-(z-1.387)*.7542;return max(a<.24?sst(1.30,.86,z):0,a>.2&&z>1.1?.62*sst(.04,.19,al):0)};
// the net, laid out once: P: his points at rest, T: triangles, n: how many points the shirt has
export const lay=(P,T,n,count=POINTS)=>{
  // steps along the cloth and not through the air, or the sleeve would hang on the side of the chest: the fine net as a graph
  const near=Array.from({length:n},()=>[]);for(let t=0;t<T.length;t+=3)if(T[t]<n)for(let k=0;k<3;k++){const a=T[t+k],b=T[t+(k+1)%3];near[a].push(b);near[b].push(a)}const len=(a,b)=>hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]);
  // each new point goes where the cloth is farthest from all those before it
  const far=new Float32Array(n).fill(1e9),at=[];const spread=s=>{far[s]=0;let q=[s];while(q.length){const o=[];for(const a of q)for(const b of near[a]){const d=far[a]+len(a,b);if(d<far[b]-1e-6){far[b]=d;o.push(b)}}q=o}};let next=0;for(let k=0;k<n;k++)if(!near[k].length)far[k]=0;while(at.length<count){at.push(next);spread(next);let m=0;for(let i=0;i<n;i++)if(far[i]>m){m=far[i];next=i}if(m<=0)break}
  // for every fine point the net points nearest to it along the cloth
  const R=.16,best=Array.from({length:n},()=>[]);at.forEach((s,j)=>{const d=new Map([[s,0]]);let q=[s];while(q.length){const o=new Set();for(const a of q)for(const b of near[a]){const e=d.get(a)+len(a,b);if(e<R&&e<(d.get(b)??1e9)-1e-6){d.set(b,e);o.add(b)}}q=[...o]}for(const[i,e]of d){const l=best[i];if(l.length<=K)l.push([e,j]);else{let w=0;for(let k=1;k<l.length;k++)if(l[k][0]>l[w][0])w=k;if(e<l[w][0])l[w]=[e,j]}}});for(const l of best)l.sort((a,b)=>a[0]-b[0]);
  const net=new Uint32Array(at.length*ROW),f=new Float32Array(net.buffer);at.forEach((s,j)=>{net[j*ROW]=s;f[j*ROW+1]=free(P[s*3],P[s*3+1],P[s*3+2]);const l=best[s].filter(q=>q[1]!==j).slice(0,K);for(let k=0;k<K;k++)net[j*ROW+2+k]=l[k]?l[k][1]:j});
  const give=new Uint32Array(n*GIVE);for(let i=0;i<n;i++){const l=best[i],r=l.length>K?l[K][0]:R,w=l.slice(0,K).map(q=>max(0,1-(q[0]/r)**2)**2),s=w.reduce((a,b)=>a+b,0)||1;for(let k=0;k<K;k++){give[i*GIVE+(k>>1)]|=(l[k]?.[1]??0)<<(k&1)*16;give[i*GIVE+4+(k>>2)]|=Math.round((w[k]||0)/s*255)<<(k&3)*8}}
  return{n:at.length,net,give,fine:n}};
const CODE=/*wgsl*/`
struct S{x:vec4f,y:vec4f,z:vec4f,push:vec4f,pull:vec4f,wind:vec4f,floor:vec4f,k:vec4f};
@group(0) @binding(0) var<uniform> s:S;@group(0) @binding(1) var<storage,read> net:array<u32>;@group(0) @binding(2) var<storage,read_write> st:array<vec4f>;@group(0) @binding(3) var<storage,read_write> pos:array<vec4f>;@group(0) @binding(4) var<storage,read> nor:array<vec4f>;@group(0) @binding(5) var<storage,read> give_:array<u32>;
const N=NUMu;const W=${ROW}u;override A=1u;override B=2u; // st: how far each point is from its place, twice more for the steps in between, its place, the way out of him there, its speed, the speed of its place
fn world(p:vec3f)->vec3f{return s.x.xyz*p.x+s.y.xyz*p.y+s.z.xyz*p.z;}
fn h3(p:vec3f)->f32{var q=fract(p*vec3f(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
fn vn(p:vec3f)->f32{let i=floor(p);let f=fract(p);let u=f*f*(3.-2.*f);let o=vec2f(0.,1.);return mix(mix(mix(h3(i+o.xxx),h3(i+o.yxx),u.x),mix(h3(i+o.xyx),h3(i+o.yyx),u.x),u.y),mix(mix(h3(i+o.xxy),h3(i+o.yxy),u.x),mix(h3(i+o.xyy),h3(i+o.yyy),u.x),u.y),u.z)*2.-1.;}
@compute @workgroup_size(64) fn take(@builtin(global_invocation_id) g:vec3u){let i=g.x;if(i>=N){return;}let v=net[i*W];let f=bitcast<f32>(net[i*W+1u]);let T=world(pos[v].xyz);let m=world(nor[v].xyz);let l=length(m);let n=select(vec3f(0.),m/max(l,1e-6),l>.5);let dt=s.k.x;
 if(s.push.w>.5){st[i]=vec4f(0.);st[N+i]=vec4f(0.);st[3u*N+i]=vec4f(T,f);st[4u*N+i]=vec4f(n,0.);st[5u*N+i]=vec4f(0.);st[6u*N+i]=vec4f(0.);return;}
 let u=st[i].xyz;let go=(T-st[3u*N+i].xyz)/dt;let w0=6.2832*mix(10.,2.3,sqrt(f));let k=w0*w0;let c=2.*mix(.9,.22,f)*w0;
 // the wind: whirls that run along the cloth, pushing in and out, stronger and weaker in gusts
 let t=s.k.y;let q=T-s.wind.xyz*t*2.1;let gust=.65+.55*vn(vec3f(t*1.3,s.k.z,2.));let whirl=vn(q*vec3f(5.2)+vec3f(0.,0.,t*2.3))+.55*vn(q*vec3f(11.)+vec3f(t*3.1,7.,0.));
 let a=s.pull.xyz+n*(whirl*gust*s.wind.w*f);
 var w=st[5u*N+i].xyz+s.push.xyz-go;w=(w+dt*(a-k*u))/(1.+dt*c+dt*dt*k);
 st[N+i]=vec4f(u+w*dt,0.);st[3u*N+i]=vec4f(T,f);st[4u*N+i]=vec4f(n,0.);st[6u*N+i]=vec4f(go,0.);}
@compute @workgroup_size(64) fn hold(@builtin(global_invocation_id) g:vec3u){let i=g.x;if(i>=N){return;}var u=st[A*N+i].xyz;let T=st[3u*N+i];let f=T.w;let n=st[4u*N+i].xyz;var d=vec3f(0.);var mean=vec3f(0.);
 for(var k=0u;k<${K}u;k++){let j=net[i*W+2u+k];let uj=st[A*N+j].xyz;let e=T.xyz-st[3u*N+j].xyz;let L=length(e);let q=e+u-uj;let l=max(length(q),1e-5);d-=q/l*(l-clamp(l,L*.94,L*1.02))*.5;mean+=uj;}
 u+=d*(1.6/${K}.);u=mix(u,mean/${K}.,.14);
 // not into him: as far as the cloth stands off him here. nor farther than it can reach
 let into=dot(u,n)+mix(.0012,.012,f);u-=n*min(into,0.);let reach=mix(.004,.085,f);let l=length(u);u*=min(1.,reach/max(l,1e-5));
 if(s.floor.w>-1e8){let z=dot(T.xyz+u,s.floor.xyz)-s.floor.w;u-=s.floor.xyz*min(z,0.);}st[B*N+i]=vec4f(u,0.);}
@compute @workgroup_size(64) fn end(@builtin(global_invocation_id) g:vec3u){let i=g.x;if(i>=N){return;}let u=st[N+i].xyz;let go=st[6u*N+i].xyz;if(s.push.w<.5){var w=(u-st[i].xyz)/s.k.x;w*=min(1.,4./max(length(w),1e-5));st[5u*N+i]=vec4f(go+w,0.);}st[i]=vec4f(u,0.);}
@compute @workgroup_size(64) fn give(@builtin(global_invocation_id) g:vec3u){let i=g.x;if(i>=FINEu){return;}var u=vec3f(0.);for(var k=0u;k<${K}u;k++){let j=(give_[i*${GIVE}u+k/2u]>>((k%2u)*16u))&65535u;let w=f32((give_[i*${GIVE}u+4u+k/4u]>>((k%4u)*8u))&255u)/255.;u+=st[j].xyz*w;}
 pos[i]=vec4f(pos[i].xyz+vec3f(dot(u,s.x.xyz),dot(u,s.y.xyz),dot(u,s.z.xyz)),pos[i].w);}`;
const G=9.81,U=32;
// the nets of all riders in full. skins: for each of them the buffers pos (two, in turn) and nor
export class Drape{
  constructor(D,net,skins){this.D=D;this.net=net;const ST=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST,put=a=>{const b=D.createBuffer({size:a.byteLength,usage:ST});D.queue.writeBuffer(b,0,a);return b},vis=GPUShaderStage.COMPUTE,l=D.createBindGroupLayout({entries:['uniform','read-only-storage','storage','storage','read-only-storage','read-only-storage'].map((type,binding)=>({binding,visibility:vis,buffer:{type}}))}),layout=D.createPipelineLayout({bindGroupLayouts:[l]}),module=D.createShaderModule({code:CODE.replaceAll('NUMu',net.n+'u').replaceAll('FINEu',net.fine+'u')}),p=(entryPoint,constants)=>D.createComputePipelineAsync({layout,compute:{module,entryPoint,constants}});
    const a=put(net.net),b=put(net.give);this.of=skins.map(({pos,nor},i)=>{const u=D.createBuffer({size:U*4,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),st=D.createBuffer({size:net.n*7*16,usage:ST|GPUBufferUsage.COPY_SRC});return{u,st,f:new Float32Array(U),t:-1,seed:i*17.3,groups:pos.map(q=>D.createBindGroup({layout:l,entries:[u,a,st,q,nor,b].map((buffer,binding)=>({binding,resource:{buffer}}))}))}});
    this.ready=Promise.all([p('take'),p('hold',{A:1,B:2}),p('hold',{A:2,B:1}),p('end'),p('give')]).then(q=>{[this.take,this.ab,this.ba,this.end,this.give]=q;this.on=true})}
  // what this rider's net feels in this picture. v: the view of his ride
  feel(nr,v){const q=this.of[nr],f=q.f,m=v.r.m,t=v.t||0,gap=t-q.t,fallen=!!v.fall,jump=!(gap>=0&&gap<.25)||q.t<0,dt=min(1/25,gap);q.still=!jump&&gap<1e-5;if(q.still)return this.turn(q,m);
    const W=fallen?[0,0,0]:v.r.f.map(x=>x*v.v),d=jump?[0,0,0]:W.map((x,i)=>q.W[i]-x);if(!jump&&fallen===q.fallen){const l=hypot(...d),most=30*dt;if(l>most)for(let i=0;i<3;i++)d[i]*=most/l}q.W=W;q.t=t;q.fallen=fallen;
    this.turn(q,m,1);f.set(d,12);f[15]=jump?1:0;/* the stored folds hang as if he stood upright: what his lean changes. those for a fall hang nowhere yet */const up=[m[8],m[9],m[10]];for(let i=0;i<3;i++)f[16+i]=G*(fallen?-(i===2):up[i]-(i===2));f[19]=0;
    const V=v.v,o=v.r.f;f.set([-o[0],-o[1],-o[2],fallen?6:46*min(1.5,(max(0,V-3)/20)**1.6)],20);const g=v.fall?.sim?.N?.hl?.g;const n=g?.n;if(n){f.set([n[0],n[1],n[2]],24);const P=v.fall.P,x=P[0]-m[12],y=P[1]-m[13],z=g.z-m[14];f[27]=n[0]*x+n[1]*y+n[2]*z+.006}else f[27]=-1e9;
    f.set([dt,t%600,q.seed,0],28);this.D.queue.writeBuffer(q.u,0,f)}
  turn(q,m,no){const f=q.f;f.set([m[0],m[1],m[2],0,m[4],m[5],m[6],0,m[8],m[9],m[10],0]);if(!no)this.D.queue.writeBuffer(q.u,0,f)}
  // k: the compute pass, after his points have been moved by his bones and before their normals
  run(k,nr,flip){const q=this.of[nr],n=Math.ceil(this.net.n/64);if(!this.on||q.t<0)return;k.setBindGroup(0,q.groups[flip]);if(!q.still)for(const p of[this.take,this.ab,this.ba,this.ab,this.ba,this.end]){k.setPipeline(p);k.dispatchWorkgroups(n)}k.setPipeline(this.give);k.dispatchWorkgroups(Math.ceil(this.net.fine/64))}
}
