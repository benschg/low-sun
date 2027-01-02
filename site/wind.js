// The wind of the ride in his clothes: how the air fills his shirt, lets the hems flap and sends small waves down the cloth. The stored shapes (wear.js) say how the clothes lie in his posture, the wind comes on top of them, on the graphics card, for every point by itself: for the full rider, the pieces he wears (garments.js), the wardrobe and the levels (levels.js) with the same lines.
// The air comes from where he rides to and not from "behind him". On the side it leaves (lee) the cloth is free, on the side it hits it is pressed onto him and stays. So in a slide, when he stands across, another side of him flaps.
// Cloth is only ever moved outward or along the air on the lee side, never inward: what did not come through him in the stored shapes does not come through now. Before his forearms and thighs it stops (LIMBS).
// It does not go round in a loop: every wave is as long and as high as chance has it, and chance travels down the cloth with it.
const{min,max,exp,floor,hypot,sin}=Math,{PI}=Math,mix=(a,b,t)=>a+(b-a)*t;
// ?wind=0 in the address: none, to compare
const ON=+(new URLSearchParams(globalThis.location?.search||'').get('wind')??1);
// what the shirt must not be blown into, at rest, metres, two and two the ends of a limb: upper arm and elbow, elbow and finger roots, the middle of the thigh and the knee, below the knee and the calf (for shorts), left (the right is its mirror), each with the bone it hangs on, and how thick
const LIMBS=[['upperarm',[.290,-.017,1.281],.068],['lowerarm',[.383,-.016,1.175],.062],['lowerarm',[.383,-.016,1.175],.062],['hand',[.557,-.265,1.008],.062],['thigh',[.113,-.030,.720],.098],['thigh',[.144,-.035,.510],.085],['calf',[.172,-.005,.370],.050],['calf',[.185,.010,.250],.060]],SIDES=[['_l',1],['_r',-1]];
// how many numbers one rider needs: the way the air goes in his own frame and how strong it is. how many flaps there have been, how upright he stands, chance, 1 for somebody thrown off his board. then the limbs
export const AIR=8+LIMBS.length*2*4;
const hash=n=>{const x=sin(n*12.9898+4.1)*43758.5453;return x-floor(x)},chance=x=>{const i=floor(x),f=x-i;return mix(hash(i),hash(i+1),f*f*(3-2*f))};
// how strong it is at so many metres a second: nothing up to 15 km/h, 0.8 at 50, 1.2 at 80, and it grows more slowly from there. it has to show from the riding camera at 50 already
export const strength=v=>{const x=max(0,v-4.2)/18,y=x**.65;return 1.35*y/(1+.15*y)};
// flaps of the hem in a second
export const beat=v=>1+7*(1-exp(-v/17));
const had=[];let ids=null,of=null;
// writes them into o from at on. nr: which rider, he has a chance of his own. v: how fast, metres a second, t: his clock, way: where he moves to in the world, any length, m: his frame in the world. lee: 0 to 1, how deep he rides in somebody's slipstream. Q: his bones, w x y z first, names: theirs. o has his shares of the shapes already, from 0 on. flaps: so many times as strong as on somebody who stands, for clothes the wind blows along and not against. air: instead of all that, [x,y,z in his own frame, strength], for the mirror
export const blow=(o,at,nr,{v=0,t=0,way,m,lee=0,fallen=0,upright=1,flaps=1,air},Q,names)=>{
  if(of!==names){of=names;ids=LIMBS.map(([b])=>SIDES.map(([s])=>names.indexOf(b+s)))}
  const s=had[nr]??={t:NaN,n:hash(nr+3)*400,v:0,f:1,a:[0,-1,0]},dt=t-s.t,cut=!(dt>=0&&dt<.4);s.t=t;
  let a=air;if(!a){const l=hypot(...way)||1;a=[0,1,2].map(i=>-(way[0]*m[i*4]+way[1]*m[i*4+1]+way[2]*m[i*4+2])/l)}
  // cloth takes a moment to find out: a quarter of a second for the speed, less for the direction
  const k=cut?1:1-exp(-dt/.25),j=cut?1:1-exp(-dt/.09);s.v+=(v-s.v)*k;s.f+=(flaps-s.f)*k;for(let i=0;i<3;i++)s.a[i]+=(a[i]-s.a[i])*j;const l=hypot(...s.a)||1;s.n=(s.n+(cut?0:dt)*beat(s.v))%3e4;
  // gusts: a slow one, and a quick one on it
  const c=nr*17.3,gust=.66+.56*chance(t*.6+c)+.24*chance(t*2.1+c+50),w=(air?air[3]:strength(s.v)*s.f*(1-.55*lee)*(1-.25*fallen))*gust*ON;
  o.set([s.a[0]/l,s.a[1]/l,s.a[2]/l,w, s.n,upright,c,fallen],at);let p=at+8;
  SIDES.forEach(([,x],e)=>LIMBS.forEach(([,[a,b,c],r],i)=>{const[W,X,Y,Z,A,B,C]=Q[ids[i][e]],v=[a*x,b,c],t=[2*(Y*v[2]-Z*v[1]),2*(Z*v[0]-X*v[2]),2*(X*v[1]-Y*v[0])];o[p++]=v[0]+W*t[0]+Y*t[2]-Z*t[1]+A;o[p++]=v[1]+W*t[1]+Z*t[0]-X*t[2]+B;o[p++]=v[2]+W*t[2]+X*t[1]-Y*t[0]+C;o[p++]=r}))};
// for the shaders. get(n): how a shader reads the n-th four of these numbers, of whoever air_at says. blown(): how far a point is moved, in his frame. r: the point at rest, id: what it belongs to (0 shirt, 1 trousers), edge: where that ends, 0 for T-shirt and long trousers, otherwise how far out the sleeves go or how high up the legs begin, give: 1, or less for thicker cloth, and then the ribs at its hem hold still, but not at trousers, nor at a jacket of the winter, which has none (below .4). 2 more: light stiff cloth with nothing in it, the ski jacket: folds run over it. q: how it is turned, p: where it is
export const WIND=get=>/*wgsl*/`
var<private> air_at:u32;
fn w_h(n:f32)->f32{return fract(sin((n-1024.*floor(n/1024.))*12.9898+4.1)*43758.5453);}
fn w_c(x:f32)->f32{let i=floor(x);let f=x-i;return mix(w_h(i),w_h(i+1.),f*f*(3.-2.*f));}
// one flap after the other, 0 to about 1, steep in front: x counts them, s is a chance of its own
fn w_flap(x:f32,s:f32)->f32{let a=6.2832*x+2.6*w_c(x*.57+s);return (.5+.5*sin(a+.5*sin(a)))*(.30+.95*w_c(x*.36+s+9.));}
// loose cloth swings across the air like the end of a flag, -1 to 1 and back. side: how far a point lies to the right of him as the air sees it. where the swing would press it into him it stays
fn w_swing(x:f32,s:f32,side:f32)->f32{let a=6.2832*x+2.6*w_c(x*.61+s+3.);let y=sin(a+.35*sin(a))*(.35+.90*w_c(x*.43+s+21.));return y*smoothstep(-.45,.45,side*sign(y));}
fn w_turn(q:vec4f,v:vec3f)->vec3f{return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
fn w_gap(p:vec3f,a:vec4f,b:vec4f)->f32{let e=b.xyz-a.xyz;let h=clamp(dot(p-a.xyz,e)/dot(e,e),0.,1.);return length(p-a.xyz-e*h)-mix(a.w,b.w,h);}
fn blown(r:vec3f,id:u32,edge:f32,gives:f32,q:vec4f,p:vec3f)->vec3f{
 let rattles=gives>1.5;let give=gives-select(0.,2.,rattles);
 let A=${get(0)};if(A.w<.003||id>1u){return vec3f(0.);}let B=${get(1)};let n=B.x;let s=B.z;let ax=abs(r.x);let sd=s+3.*step(0.,r.x);var o:vec3f;var out=0.;var along=0.;var over=0.;var room=1.;let L=normalize(cross(A.xyz,vec3f(0.,0.,1.))+vec3f(1e-5,0.,0.));
 if(id==0u){
  // when he crouches his chest lies on his thighs, there it stays. the sleeve, and how far down it. it ends in the middle of the upper arm, or at the wrist: then it is tight at the elbow and hangs under the forearm
  let sl=smoothstep(0.,.045,ax-.205-.3*max(0.,1.25-r.z));let m=vec3f(ax,r.yz);let u=m-vec3f(.19839,-.01765,1.38684);let al=dot(u,vec3f(.65656,.0064,-.75421));let w=m-vec3f(.38314,-.01585,1.17461);let f=dot(w,vec3f(.50356,-.71770,-.48098));
  if(sl>.5){let fore=f>0.&&edge>.4;o=normalize(select(u-vec3f(.65656,.0064,-.75421)*al,w-vec3f(.50356,-.71770,-.48098)*f,fore)+vec3f(0.,1e-5,0.));}else{o=normalize(vec3f(ax*.5,r.y+.03,0.)+vec3f(0.,1e-5,0.));}o.x*=select(-1.,1.,r.x>=0.);
  let e=dot(w_turn(q,o),A.xyz);let lee=smoothstep(-.5,.3,e)*(1.-.9*(1.-B.y)*smoothstep(-.03,-.11,r.y)*(1.-sl));let dn=1.36-r.z;let ways=r.x*1.5+r.y*1.1;
  if(sl>.5){let g=select(smoothstep(.05,.18,al),max(.6*smoothstep(.05,.14,al)*smoothstep(.27,.20,al),smoothstep(.03,.11,f)*(.25+.75*smoothstep(.25,.19,f))),edge>.4)*(sl*2.-1.)*mix(.25,1.,smoothstep(-.9,-.1,o.x*select(-1.,1.,r.x>=0.)*.754+o.z*.656));
   let y=w_flap(select(al,.28+f,f>0.&&edge>.4)/.30+r.y*2.-n*1.27,sd);out=g*lee*(.006+.021*y);along=g*lee*.018*y;}
  else{let back=smoothstep(1.34,1.10,r.z);let h=smoothstep(1.15,.87,r.z);let side=dot(w_turn(q,o),L);
   // the bag of air: it breathes, and leans to one side and then to the other. the flapping hem. the small waves
   let bag=.040*back*(1.-.45*h)*(.28+1.05*w_c(n*.30+s))*(1.+.8*(2.*w_c(n*.19+s+31.)-1.)*side);let y=h*sqrt(h)*w_flap(dn/.50+ways-n,s);
   out=lee*(1.-2.*sl)*(bag+.026*y+.0075*back*w_flap(dn/.14+ways*.6-n*1.45,s+5.));along=lee*(1.-2.*sl)*.022*y;over=lee*(1.-2.*sl)*.030*(.25*back+.75*h)*w_swing(dn/.75-n*.52,s,side);
   // the ski jacket is too stiff to billow. two trains of folds run down it aslant, one from each side, sharp on their backs, and cross in the middle: they stand out most where both meet
   if(rattles){let low=smoothstep(1.38,1.20,r.z);let a=w_flap(dn/.21+r.x*2.9-n*1.15,s+11.);let b=w_flap(dn/.26-r.x*2.4-n*.97,s+23.);out=lee*(1.-2.*sl)*(bag*.55+.016*y+low*(.0105*a*a+.0085*b*b));along*=.8;over*=.8;}
   for(var k=0u;k<16u;k+=2u){if((k&7u)==6u){continue;}let a=${get('2u+k')};let b=${get('3u+k')};room=min(room,w_gap(p,a,b));}}
 }else{
  // trousers: the seat goes round him, below it each leg goes round its own middle. where they are tight they stay: over the knee, and over seat and thighs when he crouches
  let z=r.z;let leg=clamp((z-.10)/.72,0.,1.);let cx=mix(.198,.108,leg*leg*(3.-2.*leg));let hip=smoothstep(.70,.86,z);o=normalize(mix(vec3f(ax-cx,r.y+.02,0.),vec3f(ax*.5,r.y+.03,0.),hip)+vec3f(0.,1e-5,0.));o.x*=select(-1.,1.,r.x>=0.);
  let O=w_turn(q,o);let e=dot(O,A.xyz);let side=dot(O,L);let lee=smoothstep(-.35,.45,e);let loose=mix(.45,1.,B.y);let up=.86-z;let ways=r.x*1.3+r.y*2.1;
  let thigh=smoothstep(.56,.64,z)*smoothstep(.835,.76,z)*loose*smoothstep(-.07,-.03,ax-cx)*(1.-.9*(1.-B.y)*smoothstep(.0,-.05,r.y));let ripple=(.3+.7*lee)*w_flap(up/.17+ways-n*1.2,sd+5.);
  if(edge>.2){let h=smoothstep(edge+.19,edge+.01,z);let y=h*w_flap(up/.30+ways-n*.95,sd);out=lee*(.008*h+.014*y)+.012*thigh*ripple;along=lee*(.006*h+.018*y);over=lee*h*.022*w_swing(up/.6-n*.55,sd,side);}
  else{let calf=smoothstep(.45,.33,z);let h=smoothstep(.26,.05,z);let y=h*w_flap(up/.42+ways-n*.87,sd);out=(.018*thigh+.023*calf*(1.-.4*h))*ripple+.008*lee*y;along=lee*(calf*.026*(.30+1.05*w_c(n*.31+sd))+.030*y);over=lee*(.6*calf+.4*h)*.056*w_swing(up/.9-n*.5,sd,side);}
  for(var k=2u;k<16u;k+=4u){if((k&7u)==6u&&edge<.2){continue;}let a=${get('2u+k')};let b=${get('3u+k')};room=min(room,w_gap(p,a,b));}}
 let d=(w_turn(q,o)*out+A.xyz*along+L*over)*A.w*give*select(1.,smoothstep(.86,.95,r.z),id==0u&&give<1.&&give>.4&&!rattles);let l=length(d);if(l<1e-5||room<=0.){return vec3f(0.);}let x=l/(room*.8);return d/sqrt(sqrt(1.+x*x*x*x));}
`;
