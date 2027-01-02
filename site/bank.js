// The bank of snow a plough leaves at both sides of a road in winter: how high it lies (heap), the clods on it (clods), and a net of its own for what is near, fine enough for them (Ridge).
// The strips of the world have a row every 80 cm and a column every 30: with that a bank is a wall of cloth, whatever is painted on it. So near the camera the strip is sunk under the ground, and in its place lies a net with a point every 6 cm, made while one rides, a few metres at a time. Farther off it goes over into the strip, and what stands out of it there is left to the shading.
// The clods are one function of the place in space, in JavaScript for the shape and once more in WGSL for the shading (winter.js): so every one of them is lit as it stands there, it keeps its size on every slope, and nothing changes when the net goes over into the strip. k2/snow.py compares the two
import {RUN,clamp,mix,sst} from './world.js';
const {floor,abs,max,min,hypot,sqrt,imul}=Math,F16=new Float32Array(1),U32=new Uint32Array(F16.buffer);
// ---------- noise of whole numbers: the same on every computer and on the card
const h2=(i,j)=>{let x=(imul(i,374761393)+imul(j,668265263))|0;x=imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967296},
  n1=(x,k)=>{const i=floor(x),f=x-i,a=h2(i,k);return a+(h2(i+1,k)-a)*f*f*(3-2*f)};
const h3=(i,j,k)=>{let x=(imul(i,374761393)+imul(j,668265263)+imul(k,-2048144777))|0;x=imul(x^(x>>>13),1274126177);return(x^(x>>>16))>>>0};
// noise in space, 0 to 1, and in Z its slope
const Z=[0,0,0],n3=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z),f=x-i,g=y-j,h=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),w=h*h*(3-2*h),K=1/4294967296,a=h3(i,j,k),b=h3(i+1,j,k)-a,c=h3(i,j+1,k)-a,d=h3(i,j,k+1)-a,bc=h3(i+1,j+1,k)-a-b-c,bd=h3(i+1,j,k+1)-a-b-d,cd=h3(i,j+1,k+1)-a-c-d,e=h3(i+1,j+1,k+1)-a-b-c-d-bc-bd-cd;
  Z[0]=6*f*(1-f)*(b+bc*v+bd*w+e*v*w)*K;Z[1]=6*g*(1-g)*(c+bc*u+cd*w+e*u*w)*K;Z[2]=6*h*(1-h)*(d+bd*u+cd*v+e*u*v)*K;return(a+b*u+c*v+d*w+bc*u*v+bd*u*w+cd*v*w+e*u*v*w)*K};
// clods: lumps lying close together through space, one in nearly every cell of c metres, each of its own size, with its own slant, and between a ball and a block. what of them stands higher than the rest is seen, with a crease where two meet, and m says how deep all of them lie in the snow: at 1 they lie on it, at 0 it has covered them. how far they stand out, metres
const clod=(x,y,z,c,m)=>{x=x/c-.5;y=y/c-.5;z=z/c-.5;const i=floor(x),j=floor(y),k=floor(z);let o=-1;for(let n=0;n<8;n++){const a=i+(n&1),b=j+(n>>1&1),d=k+(n>>2),h=h3(a,b,d);if((h&255)>225)continue;const g=imul(h,1597334677)>>>0,r=.30+.22*(h>>>8&255)/255,X=(g>>>16&255)/255,Y=(g>>>8&255)/255,W=(g&255)/255,
  u=x-a-((h>>>16&255)/255-.5)*.48,v=y-b-((h>>>24)/255-.5)*.48,w=z-d-((g>>>24)/255-.5)*.48,p=u*(.85+.5*X)+v*(Y-.5)*1.2,q=v*(.85+.5*Y)+w*(W-.5)*1.2,s=w*(.85+.5*W)+u*(X-.5)*1.2;o=max(o,r-sqrt(p*p*p*p+q*q*q*q+s*s*s*s)/r)}
  o-=.46-.44*m;return(o+sqrt(o*o+.0016))*.39*c};
// x: metres along the road, y: across it, z: height. along the road all of it is drawn out to nearly twice its length, as the plough shoves it: one looks along a bank and not at it, and what is as long as high would stand there as a row of upright folds
// m: how thick they lie there, 0 to 1. first the uneven snow itself, which is there without clods as well, w of it. it also bends the clods, and it says where they lie in heaps and where the snow between is even
export const clods=(x,y,z,m,w)=>{if(w<=0&&m<=.01)return 0;x*=.55;const p=n3(x*1.1,y*1.9,z*1.9)-.5,q=n3(x*5.3,y*5.3,z*5.3)-.5,l=(p*.15+q*.05)*w;m=heaped(m,p);if(m<=.01)return l;x+=Z[0]*.028;y+=Z[1]*.028;z+=Z[2]*.028;return l+(clod(x,y,z,.30,m)+.5*clod(x+7.7,y+3.1,z+5.9,.12,m))*sst(0,.15,m)};
const heaped=(m,p)=>clamp(m*1.5-.27+p*1.7*min(1,m*4),0,1)*sst(.02,.2,m);
// the same for the card, with their slope. x, y, z: slope along the road, across it and up, w: height. e: how large a dot is there, metres: what is finer than that is left out. fine: the grain of the snow (sn3), it frays the edges of the clods. SHA: how much light the creases between them lose
export const WGSL=`
fn sh3(i:vec3i)->u32{var x=bitcast<u32>(i.x)*374761393u+bitcast<u32>(i.y)*668265263u+bitcast<u32>(i.z)*2246822519u;x=(x^(x>>13u))*1274126177u;return x^(x>>16u);}
fn sn3(p:vec3f)->vec4f{let i=vec3i(floor(p));let f=p-floor(p);let u=f*f*(3.-2.*f);let w=6.*f*(1.-f);
 let a=f32(sh3(i));let b=f32(sh3(i+vec3i(1,0,0)))-a;let c=f32(sh3(i+vec3i(0,1,0)))-a;let d=f32(sh3(i+vec3i(0,0,1)))-a;let bc=f32(sh3(i+vec3i(1,1,0)))-a-b-c;let bd=f32(sh3(i+vec3i(1,0,1)))-a-b-d;let cd=f32(sh3(i+vec3i(0,1,1)))-a-c-d;let e=f32(sh3(i+vec3i(1,1,1)))-a-b-c-d-bc-bd-cd;
 return vec4f(w*vec3f(b+bc*u.y+bd*u.z+e*u.y*u.z,c+bc*u.x+cd*u.z+e*u.x*u.z,d+bd*u.x+cd*u.y+e*u.x*u.y),a+b*u.x+c*u.y+d*u.z+bc*u.x*u.y+bd*u.x*u.z+cd*u.y*u.z+e*u.x*u.y*u.z)/4294967296.;}
var<private> SHA:f32=0.;
fn clod(P:vec3f,c:f32,m:f32)->vec4f{let p=P/c-.5;let i=vec3i(floor(p));var y=-1.;var y2=-1.;var s=vec3f(0.);for(var n=0;n<8;n++){let k=i+vec3i(n&1,(n>>1u)&1,n>>2u);let h=sh3(k);if((h&255u)>225u){continue;}let g=h*1597334677u;let r=.30+.22*f32((h>>8u)&255u)/255.;
  let H=vec3f(f32((g>>16u)&255u),f32((g>>8u)&255u),f32(g&255u))/255.;let v=p-vec3f(k)-(vec3f(f32((h>>16u)&255u),f32(h>>24u),f32(g>>24u))/255.-.5)*.48;let S=.85+.5*H;let T=(H.yzx-.5)*1.2;let a=v*S+v.yzx*T;let b=a*a;let l=sqrt(dot(b,b));let q=r-l/r;
  if(q>y){y2=y;y=q;let d=a*b*(-2./(r*max(l,1e-4)));s=d*S+(d*T).zxy;}else{y2=max(y2,q);}}
 let l=.46-.44*m;let x=y-l;let u=sqrt(x*x+.0016);let z=max(y2,l);SHA=(1.-smoothstep(0.,.08,y-z))*smoothstep(-.02,.05,x)*.7+.45*(1.-smoothstep(-.05,.20,x))*m;return vec4f(s*(1.+x/u)*.39,(x+u)*.39*c);}
fn clods(R:vec3f,m_:f32,w:f32,e:f32,fine:vec3f)->vec4f{var o=vec4f(0.);SHA=0.;if(w<=0.&&m_<=.01){return o;}let P=R*vec3f(.55,1.,1.);let fw=1.-smoothstep(.05,.16,e);
 let a=sn3(P*vec3f(1.1,1.9,1.9));let b=sn3(P*5.3);let Q=P+b.xyz*.028+fine*.05;o=vec4f(a.xyz*vec3f(.165,.285,.285)+b.xyz*(.265*fw),(a.w-.5)*.15+(b.w-.5)*.05)*w;let m=clamp(m_*1.5-.27+(a.w-.5)*1.7*min(1.,m_*4.),0.,1.)*smoothstep(.02,.2,m_);
 if(m>.01){let fa=1.-smoothstep(.07,.20,e);let fb=1.-smoothstep(.03,.09,e);let k=smoothstep(0.,.15,m);var s=.16*m;if(fa>0.){let a=clod(Q,.30,m);o+=vec4f(a.xyz*fa/(1.+.35*length(a.xyz)),a.w)*k;s=mix(s,SHA,fa);if(fb>0.){let b=clod(Q+vec3f(7.7,3.1,5.9),.12,m);o+=vec4f(b.xyz*fb/(1.+.35*length(b.xyz)),b.w*.5)*k;s=mix(s,max(s,SHA*.8),fb);}}o+=vec4f(fine*.22*k,0.);SHA=s*k;}return o*vec4f(.55,1.,1.,1.);}
`;
// ---------- the shape of the bank at metre s of the road. sd: 1 right, -1 left. up: how steep the ground rises beyond it, less than 0 where it falls. most: no higher than this
// H how high, W how far in from its foot the crest lies, foot: how much farther out than the edge of the lane it begins, for it is bitten, cut: 1 a face cut by the blade, steep and flat on top, 0 a heap that was thrown there, C how thick clods lie, back: how far it runs out behind
// on the uphill side the blade cuts into deep snow, on the other it throws over the edge what it has: there it is lower, and here and there next to nothing
export const ridge=(s,sd,up=0,most=9)=>{const q=sd*41,big=n1(s*.021+q,3),mid=n1(s*.13+q,11),sml=n1(s*.55+q,17),low=sst(.15,-.25,up),R={};
  let H=.20+.52*sst(.15,.85,big)+.34*(mid-.3)+.17*(sml-.5);H*=mix(1,.70,low);H=mix(H,.10+.10*sml,low*sst(.66,.82,n1(s*.045+q,23)));H=min(max(H,.09),1.02,most);
  R.H=H;R.cut=sst(.36,.66,.42*n1(s*.06+q,29)+.55*(1-low)*n1(s*.017+q,31)+.45*sst(.25,.8,H))*sst(.25,.5,H);const bite=sst(.60,.78,n1(s*.30+q,37))*(.4+.6*n1(s*.9+q,41));
  R.foot=.02+.07*n1(s*.27+q,43)+.17*bite*R.cut;R.W=mix(.30+.42*H,.10+.13*H,R.cut)+.10*bite;R.C=clamp(mix(1.05,.60,R.cut)*(.30+1.2*n1(s*.19+q,47))+.35*bite,.08,1);R.bite=bite;R.back=mix(.75,1.25,R.cut)+.5*n1(s*.11+q,53);return R};
// d metres beyond the edge of the lane: how far the bank lies above the ground of the summer. behind it the snow lies as deep as a winter leaves it, less and less toward where nobody has shovelled, with a few drifts
export const rise=(R,s,sd,d)=>{if(d<=0)return 0;const x=(d-R.foot)/R.W,t=clamp(x,0,1),round=t*t*(3-2*t),face=t*(1.55-.55*t*t*t),e=d-R.foot-R.W,b=1-sst(.05,R.back+.35,e);
  return R.H*mix(round,min(1,face),R.cut)*b+(R.deep??1)*sst(.45,1.9,d)*(R.thin?1-sst(1.5,2.5,d):1-sst(7,15,d))*(.30+.16*(n1(s*.09+d*.31+sd*7,59)-.5)*sst(1.5,4,d))};
// how thick clods lie d metres beyond the edge: most along the crest and at the foot, where they have come to rest, few on a face that was cut, none on the snow behind
export const strewn=(R,d)=>{const e=d-R.foot-R.W,crest=sst(-.16,.05,e)*(1-sst(.22,.75+.35*(1-R.cut),e)),foot=sst(-.10,.02,d)*(1-sst(.05,.22,d-R.foot)),face=(d>R.foot?1:0)*(e<0?1:0)*mix(.75,.20+.6*R.bite,R.cut);return R.C*max(crest,foot*.9,face)*min(1,R.H/.22)};
// ---------- where there is one: rows as far apart as those of the strips
// shut: whether whoever comes to the edge there is held (SHUT, snow.js). where it ends it runs out within a few metres, as where a plough turns in, and is not cut off
const END=3,EDGE=5,BASE=[0,0,0,0,0,0,0,0];
// the uneven snow is there on the whole bank, and goes out behind it and at its foot. so in WGSL (snowy in winter.js)
export const uneven=d=>sst(-.10,.12,d)*(1-sst(1.6,2.5,d));
const half=x=>{F16[0]=x;const v=U32[0],s=v>>>16&0x8000,e=(v>>>23&255)-112;return e<=0?s:e>30?s|0x7bff:s|e<<10|v>>>13&1023},full=h=>{const e=h>>10&31,m=h&1023;return(h&0x8000?-1:1)*(e?2**(e-15)*(1+m/1024):m*2**-24)};
export class Banks{
  // SHUT, HALF, BUILT: those of the run, low: [from, to, side, how high at most], ground: how high the ground of the summer lies beside the road (its profile), paved: how high paving lies at a place of the world, or null
  constructor(o){Object.assign(this,{low:[],ds:.8,T:[new Map(),new Map()],laid:[new Map(),new Map()]},o)}
  // how much of it there is in a row: 0 none, 1 all of it
  there(path,r,ds,sd){const T=this.T[sd>0?0:1];let k=T.get(r);if(k===undefined){k=END;const n=Math.ceil(END/ds);for(let j=0;j<=n&&j*ds<k;j++)for(const i of[r-j,r+j])if(this.open(path,i,ds,sd)){k=j*ds;break}k=sst(0,END,k);T.set(r,k)}return k}
  open(path,r,ds,sd){const s=r*ds;return!this.SHUT(path,s,sd)||!!RUN.BRIDGES?.some(([a,b])=>s>a-.8&&s<b+.8)}
  // the same at any metre
  lies(path,s,sd){const r=s/this.ds,i=floor(r);return mix(this.there(path,i,this.ds,sd),this.there(path,i+1,this.ds,sd),r-i)}
  // how far over paved ground a row lies, 0 to 1: the bank changes its shape within a few metres there and not from one row to the next, or it would hang there in folds like a curtain
  bare(r,ds,sd){const L=this.laid[sd>0?0:1];if(L.get(r)!==false)return 0;let n=1;while(n<EDGE&&L.get(r-n)===false&&L.get(r+n)===false)n++;return sst(0,EDGE,n)}
  // its shape at a metre. bare: over paved ground, where no deep snow lies behind it
  at(s,sd,k,bare=0){const w=this.BUILT(s),up=mix((this.ground(s,sd*(w+3.4))-this.ground(s,sd*(w+1.2)))/2.2,-.3,bare);let most=9;for(const[a,b,o,h]of this.low)if(o===sd)most=min(most,h+.4*max(0,a-s,s-b));const R=ridge(s,sd,up,most);R.k=k;R.H*=k;R.deep=k*(1-bare);R.thin=bare>0;if(most<.3){R.back=.15;R.C*=.6}return R}
  // the same for the ride, whole: it asks for one place many times
  near(s,sd){const o=this.last;return o&&o.s===s&&o.sd===sd?o.R:(this.last={s,sd,R:this.at(s,sd,1)}).R}
  // a row of a strip of the world: its points get as much higher as snow lies there. V: all points, o: where the row begins, laid: whether it is ground there and no paving. what is filed besides, for the net below and for the shading (winter.js): in the ninth number how thick clods lie, 5 and more, and in the tenth, which says how much wood stands there, -20 and less for the points that sink near the camera
  row(path,r,ds,sd,V,o,laid){this.ds=ds;const s=r*ds,k=this.there(path,r,ds,sd),more=3.75+this.HALF(s)-this.BUILT(s);this.laid[sd>0?0:1].set(r,laid);if(!laid){for(let c=0;c<20;c++)V[o+c*12+8]=5;return}
    const R=k>0?this.at(s,sd,k):null;for(let c=0;c<24;c++){const q=o+c*12,d=abs(V[q+7])-more;if(d<3)V[q+8]=5+(R?strewn(R,d)*k:0);if(!R)continue;V[q+2]+=rise(R,s,sd,d);if(d>-.02&&d<1.9)V[q+9]=-20-max(V[q+9],0)}}
}
// ---------- the net near the camera, in pieces of LONG rows of the strip and one side. PARTS: how many steps from the lane to the foot, up the face, over the crest, and behind it, STEP: metres along the road, both on a computer and on a phone
// NEAR: so far off all pieces are there and the strip has sunk, at LEAVE it has come up and they lie on it (vsTerr in winter.js). SEEN: so far a bank is drawn that has no strip under it: it runs across the mouth of a side road. PLAIN: from here on every other point is enough
const LONG=8,STEP=[.064,.16],PARTS=[[5,9,9,6],[3,5,4,4]],IN=-.12,OUT=2.6,NEAR=48,LEAVE=54,SEEN=220,PLAIN=18,SPARE=44;
export class Ridge{
  constructor(sc,banks){const{kit:{D,BU,lite},nets:{terrR:{m:{grid:g}}}}=sc,N=Math.round(g.ds*LONG/STEP[+!!lite]),K=PARTS[+!!lite],C=K.reduce((a,b)=>a+b)+1,I=[];
    Object.assign(this,{sc,banks,D,BU,N,parts:K,C,g,size:(N+1)*C,name:'ridge',fs:'fsTerr',shadow:true,near:true,far:SEEN,back:14,ds:g.ds*LONG,cut:this,slots:[],on:new Map(),bare:new Map(),t:0,V:new Float32Array((N+1)*C*12)});
    this.lists=[1,2].map(p=>{const at=I.length;for(let r=0;r<N;r+=p)for(let c=0;c<C-1;c+=p){const e=min(c+p,C-1),a=r*C+c,b=r*C+e,d=a+p*C,f=b+p*C;I.push(a,b,f,a,f,d)}return[at,I.length-at]});this.ib=sc.empty(I.length*4,BU.INDEX);D.queue.writeBuffer(this.ib,0,Uint32Array.from(I));this.more()}
  more(){const n=this.slots.length,m=n+SPARE,{D,BU}=this,b=D.createBuffer({size:m*this.size*48,usage:BU.VERTEX|BU.COPY_DST|BU.COPY_SRC});if(n){const e=D.createCommandEncoder();e.copyBufferToBuffer(this.vb,0,b,0,n*this.size*48);D.queue.submit([e.finish()])}this.vb=b;for(let i=n;i<m;i++)this.slots.push({i,t:-99})}
  // a row of the strip without the bank: how far out each of its points lies, where, how high with the bank, and its light. over paving, where the strip has nothing, points on that
  row(r,sd){const key=r*2+(sd>0?1:0),had=this.lines.get(key);if(had)return had;const{sc:{nets,path},g:{ds},banks:b}=this,s=r*ds,n=14,k=b.there(path,r,ds,sd),laid=b.laid[sd>0?0:1].get(r)!==false,o={n,s,k,laid,bare:b.bare(r,ds,sd),R:b.at(s,sd,k),e:this.brim(s,sd),d:new Float32Array(n),P:new Float32Array(n*4),l:new Float32Array(n*4)},[V,a]=nets[sd>0?'terrR':'terrL'].row(r),more=3.75+b.HALF(s)-b.BUILT(s),H=this.halves(V);
    for(let c=0;c<n;c++){const q=a+c*12,h=q*2+20;for(let i=0;i<4;i++)o.l[c*4+i]=full(H[h+i]);if(laid){const d=o.d[c]=abs(V[q+7])-more,z=V[q+2];o.P.set([V[q],V[q+1],k>0?z-rise(o.R,s,sd,d):z,z],c*4)}else{const d=o.d[c]=c*.25-.3,p=path.at(s),u=sd*(b.HALF(s)+d),x=p.x+Math.cos(p.h)*u,y=p.y-Math.sin(p.h)*u,z=b.paved(x,y)??p.z-.03;o.P.set([x,y,z,z],c*4)}}
    this.lines.set(key,o);return o}
  // how high the road lies at its edge. it is some centimetres higher than the ground beside it, and without the net coming up to it the snow of the road would end in a straight ledge
  brim(s,sd){const q=this.sc.nets.road;if(!q)return-1e9;const{rows,cols,ds}=q.m.grid,o=q.row(clamp(Math.round(s/ds),0,rows-1));return o?o[0][o[1]+(sd>0?cols-1:0)*12+2]:-1e9}
  halves(V){return V.halves??=new Uint16Array(V.buffer,V.byteOffset,V.length*2)}
  // where the point d metres beyond the edge lies in such a row: into o from place i on
  static at(L,d,o){const D=L.d;let j=0;while(j<L.n-2&&D[j+1]<d)j++;const w=D[j+1]-D[j],t=w>1e-4?clamp((d-D[j])/w,-.5,1.5):0;for(let i=0;i<4;i++){o[i]=L.P[j*4+i]+(L.P[j*4+4+i]-L.P[j*4+i])*t;o[4+i]=max(0,L.l[j*4+i]+(L.l[j*4+4+i]-L.l[j*4+i])*clamp(t,0,1))}return o}
  // makes piece b of side sd. null: there is no bank anywhere in it
  make(b,sd){const{N,C,parts:K,g:{ds},sc:{path},banks,V}=this,lines=this.lines=new Map(),r0=b*LONG;let any=false;for(let r=r0;r<=r0+LONG;r++)any||=banks.there(path,r,ds,sd)>0;if(!any)return null;
    // first the bank without what lies on it, with a row before and one behind, for how it slopes
    const M=new Float32Array((N+3)*C*3),Q=[],A=[...BASE],B=[...BASE];
    for(let j=-1;j<=N+1;j++){const f=r0+j*LONG/N,r=min(floor(f),this.g.rows-2),t=f-r,s=f*ds,L0=this.row(max(0,r),sd),L1=this.row(r+1,sd),k=mix(L0.k,L1.k,t),R=banks.at(s,sd,k,mix(L0.bare,L1.bare,t));let c=0,d=IN,a=IN;
      const put=()=>{Ridge.at(L0,d,A);Ridge.at(L1,d,B);const o=((j+1)*C+c)*3,z=mix(A[2],B[2],t)+rise(R,s,sd,d)-.035*(1-sst(IN,-.03,d))-.04*sst(OUT-.35,OUT,d)-(k<=0?.05:0),brim=mix(L0.e,L1.e,t)-.012-.03*(1-sst(IN,-.03,d))-.35*max(0,d-.05);M[o]=mix(A[0],B[0],t);M[o+1]=mix(A[1],B[1],t);M[o+2]=k>0&&d<.4?max(z,brim):z;if(j>=0&&j<=N)Q.push([s,d,L0.laid&&L1.laid?M[o+2]-mix(A[3],B[3],t)+.03:0,strewn(R,d)*k,k,...[4,5,6,7].map(i=>mix(A[i],B[i],t))]);c++};
      put();[R.foot,R.foot+R.W,R.foot+R.W+.45,OUT].forEach((e,i)=>{for(let n=1;n<=K[i];n++){d=i<3?mix(a,e,n/K[i]):mix(a,e,(n/K[i])**1.25);put()}a=e})}
    const H=this.halves(V),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
    for(let r=0;r<=N;r++)for(let c=0;c<C;c++){const i=((r+1)*C+c)*3,p=i-C*3,n=i+C*3,l=i-(c?3:0),h=i+(c<C-1?3:0),ax=M[n]-M[p],ay=M[n+1]-M[p+1],az=M[n+2]-M[p+2],bx=M[h]-M[l],by=M[h+1]-M[l+1],bz=M[h+2]-M[l+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const w=(z<0?-1:1)/(hypot(x,y,z)||1);x*=w;y*=w;z*=w;
      // to: how far to the side, toward the lane, it is pushed out. nothing stands farther in than the edge the ride knows, or whoever glides along the bank would sit in it
      const[s,d,dz,m,k,...li]=Q[r*C+c],L=hypot(bx,by)||1,to=max(.02,-(x*bx+y*by)/L),f=min(clods(s,sd*(d+3.75+banks.HALF(s)-banks.BUILT(s)),M[i+2],m,uneven(d)*k),(max(d,0)+.01)/to),q=(r*C+c)*12,g=1+4*max(-.2,f),P=[M[i]+x*f,M[i+1]+y*f,M[i+2]+z*f];
      V[q]=P[0];V[q+1]=P[1];V[q+2]=P[2];V[q+3]=x*g;V[q+4]=y*g;V[q+5]=z*g;V[q+6]=s;V[q+7]=sd*(d+3.75+banks.HALF(s)-banks.BUILT(s));V[q+8]=dz?dz+z*f:0;V[q+9]=10+m;for(let e=0;e<4;e++)H[q*2+20+e]=half(li[e]);for(let e=0;e<3;e++){lo[e]=min(lo[e],P[e]);hi[e]=max(hi[e],P[e])}}
    return{ball:[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2,hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2+.1]}}
  // whether a piece lies across paving somewhere: there is nothing else to see of the bank from afar
  across(b,sd){const key=b*2+(sd>0?1:0);let q=this.bare.get(key);if(q===undefined){q=false;const l=this.banks.laid[sd>0?0:1];for(let r=b*LONG;r<=b*LONG+LONG;r++)q||=l.get(r)===false&&this.banks.there(this.sc.path,r,this.g.ds,sd)>0;this.bare.set(key,q)}return q}
  // whether the ground there has come in
  ready(b){const on=this.sc.here.road,W=this.sc.W,u=r=>clamp(floor(r*this.g.ds/W.unit),0,W.units-1);return b>=0&&(b+1)*LONG<this.g.rows-1&&on[u(b*LONG-EDGE)]&&on[u(b*LONG+LONG+EDGE)]}
  piece(b,sd,make){const key=b*2+(sd>0?1:0);let q=this.on.get(key);if(q===undefined&&make){if(!this.ready(b))return null;const p=this.make(b,sd);if(p){let o=this.slots.reduce((a,x)=>x.t<a.t?x:a);if(o.t>this.t-24){this.more();o=this.slots.at(-1)}if(o.key!==undefined)this.on.delete(o.key);Object.assign(o,p,{key});this.D.queue.writeBuffer(this.vb,o.i*this.size*48,this.V);q=o}else q=null;this.on.set(key,q)}return q}
  // the pieces from r0 up to r1. a picture makes those it lacks, all that are near, and of the others one at a time. the maps of the shade take what is there. the fine one (shade 1) takes every point, as the picture does near by: with every other one the net lies some centimetres higher in the hollow behind the crest than it is drawn, and throws dark spots onto itself
  draw(k,see,r0,r1,shade){const eye=see.eye,P=this.sc.path;let n=0,spare=1;this.t++;const l=[];
    for(let b=max(0,r0);b<r1;b++){let d=0;if(eye){const p=P.at((b+.5)*this.ds);d=hypot(p.x-eye[0],p.y-eye[1])-this.ds*.6}for(const sd of[1,-1]){if(d>LEAVE&&!this.across(b,sd))continue;const q=this.piece(b,sd,eye&&(d<NEAR||spare-->0));if(!q)continue;q.t=this.t;if(see.ball(...q.ball))l.push([q.i,shade===1||eye&&d<PLAIN?0:1])}}
    if(!l.length)return 0;k.setVertexBuffer(0,this.vb);k.setIndexBuffer(this.ib,'uint32');for(const[i,p]of l){const[at,m]=this.lists[p];k.drawIndexed(m,1,at,i*this.size);n+=m/3}return n}
}
