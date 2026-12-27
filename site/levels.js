// Many riders at once: the plainer levels of our own rider (L1, L2, L3), all of one level drawn in one call, whatever their build, their looks and how they move. How to use it stands in rider/LEVELS.md, what the levels are made of in rider/levels.mjs.
// Nothing here is loaded unless ?crowd is in the address.
export const MOST=32,BONES=64;const LOOKS=8,ROW=88,DIR='assets/own/';   // ROW: how many numbers one rider takes in the list the shaders read
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},lum=(a,o)=>a[o]*.2126+a[o+1]*.7152+a[o+2]*.0722;
// what everything else on the road has to know: the shade of the crowd lies on it. put into the text of the shaders for rider and world
export const shaded=c=>{const put=(a,b)=>{if(!c.includes(a))throw new Error('levels.js: not in the shader: '+a);c=c.replace(a,()=>b)};if(!c.includes('fn shadowR('))return c;put('fn shadowR(P:vec3f','fn shadowR0(P:vec3f');
  put('// sun on the still world:',`struct Crowd{m:mat4x4f,i:vec4f}; // the light's view of all of them, then: metres across a dot of the map, how deep the map is, how near it may lie, whether there is anybody
@group(0) @binding(20) var<uniform> CR:Crowd;@group(0) @binding(21) var shC:texture_depth_2d;
fn shadowC(P:vec3f,N:vec3f,px:vec2f)->f32{if(CR.i.w<.5){return 1.;}let q=CR.m*vec4f(P+N*(.006+.022*(1.-sat(dot(N,F.sun.xyz)))),1.);if(any(abs(q.xy)>vec2f(.995))||q.z>1.||q.z<0.){return 1.;}let uv=q.xy*vec2f(.5,-.5)+.5;let R=rot2(noiseT(px)*6.283);
 // where the four corners round it see nothing in the way, nothing is
 var s=0.;for(var i=0;i<6;i++){s+=textureSampleCompareLevel(shC,sC,uv+R*PD[i*2]*CR.i.xy,q.z-CR.i.z);}return s/6.;}
fn shadowR(P:vec3f,N:vec3f,px:vec2f)->vec2f{let a=shadowR0(P,N,px);return vec2f(a.x*shadowC(P,N,px+vec2f(11.,29.)),a.y);}
// sun on the still world:`);return c};
// the full rider goes and comes by dots as well: F.free[1].z says which share of him is missing
export const fading=c=>c.replace('let gone_=','let gone_=noiseT(o.p.xy+vec2f(5.,31.))<F.free[1].z||');
const HEAD=/*wgsl*/`
struct Lv{at:array<vec4u,2>,sh:array<vec4u,2>,n:vec4u}; // where in the file things stand: bones, weights, rest, uv; info; both postures of each build
struct One{m:mat4x4f,mP:mat4x4f,prb:array<vec4f,12>,a:vec4f,b:vec4f}; // a: how upright he is, share of him that is drawn, how fast he goes, his own time. b: build, looks, brightness of his shirt, how much of the dark under him is ours to draw
@group(1) @binding(0) var<uniform> L_:Lv;@group(1) @binding(1) var<storage,read> geo:array<u32>;@group(1) @binding(2) var<storage,read> crew:array<One>;@group(1) @binding(3) var<storage,read> bon:array<vec4f>;@group(1) @binding(4) var<storage,read> who:array<u32>;@group(1) @binding(5) var pic:texture_2d_array<f32>;
fn rq(q:vec4f,v:vec3f)->vec3f{return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
struct Pt{p:vec3f,n:vec3f,o:f32,uv:vec2f,id:u32,pp:vec3f};
fn shape(b:u32,w:u32,i:u32)->mat2x4f{let o=select(L_.sh[1][b],L_.sh[0][b],w==0u)+i*3u;let a=geo[o];let c=geo[o+1u];let d=geo[o+2u];let n=unpack4x8snorm(d);return mat2x4f(vec4f(vec3f(f32(a&65535u),f32(a>>16u),f32(c&65535u))*STEP+LOW,f32(d>>24u)/255.),vec4f(n.xyz,0.));}
fn dq(at:u32,bi:vec4u,bw:vec4f)->mat2x4f{let q0=bon[at+bi.x*2u];var r=q0*bw.x;var d=bon[at+bi.x*2u+1u]*bw.x;for(var k=1u;k<4u;k++){if(bw[k]==0.){break;}let q=bon[at+bi[k]*2u];let w=select(-bw[k],bw[k],dot(q,q0)>=0.);r+=q*w;d+=bon[at+bi[k]*2u+1u]*w;}let l=1./length(r);r*=l;d*=l;d-=r*dot(r,d);return mat2x4f(r,d);}
fn put(D:mat2x4f,v:vec3f)->vec3f{let r=D[0];let d=D[1];return rq(r,v)+2.*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz));}
// one point of rider k: the shape of his build between bent down and upright, a little flutter where cloth hangs free, then his bones
fn point(i:u32,k:u32,both:bool)->Pt{let R=&crew[k];let b=u32((*R).b.x+.5);let s=(*R).a.x;var A=shape(b,0u,i);if(s>.001){let B=shape(b,1u,i);A=A*(1.-s)+B*s;}var o:Pt;let inf=geo[L_.at[1].x+i];let h=f32(inf&255u)/255.;var v=A[0].xyz;var n=normalize(A[1].xyz);
 if(h>0.){let t=(*R).a.w*(5.+.55*(*R).a.z);let g=h*h*sat((*R).a.z/20.)*.011;let x=v.z*21.+v.x*13.;v+=n*g*(sin(x+t*3.1)+.6*sin(x*1.7-v.x*31.+t*4.7));n=normalize(n+vec3f(.25,0.,.9)*g*18.*(cos(x+t*3.1)+cos(x*1.7-v.x*31.+t*4.7)));}
 let bi=unpack4xU8(geo[L_.at[0].x+i]);let bw=unpack4x8unorm(geo[L_.at[0].y+i]);let D=dq(k*${BONES*4}u,bi,bw);o.p=put(D,v);o.n=rq(D[0],n);o.o=A[0].w;let u=geo[L_.at[0].w+i];o.uv=vec2f(f32(u&65535u),f32(u>>16u))/65535.;o.id=(inf>>8u)&255u;o.pp=o.p;if(both){o.pp=put(dq(k*${BONES*4}u+${BONES*2}u,bi,bw),v);}return o;}
`;
const DRAW=/*wgsl*/`
@vertex fn vsS(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->@builtin(position) vec4f{let k=who[j];let q=point(i,k,false);return CR.m*(crew[k].m*vec4f(q.p-q.n*.002,1.));}
struct VL{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) o:f32,@location(4) @interpolate(flat) k:vec2u,@location(5) c:vec4f,@location(6) q:vec4f};
override LEVEL:u32=1u;
@vertex fn vs(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->VL{let k=who[j]&255u;let q=point(i,k,LEVEL==1u);var o:VL;let P=crew[k].m*vec4f(q.p,1.);o.p=F.vp*P;o.w=P.xyz;o.n=(crew[k].m*vec4f(q.n,0.)).xyz;o.uv=q.uv;o.o=q.o;o.k=vec2u(who[j],q.id);o.c=F.vpN*P;o.q=F.vpP*(crew[k].mP*vec4f(q.pp,1.));let bk=select(0.,.02,q.id==12u||q.id==11u);o.p.z*=o.p.w/(o.p.w+bk);return o;}
struct FO{@location(0) c:vec4f,@location(1) v:vec4f};
// the soft light at rider k (softAt in light.js), as soft() and lit() in shaders.js read it for the four full riders
fn softK(k:u32,P:vec3f,n:vec3f)->vec3f{let A=&crew[k].prb;let q=n*n;let x=select(1u,0u,n.x>0.);let y=select(3u,2u,n.y>0.);let z=select(5u,4u,n.z>0.);let h=sat((P.z-(*A)[0].w)*(*A)[1].w);return mix((*A)[x].rgb*q.x+(*A)[y].rgb*q.y+(*A)[z].rgb*q.z,(*A)[x+6u].rgb*q.x+(*A)[y+6u].rgb*q.y+(*A)[z+6u].rgb*q.z,h);}
fn deepK(k:u32)->f32{return smoothstep(GLOOM,.060,crew[k].prb[3].w);}
fn litK(k:u32,P:vec3f,n:vec3f)->vec3f{let e=softK(k,P,n)+crew[k].prb[11].rgb*vec3f(1.15,1.,.8)*1.5*pow(sat(.62-.62*n.z),1.5);let l=dot(e,vec3f(.2126,.7152,.0722));let warm=smoothstep(-.05,.35,(e.r-e.b)/max(e.r,1e-5));return mix(e,l*vec3f(1.10,.955,1.),mix(.42,0.,warm))*mix(clamp(pow(l/max(crew[k].prb[3].w,1e-5),1.15),.42,2.0),1.,.7*deepK(k));}
const Y=vec3f(.2126,.7152,.0722);
// the same light as on the full rider (RIDER in shaders.js), without weave, creases and fuzz
@fragment fn fs(o:VL,@builtin(front_facing) ff:bool)->FO{let k=o.k.x&255u;let id=o.k.y;let R=&crew[k];let j=noiseT(o.p.xy+vec2f(5.,31.));let share=select((*R).a.y,1.-(*R).a.y,((o.k.x>>8u)&1u)==1u);
 let t=textureSampleGrad(pic,sW,o.uv,u32((*R).b.y+.5),dpdx(o.uv)*F.cF.w,dpdy(o.uv)*F.cF.w);if(select(j>=share,j<1.-share,(o.k.x>>9u)==1u)){discard;}
 let V=normalize(F.cam.xyz-o.w);var N=normalize(o.n);let inside=!ff&&id==0u;if(dot(N,V)<0.&&id<2u&&!ff){N=-N;}let cloth=id<2u||id==11u;let shirt=id==0u;let skin=id==5u;
 var alb=t.rgb;let rough=t.a;var f0=vec3f(select(.03,.04,id==4u||id==6u||id==8u));if(shirt){alb=alb*(*R).b.z;}let visor=id==4u&&rough<.2;if(visor){f0=vec3f(.115,.070,.028);}if(id==7u){f0=vec3f(.33);}
 let L=F.sun.xyz;let E=F.sunE.rgb;let nv=max(dot(N,V),.02);let nl=dot(N,L);near_(F.brd.x,j);var sw=shadowW(o.w,N,noiseT(o.p.xy),select(2,6,LEVEL==1u),1.);var sr=1.;if(sw>.004){if(LEVEL==1u){sr=shadowR(o.w,N,o.p.xy).x;}else{sr=shadowC(o.w,N,o.p.xy);}}let vis=sw*sr;
 var dif=vec3f(sat(nl)*smoothstep(0.,.16,nl)*vis);if(skin){let w=vec3f(.085,.036,.020);let x=clamp((vec3f(nl)+w)/(1.+w),vec3f(0.),vec3f(1.));dif=x*x*(1.+w)*vis;dif*=vec3f(1.)-.38*sat(dif.g);}
 else if(cloth){let w=select(.05,.12,shirt);let x=sat((nl+w)/(1.+w));dif=vec3f(pow(x,select(1.35,1.45,shirt))*(1.+w)*.93*vis);dif*=vec3f(1.)-select(vec3f(.46,.40,.34),vec3f(.22),shirt)*sat(dif.g);if(inside){dif*=.62;}}
 var c=alb/PI*E*dif;c+=sunSpec(N,V,L,rough,f0)*E*vis*select(1.,select(1.,.62,skin)*(1.-.85*sat(dot(-V,L)*1.3)),cloth||skin)*select(1.,.22,id==6u);
 let bk=pow(sat(.5-.5*dot(V,L)),2.);if(id<=5u&&bk*sw>.002){let e=1.-nv;let e4=e*e*e*e;let g=select(select(vec3f(.018,.011,.007),vec3f(.024,.023,.021),id==1u),alb*.122,shirt);let fz=select(select(vec3f(.62,.59,.56),alb*3.1,shirt),vec3f(2.0,1.04,.54)*.8,skin);c+=(g*pow(e,select(3.,2.,shirt))*sat(nl*.72+.34)*select(1.,0.,id==4u)+fz*select(.05,.015,id<2u)*e4*smoothstep(-.5,.1,nl)*bk*3.)*E*bk*vis;}
 if(shirt&&nl<.12&&sw>0.){c+=alb*.14/PI*E*sat(-nl*.9+.1)*.05*sw;}
 // soft light
 let open=sat(o.o);var e0=litK(k,o.w,N);if(shirt){e0=mix(e0,softK(k,o.w,N),.65*sw);}let up=softK(k,o.w,vec3f(0.,0.,1.));let dp=deepK(k)*(1.-sw);
 let P_=&crew[k].prb;let gx=dot((*P_)[0].rgb,Y)-dot((*P_)[1].rgb,Y);let gy=dot((*P_)[2].rgb,Y)-dot((*P_)[3].rgb,Y);let gz=max(dot((*P_)[4].rgb,Y),1e-4);let gh=length(vec2f(gx,gy));let key=normalize(vec3f(gx,gy,max(gz*.8,gh*.55)));
 var oc=mix(select(mix(.18,.45,sw),.78,id==1u||id==2u),mix(1.6,1.42,sw),sat(dot(N,key)*.62+.38)*.86);oc=mix(oc,max(oc,1.15),.6*dp);
 let a0=max(open,select(select(select(.05,.10,cloth),.16,skin),select(.12,.18,ff),shirt));let am=mix(a0*.86,min(a0,.86),.7)*oc;let mb=max(vec3f(am),((am*(2.0404*alb-.3324)-(4.7951*alb-.6417))*am+(2.7552*alb+.6903))*am);var amb=e0*mb;
 if(skin){amb=mix(amb,dot(amb,Y)*vec3f(1.21,.97,.69),.55)*1.42;}amb*=1.+dp*select(select(.30,.45,skin),1.5,id==1u||id==2u);
 let ag=pow(sat(dot(-V,L)*1.15),2.);let u0=dot(up,Y);let x=dot(amb,Y)/max(u0,1e-6);amb*=1.+ag*select(select(3.2,3.0,shirt),5.6,id==1u||id==2u)/(1.+6.*x*x);let sh=dot(normalize(L.xy),N.xy);amb=mix(amb,dot(amb,Y)*vec3f(.90,1.,1.20),ag*.75*sat(-sh*1.4+.1)*select(1.,.35,skin));let gl=sat(sh*.62+.55);amb+=u0*vec3f(1.45,1.04,.60)*5.5*ag*gl*gl*gl*(.75-.25*N.z)*mix(.2,1.,sw)*mix(.35,1.,am);
 if(sw<.99&&id<6u){let fw=normalize(vec3f(-V.xy,-.10*length(V.xy)));let q=sat(dot(N,fw)*.60+.42);amb+=env(fw,2)*vec3f(1.12,1.,.80)*1.8*q*q*(1.-sw)*mix(.3,1.,am);}
 if(inside){amb*=vec3f(.54,.48,.41);}c+=alb*amb;
 let rf=reflect(-V,N);let so=sat(open*1.15+.05);if(id==4u&&rough<.45){let f=.10+.90*pow(1.-nv,5.);c=c*(1.-f)+env(rf,1)*f*so+sunSpec(N,V,L,.13,vec3f(.04))*E*vis;}c+=envR(rf,rough)*envB(f0,rough,nv)*so*select(select(1.,.4,cloth),.22,id==6u);
 var fo:FO;fo.c=vec4f(fog(c,o.w),1.);let a=o.c.xy/o.c.w;let b=o.q.xy/o.q.w;fo.v=vec4f((a-b)*vec2f(.5,-.5),.985,0.);if(F.dbg.x==1.){fo.c=vec4f(vec3f(open),1.);}if(F.dbg.x==2.){fo.c=vec4f(N*.5+.5,1.);}if(F.dbg.x==7.){fo.c=vec4f(alb,1.);}return fo;}
// under each of them the road is dark: where the wheels stand, under the board, and wide and faint under the whole of him
struct VP{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) s:f32};
@vertex fn vsP(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->VP{let k=who[j]&255u;let q=vec2f(f32(i&1u),f32(i>>1u))*2.-1.;let b=bon[k*${BONES*4}u+DECK*2u];let d=bon[k*${BONES*4}u+DECK*2u+1u];let r=vec3f(q*vec2f(.62,1.02),-.1165);let P=crew[k].m*vec4f(put(mat2x4f(b,d),r),1.);var o:VP;o.p=F.vp*P;o.p.z*=o.p.w/(o.p.w-.006);o.q=r.xy;o.s=crew[k].b.w;return o;}
@fragment fn fsP(o:VP)->FO{let b=edge2(o.q.x,.09,.115)*edge2(o.q.y,.09,.44);let w=abs(vec2f(abs(o.q.x)-.09,abs(o.q.y)-.335));let t=exp(-dot(w,w)/.0005);let e=1.-smoothstep(.35,1.,length(o.q/vec2f(.62,1.02)));let v=mix(1.,(1.-.38*b)*(1.-.60*t)*(1.-.10*e*e),o.s*e);var fo:FO;fo.c=vec4f(vec3f(v),1.);return fo;}
`;
// the picture a level carries: the materials of the full rider (own.js), looked at place by place and written down once for each set of looks
const BAKE=/*wgsl*/`
struct Lv{at:array<vec4u,2>,sh:array<vec4u,2>,n:vec4u};@group(2) @binding(0) var<uniform> L_:Lv;@group(2) @binding(1) var<storage,read> geo:array<u32>;
struct BO{@builtin(position) p:vec4f,@location(0) r:vec3f,@location(1) @interpolate(flat) id:u32};
@vertex fn vsB(@builtin(vertex_index) i:u32)->BO{let u=geo[L_.at[0].w+i];let a=geo[L_.at[0].z+i*2u];let b=geo[L_.at[0].z+i*2u+1u];var o:BO;let uv=vec2f(f32(u&65535u),f32(u>>16u))/65535.;o.p=vec4f(uv*vec2f(2.,-2.)+vec2f(-1.,1.),.5,1.);o.r=vec3f(f32(a&65535u),f32(a>>16u),f32(b&65535u))*STEP+LOW;o.id=b>>16u;return o;}
@fragment fn fsB(b:BO)->@location(0) vec4f{var o:VO;o.r=b.r;o.id=b.id;let x=dpdx(b.r);let y=dpdy(b.r);var N=normalize(cross(y,x)+vec3f(0.,0.,1e-12));o.n=N;
 // a board of few triangles cuts through its own thickness, and wood would show where the grip lies: what faces up counts as the top of it, what faces down as its underside
 if(b.id==6u&&abs(N.z)>.6){let top=.0095*pow(clamp(abs(b.r.x)/.12,0.,1.),2.2)*(1.-.3*pow(abs(b.r.y)/.47,6.));o.r.z=select(top-.0120,top,top-b.r.z<.0055);}
 o.w=b.r;o.l=vec4f(N,1.);dX=x;dY=y;let px=max(length(x),length(y));let m=material(o,&N,px*.7);return vec4f(clamp(m.alb*m.occ,vec3f(0.),vec3f(1.)),clamp(m.rough,.06,1.));}
`,FILL=/*wgsl*/`
@group(0) @binding(0) var t:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.,0.,1.);}
// what nothing was written on takes the colour nearest to it, so that no edge shows when it is seen small
@fragment fn wide(@builtin(position) p:vec4f)->@location(0) vec4f{let q=vec2i(p.xy);let c=textureLoad(t,q,0);if(c.a>.02){return c;}let d=vec2i(textureDimensions(t));var b=99.;var o=vec4f(0.);for(var y=-3;y<4;y++){for(var x=-3;x<4;x++){let e=q+vec2i(x,y);if(any(e<vec2i(0))||any(e>=d)){continue;}let v=textureLoad(t,e,0);let r=f32(x*x+y*y);if(v.a>.02&&r<b){b=r;o=v;}}}return o;}
@fragment fn small(@builtin(position) p:vec4f)->@location(0) vec4f{let q=vec2i(p.xy)*2;var s=vec4f(0.);var n=0.;for(var i=0;i<4;i++){let v=textureLoad(t,q+vec2i(i&1,i>>1),0);if(v.a>.02){s+=v;n+=1.;}}return s/max(n,1.);}`;
export class Riders{
  // load(name): fetches a file below assets/own as bytes. builds: which of them are wanted, all if left out. common: the text all shaders share, already through shaded(), rider: that of the full one. bgl: group 0 of the picture, cgl: a shorter one with only what the levels need, frame(buffer): makes a group for bgl with other numbers in it, FN: how many bytes those are. ds, hdr: depth and colour as the picture takes them
  constructor(D,SZ=2048){const BU=GPUBufferUsage;this.D=D;this.SZ=SZ;this.cr=D.createBuffer({size:80,usage:BU.UNIFORM|BU.COPY_DST});this.map=D.createTexture({size:[SZ,SZ],format:'depth32float',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});this.mapV=this.map.createView();this.list=[];this.lists=[];this.n=0}
  // what the shaders of everything else need of them, as entries of group 0
  static layout(visibility){return[{binding:20,visibility,buffer:{}},{binding:21,visibility,texture:{sampleType:'depth'}}]}
  entries(){return[{binding:20,resource:{buffer:this.cr}},{binding:21,resource:this.mapV}]}
  async make(o){const J=JSON.parse(new TextDecoder().decode(await o.load('levels.json'))),want=o.builds||J.builds,files=await Promise.all(J.builds.map(b=>b==='strong'?o.load('levels.bin'):want.includes(b)?o.load(b+'_levels.bin'):null));await this.build(o,J,files);return this}
  async build(o,J,files){const{D,SZ}=this,BU=GPUBufferUsage,at=[],n=files.reduce((s,f,i)=>(at[i]=f?s:at[0],s+(f?f.byteLength:0)),0),geo=D.createBuffer({size:n,usage:BU.STORAGE|BU.INDEX|BU.COPY_DST});files.forEach((f,i)=>f&&D.queue.writeBuffer(geo,at[i],f));this.o=o;this.J=J;this.geo=geo;
    this.bytes={file:n,graphics:n};const S=GPUShaderStage,VF=S.VERTEX|S.FRAGMENT,ro={type:'read-only-storage'},add=(size,usage)=>{this.bytes.graphics+=size;return D.createBuffer({size,usage:usage|BU.COPY_DST})};
    this.fR=new Float32Array(MOST*ROW);this.rows=add(this.fR.byteLength,BU.STORAGE);this.fB_=new Float32Array(MOST*BONES*16);this.bones=add(this.fB_.byteLength,BU.STORAGE);this.fW=new Uint32Array(MOST*2*7);this.whos=add(this.fW.byteLength,BU.STORAGE);this.fC=new Float32Array(20);
    const consts=`const STEP=${J.step};const LOW=vec3f(${J.lo.map(x=>x.toFixed(4))});const DECK=${J.bones.indexOf('deck')}u;`,mod=(code,label)=>D.createShaderModule({code,label}),M=mod(o.common+consts+HEAD+DRAW,'levels'),lgl=this.lgl=D.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}},...[1,2,3,4].map(binding=>({binding,visibility:VF,buffer:ro})),{binding:5,visibility:S.FRAGMENT,texture:{viewDimension:'2d-array'}}]}),pl=(...l)=>D.createPipelineLayout({bindGroupLayouts:l});
    // the light's view of the crowd: one map for all of them
    this.bytes.graphics+=SZ*SZ*4;
    const sgl=D.createBindGroupLayout({entries:[{binding:20,visibility:VF,buffer:{}}]});this.sbg=D.createBindGroup({layout:sgl,entries:[{binding:20,resource:{buffer:this.cr}}]});const jobs=[],P=this.P={},ren=(k,d)=>jobs.push(D.createRenderPipelineAsync({primitive:{topology:'triangle-list'},...d}).then(p=>P[k]=p));
    for(const l of[1,2,3])ren('draw'+l,{layout:pl(o.cgl,lgl),vertex:{module:M,entryPoint:'vs',constants:{LEVEL:l}},fragment:{module:M,entryPoint:'fs',constants:{LEVEL:l},targets:[{format:o.hdr},{format:o.hdr}]},depthStencil:o.ds()});
    ren('shade',{layout:pl(sgl,lgl),vertex:{module:M,entryPoint:'vsS'},depthStencil:{format:'depth32float',depthCompare:'less',depthWriteEnabled:true,depthBias:2,depthBiasSlopeScale:2}});
    ren('patch',{layout:pl(o.cgl,lgl),vertex:{module:M,entryPoint:'vsP'},primitive:{topology:'triangle-strip'},fragment:{module:M,entryPoint:'fsP',targets:[{format:o.hdr,blend:{color:{srcFactor:'zero',dstFactor:'src'},alpha:{srcFactor:'zero',dstFactor:'one'}}},{format:o.hdr,writeMask:0}]},depthStencil:o.ds('greater',false)});
    // ---- the pictures
    const RG=mod(o.common+o.rider+consts+BAKE,'levels, pictures'),FM=mod(FILL,'levels, edges'),gl2=this.gl2=D.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}},{binding:1,visibility:VF,buffer:ro}]}),none=this.none=D.createBindGroupLayout({entries:[]}),F_='rgba8unorm-srgb';
    ren('bake',{layout:pl(o.bgl,none,gl2),vertex:{module:RG,entryPoint:'vsB'},fragment:{module:RG,entryPoint:'fsB',targets:[{format:F_}]}});for(const f of['wide','small'])ren(f,{layout:'auto',vertex:{module:FM,entryPoint:'vs'},fragment:{module:FM,entryPoint:f,targets:[{format:F_}]}});await Promise.all(jobs);
    this.L={};for(const l of[1,2,3]){const h=J.levels[l],w=(b,x)=>(at[J.builds.indexOf(b)]+x)/4,u=new Uint32Array(20);u.set([h.bi/4,h.bw/4,h.rest/4,h.uv/4,h.info/4]);for(const[i,s]of J.shapes.entries())J.builds.forEach((b,k)=>u[8+i*4+k]=files[k]?w(b,h.shapes[b][s]):w('strong',h.shapes.strong[s]));u[16]=h.points;const U=add(80,BU.UNIFORM);D.queue.writeBuffer(U,0,u);
      const mips=l===3?4:5,T=D.createTexture({size:[h.picture,h.picture,LOOKS],mipLevelCount:mips,format:F_,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});this.bytes.graphics+=h.picture**2*4*LOOKS*1.333;this.L[l]={h,U,T,mips,view:T.createView({dimension:'2d-array'}),bg:D.createBindGroup({layout:lgl,entries:[U,geo,this.rows,this.bones,this.whos].map((buffer,binding)=>({binding,resource:{buffer}})).concat([{binding:5,resource:T.createView({dimension:'2d-array'})}])})}}
    this.looks=new Map()}
  // the number of a set of looks (what packed() in looks.js gives): its pictures are made the first time it is asked for
  look(worn=[0,0,0,0,0,0,0,0]){const key=worn.join(),{D,o,P}=this;if(this.looks.has(key))return this.looks.get(key);const n=this.looks.size%LOOKS;for(const[k,v]of this.looks)if(v===n)this.looks.delete(k);this.looks.set(key,n);const fB=D.createBuffer({size:o.FN,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),fA=new Float32Array(o.FN/4);fA.set(worn,192);D.queue.writeBuffer(fB,0,fA);
    const gone=[fB],e=D.createCommandEncoder(),bg=o.frame(fB),none=D.createBindGroup({layout:this.none,entries:[]});for(const l of[1,2,3]){const{h,U,T,mips}=this.L[l],one=(t,mip=0,layer=0)=>t.createView({dimension:'2d',baseMipLevel:mip,mipLevelCount:1,baseArrayLayer:layer,arrayLayerCount:1}),/* drawn larger than it is kept, so that a dot is the mean of what lies in it */big=l===3?2:1,tmp=Array.from({length:big+2},(_,i)=>D.createTexture({size:Array(2).fill(h.picture*2**Math.max(0,big+1-Math.max(1,i))),format:'rgba8unorm-srgb',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}));
      gone.push(...tmp);
      {const k=e.beginRenderPass({colorAttachments:[{view:one(tmp[0]),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}]});k.setPipeline(P.bake);k.setBindGroup(0,bg);k.setBindGroup(1,none);k.setBindGroup(2,D.createBindGroup({layout:this.gl2,entries:[{binding:0,resource:{buffer:U}},{binding:1,resource:{buffer:this.geo}}]}));k.setIndexBuffer(this.geo,'uint16',h.index,h.n*2);k.drawIndexed(h.n);k.end()}
      const go=(p,from,to)=>{const k=e.beginRenderPass({colorAttachments:[{view:to,loadOp:'clear',storeOp:'store'}]});k.setPipeline(p);k.setBindGroup(0,D.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:from}]}));k.draw(3);k.end()};go(P.wide,one(tmp[0]),one(tmp[1]));for(let i=1;i<=big;i++)go(P.small,one(tmp[i]),one(tmp[i+1]));go(P.wide,one(tmp[big+1]),one(T,0,n));for(let m=1;m<mips;m++)go(P.small,one(T,m-1,n),one(T,m,n))}
    D.queue.submit([e.finish()]);for(const x of gone)x.destroy();return n}
  // a new rider. build: slim, strong or heavy. looks: see look(). what is handed back is what one sets things on, every picture: m (his frame in the world, 16 numbers), bones (for each bone w x y z and where it moved, as Q in main.js), level (0: he is drawn in full by main.js, 1 to 3), upright (0 in the tuck, 1 standing), speed (metres a second), s (metres along the road). shade: brightness of his shirt
  add({build='strong',looks,shade=1}={}){if(this.list.length>=MOST)throw new Error('no room for another rider');const r={build,look:this.look(looks),shade,level:3,upright:1,speed:15,s:0,m:null,bones:null,here:true,slot:this.list.length,now:null,was:null,mP:null,mix:1,full:0,time:this.list.length*1.7};this.list.push(r);return r}
  drop(r){const i=this.list.indexOf(r);if(i>=0)this.list.splice(i,1);this.list.forEach((q,k)=>{if(q.slot!==k){q.slot=k;q.mP=null}})}
  // which level fits somebody that far away. was: the one he has: he keeps it for a tenth of the way, so that nobody flickers between two
  static fit(d,was,far=[2.5,14,55]){let l=far.findIndex(x=>d<x);if(l<0)l=3;if(was!==undefined&&was!==l){const e=far[Math.min(l,was)];if(Math.abs(d-e)<e*.1)return was}return l}
  // everything of this picture. soft: light.js, for the light at each of them. dt: seconds since the picture before
  pack(soft,sun,dt){const{fR,fB_,fW,D,J}=this,lists=[[],[],[],[],[],[],[]];this.lists=lists;this.n=0;if(!this.at||this.at.of!==soft){this.at=Object.create(soft,{a:{value:new Float32Array(48)},of:{value:soft}})}
    this.list.forEach((r,k)=>{if(!r.m||!r.bones||!r.here){r.mP=null;return}const o=k*ROW;if(r.level!==r.now){if(r.now===null)r.mix=1;else{r.was=r.now;r.mix=0}r.now=r.level}if(r.mix<1)r.mix=Math.min(1,r.mix+dt/.25);if(r.mix>=1)r.was=null;r.time+=dt;
      // of the full one main.js draws this share
      r.full=r.now===0?r.mix:r.was===0?1-r.mix:0;fR.set(r.m,o);fR.set(r.mP||r.m,o+16);r.mP=r.mP||new Float32Array(16);r.mP.set(r.m);this.at.at(r.m[12],r.m[13],r.s,0,r.floor);const a=this.at.a;let s=0;for(let i=0;i<12;i++)s+=lum(a,i*4);a[15]=s/12;fR.set(a,o+32);fR.set([clamp(r.upright),r.mix,r.speed,r.time%1000,Math.max(0,J.builds.indexOf(r.build)),r.look,r.shade,!r.now?1-r.mix:r.was===0?r.mix:1],o+80);
      const B=k*BONES*16;if(r.last===k)fB_.copyWithin(B+BONES*8,B,B+BONES*8);for(let b=0;b<BONES;b++){const q=r.bones[b],i=B+b*8,[w,x,y,z,a,c,d]=q;fB_[i]=x;fB_[i+1]=y;fB_[i+2]=z;fB_[i+3]=w;fB_[i+4]=.5*(a*w+c*z-d*y);fB_[i+5]=.5*(c*w+d*x-a*z);fB_[i+6]=.5*(d*w+a*y-c*x);fB_[i+7]=-.5*(a*x+c*y+d*z)}if(r.last!==k){fB_.copyWithin(B+BONES*8,B,B+BONES*8);r.last=k}
      this.n=Math.max(this.n,k+1);/* of two levels at once the plainer one takes the dots from below, the finer one those from above, so that together they make one rider. bits: 256 going, 512 the finer of the two */const w=r.was;if(r.now)lists[r.now-1].push(k|(w!==null&&w>r.now?512:0));if(w)lists[w-1].push(k|256|(w<r.now?512:0));if(r.now||r.was)lists[6].push(k)});
    // for the shade one level plainer is enough, unless there are only a few
    const near=lists[0].length<=4;for(const[i,l]of[[0,near?3:4],[1,4],[2,5]])for(const k of lists[i])if(!(k&256))lists[l].push(k&255);let p=0;this.first=lists.map(l=>{const q=p;fW.set(l,p);p+=l.length;return q});if(this.n){D.queue.writeBuffer(this.rows,0,fR,0,this.n*ROW);D.queue.writeBuffer(this.bones,0,fB_,0,this.n*BONES*16);D.queue.writeBuffer(this.whos,0,fW,0,Math.max(1,p))}
    // the light's view: as tight round all of them as it goes
    const C=this.fC;C.fill(0);const on=this.list.filter(r=>r.m&&r.here&&r.now);if(on.length){const Z=sun.map(x=>-x),X=nrm(cross(Z,Math.abs(Z[2])>.95?[1,0,0]:[0,0,1])),Y=cross(X,Z),lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(const r of on){const c=[0,1,2].map(i=>r.m[12+i]+r.m[8+i]*.8);[X,Y,Z].forEach((v,i)=>{const d=dot(v,c);lo[i]=Math.min(lo[i],d-1.15);hi[i]=Math.max(hi[i],d+(i===2?9:1.15))})}
      [X,Y,Z].forEach((v,i)=>{const w=hi[i]-lo[i],g=i===2?1/w:2/w,h=i===2?-lo[2]/w:-(hi[i]+lo[i])/w;for(let j=0;j<3;j++)C[j*4+i]=v[j]*g;C[12+i]=h});C[15]=1;const w=[0,1].map(i=>hi[i]-lo[i]);C.set([...w.map(x=>Math.max(1.3/this.SZ,.013/x)),(.010+1.2*Math.max(...w)/this.SZ)/(hi[2]-lo[2]),1],16)}D.queue.writeBuffer(this.cr,0,C)}
  run(k,l,i){const n=this.lists[i].length;if(!n)return;const{h,bg}=this.L[l];k.setBindGroup(1,bg);k.setIndexBuffer(this.geo,'uint16',h.index,h.n*2);k.drawIndexed(h.n,n,0,0,this.first[i])}
  // their shade map
  shade(e,o={}){const k=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:this.mapV,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'},...o});k.setPipeline(this.P.shade);k.setBindGroup(0,this.sbg);for(const l of[1,2,3])this.run(k,l,2+l);k.end()}
  // they themselves, in the pass that draws the world. group 0 has to be set
  draw(k){for(const l of[1,2,3])if(this.lists[l-1].length){k.setPipeline(this.P['draw'+l]);this.run(k,l,l-1)}}
  // the dark under them, after the road has been drawn
  patches(k){const n=this.lists[6].length;if(!n)return;k.setPipeline(this.P.patch);k.setBindGroup(1,this.L[2].bg);k.draw(4,n,0,this.first[6])}
}
