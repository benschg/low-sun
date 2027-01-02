// The small bus that brings people and sledges up to the Heuberge in winter: a red van with all four wheels driven, so it stands high. A bonnet that runs up into a steep windscreen, a raised roof of its own, a large box built onto the tail whose front rises out of the roof like a hump, a ladder on its left, twin wheels behind. Below it is white and blue, mountains with a jagged edge against the red. Of no real make, and with no name on it.
// Two in four carry a rack with sledges on the roof. Everything on it that the winter does to a bus is here as well: snow left lying on the roof, packed into the arches, hanging on bumper and flaps, and the grey of salted roads on its flanks. y forward, x right, z up, wheels on z = 0
// what each vertex belongs to (first shader value): 60 shell, 61 wheels, 62 the box on the tail, 63 black: bumpers, arches, flaps, floor, arms of the mirrors, wipers, 64 bare metal: ladder, rack, axles, exhaust, 65 lamps behind and at the sides, 66 wood of the sledges, 67 snow, 68 straps and cushions, 69 plates and the glass of the mirrors. the second one: 1 is only there when it carries the rack
import {mix,sst,clamp,nrm} from './world.js';
import {KINDS} from './kinds.js';import {Mesh,skin,bar,box,sheet} from './bodywork.js';import {hoop,pack,turn} from './camper.js';
const K=KINDS[6],[REAR,FRONT,RAD,TRACK]=K.wheels,{abs,pow,cos,sin,min,max,PI,sqrt,hypot,floor}=Math;
// The shell as rings seen from above, one over the other: height, half width, where its nose and its tail stand, how round its front corners are, how far the nose bows back toward them. The bonnet is flat, so its rings lie close together
const RING=[[.440,.922,3.20,.33,.13],[.452,.936,3.245,.34,.13],[.475,.944,3.275,.34,.13],[.56,.949,3.315,.34,.13],[.66,.951,3.340,.34,.13],[.76,.952,3.352,.34,.13],[.86,.952,3.350,.34,.13],[.93,.951,3.338,.34,.13],[.975,.950,3.316,.34,.13],[1.003,.949,3.285,.34,.13],[1.022,.949,3.245,.34,.13],[1.040,.948,3.190,.34,.13],[1.068,.947,3.100,.34,.13],[1.100,.946,3.005,.335,.13],[1.135,.944,2.905,.33,.13],[1.172,.942,2.800,.32,.13],[1.208,.940,2.700,.305,.125],[1.242,.938,2.607,.285,.12],[1.272,.936,2.530,.26,.115],[1.290,.935,2.492,.235,.11],[1.302,.934,2.478,.22,.11],
  [1.33,.932,2.452,.21,.11],[1.42,.926,2.364,.20,.11],[1.52,.919,2.266,.20,.11],[1.62,.911,2.168,.20,.11],[1.72,.903,2.070,.20,.11],[1.82,.895,1.972,.20,.11],[1.92,.886,1.874,.20,.11],[1.975,.881,1.820,.20,.11],[2.000,.879,1.790,.20,.11],[2.020,.877,1.755,.21,.11],[2.05,.874,1.690,.22,.11],[2.09,.868,1.600,.24,.115],[2.14,.858,1.480,.27,.12],[2.19,.842,1.345,.30,.13],[2.24,.818,1.190,.33,.14],[2.285,.785,1.030,.36,.15],[2.325,.742,.860,.38,.16],[2.36,.690,.680,.40,.16],[2.39,.625,.480,.40,.16],[2.415,.545,.260,.38,.15],[2.435,.445,.0,.34,.13],[2.450,.32,-.30,.26,.10],[2.458,.17,-.62,.14,.05],[2.461,.008,-.95,.007,.0]].map(([z,W,F,r,b])=>[z,W,F,-2.60,r,b]);
const at=z=>{let i=1;while(i<RING.length-1&&z>RING[i][0])i++;const a=RING[i-1],b=RING[i],t=clamp((z-a[0])/(b[0]-a[0]),0,1);return a.map((v,j)=>mix(v,b[j],t))};
// the flank draws in a little toward the ends
const taper=y=>1-.010*pow(abs(y)/2.6,3);
// how far out the flank stands at y, z, and how far forward the nose at x, z
export const flank=(y,z)=>at(z)[1]*taper(y);
export const nose=(x,z)=>{const[,W,F,,r,b]=at(z),q=min(abs(x)/taper(F),W*.9999),o=max(0,q-(W-r))/r;return F-b*q*q/W/W-r*(1-sqrt(max(0,1-o*o)))};
// half a ring, from the middle of the tail over the right side to the middle of the nose, and the whole of it
const half=([z,W,F,B,r,b],n=22)=>{const P=[[0,B],[W,B]],y1=F-b*(1-r/W)**2-r;for(let i=1;i<=n;i++)P.push([W,mix(B,y1,i/(n+1))]);for(let i=0;i<=9;i++){const a=PI/2*(1-i/9),x=W-r+r*sin(a);P.push([x,F-b*x*x/W/W-r*(1-cos(a))])}for(let i=5;i>=0;i--){const x=(W-r)*i/6;P.push([x,F-b*x*x/W/W])}return P.map(([x,y])=>[x*taper(y),y,z])};
const ring=(p,n)=>{const h=half(p,n);return[...h,...h.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])]};
// how high the roof stands over x, y
const roof=(x,y)=>{let a=2.0,b=2.461;if(abs(x)>.86||y>nose(x,2.0))return 0;for(let i=0;i<16;i++){const z=(a+b)/2;abs(x)<at(z)[1]&&y<nose(x,z)?a=z:b=z}return a};
// The box on the tail: height, half width, front, rear, how round its front and rear corners are. up to the roof its front stands just before the last window, a finger proud of the flank. above that it is the hump: it comes up out of the roof, leaning back. on top it is a tray with a rim
const BOXES=[[.540,.930,-2.400,-3.335,.010,.05],[.552,.950,-2.392,-3.352,.012,.06],[.58,.960,-2.390,-3.360,.014,.065],[.95,.966,-2.390,-3.345,.014,.065],[1.30,.958,-2.390,-3.326,.014,.065],[1.65,.935,-2.390,-3.302,.014,.065],[2.00,.906,-2.390,-3.276,.014,.065],[2.130,.895,-2.390,-3.266,.014,.065],[2.131,.895,-1.79,-3.266,.014,.065],[2.30,.880,-1.80,-3.253,.020,.065],[2.40,.871,-1.825,-3.246,.030,.065],[2.47,.865,-1.88,-3.240,.040,.065],[2.55,.858,-1.995,-3.234,.045,.065],[2.63,.851,-2.125,-3.228,.045,.065],[2.690,.845,-2.225,-3.222,.045,.065],[2.712,.842,-2.262,-3.219,.045,.065],[2.728,.834,-2.285,-3.211,.042,.058],[2.734,.822,-2.300,-3.199,.036,.046],[2.734,.806,-2.318,-3.183,.03,.03],[2.728,.800,-2.324,-3.177,.03,.03],[2.680,.798,-2.326,-3.175,.03,.03],[2.676,.790,-2.334,-3.167,.03,.03],[2.676,.0,-2.75,-2.75,0,0]];
const crate=([z,W,F,B,f,r])=>{const P=[[0,B],[(W-r)*.5,B],[(W-r)*.97,B]];for(let i=0;i<=5;i++){const a=i/5*PI/2;P.push([W-r+r*sin(a),B+r*(1-cos(a))])}P.push([W,mix(B+r,F-f,.03)],[W,mix(B+r,F-f,.5)],[W,mix(B+r,F-f,.97)]);for(let i=0;i<=3;i++){const a=i/3*PI/2;P.push([W-f+f*cos(a),F-f+f*sin(a)])}P.push([(W-f)*.97,F],[(W-f)*.5,F],[0,F]);return[...P,...P.slice(0,-1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x,y,z])};
const level=z=>{let i=1;while(i<BOXES.length-4&&z>BOXES[i][0])i++;const a=BOXES[i-1],b=BOXES[i],t=clamp((z-a[0])/max(1e-6,b[0]-a[0]),0,1);return a.map((v,j)=>mix(v,b[j],t))};
// The openings of the wheels: round, their middle above the axle, for a van that stands this high has room over its tyres. WELL: how far in their walls stand, in front with room for a wheel that is turned
export const ARCH=[.405,.455];const WELL=[.40,.42];
// windows as they lie on the shell: y to y, z to z. DOOR: the one of the front door, whose front edge leans back with the pillar by LEAN for each metre up, CORNER: what of it is no glass but the black foot of the mirror. SCREEN: half width below and above, z to z
const WZ=[1.445,1.955],PANES=[[-.30,.74],[-1.40,-.44],[-2.245,-1.54]],DOOR=[.995,2.015,1.385,1.935],LEAN=.90,CORNER=1.70,SCREEN=[.800,.700,1.338,1.978];
export const LAMP=[.655,.872],TAIL=[.862,1.03];
// the noise of snow that lies about, for the shape alone
const h1=(i,j)=>{const x=sin(i*127.1+j*311.7)*43758.5453;return x-floor(x)},lump=(x,y)=>{const i=floor(x),j=floor(y),f=t=>t*t*(3-2*t),a=f(x-i),b=f(y-j);return mix(mix(h1(i,j),h1(i+1,j),a),mix(h1(i,j+1),h1(i+1,j+1),a),b)},rough=(x,y)=>lump(x,y)*.6+lump(x*2.3+7,y*2.3)*.28+lump(x*5.1,y*5.1+3)*.12;
// a blanket of snow over x and y: over how high it lies there, and where that is less than nothing it has gone
const drift=(m,X,Y,over,thick,nx,ny)=>{const R=[];for(let j=0;j<=ny;j++){const r=[];for(let i=0;i<=nx;i++){const x=mix(...X,i/nx),y=mix(...Y,j/ny);r.push([x,y,over(x,y)+thick(x,y,min(i,nx-i)/nx*2,min(j,ny-j)/ny*2)])}R.push(r)}skin(m,R,67,[0,0,1])};
// a ridge of snow along x, under an edge or (down less than nothing) on top of it. at: where its middle line lies, y and z
const hangs=(m,X,n,at,s,down)=>skin(m,Array.from({length:n+1},(_,i)=>{const x=mix(...X,i/n),[y,z]=at(x),d=max(0,rough(x*4.1+s,s)*1.75-.60)*sst(0,3,min(i,n-i)),w=.020+.026*min(1,d*2.5);return Array.from({length:8},(_,j)=>{const a=j/7*PI,b=1+.35*(h1(i+s,j)-.5)*(j>0&&j<7?1:0);return[x,y+cos(a)*w*b,z-sin(a)*down*d*b]})}),67,[0,0,down>0?-1:1]);
// A Davos sledge as it lies on the rack: two runners bent up in front, three bridges, slats along it. o: where it is, turn: which way its front looks, over: it lies on its back
const sledge=(m,o,turn,over)=>{const c=cos(turn),s=sin(turn),p=([x,y,z])=>{if(over){z=.30-z;x=-x}return[o[0]+x*c+y*s,o[1]-x*s+y*c,o[2]+z]},rod=(l,r,k,n=5)=>bar(m,l.map(p),r,k,n);
  for(const q of[-1,1]){rod([[q*.170,-.50,.012],[q*.170,.20,.012],[q*.168,.37,.035],[q*.165,.48,.10],[q*.160,.525,.19],[q*.158,.50,.265],[q*.157,.455,.285]],.0125,66);for(const y of[-.36,-.02,.28])rod([[q*.170,y,.02],[q*.132,y,.235]],.014,66,4)}
  for(const y of[-.36,-.02,.28])rod([[-.155,y,.238],[.155,y,.238]],.015,66,4);rod([[-.175,.505,.26],[.175,.505,.26]],.012,66,5);
  for(let i=0;i<5;i++){const x=(i-2)*.066,v=m.n;const q=[[x-.025,-.47,.256],[x+.025,-.47,.256],[x+.025,.40,.256],[x-.025,.40,.256]],N=over?-1:1;for(const[dz,n]of[[.009,1],[-.009,-1]])sheet(m,q.map(a=>p([a[0],a[1],a[2]+dz])),[0,0,n*N],66);for(const[a,b]of[[0,1],[1,2],[2,3],[3,0]]){const A=q[a],B=q[b],e=[(A[0]+B[0])/2-x,(A[1]+B[1])/2+.035],l=hypot(...e),d=nrm([(e[0]/l)*(over?-1:1)*c+e[1]/l*s,-(e[0]/l)*(over?-1:1)*s+e[1]/l*c,0]);sheet(m,[p([A[0],A[1],.247]),p([B[0],B[1],.247]),p([B[0],B[1],.265]),p([A[0],A[1],.265])],d,66)}}};
export function skibus(){const m=new Mesh();
  skin(m,RING.map(p=>ring(p)),60);skin(m,BOXES.map(crate),62);
  sheet(m,[[-.90,-3.32,.542],[.90,-3.32,.542],[.90,-2.41,.542],[-.90,-2.41,.542]],[0,0,-1],63);
  // the floor, narrower where the wheels stand, and a second one on it for whoever looks in over a wheel
  for(const[w,a,b]of[[.90,-2.58,-2.24],[.40,-2.24,-1.26],[.915,-1.26,1.78],[.38,1.78,2.77],[.60,2.77,3.10]])sheet(m,[[-w,a,.462],[w,a,.462],[w,b,.462],[-w,b,.462]],[0,0,-1],63);
  // ---------- the arches: a well round each wheel with an inner wall, and a broad lip of black plastic round the opening
  for(const[i,y0]of[FRONT,REAR].entries())for(const s of[-1,1]){const A=ARCH[1]+.018,R=[];for(let j=0;j<=20;j++){const a=mix(-.05,PI+.05,j/20),c=cos(a)*A,h=ARCH[0]+sin(a)*A;R.push([[s*.935,y0+c,h],[s*WELL[i],y0+c,h]])}skin(m,R,63,[0,0,-1]);const w=R.map(r=>r[1]);skin(m,[w,w.map(()=>[s*WELL[i],y0,ARCH[0]])],63,[s,0,0]);
    const L=[];for(let j=0;j<=30;j++){const a=mix(.055,PI-.055,j/30);L.push([[-.006,-.045],[-.006,.010],[.002,.024],[.014,.029],[.040,.027],[.058,.019],[.066,-.006]].map(([r,o])=>{const q=ARCH[1]+r,y=y0+cos(a)*q,z=ARCH[0]+sin(a)*q;return[s*(flank(y,max(z,.45))+o),y,z]}))}skin(m,L,63,[s,0,0]);
    // flaps behind the wheels
    const fy=y0-ARCH[1]-.045;box(m,[s*.80,fy,.335],[.135,.006,.145],63,.05)}
  // ---------- wheels: coarse tall tyres, in front with the hub standing out, behind dished and in pairs
  {const T=[[.222,.086],[.231,.096],[.262,.103],[.300,.105],[.330,.099],[.349,.086],[.3575,.070],[RAD,.045],[RAD,-.045],[.3575,-.070],[.349,-.086],[.300,-.103],[.226,-.094]],I=[[.240,.090],[.300,.100],[.349,.082],[RAD,.045],[RAD,-.045],[.349,-.082],[.240,-.09]],
    F=[[.001,.106],[.046,.105],[.060,.098],[.064,.066],[.078,.060],[.118,.058],[.148,.048],[.170,.026],[.188,.020],[.199,.032],[.205,.068],[.212,.084],[.222,.088]],H=[[.001,.048],[.050,.047],[.062,.040],[.066,-.014],[.080,-.032],[.118,-.036],[.150,-.034],[.172,-.030],[.190,-.018],[.199,.020],[.205,.064],[.212,.082],[.222,.088]];
    for(const[y,p]of[[FRONT,F],[REAR,H]])for(const s of[-1,1]){const ring=(q,dx,n)=>{const R=[];for(let i=0;i<=n;i++){const a=i/n*2*PI*s;R.push(q.map(([d,x])=>[s*(TRACK+x+dx),y+cos(a)*d,RAD+sin(a)*d]))}skin(m,R,61)};ring(T,0,34);ring(p,0,26);if(y===REAR)ring(I,-.25,22);
      const o=y===FRONT?.056:-.034;for(let i=0;i<6;i++){const a=(i+.5)/6*2*PI,cy=y+cos(a)*.098,cz=RAD+sin(a)*.098;bar(m,[[s*(TRACK+o),cy,cz],[s*(TRACK+o+.022),cy,cz]],.0115,61,6)}}
    // what drives them: two stiff axles with their gears, a shaft between, springs
    for(const[y,x]of[[FRONT,.16],[REAR,-.02]]){bar(m,[[-.72,y,RAD],[.72,y,RAD]],.048,63,8);pack(m,[x,y,RAD-.005],[.125,.135,.135],63,.9,0,14,8);for(const s of[-1,1])bar(m,[[s*.43,y-.42,.43],[s*.43,y,.33],[s*.43,y+.42,.43]],.024,63,5)}
    bar(m,[[0,REAR+.1,.37],[.05,.3,.40],[.16,FRONT-.1,.37]],.032,63,7);box(m,[-.60,.15,.395],[.24,.50,.075],63);
    bar(m,[[.44,1.2,.40],[.44,-1.0,.40],[.46,-2.5,.41],[.60,-3.05,.40],[.62,-3.37,.385]],.030,64,8);turn(m,.62,.385,[[.029,-3.35],[.033,-3.36],[.033,-3.395],[.027,-3.397],[.024,-3.38],[.001,-3.30]],64,12)}
  // ---------- bumpers: in front a big black one that reaches round to the arches, behind a step to climb up by
  {const h=ring(at(.56),40).slice(0,-1).filter(p=>p[1]>FRONT+ARCH[1]+.055),o=[[.000,.392],[.026,.388],[.050,.402],[.061,.44],[.066,.52],[.067,.60],[.063,.652],[.052,.684],[.034,.700],[.000,.704]];
    skin(m,h.map(([x,y],i)=>{const a=h[max(0,i-1)],b=h[min(h.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1]],l=hypot(...d);let n=[d[1]/l,-d[0]/l];if(n[0]*x+n[1]*(y-2.5)<0)n=[-n[0],-n[1]];return o.map(([q,z])=>i===0||i===h.length-1?[x,y,mix(z,.55,.1)]:[x+n[0]*q,y+n[1]*q,z])}),63,[0,1,0]);
    // snow that has caked under it, in one ragged piece: where there is next to none of it, it lies inside the bumper
    hangs(m,[-.87,.87],48,x=>[nose(x,.5)+.028,.412],3.7,.125);
    box(m,[0,-3.390,.505],[.885,.045,.050],63);for(const x of[-.55,.55])bar(m,[[x,-3.0,.48],[x,-3.37,.48]],.028,63,6);bar(m,[[0,-3.1,.43],[0,-3.34,.43],[0,-3.40,.42]],.022,63,6)
    hangs(m,[-.86,.86],40,()=>[-3.390,.544],9.1,-.075)}
  for(const s of[-1,1]){
    // the edge under which the raised roof sits, and a rail of black rubber along the middle of the flank
    bar(m,Array.from({length:13},(_,i)=>{const y=mix(-2.38,1.42,i/12);return[s*(flank(y,2.035)+.005),y,2.035]}),.0085,63,5);
    // the mirrors: large, black, on two arms at the foot of the door's window
    const Y=1.86,X=flank(Y,1.5);bar(m,[[s*(X-.01),Y-.03,1.455],[s*(X+.075),Y+.02,1.450],[s*(X+.125),Y+.02,1.47]],.017,63,6);bar(m,[[s*(X-.02),Y-.16,1.66],[s*(X+.07),Y-.02,1.70],[s*(X+.125),Y+.02,1.69]],.012,63,6);
    pack(m,[s*(X+.137),Y+.030,1.590],[.085,.050,.170],63,.38,s*.10,20,10);
    // handles of the doors
    for(const y of s>0?[1.10,.60]:[1.10]){const x=flank(y,1.245)+.022;bar(m,[[s*(x-.032),y-.082,1.245],[s*(x-.004),y-.072,1.245],[s*x,y-.05,1.245],[s*x,y+.05,1.245],[s*(x-.004),y+.072,1.245],[s*(x-.032),y+.082,1.245]],.012,63,6)}
    // turn lights on the wings, two markers low on the flank, two small lamps on top of the box
    box(m,[s*(flank(2.62,1.005)-.002),2.60,1.005],[.014,.060,.020],65);for(const y of[.28,-1.02])box(m,[s*(flank(y,.60)+.002),y,.60],[.008,.036,.015],65);bar(m,[[s*.60,-3.205,2.655],[s*.70,-3.205,2.655]],.018,65,8);
    // the lamps behind: tall, at the corners of the box
    {const R=[],pw=v=>Math.sign(v)*pow(abs(v),.34),yy=z=>-level(z)[3];for(const[k,o]of[[1.05,.012],[1.05,-.006],[1.0,-.018],[.92,-.023],[0,-.025]]){const r=[];for(let j=0;j<=28;j++){const a=j/28*2*PI,z=TAIL[1]+.180*(k>1?1.03:k)*pw(sin(a));r.push([s*(TAIL[0]-.004)+.066*k*pw(cos(a)),-yy(z)+o,z])}R.push(r)}skin(m,R,65,[0,-1,0])}
    // wipers at rest
    const g=(x,z,o)=>[x,nose(x,z)+o,z],b=s<0?-.46:.20;bar(m,[g(b,1.285,0),g(b,1.298,.032)],.018,63,8);bar(m,[g(b,1.298,.030),g(b+.20,1.345,.030),g(b+.36,1.372,.022)],.0075,63,5);bar(m,[g(b-.02,1.348,.010),g(b+.20,1.352,.012),g(b+.40,1.372,.012),g(b+.60,1.402,.010)],.0085,63,5);}
  // the rail in which the sliding door runs, and a step under that door
  {const R=[];for(let i=0;i<=7;i++){const y=mix(-1.72,-.50,i/7),x=flank(y,1.225);R.push([[-.004,1.208],[.009,1.208],[.012,1.212],[.012,1.218],[.003,1.221],[.003,1.229],[.012,1.232],[.012,1.238],[.009,1.242],[-.004,1.242]].map(([o,z])=>[x+o,y,z]))}skin(m,R,63,[1,0,0]);box(m,[.905,.10,.425],[.055,.46,.012],63);for(const y of[-.25,.45])bar(m,[[.70,y,.47],[.90,y,.43]],.014,63,5)}
  // ---------- the tail: the ladder on its left, hinges and the grip of the lid, the plate
  for(const x of[-.645,-.345]){const q=z=>level(z)[3];bar(m,[[x,q(.72)+.01,.72],[x,q(.72)-.045,.72],[x,q(.80)-.052,.80],[x,q(1.7)-.052,1.70],[x,q(2.55)-.052,2.55],[x,q(2.7)-.045,2.715],[x,q(2.7)+.01,2.765],[x,q(2.7)+.10,2.772],[x,q(2.7)+.12,2.70]],.0125,64,7);for(const z of[1.30,2.05])bar(m,[[x,q(z)-.052,z],[x,q(z)+.01,z]],.009,64,5)}
  for(let i=0;i<7;i++){const z=.86+i*.285;bar(m,[[-.645,level(z)[3]-.052,z],[-.345,level(z)[3]-.052,z]],.0105,64,6)}
  for(const x of[-.18,.42])box(m,[x,level(2.50)[3]-.008,2.50],[.055,.012,.020],62);{const q=level(1.16)[3];bar(m,[[.02,q+.005,1.16],[.02,q-.030,1.16],[.20,q-.030,1.16],[.20,q+.005,1.16]],.011,63,6)}
  box(m,[.11,level(.86)[3]-.010,.860],[.158,.006,.060],69);box(m,[0,nose(0,.56)+.070,.505],[.158,.005,.058],69);
  for(const s of[-1,1]){const X=flank(1.86,1.5)+.137;sheet(m,[[s*(X-.064),1.828,1.450],[s*(X+.062),1.840,1.450],[s*(X+.062),1.840,1.730],[s*(X-.064),1.828,1.730]],[s*-.10,-1,0],69)}
  // aerials: one in front for the radio the drivers talk by, one behind
  bar(m,[[-.30,1.02,roof(-.30,1.02)-.01],[-.30,1.00,roof(-.30,1.02)+.03]],.016,63,8);bar(m,[[-.30,1.00,2.33],[-.30,.90,2.52],[-.30,.72,2.74]],.0032,63,4);
  // ---------- snow on the roof: what the wind has left of it, thicker toward the hump, and a heap in the tray. it dives under the metal where it ends, so its edge is as torn as it likes
  drift(m,[-.72,.72],[-1.99,.86],(x,y)=>{const r=roof(x,y);return max(r,y<-1.84?level(2.47)[0]+(-1.84-y)*.55:0)},(x,y,i,j)=>-.030+.085*rough(x*3.1+5,y*1.7)*mix(1,.45,sst(-1.2,.7,y))+.030*sst(-.9,-1.8,y)-.05*(1-sst(0,.22,i))-.04*(1-sst(0,.10,j)),18,34);
  drift(m,[-.795,.795],[-3.17,-2.33],()=>2.676,(x,y)=>.018+.045*rough(x*2.7,y*2.9+11),12,8);
  // ---------- the rack, on those that have one: two rails round it on feet that stand in the gutter, slats across, and the sledges
  const v0=m.n;{const w=.64,y0=-1.70,y1=.52,Z=[2.545,2.665],L=z=>{const P=[],r=.09;for(const[sx,sy,t]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=3;i++){const a=(t+i/3)*PI/2;P.push([sx*(w-r)+cos(a)*r,(sy>0?y1-r:y0+r)+sin(a)*r,z])}P.push(P[0]);return P};
    hoop(m,L(Z[0]),.0135,64,6);hoop(m,L(Z[1]),.0125,64,6);
    for(const s of[-1,1])for(const y of[-1.52,-.88,-.24,.36]){bar(m,[[s*w,y,Z[1]],[s*w,y,Z[0]],[s*(w+.10),y,2.44],[s*(flank(y,2.12)+.012),y,2.16],[s*(flank(y,2.05)+.012),y,2.045]],.0115,64,6);box(m,[s*(flank(y,2.04)+.006),y,2.045],[.010,.030,.020],64)}
    for(const x of[-.3,.3])for(const y of[y0,y1])bar(m,[[x,y,Z[0]],[x,y,Z[1]]],.009,64,5);for(let i=0;i<8;i++)box(m,[0,mix(y0+.14,y1-.14,i/7),Z[0]-.002],[w-.01,.030,.008],64);
    const z=Z[0]+.008;sledge(m,[-.40,-.12,z],.03,0);sledge(m,[.02,-.15,z],-.04,0);sledge(m,[.41,-.10,z],.02,0);sledge(m,[-.38,-1.15,z],PI-.02,0);sledge(m,[.40,-1.12,z],PI+.05,0);sledge(m,[-.20,-.20,z+.135],PI+.05,1);sledge(m,[.21,-1.10,z+.135],.06,1);
    for(const y of[-.34,-1.02])bar(m,[[-w,y,Z[0]],[-.57,y,z+.27],[-.20,y-.01,z+.315],[.20,y+.01,z+.31],[.57,y,z+.27],[w,y,Z[0]]],.009,68,5);
    pack(m,[.02,-1.16,z+.075],[.145,.36,.070],68,.5,.05,16,7)}
  for(let i=v0;i<m.n;i++)m.v[i*10+7]=1;
  return m.done()}
// ---------- numbers of the mesh as the shader wants them
const f=x=>{const s=String(+x.toFixed(4));return/[.]/.test(s)?s:s+'.'},mid=([a,b])=>f((a+b)/2),wide=([a,b])=>f((b-a)/2);
// On a road without such buses, that is on all but the winter of the Heuberge, the shader knows nothing of them (ridden puts them in)
export const SKIBUS=/*wgsl*/`fn skibusC(ci:i32,kd:i32,r:vec3f,rn:vec3f,e:f32,paint:vec3f,stp:f32,D0:vec3f,wd:f32)->Look{return black_();}
`;
const LOOK=/*wgsl*/`
const SNB=vec3f(.80,.815,.84);const SALT=vec3f(.335,.325,.315);
// which bus it is. there are four reds in PAINTS (kinds.js), as good as the same: the last two have the rack, and every other one has other people in it. its place among the cars that are drawn just now (ci) changes on the way
fn busWho(x:f32)->i32{return clamp(i32(round((.460-x)/.004)),0,3);}
// how far its wheels have turned, and how far the front ones are steered, as main.js packs it (rolls)
fn busTurn(i:i32)->vec2f{let q=vec4f(F.free[2].yzw,512.5)[i];return vec2f(floor(q)*6.2831853/1024.,(fract(q)-.5)*1.2);}
// heights that go up and down in straight lines, s: a row of its own
fn jag_(x:f32,s:f32)->f32{let i=floor(x);return mix(h21(vec2f(i,s)),h21(vec2f(i+1.,s)),x-i);}
fn busRidge(y:f32,s:f32)->f32{return jag_(y*1.55+.2,s)*.27+jag_(y*4.7+.3,s+3.)*.105+jag_(y*15.,s+7.)*.028;}
// the picture on its flank: a range of mountains in sun and shade, a wooded ridge before it, and snow below. d: how far under the crest
fn busHills(y:f32,z:f32,d:f32,s:f32,e:f32)->vec3f{let n=fb2(vec2f(y*7.+s,z*9.))-.47;
 // which way a face looks is told by which way the crest runs above it: from every summit a line goes down in a zigzag, with sun on one side of it, and smaller ribs run down both flanks askew
 let zz=(jag_(d*9.,s+11.+floor(y*1.55+.2))-.5)*.22*smoothstep(0.,.12,d);let q=y+zz+.12*d;let w=.030+.36*d;let sl=(busRidge(q+w,s)-busRidge(q-w,s))/(2.*w);let si=sign(sl);let rib=jag_((y-si*d*.75)*7.,s+13.)-.5+.6*(jag_((y-si*d*.60)*19.,s+17.)-.5);let n3=fb2(vec2f(y*37.,z*31.)+s)-.47;
 let sh=smoothstep(-.05-e,.05+e,sl*1.5+.50*rib*smoothstep(.01,.10,d)+.16*n3-.03);
 var c=mix(mix(vec3f(.080,.165,.35),vec3f(.33,.45,.61),smoothstep(0.,.42,d)+.25*rib),vec3f(.72,.735,.76)*(1.+.14*rib),sh);
 // bare rock where it is steep, near the top
 c=mix(c,vec3f(.15,.155,.18),smoothstep(.10,.22,rib+.5*n3-.06)*smoothstep(.26,.02,d)*(1.-.5*sh)*.65);
 // firs along the nearer ridge
 let h2=.80+.16*jag_(y*1.1+4.,s+29.)+.05*jag_(y*3.7,s+31.);let below=smoothstep(h2+e,h2-e,z);c=mix(c,mix(vec3f(.66,.69,.73),vec3f(.42,.50,.62),.5+.9*n),below);
 var tr=0.;for(var i=0;i<2;i++){let w=.050+.026*f32(i);let q=y/w+f32(i)*.5;let k=h21(vec2f(floor(q),s+37.+f32(i)));let u=abs(fract(q)-.5)*2.;let t=(z-h2+.035+.05*f32(i))/(.075+.075*k);let sp=mix(1.,.72+.28*sin(t*34.),sat(.004/e));tr=max(tr,step(.38,k)*(1.-smoothstep(-.10-e*20.,.10+e*20.,u-(1.-t)*.80*sp))*step(0.,t)*step(t,1.));}
 return mix(c,vec3f(.030,.050,.058),tr*.86);}
// glass on flanks and nose: how far outside of it a point lies. y, z: how far it is from the middle of its window along the bus, and half its length, 0 where nobody sits behind it
fn busPane(r:vec3f,rn:vec3f)->vec3f{if(abs(rn.x)>.62&&r.y<2.2){if(r.y>.86){let q=vec2f(r.y+${f(LEAN)}*max(r.z-${f(DOOR[2])},0.),r.z);return vec3f(max(bx(q,vec2f(${mid(DOOR.slice(0,2))},${mid(DOOR.slice(2))}),vec2f(${wide(DOOR.slice(0,2))},${wide(DOOR.slice(2))}),.05),r.y-${f(CORNER)}),0.,0.);}
  var c=vec2f(${mid(PANES[0])},${wide(PANES[0])});if(r.y<${f((PANES[1][1]+PANES[0][0])/2)}){c=vec2f(${mid(PANES[1])},${wide(PANES[1])});}if(r.y<${f((PANES[2][1]+PANES[1][0])/2)}){c=vec2f(${mid(PANES[2])},${wide(PANES[2])});}return vec3f(bx(r.yz,vec2f(c.x,${mid(WZ)}),vec2f(c.y,${wide(WZ)}),.055),r.y-c.x,c.y);}
 if(rn.y>.25&&r.z>1.2){return vec3f(bx(vec2f(r.x/(1.-${f((1-SCREEN[1]/SCREEN[0])/(SCREEN[3]-SCREEN[2]))}*(r.z-${f(SCREEN[2])})),r.z),vec2f(0.,${mid(SCREEN.slice(2))}),vec2f(${f(SCREEN[0])},${wide(SCREEN.slice(2))}),.07),0.,0.);}return vec3f(1.,0.,0.);}
// who sits behind it, on their way up to sledge: caps of wool, thick jackets in all colours, a third of a metre behind the glass, so that they pass behind the pillars as it goes by. xyz: colour, w: how much of the dot
fn busFolk(who:i32,r:vec3f,D0:vec3f,e:f32)->vec4f{let sx=sign(r.x);let t=.33/max(-D0.x*sx,.15);let y=r.y+D0.y*t;let z=r.z+D0.z*t;if(y>.74||y<-2.36){return vec4f(0.);}let c=floor((y+2.36)/.775);let u=y+2.36-(c+.5)*.775;let w=e*1.3+.005;
 let h=h21(vec2f(c*7.+f32(who&1)*3.+31.,sx*5.+13.));let h2=fract(h*37.7);let back=bx(vec2f(u+.20+(z-1.5)*.14,z),vec2f(0.,1.40),vec2f(.050,.36),.04);var m=1.-smoothstep(-w,w,back);var col=vec3f(.040,.042,.050)*(1.+.5*step(1.62,z));
 if(h>.16){let hz=1.700+.055*fract(h*13.);let q=vec2f(u-.01,z-hz);let hd=(length(q/vec2f(.092,.118))-1.)*.092;let nose_=(length((q-vec2f(.092,-.022))/vec2f(.022,.026))-1.)*.022;let nk=bx(q,vec2f(-.025,-.13),vec2f(.056,.06),.03);let bd=bx(vec2f(q.x+.045+(q.y+.45)*.14,q.y),vec2f(0.,-.475),vec2f(.150,.345),.125);let am=bx(vec2f(q.x-.10,q.y+.42+(q.x-.1)*.5),vec2f(0.),vec2f(.15,.055),.05);
  let hp=1.-smoothstep(-w,w,min(hd,nose_));let bp=1.-smoothstep(-w,w,min(bd,am));let np=1.-smoothstep(-w,w,nk);var jk=array<vec3f,6>(vec3f(.035,.17,.15),vec3f(.38,.035,.025),vec3f(.030,.070,.24),vec3f(.34,.20,.045),vec3f(.055,.057,.065),vec3f(.20,.045,.17))[i32(h2*5.99)];
  let cap=array<vec3f,4>(vec3f(.40,.40,.38),vec3f(.055,.060,.075),vec3f(.20,.035,.03),vec3f(.05,.12,.17))[i32(fract(h*91.)*3.99)];jk*=(.72+.5*smoothstep(-.3,-.15,q.y))*(1.-.35*exp(-sq((fract(q.y*11.)-.5)/.16)))*(1.-.4*exp(-sq(am/.012))*step(am,.02));
  col=mix(col,jk,bp);col=mix(col,jk*.6,np);let edge=q.y-.022+q.x*.16;let knit=mix(.85,.7+.35*step(.5,fract(q.y*46.)),sat(.004/e));let skin=vec3f(.30,.195,.145)*(.55+.45*smoothstep(-.08,.06,q.x));col=mix(col,mix(mix(skin,vec3f(.045,.028,.02),smoothstep(.0,-.03,q.x+.02)*step(-.07,q.y)),cap*knit*(1.-.35*step(edge,.030)),smoothstep(-w,w,edge)),hp);
  // goggles pushed up over the cap with the strap round it, or dark glasses
  let up_=step(.5,h2);let gz=mix(.008,.052,up_);let gg=bx(q,vec2f(.070,gz),vec2f(mix(.020,.030,up_),mix(.011,.021,up_)),.010);let st=(1.-smoothstep(-w,w,abs(q.y-gz)-mix(.003,.010,up_)))*hp;let gm=(1.-smoothstep(-w,w,gg))*hp*step(.22,fract(h*53.));col=mix(col,vec3f(.030,.028,.035),max(gm,st*.85*step(.22,fract(h*53.))));col+=vec3f(.05,.07,.10)*gm*smoothstep(0.,.012,q.y-gz);
  col*=1.-.35*hp*smoothstep(.02,-.075,q.x)-.30*np;m=max(m,max(max(hp,np),bp));}
 return vec4f(col*.50,m*smoothstep(.12,.32,-D0.x*sx));}
fn busClod(p:vec2f,e:f32)->f32{var n=fb2(p*vec2f(6.,8.))*.42+.272;if(e<.03){n+=(fb2(p*vec2f(21.,25.)+3.)-.47)*.34;}if(e<.009){n+=(fb2(p*vec2f(67.,73.)+9.)-.47)*.24;}return n;}
// snow that has been thrown against it and stays, 0 to 1: in clots behind the wheels and along the sill, in the corners. and below it, how grey the salt has made it
fn busCrust(r:vec3f,tc:vec2f,wd:f32,yw:f32,e:f32)->f32{let back=smoothstep(1.05,.42,wd)*smoothstep(yw+.10,yw-.25,r.y);let low=smoothstep(.66,.47,r.z);let k=.34*back+.27*low-.77;if(k<-.75){return 0.;}return smoothstep(.0,.055,busClod(tc,e)+k);}
fn busGrey(r:vec3f,tc:vec2f,wd:f32,yw:f32,top_:f32)->f32{if(r.z>max(top_,1.7)){return 0.;}let n=fb2(tc*vec2f(2.3,6.));let run_=fb2(vec2f(tc.x*26.,tc.y*1.6));let back=smoothstep(1.30,.35,wd)*smoothstep(yw+.15,yw-.3,r.y);return sat(smoothstep(top_,.42,r.z)*(.16+.95*n)*(.70+.6*run_)+back*(.25+.7*n)*.60+.10*fb2(tc*19.));}
// a wheel: a coarse tyre with snow in its tread, and a steel rim with holes for the hand, which run together when it rolls. its marks turn with it
fn busWheel(ci:i32,r:vec3f,rn:vec3f,e:f32)->Look{let fr=r.y>0.;let yw=select(${f(REAR)},${f(FRONT)},fr);let t=busTurn(ci);let kx=sign(r.x)*.74;var d=r-vec3f(kx,yw,${f(RAD)});if(fr){let c=cos(t.y);let s=sin(t.y);d=vec3f(d.x*c-d.y*s,d.y*c+d.x*s,d.z);}
 let wd=length(d.yz);let ax=abs(kx+d.x);let c=cos(t.x);let s=sin(t.x);let u=vec2f(d.y*c-d.z*s,d.z*c+d.y*s);let an=atan2(u.y,u.x);let still=still_(ci);let rad=d.yz/max(wd,1e-4);let id=sign(r.x)*3.+select(0.,7.,fr);let inner=ax<.68;
 if(wd>.2215){var k=plain_(vec3f(.0165),.80,0.);let w1=smoothstep(.349,.338,wd);let tx=(ax-select(${f(TRACK)},${f(TRACK-.25)},inner))/.088;
  // its wall: rings, and the lugs of the tread that reach down over the shoulder
  let ri=exp(-sq((wd-.262)/.0022))+exp(-sq((wd-.290)/.002))+exp(-sq((wd-.318)/.0025));k.n=vec3f(0.,rad)*(exp(-sq((wd-.265)/.003))-exp(-sq((wd-.259)/.003)))*.5*w1;k.alb*=1.+.8*ri*w1;
  let p=an*7.0028;let lug=mix(.45,smoothstep(.10,.16,abs(fract(p+.5*step(0.,tx))-.5)),still);let sh_=smoothstep(.322,.334,wd);
  // the tread: two deep grooves round it, blocks between them, each with fine cuts across
  let g1=max(ln(abs(tx)-.34,.060,e*12.),0.);let row=step(.34,abs(tx));let q=p+row*.5+tx*.55*mix(1.,-1.,step(0.,tx));let g2=mix(.45,1.-smoothstep(.10,.17,abs(fract(q)-.5)*(1.)+.0),still);let cut_=mix(.3,ln(fract(q*5.)-.5,.13,e*40.),still)*(1.-row*.3);let gv=max(g1,g2)*(1.-w1);
  let pack_=fb2(vec2f(an*mix(1.2,9.,still),tx*3.+id))*.75+.35*fb2(vec2f(an*31.*still,tx*9.));let fill=sat(max(gv,sh_*w1*(1.-lug)*.9))*smoothstep(.30,.50,pack_);k.alb*=1.-.45*cut_*(1.-w1);k.occ=.80*(1.-.55*gv*(1.-fill));k.alb=mix(k.alb,SNB*.80,fill*.85);
  // a breath of snow and salt all over it, thicker at the rim
  let dust=fb2(vec2f(an*mix(.9,5.,still),wd*40.)+id);k.alb=mix(k.alb,vec3f(.30,.30,.31),.10+.42*dust*dust*w1);k.alb=mix(k.alb,SNB*.85,w1*smoothstep(.57,.70,dust+.16*smoothstep(.245,.225,wd))*mix(.45,.85,still));if(rn.x*r.x<0.){k.alb*=.5;k.occ*=.5;}return k;}
 if(rn.x*r.x<-.01&&ax<.72){var k=black_();k.occ=.3;return k;}
 let n=fb2(u*vec2f(24.)+id);var k=plain_(mix(vec3f(.40,.405,.41),vec3f(.15,.14,.13),.25+.6*n),.42,.35);k.f0=vec3f(.10);
 let ho=length(vec2f((fract(an*1.27324)-.5)*wd*.7854,wd-.152)*vec2f(1.,1.15))-.0195;let hole=mix(.34*exp(-sq((wd-.152)/.018)),1.-smoothstep(-e,e,ho),still);k.n=vec3f(0.,rad)*exp(-sq((ho-.004)/.005))*.35*still;k.alb*=1.-.96*hole;k.coat*=1.-hole;k.f0*=1.-hole;k.occ=(1.-.8*hole)*mix(.45,1.,smoothstep(.205,.160,wd)+smoothstep(.198,.212,wd));
 if(wd<.066){k.alb=vec3f(.030)*(.7+.6*n);k.rg=.5;k.coat=.2;}else if(wd<.112&&wd>.084){let b=length(vec2f((fract(an*.95493)-.5)*wd*1.0472,wd-.098))-.0125;k.alb*=1.-.5*still*exp(-sq(b/.004));}
 // snow lies in the hollow of the rim
 let sn=smoothstep(.52,.62,fb2(u*13.+id*2.)*.7+.3*n+.14*smoothstep(.17,.20,wd)-.05*still)*mix(.5,1.,still);k.alb=mix(k.alb,SNB*.88,sn*.9);k.coat*=1.-sn;k.rg=mix(k.rg,.9,sn);return k;}
// one of the two bulbs of a head lamp, behind clear glass in a hollow mirror. q: from its middle, a: how large the mirror is
fn busBulb(ci:i32,r:vec3f,q:vec2f,a:f32,D0:vec3f,e:f32)->vec3f{let l=length(q)/a;let sl=D0.xz/max(-D0.y,.15);let p=q+sl*.055*(1.-l*l);let n2=normalize(vec3f(p.x*-6.5,1.,-p.y*6.5));let rr=reflect(D0,n2);let s2=mirror(ci,r,rr,normalize(carW(vec4f(0.,0.,0.,F.carA[ci].w),F.carC[ci].w,rr)),.12);let l2=length(p);let cap=1.-smoothstep(.014-e,.014+e,l2);
 return s2/max(F.sunE.g,.01)*.75*mix(1.,.35,cap)*mix(.40,1.,smoothstep(1.,.80,l))+vec3f(1.,.90,.72)*(6.5*exp(-l2*l2*3600.)+.95*exp(-l2*l2*420.)+.16)*pow(sat(-D0.y),4.)*.30;}
fn skibusC(ci:i32,kd:i32,r:vec3f,rn:vec3f,e:f32,paint:vec3f,stp:f32,D0:vec3f,wd:f32)->Look{
 if(kd==61){return busWheel(ci,r,rn,e);}
 let who=busWho(paint.r);let s=step(0.,r.x);let ax=abs(r.x);let id=f32(who);let yw=select(${f(REAR)},${f(FRONT)},r.y>0.);let side=smoothstep(.45,.65,abs(rn.x));let end_=abs(rn.y)>.6;let tc=select(select(r.yz,r.xy*vec2f(1.,1.)+vec2f(0.,11.),abs(rn.z)>.75),r.xz+vec2f(7.,0.),end_)+vec2f(id*3.1+select(s*5.,0.,end_||abs(rn.z)>.75),0.);
 let far=min(1.,.0044/e+.25); // a gap thinner than a dot is a faint line, not a black one
 if(kd==67){let n=fb2(r.xy*23.+r.z*17.);var k=plain_(SNB*(.95+.07*n),.88,0.);k.f0=vec3f(.03);k.n=(sn3(r*13.).xyz*.11+sn3(r*37.).xyz*.07*sat(.012/e));if(r.z<.95){k.alb=mix(k.alb,SALT*1.2,.20+.5*n);k.occ=.72;}return k;}
 if(kd==66){let g=fb2(vec2f(r.x*60.+r.z*40.,r.y*3.+r.x*5.));var k=plain_(mix(vec3f(.50,.325,.155),vec3f(.335,.185,.075),g)*(.92+.2*vn2(r.xy*vec2f(160.,7.))),.40,.45);let sn=smoothstep(.55,.72,fb2(r.xy*17.)+.35*rn.z-.16);k.alb=mix(k.alb,SNB*.95,sn*.8*step(.5,rn.z));k.coat*=1.-sn;return k;}
 if(kd==68){if(ax<.22&&r.z<2.71){let w=vn2(r.xy*vec2f(190.,170.));var k=plain_(mix(vec3f(.045,.075,.16),vec3f(.42,.40,.36),step(.5,fract(r.y*5.5))*step(ax,.15))*(.7+.45*w),.9,0.);k.n=vec3f(.12*sin(r.x*40.),.15*sin(r.y*33.),0.);return k;}var k=black_();k.alb=vec3f(.06,.05,.012);k.rg=.8;return k;}
 if(kd==64){var k=chrome_(.34+.18*vn2(tc*50.));k.f0=vec3f(.46,.465,.47)*(.80+.35*fb2(tc*14.));k.alb=vec3f(.05);if(r.z<.6){k.f0*=.35;k.alb=vec3f(.06,.045,.035);k.rg=.6;if(length(vec2f(r.x-.62,r.z-.385))<.024&&rn.y>-.2){k=black_();}return k;}let fz=smoothstep(.50,.66,fb2(tc*vec2f(21.))+.42*rn.z-.20);k.alb=mix(k.alb,SNB*.92,fz);k.f0*=1.-fz;k.rg=mix(k.rg,.9,fz);return k;}
 if(kd==69){if(ax>.9){var k=chrome_(.60);k.f0=vec3f(.62,.64,.66);let fz=smoothstep(.10,.0,min(ax-1.0,1.73-r.z))*fb2(r.xz*60.);k.rg=mix(k.rg,.5,fz);return k;}
  // the plates lie under a crust of snow, and nothing is to be read on them
  var k=plain_(vec3f(.36,.35,.33),.5,.2);let fz=smoothstep(.40,.56,fb2(tc*vec2f(13.,17.)+2.)*.7+.3*fb2(tc*61.)+.06);k.alb=mix(k.alb,mix(SNB*.9,SALT,.35*fb2(tc*31.)),fz);k.coat*=1.-fz;k.rg=mix(k.rg,.9,fz);k.n=vec3f(.25*(vn2(tc*60.)-.5)*fz,0.,.25*(vn2(tc*60.+9.)-.5)*fz);return k;}
 if(kd==65){if(r.y>-2.9){var k=plain_(vec3f(.55,.17,.010)*(.8+.3*sin(r.y*520.)*(1.-smoothstep(.002,.007,e))),.14,.9);k.emi=vec3f(1.,.33,.03)*.025;let fz=smoothstep(.55,.75,fb2(tc*30.)+.25*smoothstep(.7,.5,r.z));k.alb=mix(k.alb,SALT,fz*.7);k.emi*=1.-fz;return k;}
  if(r.z>2.){var k=plain_(vec3f(.34,.010,.007),.15,1.);k.emi=vec3f(1.,.04,.012)*.16;return k;}
  // behind: amber on top, red that is always lit and brightens when it brakes, white at the foot. the lower part lies under grey snow
  let v=(r.z-${f(TAIL[1]-.18)})/.36;let c=floor(clamp(v,0.,.999)*4.);let fz=fract(v*4.);let near=1.-smoothstep(.002,.007,e);let sl=D0.xz/max(D0.y,.2);let q=vec2f(ax-${f(TAIL[0])},(fz-.5)*.090);let q2=q+vec2f(sl.x*sign(r.x),sl.y)*.03;let g=abs(fract(q/vec2f(.0130,.0112))-.5)*2.;let rb=1.-near*.45*max(sq(g.x*g.x),sq(g.y*g.y));let red=c==1.||c==2.;let l2=dot(q2,q2);
  var k=plain_(vec3f(.30,.008,.005),.11,.8);if(c>2.5){k.alb=vec3f(.48,.15,.008);}else if(c<.5){k.alb=vec3f(.46,.45,.43);}k.alb*=rb;k.f0=vec3f(.05);k.n=vec3f(sign(r.x)*q.x*2.,0.,q.y*2.6);
  if(red){k.emi=vec3f(1.,.045,.014)*rb*((.055+.30*exp(-l2/.0008))*(1.+2.2*stp)+stp*(.22+1.7*exp(-l2/.0011)))+vec3f(1.,.16,.07)*stp*1.9*exp(-l2/.00022);}
  let dv=max(ln(abs(fz-.5)-.5,.030,e*11.)*step(.03,v)*step(v,.97),1.-smoothstep(.004-e,.004+e,-bx(vec2f(ax,r.z),vec2f(${f(TAIL[0]-.004)},${f(TAIL[1])}),vec2f(.064,.178),.02)));k.alb=mix(k.alb,vec3f(.012),dv);k.emi*=1.-dv;let cr=smoothstep(.50,.66,fb2(tc*vec2f(17.,23.))+.46*(1.-v)*(1.-v)*(1.-v)-.05);k.alb=mix(k.alb,mix(SALT,SNB,.5)*.9,cr*.85);k.emi*=1.-.85*cr;k.coat*=1.-cr;return k;}
 if(kd==63){var k=black_();k.alb=vec3f(.022)+.012*vn2(tc*170.);k.rg=.66;k.f0=vec3f(.03);let n=fb2(tc*vec2f(7.,9.));
  if(r.z<.47&&ax<.90&&r.y<3.1&&abs(r.y+3.39)>.07){ // what is underneath: dark, grey with salt, snow in the corners
   k.alb=mix(vec3f(.012),SALT*.55,.30*n);k.rg=.95;k.f0=vec3f(.006);k.occ=.40;let cr=smoothstep(.50,.62,fb2(tc*12.)+.10);k.alb=mix(k.alb,SNB*.75,cr*.35);if(rn.z<-.9){k.occ=.25;}return k;}
  if(wd<.50&&ax<.932&&r.z<.92){let cr=smoothstep(.47,.60,fb2(vec2f(atan2(r.z-.4,r.y-yw)*5.,r.x*9.+wd*11.))*.7+.3*fb2(r.yz*19.+r.x*13.)+.06);k.alb=mix(vec3f(.014),SNB*.80,cr*.8);k.rg=.95;k.f0=vec3f(.006);k.occ=mix(.25,.7,smoothstep(.55,.93,ax));return k;} // the wells, snow packed all over them
  if(ax>1.0&&r.z>1.35&&r.z<1.8){k.alb=vec3f(.020);k.rg=.42;k.coat=.25;let fz=smoothstep(.48,.66,fb2(r.xz*vec2f(19.,15.)+id)+.5*rn.z+.12*rn.y-.24);k.alb=mix(k.alb,SNB*.9,fz*.7);k.coat*=1.-fz;return k;}
  if(r.z>1.2){return k;}
  if(r.y>2.72){ // the front bumper: a long slot for air, a groove round it, and a step where the plate sits
   let p=vec2f(ax,r.z);let sl=bx(p,vec2f(0.,.622),vec2f(.47,.030),.018);let in2=1.-smoothstep(-e,e,sl);let ba=smoothstep(.30,.42,abs(fract((r.z-.592)/.020)-.5));k.alb*=1.-in2*.85*ba;k.occ*=1.-.55*in2;k.n.z+=.5*(exp(-sq((r.z-.560)/.006))-exp(-sq((r.z-.574)/.006)))*step(ax,.9);
   let fo=bx(p,vec2f(.655,.600),vec2f(.070,.034),.020);if(fo<0.){k=plain_(vec3f(.30,.29,.26)*(.75+.3*sin(r.x*420.)*(1.-smoothstep(.002,.008,e))),.12,1.);k.emi=vec3f(.04,.04,.036);}k.alb*=1.-.8*ln(fo,.006,e);}
  let gy=busGrey(r,tc,wd,yw,.95);k.alb=mix(k.alb,SALT*.9,sat(gy*.30+.02));let cr=smoothstep(.50,.62,n*.6+.4*fb2(tc*31.)+.42*smoothstep(.35,.9,rn.z)+.09*smoothstep(.42,.24,r.z));k.alb=mix(k.alb,SNB*.92,cr*.9);k.rg=mix(k.rg,.92,cr);return k;}
 // ---------- painted metal: the box on the tail, and the shell
 // snow all round throws so much light on it that the red of the table would turn pink in the sun
 let red_=paint*vec3f(.80,.55,.60);var k=plain_(red_,.30,1.);
 // the clear coat over it is what shines. the paint under it shines hardly at all, or the low sun would spread over the whole tail and turn it pale
 k.f0=vec3f(.009);var c=k.alb;var gap=0.;var g=9.;let boxy=kd==62;let top_=rn.z>.55;let fr=r.y>2.3&&!top_&&r.z<1.02;
 if(!boxy){let wing=.690+.125*smoothstep(3.22,2.50,r.y);let crest=.985+busRidge(r.y,s*50.+4.)+.10*smoothstep(1.9,2.9,r.y)-.05*smoothstep(-1.2,-2.3,r.y);let d=crest-r.z;let in_=smoothstep(-e,e,d)*smoothstep(wing-e,wing+e,ax+step(r.y,2.1))*step(r.z,1.43);if(in_>0.){c=mix(c,busHills(r.y,r.z,d,s*50.+4.,e),in_);}
  let h=ln(r.z-.462,.016,e)*side;c=mix(c,red_*.9,h);}
 // what is cut into the sheet: how far each gap is
 if(side>.5&&!boxy){let pil=${f(DOOR[1]+.085)}-.93*max(r.z-1.375,0.);let arch=${f(ARCH[1]+.085)}-length(vec2f(r.y-${f(FRONT)},r.z-${f(ARCH[0])}));g=max(max(.885-r.y,r.y-pil),max(max(.505-r.z,r.z-1.990),arch));
  if(r.x>0.){g=select(g,bx(r.yz,vec2f(.205,1.247),vec2f(.640,.743),.05),r.y<.865);}else{g=min(abs(g),min(abs(bx(r.yz,vec2f(.655,.915),vec2f(.085,.085),.02)),abs(r.y+.37)+step(1.40,r.z)));}
  g=min(abs(g),abs(r.y+1.47)+step(1.40,r.z));gap=ln(g,.0034,e);
  // the sheet swells a little between two creases that run along it, and is never quite flat
  k.n=vec3f(0.,.006*sin(r.y*5.3+r.z*3.+id),.007*sin(r.z*8.-r.y*3.1)+(r.z-.95)*.10*step(r.z,1.38));let c1=(r.z-1.120)/.010;let c2=(r.z-1.392)/.011;let c3=(r.z-.700)/.010;k.n.z+=-.30*exp(-c1*c1)+.24*exp(-sq(c1-1.9))-.26*exp(-c2*c2)*step(r.y,1.9)+.22*exp(-c3*c3)*step(.52,wd);}
 else if(boxy){k.n=vec3f(.010*sin(r.x*7.+r.z*4.)*f32(end_),.011*sin(r.y*7.+r.z*2.)*side,.011*sin(r.z*5.+r.y*3.+r.x*4.));
  // its back is bowed a little, as a large sheet is, so that it mirrors the sun in one place and not all over
  if(rn.y<-.6){k.n.x+=r.x*.13;k.n.z+=(r.z-1.5)*.13;}
  if(rn.y<-.6&&r.z>.6){let b=bx(r.xz,vec2f(0.,1.655),vec2f(.755,.985),.05);g=abs(b);gap=ln(g,.0048,e);k.n.x+=.5*exp(-sq((b+.022)/.008))*sign(r.x)*step(.70,ax);k.n.z+=.5*exp(-sq((b+.022)/.008))*sign(r.z-1.65)*step(ax,.72);let hd=bx(r.xz,vec2f(.11,1.155),vec2f(.14,.042),.02);let dp=1.-smoothstep(-.008,.004+e,hd);c*=1.-.45*dp;k.occ*=1.-.4*dp;}
  if(side>.5){let lk=bx(r.yz,vec2f(-2.895,1.235),vec2f(.335,.410),.045);g=min(abs(r.z-.700),abs(r.y+2.455));gap=max(.55*ln(g,.0028,e),ln(lk,.0042,e));g=min(g,abs(lk));k.n.z+=.45*exp(-sq((lk+.018)/.007))*sign(r.z-1.235)*step(abs(r.y+2.895),.32);k.n.y+=.45*exp(-sq((lk+.018)/.007))*sign(r.y+2.895)*step(.33,abs(r.y+2.895)+.02);{let hd=bx(r.yz,vec2f(-2.895,.905),vec2f(.060,.024),.02);let dp=1.-smoothstep(-.008,.004+e,hd);c*=1.-.8*dp;k.occ*=1.-.5*dp;k.coat*=1.-.7*dp;}for(var i=0;i<2;i++){let h=bx(r.yz,vec2f(-2.895+select(-.2,.2,i==0),1.655),vec2f(.040,.014),.006);let on_=1.-smoothstep(-e,e,h);c=mix(c,vec3f(.03),on_);k.coat*=1.-.8*on_;}let ri=length(vec2f(fract(r.z/.118)-.5,(r.y+2.425)/.118))*.118;k.n+=vec3f(0.,0.,.5*(r.z-(floor(r.z/.118)+.5)*.118)/.006)*exp(-sq(ri/.006))*sat(.004/e);}}
 else if(top_&&r.y>2.4&&r.z<1.31){ // the bonnet: its edges, two creases, and the grille of black plastic at the foot of the screen
  let wing=.690+.125*smoothstep(3.22,2.50,r.y);g=min(abs(ax-wing),abs(r.y-2.505+.09*ax*ax)+step(.80,ax));gap=ln(g,.0036,e);let cr=(ax-.36-.10*smoothstep(3.2,2.5,r.y))/.020;k.n.x+=.20*cr*exp(-cr*cr)*sign(r.x)*1.6;k.n.y+=.010*sin(r.x*5.);}
 if(top_&&r.y>2.38&&r.z>1.262&&r.z<1.335){let q=vec2f(ax,r.y);let b=smoothstep(.80,.79,ax);let sl=smoothstep(.20,.32,abs(fract(r.x/.022)-.5));c=mix(c,vec3f(.016)*mix(1.,.35+.65*sl,sat(.006/e)),b);k.coat*=1.-b;k.rg=mix(k.rg,.7,b);let sn=smoothstep(.48,.60,fb2(r.xy*vec2f(9.,16.)+id)+.05)*b;c=mix(c,SNB*.95,sn);gap*=1.-b;}
 if(!boxy&&r.z>2.045){k.n+=vec3f(.008*sin(r.y*3.)*(1.-side),.007*sin(r.x*6.)*(1.-side),0.);k.rg=.36;}
 // gaps thinner than a dot are faint lines, with a lip that catches the light
 gap*=far;k.occ*=1.-.35*exp(-sq(g/.012));
 // ---------- salt and snow on it. behind, the air that follows it throws everything against the lid
 let rear=f32(boxy&&rn.y<-.6);var blow=0.;var run2=0.;if(rear>0.){blow=fb2(tc*vec2f(2.3,2.9)+3.)*.64+fb2(tc*vec2f(8.,6.)+1.)*.36;run2=fb2(vec2f(tc.x*29.,tc.y*1.4))*.7+fb2(vec2f(tc.x*71.,tc.y*2.6))*.3;}var gy=busGrey(r,tc,wd,yw,1.32);if(boxy){gy=max(gy,side*sat((.10+.5*fb2(tc*vec2f(3.,5.)))*smoothstep(2.1,.7,r.z)));if(rear>0.){gy=sat(smoothstep(2.55,.60,r.z+.5*(blow-.5))*(.06+.72*smoothstep(.32,.66,blow)+.55*(run2-.42)));}}var cr=0.;if(side>0.){cr=busCrust(r,tc,wd,yw,e)*side;}if(rear>0.&&r.z<2.1){cr=max(cr,smoothstep(.0,.07,busClod(tc,e)+.33*smoothstep(1.75,.55,r.z)+.10*smoothstep(.55,.85,ax)*smoothstep(2.2,1.2,r.z)-.71));}
 if(top_){let n=fb2(r.xy*vec2f(5.,2.6)+id)*.65+fb2(r.xy*23.)*.35;let roof_=step(1.9,r.z);cr=max(cr,smoothstep(.44,.60,n+roof_*.13*rn.z-.10*(1.-roof_)));gy=max(gy,.10+.25*n);}
 c=mix(c,SALT,sat(gy*.66));if(rear>0.||r.z<1.){let po=rear*smoothstep(1.75,.50,r.z+.45*(.5-blow))*sat(.06+.95*smoothstep(.34,.64,blow)+.5*(run2-.45))*(.65+.7*fb2(tc*110.))+side*.5*gy*smoothstep(1.0,.5,r.z);c=mix(c,SNB*.86,sat(po*.80));k.rg=mix(k.rg,.8,sat(po));}if(cr>0.){c=mix(c,SNB*(.88+.16*fb2(tc*40.)),cr*.92);}let cl=max(sat(gy),cr);k.rg=mix(k.rg,mix(.72,.92,cr),cl);k.coat=.95*(1.-.86*cl);if(cr>.01&&e<.04){k.n+=sn3(r*29.).xyz*(.10*cr*sat(.012/e));}
 // ---------- the nose
 if(fr&&!boxy){let p=vec2f(ax,r.z);
  let gr=bx(vec2f(ax+(r.z-.865)*.30,r.z),vec2f(0.,.868),vec2f(.372,.088),.030);
  if(gr<0.){ // four broad bars of black plastic, and the radiator deep behind them
   let v=(fract((r.z-.780)/.044)-.5)*2.;let ba=1.-smoothstep(.56-e*40.,.56+e*40.,abs(v));let up=clamp(v/.56,-1.,1.);let rim=smoothstep(-.014-e,-.014+e,gr);let m=max(ba,rim);c=mix(vec3f(.004),vec3f(.030),m);k.coat=.25*m;k.rg=.45;k.f0=vec3f(.04)*m;k.occ=mix(.25,mix(.6,1.,up*.5+.5),m);k.n=vec3f(0.,0.,up*.60*ba*(1.-rim));let sn=smoothstep(.54,.64,fb2(r.xz*vec2f(11.,22.)+id)*.6+fb2(r.xz*vec2f(47.,61.))*.4+.18*up*ba-.03)*m;c=mix(c,SNB*.9,sn);}
  let q=vec2f(ax-${f(LAMP[0])},r.z-${f(LAMP[1])}-.16*(ax-${f(LAMP[0])}));let lm=bx(q,vec2f(.005,0.),vec2f(.215,.098),.045);gap=max(gap*step(0.,min(gr,lm)),ln(gr,.005,e));
  let bl=abs(r.z-.990+.03*ax*ax)+step(.69,ax);gap=max(gap,ln(bl,.0036,e)*far*step(0.,min(gr,lm)));
  if(lm<.012){ // the head lamps: one clear glass over two hollow mirrors, amber in the outer corner
   let sg=sign(r.x);let qa=vec2f((q.x-.042)*sg,q.y);let qb=vec2f((q.x+.112)*sg,q.y+.004);let la=length(qa);let lb=length(qb);let gl_=1.-smoothstep(-.006-e,-.006+e,lm);c=vec3f(.014);k.f0=vec3f(.05);k.rg=.05;k.coat=1.;k.occ=1.;k.n=vec3f(0.,0.,q.y*1.2);var em=vec3f(0.);
   let am=smoothstep(.150-e,.150+e,q.x+.10*abs(q.y));if(la<.088){em=busBulb(ci,r,qa,.088,D0,e);}else if(lb<.064){em=busBulb(ci,r,qb,.064,D0,e)*vec3f(.9,.95,1.)*.8;}else{let s2=mirror(ci,r,reflect(D0,normalize(vec3f(sin(q.x*190.)*.3*sg,1.,.3))),vec3f(0.,0.,1.),.3)/max(F.sunE.g,.01);em=s2*.42+vec3f(1.,.9,.74)*.05*pow(sat(-D0.y),3.);}
   em*=1.-.8*max(ln(la-.090,.0035,e),ln(lb-.066,.003,e));if(am>.0){let rb=.75+.35*sin(r.z*560.)*(1.-smoothstep(.002,.007,e));c=mix(c,vec3f(.62,.20,.012)*rb,am);em=mix(em,vec3f(1.,.35,.03)*.035,am);}
   let fz=smoothstep(.56,.72,fb2(r.xz*vec2f(13.,15.)+id*3.)+.28*smoothstep(.02,-.10,q.y)-.06);k.emi=em*gl_*(1.-.7*fz);c=mix(mix(vec3f(.012),c,gl_),SNB*.85,fz*.75*gl_);k.coat*=1.-.7*fz;gap=max(gap,ln(lm,.006,e));}}
 // a strip of black where the raised roof begins, and the gap of the box
 k.alb=mix(c,vec3f(.004),sat(gap)*.94);k.coat*=1.-gap;k.f0*=1.-.9*gap;k.occ*=1.-.8*gap;k.emi*=1.-gap;
 // ---------- glass, set flush in a broad black edge
 if(!boxy&&r.z>1.25){let w=busPane(r,rn);let corner=f32(side>.5&&r.y>${f(CORNER)}&&r.y<2.2)*(1.-smoothstep(-e,e,max(bx(vec2f(r.y+${f(LEAN)}*max(r.z-${f(DOOR[2])},0.),r.z),vec2f(${mid(DOOR.slice(0,2))},${mid(DOOR.slice(2))}),vec2f(${wide(DOOR.slice(0,2))},${wide(DOOR.slice(2))}),.05),${f(CORNER)}-r.y)));
  let gl=1.-smoothstep(-e,e,w.x);let ru=(1.-smoothstep(.024-e,.024+e,w.x))*(1.-gl);let bl=max(ru,corner);k.alb=mix(k.alb,vec3f(.0095),bl);k.rg=mix(k.rg,mix(.16,.5,corner),bl);k.coat=mix(k.coat,1.-.75*corner,bl);k.n*=1.-max(gl,bl);k.n+=vec3f(0.,sign(w.y)*.0,.30*sign(r.z-1.7))*exp(-sq((w.x-.022)/.005))*side*(1.-smoothstep(.002,.008,e));k.gl=gl;
  if(gl>.01){k.emi=vec3f(0.);k.alb=mix(k.alb,vec3f(.012),gl);k.coat=mix(k.coat,1.,gl);k.rg=mix(k.rg,.05,gl);
   if(w.z>0.){let P=busFolk(who,r,D0,e);let m=P.w*gl;k.alb=mix(k.alb,P.xyz,m);k.gl=gl*(1.-m);k.coat=mix(k.coat,.55,m);k.rg=mix(k.rg,.3,m);
    // a pane that slides, in the first window, and breath and frost in the lower corners
    let sl=ln(w.y+.02,.009,e)*step(.5,w.z)*gl;let fz=gl*.75*smoothstep(.42,.80,fb2(r.yz*vec2f(17.,13.)+id*7.)*.8+.62*smoothstep(.12,.0,-w.x)*smoothstep(1.64,1.44,r.z)-.10);let b=max(sl,fz);k.alb=mix(k.alb,mix(vec3f(.012),vec3f(.42,.44,.46),fz),b);k.gl*=1.-b;k.rg=mix(k.rg,.6,b);k.coat*=1.-.6*b;}}}
 return k;}
`;
// ---------- what it needs in the shaders that all cars share. only on a road where such buses drive (RUSH in the run file), so that all others keep their texts and the time it takes to make programs of them
const swap=(t,a,b)=>{const n=t.split(a).length-1;if(n!==1)throw new Error(`skibus: ${n} times: ${a.slice(0,90)}`);return t.split(a).join(b)};
const TURNS=/*wgsl*/`
// how far it leans to the right and forward, as tangents (rolls)
fn busLean(i:i32)->vec2f{let q=vec4f(F.free[3].xyz,64.5)[i];return vec2f(floor(q)/1024.-.0625,fract(q)*.125-.0625);}
// wheels roll and are steered, the body leans out of a bend and dips when it brakes, and the rack is only there on some of them. what is drawn on it goes by where it is when it stands still (o.r), on the wheels by where it is now
fn vsBus(v:VI,i:i32)->CV{var o:CV;let a=F.carA[i];let g=F.carC[i].w;var p=v.p;var n=v.n;o.r=p;o.rn=n;if(i32(v.a.x+.5)==61){let fr=p.y>0.;let t=busTurn(i);let k=vec3f(sign(p.x)*${f(.74)},select(${f(REAR)},${f(FRONT)},fr),${f(RAD)});var d=p-k;let c=cos(t.x);let s=sin(t.x);d=vec3f(d.x,d.y*c+d.z*s,d.z*c-d.y*s);n=vec3f(n.x,n.y*c+n.z*s,n.z*c-n.y*s);if(fr){let c=cos(t.y);let s=sin(t.y);d=vec3f(d.x*c+d.y*s,d.y*c-d.x*s,d.z);n=vec3f(n.x*c+n.y*s,n.y*c-n.x*s,n.z);}p=k+d;o.r=p;o.rn=n;}
 else{let w=busLean(i);p+=vec3f(w.x*(p.z-.55),w.y*(p.z-.55),-w.x*p.x-w.y*p.y);n=normalize(n+vec3f(w.x*n.z,w.y*n.z,-w.x*n.x-w.y*n.y));}
 let W=vec4f(carW(a,g,p),1.);o.w=W.xyz;o.p=F.vp*W;o.c=F.vpN*W;o.q=F.vpP*vec4f(carW(F.carB[i],g,p),1.);o.n=carW(vec4f(0.,0.,0.,a.w),g,n);o.k=vec2f(v.a.x,f32(i));if(v.a.y>.5&&busWho(F.carC[i].r-2.*step(1.5,F.carC[i].r))<2){o.p=vec4f(0.,0.,-1.,1.);}return o;}
`;
// the light of its lamps on the snow: two that lie flat over the road ahead of it, and a red glow behind, which grows when it brakes. by day it is little, and only to be seen where there is shade
const GLOW=/*wgsl*/`fn busGlow(P:vec3f,N:vec3f)->vec3f{var o=vec3f(0.);for(var i=0;i<3;i++){if(F.carA[i].z<-5e3){break;}let a=P-F.carA[i].xyz;if(dot(a,a)>1000.||kindOf(i)!=6){continue;}let p=carP(i,a);let n=carP(i,N);
 if(p.y>3.4){for(var j=0;j<2;j++){let q=p-vec3f(select(-${f(LAMP[0])},${f(LAMP[0])},j==0),3.1,${f(LAMP[1])});let u=q.xz/q.y;let k=exp(-sq(u.x/.30))*smoothstep(.015,-.05,u.y)*(.35+.65*exp(-sq((u.y+.07)/.10)));o+=vec3f(1.,.90,.72)*(k*sat(.12-dot(n,normalize(q)))*9./(dot(q,q)+12.))*smoothstep(31.,20.,q.y);}}
 else if(p.y<-3.0){let st=step(1.5,F.carC[i].r);for(var j=0;j<2;j++){let q=p-vec3f(select(-${f(TAIL[0])},${f(TAIL[0])},j==0),-3.36,${f(TAIL[1])});o+=vec3f(1.,.055,.022)*(sat(.2-dot(n,normalize(q)))*smoothstep(.15,-.25,q.y)*mix(.03,.11,st)*smoothstep(4.,.5,length(q))/(dot(q,q)+.30));}}}
 return o*F.sunE.g/PI;}
`;
// l: which text, c: the text
export const ridden=(l,c)=>{if(l!=='world')return c;const s=(a,b)=>c=swap(c,a,b);
  s(SKIBUS,LOOK);
  s('@vertex fn vsCar(v:VI,@builtin(instance_index) ii:u32)->CV{var o:CV;let i=i32(ii);',TURNS+'@vertex fn vsCar(v:VI,@builtin(instance_index) ii:u32)->CV{var o:CV;let i=i32(ii);if(v.a.x>59.5){return vsBus(v,i);}');
  // here drive such buses, and a wagon may stand at the end. the looks of all the others are left out: whoever comes for the first time waits a second and more for them
  s("if(kd<30){k=pickupC(ci,kd,r,rn,e,alb,stp,D0,wd);}else if(kd<40){k=camperC(ci,kd,r,rn,e,alb,stp,D0,wd);}else if(kd<50){k=miniC(ci,kd,r,rn,e,alb,stp,D0,wd);}else if(kd<60){k=postbusC(ci,kd,r,rn,e,alb,stp,D0,wd);}else{k=skibusC(ci,kd,r,rn,e,alb,stp,D0,wd);}",'k=skibusC(ci,kd,r,rn,e,alb,stp,D0,wd);');
  {const a=c.indexOf(' else if(kd>=10){ // ---------- the saloon'),b=c.indexOf('\n else{let st=ln(r.x,.004,e);');if(a<0||b<a)throw new Error('skibus: no saloon to leave out');c=c.slice(0,a)+c.slice(b)}
  // the openings over its wheels are higher than they are wide of the tyre
  s('if(shell&&ax>kw.w-.235&&r.z<kw.z+.402&&wd<kw.z+.048&&ff){discard;}',`if(shell&&ff&&select((ax>kw.w-.235)&&(r.z<kw.z+.402)&&(wd<kw.z+.048),(ax>.70)&&(${f(ARCH[1])}>length(vec2f(r.y-yw,r.z-${f(ARCH[0])}))),kc==6)){discard;}`);
  s('if(tyre||(kd==3&&r.z<.5)||(!ff&&shell)){',`if(tyre||(kd==3&&r.z<.5)||(!ff&&shell)||(kd==63&&ax<.93&&wd<.50)){`);
  s('sh*=max(1.-smoothstep(kw.z+.022,kw.z+.048,length(h.yz-vec2f(yw,kw.z))),',`sh*=max(1.-smoothstep(kw.z+select(.022,.070,kc==6),kw.z+select(.048,.100,kc==6),length(h.yz-vec2f(yw,kw.z+select(0.,.045,kc==6)))),`);
  // its cabin: nothing to be seen through at the back, where the box stands. the driver: a red jacket and a dark cap of wool
  s('if(gl>.01){let D=-carP(ci,V);','if(gl>.01){let ski=kc==6;let D=-carP(ci,V);');
  // and brighter than in summer: with snow all round, light comes in from below through every window
  s('*lit*1.9+E*sunin*.085)','*lit*select(1.9,3.6,ski)+E*sunin*select(.085,.13,ski))');
  s('let two=ci==1;','let two=ci==1&&!ski;');s('let coat_=select(vec3f(.082,.066,.044),','let coat_=select(select(vec3f(.082,.066,.044),vec3f(.24,.022,.016),ski),');s('let cap_=select(vec3f(.115,.030,.020),','let cap_=select(select(vec3f(.115,.030,.020),vec3f(.030,.032,.040),ski),');
  s('var op=wy*pil*select(0.,1.,sideW||endW);','var op=wy*pil*select(0.,1.,sideW||(endW&&!(ski&&D.y<0.)));');
  s('let bus=kc==5;','let bus=kc>=5;');s('r.x+select(.52,.20,bus)','r.x+select(select(.52,.20,bus),.46,ski)');s('let wo=select(.60,.75,bus);let wi=select(.13,.25,bus);','let wo=select(select(.60,.75,bus),.60,ski);let wi=select(select(.13,.25,bus),.11,ski);');
  // what paint and glass mirror: a road of snow without lines, the bank beside it, and behind that a dark wood with snow on it
  s('mix(vec3f(.030,.027,.016),vec3f(.075,.060,.030),vn2(vec2f(v*9.,d.z*40.)))*(up*.9+F.sunE.rgb*.05)','mix(mix(vec3f(.020,.028,.026),vec3f(.30,.32,.34),smoothstep(.55,.85,vn2(vec2f(v*17.,d.z*13.)))),vec3f(.74,.76,.79),smoothstep(.02,-.02,d.z-.10-.05*vn2(vec2f(v*2.3,5.))))*(up*.9+F.sunE.rgb*.11)');
  s('var g=mix(vec3f(.075,.070,.066),vec3f(.185,.150,.090),smoothstep(1.65-b,1.95+b,h.x)+smoothstep(-5.45+b,-5.7-b,h.x))*(.80+.4*vn2(vec2f(h.x*3.,h.y*.35+sc.y)));','var g=vec3f(.52,.54,.57)*mix(1.,.72+.55*vn2(vec2f(h.x*.9,h.y*.22+sc.y)),1./(1.+t*t*.03));');
  s('g=mix(g,vec3f(.52,.29,.035),(1.-smoothstep(.05,.05+b,abs(abs(m)-.105)))*min(1.,.06/b));g=mix(g,vec3f(.42,.41,.38),(1.-smoothstep(.05,.05+b,abs(h.x-1.50)))*min(1.,.06/b));','');
  // snow is as bright as the sky: paint that mirrors as much as in summer would be pink, and no window dark
  s('let f0_=mix(mix(.23,.105,sat(abs(rn.z)*3.-1.)),.15,gl);','let f0_=mix(mix(.085,.065,sat(abs(rn.z)*3.-1.)),.065,gl);');
  // in the shade snow is blue, on a bus as on the road beside it
  s('away*alb*soft(u32(ci)+2u,o.w,N)*occ','away*alb*soft(u32(ci)+2u,o.w,N)*mix(vec3f(.90,1.,1.16),vec3f(1.),sat(sh*1.2))*occ');
  s('@fragment fn fsRoad(',GLOW+'@fragment fn fsRoad(');
  s('var fo:FO;fo.v=vel(o,0.,shr(am+ev,c)*sat(distance(o.w,F.rm[3].xyz)*.7-.6));','c+=m.a*busGlow(o.w,N0);var fo:FO;fo.v=vel(o,0.,shr(am+ev,c)*sat(distance(o.w,F.rm[3].xyz)*.7-.6));');
  s('var fo:FO;fo.c=vec4f(fog(c,P),1.);','c+=alb*busGlow(P,N);var fo:FO;fo.c=vec4f(fog(c,P),1.);');
  return c};
// ---------- how it moves, out of where it is from picture to picture, for that is all the picture knows of a car: how far its wheels have turned, how far the front ones are steered, how it leans. cars: those that are drawn, dt: seconds since the last picture. gives seven numbers, for F.free[2].yzw and F.free[3].xyz: two in each, one before and one after the point, for up to three cars
const moved=new Map(),OUT=new Float32Array(6);
export const rolls=(cars,dt)=>{OUT.fill(0);for(let i=0;i<3;i++){const q=cars?.[i];if(!q||!KINDS[q.kind||0].rush){OUT[i]=512.5;OUT[3+i]=64.5;continue}
    let m=moved.get(q.id);if(!m){if(moved.size>12)moved.clear();moved.set(q.id,m={P:q.P,h:q.h,d:0,bend:0,side:0,dive:0,v:q.v})}
    const x=q.P[0]-m.P[0],y=q.P[1]-m.P[1],d=x*sin(q.h)+y*cos(q.h);if(abs(d)>1e-4||abs(q.v-m.v)>1e-4){
      // further than it can have driven: it is another one, or the ride has begun anew
      if(abs(d)<4){let t=q.h-m.h;t-=2*PI*Math.round(t/2/PI);const e=1-Math.exp(-abs(d)/1.6),w=1-Math.exp(-dt*5);m.d+=d;if(abs(d)>.01)m.bend+=(clamp(t/d,-.14,.14)-m.bend)*e;m.side+=(clamp(q.v*q.v*m.bend/9.81,-1,1)-m.side)*w;m.dive+=(clamp((m.v-q.v)/max(dt,.004)/9.81,-.5,.8)-m.dive)*w}else m.bend=m.side=m.dive=0;m.P=q.P;m.h=q.h;m.v=q.v}
    // the road under it is trodden snow: it is never quite at rest
    const go=min(1,q.v/9),a=-.034*m.side+go*(.0028*sin(m.d*1.7)+.0018*sin(m.d*4.3+1)),b=.016*m.dive+go*(.0016*sin(m.d*2.3+2)+.0010*sin(m.d*5.1));
    OUT[i]=(((floor(m.d/RAD/2/PI*1024)%1024)+1024)%1024)+.5+clamp(Math.atan((FRONT-REAR)*m.bend)/1.2,-.42,.42);OUT[3+i]=floor((clamp(a,-.06,.06)+.0625)*1024)+clamp((b+.0625)/.125,.01,.99)}return OUT};
// the snow it stirs up and drags along behind it: a low veil out of its wheels and from under its tail, which hangs over the road for a while, and crumbs off the tyres. at, go: a place and a pace as the bus has them (smoke in main.js)
let much=0,bits=0;
export const plume=(dust,q,at,go,dt)=>{const r=(a,b)=>a+(b-a)*Math.random(),k=min(1,q.v/15),b=q.stop?1.5:1,side=()=>Math.random()<.5?-1:1;much+=dt*105*k*b;bits+=dt*80*k*k*b;
  while(much>1){much--;const s=side(),n=Math.random();
    if(n<.5)dust.puff(at(s*r(.55,1.0),r(-2.5,-1.9),r(.05,.25)),go(r(.25,.62),s*r(.2,1.6),r(.2,1.1)),r(.14,.34),r(.7,1.7),r(.22,.46)*k,0,r(.8,1.7),.9);
    else dust.puff(at(r(-.9,.9),r(-3.9,-3.4),r(.10,.60)),go(r(.42,.80),r(-.6,.6),r(.15,1.0)),r(.22,.48),r(.9,2.2),r(.18,.40)*k,0,r(.8,1.8),.9)}
  while(bits>1){bits--;const s=side();dust.puff(at(s*r(.60,1.0),r(-2.2,-2.0),r(.05,.30)),go(r(.45,.95),s*r(-.2,.9),r(.6,2.6)),r(.004,.011),r(.35,.9),r(.35,.8),0,0,2)}};
