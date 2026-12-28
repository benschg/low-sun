// The mini: a tiny two-door town car in the manner of the sixties, of no real make. Wheels at the very corners, an upright round nose, thin pillars and a flat roof laid on like a lid. y forward, x right, z up, wheels on z = 0.
// what each vertex belongs to (first shader value): 40 shell, 41 wheel, 42 roof, 43 painted parts: arch lips, seams, lamp bowls, hinges, 44 chrome, 45 glass of the headlamps, 46 coloured lamps, 47 number plates, 48 black: floor, wipers, rubber, 49 the exhaust
import {mix,sst,clamp,nrm} from './world.js';
import {KINDS} from './kinds.js';import {Mesh,skin,bar,box,wheels,weld} from './bodywork.js';
const K=KINDS[4],{abs,pow,cos,sin,min,max,PI,sqrt,exp,sign,hypot}=Math,[RE,FR,RW]=K.wheels,END=1.53;
// ---------- the shell, first drawn straight, then bent: nose and tail are bowed seen from above, lean back toward the top and draw in below
const lean=(x,z)=>.085*pow(abs(x)/.6,2.3)+.049*sst(.36,.96,z)+1.3*pow(max(0,.40-z),2);
const bend=([x,y,z])=>[x,y>0?y-sst(.80,1.45,y)*lean(x,z):y+sst(-1.12,-1.45,y)*lean(x,z)*1.05,z];
const wide=y=>.706-.036*sst(.45,1.55,y)-.034*sst(-.45,-1.55,y),low=y=>1-.155*sst(.70,1.42,y)-.07*sst(-1.15,-1.5,y),belt=y=>.6+.280*low(y);
// the line along its back: bonnet, windscreen, under the roof, rear window, the ledge behind it
const top=y=>y>.72?.928-.052*pow((y-.72)/.64,1.35):y>.40?mix(1.285,.932,(y-.40)/.32):y>-1.20?1.288:y>-1.44?mix(.922,1.285,(y+1.44)/.24):.918-.25*(-1.44-y);
const SIDE=[[-.085,.170],[-.045,.178],[-.026,.205],[-.015,.26],[-.008,.32],[-.003,.39],[0,.46],[0,.53],[-.003,.60],[-.009,.66],[-.018,.715],[-.030,.765],[-.044,.805],[-.060,.838],[-.074,.860],[-.084,.873]],ACROSS=[1,.93,.86,.79,.71,.61,.50,.36,.20,.08,0];
function section(y){const w=wide(y),kz=low(y),b=belt(y),t=top(y),bon=y>.72||y<-1.44,c=bon?t-b-.004:min(t-b-.004,.040),te=t-c,h=te-b,e=clamp((abs(y)-(END-.17))/.17,0,1),q=1-sqrt(max(0,1-e*e)),xe=w-.088-.170*max(0,h),z1=te-min(.024,h*.45),P=SIDE.map(([d,z])=>[w+d,z>.6?.6+(z-.6)*kz:z<.3?z+(.3-z)*.38*sst(1.12,1.42,abs(y)):z]);
  for(let i=1;i<=4;i++)P.push([mix(w-.086,xe,i/4),mix(b,z1,i/4)]);P.push([xe-.003,mix(z1,te,.40)],[xe-.010,mix(z1,te,.75)]);
  // the wings stand a little higher than the edge of the bonnet, and run into the lamps
  for(const a of ACROSS){const x=(xe-.022)*a;P.push([x,te+c*(1-pow(a,bon?2.5:2))+(y>.8?.015*(1-q)*sst(.85,1.25,y)*exp(-pow((x-.505)/.075,2)):0)])}
  return P.map(([x,z])=>[x*(1-.10*q),mix(z,.52,(z>.52?.28:.13)*q)])}
// a point of the skin at y, z on the right side, and how it is tilted there
const at=(y,z)=>{let y0=y,x=.7;for(let n=0;n<12;n++){const P=section(y0);x=P[SIDE.length+5][0];for(let i=1;i<SIDE.length+6;i++)if(z<=P[i][1]){x=mix(P[i-1][0],P[i][0],clamp((z-P[i-1][1])/max(1e-6,P[i][1]-P[i-1][1]),0,1));break}y0=clamp(y0+y-bend([x,y0,z])[1],-END,END)}return[x,y,z]};
// where the face of nose (s 1) or tail (s -1) stands
const face=(s,x,z,o=0)=>[x,bend([x,s*END,z])[1]+s*o,z];
const spline=(L,n)=>{const R=[];for(let i=0;i<L.length-1;i++)for(let k=0;k<n;k++){const t=k/n,a=L[max(0,i-1)],b=L[i],c=L[i+1],d=L[min(L.length-1,i+2)];R.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}return[...R,L.at(-1)]};
// a blade that ends round, not in a point: two more points close to each end
const ends=L=>{const f=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),q=(a,b)=>[a,f(a,b,.10),f(a,b,.40)];return[...q(L[0],L[1]),...L.slice(1,-1),...q(L.at(-1),L.at(-2)).reverse()]};
const pw=(v,e)=>sign(v)*pow(abs(v),e);
export const LAMP=[.492,.652];
export function mini(){const m=new Mesh();
  const Y=[-1.53,-1.527,-1.518,-1.50,-1.475,-1.455,-1.443,-1.437,-1.42,-1.38,-1.32,-1.26,-1.215,-1.203,-1.197,-1.18,-1.08,-.96,-.84,-.70,-.54,-.36,-.16,.04,.22,.33,.385,.397,.403,.415,.45,.50,.56,.63,.68,.705,.716,.724,.735,.76,.81,.89,.98,1.07,1.16,1.24,1.32,1.36,1.395,1.425,1.452,1.475,1.495,1.51,1.52,1.527,1.53];
  const rows=Y.map(y=>{const P=section(y).map(([x,z])=>[x,y,z]);return[...P.map(p=>[-p[0],p[1],p[2]]),...P.slice(0,-1).reverse()]});skin(m,rows.map(r=>r.map(bend)),40,[0,0,1]);
  const H=(rows[0].length+1)/2;for(const[r,s]of[[rows[0],-1],[rows.at(-1),1]]){const g=r.slice(0,H).map(([x,y,z])=>Array.from({length:23},(_,c)=>bend([-x*(c/11-1),y,z])));const a=m.n;skin(m,g,40,[0,s,0]);weld(m,0,a);
    // where the last rows shrink to a point, on the middle line above, they take the direction of the row before
    const J=(s>0?rows.length-1:0)*(2*H-1)+H-1,q=(J+2)*10,N=nrm([0,m.v[q+4],m.v[q+5]]),L=[J-1,J,J+1];for(let i=m.n-46;i<m.n;i++)L.push(i);for(const i of L)for(let j=0;j<3;j++)m.v[i*10+3+j]=N[j]}
  // the floor
  {const L=[[-.62,-1.36],[.62,-1.36],[.62,1.36],[-.62,1.36]].map(([x,y])=>m.vert([x,y,.282],[0,0,-1],[48,0,0,1]));m.quad(L[0],L[3],L[2],L[1])}
  // ---------- the roof, a lid with a gutter all round that stands out a little over the windows
  {const ring=(d,z)=>{const hx=.574-d,y0=-1.226+d,y1=.428-d,r=max(.15-d,min(.02,hx)),L=[],n=8;for(const[sx,cy,a0]of[[1,y1-r,0],[-1,y1-r,PI/2],[-1,y0+r,PI],[1,y0+r,PI*1.5]]){for(let i=0;i<=n;i++){const a=a0+i/n*PI/2;L.push([sx*(hx-r)+cos(a)*r,cy+sin(a)*r])}
        // points along the sides, so that the lid can arch
        const next={0:[-1,y1],1:[-1,0],2:[1,y0],3:[1,0]}[Math.round(a0/(PI/2))],k=Math.round(a0/(PI/2)),[px,py]=L.at(-1),q=k===0?[-(hx-r),y1]:k===1?[-hx,y0+r]:k===2?[hx-r,y0]:[hx,y1-r];for(let i=1;i<8;i++)L.push([mix(px,q[0],i/8),mix(py,q[1],i/8)])}
      L.push(L[0]);return L.map(([x,y])=>{const u=pow(pow(abs(x)/.574,3)+pow(abs(y+.40)/.828,3),1/3.4);return[x,y,z+1.288-.015*pow((y+.40)/.83,2)+.030*(1-pow(min(1,u),2.6))]})};
    skin(m,[[.050,-.020],[.012,-.016],[.001,-.012],[-.004,-.004],[-.003,.004],[.003,.007],[.010,.003],[.015,.004],[.020,.014],[.030,.024],[.046,.033],[.070,.039],[.105,.0425],[.16,.043],[.24,.043],[.36,.043],[.574,.043]].map(([d,z])=>ring(d,z)),42)}
  // ---------- wheels
  wheels(m,K.wheels,[[.006,.052],[.022,.050],[.038,.044],[.047,.034],[.052,.020],[.075,.018],[.105,.026],[.128,.022],[.142,.012],[.150,.030],[.158,.052],[.166,.058],[.172,.054],[.178,.058],[.205,.072],[.230,.074],[.248,.066],[.258,.052],[.262,.034],[.262,-.040],[.250,-.072],[.16,-.078]],41,34);
  // the housings of the wheels, or one looks past them into the car. they turn their back to the wheel, as the shell does, and are dark in there like the rest of it
  for(const y0 of[FR,RE])for(const s of[-1,1]){const R=[];for(let i=0;i<=14;i++){const a=y0>0?mix(.07,PI+.14,i/14):mix(-.14,PI-.07,i/14);R.push([[at(y0+cos(a)*.334,max(.255,RW+sin(a)*.334))[0]-.001,.334],[.44,.334],[.405,.31],[.40,.03]].map(([x,r])=>[s*x,y0+cos(a)*r,RW+sin(a)*r]))}skin(m,R,40)}
  // lips round the openings, pressed out of the wing
  for(const y0 of[FR,RE])for(const s of[-1,1]){const R=[];for(let i=0;i<=28;i++){const u=i/28,a=y0>0?mix(-.08,PI+.24,u):mix(-.24,PI+.08,u),e=min(1,min(i,28-i)/4);R.push([[.3085,-.022],[.3085,.014],[.312,.025],[.320,.029],[.332,.026],[.346,.013],[.358,.002],[.366,-.004]].map(([r,o])=>{const y=y0+cos(a)*r,z=RW+sin(a)*r;return[s*(at(y,max(z,.18))[0]+(o>0?o*e:o)-.012*(1-e)),y,z]}))}skin(m,R,43,[s,0,0])}
  // ---------- the seams outside, where the sheets are folded together and welded: beside the windscreen down to the wheel, and from the roof down the corners of the tail
  for(const s of[-1,1]){const L=(l,n=5)=>spline(l,n).map(([y,z])=>{const p=at(y,z);return[s*(p[0]+.002),y,z]});bar(m,L([[.692,.880],[.710,.80],[.740,.70],[.768,.60],[.787,.515]],4),.0050,43,6);
    bar(m,L([[-1.178,1.232],[-1.205,1.18],[-1.250,1.08],[-1.300,.98],[-1.345,.88],[-1.372,.80],[-1.392,.70],[-1.402,.60],[-1.405,.38]],4),.0055,43,6)}
  // ---------- the face: lamps in bowls, the grille with its bars, turn lights
  const disc=(cx,cz,L,k,s,place,n=30,ex=1,hw=1,hh=1)=>{const R=[];for(let i=0;i<=n;i++){const a=i/n*2*PI;R.push(L.map(([r,o])=>place(cx+pw(cos(a),ex)*r*hw,cz+pw(sin(a),ex)*r*hh,o)))}skin(m,R,k,[0,s,0])};
  for(const s of[-1,1]){const cx=s*LAMP[0],cz=LAMP[1],y0=face(1,LAMP[0],cz)[1]+.020,p=(x,z,o)=>[x,y0+o-.10*(z-cz),z];
    disc(cx,cz,[[.1135,-1],[.1115,-.030],[.107,-.012],[.101,-.003],[.096,.000]],43,1,(x,z,o)=>o<-.5?[x,min(face(1,x,z)[1]-.012,p(x,z,-.034)[1]),z]:p(x,z,o));
    disc(cx,cz,[[.0995,-.006],[.0995,.006],[.096,.013],[.090,.0145],[.085,.011],[.0815,.002]],44,1,p);disc(cx,cz,[[.083,.003],[.076,.0085],[.062,.0145],[.044,.019],[.022,.0215],[.0008,.022]],45,1,p);
    const q=(x,z,o)=>face(1,x,z,o);disc(s*.505,.492,[[.040,-.004],[.040,.006],[.036,.010],[.032,.006]],44,1,q,24);disc(s*.505,.492,[[.033,.005],[.030,.014],[.020,.020],[.0008,.022]],46,1,q,24)}
  const GW=.358,gt=x=>.722-.030*pow(abs(x)/GW,2.2),gb=x=>.480+.074*pow(abs(x)/GW,2.2);
  {const spot=a=>{const x=GW*pw(cos(a),2/9),v=pw(sin(a),2/3.6);return[x,(gt(x)+gb(x))/2+v*(gt(x)-gb(x))/2]},F=Array.from({length:4001},(_,i)=>spot(PI/2+i/4000*2*PI)),D=[0];for(let i=1;i<F.length;i++)D.push(D[i-1]+hypot(F[i][0]-F[i-1][0],F[i][1]-F[i-1][1]));const L=[],n=72;for(let i=0,j=0;i<=n;i++){const d=D[4000]*i/n;while(j<3999&&D[j+1]<d)j++;const t=(d-D[j])/max(1e-9,D[j+1]-D[j]);L.push([mix(F[j][0],F[j+1][0],t),mix(F[j][1],F[j+1][1],t)])}
    // the frame. it is laid round the mouth without a twist, so not with bar
    skin(m,L.map(([x,z],i)=>{const a=L[(i+n-1)%n],b=L[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[1]-a[1])/l,uz=-(b[0]-a[0])/l;return Array.from({length:8},(_,j)=>{const t=j/7*2*PI;return face(1,x+ux*cos(t)*.0135,z+uz*cos(t)*.0135,.008+sin(t)*.0125)})}),44);
    for(let k=1;k<8;k++){const R=[];for(let i=0;i<=14;i++){const v=k/8,x=mix(-1,1,i/14)*GW*pow(1-pow(abs(2*v-1),3.6),1/9);R.push(face(1,x,mix(gb(x),gt(x),v),.011))}bar(m,R,.0056,44,5)}
  }
  // ---------- bumpers: thin blades bent round the corners, with two horns each
  for(const s of[1,-1]){const zc=s>0?.372:.385,half=[0,.14,.28,.42,.54].map(x=>[x,face(1,x,zc)[1]+.046]).concat([[.630,1.470],[.684,1.432],[.708,1.392]]),path=ends(spline([...half.slice(1).reverse().map(([x,y])=>[-x,y]),...half],2)),sec=[[-.010,-.047],[.004,-.044],[.012,-.034],[.017,-.014],[.019,0],[.017,.014],[.012,.034],[.004,.044],[-.010,.047],[-.005,.0],[-.010,-.047]];
    skin(m,path.map(([x,y],i)=>{const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,e=min(i,path.length-1-i),k=e<1?.05:e<2?.74:e<3?.95:1;return sec.map(([o,z])=>[x+nx*o,s*(y+ny*o),zc+z*k])}),44);
    for(const t of[-1,1]){const x0=t*.272,y0=face(1,.272,zc)[1]+.060,R=[];for(let i=0;i<=10;i++){const v=sin((i/10-.5)*PI),k=pow(max(0,1-pow(abs(v),3.2)),.5),z=zc+.022+v*.092;R.push(Array.from({length:12},(_,j)=>{const a=j/11*2*PI;return[x0+cos(a)*.021*k,s*(y0+sin(a)*.030*k-.010*v*v),z]}))}skin(m,R,44);box(m,[x0,s*(y0-.045),zc],[.014,.035,.018],48)}}
  // ---------- number plates, the light over the one behind
  {const plate=(c,s,h)=>box(m,c,[.142,.004,h],47,s);plate([0,face(1,0,.32)[1]+.078,.318],0,.040);const y=face(-1,0,.545,.012)[1];plate([0,y,.545],-.14*-1.05,.042);
    const R=[];for(let i=0;i<=16;i++){const x=mix(-.125,.125,i/16),k=pow(max(0,1-pow(abs(x)/.125,3)),.5);R.push([[-.004,-.014],[.018,-.017],[.030,-.010],[.032,.002],[.022,.013],[-.004,.018]].map(([o,z])=>face(-1,x,.622+z*k,o*k-.002)))}skin(m,R,44,[0,-1,0])}
  // ---------- tail lamps, upright, one in each corner
  for(const s of[-1,1]){const q=(x,z,o)=>face(-1,x,z,o),L=[s*.540,.610];disc(...L,[[1.12,-.006],[1.12,.008],[1.05,.014],[.96,.008]],44,-1,q,32,.72,.041,.098);disc(...L,[[.98,.006],[.90,.018],[.70,.026],[.40,.030],[.01,.031]],46,-1,q,32,.72,.041,.098)}
  // ---------- small things on the sides: handles, hinges outside, mirrors, the filler cap
  for(const s of[-1,1]){const on=(y,z,o)=>{const p=at(y,z);return[s*(p[0]+o),y,z]};
    bar(m,[on(-.375,.762,-.004),on(-.372,.762,.022),on(-.352,.763,.030),on(-.300,.765,.031),on(-.262,.766,.026),on(-.250,.766,.018)],.0078,44,7);disc2(m,on(-.372,.762,0),s,.017,.010,44);
    for(const z of[.735,.400]){box(m,on(.619,z,.002),[.004,.026,.013],43);bar(m,[on(.6235,z-.024,.007),on(.6235,z+.024,.007)],.0075,43,7)}
    const c=[s*.772,.515,.965],R=[];for(const[r,o]of[[.002,.038],[.022,.035],[.040,.026],[.052,.013],[.057,.004],[.058,-.006],[.054,-.010]])R.push(Array.from({length:21},(_,i)=>{const a=i/20*2*PI;return[c[0]+cos(a)*r,c[1]+o,c[2]+sin(a)*r]}));skin(m,R,44);{const n=20,k=m.vert([c[0],c[1]-.0085,c[2]],[0,-1,0],[48,0,0,1]);const l=Array.from({length:n},(_,i)=>m.vert([c[0]+cos(i/n*2*PI)*.055,c[1]-.0085,c[2]+sin(i/n*2*PI)*.055],[0,-1,0],[48,0,0,1]));for(let i=0;i<n;i++)m.i.push(k,l[i],l[(i+1)%n])}
    bar(m,[on(.535,.835,-.004),[s*.700,.532,.862],[s*.738,.524,.897],[s*.762,.518,.935]],.0065,44,7);
    // wipers at rest
    const g=(x,y)=>[x,y,top(y)-.040*pow(abs(x)/.6,2)+.013],o=s<0?-.50:-.02;bar(m,[g(o,.695),g(o+.20,.672),g(o+.41,.640)],.0050,48,5);bar(m,[g(o+.25,.722),g(o+.21,.671)],.0065,44,5)}
  {const p=at(-1.235,.735),R=[];for(const[r,o]of[[.040,-.006],[.040,.008],[.034,.010],[.034,.026],[.030,.031],[.001,.033]])R.push(Array.from({length:19},(_,i)=>{const a=i/18*2*PI;return[-(p[0]+o),p[1]+cos(a)*r,p[2]+sin(a)*r]}));skin(m,R,44,[-1,0,0])}
  // hinges and handle of the boot lid, the exhaust, an aerial on the wing
  for(const s of[-1,1])bar(m,[face(-1,s*.27,.405,.004),face(-1,s*.27,.455,.008)],.0085,43,6);
  {const R=[],y0=-1.30,y1=-1.585;for(let i=0;i<=16;i++){const t=i/16*2*PI;R.push([[.018,y0],[.021,y0-.01],[.0215,y1+.004],[.020,y1],[.0175,y1],[.0165,y1+.01],[.016,y1+.09],[0,y1+.10]].map(([r,y])=>[-.36+cos(t)*r,y,.205+sin(t)*r]))}skin(m,R,49)}
  {const p=bend([.50,.86,.868]);bar(m,[p,[p[0]+.004,p[1]-.006,p[2]+.03]],.008,44,6);bar(m,[[p[0]+.004,p[1]-.006,p[2]+.03],[p[0]+.03,p[1]-.17,p[2]+.60]],.0022,44,4)}
  return m.done()}
// a small round foot on the flank
function disc2(m,[x,y,z],s,r,h,k){skin(m,[[r,-.006],[r,h*.6],[r*.8,h],[.001,h*1.1]].map(([q,o])=>Array.from({length:17},(_,i)=>{const a=i/16*2*PI;return[x+s*o,y+cos(a)*q,z+sin(a)*q]})),k,[s,0,0])}
export const MINI=/*wgsl*/`
// two edges of a window meet in a round corner: a, b how far outside of each, r how round
fn miniR(a:f32,b:f32,r:f32)->f32{let q=vec2f(a,b)+r;return length(max(q,vec2f(0.)))+min(max(q.x,q.y),0.)-r;}
// the opening of the grille: below 0 inside
fn miniG(p:vec2f)->f32{let u=min(p.x/.358,1.);let x=pow(u,2.2);let a=.722-.030*x;let b=.480+.074*x;return (abs(p.y-(a+b)*.5)*2./(a-b)-pow(1.-pow(u,9.),.2778))*.11+max(p.x-.358,0.);}
fn miniC(ci:i32,kd:i32,r:vec3f,rn:vec3f,e:f32,paint:vec3f,stp:f32,D0:vec3f,wd:f32)->Look{let ax=abs(r.x);let side=smoothstep(.45,.65,abs(rn.x));let yw=select(${RE.toFixed(3)},${FR.toFixed(3)},r.y>0.);
 // red, green and blue ones wear a white roof, the first two stripes on the bonnet as well
 let red=step(4.*paint.g,paint.r);let green=step(1.5*paint.r,paint.g)*step(1.4*paint.b,paint.g);let blue=step(1.3*paint.g,paint.b);let white=vec3f(.56,.55,.50);
 var k=plain_(paint*.95,.34,1.);
 // the backs of the wheel housings, seen from low down under the car, are bare and dark
 if(kd==40&&ax<.618&&r.z<.6&&abs(r.y)<1.38){k=black_();k.f0=vec3f(0.);k.rg=1.;k.occ=.3;return k;}
 if(kd==40||kd==42||kd==43){var dirt=dirt_(ci,r,side,wd,yw+9.,.66);
  // the tail draws the dust of the road up behind it
  dirt=sat(dirt+step(r.y,-1.30)*(1.-side)*smoothstep(.95,.30,r.z)*(.10+.55*fb2(r.xz*vec2f(5.,9.)+f32(ci))));
  if(kd==42){k.alb=mix(k.alb,white,max(max(red,green),blue));}
  var gap=0.;
  if(kd==40){
   if(r.y>.74&&rn.z>-.3&&r.z>.752-.020*sq(ax/.40)){let st=(red+green)*(1.-smoothstep(-e,e,abs(ax-.215)-.048))*(1.-smoothstep(-e,e,ax-.40));k.alb=mix(k.alb,white,st);}
   // gaps: the door, the bonnet, the boot lid
   let dy=bx(r.yz,vec2f(.092,.80),vec2f(.532,.585),.045);gap=ln(dy,.0030,e)*side*step(r.z,.90);
   let bo=ax-.425-.020*smoothstep(1.3,.8,r.y);gap=max(gap,max(ln(bo,.0030,e)*step(.765,r.y),ln(r.y-.768,.0030,e)*step(ax,.44))*step(.5,rn.z));
   if(r.y>1.2&&rn.y>.2&&ax<.44){gap=max(gap,ln(r.z-.752+.020*sq(ax/.40),.0030,e));}
   if(r.y<-1.40&&r.z<.90){let lid=bx(vec2f(ax,r.z),vec2f(0.,.625),vec2f(.415,.235),.07);gap=max(gap,ln(lid,.0032,e));}
   gap*=min(1.,.0044/e+.25);
   // doors and wings bulge and mirror bank above road. the metal wavers a little
   k.n=vec3f(0.,.008*sin(r.y*5.+r.z*3.+f32(ci)*3.),(r.z-.56)*.55*step(r.z,.87))*side;
   // a soft crease down the middle of the bonnet
   if(rn.z>.5&&r.y>.75){k.n+=smoothstep(.6,.85,rn.z)*smoothstep(0.,.010,ax)*vec3f(sign(r.x)*(.14*exp(-sq(ax/.022))-.06*exp(-sq((ax-.055)/.04))),0.,0.);if(F.hurt.z>0.&&i32(F.hurt.w)==ci){let h=hollow(r.xy);k.n-=vec3f(h.xy,0.);k.occ*=1.-.25*sat(h.z*14.);k.rg=min(k.rg+.13*sat(h.z*60.),.8);}}
  }
  if(kd==43&&wd<.3105){k.alb=vec3f(.02);k.f0*=.4;k.coat=0.;k.rg=.8;k.occ=.5;}
  k.alb=mix(k.alb,DIRT,dirt*.58);k.rg=mix(k.rg,.75,dirt);k.coat=1.-.75*dirt;
  k.alb*=1.-.93*gap;k.coat*=1.-gap;k.f0*=1.-.9*gap;k.occ*=1.-.8*gap;
  if(kd==40){
   // glass
   let yf=.690-(r.z-.93)*.901;let yr=-1.195-(1.285-r.z)*.50;var g=1.;var cr=0.;
   if(abs(rn.x)>.55){let zz=max(.912-r.z,r.z-1.236);let a=miniR(max(zz,-.412-r.y),r.y-yf+.050,.030);let b=miniR(miniR(zz,yr+.125-r.y,.055),r.y+.476,.020);g=min(a,b);cr=1.;}
   else if(rn.y>.18&&r.y<.73){g=miniR(max(.968-.040*sq(ax/.6)-r.z,r.z-1.232+.03*sq(ax/.55)),ax-.585+.170*(r.z-.885),.045);}
   else if(rn.y<-.2&&r.z>.93){g=miniR(max(.985-.02*sq(ax/.5)-r.z,r.z-1.225),ax-.535+.17*(r.z-.93),.06);cr=1.;}
   k.gl=1.-smoothstep(-e,e,g);let ru=(1.-smoothstep(.016-e,.016+e,g))*(1.-k.gl);let ch=ln(g-.0205,.0055,e)*(1.-ru)*cr;
   if(ru>.01){k.alb=mix(k.alb,vec3f(.012),ru);k.rg=mix(k.rg,.7,ru);k.coat*=1.-ru;}
   if(ch>.01){k.alb=mix(k.alb,vec3f(.02),ch);k.f0=mix(k.f0,vec3f(.58,.57,.55),ch);k.rg=mix(k.rg,.2,ch);k.coat*=1.-ch;}
   // the panes of the door slide one behind the other: a thin channel where they meet
   if(cr>0.&&side>.5){let v=ln(r.y-.085,.0042,e)*k.gl;k.gl*=1.-v;k.alb=mix(k.alb,vec3f(.03),v);k.f0=mix(k.f0,vec3f(.35),v);}
   if(r.y>1.30&&rn.y>.4){let g2=miniG(vec2f(ax,r.z));let d=1.-smoothstep(-e,e,g2);
    if(d>0.){let fin=.6+.4*sin(r.x*800.)*(1.-smoothstep(.001,.004,e));k.alb=mix(k.alb,vec3f(.010)*fin,d);k.f0*=1.-.7*d;k.coat*=1.-d;k.rg=mix(k.rg,.7,d);k.occ*=1.-.75*d;}
    // a slot below the bumper for the oil cooler
    let sl=1.-smoothstep(-e,e,bx(vec2f(ax,r.z),vec2f(.34,.285),vec2f(.11,.016),.014));k.alb*=1.-.93*sl;k.coat*=1.-sl;k.occ*=1.-.7*sl;}
  }}
 else if(kd==41){let q=wd/.172;if(q>1.){return tyre_(ci,r,wd,e,yw,.262,.625,.055);}
  let an=atan2(r.z-.262,r.y-yw);let still=still_(ci);let cap=1.-smoothstep(.0475-e,.0475+e,wd);
  // a pressed steel rim in silver paint: slots all round, a chrome cap in the middle
  let u=abs(fract(an*1.59155)-.5)*wd*.62832;let hole=(1.-smoothstep(-e,e,length(vec2f(u,(wd-.119)*1.0))-.0135));let h=mix(.32*exp(-sq((wd-.119)/.014)),hole,still);
  k=plain_(vec3f(.34,.335,.32)*(1.-.45*fb2(r.yz*30.+f32(ci))),.36,.4);k.f0=vec3f(.16);k.alb*=1.-.95*h;k.f0*=1.-.95*h;k.occ=mix(1.,.2,h)*mix(.55,1.,smoothstep(0.,.012,abs(wd-.146)));k.alb=mix(k.alb,DIRT*.5,.4*smoothstep(.125,.150,wd)*fb2(r.yz*22.));if(cap>.5){k=chrome_(.12);}}
 else if(kd==44){k=chrome_(.13+.10*vn2(r.xz*38.+r.y*21.));k.n=(vec3f(vn2(r.xz*9.),vn2(r.zx*11.+3.),vn2(r.xy*8.+7.))-.5)*.05;}
 else if(kd==45){// clear glass over a hollow mirror with the bulb in its middle
  let W0=vec4f(0.,0.,0.,F.carA[ci].w);let lc=vec2f(ax-.492,r.z-.652);let lr=length(lc);let sx=sign(r.x);let sl=D0.xz/max(-D0.y,.15);let near=1.-smoothstep(.002,.008,e);
  let p2=vec2f(lc.x*sx,lc.y)+sl*.052*(1.-sq(lr/.083))+vec2f(sin(r.x*430.)*.0035*near,0.);let n2=normalize(vec3f(-p2.x*7.2,1.,-p2.y*7.2));let rr=reflect(D0,n2);let sk=mirror(ci,r,rr,normalize(carW(W0,F.carC[ci].w,rr)),.12);let l2=dot(p2,p2);
  k=plain_(vec3f(.012),.06,1.);k.f0=vec3f(.05);let cap=1.-smoothstep(.013-e,.013+e,sqrt(l2));let rib=1.-.36*near*ln(abs(fract(r.x/.0125)-.5)-.5,.12,.10);
  k.emi=sk*.80/max(F.sunE.g,.02)*mix(vec3f(1.,.98,.94),vec3f(.35),cap)*rib*mix(.45,1.,smoothstep(.083,.068,lr))+vec3f(1.,.84,.60)*(5.5*exp(-l2*5200.)+.42*exp(-l2*700.)+.05)*pow(sat(-D0.y),5.)*.15;}
 else if(kd==46){let near=1.-smoothstep(.002,.007,e);
  if(r.y>0.){let q=vec2f(ax-.505,r.z-.492);let l=length(q);let rb=1.-.35*near*(.5+.5*sin(l*900.));k=plain_(vec3f(.80,.25,.015)*rb,.12,1.);k.emi=vec3f(1.,.33,.025)*(.022+.05*exp(-l*l*3000.))*rb;}
  else{// red, with amber above
   let q=vec2f(ax-.540,r.z-.610);let am=smoothstep(.040-e,.040+e,q.y);let sl=D0.xz/max(D0.y,.2);let b=q-vec2f(0.,-.004)+vec2f(sl.x*sign(r.x),sl.y)*.03;let l2=dot(b,b);let g=abs(fract(q.y/.0095)-.5)*2.;let rb=1.-near*.45*g*g;let bowl=mix(.45,1.,smoothstep(.09,.02,length(b)));
   k=plain_(mix(vec3f(.30,.008,.006),vec3f(.50,.16,.010),am)*rb*bowl,.10,1.);k.f0=vec3f(.05);
   k.emi=(vec3f(1.,.040,.012)*(.014*bowl+stp*(.07*bowl+.55*exp(-l2/.0010)))+vec3f(1.,.30,.12)*stp*.7*exp(-l2/.0002))*(1.-am)*rb+vec3f(1.,.35,.03)*.012*am*rb;
   let dv=ln(q.y-.040,.0022,e);k.alb*=1.-.8*dv;k.emi*=1.-.85*dv;}}
 else if(kd==47){k=black_();if(abs(rn.y)>.8){let fr=step(0.,r.y);let zc=select(.545,.318,fr>.5);let q=vec2f(select(r.x,-r.x,fr>.5)+.128,zc+.031-r.z);let d=bx(vec2f(r.x,r.z),vec2f(0.,zc),vec2f(.138,.036),.006);let in_=1.-smoothstep(-e,e,d);k.alb=mix(k.alb,plateC(ci,q,e),in_);k.rg=.45;k.coat=.25*in_;}}
 else if(kd==48){k=black_();if(r.z<.29){k.f0=vec3f(0.);k.rg=1.;k.occ=.3;}if(rn.y<-.95&&ax>.70&&r.z>.90){k=chrome_(.05);}}
 else{k=chrome_(.32);k.f0=vec3f(.40,.38,.35);if(length(vec2f(r.x+.36,r.z-.205))<.0168){k=black_();k.alb=vec3f(.004);}}
 return k;}
`;
