// The ground of a road in winter: what lies under the runners at metre s of it, u metres right of its middle, and the bank of snow at its edge. One function for the ride, the picture, the sound and the rumble, so that what one sees is what one feels.
// A run brings its rows as text (run-<name>-snow.js): two numbers of 32 bits every STEP metres. the first, eight parts of four bits:
//   0, 1 how far the left and the right track are polished: the wheels of the buses that climb have done that, and where none drives the runners of those who sit beside each other. 2, 3 the same for the snow beside the tracks, left and right of the middle: water that has run across and frozen, heels
//   4 loose snow from the left edge, how far it reaches in, 25 cm each, 5 the same from the right, 6 how deep it lies there, 7 grit
// the second: 8 bits for the middle between the two tracks, 3 cm each from 4 m left of the road's, then four bits each: how far the tracks are from that, 10 cm each, half the width of one, 4 cm each, how clear the ice is, 0 white and dull, 15 dark, how much loose snow has been blown and scraped over the tracks, how rough it is between them
// Ice never lies there as a band. the parts only say how much of a place is polished: whether a dot of it is ice comes from noise in three sizes, so it lies in patches of a metre to eight with torn edges, thin and white where it ends (ice in surface)
// Between two rows the parts are mixed, and the noise is one of whole numbers: so the shader (WGSL below) draws exactly what the runners feel, and every computer in a race has the same.
import {RUN,halfAt} from './world.js';import {over} from './sides.js';import {SNOW_AT} from './season.js';import {winter} from './winter.js';import {Banks,Ridge,rise} from './bank.js';import {sledge} from './sledge.js';import {banked,takes} from './drift.js';import {lands} from './settles.js';
export const STEP=4;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const h2=(i,j)=>{let x=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;x=Math.imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967296};
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const p=h2(i,j),q=h2(i+1,j),r=h2(i,j+1),t=h2(i+1,j+1);return(p+(q-p)*a)*(1-b)+(r+(t-r)*a)*b};
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
// text and back: two letters for three parts would save a quarter, but this is shorter to read: base 64 of the bytes
export const rows=t=>{const n=t.length*6>>5,o=new Uint32Array(n);let b=0,k=0,i=0;for(const c of t){const v=ABC.indexOf(c);for(let q=0;q<6;q++){if(v>>q&1)o[i]|=1<<k;if(++k===32){k=0;if(++i===n)return o}}}return o},
  text=o=>{let t='',v=0,q=0;for(const w of o)for(let k=0;k<32;k++){v|=(w>>>k&1)<<q;if(++q===6){t+=ABC[v];v=q=0}}return q?t+ABC[v]:t};
// R: the rows, s0: the metre of the first one, HW: half the width there. answers in o: ice 0..1, snow 0..1 (how deep the loose snow is), grit 0..1, clear 0..1, pack 0..1 (snow that wheels have pressed smooth)
export function surface(R,s0,s,u,HW,o={}){
  const f=clamp((s-s0)/STEP,0,R.length/2-1.001),i=Math.floor(f),t=f-i,a=R[2*i],b=R[2*i+2],c=R[2*i+1],d=R[2*i+3],m=k=>{const p=a>>>k*4&15,q=b>>>k*4&15;return p+(q-p)*t},w=k=>{const p=c>>>k&15,q=d>>>k&15;return p+(q-p)*t},mid=((c&255)+((d&255)-(c&255))*t)/32-4;
  const n1=noise(s*.37+u*.45,u*1.25-s*.07+3.7)-.5,n2=noise(s*.85+u*1.3+n1*1.6,u*3.5-s*.21+17.3)-.5,n3=noise(s*1.9+u*2.6+n2*1.2,u*9.6-s*.61+5.1)-.5,n=n1*.76+n2*.44+n3*.23,fray=(n1*.5+n2)*.34;
  const e=u-mid,W=w(12)*.04,G=w(8)*.1,B=.12+Math.max(0,W-.36)*2.2,track=1-sst(W-B,W+B,Math.abs(Math.abs(e)-G)+n2*.14),l=u+HW,r=HW-u,over=w(20)/15;
  // loose snow lies in from the edges, but the wheels press it down in their tracks, all but what has come over them since. between them it is rough: crumbs nobody has trodden
  const deep=m(6)/15,from=(x,w)=>1-sst(w*.25-.18,w*.25+.18,x+fray),rim=(1-sst(.12,.40,Math.min(l,r)+fray*.6))*(1-.75*track),wheel=track*(1-over*(.62+1.3*n1)),between=w(24)/15*(1-sst(G-W-.10,G-W+.14,Math.abs(e)+n2*.2))*(.5+n2+n3);
  const snow=clamp(Math.max(deep*Math.max(from(l,m(4)),from(r,m(5)))*(1-wheel),rim*.9,between),0,1);
  const side=(j,x)=>m(j)+(m(j+1)-m(j))*sst(-.35,.35,x),L=Math.max(side(0,e)*track,side(2,u))/15,x=L*(1-rim)*1.2-.6-n;
  o.ice=L>.02?sst(-.05,.06,x):0;o.snow=snow*(1-o.ice);o.grit=m(7)/15*(.78+.45*n1);o.clear=w(16)/15*(.25+.75*sst(.03,.34,x));o.pack=track*(1-o.ice)*(1-o.snow);return o}
// the same for a shader, where all of it lies in a buffer (packed): the metre of the first row, how many there are, the rows, and for each of them half the width of the road there (lane), and how much wider it is ploughed than it was built (past: how far a place on the ground beside it lies beyond that). answers ice, snow, grit, clear, and beside them PRESSED, TRK (how far from the middle between the two tracks, how far they are from it, how much of one lies there, half the width of one), WITHIN (how far inside a patch of ice: 0 at its edge) and RISE: how fast the loose snow gets deeper across the road, for its edge. e: how large a dot of the picture is there, along the road and across it: noise finer than that is left out, and what it would have torn becomes a soft mean
export const WGSL=`@group(0) @binding(${SNOW_AT}) var<storage,read> rows:array<u32>;var<private> PRESSED:f32=0.;var<private> RISE:vec3f=vec3f(0.);var<private> TRK:vec4f=vec4f(0.);var<private> WITHIN:f32=-1.;var<private> SPREAD:f32=0.;
fn sh2(i:i32,j:i32)->f32{var x=bitcast<u32>(i)*374761393u+bitcast<u32>(j)*668265263u;x=(x^(x>>13u))*1274126177u;return f32(x^(x>>16u))/4294967296.;}
fn snoise(p:vec2f)->f32{let i=vec2i(floor(p));var a=p-floor(p);a=a*a*(3.-2.*a);return mix(mix(sh2(i.x,i.y),sh2(i.x+1,i.y),a.x),mix(sh2(i.x,i.y+1),sh2(i.x+1,i.y+1),a.x),a.y);}
fn part(w:u32)->array<f32,8>{return array<f32,8>(f32(w&15u),f32((w>>4u)&15u),f32((w>>8u)&15u),f32((w>>12u)&15u),f32((w>>16u)&15u),f32((w>>20u)&15u),f32((w>>24u)&15u),f32(w>>28u));}
fn row_(s:f32)->f32{return clamp((s-f32(rows[0]))/4.,0.,f32(rows[1])-1.001);}
fn wide_of(s:f32,k:u32)->f32{let f=row_(s);let i=u32(f)+2u+k*rows[1];return mix(bitcast<f32>(rows[i]),bitcast<f32>(rows[i+1u]),f-floor(f));}
fn lane(s:f32)->f32{return wide_of(s,2u);}
fn past(q:vec2f)->f32{return abs(q.y)-3.75-wide_of(q.x,3u);}
fn loose_(l:f32,r:f32,ml:f32,mr:f32,y:f32,q:f32)->f32{return max(1.-smoothstep(ml*.25-.18-q,ml*.25+.18+q,l+y),1.-smoothstep(mr*.25-.18-q,mr*.25+.18+q,r+y));}
fn surface(s:f32,u:f32,HW:f32,e:vec2f)->vec4f{
  let f=row_(s);let i=2u*u32(f)+2u;let t=f-floor(f);let a=part(rows[i]);let b=part(rows[i+2u]);var m:array<f32,8>;for(var k=0;k<8;k++){m[k]=mix(a[k],b[k],t);}
  let c=part(rows[i+1u]);let d=part(rows[i+3u]);let mid=mix(f32(rows[i+1u]&255u),f32(rows[i+3u]&255u),t)/32.-4.;let G=mix(c[2],d[2],t)*.1;let W=mix(c[3],d[3],t)*.04;let over=mix(c[5],d[5],t)/15.;
  let f1=1.-smoothstep(.5,1.6,e.x*.37+e.y*1.3);let f2=1.-smoothstep(.5,1.4,e.x*.87+e.y*3.7);let f3=1.-smoothstep(.5,1.4,e.x*2.+e.y*10.);
  var n1=0.;var n2=0.;var n3=0.;if(f1>0.){n1=(snoise(vec2f(s*.37+u*.45,u*1.25-s*.07+3.7))-.5)*f1;}if(f2>0.){n2=(snoise(vec2f(s*.85+u*1.3+n1*1.6,u*3.5-s*.21+17.3))-.5)*f2;}if(f3>0.){n3=(snoise(vec2f(s*1.9+u*2.6+n2*1.2,u*9.6-s*.61+5.1))-.5)*f3;}
  let n=n1*.76+n2*.44+n3*.23;let y=(n1*.5+n2)*.34;let z=u-mid;let q=e.y;let B=.12+max(0.,W-.36)*2.2;let track=1.-smoothstep(W-B-q,W+B+q,abs(abs(z)-G)+n2*.14);let l=u+HW;let r=HW-u;
  let deep=m[6]/15.;let rim=(1.-smoothstep(.12-q,.40+q,min(l,r)+y*.6))*(1.-.75*track);let wheel=track*(1.-over*(.62+1.3*n1));let between=mix(c[6],d[6],t)/15.*(1.-smoothstep(G-W-.10-q,G-W+.14+q,abs(z)+n2*.2))*(.5+n2+n3);
  let lo=deep*loose_(l,r,m[4],m[5],y,q);let snow=clamp(max(lo*(1.-wheel),max(rim*.9,between)),0.,1.);
  let L=max(mix(m[0],m[1],smoothstep(-.35,.35,z))*track,mix(m[2],m[3],smoothstep(-.35,.35,u)))/15.;let x=L*(1.-rim)*1.2-.6-n;let g=.30*(1.-f1)+.12*(1.-f2)+.05*(1.-f3);
  let ice=select(0.,smoothstep(-.05-g,.06+g,x),L>.02);let sn=snow*(1.-ice);PRESSED=track*(1.-ice)*(1.-sn);WITHIN=select(-1.,x,L>.02);SPREAD=g;TRK=vec4f(z,G,track,W);
  let wd=max(.13,q);RISE=vec3f(deep*loose_(l+wd,r-wd,m[4],m[5],y,q)*(1.-wheel),deep*loose_(l-wd,r+wd,m[4],m[5],y,q)*(1.-wheel),wd);
  return vec4f(ice,sn,m[7]/15.*(.78+.45*n1),mix(c[4],d[4],t)/15.*(.25+.75*smoothstep(.03,.34,x)));}
`;
export const packed=({from,rows,half,more})=>{const n=half.length,a=new Uint32Array(2+4*n);a[0]=from;a[1]=n;a.set(rows,2);a.set(new Uint32Array(half.buffer),2+2*n);a.set(new Uint32Array(more.buffer),2+3*n);return a};
// ---------- what the ground does to whoever slides on it. roll: what it takes from him, m/s2. grip, brake: how much of what he has on trodden snow the runners hold and his heels brake. plain: snow that has been ridden hard. pack: what wheels have pressed smooth, where it is no ice: it glides a little better than that. grit lies on top of the rest: it brakes, and on ice it helps to hold
export const GROUND={plain:{roll:.8,grip:1,brake:1},ice:{roll:0,grip:.48,brake:.46},snow:{roll:3.4,grip:1.12,brake:1.3},grit:{roll:.5,grip:.12,brake:.25},pack:-.2};
const KEYS=['roll','grip','brake'],LAG=.12;   // LAG: so many seconds until it is felt that the ground has changed
// q: how much of each lies there (surface), Y: the numbers of whoever rides (sink, slick in vehicles.js)
export const under=(q,Y={},o={},G=RUN?.GROUND||GROUND)=>{const{sink=1,slick=1}=Y;for(const k of KEYS){const p=G.plain[k];o[k]=p+(G.ice[k]-p)*q.ice*slick+(G.snow[k]-p)*q.snow*sink+G.grit[k]*q.grit*(k==='roll'?1:q.ice)}o.roll+=G.pack*(q.pack||0);return o};
// where the runners touch: to the right and ahead of the middle, metres
const FEET=[[-.17,-.3],[.17,-.3],[-.17,.4],[.17,.4]],NONE={ice:0,snow:0,grit:0,clear:0,pack:0},one={};
export const beneath=(T,s,u,o={})=>{Object.assign(o,NONE);const w=halfAt(s);for(const[a,b]of FEET){const q=surface(T.rows,T.from,s+b,u+a,w,one);o.ice+=q.ice/4;o.snow+=q.snow/4;o.grit+=q.grit/4;o.clear+=q.clear/4;o.pack+=q.pack/4}return o};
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
// how high it lies, and how it is drawn: bank.js
// how far the wheels of a bus are from its middle: there it asks what is under it (ICE, for rush.js), and there its tracks lie (k2/ground.mjs)
export const WHEEL=.8;
// ---------- a road in winter, made from the one of the summer: with this the rest of the run file is as for any piece of it (parts.js)
// from, rows, line: the ground (run-<name>-snow.js). LOW: [from, to, side, metres]: where the bank is no higher than that, before cars that stand right at the edge. WIDE: how wide it is ploughed: half of that, from half the width of the asphalt. OPEN: [from, to, side]: where there is no bank before what is paved beside the road, side 1 right, -1 left, 0 both. LIFT: how much more of the sky's light the run gives its land where a mountain keeps the sun off it (WOOD in run-albula-look.js, two thirds of that): the snow on the road gets the same, or it is grey as asphalt beside a white bank. everywhere else nobody has ploughed the side roads, and it runs across them
export const snowed=(road,{from,rows:t,line,WIDE,OPEN=[],LOW=[],LIFT=0})=>{const T={from,rows:rows(t),line:Int8Array.from(atob(line),c=>c.charCodeAt(0))},h=T.half=Float32Array.from({length:T.rows.length/2},(_,i)=>WIDE(road.HALF(from+i*STEP))),HALF=s=>{const f=clamp((s-from)/STEP,0,h.length-1.001),i=f|0;return h[i]+(h[i+1]-h[i])*(f-i)},
  SHUT=(path,s,o)=>!OPEN.some(([a,b,d])=>s>a&&s<b&&(!d||d===o))||over(path,s,o*(HALF(s)+.8))>0;
  const banks=new Banks({SHUT,HALF,BUILT:road.HALF,low:LOW,paved:(x,y)=>{const q=road.SIDES?.find(x,y);return q&&q.room>-.3?q.high:null}});
  T.more=h.map((x,i)=>x-road.HALF(from+i*STEP));T.data=packed(T);
  return{...road,SNOW:true,SOUND:sledge,HALF,BUILT:road.HALF,TABLE:T,SHUT,BANK:bank,ICE:(s,u)=>{let m=0;for(const x of[-2,0,2])for(const y of[-WHEEL,WHEEL])m+=surface(T.rows,from,s+x,u+y,HALF(s+x)).ice/6;return m},weather:r=>new Under(T,r),FOLK:false,HERDS:false,TOW:[],CARS:[],MEET:[],PAIRS:[],WILD:undefined,WILDS:undefined,BUSY:undefined,FLOCKS:[],EVENTS:{},PARKED:false,MILD:undefined,SKIP:/^g[A-E]$/,shaders:(l,c)=>winter(l,road.shaders?road.shaders(l,c):c,LIFT),   // SKIP: no grass looks out of it
    // LANDS: what snow that flies up does where it comes to the bank (settles.js). HEAP: lays the snow onto a row of the ground beside the road (scene.js), RIDGE: the finer net for the bank near by, LIES: how much of it is there at metre s, 0 to 1, for whoever falls onto it (body.js), VS: what moves the points of the ground: near the camera those under that net sink (winter.js)
    LANDS:lands,HEAP:(path,r,ds,sd,V,o,laid)=>banks.row(path,r,ds,sd,V,o,laid),RIDGE:scene=>new Ridge(scene,banks),LIES:(path,s,sd)=>banks.lies(path,s,sd),VS:{fsTerr:'vsTerr'},
    make(kit){const q=road.make(kit);banks.ground=q.profile;return{...q,profile:(s,u)=>{const d=Math.abs(u)-HALF(s),o=Math.sign(u);return d<0?-.02:Math.max(q.profile(s,u),d<.5?-.05:-9)+rise(banks.near(s,o),s,o,d)}}}}};
