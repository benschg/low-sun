// The riders in front of the mirror: the pictures in the wardrobe (wardrobe.js), one for each who chooses. It is the very rider of the game, his own points, bones and folds, coloured by the same shaders (shaders.js), so what is seen here is what rides. Only the world is a small one: an evening sky, a piece of road, and the sun over the shoulder of whoever looks. In winter a picture of the road in the snow lies behind him.
// There is one mirror for the page, with a graphics device of its own. It is made while somebody still looks at the mountains (warm), stays when the wardrobe closes, so that it is there at once the next time, and is given back when a ride begins (end)
import {COMMON,NORM} from './shaders.js';import {SKIN,told,PRINT,Closet,folds,blow} from './own.js';
import {MOVES} from './motion.js';import {rig,NC} from './moves.js';
import {Soft,SOFT} from './light.js';
import {NOISE} from './noise.js';import {inTurn,filled} from './turns.js';
import {looks,DUMMY,packed,figure,high,suit,vehicle} from './looks.js';import {here,mount,piece} from './vehicles.js';import {Garments,ahead,runs} from './garments.js';import {upload,round as ring,layout as sheeted,laid} from './pictures.js';import {LITE} from './lite.js';import {snow} from './season.js';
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
const lightOf=async rest=>{const w=64,h=32,sw=40,sh=20,S=[],A=new Uint32Array(w*h*6);for(let j=0;j<sh;j++)for(let i=0;i<sw;i++){const el=((j+.5)/sh-.5)*PI,a=(i+.5)/sw*2*PI,d=[sin(a)*cos(el),cos(a)*cos(el),sin(el)];S.push([...d,cos(el),...seen(d)])}
  for(const[l,K]of[0,220,70,26,11,5].entries())for(let j=0;j<h;j++){if(!(j&7))await rest();for(let i=0;i<w;i++){const el=((j+.5)/h-.5)*PI,a=(i+.5)/w*2*PI,x=sin(a)*cos(el),y=cos(a)*cos(el),z=sin(el);if(l===1){A[(l*h+j)*w+i]=e9(seen([x,y,z]));continue}let r=0,g=0,b=0,n=1e-9;for(const s of S){const c=x*s[0]+y*s[1]+z*s[2];if(c<(l?.2:0))continue;const q=(l?exp((c-1)*K):c)*s[3];r+=q*s[4];g+=q*s[5];b+=q*s[6];n+=q}A[(l*h+j)*w+i]=e9([r/n,g/n,b/n])}}
  const W=128,H=64,B=new Uint32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=(j+.5)/H*2-1,el=Math.sign(v)*v*v*PI/2,a=(i+.5)/W*2*PI;B[j*W+i]=e9(seen([sin(a)*cos(el),cos(a)*cos(el),sin(el)]))}
  // and as six colours, low over the road and higher up (light.js)
  const six=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(n=>{let c=[0,0,0],m=0;for(const s of S){const q=max(0,n[0]*s[0]+n[1]*s[1]+n[2]*s[2])*s[3];m+=q;for(let k=0;k<3;k++)c[k]+=q*s[4+k]}return e9(c.map(x=>x/m))}),P=new Uint32Array(2*2*4*6).map((_,i)=>six[i%6]);
  return{env:A,w,h,sky:B,W,H,probes:{ds:500,n:2,u:[-3.6,-1.2,1.2,3.6],h:[.22,1.25],light:btoa(String.fromCharCode(...new Uint8Array(P.buffer)))}}};
// how bright all of it is shown, by the light on the road
const SHOWN=.70/(E[1]*SUN[2]/PI*.62+up[1]*.6);
// what lies behind him in winter is a picture of the road itself, taken with the game (k2/backpic.py). back, up: where the camera stood, metres before the foot of the bank and over it. half: half its width, and high, low: how far it goes up and down from the horizon, all three in metres at a distance of one. x: how far right of its middle he sits
const VIEW={file:'assets/own/winter/view.webp',back:6,up:1.3,half:.4663,high:.33,low:.52,x:-.1},BANK=2.7;
// ---------- behind him: the sky, and the road he stands on, with his shadow
const BACK=/*wgsl*/`
struct B{@builtin(position) p:vec4f,@location(0) u:vec2f};
@vertex fn vb(@builtin(vertex_index) i:u32)->B{var o:B;let q=vec2f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.);o.p=vec4f(q,0.,1.);o.u=q;return o;}
// an evening sky over the mountains, drawn for the narrow strip that the long lens takes in
fn dusk(a:f32,e:f32)->vec3f{let t=clamp(e/.19,0.,1.);var c=mix(vec3f(3.5,1.95,.95),vec3f(1.75,1.22,1.05),smoothstep(0.,.42,t));c=mix(c,vec3f(.50,.70,1.16),smoothstep(.26,1.,t));c*=1.+.42*smoothstep(.12,-.24,a);
 let n=fb2(vec2f(a*7.+3.,e*52.))*.62+fb2(vec2f(a*19.,e*120.+5.))*.38;return mix(c,vec3f(3.2,1.72,1.22),smoothstep(.50,.78,n)*smoothstep(.02,.07,e)*.62);}
fn ridge(x:f32,s:f32)->f32{var h=0.;var k=.50;var q=x*.8;for(var i=0;i<6;i++){h+=k*(1.-abs(vn2(vec2f(q,s+f32(i)*3.7))*2.-1.));k*=.5;q=q*2.13+1.7;}return h;}
// the picture of the winter road lies flat on the ground as far as the bank and stands upright there, so that bank and snow keep their places however near one looks. beyond its edges it goes on as in a mirror. it is one dot as long as it has not come. colours come out of it as the last step (FINAL) will turn them back into what they are in it
@group(1) @binding(0) var view_:texture_2d<f32>;
fn taken(P0:vec3f)->vec3f{var P=P0;/* the snow before its lower edge, on the ground */let near=${(BANK-VIEW.back+VIEW.up/VIEW.low).toFixed(3)};if(P.y<near){P.y=near+1.5*(1.-abs(1.-2.*fract((near-P.y)/3.)));}let q=P-vec3f(${[-VIEW.x,BANK-VIEW.back,VIEW.up].map(x=>x.toFixed(3)).join()});let t=vec2f(.5+q.x/q.y/${(VIEW.half*2).toFixed(4)},(${VIEW.high.toFixed(3)}-q.z/q.y)/${(VIEW.high+VIEW.low).toFixed(3)});
 let m1=mat3x3f(1.76474,-.14703,-.03634,-.67578,1.16025,-.16244,-.08896,-.01322,1.19877);let m2=mat3x3f(.64304,.05927,.00596,.31119,.93144,.06393,.04578,.00929,.93012);
 let c=clamp(m2*textureSampleLevel(view_,sL,1.-abs(fract(t*.5)*2.-1.),0.).rgb,vec3f(0.),vec3f(.99));let a=1.-.983729*c;let b=.0245786-.4329510*c;return max(m1*((sqrt(b*b+4.*a*(.000090537+.238081*c))-b)/(2.*a)),vec3f(0.))/${SHOWN.toFixed(5)};}
// F.free[2].w: 1 in winter
@fragment fn fb(o:B)->@location(0) vec4f{let W_=F.free[2].w;let d=normalize(F.cF.xyz+F.cR.xyz*o.u.x+F.cU.xyz*o.u.y);
 if(W_>.5&&textureDimensions(view_).x>1u){let N=vec3f(0.,0.,1.);let t=(${BANK.toFixed(2)}-F.cam.y)/max(d.y,.01);var P=F.cam.xyz+d*t;if(P.z>=0.){return vec4f(taken(P),1.);}
  P=F.cam.xyz-d*(F.cam.z/d.z);let E=env(N,0);let S=F.sunE.rgb*F.sun.z/PI;return vec4f(taken(P)*(S*shadowR(P,N,o.p.xy).x*(.55+.45*touch_)+E*under(P,N)*touch_)/(S+E),1.);}
 let a=atan2(d.x,d.y);let e=d.z/length(d.xy);let hz=mix(dusk(a,0.)*.62,vec3f(1.20,1.08,1.16),W_*.8);var c=dusk(a,e);let w=F.res.w*F.cU.w*0.+.0011;
 // three ridges behind each other, each deeper in the haze than the one before it. the farthest carries snow, lit from the left
 {let x=a*6.5+2.;let h=.052+.062*ridge(x,1.);let q=vec2f(x*2.1+(h-e)*(18.+9.*sin(x*3.)),(h-e)*34.);let l=smoothstep(.30,.66,.5+(fb2(q+vec2f(.22,0.))-fb2(q-vec2f(.22,0.)))*1.5+(ridge(x+.035,1.)-ridge(x-.035,1.))*2.5);let snow=smoothstep(.46,.62,(e-.03)/max(h-.03,.01)+.22*(fb2(vec2f(a*60.,e*90.))-.5));let k=mix(mix(vec3f(.30,.36,.62),vec3f(.72,.50,.44),l),mix(vec3f(.66,.72,1.02),vec3f(2.5,1.62,1.10),l),snow);c=mix(c,mix(k,hz,.34),smoothstep(w,-w,e-h));}
 {let x=a*8.+7.;let h=.026+.050*ridge(x,5.);let t=smoothstep(.42,.56,fb2(vec2f(a*70.,e*150.))+.9*(.55-e/h));c=mix(c,mix(mix(vec3f(.13,.20,.24),mix(vec3f(1.55,1.20,1.06),vec3f(.10,.15,.20),t),W_),hz,.36),smoothstep(w,-w,e-h));}
 {let x=a*11.+1.;let h=.004+.030*fb2(vec2f(x,3.))+.0065*fb2(vec2f(a*150.,2.));c=mix(c,mix(mix(vec3f(.045,.085,.050),mix(vec3f(.05,.075,.085),vec3f(.95,.85,.90),smoothstep(.52,.70,fb2(vec2f(a*210.,e*260.)))),W_),hz,.17),smoothstep(w,-w,e-h));}
 if(d.z<0.){let t=-F.cam.z/d.z;let P=F.cam.xyz+d*t;let N=vec3f(0.,0.,1.);let px=t*F.cR.w/max(-d.z,.05);let s=shadowR(P,N,o.p.xy).x;let ao=under(P,N);
  // asphalt: small stones, pale and dark, that run together farther off
  let q=P.xy*165.;let g=mix(.5,vn2(q)*.55+vn2(q*2.3+7.)*.45,smoothstep(.012,.002,px));let m=fb2(P.xy*1.7+3.)*.5+fb2(P.xy*6.1)*.5;let alb=vec3f(${ROAD.map(x=>x.toFixed(3)).join()})*(.62+.76*g)*(.80+.40*m);
  // a white line at the edge, and behind it the meadow
  let ed=P.y-2.75-.05*(fb2(P.xy*2.3)-.5);let wl=smoothstep(.065,.055,abs(P.y-2.40))*smoothstep(.30,.42,fb2(P.xy*vec2f(9.,14.))+.12);var al=mix(alb,vec3f(.50,.48,.44)*(.8+.4*g),wl*.85);let gr=smoothstep(0.,.10,ed+.16*(vn2(P.xy*vec2f(21.,5.))-.5))*(1.-W_);
  let bl=vn2(vec2f(P.x*46.,P.y*4.))*.5+vn2(vec2f(P.x*19.+3.,P.y*2.1))*.5;al=mix(al,mix(vec3f(.052,.078,.016),vec3f(.17,.19,.045),bl)*(.65+.7*fb2(P.xy*.8)),gr);
  // in winter: snow that has been ridden hard, with the tracks of runners along it
  if(W_>.5){let tr=vn2(vec2f(P.x*.22+3.,P.y*5.))*.6+vn2(vec2f(P.x*.5,P.y*17.))*.4;al=vec3f(.46,.53,.66)*(.86+.22*m+.20*(g-.5)*smoothstep(.010,.003,px))*(1.-.10*smoothstep(.45,.75,tr));}
  let sun=F.sunE.rgb*mix(F.sun.z,F.sun.z*.55+.38,gr)*s*(.55+.45*touch_);var r=al*(sun/PI+env(N,0)*ao*touch_);r+=envR(normalize(vec3f(d.xy,-d.z+.10)),.6)*envB(vec3f(.04),.6,max(-d.z,.02))*.5*ao*touch_*(1.-gr*.8);
  c=mix(r,mix(hz,mix(vec3f(.11,.17,.055),vec3f(1.30,1.22,1.30),W_),.94),smoothstep(8.,60.,t));}
 // and the bank at its edge, as high as his knee
 if(W_>.5&&d.y>0.){let t=(2.7-F.cam.y)/d.y;let P=F.cam.xyz+d*t;let q=P.xz*vec2f(1.,1.6);let h=.34+.22*fb2(vec2f(P.x*.9,2.))+.07*fb2(vec2f(P.x*6.,5.));let z=P.z/h;
  let b=vec2f(fb2(q*4.+vec2f(.04,0.))-fb2(q*4.-vec2f(.04,0.)),fb2(q*4.+vec2f(0.,.04))-fb2(q*4.-vec2f(0.,.04)))*2.6+vec2f(fb2(q*15.+vec2f(.05,0.))-fb2(q*15.-vec2f(.05,0.)),0.)*1.2;
  let n=normalize(vec3f(-b.x,-1.+.75*z,.55+.9*z-b.y));let r=vec3f(.48,.55,.68)*(F.sunE.rgb*max(0.,dot(n,F.sun.xyz))*(.45+.55*smoothstep(0.,.5,z))/PI+env(n,0)*(.55+.45*smoothstep(-.1,.7,z)));
  c=mix(c,r,smoothstep(1.+w*t/h*1.5,1.-w*t/h*1.5,z)*step(0.,P.z));}
 return vec4f(c,1.);}
`;
// the last step: many dots become one, light becomes colour
const FINAL=/*wgsl*/`
@group(0) @binding(0) var a_:texture_2d<f32>;@group(0) @binding(1) var<uniform> K:vec4f;
struct B{@builtin(position) p:vec4f};
@vertex fn vb(@builtin(vertex_index) i:u32)->B{var o:B;o.p=vec4f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.,0.,1.);return o;}
fn aces(c0:vec3f)->vec3f{let m1=mat3x3f(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);let m2=mat3x3f(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);let c=m1*c0;let q=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(m2*q,vec3f(0.),vec3f(1.));}
@fragment fn ff(o:B)->@location(0) vec4f{let n=i32(K.x);let q=vec2i(o.p.xy)*n;var c=vec3f(0.);for(var y=0;y<n;y++){for(var x=0;x<n;x++){let v=textureLoad(a_,q+vec2i(x,y),0).rgb*K.y;c+=aces(max(v,vec3f(0.)));}}c/=f32(n*n);
 let u=o.p.xy*K.zw-.5;c*=1.-.34*dot(u,u)*1.3;let s=select(1.055*pow(c,vec3f(1./2.4))-.055,c*12.92,c<vec3f(.0031308)); return vec4f(s+(fract(sin(dot(o.p.xy,vec2f(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}
// the same for one of the small pictures, which has nothing behind it: how much is there of each dot is kept
@fragment fn fa(o:B)->@location(0) vec4f{let n=i32(K.x);let q=vec2i(o.p.xy)*n;var c=vec3f(0.);var a=0.;for(var y=0;y<n;y++){for(var x=0;x<n;x++){let v=textureLoad(a_,q+vec2i(x,y),0);let w=clamp(v.a,0.,1.);c+=aces(max(v.rgb*K.y,vec3f(0.)))*w;a+=w;}}c/=max(a,1e-4);a/=f32(n*n);
 return vec4f(select(1.055*pow(c,vec3f(1./2.4))-.055,c*12.92,c<vec3f(.0031308))*a,a);}`;

// how close one looks, by what is being chosen: the height of the middle, how much of him has to be seen from top to bottom, and how much from side to side, in metres
const NEAR={all:[.93,2.26,1.27],top:[1.20,1.24,1.10],legs:[.60,1.42,.90],feet:[.30,.86,.80],head:[1.60,.84,.62]},
  // and on a sledge, where he sits with his feet before him: a fourth number, how far before the middle of the sledge that is
  SITS={all:[.57,1.5,1.45,.10],top:[.77,1.05,.90,-.14],legs:[.42,.95,1.05,.25],feet:[.26,.66,.80,.62],head:[1.04,.76,.60,-.17],hands:[.60,.70,.70,.16]};
// and if he sits higher than on the Davoser (tall in vehicles.js), one looks higher as well: HIGH: what share of that each of them goes up, and to see all of him from farther away
const HIGH={all:.45,top:1,legs:.5,feet:.15,head:1,hands:.9},seated=v=>v.tall?v.sits_??=Object.fromEntries(Object.entries(SITS).map(([k,[z,h,...l]])=>[k,[z+v.tall*HIGH[k],h+(k==='all'?v.tall*1.2:k==='legs'?v.tall*.4:0),...l]])):SITS;
// ---------- the small pictures of what there is to choose: each thing alone and without anything behind it, in the colours it has on whoever chooses. a: from which side, see: as in NEAR and how far to the side, up: how far one looks down on it, own: the parts of his own it is, piece: what it is if he wears something else in the place of those. without own he stands there as a whole
const BOARD=['deck','truck_f','truck_b','wheel_fl','wheel_fr','wheel_bl','wheel_br'],SHIRT=['shirt'],LEGS=['pants','belt','loops'],F_=Math.PI+.42,
  // what he rides on fills its picture. a vehicle for which that does not fit brings its own `see` (vehicles.js). AFT: as he stands there it lies so much farther back than its measures say, metres. without that every board was cut off at its rear end
  AFT=.12,whole=v=>v.see||(v.snow?[.16,.50,v.size.half*2.25,v.size.shift]:v.size.long?[.49,1.32,(v.size.long[1]-v.size.long[0])*.86,(v.size.long[0]+v.size.long[1])/2-AFT]:[v.size.up-.02,.40,v.size.half*1.72,v.size.shift-AFT]);
const TILES={vehicle:{a:.62,see:()=>whole(vehicle(DUMMY)),up:1.7,own:BOARD,piece:()=>piece(vehicle(DUMMY))},sledge:'vehicle',
  build:{a:F_,see:()=>snow?[.64,1.30,.70,.05]:[.95,1.96,.5]},stance:{a:1.571,see:[.93,2.08,.5]},gear:{a:F_,see:()=>snow?[.60,1.12,.70,.05]:[.88,1.50,.5]},
  top:{a:F_+.08,see:[1.17,.94,.94],own:SHIRT,piece:()=>suit(DUMMY)[0]},shirt:{a:.38,see:[1.17,.90,.90],own:SHIRT,piece:()=>suit(DUMMY)[0]},
  legs:{a:F_,see:()=>suit(DUMMY)[1]?.bare?[.785,.54,.5]:[.57,.98,.5],own:LEGS,piece:()=>suit(DUMMY)[1]},pants:'legs',
  high:{a:4.45,see:[.200,.27,.33,-.14],up:.9,own:['shoes','laces','socks',undefined]},shoes:'high',helmet:{a:F_+.2,see:[1.645,.40,.40,.13],own:['helmet']},
  // the clothes of the winter. helmet, goggles, gloves and boots are one piece, and far enough apart that each is alone in its picture
  coat:{a:.38,see:[1.19,.94,.94],own:SHIRT,piece:()=>suit(DUMMY,true)[0]},coatcut:{a:F_+.08,see:[1.19,.98,.98],own:SHIRT,piece:()=>suit(DUMMY,true)[0]},snowpants:{a:F_,see:[.57,1.02,.5],own:LEGS,piece:()=>suit(DUMMY,true)[1]},lid:{a:F_+.5,see:[1.655,.40,.40,.10],own:['helmet'],piece:()=>suit(DUMMY,true)[2]},goggles:{a:F_+.2,see:[1.625,.26,.26,.15],own:['helmet'],piece:()=>suit(DUMMY,true)[2]},boots:{a:4.45,see:[.235,.33,.38,-.14],up:.9,own:['shoes'],piece:()=>suit(DUMMY,true)[2]},gloves:{a:F_,see:[1.0,.46,.46,1.17],own:['gloves'],piece:()=>suit(DUMMY,true)[2]}};
for(const[k,q]of Object.entries(TILES)){const t=typeof q==='string'?TILES[q]:q;TILES[k]=t;if(Array.isArray(t.own))t.own=new Set(t.own)}
const pause=()=>new Promise(f=>setTimeout(f)),SR=2048;
// he: the rider as main.js fetches him. he(): his header and his lists, he.known(): what is known of him before that, he.file(name): one of his pictures
const make=he=>{
  let gone=false,bad='',D=null,cur=null;const BU=GPUBufferUsage,TU=GPUTextureUsage,VF=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,ST=BU.STORAGE,hdr='rgba16float',fmt=navigator.gpu?.getPreferredCanvasFormat();
  const buf=(a,usage)=>filled(D,a,usage),still=()=>{if(gone)throw new Error('the mirror is gone')};
  const end=()=>{gone=true;one=null;const c=cur;cur=null;c?.failed?.();D?.destroy()};
  // ---------- the card and the programs, which take longest the first time. for these it is enough to know what he looks like (known in own.js), so they are made while his files are on their way
  let card=null;const first=()=>card??=(async()=>{
    const[K,ad]=await Promise.all([he.known(),navigator.gpu?.requestAdapter({powerPreference:'high-performance'})]);if(!ad)throw new Error('no graphics adapter');still();
    D=await ad.requestDevice({requiredLimits:{maxStorageBuffersPerShaderStage:min(10,ad.limits.maxStorageBuffersPerShaderStage)}});if(gone)D.destroy();still();inTurn(D);D.addEventListener('uncapturederror',e=>{bad=bad||e.error.message;console.error(e.error.message)});D.lost.then(()=>{if(!gone)end()});
    const PICS=K.pics,tx=(b,o={})=>({binding:b,visibility:VF,texture:o}),a2={viewDimension:'2d-array'},dp={sampleType:'depth'};
    // nothing of the world's pictures for a rider who has some himself: a device need not offer more than sixteen at once
    const GREYS=PICS?[]:[8,9,12,13,15,16,18,19],bgl=D.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}},{binding:1,visibility:VF,sampler:{}},{binding:2,visibility:VF,sampler:{}},{binding:3,visibility:VF,sampler:{type:'comparison'}},tx(4),tx(5,a2),tx(6,dp),tx(7,dp),tx(10),tx(11,dp),...[...GREYS,17].map(i=>tx(i,a2))]}),sbgl=D.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}}]}),vbgl=D.createBindGroupLayout({entries:[tx(0)]}),rbgl=D.createBindGroupLayout({entries:[...[0,1,2,3,4].map(b=>({binding:b,visibility:GPUShaderStage.VERTEX,buffer:{type:'read-only-storage'}})),...(PICS?sheeted(GPUShaderStage.VERTEX,GPUShaderStage.FRAGMENT):[])]});
    const mod=c=>D.createShaderModule({code:c}),pl=(...l)=>D.createPipelineLayout({bindGroupLayouts:l}),rM=mod(COMMON+K.shader()),bM=mod(COMMON+BACK),fM=mod(FINAL),tl={topology:'triangle-list'};
    const[kS,kN,pR,pS,pB,pF,pA]=await Promise.all([D.createComputePipelineAsync({layout:'auto',compute:{module:mod(SKIN)}}),D.createComputePipelineAsync({layout:'auto',compute:{module:mod(NORM)}}),
      D.createRenderPipelineAsync({layout:pl(bgl,rbgl),vertex:{module:rM,entryPoint:'vs'},fragment:{module:rM,entryPoint:'fs',targets:[{format:hdr},{format:hdr,writeMask:0}]},primitive:tl,depthStencil:{format:'depth32float',depthCompare:'greater',depthWriteEnabled:true}}),
      D.createRenderPipelineAsync({layout:pl(sbgl,rbgl),vertex:{module:rM,entryPoint:'vsS'},primitive:tl,depthStencil:{format:'depth32float',depthCompare:'less',depthWriteEnabled:true,depthBias:1,depthBiasSlopeScale:1.5}}),
      D.createRenderPipelineAsync({layout:pl(bgl,vbgl),vertex:{module:bM,entryPoint:'vb'},fragment:{module:bM,entryPoint:'fb',targets:[{format:hdr},{format:hdr,writeMask:0}]},primitive:tl,depthStencil:{format:'depth32float',depthCompare:'always',depthWriteEnabled:false}}),
      D.createRenderPipelineAsync({layout:'auto',vertex:{module:fM,entryPoint:'vb'},fragment:{module:fM,entryPoint:'ff',targets:[{format:fmt}]},primitive:tl}),
      D.createRenderPipelineAsync({layout:'auto',vertex:{module:fM,entryPoint:'vb'},fragment:{module:fM,entryPoint:'fa',targets:[{format:fmt}]},primitive:tl})]);still();
    return{GREYS,bgl,sbgl,vbgl,rbgl,kS,kN,pR,pS,pB,pF,pA}})().catch(e=>{card=null;throw e});
  // ---------- what all of them share: the rider's lists and pictures on the card, the light and the sky. in small steps, so that the page goes on meanwhile
  let stage=null;const second=()=>stage??=(async()=>{
    const early=first(),light=lightOf(pause);early.catch(()=>{});light.catch(()=>{});const{meta:M,lists}=await he(),PICS=M.pictures||null;while(!D){await Promise.race([early,pause()]);still()}
    // his pictures, the print on his shirt last
    const files=Promise.all([...(PICS?PICS.files:[]),PRINT].map(n=>he.file(n)));files.catch(()=>{});
    const{NV,ncl,NB}=M,{rest:bnd,pid,bi,bw:bww,tri}=lists,bA=new Float32Array(NV*4),bw=new Uint32Array(NV*4);
    for(let i=0;i<NV;i++){const k=i*4;bA[k]=bnd[i*3];bA[k+1]=bnd[i*3+1];bA[k+2]=bnd[i*3+2];bA[k+3]=pid[i];bw[k]=bi[k]|bi[k+1]<<8|bi[k+2]<<16|bi[k+3]<<24;bw[k+1]=(bww[k]|bww[k+1]<<8|bww[k+2]<<16|bww[k+3]<<24)>>>0}
    await pause();const[cnt,adj]=ring(tri,NV,M.same);await pause();still();const B={bind:buf(bA,ST),bw:buf(bw,ST),off:buf(cnt,ST),adj:buf(adj,ST),tri:buf(tri.slice(),BU.INDEX),uv:PICS&&buf(lists.uv,ST)},T_=told(NV,ncl,NB),skU=buf(T_.head,BU.UNIFORM);
    const spots=['wheel_fl','wheel_fr','wheel_bl','wheel_br','puck_l','puck_r'].map(n=>{const p=M.parts.find(q=>q.name===n),c=[0,0,0];for(let i=p.off;i<p.off+p.n;i++)for(let j=0;j<3;j++)c[j]+=bnd[i*3+j]/p.n;return{c,b:M.bones.indexOf(n[0]==='w'?n:'hand_'+n[5])}}),closet=new Closet(M,a=>buf(a,ST),D);
    const c=await early,L=await light,soft=new Soft(L.probes,M,bnd,spots,{at:()=>({x:0,y:0,z:0,h:0,k:0,g:0}),len:1000}),im=await files;still();
    // ---------- pictures: the print. everything else that the shaders could ask for is one grey dot
    const T=(w,h,f,n=1,l=1)=>D.createTexture({size:[w,h,n],format:f,mipLevelCount:l,usage:TU.TEXTURE_BINDING|TU.COPY_DST|TU.RENDER_ATTACHMENT}),sL=D.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear'}),sW=D.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',addressModeU:'repeat',addressModeV:'repeat',maxAnisotropy:8}),sC=D.createSampler({magFilter:'linear',minFilter:'linear',compare:'less-equal'});
    const print=await createImageBitmap(im.pop(),{colorSpaceConversion:'none',premultiplyAlpha:'premultiply'}),his=PICS?await upload(D,im,LITE?PICS.size>>1:PICS.size):null;still();
    const{width:w0,height:h0}=print,nl=Math.floor(Math.log2(w0))+1,art=T(w0,h0,'rgba8unorm',1,nl),mipM=D.createShaderModule({code:`@group(0) @binding(0) var t:texture_2d<f32>;@group(0) @binding(1) var s:sampler;struct O{@builtin(position) p:vec4f,@location(0) u:vec2f};@vertex fn vs(@builtin(vertex_index) i:u32)->O{var o:O;let q=vec2f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.);o.p=vec4f(q,0.,1.);o.u=q*vec2f(.5,-.5)+.5;return o;}@fragment fn fs(o:O)->@location(0) vec4f{return textureSampleLevel(t,s,o.u,0.);}`}),mipP=D.createRenderPipeline({layout:'auto',vertex:{module:mipM},fragment:{module:mipM,targets:[{format:'rgba8unorm'}]},primitive:{topology:'triangle-list'}});
    {const e=D.createCommandEncoder();D.queue.copyExternalImageToTexture({source:print},{texture:art,premultipliedAlpha:true},[w0,h0]);const v=m=>art.createView({dimension:'2d',baseMipLevel:m,mipLevelCount:1});for(let i=1;i<nl;i++){const r=e.beginRenderPass({colorAttachments:[{view:v(i),loadOp:'clear',storeOp:'store'}]});r.setPipeline(mipP);r.setBindGroup(0,D.createBindGroup({layout:mipP.getBindGroupLayout(0),entries:[{binding:0,resource:v(i-1)},{binding:1,resource:sL}]}));r.draw(3);r.end()}D.queue.submit([e.finish()])}
    const grey=T(1,1,'rgba8unorm');D.queue.writeTexture({texture:grey},new Uint8Array([128,128,128,255]),{bytesPerRow:4},[1,1]);const lit=(a,w,h)=>{const t=D.createTexture({size:[w,h,1],format:'rgb9e5ufloat',usage:TU.TEXTURE_BINDING|TU.COPY_DST});D.queue.writeTexture({texture:t},a,{bytesPerRow:w*4,rowsPerImage:h},[w,h,1]);return t},skyT=lit(L.sky,L.W,L.H),envT=lit(L.env,L.w,L.h*6),shR=T(SR*2,SR,'depth32float'),none=T(4,4,'depth32float');
    {const e=D.createCommandEncoder();e.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:none.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}}).end();D.queue.submit([e.finish()])}
    const flat=t=>t.createView({dimension:'2d'}),all=t=>t.createView({dimension:'2d-array'}),G=all(grey),res=b=>({buffer:b}),set=(p,l)=>D.createBindGroup({layout:p.getBindGroupLayout(0),entries:l.map((r,i)=>({binding:i,resource:r}))});
    const world=fB=>D.createBindGroup({layout:c.bgl,entries:[[0,{buffer:fB}],[1,sL],[2,sW],[3,sC],[4,flat(skyT)],[5,all(envT)],[6,flat(shR)],[7,flat(none)],[10,flat(grey)],[11,flat(none)],...c.GREYS.map(i=>[i,G]),[17,all(art)]].map(([binding,resource])=>({binding,resource}))}),cutB=PICS&&buf(M.cut,BU.UNIFORM);
    // the winter road behind him: a grey dot until somebody needs it and it has come
    const seenBy=t=>D.createBindGroup({layout:c.vbgl,entries:[{binding:0,resource:flat(t)}]}),behind={set:seenBy(grey),come:()=>behind.p??=he.file(VIEW.file).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(b=>{still();const t=T(b.width,b.height,'rgba8unorm-srgb');D.queue.copyExternalImageToTexture({source:b},{texture:t},[b.width,b.height]);behind.set=seenBy(t)}).catch(e=>{behind.p=null;throw e})};
    // what he wears in the place of T-shirt and jeans (garments.js). until it is there he goes on in what he has on
    const clothes=PICS&&new Garments({D,M,put:a=>buf(a,ST),index:a=>buf(a,BU.INDEX),move:c.kS,ring:c.kN,layout:c.rbgl,own:his,closet,print:n=>he.file('assets/own/'+n),half:LITE,still:true,rest:pause_});
    const rigs={},HEM=(p=>{let m=9;for(let i=p.off;i<p.off+p.n;i++)m=min(m,bnd[i*3+2]);return m})(M.parts[0]);
    return{...c,M,B,adj,tri,T_,skU,soft,closet,clothes,behind,L,shR,world,res,set,HEM,
      rider:(pos,nor,prt)=>D.createBindGroup({layout:c.rbgl,entries:[...[pos,pos,nor,prt,B.bind,...(PICS?[B.uv]:[])].map((b,i)=>({binding:i,resource:{buffer:b}})),...(PICS?[...laid(his),{binding:8,resource:{buffer:cutB}}]:[])]}),
      // a body for each build (own.js), and his movements for each (moves.js), reckoned once
      rigOf:(b,on)=>rigs[b.name+(on?' '+on.key:'')]??=rig(M,spots,b.name,on)}})().catch(e=>{stage=null;throw e});
  // a list that takes long is worked through a little at a time (garments.js)
  let since=0;const pause_=()=>performance.now()-since>6?new Promise(f=>setTimeout(()=>{since=performance.now();f()})):null;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,wanted=i=>MOVES.build[i]||figure(i),wearing=i=>[...suit(i),piece(vehicle(i),i)];
  // ---------- one of those who stand there. what he needs on the card is kept for the next time. j: which one, from the left
  const FL=416,f=new Float32Array(FL),slots=[];let high_=null,asked=null,low=null;
  const slot=(o,j)=>slots[j]??=(()=>{const{NV}=o.M,store=()=>D.createBuffer({size:NV*16,usage:ST}),s={pos:store(),nor:store(),prt:store(),dyn:D.createBuffer({size:o.T_.dyn.byteLength,usage:ST|BU.COPY_DST}),fB:D.createBuffer({size:FL*4+4096+SOFT(2)*16,usage:BU.UNIFORM|BU.COPY_DST}),kU:D.createBuffer({size:16,usage:BU.UNIFORM|BU.COPY_DST}),moves:new Map()};D.queue.writeBuffer(s.fB,FL*4,NOISE);s.world=o.world(s.fB);s.sun=D.createBindGroup({layout:o.sbgl,entries:[{binding:0,resource:{buffer:s.fB}}]});s.him=o.rider(s.pos,s.nor,s.prt);
    // how his points are moved, for each body he may have, and the edges round each of them
    s.move=b=>{let q=s.moves.get(b);if(!q)s.moves.set(b,q=o.set(o.kS,[o.skU,b.rest,o.B.bw,b.folds,b.light,s.dyn,s.pos,s.prt].map(o.res)));return q};s.edges=()=>s.ring=o.set(o.kN,[s.pos,o.B.off,o.B.adj,s.nor].map(o.res));s.edges();return s})();
  // the high-top (own.js): it comes when somebody chooses it. high_: the triangles with it
  const net=(o,i)=>{const{M,tri,B}=o;low??={ib:B.tri,n:tri.length,points:M.low||M.NV,runs:runs(tri,M.parts)};if(M.low===M.NV||!high(i))return low;asked??=o.closet.shoes(B,o.adj).then(h=>{if(gone)return;high_={ib:buf(h.tri,BU.INDEX),n:h.tri.length,points:M.NV,runs:runs(h.tri,M.parts)};for(const s of slots)s?.edges()}).catch(e=>{console.warn(e.message);setTimeout(()=>asked=null,5000)});return high_||low};
  // ---------- how he stands: upright on his board as he rides (clip 2), a little to and fro. t: which moment of it, now: the clock, for the breath of evening air in his clothes (wind.js), from the left past whoever looks
  const pose=(o,s,j,body,t,m,now,on)=>{const{M,T_:{dyn,O,PADS,WIND_},soft,clothes}=o,R=o.rigOf(body,on),{fig,boneQ:bq,boneT:bt}=R;dyn.fill(0);const kf=2*NC+clamp(t*60,0,NC-1.001),i=Math.floor(kf);
    fig.mix([{i,f:kf-i,w:1}],bq,bt);const Q=fig.pose({lean:0},null);folds(dyn,Q,M.bones,{},body.name);if(clothes)dyn.set(clothes.pads(j),PADS);blow(dyn,WIND_,j,{t:now,v:3,air:[...[0,1,2].map(i=>.94*m[i*4]+.34*m[i*4+1]),calm?0:.15]},Q,M.bones);for(let b=0;b<M.NB;b++){const[w,x,y,z,a,c,d]=Q[b];dyn.set([x,y,z,w,.5*(a*w+c*z-d*y),.5*(c*w+d*x-a*z),.5*(d*w+a*y-c*x),-.5*(a*x+c*y+d*z)],O+b*8)}D.queue.writeBuffer(s.dyn,0,dyn);
    const v={r:{m,P:[0,0,0],s:0}};soft.body(0,v,Q,R);soft.body(1,v,Q,R);D.queue.writeBuffer(s.fB,FL*4+4096,soft.pack([v,v],[]))};
  // ---------- one picture of one of them. v: the view (show), SS: how many dots for one on the screen, each way
  let n=0;const size=(o,v,s,SS)=>{const q=min(2,devicePixelRatio||1),[w,h]=v.px||[v.cv.clientWidth,v.cv.clientHeight].map(x=>max(8,Math.round(x*q)));if(v.cv.width!==w||v.cv.height!==h){v.cv.width=w;v.cv.height=h}if(s.col?.width===w*SS&&s.col.height===h*SS)return;for(const t of[s.col,s.vel,s.dep])t?.destroy();[s.col,s.vel]=[0,1].map(()=>D.createTexture({size:[w*SS,h*SS],format:hdr,usage:TU.RENDER_ATTACHMENT|TU.TEXTURE_BINDING}));s.dep=D.createTexture({size:[w*SS,h*SS],format:'depth32float',usage:TU.RENDER_ATTACHMENT});s.fin=o.set(v.px?o.pA:o.pF,[s.col.createView(),o.res(s.kU)]);D.queue.writeBuffer(s.kU,0,new Float32Array([SS,SHOWN,1/w,1/h]))};
  const draw=(o,v,j,t,dt,SS)=>{const s=slot(o,j),{clothes,HEM,shR}=o;if(v.stick){v.va=v.stick*3.2;v.still=0}if(!v.held){v.still+=dt;if(!calm&&v.still>2.6)v.va+=(.42-v.va)*min(1,dt*1.4);else v.va*=exp(-dt*2.2);v.a+=v.va*dt}size(o,v,s,SS);const i=v.who(),g=looks[i][5]===1,W=v.cv.width,Hh=v.cv.height,RW=W*SS,RH=Hh*SS,a=v.a,body=o.closet.wear(wanted(i)),T=v.tile,
      // a shirt or a shoe alone is shown as on somebody who stands, in winter as well
      on=T?.own&&T!==TILES.vehicle?vehicle(i,false):vehicle(i),worn=[...suit(i),piece(on)];
      // the camera: a long lens, so that he stands straight, and goes to what is being chosen. put: numbers into their places in struct Frame
      // what is longer than he is wide has to fit in as a whole, so there one looks at the middle of it
      const N=mount(on).snow?seated(mount(on)):NEAR,see=T?T.see:N[v.near?.()]||N.all,long=see===NEAR.all&&mount(on).size.long,to=long?[see[0],see[1],max(see[2],(long[1]-long[0])*1.1),(long[0]+long[1])/2]:[...see,0],go=calm||T||!v.eye?1:1-exp(-dt*5.5);v.eye=(v.eye||to).map((x,k)=>mix(x,to[k],go));const[z,tall,wide,mid]=v.eye;
      const fov=24.5*PI/180,far=max(tall,wide/(W/Hh))/2/Math.tan(fov/2),C=[-mid*sin(a),-far,z+(T?.up||.33)*tall/2.26],F_=nrm([0,far,z-C[2]]),R=nrm(cross(F_,[0,0,1])),U=cross(R,F_),fy=1/Math.tan(fov/2),fx=fy*RH/RW,cam={c:C,R,U,F:F_},put=(o,l)=>f.set(l,o),I=[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1],m=new Float32Array(I.map((x,j)=>j<3&&g?-x:x));
      pose(o,s,j,body,1.95+.55*sin(t*.55+j*1.7),m,t,clothes?.mounted(worn,body.name)?here(on):null);f.fill(0);put(0,camMat(cam,fx,fy));put(16,camMat(cam,fx,fy));put(32,camMat(cam,fx,fy));put(48,ortho([0,0,.92],SUN,1.5,2.5,6,1.12));f[79]=1;f[78]=2;put(80,m);put(96,m);put(112,[...C,1,...C,28,...mul(R,1/fx),2/(RW*fx),...mul(U,1/fy),-1,...F_,1,...mul(R,1/fx),0,...mul(U,1/fy),0,...F_,0,...SUN,0,...E,0,RW,RH,1/RW,1/RH]);
      put(156,[t,0,1,n,1.5,.045,0,0,0,1,0,HEM,.001,8.5,3,2.24,0,.85,0,0,W,Hh,1,0,0,0,.0007,.5]);put(184,[0,0,0,-1]);put(188,[1,.3,.6,0]);put(192,packed(i,g));f[199]=body.smooth||0;f[203]=+snow;f[266]=2;f[267]=1;put(268,[0,min(i,1),0,0]);for(let k=0;k<3;k++){f[348+k*4+2]=-1e4;f[360+k*4+2]=-1e4}D.queue.writeBuffer(s.fB,0,f);
      const e=D.createCommandEncoder(),him=net(o,i);clothes?.dress(j,worn,body.name,s.dyn,T?.own?v.wears:undefined);const dz=(view,x)=>({view,depthClearValue:x,depthLoadOp:'clear',depthStoreOp:'store'}),donned=k=>{k.setBindGroup(1,s.him);if(clothes)clothes.draw(k,j,him,0,null,T?.own&&(v.wears?NONE:T.own));else{k.setIndexBuffer(him.ib,'uint32');k.drawIndexed(him.n)}};
      {const k=e.beginComputePass(),q=Math.ceil(him.points/64);k.setPipeline(o.kS);k.setBindGroup(0,s.move(clothes?.low(j)?o.closet.bare(body):body));k.dispatchWorkgroups(q);clothes?.run(k,j,0,0);k.setPipeline(o.kN);k.setBindGroup(0,s.ring);k.dispatchWorkgroups(q);clothes?.run(k,j,0,1);k.end()}
      {const k=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:dz(shR.createView(),1)});k.setViewport(0,0,SR,SR,0,1);k.setPipeline(o.pS);k.setBindGroup(0,s.sun);donned(k);k.end()}
      {const c0={loadOp:'clear',storeOp:'store',clearValue:[0,0,0,T?0:1]},k=e.beginRenderPass({colorAttachments:[{view:s.col.createView(),...c0},{view:s.vel.createView(),loadOp:'clear',storeOp:'discard'}],depthStencilAttachment:{...dz(s.dep.createView(),0),depthStoreOp:'discard'}});k.setBindGroup(0,s.world);if(!T){k.setPipeline(o.pB);k.setBindGroup(1,o.behind.set);k.draw(3)}k.setPipeline(o.pR);donned(k);k.end()}
      {const k=e.beginRenderPass({colorAttachments:[{view:v.ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]});k.setPipeline(T?o.pA:o.pF);k.setBindGroup(0,s.fin);k.draw(3);k.end()}D.queue.submit([e.finish()])};
  // ---------- the small pictures. they come one at a time between those of the riders, and what is not there yet is fetched for them, a few things at once. had: those that were made, by what is to be seen on them. todo: the places that wait for one
  const NONE=new Set,had=new Map(),alone=new Map(),bodies=new Set(),todo=new Map(),stand={who:()=>DUMMY,held:true,a:0,va:0};
  const worth=(k,l)=>TILES[k].own?JSON.stringify([k==='shoes'?'high':k,...{top:[l[1],l[7],l[6]],shirt:[l[1],l[7],l[6]],legs:[l[2],l[8],l[6]],pants:[l[2],l[8],l[6]],vehicle:[l[10]],sledge:[l[11]],helmet:[l[4]],coat:[l[12],l[13],l[6]],coatcut:[l[12],l[13],l[6]],snowpants:[l[14],l[6]],boots:[l[15]],lid:[l[16],l[17]],goggles:[l[16],l[17]],gloves:[l[18]]}[k]||[l[3]]]):JSON.stringify([k,snow,...l]);
  const put=(cv,p)=>{const x=cv.getContext('2d');cv.width=p.width;cv.height=p.height;x.drawImage(p,0,0);cv.classList.add('on')};
  // whether all of it is there. what is not is asked for
  const got=o=>{const b=wanted(DUMMY),{clothes}=o,T=stand.tile,ok=(p,k)=>{if(!bodies.has(k)){bodies.add(k);p().then(()=>bodies.add(k+' there')).catch(()=>setTimeout(()=>bodies.delete(k),6000))}return bodies.has(k+' there')};
    if(!ok(()=>o.closet.need(b),b))return false;if(high(DUMMY)&&net(o,DUMMY)!==high_)return false;if(!clothes)return true;
    if(!T.own){if(!clothes.waits(wearing(DUMMY),b))return true;clothes.need(wearing(DUMMY),b).catch(()=>{});return false}
    const q=T.piece?.()||null;stand.wears=null;if(!q)return true;const k=q.file+' '+b;return ok(()=>clothes.alone(q,b).then(w=>alone.set(k,w)),k)&&!!(stand.wears=alone.get(k))};
  const small=o=>{let asked=0;try{for(const[cv,{k,l,w,h}]of todo){if(!cv.isConnected){todo.delete(cv);continue}const T=TILES[k];looks[DUMMY]=l;stand.tile=T;
      if(!got(o)){if(++asked>3)return;continue}todo.delete(cv);const key=worth(k,l);let p=had.get(key);
      if(!p){stand.tile={...T,see:typeof T.see==='function'?T.see():T.see};stand.a=T.a;stand.eye=null;stand.px=[w,h];if(!stand.cv){stand.cv=document.createElement('canvas');stand.ctx=stand.cv.getContext('webgpu');stand.ctx.configure({device:D,format:fmt,alphaMode:'premultiplied'})}draw(o,stand,DUMMY,1.3,0,3);p=document.createElement('canvas');p.width=w;p.height=h;p.getContext('2d').drawImage(stand.cv,0,0);had.set(key,p);put(cv,p);return}
      put(cv,p)}}finally{looks.length=DUMMY}};
  // ---------- those who stand before it
  // whoever is to be seen first comes in what he has chosen, if that is not long in coming, else in T-shirt and jeans at first
  const comes=async(o,v)=>{const i=v.who(),b=wanted(i);const road=snow?o.behind.come().catch(()=>{}):null;await o.closet.need(b);if(o.clothes)await Promise.race([Promise.all([o.clothes.need(wearing(i),b).catch(()=>{}),road]),new Promise(f=>setTimeout(f,snow?6000:700/* in the snow he does not stand there in a T-shirt first */))]);v.ready=true};
  // one round of pictures at a time, and fewer dots when the graphics card falls behind
  const goes=async me=>{const on=()=>cur===me&&!gone;for(const v of me.views)ahead(wearing(v.who()),wanted(v.who()),pause_).catch(()=>{});const o=await second();if(!on())return;me.o=o;for(const v of me.views){v.ctx=v.cv.getContext('webgpu');v.ctx.configure({device:D,format:fmt,alphaMode:'opaque'})}const come=me.views.map(v=>comes(o,v));come.forEach(p=>p.catch(()=>{}));await Promise.any(come);
    let t=0,last=performance.now(),slow=0,seen=0,SS=2;while(on()){const now=performance.now(),dt=min(.05,(now-last)/1000);last=now;t+=dt;const l=me.views.filter(v=>v.ready);for(const v of l)draw(o,v,me.views.indexOf(v),t,dt,SS);if(l.length&&todo.size)small(o);n=(n+1)%64;await D.queue.onSubmittedWorkDone();if(!on())break;if(bad)throw new Error(bad);const ms=performance.now()-now;if(++seen>6){slow=ms>30?slow+1:max(0,slow-.5);if(slow>12&&SS>1){SS=1;slow=0}}for(const v of l)if(!v.cv.classList.contains('on'))v.cv.classList.add('on');await new Promise(requestAnimationFrame)}};
  return{end,
    // while there is time: the programs, then the rest
    warm:()=>second().then(async o=>{const b=wanted(0);await o.closet.need(b);await pause();if(!gone)o.rigOf({name:b})}),
    // views: [{cv: a canvas, who(): whose clothes, 0 to 3, near(): how close one looks, a word of NEAR}]. failed: called when there will be no picture
    // answers {close, turn(j,x): with a stick, -1 to 1, waits(j): whether something he is to wear is still on its way}
    show(views,failed){const me=cur={views,failed};for(const v of views){Object.assign(v,{a:2.1,va:calm?0:.42,held:null,still:0,stick:0,ready:false});const{cv}=v;cv.onpointerdown=e=>{v.held=[e.clientX,v.a];v.va=0;cv.setPointerCapture?.(e.pointerId);cv.classList.add('held')};cv.onpointermove=e=>{if(!v.held)return;const x=v.held[1]-(e.clientX-v.held[0])*.0125;v.va=clamp((x-v.a)*30,-7,7);v.a=x;v.still=0};cv.onpointerup=cv.onpointercancel=()=>{v.held=null;v.still=0;cv.classList.remove('held')}}
      goes(me).catch(e=>{if(cur!==me)return;console.error(e);end()});
      return{close(){if(cur===me)cur=null},turn(j,x){if(views[j])views[j].stick=abs(x)>.15?-x:0},
        // a canvas gets the small picture of kind k (TILES) as it looks on somebody with the looks l
        // he stands there on the longboard with the left foot in front, or in winter sits on the first of the sledges, whatever else is chosen, so that everything is seen from its best side
        tile(cv,k,l,w,h){l=[...l];if(k!=='stance')l[5]=0;if(k!=='vehicle')l[10]=0;if(k!=='sledge')l[11]=0;const p=had.get(worth(k,l));if(p){todo.delete(cv);put(cv,p)}else todo.set(cv,{k,l,w,h})},waits(j){const i=views[j].who();return!!me.o?.clothes?.waits(wearing(i),wanted(i))}}}}};
let one=null;export const mirror=he=>one??=make(he),shut=()=>one?.end();
