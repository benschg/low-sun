// The rider: his figure, his clothes, helmet, shoes and board are our own or free (rider/SOURCES.md), and so is what his things are made of (material, below). His movements are reckoned (moves.js).
// His clothes lie in stored shapes, one for each posture (wear.js), worked out ahead of time by rider/cloth.mjs; a check can hand in the cloth picture by picture instead (clothe).
import {SHAPES,LOOSE,wear} from './wear.js';import {MARKS,pictured,round,twins,woven} from './pictures.js';import {BONES} from './skeleton.js';import {RIDER as BODY} from './shaders.js';
const own=window.OWN||(window.OWN={}),NS=SHAPES.length;
// how a file of his is fetched, by its name below assets/own. main.js puts its own way here, which tries again
let get=async n=>{const r=await fetch('assets/own/'+n);if(!r.ok)throw new Error(n+' '+r.status);return r.arrayBuffer()};export const source=f=>{get=f};const read=async n=>JSON.parse(new TextDecoder().decode(await get(n)));
// slim, strong, heavy: three bodies on one skeleton, one net and one set of materials
const BUILDS=['slim','strong','heavy'];
let fig=null;   // what all builds share
// puts his mesh into the form main.js and fitting.js read: what is known of him, and his lists
export const dressed=async()=>{const[h,b,,H2]=await Promise.all([read('rider.json'),get('rider.bin'),keyed(),read('shoes_high.json').catch(()=>null)]),{parts,ncl,joints}=h.meta,of=n=>{const T={f32:Float32Array,u32:Uint32Array,u16:Uint16Array,u8:Uint8Array}[h[n].type];return new T(b,h[n].off,h[n].len/T.BYTES_PER_ELEMENT)},P0=of('P'),NL=P0.length/3,pics=h.meta.pictures&&h.uv?h.meta.pictures:null;
  // NL: his points. behind them there is room for those of the high-top, which come when somebody wears it (Closet.shoes). NV: all of them
  const high=pics&&H2,NV=NL+(high?H2.pid.len:0),room=(a,k)=>{const o=new a.constructor(NV*k);o.set(a);return o},P1=room(P0,3),pid=room(of('pid'),1),bi=room(of('bi'),4),bw=room(of('bw'),4);
  // where each point of a part with pictures lies in them, two numbers of 16 bits in one. all bits set: it has none
  const uv=new Uint32Array(NV+(pics?parts[0].n:0)).fill(0xffffffff),each=()=>Uint32Array.from({length:NV},(_,i)=>i),same=pics&&(h.same?(a=>(a.set(of('same')),a))(each()):twins(P1,bi,bw,parts));if(pics){const q=of('uv');for(const p of parts)if(p.pic)for(let i=p.off;i<p.off+p.n;i++)uv[i]=(q[i*2]|Math.min(65534,q[i*2+1])<<16)>>>0;/* and behind these, for the shirt alone, where each point lies in its cloth */uv.set(woven(P1,of('T'),q,same||each(),parts[0]),NV)}
  const lists={rest:P1,uv,pid,bi,bw,tri:(()=>{/* the belt always lies under the shirt: it is left out, or it pokes through where the front folds */const q=parts.find(p=>p.name==='belt'),t=of('T'),i=t.findIndex(x=>x>=q.off&&x<q.off+q.n),j=t.findLastIndex(x=>x>=q.off&&x<q.off+q.n)+1,o=new Uint32Array(t.length-j+i);o.set(t.subarray(0,i));o.set(t.subarray(j),i);return o})()};
  const meta={bones:BONES,NB:BONES.length,/* the text of his shader */shader:()=>RIDER(BODY,pics&&{...h.meta,low:NL,marks:{high:high?.meta.marks?.shoes||MARKS.high,...h.meta.marks}},NV),/* the pictures on him, if he has any (pictures.js) */pictures:pics&&{...pics,files:[pics.colour,pics.relief].map(n=>'assets/own/'+n),skin:h.meta.relief?.skin},same,joints,NV,low:NL,ncl,parts,/* what our own movements (moves.js) have to know of each body. Closet adds the others */builds:{strong:{joints,measures:h.meta.measures}}};
  fig={P1,NV,NL,high,T:lists.tri,ncl,parts,pid,joints,measures:h.meta.measures,relief:h.meta.relief};own.P1=P1;own.T=lists.tri;own.shirt=parts[0].n;own.pid=pid;own.ncl=ncl;return{meta,lists}};
// what one build has of its own: where his points stand at rest, the shapes of his clothes, how open each point lies, how far the relief of his skin is taken back (smooth), joints and measures. fetched when somebody first wears it, kept for the ride and the wardrobe alike. what is painted on him goes by the strong one, whatever the build
const had={},body=b=>had[b]??=(async()=>{const{P1,NV,NL,ncl,parts,pid}=fig,strong=b==='strong',[F,h,D]=await Promise.all([get(b+'_folds.bin'),...strong?[]:[read(b+'.json'),get(b+'.bin')]]),P=P1.slice();if(!strong)new Int16Array(D).forEach((x,i)=>P[i]+=x*h.step);
  // the belt and its loops sit a little deeper, so that they never show through the shirt
  for(const[n,k]of[['belt',.004],['loops',.007]]){const p=parts.find(q=>q.name===n);if(p)for(let i=p.off;i<p.off+p.n;i++){const x=P[i*3],y=P[i*3+1]+.03,l=Math.hypot(x,y)||1;P[i*3]-=x/l*k;P[i*3+1]-=y/l*k}}
  /* the shapes, one for each posture they were worked out in: he rides in a mix of them. see wear.js */const fo=new Int16Array(F,0,ncl*NS*4),op=new Uint8Array(F,ncl*NS*8),folds=new Int16Array(ncl*24),rest=new Float32Array(NV*4),light=new Float32Array(NV*4);for(let i=0;i<ncl;i++)folds.set(fo.subarray(i*NS*4,(i+1)*NS*4),i*24);
  /* 0: shut in every posture, so it is the inside of a folded hem. it stays dark, or it shines out under the arm */const lit=i=>{let m=0;for(let k=0;k<NS;k++)m=Math.max(m,fo[(i*NS+k)*4+3]/32767);return Math.min(1,Math.max(0,(m-.05)*8))};
  for(let i=0;i<NL;i++){rest.set([P[i*3],P[i*3+1],P[i*3+2],pid[i]],i*4);/* how open, and which way is out. never quite dark on the shirt, for light comes through it. out of him, so that a fold which shows its back is not taken for the inside */const s=i<parts[0].n,x=P1[i*3],y=P1[i*3+1]+.03,l=Math.hypot(x,y)||1,k=s&&!(Math.abs(x)>.17&&P1[i*3+2]>1.08)?.27/l:0;light.set([i<ncl?s?.4*lit(i):0:op[i]/255,x*k,y*k,k?.13:.3],i*4)}
  return{rest,folds,light,smooth:1-(fig.relief?.skin?.[b]??1),joints:h?.joints||fig.joints,measures:(h||fig).measures}})().catch(e=>{delete had[b];throw e});
// the high-top, the same for every build: its points as the buffers want them, the edges round each, and the triangles of a rider who wears it in the place of the low shoe
let pair=null;const highs=()=>pair??=(async()=>{const{NL,high:h,T,parts}=fig,b=await get('shoes_high.bin'),of=n=>new({f32:Float32Array,u32:Uint32Array,u16:Uint16Array,u8:Uint8Array}[h[n].type])(b,h[n].off,h[n].len/{f32:4,u32:4,u16:2,u8:1}[h[n].type]),P=of('P'),pid=of('pid'),bi=of('bi'),bw=of('bw'),uv=of('uv'),open=of('open'),t=of('T'),n=pid.length,four=a=>new Uint32Array(a.buffer.slice(a.byteOffset,a.byteOffset+n*4)),B=four(bi),W=four(bw);
  const rest=new Float32Array(n*4),light=new Float32Array(n*4),hang=new Uint32Array(n*4),place=new Uint32Array(n);for(let i=0;i<n;i++){rest.set([P[i*3],P[i*3+1],P[i*3+2],pid[i]],i*4);light.set([open[i]/255,0,0,.3],i*4);hang[i*4]=B[i];hang[i*4+1]=W[i];place[i]=(uv[i*2]|Math.min(65534,uv[i*2+1])<<16)>>>0}
  const[off,adj]=round(t,n,twins(P,bi,bw,h.meta.parts)),low=parts.filter(p=>p.pid===2||p.pid===14),tri=[];for(let i=0;i<T.length;i+=3)if(!low.some(p=>T[i]>=p.off&&T[i]<p.off+p.n))tri.push(T[i],T[i+1],T[i+2]);for(const i of t)tri.push(i+NL);
  return{rest,light,hang,place,off,adj,tri:Uint32Array.from(tri)}})().catch(e=>{pair=null;throw e});
// the builds on one graphics card: the ride has one, the wardrobe another. M: the header from above, put: makes a buffer of a list, D: the card
export class Closet{
  constructor(M,put,D){this.M=M;this.put=put;this.D=D;this.got={};this.asked={}}
  need(b){return this.asked[b]??=body(b).then(q=>{const{joints,measures,smooth}=q;this.M.builds[b]={joints,measures};const g=this.got[b]={name:b,joints,smooth,...Object.fromEntries(['rest','folds','light'].map(n=>[n,this.put(q[n])]))};if(this.high)this.shod(g);return g}).catch(e=>{setTimeout(()=>delete this.asked[b],5000);throw e})}
  // the high-top comes when somebody first wears it. B: the buffers all builds share, adj: the edges as they are without it. B.adj is another one after that. hands back what highs() made
  add(b,k,a){this.D.queue.writeBuffer(b,fig.NL*k,a)}
  shod(g){this.add(g.rest,16,this.high.rest);this.add(g.light,16,this.high.light)}
  shoes(B,adj){return this.pair??=highs().then(h=>{const{NL}=fig,a=new Uint32Array(adj.length+h.adj.length);a.set(adj);a.set(h.adj.map(i=>i+NL),adj.length);this.add(B.bind,16,h.rest);this.add(B.bw,16,h.hang);this.add(B.uv,4,h.place);this.add(B.off,4,h.off.map(i=>i+adj.length/2));B.adj=this.put(a);this.high=h;Object.values(this.got).forEach(g=>this.shod(g));return h}).catch(e=>{setTimeout(()=>this.pair=null,5000);throw e})}
  // what somebody wears who is built like b. as long as that is not here he wears what is, and nobody changes in the middle of his fall
  wear(b,fall){if(!BUILDS.includes(b))b='strong';let g=this.got[b];if(!g){this.need(b).catch(e=>console.warn(b,e.message));g=Object.values(this.got)[0]}return fall?fall.wears??=g:g}}
// the postures of the shapes, for every build
let keys=null;export const keyed=async()=>keys??=(await read('keys.json')).keys;
// the share of each shape in what he wears now. fallen: 0 on his board, 1 thrown off it
export const worn=(build,Q,names,fallen=0,o)=>wear(keys[build]||keys.strong,Q,names,fallen,o);
// dyn: what the points are moved by, Q: his bones, v: the view of his ride
export const folds=(dyn,Q,names,v,build)=>{worn(build,Q,names,v.fall?Math.min(1,Math.max(0,v.t-(v.fall.t0??v.t))/.3):0,dyn)};
// his shirt as cloth that moves (drape.js). the net is the same for every build
export const drape=async(D,skins)=>{const{Drape,lay}=await import('./drape.js'),d=own.drape=new Drape(D,lay(own.P1,own.T,own.shirt),skins);await d.ready;return d};
// the clothes of this picture, handed in from outside. rest: the buffer of all his points, light: that of how open each of them is
export const clothe=(D,rest,light)=>{const n=own.ncl,q=own.now?.();if(!q)return;const a=own.a||(own.a=new Float32Array(n*4));for(let i=0;i<n;i++){a[i*4]=q[i*3];a[i*4+1]=q[i*3+1];a[i*4+2]=q[i*3+2];a[i*4+3]=own.pid[i]+100}D.queue.writeBuffer(rest,0,a);if(own.light){D.queue.writeBuffer(light,0,own.light);own.light=null}};
// bones move the points, except those of clothes that are handed in: they stand where they are already
// dyn, in numbers: SHARES for the share of each shape, 8 a bone from there, then whether he has fallen, 3 empty ones, and how much dust each bone has picked up. told(): those lists for one rider, their head for the card, and where what stands
const SHARES=8;export const told=(NV,ncl,NB)=>{const O=SHARES,FELL=O+NB*8;return{O,FELL,DUST:FELL+4,dyn:new Float32Array(FELL+4+Math.ceil(NB/4)*4),head:new Uint32Array([NV,ncl,NB,0])}};
export const SKIN=/*wgsl*/`
struct U{n:u32,ncl:u32,nb:u32,x:u32};
@group(0) @binding(0) var<uniform> U_:U;@group(0) @binding(1) var<storage,read> rest:array<vec4f>;@group(0) @binding(2) var<storage,read> bind_:array<vec4u>;@group(0) @binding(3) var<storage,read> bP:array<u32>;@group(0) @binding(4) var<storage,read> mL:array<vec4f>;@group(0) @binding(5) var<storage,read> dyn:array<vec4f>;@group(0) @binding(6) var<storage,read_write> pos:array<vec4f>;@group(0) @binding(7) var<storage,read_write> prt:array<vec4f>;
fn rq(q:vec4f,v:vec3f)->vec3f{return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
${LOOSE}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g:vec3u){let i=g.x;if(i>=U_.n){return;}var v=rest[i];var l=mL[i];
 if(v.w>99.){pos[i]=vec4f(v.xyz,0.);prt[i]=vec4f(l.yzw,l.x);return;}
 if(i<U_.ncl){var d=vec3f(0.);var a=0.;let f=dyn[1].x*loose(v.xyz);for(var k=0u;k<5u;k++){let g=select(dyn[0][k%4u]*(1.-f),f,k==4u);if(g<.002){continue;}let x=bP[i*12u+k*2u];let y=bP[i*12u+k*2u+1u];let p=vec4f(unpack2x16snorm(x),unpack2x16snorm(y));d+=p.xyz*g;a+=p.w*g;}v=vec4f(v.xyz+d*(32767./2e4),v.w);l.x=max(a,l.x);}
 // a turn has two signs that mean the same for one bone, but not for skin that hangs between two. on the board the nearer one is right, in a fall the one they come with (main.js)
 let o=${SHARES/4}u;let fell=dyn[o+U_.nb*2u].x>0.;let bi=unpack4xU8(bind_[i].x);let bw=unpack4x8unorm(bind_[i].y);let q0=dyn[o+bi.x*2u];var r=vec4f(0.);var d=vec4f(0.);var dust=0.;for(var k=0u;k<4u;k++){if(bw[k]==0.){continue;}let b=bi[k];let q=dyn[o+b*2u];let w=select(-bw[k],bw[k],dot(q,q0)>=0.||fell);r+=q*w;d+=dyn[o+b*2u+1u]*w;if(fell){dust+=bw[k]*dyn[o+U_.nb*2u+1u+b/4u][b%4u];}}
 let n=1./length(r);r*=n;d*=n;d-=r*dot(r,d);pos[i]=vec4f(rq(r,v.xyz)+2.*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz)),dust);prt[i]=vec4f(rq(r,l.yzw),l.x);}`;
// what everything is made of. r: the place on him at rest, in metres
const MATERIAL=/*wgsl*/`
const SL_S=vec3f(.19839,-.01765,1.38684);const SL_V=vec3f(.65656,.0064,-.75421);const NK=vec3f(0.,-.026,1.478);const NT=vec3f(0.,-.5,.866);
fn visor(r:vec3f)->f32{let u=atan2(abs(r.x),-(r.y+.045))*.115;let v=r.z-1.634+.18*sqrt(u*u+.0004);return length(vec2f(max(u-.118,0.),max(abs(v)-.030,0.)))-.018;}
fn slots(r:vec3f)->f32{let ax=abs(r.x);return min(min(cap3(vec3f(ax,r.yz),vec3f(.030,-.198,1.560),vec3f(.060,-.182,1.563))-.0068,cap3(r,vec3f(-.013,-.203,1.560),vec3f(.013,-.203,1.560))-.0068),cap3(vec3f(ax,r.yz),vec3f(.0361,-.1126,1.7525),vec3f(.0399,-.0691,1.7632))-.0068);}
// the shell of his helmet (figure/helmet.mjs) and which way it faces. the glass lies behind a step, and the points at its edge know the way of the step as well as that of the glass: the first row of triangles would mirror something else and show as teeth. so the way is taken from the shape itself, turned as the dots beside this one say. it hangs on one bone, so nothing bends
fn smin_(a:f32,b:f32,k:f32)->f32{let h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
fn shell(p:vec3f)->f32{let c=abs(vec3f(p.x,p.y+.092,p.z-1.572)/vec3f(.097,.112,.064));let d=smin_((length(vec3f(p.x,p.y+.050,p.z-1.652)/vec3f(.121,.141,.119))-1.)*.121,(pow(pow(c.x,2.5)+pow(c.y,2.3)+pow(c.z,2.4),1./2.4)-1.)*.066,.045);return smin_(d,(length(vec3f(p.x,p.y-.022,p.z-1.662)/vec3f(.082,.092,.074))-1.)*.070,.05);}
fn onShell(r:vec3f,N:vec3f,ra:vec3f,rb:vec3f,wa:vec3f,wb:vec3f)->vec3f{if(r.y>.05||visor(r)>-.0008||shell(r)<-.012){return N;}let h=vec2f(.001,0.);let g=normalize(vec3f(shell(r+h.xyy)-shell(r-h.xyy),shell(r+h.yxy)-shell(r-h.yxy),shell(r+h.yyx)-shell(r-h.yyx)));
 let c=cross(ra,rb);let k=dot(c,c);if(k<1e-24){return N;}let cw=cross(wa,wb);let n=wa*(dot(cross(rb,c),g)/k)+wb*(dot(cross(c,ra),g)/k)+cw*(dot(c,g)/k)*sign(dot(cw,N)*dot(c,g));return normalize(n);}
fn wide(a:f32,b:f32,c:f32)->f32{return max(length(vec2f(b-a,c-a))*.7,1e-5);} // half a dot, in what a, b (one dot to the right) and c (one down) measure
fn cap3(p:vec3f,a:vec3f,b:vec3f)->f32{let q=p-a;let e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
fn stitch(d:f32,along:f32,px:f32)->f32{return line(d,.0006,px)*mix(step(.35,fract(along*260.)),.62,smoothstep(.0012,.0030,px));}
fn material(o:VO,N0:ptr<function,vec3f>,px:f32)->Mat{var m:Mat;m.f0=vec3f(.04);m.rough=.8;m.sheen=vec3f(0.);m.sr=.5;m.coat=0.;m.tr=vec3f(0.);m.occ=1.;let r=o.r;let ax=abs(r.x);let e=px+.0003;
 switch(o.id){
 case 0u:{ // T-shirt: heavy cotton jersey, ribbed collar, hems sewn twice
  let q=vec3f(ax,r.yz)-SL_S;let al=dot(q,SL_V);let sl=step(.17,ax)*step(1.08,r.z)*step(.03,al);let mt=fb2(vec2f(r.x*8.+r.y*4.,r.z*8.));var c=OWN_SHIRT;m.alb=c*(.90+.17*mt);
  /* the hem as it is cut in rider/dress.mjs */let hem=r.z-(.835+max(.040*smoothstep(.05,-.07,r.y),.062*smoothstep(.08,.17,ax)));let end=.190-al;let h=select(hem,end,sl>.5);let nk=dot(r-NK,NT);let col=smoothstep(-.021-e,-.021+e,nk)*step(length(r.xy+vec2f(0.,.02)),.15)*step(1.40,r.z);
  let ra=atan2(q.y,dot(q,vec3f(.7542,0.,.6566)));let su=select(r.x+r.y*.7,ra*.07,sl>.5);let sv=select(r.z,al,sl>.5);
  let kn=(.5+.5*sin(su*3600.)*sin(sv*3000.))*smoothstep(.0007,.0003,px);let slub=(vn2(vec2f(su*120.,sv*420.))+vn2(vec2f(su*420.,sv*90.))-1.)*smoothstep(.0036,.0014,px);m.alb*=1.+.09*slub+.10*(kn-.5);
  let s2=max(stitch(h-.0205,su,px),stitch(h-.0262,su+.0017,px))*(1.-col);var seam=line(al+.004,.0011,px)*step(.12,ax)*step(1.22,r.z);seam=max(seam,line(r.y+.020,.0010,px)*step(r.z,1.25)*step(.10,ax));seam=max(seam,line(nk+.0225,.0011,px)*step(1.40,r.z)*step(ax,.13));seam=max(seam,line(r.y+.012,.0010,px)*step(1.38,r.z)*step(ax,.20)*(1.-sl)*(1.-col));
  let rib=ribs(vec2f(r.x,-(r.y+.03)),230.);m.alb*=(1.-.22*seam)*(1.-.30*s2)*(1.+.10*rib*col);hgt=.0007*smoothstep(.0215,.0195,h)*(1.-col)-.0009*seam*smoothstep(.003,.001,px)-.0004*s2+(.0011+.00035*rib)*col+.00012*slub;
  m.rough=.93;m.f0=vec3f(.028);m.sheen=c*.030+.002;m.sr=.42;m.tr=c*.14;thin_=smoothstep(.060,.0,h);
  // the wardrobe (looks.js): shirt 0 is our own with the print, the others take its colours and patterns
  if(worn(1)>0){let k=shirtAt(r,vec2f(su,sv),sl,px);let l=lumW(k);m.alb=k*lumW(m.alb)/lumW(c);m.sheen=k*.028+.002;m.tr=k*mix(.36,.10,sat(l/.45));}cot_=m.alb;
  if(r.y>.0&&sl<.5&&worn(1)==0){let mr=select(1.,-1.,F.free[1].y>.5);let uv=vec2f(.5-mr*(r.x+.022)/.305,(1.393-r.z)/.305);if(all(uv>vec2f(0.))&&all(uv<vec2f(1.))){let k=textureSampleGrad(tArt,sW,uv,0,dX.xz*vec2f(mr,1.)/-.305,dY.xz*vec2f(mr,1.)/-.305);let cr=fb2(r.xz*vec2f(190.,170.));let old=fb2(r.xz*11.);let ink=k.a*mix(.62,1.,smoothstep(.16+.16*old,.36+.16*old,cr+.10))*(1.-.88*inside_);m.alb=mix(m.alb,pow(k.rgb/max(k.a,.02),vec3f(2.2))*(.86+.2*mt),ink*.95);m.tr*=1.-.8*ink;m.rough=mix(m.rough,.62,ink);m.sheen*=1.-.7*ink;ink_=ink;}}}
 case 1u:{ // trousers: washed work denim. pale where thighs, knees and seat rub, dark along the seams
  let sx=sign(r.x);let z=r.z;let leg=clamp((z-.10)/.72,0.,1.);let cx=mix(.198,.108,smoothstep(.0,1.,leg));let p=vec2f(ax-cx,r.y+.02);let a=atan2(p.y,p.x);let mt=fb2(vec2f(a*.08+r.y,z)*vec2f(21.,13.)+sx*3.);let cl=fb2(vec2f(a*3.+sx*5.,z*46.));
  let thigh=smoothstep(.0,-.09,p.y)*smoothstep(.50,.62,z)*smoothstep(.86,.72,z);let knee=smoothstep(.0,-.05,p.y)*exp(-pow((z-.51)/.065,2.));let seat=smoothstep(.0,.07,p.y)*exp(-pow((z-.83)/.075,2.));let w=sat(.75*thigh+.8*knee+.6*seat)*(.55+.7*mt);
  m.alb=mix(vec3f(.046,.060,.092),vec3f(.165,.195,.245),sat(.22+.62*w+.40*(cl-.5)));
  let tw=sin((r.x+r.y+r.z*.62)*2.*PI/.0019)*smoothstep(.0008,.0003,px);let th=vn2(vec2f(z*900.,a*60.))*.5+vn2(vec2f(a*420.,z*160.))*.5;m.alb*=(1.+.16*tw)*(.82+.36*mix(.5,th,smoothstep(.0024,.0010,px)));
  // seams: outside and inside of the leg, the seat, hem, two pockets behind, the slanting ones in front
  let on=step(z,.93);let so=line(p.y*1.,.0012,px)*step(0.,p.x)*step(z,1.0);let sn=line(p.y,.0012,px)*step(p.x,0.)*step(z,.80);let sm=line(r.x,.0012,px)*step(.80,z);var st=max(stitch(p.y-.0060,z,px)*step(0.,p.x),stitch(p.y+.0060,z,px)*step(p.x,0.)*step(z,.80));let he=z-.040;st=max(st,stitch(he-.012,a*.07,px));
  let pk=rbox(vec2f(ax-.082,z-.905+.012*(1.-abs(ax-.082)/.07)),vec2f(.066,.074),.010)+step(r.y,.0)*.2;st=max(st,max(stitch(pk+.0030,z+ax,px),stitch(pk+.0085,z+ax,px)));let fp=(z-.955)-(ax-.125)*-1.15;st=max(st,max(stitch(fp,ax,px),stitch(fp+.006,ax,px))*step(r.y,-.03)*step(.055,ax)*step(.86,z));
  m.alb=mix(m.alb,vec3f(.33,.185,.075),st*.85);m.alb*=1.-.45*max(max(so,sn),sm);m.alb*=1.-.35*line(pk,.0014,px);hgt=.0010*smoothstep(e,-e,pk)-.0009*max(max(so,sn),sm)-.0004*st+.0010*smoothstep(.0135,.0115,he)+.00016*tw;
  m.alb*=mix(vec3f(1.),vec3f(1.35,1.18,.95),.5*smoothstep(.16,.045,z)*mt);if(worn(2)>0){m.alb=pantsC(0)*clamp(lumW(m.alb)/.115,.35,1.9);}m.rough=.94;m.sheen=vec3f(.004,.0045,.006);m.sr=.6;m.f0=vec3f(.016);}
 case 2u:{ // shoes: suede in one colour, a pale toe cap and side stripe of our own, a cream cup sole with a dark line
  let y=r.y;let z=r.z;let fx=ax-.2015;let su=fb2(vec2f(y*60.+fx*40.,z*70.));let nap=fb2(vec2f(y*20.,z*26.)+fx*30.);let sw_=worn(3);m.alb=select(vec3f(.012,.034,.034),shoeC(0),sw_>0)*(.62+.45*su+.45*nap);m.rough=.92;m.sheen=vec3f(.012);m.f0=vec3f(.026);
  let top=.0145+.012*smoothstep(-.180,-.218,y);let sole=smoothstep(top+e,top-e,z);let toe=y+.158+fx*fx*14.;let lap=smoothstep(-e,e,toe);var st=max(stitch(toe-.0040,fx,px),stitch(toe-.0085,fx,px));let hc=y-.005-.45*(z-.05);st=max(st,stitch(hc-.004,z,px));hgt=.0010*lap+.0010*smoothstep(-e,e,hc)+.0004*nap;
  // the stripe: a low sun with three rays running back along the side
  let sp=vec2f(y+.050,z-.020);let sn=length(sp)-.016;let ry=abs(fract((atan2(sp.y,sp.x))*3.2)-.5);let side=step(.030,abs(fx))*step(top,z);let k=max(smoothstep(e,-e,sn),smoothstep(.13,.10,ry)*smoothstep(-.0040,-.0040-e,-sn)*smoothstep(.017+e,.017,sn))*side;m.alb=mix(m.alb,select(vec3f(.62,.24,.055),shoeC(3),sw_>0)*(.75+.4*su),k);m.rough=mix(m.rough,.55,k);hgt+=.0007*k;
  m.alb=mix(m.alb,vec3f(.42,.38,.30),st*.8*(1.-sole));let tg=step(-.142,y)*step(y,-.052)*smoothstep(.0225+e,.0225,abs(fx))*step(.030,z);m.alb=mix(m.alb,vec3f(.022,.060,.058)*(.8+.4*su),tg);m.alb*=1.-.4*line(abs(fx)-.0232,.0012,px)*step(-.142,y)*step(y,-.052);
  let gr=fb2(vec2f(r.x*60.+y*50.,z*120.));let sc=smoothstep(.52,.74,fb2(vec2f(y*37.,z*240.)+r.x*30.));let ln=line(z-top+.0042,.0010,px);var ru=vec3f(.55,.50,.40)*(.70+.40*gr)*(1.-.78*ln)*(1.-.40*sc);ru=mix(ru,vec3f(.21,.105,.045),smoothstep(-.0095+e,-.0095-e,z));m.alb=mix(m.alb,ru,sole);m.rough=mix(m.rough,.55,sole);m.sheen*=1.-sole;hgt=mix(hgt,.0014-.0008*ln,sole);m.occ=1.-.4*line(z-top-.0016,.0022,px);let du=smoothstep(.40,.85,fb2(vec2f(r.x*45.+y*37.,z*60.)+7.)+.35*smoothstep(.05,.0,z));m.alb=mix(m.alb,vec3f(.21,.175,.135),.30*du);}
 case 3u:{ // gloves: black stretch cloth, tan leather over the palm, the knuckles padded
  let q=vec3f(ax,r.yz);let f=dot(q-vec3f(.38314,-.01585,1.17461),vec3f(.50356,-.71770,-.48098))/.25677;let pn=dot(q-vec3f(.538,-.262,1.004),vec3f(-.7542,-.0159,-.6564));let g=fb2(vec2f(r.x*70.+r.y*31.,r.z*70.-r.y*20.));let pm=smoothstep(-px,px,pn+.004*(g-.5));let wr=length(q-vec3f(.51244,-.20014,1.05111));let tw=(.5+.5*sin((r.x-r.z)*2600.)*sin(r.y*2600.))*smoothstep(.0020,.0009,px);
  m.alb=mix(vec3f(.028,.030,.034)*(1.+.3*tw)*(.75+.5*g),vec3f(.215,.120,.055)*(.62+.6*g),pm*step(.97,f));m.rough=mix(.84,.58,pm);m.sheen=vec3f(.014)*(1.-pm);hgt=.0009*pm+.0003*g;let kn=abs(wr-.083);let pd=smoothstep(.0150+px,.0150,kn)*(1.-pm);m.alb=mix(m.alb,vec3f(.060,.063,.068)*(.8+.4*g),pd);hgt+=.0016*pd;m.alb=mix(m.alb,vec3f(.62,.24,.055),line(kn-.0158,.0010,px)*(1.-pm));
  if(f<.995){let rb=sin(atan2(q.y+.20,q.x-.51)*120.)*smoothstep(.0016,.0007,px);m.alb=vec3f(.034,.036,.040)*(1.+.2*rb)*(.8+.4*g);hgt=.0002*rb;let bd=abs(f-.945);let b=smoothstep(.045+px*4.,.045,bd);m.alb=mix(m.alb,vec3f(.085,.088,.092)*(.8+.4*g),b);hgt+=.0010*b;}}
 case 4u:{ // helmet: cream lacquer, a low sun on each side whose bands run back over the shell, a dark gold visor in a rubber frame
  let v0=visor(r);let v=v0+step(.05,r.y)*.1;let ev=wide(v0,visor(r+dX),visor(r+dY));let sl=slots(r);let es=wide(sl,slots(r+dX),slots(r+dY));let l=vec3f(r.x/.121,(r.y+.050)/.141,(r.z-1.652)/.119);let inner=step(length(l),.93)*step(r.z,1.60);
  let q=vec2f(r.y-.030,r.z-1.632);let d=length(q);let low=smoothstep(e,-e,q.y);let hw=worn(4)>0;let hB=select(vec3f(.026,.075,.082),helmC(1),hw);var c=select(vec3f(.56,.53,.46),helmC(0),hw);let ba=.5+.5*q.y/.05;let sun=select(mix(vec3f(.42,.035,.018),vec3f(.72,.26,.030),sat(ba)),helmC(2)*(.7+.5*sat(ba)),hw);let bar=smoothstep(e,-e,(abs(fract((q.y-.004)/.0135)-.5)-.5+.18+.16*sat(-q.y/.042))*.0135);let disc=smoothstep(e,-e,d-.045)*step(.05,ax)*mix(1.,1.-bar,low);
  let trail=step(.030,r.y)*step(.03,ax)*smoothstep(e,-e,abs(q.y)-.045)*(1.-smoothstep(e,-e,(abs(fract((q.y-.004)/.0135)-.5)-.24)*.0135));c=mix(c,hB,smoothstep(-e,e,-(r.z-1.576-.14*(r.y+.02)-.02*sin(r.y*17.))));c=mix(c,mix(sun,hB,smoothstep(.055,.13,r.y)),trail*(1.-smoothstep(e,-e,d-.049)));c=mix(c,sun,disc);let mid=smoothstep(e,-e,ax-.0125)*step(v,9.);c=mix(c,hB,mid*max(smoothstep(1.70-e,1.70+e,r.z),step(.05,r.y)));
  m.alb=c;m.rough=.32;m.coat=1.;let dirt=fb2(vec2f(r.y*38.+r.x*21.,r.z*34.));m.rough+=.10*dirt;m.alb*=.94+.10*dirt;
  hgt=-.0025*smoothstep(.0035,-.0030,sl)-.0010*line(v-.0065,.0012,max(.0008,ev))*smoothstep(.0024,.0008,ev);{/* the wall of a slot is dark from its upper edge on */let k=smoothstep(es,-es,sl-.0009);m.alb=mix(m.alb,vec3f(.003),k);m.coat=1.-k;m.rough=mix(m.rough,.9,k);m.occ=mix(1.,.15,k);}
  let rim=r.z-(1.528+.10*max(r.y+.02,0.));{let k=max(max(smoothstep(e,-e,rim-.0095),smoothstep(ev,-ev,abs(v-.0030)-.0032)),inner);m.alb=mix(m.alb,vec3f(select(.013,.02,inner>.5)),k);m.coat*=1.-k;m.rough=mix(m.rough,.74,k);m.f0=mix(m.f0,vec3f(.03),k);if(inner>.5){m.occ=.4;}}
  {let k=smoothstep(ev,-ev,v+.0002);m.alb=mix(m.alb,vec3f(.004,.003,.002),k);m.f0=mix(m.f0,vec3f(.115,.070,.028),k);m.rough=mix(m.rough,.10,k);m.coat=mix(m.coat,1.,k);}}
 case 5u:{ // skin of arms and neck
  let mo=fb2(vec2f(r.x*31.+r.y*17.,r.z*27.));let fi=fb2(vec2f(r.x*160.+r.y*90.,r.z*170.));let q=vec3f(ax,r.yz);let al=dot(q-SL_S,SL_V);let f=dot(q-vec3f(.38314,-.01585,1.17461),vec3f(.50356,-.71770,-.48098));let ou=smoothstep(-.4,.7,normalize(o.n).z*0.+dot(normalize(q-vec3f(.38314,-.01585,1.17461)-vec3f(.50356,-.71770,-.48098)*f+1e-5),vec3f(.75,.09,.65)));let ha=smoothstep(-.02,.06,f)*ou;hair_=ha*.8;
  m.alb=mix(vec3f(.375,.235,.162),vec3f(.300,.172,.108),smoothstep(.11,.17,al)*.7+.3*ou)*(.86+.24*mo+.10*fi);m.alb*=1.-vec3f(.18,.22,.25)*ha*smoothstep(.35,.75,vn2(vec2f(f*60.,ou*30.)));m.alb*=mix(vec3f(1.),vec3f(1.05,.90,.86),smoothstep(.035,.0,abs(f)));m.alb*=skinC(0);
  // veins along the forearm and over the upper arm, tendons above the wrist: low ridges, a shade cooler than the skin
  let ax_=vec3f(.38314,-.01585,1.17461)+vec3f(.50356,-.71770,-.48098)*f*.25677;let rd=q-ax_;let an=atan2(dot(rd,vec3f(.7542,.0159,.6564)),dot(rd,vec3f(-.4214,-.6962,.5811)));let wa=.30*(vn2(vec2f(f*5.+3.,1.7))-.5)+.10*sin(f*17.);
  var ve=max(line((an-.55-wa)*.040,.0011,px+.0007),line((an-1.35+wa*1.3+.35*f)*.040,.0010,px+.0007));ve=max(ve,line((an+.45-wa*.8-.5*f)*.040,.0009,px+.0007)*.7);ve*=smoothstep(-.02,.10,f)*(.45+.55*vn2(vec2f(f*9.,an*2.)));let ab=dot(q-SL_S,vec3f(.7542,.0159,.6564));ve=max(ve,line(q.y+.052+.010*sin(al*33.),.0011,px+.0007)*smoothstep(.13,.17,al)*step(f,.0)*.8);ve*=step(.2,ax);
  let te=sin(an*11.)*smoothstep(.55,.85,f)*step(.2,ax);m.alb*=1.-vec3f(.10,.055,.03)*ve;m.rough=.44+.12*mo-.05*ve;m.f0=vec3f(.030);m.sheen=vec3f(.008,.006,.004);m.sr=.36;hgt=.00022*fi+.00055*ve+.00035*te;}
 case 6u:{ // deck: black grip on top with a cut of our own, maple at the edge, painted below
  let up=smoothstep(.2,.5,(*N0).z*0.+1.);let dz=.0095*pow(clamp(ax/.12,0.,1.),2.2)*(1.-.3*pow(abs(r.y)/.47,6.))-r.z;let sp=mix(.5,vn2(r.xy*1500.),smoothstep(.0016,.0006,px));let we=fb2(r.xy*vec2f(18.,9.)+3.);if(dz<.0007){m.alb=vec3f(.052,.055,.060)*(.55+.9*sp)+vec3f(.045,.042,.036)*smoothstep(.42,.74,we);let g=abs(abs(r.y)-.262-ax*.55);m.alb=mix(m.alb,vec3f(.36,.25,.14),smoothstep(e,-e,g-.0018));m.rough=.86;hgt=.00018*sp;}
  else if(dz<.0106){let ply=floor(dz/.0016);m.alb=select(vec3f(.50,.34,.19),vec3f(.28,.155,.07),fract(ply*.5)>.25)*(.86+.28*fb2(vec2f(r.x+r.y,r.z)*vec2f(60.,900.)));m.rough=.55;}else{let c=length(vec2f(r.x,r.y-.05));m.alb=mix(vec3f(.026,.075,.082),vec3f(.68,.22,.030),step(c,.085)*step(.35,fract(r.y/.02)));m.rough=.35;}}
 case 7u:{let g=fb2(r.xy*80.+r.z*60.);m.alb=vec3f(.10)*(.6+.7*g);m.f0=vec3f(.40,.40,.41)*(1.-.35*smoothstep(.45,.7,g));m.rough=.42+.2*g;hgt=.0004*g;if(length(vec2f(ax,abs(r.y)-.335))<.0145&&r.z<-.022&&r.z>-.060){m.alb=vec3f(.62,.24,.055);m.f0=vec3f(.04);m.rough=.5;}}
 case 8u:{let y=vec2f(r.y-sign(r.y)*.335,r.z+.083);let d=length(y);let du=fb2(r.xy*vec2f(50.,120.));if(d<.0180){m.alb=vec3f(.45,.43,.38);m.rough=.4;if(d<.0110){m.alb=vec3f(.10);m.f0=vec3f(.45);m.rough=.32;}}else{m.alb=mix(vec3f(.045,.24,.23),vec3f(.29,.25,.21),smoothstep(.030,.0349,d)*(.35+.3*du));m.rough=.42;m.tr=vec3f(.01,.05,.05);m.alb=mix(m.alb,vec3f(.60,.56,.46),line(d-.0245,.0016,px)*step(.066,ax)*.6);}}
 case 10u:{let d=vec3f(ax,r.yz)-vec3f(.51326,-.25601,.9909);let hn=dot(d,vec3f(.7542,.0159,.6564));let p=vec2f(dot(d,vec3f(.429,-.769,-.474)),dot(d,vec3f(-.4972,-.6391,.5868)));let sc=vn2(vec2f(p.y*900.,p.x*26.));let g=fb2(p*85.);m.alb=vec3f(.62,.58,.50)*(.72+.4*g)*(1.-.4*smoothstep(.6,.86,sc));m.alb=mix(m.alb,vec3f(.026,.075,.082),step(hn,-.0085));m.rough=.5;hgt=-.0003*smoothstep(.6,.86,sc);}
 case 11u:{let rb=sin(atan2(r.y+.012,ax-.198)*70.)*smoothstep(.0022,.0010,px);m.alb=vec3f(.42,.40,.35)*(1.+.14*rb);m.rough=.95;m.sheen=vec3f(.01);hgt=.0002*rb;}
 case 12u:{let ph=atan2(r.y+.02,r.x)*.165;let w=sin(ph*6.283/.0021)*smoothstep(.0016,.0007,px);m.alb=vec3f(.050,.034,.022)*(1.+.3*w);m.rough=.6;m.sheen=vec3f(.02);hgt=.0004*w;let bu=rbox(vec2f(r.x,r.z-1.002),vec2f(.024,.018),.004);if(r.y<-.05&&bu<0.){m.alb=vec3f(.1);m.f0=vec3f(.5,.47,.40);m.rough=.3;}}
 case 14u:{let g=fb2(r.xy*150.+r.z*90.);m.alb=vec3f(.55,.51,.42)*(.62+.55*g);m.rough=.9;m.sheen=vec3f(.02);}
 default:{m.alb=vec3f(.02);m.f0=vec3f(.5);m.rough=.3;}}
 return m;}
`;
export const COLOURS={shirt:[.325,.312,.282]};
// the text of his shader (RIDER in shaders.js: the light on him) with our materials in it
// meta: of a figure with pictures, for the places on him that it names
export const RIDER=(t,meta,NV)=>{t=t.replace('/*MATERIAL*/',()=>MATERIAL.replace('OWN_SHIRT',`vec3f(${COLOURS.shirt})`));return meta?pictured(t,meta,NV,`vec3f(${COLOURS.shirt})`):t};
// the print on shirt number 0
export const PRINT='assets/own/print.png';
