// The ground of a road in winter: what lies under the runners at metre s of it, u metres right of its middle, and the bank of snow at its edge. One function for the ride, the picture, the sound and the rumble, so that what one sees is what one feels.
// A run brings its rows as text (run-<name>-snow.js): one number of 32 bits every STEP metres, eight parts of four bits:
//   0 ice: how much of the band is glazed, 1 its middle, -1 .. 1 of the half width, 2 half its width, 20 cm each
//   3 loose snow from the left edge, how far it reaches in, 25 cm each, 4 the same from the right, 5 how deep it lies there
//   6 grit, 7 how clear the ice is: 0 white and dull, 15 dark and blue
// Between two rows the parts are mixed, and noise of whole numbers frays the edges: so the shader (WGSL below) draws exactly what the runners feel, and every computer in a race has the same.
import {RUN,halfAt} from './world.js';import {over} from './sides.js';import {SNOW_AT} from './season.js';import {winter} from './winter.js';import {banked,takes} from './drift.js';
export const STEP=4;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const h2=(i,j)=>{let x=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;x=Math.imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967296};
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const p=h2(i,j),q=h2(i+1,j),r=h2(i,j+1),t=h2(i+1,j+1);return(p+(q-p)*a)*(1-b)+(r+(t-r)*a)*b};
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
// text and back: two letters for three parts would save a quarter, but this is shorter to read: base 64 of the bytes
export const rows=t=>{const n=t.length*6>>5,o=new Uint32Array(n);let b=0,k=0,i=0;for(const c of t){const v=ABC.indexOf(c);for(let q=0;q<6;q++){if(v>>q&1)o[i]|=1<<k;if(++k===32){k=0;if(++i===n)return o}}}return o},
  text=o=>{let t='',v=0,q=0;for(const w of o)for(let k=0;k<32;k++){v|=(w>>>k&1)<<q;if(++q===6){t+=ABC[v];v=q=0}}return q?t+ABC[v]:t};
// R: the rows, s0: the metre of the first one, HW: half the width there. answers in o: ice 0..1, snow 0..1 (how deep the loose snow is), grit 0..1, clear 0..1
export function surface(R,s0,s,u,HW,o={}){
  const f=clamp((s-s0)/STEP,0,R.length-1.001),i=Math.floor(f),t=f-i,a=R[i],b=R[i+1],m=k=>{const p=a>>>k*4&15,q=b>>>k*4&15;return p+(q-p)*t};
  const n=noise(s*.45,u*1.9),n2=noise(s*.16+31,u*.8+7),fray=(n-.5)*.34,l=u+HW,r=HW-u;
  const deep=m(5)/15,from=(d,w)=>1-sst(w*.25-.18,w*.25+.18,d+fray),rim=1-sst(.16,.44,Math.min(l,r)+fray*.6);
  let snow=Math.max(deep*Math.max(from(l,m(3)),from(r,m(4))),rim*.9);
  const w=m(2)*.2,c=(m(1)-7)/7*HW,I=m(0)/15,band=1-sst(w-.16,w+.16,Math.abs(u-c)+fray),glazed=sst(1-I-.12,1-I+.12,n2*.76+.12);
  o.ice=I>0?band*glazed*(1-rim):0;o.snow=snow*(1-o.ice);o.grit=m(6)/15*(.55+.45*n);o.clear=m(7)/15;return o}
// the same for a shader, where all of it lies in a buffer (packed): the metre of the first row, how many there are, the rows, and for each of them half the width of the road there (lane), and how much wider it is ploughed than it was built (past: how far a place on the ground beside it lies beyond that). answers ice, snow, grit, clear. e: how large a dot of the picture is there, along the road and across it
export const WGSL=`@group(0) @binding(${SNOW_AT}) var<storage,read> rows:array<u32>;
fn sh2(i:i32,j:i32)->f32{var x=bitcast<u32>(i)*374761393u+bitcast<u32>(j)*668265263u;x=(x^(x>>13u))*1274126177u;return f32(x^(x>>16u))/4294967296.;}
fn snoise(p:vec2f)->f32{let i=vec2i(floor(p));var a=p-floor(p);a=a*a*(3.-2.*a);return mix(mix(sh2(i.x,i.y),sh2(i.x+1,i.y),a.x),mix(sh2(i.x,i.y+1),sh2(i.x+1,i.y+1),a.x),a.y);}
fn part(w:u32)->array<f32,8>{return array<f32,8>(f32(w&15u),f32((w>>4u)&15u),f32((w>>8u)&15u),f32((w>>12u)&15u),f32((w>>16u)&15u),f32((w>>20u)&15u),f32((w>>24u)&15u),f32(w>>28u));}
fn row_(s:f32)->f32{return clamp((s-f32(rows[0]))/4.,0.,f32(rows[1])-1.001);}
fn wide_of(s:f32,k:u32)->f32{let f=row_(s);let i=u32(f)+2u+k*rows[1];return mix(bitcast<f32>(rows[i]),bitcast<f32>(rows[i+1u]),f-floor(f));}
fn lane(s:f32)->f32{return wide_of(s,1u);}
fn past(q:vec2f)->f32{return abs(q.y)-3.75-wide_of(q.x,2u);}
fn surface(s:f32,u:f32,HW:f32,e:vec2f)->vec4f{
  let f=row_(s);let i=u32(f);let t=f-floor(f);let a=part(rows[i+2u]);let b=part(rows[i+3u]);var m:array<f32,8>;for(var k=0;k<8;k++){m[k]=mix(a[k],b[k],t);}
  let n=mix(snoise(vec2f(s*.45,u*1.9)),.5,smoothstep(.5,2.,e.x*.45+e.y*1.9));let n2=mix(snoise(vec2f(s*.16+31.,u*.8+7.)),.5,smoothstep(.7,2.5,e.x*.16+e.y*.8));let y=(n-.5)*.34;let l=u+HW;let r=HW-u;let q=e.y;
  let deep=m[5]/15.;let rim=1.-smoothstep(.16-q,.44+q,min(l,r)+y*.6);
  let sl=1.-smoothstep(m[3]*.25-.18-q,m[3]*.25+.18+q,l+y);let sr=1.-smoothstep(m[4]*.25-.18-q,m[4]*.25+.18+q,r+y);let snow=max(deep*max(sl,sr),rim*.9);
  let w=m[2]*.2;let c=(m[1]-7.)/7.*HW;let I=m[0]/15.;let band=1.-smoothstep(w-.16-q,w+.16+q,abs(u-c)+y);let g=smoothstep(1.-I-.12,1.-I+.12,n2*.76+.12);
  let ice=select(0.,band*g*(1.-rim),I>0.);return vec4f(ice,snow*(1.-ice),m[6]/15.*(.55+.45*n),m[7]/15.);}
`;
export const packed=({from,rows,half,more})=>{const n=rows.length,a=new Uint32Array(2+3*n);a[0]=from;a[1]=n;a.set(rows,2);a.set(new Uint32Array(half.buffer),2+n);a.set(new Uint32Array(more.buffer),2+2*n);return a};
// ---------- what the ground does to whoever slides on it. roll: what it takes from him, m/s2. grip, brake: how much of what he has on trodden snow the runners hold and his heels brake. plain: snow that has been ridden hard. grit lies on top of the rest: it brakes, and on ice it helps to hold
export const GROUND={plain:{roll:.5,grip:1,brake:1},ice:{roll:0,grip:.54,brake:.36},snow:{roll:2.2,grip:1.12,brake:1.3},grit:{roll:.5,grip:.12,brake:.25}};
const KEYS=['roll','grip','brake'],LAG=.12;   // LAG: so many seconds until it is felt that the ground has changed
// q: how much of each lies there (surface), Y: the numbers of whoever rides (sink, slick in vehicles.js)
export const under=(q,Y={},o={},G=RUN?.GROUND||GROUND)=>{const{sink=1,slick=1}=Y;for(const k of KEYS){const p=G.plain[k];o[k]=p+(G.ice[k]-p)*q.ice*slick+(G.snow[k]-p)*q.snow*sink+G.grit[k]*q.grit*(k==='roll'?1:q.ice)}return o};
// where the runners touch: to the right and ahead of the middle, metres
const FEET=[[-.17,-.3],[.17,-.3],[-.17,.4],[.17,.4]],NONE={ice:0,snow:0,grit:0,clear:0},one={};
export const beneath=(T,s,u,o={})=>{Object.assign(o,NONE);const w=halfAt(s);for(const[a,b]of FEET){const q=surface(T.rows,T.from,s+b,u+a,w,one);o.ice+=q.ice/4;o.snow+=q.snow/4;o.grit+=q.grit/4;o.clear+=q.clear/4}return o};
// what one rider has of it (wx in game.js). on: what lies under him now. ahead: how much it holds at a place farther on, where he would come through there. line: how far from the middle somebody who knows the road rides a little ahead of him, along the row of places that came out fastest
class Under{
  constructor(T,r){Object.assign(this,GROUND.plain,{T,r,on:{...NONE},to:{},of:{},pay:1})}
  step(dt,r){this.r=r;const q=beneath(this.T,r.s+.3,r.u,this.of),w=under(q,r.build,this.to),k=1-Math.exp(-dt/LAG);for(const n of KEYS)this[n]+=(w[n]-this[n])*k;for(const n in q)this.on[n]+=(q[n]-this.on[n])*k}
  best(s){const L=this.T.line,f=clamp((s-this.T.from)/STEP,0,L.length-1.001),i=f|0;return(L[i]+(L[i+1]-L[i])*(f-i))*.1}
  ahead=s=>under(beneath(this.T,s,this.best(s),this.of),this.r.build,this.to).grip;
  line=()=>this.best(this.r.s+this.r.v*.45);
  view(){}   // nothing: that would be rain (main.js). what lies under him the picture and the sound get by a word of their own, under
}
// ---------- the bank of snow at the edge. it holds: whoever slides along it is led on and loses a little, whoever comes at an angle is thrown back into the road, and only who runs into it hard falls. RUB: what it takes along it, m/s2, and less of whoever only crawls, so that he gets away from it with a push or two. BACK, HARD: how fast one comes at it, m/s, for the one and for the other. LOSS: how much of the speed goes for each m/s. SPRING: how much of it comes back
// NEAR: so far from the edge his middle is when his shoulder and his runner touch it: the bank rises from the edge itself, so whoever sat nearer would sit in it. BESIDE: so fast he is brought back to there, m/s: he may have come farther in. LOW: slower than that nobody falls at the edge, for it is snow. where there is no bank, before a square or a car park, nobody has trodden the snow beyond the edge of the road: DEEP is what it takes, m/s2, OUT how fast it leads him back, m/s, and SOFT how far he gets into it at all, m: behind it stand cars and houses
// along says on which side he leans on it, 0 on none: from that comes how he sits (acc in game.js)
const RUB=1.6,BACK=1.4,HARD=4.5,LOSS=.06,SPRING=.3,NEAR=-.3,BESIDE=3,LOW=6,DEEP=6,OUT=.9,SOFT=.8;
const bank=(r,e,dt)=>{const o=Math.sign(r.u),out=r.vu*o,s=r.s,low=r.build.floor??3;r.along=0;
  if(!RUN.SHUT(r.path,s,o)){const h=halfAt(s),x=Math.abs(r.u)-h;if(x<.1)return false;r.v=Math.max(low,r.v-DEEP*sst(0,.4,x)*dt);r.vu+=(-o*OUT-r.vu)*Math.min(1,10*dt);if(x>SOFT)r.u=o*(h+Math.max(SOFT,x-BESIDE*dt));r.hit=Math.max(r.hit||0,.2);return true}
  const w=halfAt(s)-Math.max(-NEAR,r.vehicle.drift?takes(r,r.slip+r.drift)+.03:0),x=Math.abs(r.u)-w;if(x<=0||out>HARD&&r.v>LOW)return false;r.u=o*(w+Math.max(0,x-BESIDE*dt));
  if(out>BACK){r.v=Math.max(low,r.v*(1-LOSS*out));r.vu=-o*out*SPRING;r.hit=Math.max(r.hit||0,.15+.1*out);r.events.push(['bank',out,o]);if(r.vehicle.drift)banked(r,out,o)}else{r.vu=Math.min(0,out)*o;r.v=Math.max(low,r.v-RUB*Math.min(1,r.v/LOW)*dt);r.along=o}return true};
// how high it lies above the edge of the road, d metres beyond that. sd: 1 right, -1 left. behind it the snow lies as deep as a winter leaves it, less and less toward where nobody has shovelled
const h1=x=>{const k=Math.sin(x*127.1)*43758.5453;return k-Math.floor(k)},n1=x=>{const i=Math.floor(x),f=x-i;return h1(i)+(h1(i+1)-h1(i))*f*f*(3-2*f)};
export const heap=(s,sd,d)=>{const q=sd*41,H=.42+.30*n1(s*.021+q)+.22*n1(s*.23+q)+.12*n1(s*.9+q*3);return H*sst(.02,.46,d)*(1-sst(.75,2.1,d))+.34*sst(.5,2,d)*(1-sst(7,15,d))};
// ---------- a road in winter, made from the one of the summer: with this the rest of the run file is as for any piece of it (parts.js)
// from, rows, line: the ground (run-<name>-snow.js). WIDE: how wide it is ploughed: half of that, from half the width of the asphalt. OPEN: [from, to, side]: where there is no bank before what is paved beside the road, side 1 right, -1 left, 0 both. LIFT: how much more of the sky's light the run gives its land where a mountain keeps the sun off it (WOOD in run-albula-look.js, two thirds of that): the snow on the road gets the same, or it is grey as asphalt beside a white bank. everywhere else nobody has ploughed the side roads, and it runs across them
export const snowed=(road,{from,rows:t,line,WIDE,OPEN=[],LIFT=0})=>{const T={from,rows:rows(t),line:Int8Array.from(atob(line),c=>c.charCodeAt(0))},h=T.half=Float32Array.from(T.rows,(_,i)=>WIDE(road.HALF(from+i*STEP))),HALF=s=>{const f=clamp((s-from)/STEP,0,h.length-1.001),i=f|0;return h[i]+(h[i+1]-h[i])*(f-i)},
  SHUT=(path,s,o)=>!OPEN.some(([a,b,d])=>s>a&&s<b&&(!d||d===o))||over(path,s,o*(HALF(s)+.8))>0;
  T.more=h.map((x,i)=>x-road.HALF(from+i*STEP));T.data=packed(T);
  return{...road,SNOW:true,HALF,BUILT:road.HALF,TABLE:T,SHUT,BANK:bank,ICE:(s,u)=>surface(T.rows,from,s,u,HALF(s)).ice,weather:r=>new Under(T,r),FOLK:false,HERDS:false,TOW:[],CARS:[],MEET:[],PAIRS:[],WILD:undefined,WILDS:undefined,BUSY:undefined,FLOCKS:[],EVENTS:{},PARKED:false,MILD:undefined,SKIP:/^g[A-E]$/,shaders:(l,c)=>winter(l,road.shaders?road.shaders(l,c):c,LIFT),   // SKIP: no grass looks out of it
    // HEAP: how much higher the ground lies than in summer, at metre s, u from the middle: level where the road has been ploughed wider, then the bank
    HEAP:(path,s,u)=>{const o=Math.sign(u),d=Math.abs(u)-HALF(s);return d<0||!SHUT(path,s,o)?0:heap(s,o,d)},
    make(kit){const q=road.make(kit);return{...q,profile:(s,u)=>{const d=Math.abs(u)-HALF(s);return d<0?-.02:Math.max(q.profile(s,u),d<.5?-.05:-9)+heap(s,Math.sign(u),d)}}}}};
