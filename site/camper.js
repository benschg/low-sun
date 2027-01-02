// The camper van: an old forward-control van that somebody has turned into a home. Of no real make: a snub nose with a cream panel for lamps and grille, two colours with a bright strip between, a raised roof in front, a rack with luggage behind it, a rolled-up awning on the right, curtains, a ladder and the spare wheel on the tail. y forward, x right, z up, wheels on z = 0
// what each vertex belongs to (first shader value): 30 shell, 31 wheel, 32 cream parts: raised roof, hatch, gutter, 33 black: window rubber, floor, wipers, flaps, rail, 34 chrome and bare metal, 35 the awning, 36 luggage, 37 lamps, 38 wood, 39 cover of the spare wheel
import {mix,sst,clamp,cross,nrm,sub,add,mul} from './world.js';
import {KINDS} from './kinds.js';import {Mesh,skin,bar,box,sheet,wheels} from './bodywork.js';
const K=KINDS[3],[REAR,FRONT,RAD]=K.wheels,{abs,pow,cos,sin,min,max,PI,sqrt}=Math;
// The shell is laid as rings seen from above, one over the other: height, half width, where its nose and its tail stand, how round its corners are in front and behind
const RING=[[.300,.930,2.600,-2.520,.24,.13],[.312,.962,2.640,-2.560,.27,.15],[.345,.984,2.668,-2.588,.29,.17],[.43,.994,2.686,-2.604,.30,.18],[.55,1.000,2.696,-2.612,.30,.18],[.70,1.003,2.700,-2.616,.30,.18],[.85,1.004,2.699,-2.617,.30,.18],[1.0,1.001,2.692,-2.616,.30,.18],[1.10,.997,2.678,-2.613,.30,.18],[1.17,.992,2.660,-2.608,.29,.18],[1.215,.987,2.642,-2.602,.28,.18],[1.232,.982,2.632,-2.597,.28,.18],[1.245,.973,2.618,-2.588,.27,.17],[1.262,.970,2.606,-2.585,.27,.17],[1.32,.967,2.580,-2.580,.27,.17],[1.42,.962,2.538,-2.570,.27,.17],[1.54,.955,2.486,-2.556,.27,.17],[1.66,.948,2.432,-2.541,.27,.17],[1.78,.940,2.376,-2.525,.27,.17],[1.90,.931,2.318,-2.508,.27,.17],[1.96,.925,2.288,-2.498,.27,.17],[2.00,.919,2.264,-2.488,.27,.17],[2.03,.908,2.236,-2.474,.27,.17],[2.055,.888,2.200,-2.450,.27,.17],[2.078,.855,2.150,-2.412,.27,.17],[2.098,.800,2.080,-2.350,.27,.17],[2.112,.700,1.970,-2.250,.26,.17],[2.124,.500,1.77,-2.05,.24,.17],[2.130,.250,1.50,-1.80,.15,.13],[2.132,.010,1.25,-1.55,.005,.005]];
const at=z=>{let i=1;while(i<RING.length-1&&z>RING[i][0])i++;const a=RING[i-1],b=RING[i],t=clamp((z-a[0])/(b[0]-a[0]),0,1);return a.map((v,j)=>mix(v,b[j],t))};
const taper=y=>1-.022*pow(abs(y)/2.6,3),BF=.095,BB=.030;
// the wings swell a little round the wheels
const swell=(y,z)=>{let s=0;for(const w of[REAR,FRONT])s=max(s,1-sst(.38,.56,Math.hypot(y-w,(z-RAD)*.95)));return .020*s*sst(.30,.42,z)};
// how far out the flank stands at y, z, and how far forward the nose, how far back the tail at x, z
export const flank=(y,z)=>at(z)[1]*taper(y)+swell(y,z);
const face=(x,z,s)=>{const[,W,F,B,rf,rb]=at(z),E=s>0?F:B,r=s>0?rf:rb,b=s>0?BF:BB,q=min(abs(x)/taper(E),W*.9999),o=max(0,q-(W-r))/r;return E-s*(b*q*q/W/W+r*(1-sqrt(max(0,1-o*o))))};
export const nose=(x,z)=>face(x,z,1),tail=(x,z)=>face(x,z,-1);
const FL=[];for(let i=0;i<=22;i++)FL.push(i/22);
// over the wheels the sill does not turn in: seen from above, its inside would run across the wheel as a dark line
const sill=(W,y,z)=>z>.34?W:mix(W,.985,max(...[REAR,FRONT].map(w=>1-sst(.44,.58,abs(y-w)))));
const half=([z,W,F,B,rf,rb],few=1)=>{const P=[];for(let i=0;i<7;i++){const x=(W-rb)*i/7;P.push([x,B+BB*x*x/W/W])}for(let i=0;i<=7;i++){const a=i/7*PI/2,x=W-rb+rb*sin(a);P.push([x,B+BB*x*x/W/W+rb*(1-cos(a))])}
  const y0=B+BB+rb,y1=F-BF-rf;for(const t of FL.slice(1,-1).filter((_,i)=>i%few===0)){const y=mix(y0,y1,t);P.push([sill(W,y,z),y])}for(let i=0;i<=8;i++){const a=PI/2*(1-i/8),x=W-rf+rf*sin(a);P.push([x,F-BF*x*x/W/W-rf*(1-cos(a))])}for(let i=8;i>=0;i--){const x=(W-rf)*i/9;P.push([x,F-BF*x*x/W/W])}
  return P.map(([x,y])=>[x*taper(y)+(x>W*.98?swell(y,z):0),y,z])};
const ring=(p,few)=>{const h=half(p,few);return[...h,...h.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])]};
// windows as they lie on the shell: from y to y, from z to z, all with corners of the same roundness. the cab's window and the screen run narrower toward the top, by LEAN and SLIM for each metre up
const WZ=[1.335,1.895],WR=.065,CAB=[1.36,2.215],LEAN=.46,SCR=[.800,1.330,1.915],SLIM=.105,BACK=[.70,1.36,1.88];
const RIGHT=[[-.03,1.12],[-1.40,-.21],[-2.27,-1.57]],LEFT=[[-.03,1.12],[-2.27,-1.57]];
const round=(a0,a1,b0,b1,r,n=4)=>{const P=[];for(const[a,b,t]of[[a1-r,b1-r,0],[a0+r,b1-r,1],[a0+r,b0+r,2],[a1-r,b0+r,3]])for(let i=0;i<=n;i++){const u=(t+i/n)*PI/2;P.push([a+cos(u)*r,b+sin(u)*r])}
  // long straight sides get points between, so that they follow the bend of the sheet
  const Q=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),k=max(1,Math.ceil(l/.19));for(let j=0;j<k;j++)Q.push([mix(p[0],q[0],j/k),mix(p[1],q[1],j/k)])});Q.push(Q[0]);return Q};
const cab=(y,z)=>CAB[0]+(y-CAB[0])*(1-LEAN*(z-WZ[0])/(CAB[1]-CAB[0])),slim=(x,z)=>x*(1-SLIM*(z-SCR[1])/SCR[0]);
// where a part laid all the way round closes, its first and its last row share their directions, or the light breaks there
const close=(m,v,rows,cols)=>{for(let i=0;i<cols;i++){const a=(v+i)*10+3,b=(v+(rows-1)*cols+i)*10+3,n=nrm([0,1,2].map(j=>m.v[a+j]+m.v[b+j]));for(let j=0;j<3;j++)m.v[a+j]=m.v[b+j]=n[j]}};
// a closed ring of round bar. up: across which direction it lies, so that it never twists on its way round
export const hoop=(m,L,r,k,n=5,up=[0,0,1])=>{const N=L.length-1,v0=m.n;skin(m,L.map((p,i)=>{const a=L[(i+N-1)%N],b=L[(i+1)%N],d=nrm(sub(b,a)),u=nrm(cross(d,up)),v=cross(u,d);return Array.from({length:n+1},(_,j)=>{const t=j/n*2*PI;return add(p,add(mul(u,cos(t)*r),mul(v,sin(t)*r)))})}),k);close(m,v0,N+1,n+1)};
// something soft and filled: a case, a bag. h: half sizes, p: how square it is
export const pack=(m,c,h,k,p=.28,yaw=0,n=18,l=7)=>{const w=(v,e)=>Math.sign(v)*pow(abs(v),e),R=[];for(let i=0;i<=l;i++){const b=(i/l-.5)*PI,r=[];for(let j=0;j<=n;j++){const a=j/n*2*PI,x=h[0]*w(cos(b),p)*w(cos(a),p),y=h[1]*w(cos(b),p)*w(sin(a),p);r.push([c[0]+x*cos(yaw)-y*sin(yaw),c[1]+x*sin(yaw)+y*cos(yaw),c[2]+h[2]*w(sin(b),p)])}R.push(r)}skin(m,R,k)};
// a body of revolution round an axis along y: [radius, y]
export const turn=(m,x,z,L,k,n=26)=>{const R=[],v=m.n;for(let i=0;i<=n;i++){const a=i/n*2*PI;R.push(L.map(([r,y])=>[x+cos(a)*r,y,z+sin(a)*r]))}skin(m,R,k);close(m,v,n+1,L.length)};
export const LAMP=[.655,.800],REARL=[.812,.86],SPARE=[-.365,.905,.322];
export function camper(){const m=new Mesh();
  skin(m,RING.map(p=>ring(p)),30);
  // the floor, narrower where the wheels stand. a second one lies on it for whoever looks in over a wheel: its light, too, comes from below, or the sun would shine on it
  for(const[w,a,b]of[[.80,-2.50,-2.12],[.76,-2.12,-1.32],[.955,-1.32,1.48],[.76,1.48,2.28],[.70,2.28,2.52]]){sheet(m,[[-w,a,.322],[w,a,.322],[w,b,.322],[-w,b,.322]],[0,0,-1],33);const i=m.n;for(const[x,y]of[[-w,a],[w,a],[w,b],[-w,b]])m.vert([x,y,.328],[0,0,-1],[33,0,0,1]);m.quad(i,i+1,i+2,i+3)}
  // lips round the wheel openings
  for(const y0 of[FRONT,REAR])for(const s of[-1,1]){const R=[];for(let i=0;i<=26;i++){const a=mix(-.10,PI+.10,i/26);R.push([[RAD+.0490,-.030],[RAD+.0490,.010],[RAD+.054,.0155],[RAD+.066,.0140],[RAD+.084,-.003]].map(([r,o])=>{const y=y0+cos(a)*r,z=RAD+sin(a)*r;return[s*(flank(y,max(z,.312))+o),y,z]}))}skin(m,R,30,[s,0,0])}
  // wheels: a domed chrome cap, a steel rim, a tall tyre
  const w0=m.n;wheels(m,K.wheels,[[.001,.082],[.04,.079],[.075,.068],[.100,.050],[.110,.026],[.165,.022],[.195,.036],[.212,.060],[.222,.074],[.231,.076],[.236,.068],[.262,.086],[.298,.094],[.330,.086],[RAD-.004,.074],[RAD,.062],[RAD,-.062],[RAD-.012,-.082],[.21,-.060],[.02,-.050]],31,28);for(let i=0,c=(m.n-w0)/4;i<4;i++)close(m,w0+i*c,29,c/29);
  // the rain gutter round the roof, and the bright strip between the two colours
  hoop(m,ring(at(2.006),3).map(([x,y,z])=>[x*1.006,y*1.002,z]),.0115,32,4);
  hoop(m,ring(at(1.236)).map(([x,y,z])=>[x*1.003,y*1.0012,z]),.0105,34,4);
  // window rubber
  for(const s of[-1,1]){for(const[a,b]of s>0?RIGHT:LEFT)hoop(m,round(a,b,WZ[0],WZ[1],WR).map(([y,z])=>[s*(flank(y,z)+.002),y,z]),.0115,33,5,[s,0,0]);hoop(m,round(CAB[0],CAB[1],WZ[0],WZ[1],WR).map(([y,z])=>{const q=cab(y,z);return[s*(flank(q,z)+.002),q,z]}),.0115,33,5,[s,0,0])}
  hoop(m,round(-SCR[0],SCR[0],SCR[1],SCR[2],.10,6).map(([x,z])=>{const q=slim(x,z);return[q,nose(q,z)+.002,z]}),.014,33,6,[0,1,0]);
  hoop(m,round(-BACK[0],BACK[0],BACK[1],BACK[2],.08).map(([x,z])=>[x,tail(x,z)-.002,z]),.0125,33,5,[0,1,0]);
  // ---------- the raised roof, set on the van's own: it rises in a slope behind the screen, a flat hatch and a mushroom vent on it
  {const L=[[2.055,.792,1.985,-1.075,.30],[2.085,.790,1.980,-1.073,.30],[2.092,.778,1.968,-1.062,.30],[2.13,.772,1.930,-1.056,.30],[2.20,.762,1.850,-1.044,.30],[2.28,.750,1.745,-1.030,.30],[2.34,.738,1.655,-1.016,.30],[2.385,.716,1.565,-.995,.29],[2.415,.680,1.47,-.960,.28],[2.436,.620,1.35,-.900,.26],[2.450,.50,1.16,-.78,.22],[2.458,.28,.85,-.52,.15],[2.460,.01,.35,.0,.005]];
    skin(m,L.map(([z,W,F,B,r])=>{const P=[];for(const[sx,sy,t]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=8;i++){const a=(t+i/8)*PI/2,x=sx*(W-r)+cos(a)*r,y=(sy>0?F-r:B+r)+sin(a)*r;P.push([x,y-(sy>0?.07*x*x/W/W:0),z])}P.push(P[0]);return P}),32);
    skin(m,[[2.445,0],[2.476,0],[2.484,.008],[2.486,.016],[2.496,.018],[2.509,.024],[2.518,.05],[2.525,.12],[2.528,.2745]].map(([z,d])=>{const P=[];for(const[sx,sy,t]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=5;i++){const a=(t+i/5)*PI/2,r=max(.004,.06-d*.2);P.push([sx*(.275-d-r)+cos(a)*r,.24+sy*(.285-d-r)+sin(a)*r,z])}P.push(P[0]);return P}),32);
    skin(m,[[.034,2.44],[.034,2.475],[.075,2.478],[.080,2.486],[.070,2.500],[.04,2.510],[.001,2.512]].map(([r,z])=>Array.from({length:21},(_,i)=>[-.33+cos(i/20*2*PI)*r,-.52+sin(i/20*2*PI)*r,z])),34)}
  // ---------- the rack behind it: rails, feet, slats
  {const z=2.235,y0=-2.33,y1=-1.17,w=.725,R=[[-w,y0+.08,z],[-w,y1-.08,z],[-w+.025,y1-.025,z],[-w+.08,y1,z],[w-.08,y1,z],[w-.025,y1-.025,z],[w,y1-.08,z],[w,y0+.08,z],[w-.025,y0+.025,z],[w-.08,y0,z],[-w+.08,y0,z],[-w+.025,y0+.025,z],[-w,y0+.08,z]];
    hoop(m,R,.012,34,6);hoop(m,R.map(([x,y])=>[x,y,2.165]),.010,34,5);for(const x of[-w,w])for(const y of[-2.22,-1.75,-1.28]){bar(m,[[x,y,z],[x,y,2.165],[x*1.045,y,2.105],[x*1.06,y,2.060]],.010,34,5);box(m,[x*1.062,y,2.072],[.020,.032,.010],34)}
    for(const x of[-.35,.35])for(const y of[y0,y1])bar(m,[[x,y,z],[x,y,2.165]],.008,34,4);
    for(let i=0;i<7;i++)box(m,[0,mix(y0+.09,y1-.09,i/6),2.166],[w-.012,.042,.009],38);
    // a leather case, a smaller one upon it, a rolled tent, two folded chairs
    pack(m,[-.30,-1.52,2.262],[.375,.255,.086],36,.16,.03);pack(m,[-.24,-1.50,2.412],[.27,.185,.062],36,.16,-.06);
    {const L=[];for(let i=0;i<=10;i++)L.push([mix(-.62,.62,i/10),-2.08,2.283+.006*sin(i*2.1)]);bar(m,[[-.635,-2.08,2.283],...L,[.635,-2.08,2.283]],.105,36,16)}
    pack(m,[.44,-1.54,2.265],[.19,.27,.090],36,.55,.1);
    for(const x of[-.52,-.08])bar(m,[[x,-1.28,2.24],[x,-1.268,2.345],[x,-1.33,2.356],[x,-1.70,2.356],[x,-1.778,2.345],[x,-1.77,2.24]],.006,33,4);
    for(const x of[-.42,.42])bar(m,Array.from({length:13},(_,i)=>{const a=mix(-.35,PI+.35,i/12);return[x,-2.08+cos(a)*.113,2.283+sin(a)*.113]}),.006,33,4)}
  // ---------- the awning, rolled up under the gutter on the right, in three brackets
  {const X=y=>flank(y,1.95)+.054,L=[];for(let i=0;i<=16;i++){const y=mix(-1.42,1.13,i/16);L.push([X(y),y,1.950+.0025*sin(i*1.7)])}bar(m,L,.051,35,14);
    for(const y of[-1.435,1.145])bar(m,[[X(y),y-.012,1.952],[X(y),y+.012,1.952]],.056,34,12);for(const y of[-1.0,-.15,.72])bar(m,[[X(y)-.045,y,2.004],[X(y)+.005,y,2.003],[X(y)+.053,y,1.985],[X(y)+.058,y,1.950],[X(y)+.044,y,1.912],[X(y),y,1.893],[X(y)-.048,y,1.898]],.006,34,4)}
  // ---------- bumpers: a rolled chrome blade bent round the corners, its ends closed, with two rubber horns in front
  for(const s of[1,-1]){const h=ring(at(.45)).slice(0,-1).filter(p=>s>0?p[1]>2.33:p[1]<-2.17),L=(s>0?h:[...h.filter(p=>p[0]<0),...h.filter(p=>p[0]>=0)]),o=[[.012,.372],[.044,.368],[.062,.384],[.070,.408],[.066,.428],[.070,.448],[.074,.474],[.066,.500],[.046,.512],[.012,.508]];
    skin(m,L.map(([x,y],i)=>{const a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d);let n=[d[1]/l,-d[0]/l];if(n[0]*x+n[1]*y<0)n=[-n[0],-n[1]];const end=i===0||i===L.length-1;return o.map(([q,z])=>end?[x+n[0]*.012,y+n[1]*.012,mix(z,.44,.3)]:[x+n[0]*q,y+n[1]*q,z])}),34,[0,s,0]);
    for(const x of s>0?[-.36,.36]:[-.52,.52])pack(m,[x,s>0?nose(x,.45)+.064:tail(x,.45)-.060,.442],[.030,.030,.092],33,.75,0,14,8)}
  // plates stand on brackets of their own
  {const y=nose(0,.45)+.080;box(m,[0,y,.442],[.158,.004,.058],39)}{const y=tail(.17,.78)-.012;box(m,[.17,y,.780],[.158,.006,.060],39)}
  bar(m,[[.09,tail(.1,.86)-.005,.862],[.09,tail(.1,.86)-.035,.866],[.25,tail(.2,.86)-.035,.866],[.25,tail(.2,.86)-.005,.862]],.011,34,8);
  // ---------- nose: a bright frame round the cream panel, the rings of the lamps, small turn lights above them
  hoop(m,round(-.795,.795,LAMP[1]-.135,LAMP[1]+.135,.134,10).map(([x,z])=>[x,nose(x,z)+.002,z]),.0085,34,5,[0,1,0]);
  for(const s of[-1,1]){const y=nose(LAMP[0],LAMP[1]);turn(m,s*LAMP[0],LAMP[1],[[.116,y-.030],[.115,y+.018],[.110,y+.034],[.102,y+.041],[.094,y+.038],[.090,y+.026]],34);turn(m,s*LAMP[0],LAMP[1],[[.093,y+.026],[.080,y+.036],[.055,y+.046],[.028,y+.051],[.001,y+.053]],37);
    const t=nose(.70,1.06);turn(m,s*.70,1.06,[[.046,t-.02],[.046,t+.012],[.040,t+.016],[.038,t+.014]],34,20);turn(m,s*.70,1.06,[[.039,t+.012],[.032,t+.028],[.018,t+.037],[.001,t+.040]],37,20);
    // lamps behind: three round glasses, one over the other
    for(const[z,r]of[[.985,.046],[.86,.058],[.735,.046]]){const t=tail(REARL[0],z);turn(m,s*REARL[0],z,[[r+.010,t+.03],[r+.010,t-.010],[r+.004,t-.016],[r-.001,t-.012]],34,22);turn(m,s*REARL[0],z,[[r,t-.010],[r*.85,t-.024],[r*.5,t-.034],[.001,t-.038]],37,22)}
    // mirrors on bent arms, at the front of the cab's doors
    const X=flank(2.12,1.30);bar(m,[[s*(X-.01),2.16,1.300],[s*(X+.06),2.19,1.315],[s*(X+.125),2.19,1.36],[s*(X+.135),2.185,1.44],[s*(X+.135),2.185,1.60]],.0075,34,5);bar(m,[[s*(flank(2.06,1.62)-.01),2.065,1.655],[s*(X+.06),2.13,1.655],[s*(X+.135),2.185,1.60]],.006,34,5);
    pack(m,[s*(X+.150),2.175,1.500],[.074,.022,.120],33,.42,s*.10,20,9);
    // handles: of the cab's doors and, on the right, of the sliding door
    for(const y of s>0?[1.47,1.05]:[1.47]){const x=flank(y,1.12)+.026;bar(m,[[s*(x-.034),y-.070,1.12],[s*(x-.004),y-.062,1.12],[s*x,y-.045,1.12],[s*x,y+.045,1.12],[s*(x-.004),y+.062,1.12],[s*(x-.034),y+.070,1.12]],.0095,34,5)}
    // hinges, wipers, flaps behind the wheels
    for(const z of[.93,1.15])bar(m,[[s*(flank(2.255,z)+.004),2.255,z-.032],[s*(flank(2.255,z)+.004),2.255,z+.032]],.011,30,8);
    const g=(x,z,o=.018)=>[x,nose(x,z)+o,z],b=s<0?-.52:.10;bar(m,[g(b,1.300,.006),g(b,1.306,.030),g(b+.16,1.335,.026),g(b+.31,1.352)],.006,33,5);bar(m,[g(b+.05,1.350),g(b+.20,1.346),g(b+.36,1.350),g(b+.50,1.362)],.0055,33,4);bar(m,[g(b,1.296,.002),g(b,1.298,.030)],.014,34,8);
    box(m,[s*.86,REAR-.47,.275],[.105,.005,.115],33);box(m,[s*.86,FRONT-.455,.285],[.095,.005,.085],33)}
  // the rail in which the sliding door runs, and a step under it
  {const R=[];for(let i=0;i<=8;i++){const y=mix(-1.36,-.13,i/8),x=flank(y,1.165);R.push([[-.004,1.148],[.010,1.148],[.013,1.152],[.013,1.158],[.004,1.161],[.004,1.171],[.013,1.174],[.013,1.180],[.010,1.184],[-.004,1.184]].map(([o,z])=>[x+o,y,z]))}skin(m,R,34,[1,0,0]);box(m,[.955,.55,.292],[.045,.40,.012],33)}
  // ---------- the tail: a ladder up to the rack, the spare wheel in its cover, handle and hinges of the hatch
  for(const x of[.425,.655]){bar(m,[[x,tail(x,.60)+.01,.60],[x,tail(x,.60)-.055,.60],[x,tail(x,.66)-.066,.66],[x,tail(x,1.25)-.066,1.25],[x,tail(x,1.9)-.066,1.90],[x,-2.555,2.05],[x,-2.525,2.20],[x,-2.48,2.30],[x,-2.41,2.335],[x,-2.35,2.31],[x,-2.33,2.235]],.0125,34,6);bar(m,[[x,tail(x,1.28)-.066,1.285],[x,tail(x,1.28)+.01,1.285]],.009,34,5)}
  for(let i=0;i<6;i++){const z=.76+i*.255,y=z<2?tail(.54,z)-.064:-2.545;bar(m,[[.425,y,z],[.655,y,z]],.0105,34,5)}
  {const[x,z,r]=SPARE,y=tail(x,z);turn(m,x,z,[[r-.03,y+.02],[r-.006,y+.004],[r,y-.015],[r+.002,y-.09],[r-.004,y-.118],[r-.022,y-.136],[r-.055,y-.145],[r-.14,y-.149],[.08,y-.152],[.001,y-.153]],39,40);hoop(m,Array.from({length:37},(_,i)=>[x+cos(i/36*2*PI)*(r+.002),y-.028,z+sin(i/36*2*PI)*(r+.002)]),.007,33,5,[0,1,0])}
  bar(m,[[.10,tail(.1,1.12)+.006,1.12],[.10,tail(.1,1.12)-.026,1.12],[.24,tail(.2,1.12)-.026,1.12],[.24,tail(.2,1.12)+.006,1.12]],.009,34,5);
  for(const x of[-.5,.28])box(m,[x,tail(x,1.97)-.006,1.962],[.05,.012,.022],30);
  // the exhaust
  turn(m,-.55,.262,[[.024,-2.2],[.030,-2.22],[.030,-2.66],[.026,-2.665],[.024,-2.655],[.022,-2.50],[.001,-2.49]],34,14);
  return m.done()}
// ---------- numbers of the mesh as the shader wants them
const f=x=>{const s=String(+x.toFixed(4));return/[.]/.test(s)?s:s+'.'};
const least=l=>l.reduceRight((a,[y0,y1],i)=>`if(r.y>${f(i<l.length-1?(y0+l[i+1][1])/2:-9)}){c=vec2f(${f((y0+y1)/2)},${f((y1-y0)/2)});}${a?'else '+a:''}`,'');
export const CAMPER=/*wgsl*/`
// window glass on the flanks, on the nose, on the tail. x: how far outside of it a point lies, y: how far from the middle of the window along the car, z: half its length, 0 where no curtains hang
fn camperPane(r:vec3f,rn:vec3f)->vec3f{if(abs(rn.x)>.62&&r.y<2.28){
  if(r.y>1.24){let q=vec2f(${f(CAB[0])}+(r.y-${f(CAB[0])})/(1.-${f(LEAN/(CAB[1]-CAB[0]))}*(r.z-${f(WZ[0])})),r.z);return vec3f(bx(q,vec2f(${f((CAB[0]+CAB[1])/2)},${f((WZ[0]+WZ[1])/2)}),vec2f(${f((CAB[1]-CAB[0])/2)},${f((WZ[1]-WZ[0])/2)}),${WR}),0.,0.);}
  var c=vec2f(0.);if(r.x>0.){${least(RIGHT)}}else{${least(LEFT)}}
  return vec3f(bx(r.yz,vec2f(c.x,${f((WZ[0]+WZ[1])/2)}),vec2f(c.y,${f((WZ[1]-WZ[0])/2)}),${WR}),r.y-c.x,c.y);}
 if(rn.y>.18){return vec3f(bx(vec2f(r.x/(1.-${f(SLIM/SCR[0])}*(r.z-${f(SCR[1])})),r.z),vec2f(0.,${f((SCR[1]+SCR[2])/2)}),vec2f(${f(SCR[0])},${f((SCR[2]-SCR[1])/2)}),.10),0.,0.);}
 if(rn.y<-.2){return vec3f(bx(r.xz,vec2f(0.,${f((BACK[1]+BACK[2])/2)}),vec2f(${f(BACK[0])},${f((BACK[2]-BACK[1])/2)}),.08),r.x,${f(BACK[0])});}return vec3f(1.,0.,0.);}
// rust: brown spots that eat into the paint where a lies near 1
fn camperRust(p:vec2f,a:f32)->f32{return smoothstep(.70,.80,fb2(p*13.)*.72+fb2(p*37.+9.)*.28+a*.34-.10);}
fn camperC(ci:i32,kd:i32,r:vec3f,rn:vec3f,e:f32,paint:vec3f,stp:f32,D0:vec3f,wd:f32)->Look{let id=f32(ci);let cream=vec3f(.50,.452,.345);var k=plain_(paint,.35,1.);let yw=select(${f(REAR)},${f(FRONT)},r.y>0.);let side=smoothstep(.45,.65,abs(rn.x));let ax=abs(r.x);
 let end_=abs(rn.y)>.6;let tc=select(r.yz,r.xz+vec2f(7.,0.),end_)+vec2f(id*3.1+step(0.,r.x)*5.,0.); // where noise is read: along the sheet
 let far=min(1.,.0044/e+.25); // a gap thinner than a dot is a faint line, not a black one
 if(kd==30){let up=smoothstep(1.236-e,1.236+e,r.z);let nf=r.y>2.25&&rn.y>.30&&r.z<1.20;let pil=select(1.,bx(vec2f(ax,r.z),vec2f(0.,${LAMP[1]}),vec2f(.795,.135),.134),nf);
  let two=max(up,1.-smoothstep(-e,e,pil));var c=mix(paint*.92,cream,two);
  // the sun has taken the colour out of what looks up, unevenly
  let bl=sat(.02+.70*rn.z+.55*(fb2(tc*1.7)-.42)+.16*smoothstep(.98,1.22,r.z)*(1.-up));c=mix(c,mix(vec3f(lum3(c)),vec3f(.52,.47,.38),.36),bl*mix(.30,.20,two));
  let dirt=dirt_(ci,r,side,wd,yw,.92);let run_=smoothstep(.45,.85,vn2(vec2f(tc.x*38.,tc.y*1.3)))*(.5+.5*vn2(tc*3.));let seam=exp(-max(1.232-r.z,0.)*7.)*(1.-up)+exp(-max(2.0-r.z,0.)*6.)*up;
  c=mix(c,DIRT,sat(dirt*.56+.20*run_*seam+.07*fb2(tc*7.)));k.rg=mix(.36,.78,sat(dirt+bl*.35));k.coat=(1.-.8*sat(dirt))*(1.-.45*bl);
  // rust: along the sill, round the arches, under the gutter, where the panel on the nose is folded
  let ru_=camperRust(tc,.75*smoothstep(.50,.31,r.z)+.62*side*smoothstep(.50,.41,wd)+.55*smoothstep(1.955,1.998,r.z)*step(r.z,2.02)+.5*exp(-sq((r.z-1.232)/.02))+.45*exp(-sq(pil/.022))*f32(nf));
  // what is cut into the sheet: how far each gap is, and which way it lies
  var g=9.;var gn=vec2f(0.,1.);var slot=0.;
  if(side>.5&&r.z<1.9502){if(r.y>1.2965){g=r.y-1.30;gn=vec2f(1.,0.);let h=2.262-.46*max(r.z-1.30,0.)-r.y;if(abs(h)<abs(g)){g=-h;}if(abs(r.z-1.947)<abs(g)&&r.y<2.262-.46*.647){g=r.z-1.947;gn=vec2f(0.,1.);}
     if(wd<.55){let w=wd-.462;if(r.y<1.47){if(abs(r.z-.362)<abs(g)){g=r.z-.362;gn=vec2f(0.,1.);}}else if(abs(w)<abs(g)){g=w;gn=normalize(r.yz-vec2f(yw,${f(RAD)}));}if(w<-.004&&r.z>.362){g=9.;}}
     if(r.z<.358||(r.y>2.27)){g=9.;}}
    else if(r.x>0.&&r.y>-.2){let b=bx(r.yz,vec2f(.55,1.143),vec2f(.685,.804),.03);g=b;gn=select(vec2f(0.,sign(r.z-1.143)),vec2f(sign(r.y-.55),0.),abs(r.y-.55)-.685>abs(r.z-1.143)-.804);}
    if(r.x<0.){let q=r.yz-vec2f(-1.02,1.005);let b=bx(q,vec2f(0.),vec2f(.072,.072),.02);if(abs(b)<abs(g)){g=b;gn=select(vec2f(0.,sign(q.y)),vec2f(sign(q.x),0.),abs(q.x)>abs(q.y));}
      // two grilles for the refrigerator that stands behind this wall
      for(var i=0;i<2;i++){let q2=r.yz-vec2f(-.62,select(.720,1.605,i==1));let b2=bx(q2,vec2f(0.),vec2f(.205,.082),.012);if(b2<.004){let v=(fract(q2.y/.0205)-.5)*2.;let in2=1.-smoothstep(-.016-e,-.016+e,b2);let sl=smoothstep(.15-e*60.,.15+e*60.,v)*in2;c=mix(vec3f(.40,.385,.34),vec3f(.020),sl);k.coat=0.;k.rg=.55;k.n=vec3f(0.,0.,.5*in2*(1.-sl));k.occ=1.-.4*sl;g=b2;gn=vec2f(0.,1.);}}}
    // slots pressed into the rear corner, where the engine breathes
    {let q=vec2f(r.y+1.92,r.z-1.115);let b=bx(q,vec2f(0.),vec2f(.30,.040),.01);if(b<.02&&r.y<-1.55){let u=(fract(q.x/.06)-.5)*.06;let s=bx(vec2f(u,q.y),vec2f(0.),vec2f(.013,.040),.012);let on_=1.-smoothstep(-e,e,s);slot=max(slot,on_);k.n.y+=exp(-sq((s-.004)/.005))*.5*sign(u)*far;}}}
  if(r.y<-2.3&&end_){g=bx(vec2f(r.x,r.z),vec2f(0.,1.315),vec2f(.715,.665),.05);gn=vec2f(0.,sign(r.z-1.315));if(abs(ax-.715)<.03){gn=vec2f(0.);}}
  if(nf){let q=vec2f(ax,r.z-${LAMP[1]});// five wide slots between the lamps: one looks into them, on the dark of the radiator
    let b=bx(q,vec2f(0.),vec2f(.455,.0935),.03);if(b<0.){let v=(fract((r.z-.7044)/.0382)-.5)*.0382;let s=bx(vec2f(ax,v),vec2f(0.),vec2f(.455-.35*sq(abs(q.y)/.1)*.12,.0122),.012);let on_=1.-smoothstep(-e,e,s);let see=smoothstep(.0,.010,v+.0122+D0.z/max(-D0.y,.2)*.02);slot=max(slot,on_*mix(.94,1.,see));k.n.z+=exp(-sq((s-.003)/.004))*.7*sign(v)*far;}
    // one more slot under the bumper
    let a2=bx(vec2f(ax,r.z),vec2f(0.,.345),vec2f(.40,.012),.011);slot=max(slot,1.-smoothstep(-e,e,a2));}
  // the air intake under the screen
  if(r.y>2.3&&rn.y>.3&&r.z>1.2){let q=vec2f(r.x,r.z-1.272);let b=bx(q,vec2f(0.),vec2f(.30,.011),.010);let u=abs(fract(r.x/.024)-.5);slot=max(slot,(1.-smoothstep(-e,e,b))*mix(.7,smoothstep(.10,.16,u),sat(.006/e)));}
  let gap=ln(g,.0032,e)*far;let lip=exp(-sq((abs(g)-.0065)/.0028))*sign(g)*(1.-smoothstep(.0015,.005,e));let tl=gn*lip*.30;k.n+=select(vec3f(0.,tl.x,tl.y),vec3f(0.,0.,tl.y),end_);k.occ*=1.-.35*exp(-sq(g/.012));
  // sheet metal is never quite flat. a crease runs along the flank under the handles
  if(side>.5){k.n+=vec3f(0.,.006*sin(r.y*5.1+r.z*3.+id),.007*sin(r.z*7.-r.y*3.3+id));let cr=(r.z-.985)/.011;k.n.z-=.15*exp(-cr*cr)*smoothstep(2.2,1.9,r.y);}else{k.n+=vec3f(.010*sin(r.x*6.+r.z*4.+id),0.,.012*sin(r.z*8.+r.x*3.));}
  // hollows behind the handles
  if(side>.5&&r.z<1.2){var h=bx(r.yz,vec2f(1.47,1.12),vec2f(.075,.026),.024);if(r.x>0.){h=min(h,bx(r.yz,vec2f(1.05,1.12),vec2f(.075,.026),.024));}let d=1.-smoothstep(-.012,.006+e,h);c*=1.-.55*d;k.occ*=1.-.5*d;k.coat*=1.-.7*d;}
  c=mix(c,mix(vec3f(.17,.060,.022),vec3f(.070,.028,.014),vn2(tc*60.)),ru_*.9);k.coat*=1.-ru_;k.rg=mix(k.rg,.9,ru_);
  if(ax>.8&&abs(rn.z)<.999){let u=1.-smoothstep(.4005,.4035,wd);c=mix(c,vec3f(.022,.019,.016),u);k.coat*=1.-u;k.rg=mix(k.rg,.9,u);k.f0*=1.-.8*u;} // the rolled edge inside the arches is black with old underseal
  let dk=sat(max(gap,slot));k.alb=mix(c,vec3f(.0035),dk);k.coat*=1.-dk;k.f0*=1.-.9*dk;k.occ*=1.-.85*dk;
  // travelling: the oval with the letters of the country, and three round stickers from passes and lakes
  if(r.y<-2.3&&end_&&r.z<1.2){let q=r.xz-vec2f(.17,.985);let o=length(q/vec2f(.088,.060));if(o<1.){let cc=length(q-vec2f(-.034,0.));let C=ln(cc-.021,.0055,e)*step(q.x,-.020);let H=max(ln(abs(q.x-.034)-.016,.0055,e)*step(abs(q.y),.027),ln(q.y,.005,e)*step(abs(q.x-.034),.016));k.alb=mix(vec3f(.52,.50,.44),vec3f(.02),max(max(C,H),ln(o-.93,.035,e*14.)));k.rg=.5;k.coat=.3;k.n=vec3f(0.);}}
  if(r.x<0.&&side>.5&&abs(r.z-1.66)<.35&&r.y<-1.0&&r.y>-1.45){for(var i=0;i<3;i++){let q=r.yz-array<vec2f,3>(vec2f(-1.13,1.73),vec2f(-1.30,1.66),vec2f(-1.16,1.55))[i];let l=length(q);if(l<.062){let col=array<vec3f,3>(vec3f(.08,.17,.28),vec3f(.40,.07,.035),vec3f(.10,.20,.08))[i];let mt=step(q.y,.012-.7*abs(q.x+.010)+.3*sin(q.x*90.+f32(i))*.01);k.alb=mix(mix(col,vec3f(.50,.48,.42),mt*step(l,.046)),vec3f(.50,.47,.38),ln(l-.052,.004,e))*(.8+.3*fb2(q*40.));k.coat=.3;k.rg=.5;}}}
  // glass, and the curtains behind it: checked cotton, half drawn, gathered in folds, with a frill along the top
  let w=camperPane(r,rn);k.gl=1.-smoothstep(-e,e,w.x);
  if(w.z>0.&&k.gl>0.){let dp=max(select(abs(D0.x),abs(D0.y),end_),.25);let sl=vec2f(select(D0.y,D0.x,end_),D0.z)/dp*.055;let q=vec2f(w.y,r.z)+sl;let n1=h21(vec2f(floor(tc.x-w.y)+id*7.,w.z*9.));let ends=w.z-abs(q.x);
   let low=(1.90-q.y)/.56;let open_=w.z*mix(.22,.44,h21(vec2f(id*3.+sign(q.x),n1*8.)))*(.50+.62*sqrt(sq(low-.62)+.02))+.012*sin(q.y*21.+id);let shut=step(w.z,.40);let cu=max(1.-smoothstep(open_-e,open_+e,ends),max(shut*step(.012+.02*low,abs(q.x)),1.-smoothstep(-e,e,1.815+.008*sin(q.x*75.)-q.y)));
   let fold=sin(q.x*(88.+10.*sin(q.x*9.))+2.*sin(q.y*2.5));let near=1.-smoothstep(.006,.022,e);let ck=smoothstep(-.12,.12,sin(q.x*150.))*.5+smoothstep(-.12,.12,sin(q.y*130.))*.5;let cloth=mix(vec3f(.52,.47,.37),mix(vec3f(.40,.075,.045),paint*.8+.02,step(.5,fract(id*.37))),mix(.45,ck,near)*.82);
   let on_=cu*k.gl;k.alb=mix(k.alb,cloth*(.60+.26*fold)*.66*mix(.55,1.,smoothstep(0.,.05,-w.x)),on_);k.gl*=1.-cu;k.coat=mix(k.coat,1.,on_);k.rg=mix(k.rg,.85,on_);k.f0=mix(k.f0,vec3f(.01),on_);k.n=mix(k.n,vec3f(0.),on_);k.occ=mix(k.occ,.75,on_);}}
 else if(kd==31){k=tyre_(ci,r,wd,e,yw,${f(RAD)},.86,.062);let sp=still_(ci);if(rn.x*r.x<0.){k.alb=vec3f(.012);k.occ=.4;}else if(wd<.233){let an=atan2(r.z-${f(RAD)},r.y-yw);let dq=fb2(r.yz*24.+id);
   if(wd<.107){k=chrome_(.10+.22*dq);let rg_=ln(wd-.052,.0035,e);k.alb=mix(k.alb,paint*.8,rg_);k.f0*=1.-.8*rg_;k.occ=.9;k.alb+=DIRT*.10*dq;}
   else{k=plain_(mix(cream*.92,DIRT,.22+.55*dq*smoothstep(.12,.22,wd)),.5,.35);let u=fract(an*1.9099)-.5;let h=1.-smoothstep(-.10,.10,length(vec2f(u*wd*.5236/.026,(wd-.180)/.0125))-1.);let hv=mix(.20*exp(-sq((wd-.18)/.016)),h,sp);k.alb*=1.-.93*hv;k.coat*=1.-hv;k.occ=(1.-.7*hv)*mix(.45,1.,smoothstep(.107,.128,wd));let rs=camperRust(r.yz+id,.7*smoothstep(.205,.228,wd));k.alb=mix(k.alb,vec3f(.13,.05,.02),rs);k.coat*=1.-rs;}}}
 else if(kd==32){let d=fb2(r.xy*3.+id);let st=vn2(vec2f((r.y+r.x)*34.,r.z*2.));k=plain_(mix(cream*1.06,DIRT,.10+.20*d+.18*st*smoothstep(.3,.8,1.-rn.z)),.52,.42);k.n=vec3f(.012*sin(r.y*4.+id),.012*sin(r.x*7.),0.);
  if(r.z<2.03){let rs=camperRust(tc,.62);k.alb=mix(k.alb,vec3f(.15,.055,.022),rs);k.coat*=1.-rs;}
  else{// a rubber strip where the raised part sits on the sheet, long smoked panes in its sides and one in its slope
   let ba=1.-smoothstep(2.086-e,2.086+e,r.z);k.alb=mix(k.alb,vec3f(.022),ba);k.coat*=1.-ba;k.occ*=1.-.35*exp(-max(r.z-2.086,0.)*40.);
   var g=9.;if(abs(rn.x)>.6){g=bx(r.yz,vec2f(.30,2.262),vec2f(.68,.050),.045);}else if(rn.y>.25){g=bx(vec2f(r.x,r.z),vec2f(0.,2.262),vec2f(.46,.056),.045);}
   let gl=1.-smoothstep(-e,e,g);let ru=ln(g-.006,.009,e);k.alb=mix(k.alb,vec3f(.018,.015,.012),max(gl,ru));k.rg=mix(k.rg,mix(.6,.07,gl),max(gl,ru));k.coat=mix(k.coat,gl,max(gl,ru));k.n*=1.-gl;
   // two ribs pressed into its top, and the smoked cover of the hatch
   if(rn.z>.6&&r.z<2.47){let rb=(ax-.40)/.012;k.n.x+=.35*rb*exp(-rb*rb)*step(-.75,r.y)*sign(r.x);let u=max(abs(r.y-.24)-.285,ax-.275);k.occ*=1.-.4*exp(-max(u,0.)*30.);}
   if(r.z>2.487){k.alb=mix(vec3f(.16,.135,.10),DIRT,.35*d);k.rg=.3;k.coat=.8;}else if(r.z>2.474&&r.z<=2.487){k.alb*=.25;}}}
 else if(kd==33){k=black_();k.alb=vec3f(.012)+vec3f(.012,.010,.008)*fb2(tc*9.);k.rg=.74;k.f0=vec3f(.020);if(rn.z<-.9&&r.z<.33){k.alb=vec3f(.028,.025,.021);k.rg=.9;k.occ=.45;}
  if(ax>1.05&&r.y>2.1&&rn.y<-.55){let b=bx(vec2f(ax,r.z),vec2f(${f(flank(2.12,1.30)+.150)},1.5),vec2f(.064,.110),.03);if(b<0.){k=chrome_(.05);}}
  if(r.z<.41&&abs(rn.y)>.8&&ax>.7){k.alb=mix(vec3f(.010),DIRT,.07*fb2(r.xz*20.));k.f0=vec3f(.008);k.rg=.9;if(r.y<-2.&&rn.y<0.&&length(vec2f(ax-.86,r.z-.30))<.028){k.alb=vec3f(.42,.012,.008);k.rg=.15;}}}
 else if(kd==34){let u=vec2f(r.x*2.3+r.y*1.7+id,r.z*9.);let w=vn2(u);let pt=fb2(tc*31.);k=chrome_(.13+.20*pt);k.n=vec3f(vn2(u+vec2f(.2,0.))-w,0.,(vn2(u+vec2f(0.,.2))-w)*1.3)*.24;
  if(r.z>.36&&r.z<.52&&ax<1.1){let rs=camperRust(tc+3.,.30+.4*smoothstep(.40,.37,r.z)+.3*smoothstep(.49,.51,r.z));let ds=sat(.10+.5*fb2(tc*5.)-.2+.5*smoothstep(.44,.37,r.z));k.alb=mix(mix(k.alb,DIRT*.7,ds*.5),vec3f(.15,.055,.02),rs);k.f0*=(1.-rs)*(1.-.5*ds);k.rg=mix(k.rg,.85,max(rs,ds*.4));}
  else if(r.y<-2.2&&r.z<.30){k.f0=vec3f(.16,.13,.11);k.rg=.6;if(rn.y>.2||length(vec2f(r.x+.55,r.z-.262))<.0235){k=black_();k.alb*=.3;}}
  else if(r.z>2.04||(r.y<-2.4&&ax>.2&&ax<.7)){k.f0=vec3f(.42,.41,.39);k.rg=.36+.2*pt;}// ladder and rack are dull aluminium
  else if(r.z>1.13&&r.z<1.20&&r.y<0.&&ax>.9){k.f0*=select(1.,.12,abs(r.z-1.166)<.006);k.rg=.35;}
  else{k.f0*=.92-.35*smoothstep(.55,.75,pt);}}
 else if(kd==35){// striped canvas, bleached on top, rolled up: where the sheet ends a line runs along it
  let s=smoothstep(.5-e*7.,.5+e*7.,abs(fract((r.y+.02)/.155)-.5)*2.);var c=mix(cream*1.02,mix(paint,vec3f(.42,.13,.045),.35),mix(s,.5,smoothstep(.05,.12,e)));let d=fb2(r.yz*vec2f(6.,30.)+id);c=mix(c,vec3f(.50,.46,.38),.30*sat(rn.z+.2));c=mix(c,DIRT,.30*d);let an=atan2(r.z-1.952,ax-1.0);let ed=ln(an+.55+.05*sin(r.y*7.),.07,e*20.);k=plain_(c*(1.-.6*ed)*(.86+.2*vn2(vec2f(r.y*22.,an*3.))),.92,0.);k.n=vec3f(0.,.10*sin(r.y*38.+an*2.),0.);k.f0=vec3f(.02);}
 else if(kd==36){let we=vn2(r.xy*140.+r.z*90.);let d=fb2(r.xy*9.+r.z*5.);
  if(r.y<-1.95){let l=length(vec2f(r.y+2.08,r.z-2.283));k=plain_(mix(vec3f(.075,.105,.075),DIRT,.25*d)*(.8+.35*we),.9,0.);k.n=vec3f(.22*sin(r.x*44.+3.*sin(r.x*9.)),0.,0.);if(abs(rn.x)>.7){let sp_=sin(l*330.+atan2(r.z-2.283,r.y+2.08));k.alb*=.55+.45*sp_*sat(.006/e);}}
  else if(r.x>.18&&r.z<2.36){k=plain_(mix(vec3f(.30,.075,.035),DIRT,.25*d)*(.75+.4*we),.88,0.);k.n=.25*vec3f(sin(r.y*31.+r.z*20.),sin(r.x*27.+r.z*33.),0.);let z_=ln(r.x-.44,.007,e);k.alb*=1.-.8*z_;}
  else{let big=r.z<2.349;let q=vec2f(r.x-select(-.24,-.30,big),r.y-select(-1.50,-1.52,big));let h=select(vec2f(.27,.185),vec2f(.375,.255),big);var c=select(vec3f(.30,.27,.19),vec3f(.165,.070,.028),big);let co=step(h.x-.085,abs(q.x))*step(h.y-.085,abs(q.y));c=mix(c,vec3f(.085,.036,.017),co*.8);
   k=plain_(mix(c,DIRT,.22*d)*(.8+.3*we),.55,.18);let lid=ln(r.z-select(2.43,2.285,big),.0035,e);k.alb*=1.-.75*lid*far;let sm=ln(max(abs(q.x)-h.x,abs(q.y)-h.y)+.03,.002,e);k.alb*=1.-.4*sm*far;if(big&&rn.y>.6&&abs(abs(q.x)-.13)<.020&&abs(r.z-2.285)<.020){k=chrome_(.3);k.f0=vec3f(.45,.33,.14);}}
  k.f0=min(k.f0,vec3f(.5));}
 else if(kd==37){let Eg=max(F.sunE.g,1e-3);let near=1.-smoothstep(.002,.008,e);
  if(r.y>0.&&r.z<.95){// the lamp: clear ribbed glass over a hollow mirror with the bulb in its middle
   let sx=sign(r.x);let lc=vec2f(ax-${LAMP[0]},r.z-${LAMP[1]});let lr=length(lc);let sl=D0.xz/max(-D0.y,.15);let dp=.055*(1.-sq(lr/.095));let p2=vec2f(lc.x*sx,lc.y)+sl*dp+vec2f(sin(r.x*400.)*.0035*near,0.);let W0=vec4f(0.,0.,0.,F.carA[ci].w);let n2=normalize(vec3f(-p2.x*7.,1.,-p2.y*7.));let rr=reflect(D0,n2);let sk=mirror(ci,r,rr,normalize(carW(W0,F.carC[ci].w,rr)),.12);let l2=length(p2);
   k=plain_(vec3f(.014),.06,1.);let cap=1.-smoothstep(.015-e,.015+e,l2);let rib=1.-.34*near*ln(abs(fract(r.x/.0135)-.5)-.5,.12,.10);
   k.emi=sk/Eg*.74*mix(vec3f(1.,.97,.91),vec3f(.35),cap)*rib*mix(.45,1.,smoothstep(.094,.076,lr))+vec3f(1.,.82,.56)*(5.2*exp(-l2*l2*4600.)+.40*exp(-l2*l2*560.)+.05)*pow(sat(-D0.y),5.)*.15;}
  else if(r.y>0.){let l=length(vec2f(ax-.70,r.z-1.06));let rb=.80+.28*sin(l*760.)*near;k=plain_(vec3f(.80,.27,.018)*rb,.10,1.);k.emi=vec3f(1.,.32,.025)*.020*rb;}
  else{let am=step(.925,r.z);let zc=select(select(.735,.86,r.z>.797),.985,r.z>.925);let q=vec2f(ax-${REARL[0]},r.z-zc);let sl=D0.xz/max(D0.y,.2);let q2=q+vec2f(sl.x*sign(r.x),sl.y)*.03;let l=length(q);let l2=dot(q2,q2);let rb=.78+.26*cos(l*700.)*near;let R_=select(.046,.058,zc==.86);
   k=plain_(mix(vec3f(.30,.009,.006),vec3f(.55,.17,.010),am)*rb*mix(1.,.45,smoothstep(R_*.6,R_,l)),.10,1.);k.emi=vec3f(1.,.042,.012)*(.014+stp*(.10+.62*exp(-l2/.0011)))*(1.-am)*rb+vec3f(1.,.30,.12)*stp*.75*exp(-l2/.00022)*(1.-am);}}
 else if(kd==38){let pl=floor((r.y+2.3)/.16);let gr=fb2(vec2f(r.x*2.5+pl*7.,r.y*55.));k=plain_(mix(vec3f(.26,.175,.105),vec3f(.13,.095,.065),gr),.8,0.);}
 else{if(r.y>0.||(r.x>-.02&&abs(r.z-.78)<.07)){// plates
   var q=vec2f(.128-r.x,.473-r.z);if(r.y<0.){q=vec2f(r.x-.17+.128,.811-r.z);}k=plain_(vec3f(.018),.5,0.);if(abs(rn.y)>.8&&bx(q,vec2f(.128,.031),vec2f(.150,.050),.008)<0.){k.alb=mix(plateC(ci,q,e),DIRT,.22*fb2(q*30.));k.rg=.6;}}
  else{// the cover of the spare wheel: someone has painted a sun behind two ridges on it, and the weather has been at it since
   let q=vec2f(r.x-(${SPARE[0]}),r.z-${SPARE[1]});let l=length(q);let x=q.x;let r1=-.035+.085*abs(fract(x*3.1+.35)-.5)*2.+.012*sin(x*70.);let r2=-.120+.070*abs(fract(x*4.3+.1)-.5)*2.+.010*sin(x*50.+2.);var c=cream*1.02;
   if(rn.y<-.35){let s=length(q-vec2f(.045,.060));c=mix(c,vec3f(.60,.30,.05),1.-smoothstep(.078-e,.078+e,s));c=mix(c,vec3f(.55,.36,.12),ln(s-.105,.010,e)*.8);c=mix(c,mix(paint,vec3f(.30,.28,.24),.35),smoothstep(-e,e,r1-q.y));c=mix(c,paint*.55,smoothstep(-e,e,r2-q.y));c=mix(c,cream*1.02,smoothstep(.243-e,.243+e,l));c=mix(c,paint,ln(l-.256,.008,e));}
   let wo=fb2(q*17.+id);c=mix(c,vec3f(.47,.43,.35),.18+.38*smoothstep(.45,.75,wo));c=mix(c,DIRT,.15+.35*smoothstep(.05,-.30,q.y)*fb2(q*8.));k=plain_(c,.55,.28);let an=atan2(q.y,q.x);k.n=.13*sin(an*23.+3.*sin(an*5.))*smoothstep(.25,.32,l)*vec3f(-q.y,0.,q.x)/max(l,.01);}}
 return k;}
`;
