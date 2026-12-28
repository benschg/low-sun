// The farmer's pickup: a single cab of no real make, high on chunky tyres, with an open bed behind it that carries hay, milk cans and fence posts. y forward, x right, z up, wheels on z = 0.
// what each vertex belongs to (first shader value): 20 shell (cab with bonnet, and the outside of the bed), 21 wheel, 22 inside of the bed, 23 black: rubber, flaps, frame, floor and wheel wells, 24 steel bumpers, 25 lamps behind, 26 hay, 27 posts of wood, 28 bright metal: hoop, handles, mirrors' stalks, milk cans, 29 twine
import {KINDS} from './kinds.js';import {Mesh,skin,bar,box,sheet,wheels,weld} from './bodywork.js';import {mix,sst,clamp,nrm,noise} from './world.js';
const {abs,pow,cos,sin,min,max,PI,sqrt,exp,sign,hypot}=Math;const K=KINDS[2],[AR,AF,RW,TR]=K.wheels;
const arr=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
// ---------- the flank: the same for cab and bed. half its width at y, how far the wings stand out over the wheels, and the line from the sill up
const half=y=>.893-.028*pow(max(0,y-1.0)/1.5,2),flare=y=>.042*(exp(-pow(abs(y-AF)/.50,6))+exp(-pow(abs(y-AR)/.50,6)));
const SILL=[[-.090,.455],[-.040,.462],[-.016,.485],[-.006,.54],[-.001,.62],[.002,.70],[.004,.78],[.005,.85],[.004,.900],[.001,.918],[-.010,.932],[-.012,.98]];
const side_=y=>{const w=half(y),f=flare(y);return SILL.map(([o,z],i)=>[w+(i<3?mix(o,-.006,sst(.47,.42,min(abs(y-AF),abs(y-AR)))):o)+f*(1-sst(.78,.915,z)),z])};
const flank=(y,z)=>{const P=[...side_(y),[half(y)-.022,1.08]];for(let i=1;i<P.length;i++)if(z<=P[i][1])return mix(P[i-1][0],P[i][0],clamp((z-P[i-1][1])/(P[i][1]-P[i-1][1]),0,1));return P.at(-1)[0]};
// ---------- the cab: belt line, and the line along its back: roof, windscreen, bonnet
const belt=y=>y>.95?mix(1.150,1.040,pow((y-.95)/1.55,1.25)):1.150;
const top=y=>y>1.02?belt(y)+.040:y>.47?mix(1.752,1.189,(y-.47)/.55):y>.40?mix(1.766,1.752,(y-.40)/.07):1.778-.012*pow((y-.02)/.40,2);
function section(y){const w=half(y),b=belt(y),t=top(y),h=t-b,xe=w-.062-.235*max(0,h-.05),P=side_(y);P.push([w-.018,b-.040],[w-.028,b-.014],[w-.046,b-.002],[w-.058,b+min(.010,h*.2)]);
  const z0=b+min(.010,h*.2),z1=t-min(.062,h*.45);for(let i=1;i<=5;i++)P.push([mix(w-.060,xe,i/5),mix(z0,z1,i/5)]);P.push([xe-.012,mix(z1,t,.42)],[xe-.038,mix(z1,t,.74)],[xe-.095,mix(z1,t,.91)],[xe*.55,t-.003],[0,t+.004]);return P}
const both=P=>[...P.map(([x,...q])=>[-x,...q]),...P.slice(0,-1).reverse()];
// the windscreen is bent round the driver, and the wall behind him leans forward a little
const bow=(x,y,z)=>y-.060*sq(x/.7)*sst(.10,.40,y)*(1-sst(1.02,1.5,y))*sst(1.10,1.16,z)+.055*sst(1.15,1.75,z)*(1-sst(-.44,-.15,y));function sq(x){return x*x}
const lathe=(m,c,L,k,n=22,bend=()=>0)=>skin(m,arr(n,t=>{const a=t*2*PI;return L.map(([r,z])=>{const q=r*(1+bend(a,z));return[c[0]+cos(a)*q,c[1]+sin(a)*q,c[2]+z]})}),k);
// a part that is the same all along x or y: its outline, from where to where, and closed ends
const fan=(m,P,n,k)=>{const b=m.n;for(const p of P)m.vert(p,n,[k,0,0,1]);for(let i=1;i<P.length-1;i++)m.i.push(b,b+i,b+i+1)};
export function pickup(){const m=new Mesh();
  // ---------- cab and bonnet
  const Y=[-.500,-.4985,-.494,-.486,-.474,-.458,-.42,-.34,-.18,.0,.18,.29,.36,.41,.445,.465,.485,.51,.56,.64,.74,.84,.92,.97,1.0,1.02,1.04,1.07,1.11,1.16,1.22,1.30,1.40,1.5,1.6,1.7,1.8,1.9,1.98,2.04,2.09,2.14,2.20,2.27,2.32,2.37,2.41,2.438,2.458,2.470,2.476];
  const rows=Y.map(y=>{const r=clamp((-.44-y)/.0605,0,1),e=clamp((y-2.36)/.1165,0,1),c=1-sqrt(max(0,1-r*r)),d=1-sqrt(max(0,1-e*e)),g=top(y);return both(section(y).map(([x,z])=>[x-min(x,.045)*c-min(x,.050)*d,0,z>1.0?z-.030*c*sst(1.2,g,z)-.030*d*sst(.95,1.06,z):z]).map(([x,,z])=>[x,bow(x,y,z),z]))});
  skin(m,rows,20);const H=(rows[0].length+1)/2;
  // the wall behind the seats, with the rear window in it
  {const g=rows[0].slice(0,H).map(p=>arr(8,t=>{const x=(t*2-1)*abs(p[0]);return[x,p[1]-.006*(1-sq(t*2-1)),p[2]]})),a=m.n;skin(m,g,20,[0,-1,0]);weld(m,0,a)}
  // the nose: a panel with grille and lamps is let into it, so that its depth is real
  {const PAN=.036,XS=[0,.1,.2,.3,.4,.455,.4585,.4645,.468,.62,.782,.786,.792,.796,9],E=rows.at(-1).slice(0,H).map(p=>[abs(p[0]),p[1],p[2]]),wide=z=>{for(let i=1;i<E.length;i++)if(z<=E[i][2]){const a=E[i-1],b=E[i];return mix(a[0],b[0],clamp((z-a[2])/max(1e-6,b[2]-a[2]),0,1))}return 0};
    const Z=[...new Set([E[0][2],.462,.49,.54,.62,.69,.726,.7295,.735,.7385,.78,.84,.90,.96,.9815,.985,.9905,.994])].map(z=>[wide(z),z]),y0=2.476;
    const g=[...Z,...E.filter(p=>p[2]>.998).map(p=>[p[0],p[2]])].map(([x,z],j,l)=>{const q=[],dip=sst(.7275,.737,z)*(1-sst(.983,.9925,z)),edge=min(1,(l.length-1-j)/4,j/2);for(let c=-14;c<=14;c++){const X=min(XS[abs(c)],x),t=x?X/x:0;q.push([sign(c)*X,y0+.016*(1-t*t)*edge-PAN*dip*(1-sst(.7835,.7945,X)),z])}return q});const a=m.n;skin(m,g,20,[0,1,0]);weld(m,0,a)}
  // ---------- the bed: outside, over the rail and down again. the inside goes on from there
  const B0=-.535,B1=-2.500,RAIL=[[-.014,1.060],[-.014,1.090],[-.020,1.106],[-.032,1.114],[-.060,1.116],[-.076,1.112],[-.084,1.100],[-.085,1.070]];
  {const L=[B0,-.545,-.70,-.9,-1.01,-1.07,-1.12,-1.18,-1.25,-1.35,-1.48,-1.62,-1.76,-1.89,-1.99,-2.06,-2.12,-2.17,-2.23,-2.32,-2.44,-2.462,-2.480,-2.492,-2.4985,B1];const at=m.n;
    const R=s=>L.map(y=>{const e=clamp((-2.452-y)/.0485,0,1),c=1-sqrt(max(0,1-e*e));return[...side_(y),...RAIL.map(([o,z])=>[half(y)+o,z])].map(([x,z],i)=>[s*(x-.040*c*(i<17?1:0)),y,z])});
    const ends=[];for(const s of[1,-1]){const r=R(s),v=m.n;skin(m,r,20,[s,0,.4]);ends.push(r.at(-1));}
    // the corner posts, with the lamps on them, and below the tailgate one strip right across
    const E=ends[0].slice(0,18).map(p=>[p[0],p[2]]);for(const s of[1,-1])skin(m,E.filter(p=>p[1]>.6).map(([x,z])=>arr(4,t=>[s*mix(.742,x,t),B1-.004*sin(t*PI),z])),20,[0,-1,0]);
    skin(m,E.filter(p=>p[1]<.71).map(([x,z])=>arr(12,t=>[(t*2-1)*x,B1-.002,z])),20,[0,-1,0]);weld(m,at,m.n-1);
    for(const s of[1,-1]){sheet(m,[[s*.742,-2.44,.70],[s*.742,B1,.70],[s*.742,B1,1.115],[s*.742,-2.44,1.115]],[-s,0,0],22);sheet(m,[[s*.742,-2.44,.745],[s*.84,-2.44,.745],[s*.84,-2.44,1.112],[s*.742,-2.44,1.112]],[0,1,0],22);sheet(m,[[s*.742,-2.44,1.112],[s*.845,-2.44,1.112],[s*.845,B1+.01,1.112],[s*.742,B1+.01,1.112]],[0,0,1],20)}}
  // the tailgate: pressed, with a frame that stands proud, a field let in, and two ribs across it
  {const xs=[-.734,-.728,-.70,-.655,-.640,-.625,-.56,-.42,-.28,-.14,0,.14,.28,.42,.56,.625,.640,.655,.70,.728,.734],zs=[.714,.720,.745,.768,.780,.792,.812,.822,.834,.846,.856,.90,.944,.954,.966,.978,.988,1.010,1.022,1.034,1.056,1.085,1.100,1.110,1.114];
    skin(m,zs.map(z=>xs.map(x=>{const f=sst(.655,.625,abs(x))*sst(.768,.792,z)*(1-sst(1.010,1.034,z)),q=max(exp(-sq((z-.834)/.013)),exp(-sq((z-.966)/.013)))*sst(.60,.56,abs(x)),ed=max(sst(.716,.734,abs(x)),sst(.722,.714,z)),t=sst(1.096,1.114,z);return[x,B1-.006+.012*f-.011*q*f+.008*ed+.012*t*t,z]})),20,[0,-1,0]);
    sheet(m,[[-.734,-2.494,1.114],[.734,-2.494,1.114],[.734,-2.452,1.114],[-.734,-2.452,1.114]],[0,0,1],20);sheet(m,[[-.734,-2.452,.745],[.734,-2.452,.745],[.734,-2.452,1.114],[-.734,-2.452,1.114]],[0,1,0],22);for(const z of[.86,.99])box(m,[0,-2.449,z],[.64,.006,.014],22);
    sheet(m,[[-.745,-2.476,.66],[.745,-2.476,.66],[.745,-2.476,.752],[-.745,-2.476,.752]],[0,-1,0],23);
    // its handle: a dark bowl, and a flap one pulls
    box(m,[0,-2.498,.900],[.088,.0075,.034],23);bar(m,[[-.062,-2.505,.908],[-.056,-2.519,.910],[.056,-2.519,.910],[.062,-2.505,.908]],.0085,28)}
  // inside: a ribbed floor, walls with posts, the wall toward the cab, boxes over the wheels
  {const xs=[],zs=[];for(let i=-7;i<=7;i++){const c=i*.108;for(const[d,h]of[[-.034,0],[-.024,.013],[.024,.013],[.034,0]]){xs.push(c+d);zs.push(.748+h)}}xs.unshift(-.835);zs.unshift(.748);xs.push(.835);zs.push(.748);
    skin(m,[-.57,-1.2,-1.8,-2.46].map(y=>xs.map((x,i)=>[x,y,zs[i]])),22,[0,0,1]);
    for(const s of[-1,1]){sheet(m,[[s*.807,-.57,.745],[s*.807,-2.45,.745],[s*.807,-2.45,1.085],[s*.807,-.57,1.085]],[-s,0,0],22);sheet(m,[[s*.807,-.57,1.085],[s*.807,-2.45,1.085],[s*.812,-2.45,1.092],[s*.812,-.57,1.092]],[0,0,1],22);for(const y of[-.70,-1.05,-2.22])box(m,[s*.800,y,.91],[.010,.028,.170],22);
      const P=[[.455,.742],[.442,.81],[.415,.852],[.37,.875],[.30,.884],[0,.886],[-.30,.884],[-.37,.875],[-.415,.852],[-.442,.81],[-.455,.742]].map(([y,z])=>[AR+y,z]);skin(m,[.582,.57,.575].map((x,i)=>P.map(([y,z])=>[s*(i?x:.81),y,i==2?z-.012:z])),22,[0,0,1]);fan(m,P.map(([y,z])=>[s*.5745,y,z-.006]),[-s,0,0],22)}
    box(m,[0,-.553,.93],[.807,.0165,.182],22);for(const x of[-.5,0,.5])box(m,[x,-.567,.92],[.03,.009,.165],22);bar(m,[[-.86,-.552,1.116],[.86,-.552,1.116]],.0175,20,10);
    box(m,[0,-.517,.78],[.835,.012,.30],23)}
  // ---------- wheels: steel rims set deep, a hub that stands out, tyres with square shoulders
  wheels(m,K.wheels,[[.001,.088],[.036,.086],[.046,.078],[.050,.040],[.100,.044],[.140,.040],[.186,.022],[.192,.070],[.203,.084],[.213,.085],[.217,.079],[.222,.090],[.240,.104],[.280,.110],[.316,.108],[.334,.102],[.346,.092],[.354,.074],[.354,-.074],[.346,-.092],[.22,-.090]],21,32);
  // lips round the openings: pressed out of the wing and rolled in
  const lipA=.262;for(const y0 of[AF,AR])for(const s of[-1,1])skin(m,arr(30,t=>{const a=mix(lipA,PI-lipA,t);return[[.3995,-.045],[.4022,-.004],[.4044,.012],[.4110,.0175],[.4240,.0145],[.4360,.005],[.4440,-.005]].map(([r,o])=>{const y=y0+cos(a)*r,z=RW+sin(a)*r;return[s*(flank(y,z)+o),y,z]})}),20,[s,0,0]);
  // the wells behind them, and the floor in pieces round the wheels
  for(const y0 of[AF,AR])for(const s of[-1,1]){const P=arr(14,t=>{const a=mix(.24,PI-.24,t);return[y0+cos(a)*.435,min(RW+sin(a)*.435,y0>0?.80:.735)]});skin(m,[.56,.862].map(x=>P.map(([y,z])=>[s*x,y,z])),23,[0,0,-1]);fan(m,P.map(([y,z])=>[s*.561,y,z]),[s,0,0],23)}
  const fl=(x,a,b)=>sheet(m,[[-x,a,.470],[x,a,.470],[x,b,.470],[-x,b,.470]],[0,0,-1],23);fl(.83,2.455,AF+.42);fl(.56,AF+.43,AF-.43);fl(.84,AF-.43,AR+.43);fl(.56,AR+.43,AR-.43);fl(.83,AR-.43,-2.49);
  // ---------- underneath: frame, axles with their drive, leaf springs, tank, exhaust
  for(const s of[-1,1]){box(m,[s*.42,-.02,.432],[.034,2.36,.044],23);for(const y0 of[AF,AR])bar(m,arr(6,t=>[s*.54,y0+mix(-.55,.55,t),.350+.10*sq(t*2-1)]),.024,23,6)}
  for(const y0 of[AF,AR]){bar(m,[[-.71,y0,RW],[.71,y0,RW]],.046,23,8);const c=[y0>0?-.20:.05,y0,RW];skin(m,arr(6,u=>arr(10,t=>{const a=u*PI,b=t*2*PI;return[c[0]+sin(a)*cos(b)*.125,c[1]+cos(a)*.150,c[2]+sin(a)*sin(b)*.125]})),23)}
  bar(m,[[.05,AR+.1,.385],[.03,.1,.44]],.030,23,8);box(m,[.62,-.30,.425],[.15,.36,.075],23);
  bar(m,[[-.60,.6,.42],[-.60,-.75,.40],[-.60,-1.05,.45]],.026,23,8);bar(m,[[-.62,-2.05,.43],[-.62,-2.35,.415],[-.63,-2.53,.395]],.026,24,10);
  // ---------- bumpers of thick sheet steel: in front one that is bent back round the corners, behind one to step on, with the hook for the trailer
  const band=(path,sec,k)=>skin(m,path.map(([x,y],i)=>{const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1]],l=hypot(...d),nx=-d[1]/l,ny=d[0]/l,end=i===0||i===path.length-1;return sec.map(([o,z])=>[x+nx*(end?-.03:o),y+ny*(end?-.03:o),end?mix(z,.575,.12):z])}),k);
  {const c=[[-.922,2.150],[-.924,2.175],[-.922,2.34],[-.912,2.40],[-.885,2.455],[-.835,2.492],[-.74,2.520],[-.55,2.540],[-.28,2.551],[0,2.554]],path=[...c,...c.slice(0,-1).reverse().map(([x,y])=>[-x,y])];
    band(path,[[-.05,.486],[-.012,.484],[.004,.490],[.010,.503],[.011,.525],[.010,.543],[.0015,.553],[.001,.575],[.0015,.597],[.010,.607],[.011,.628],[.010,.648],[.004,.661],[-.012,.667],[-.05,.665]],24);
    for(const s of[-1,1]){box(m,[s*.40,2.558,.572],[.026,.020,.105],23);box(m,[s*.40,2.47,.56],[.03,.05,.05],23);
      // two extra lamps in round housings stand on the bumper
      const L=[[0,-.075],[.030,-.072],[.055,-.050],[.070,-.012],[.074,.006],[.074,.016],[.068,.019],[.064,.012],[.030,.015],[0,.016]];skin(m,arr(18,t=>{const a=t*2*PI;return L.map(([r,y])=>[s*.255+cos(a)*r,2.545+y,.752+sin(a)*r])}),23);bar(m,[[s*.255,2.53,.66],[s*.255,2.53,.69]],.012,23,6)}
    box(m,[0,2.571,.572],[.142,.004,.046],23);sheet(m,[[-.132,2.5795,.538],[.132,2.5795,.538],[.132,2.5795,.606],[-.132,2.5795,.606]],[0,1,0],24)}
  {const c=[[-.918,2.200],[-.920,2.225],[-.918,2.47],[-.908,2.525],[-.880,2.562],[-.82,2.572],[-.4,2.574],[0,2.574]],path=[...c,...c.slice(0,-1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[-x,-y]);
    band(path,[[-.085,.490],[-.012,.488],[.002,.494],[.006,.508],[.006,.625],[.003,.640],[-.008,.648],[-.085,.649]],24);box(m,[0,-2.44,.640],[.86,.075,.0085],24);
    sheet(m,[[-.132,-2.5865,.537],[.132,-2.5865,.537],[.132,-2.5865,.605],[-.132,-2.5865,.605]],[0,-1,0],24);box(m,[0,-2.5815,.571],[.142,.004,.044],23);
    box(m,[0,-2.53,.455],[.034,.05,.022],23);bar(m,[[0,-2.558,.47],[0,-2.558,.50]],.012,28,8);}
  // ---------- lamps behind: a housing on each corner post, with glass that stands out
  for(const s of[-1,1]){const P=(d,y)=>[[-.052,.735],[.052,.735],[.058,.742],[.058,1.033],[.052,1.040],[-.052,1.040],[-.058,1.033],[-.058,.742],[-.052,.735]].map(([x,z])=>[s*(.809+x*d),y,.8875+(z-.8875)*(1+(d-1)*.35)]);skin(m,[P(1.06,-2.498),P(1.06,-2.508)],23);skin(m,[P(1.0,-2.500),P(1.0,-2.519),P(.95,-2.5255),P(.6,-2.528)],25);const c=P(.6,-2.528).slice(0,8);fan(m,c,[0,-1,0],25)}
  // ---------- flaps behind the wheels, handles, gutters, wipers, mirrors on stalks, an aerial
  for(const s of[-1,1]){box(m,[s*.795,AF-.475,.360],[.110,.005,.150],23,.10);box(m,[s*.795,AR-.475,.350],[.115,.005,.165],23,.10);
    {const y=-.165,z=1.040,x=s*(flank(y,z)+.022);bar(m,[[x-s*.024,y-.078,z],[x,y-.066,z],[x,y+.066,z],[x-s*.024,y+.078,z]],.0095,28)}
    bar(m,arr(12,t=>{const y=mix(-.42,.40,t),P=section(y)[20];return[s*(P[0]+.002),bow(P[0],y,P[1]),P[1]+.014]}),.0072,23,6);
    const g=(x,y)=>[x,bow(x,y,top(y))+.004,top(y)+.012-.012*pow(abs(x)/.7,3)],o=s<0?-.62:-.02;bar(m,[g(o,1.012),g(o+.25,.975),g(o+.52,.935)],.0055,23,4);bar(m,[g(o+.29,1.075),g(o+.26,.975)],.0075,23,4);
    // the mirror: a tall black shell with its glass let in behind
    {const x=s*1.015,y=.70,z=1.335;bar(m,[[s*.858,.775,1.115],[s*.93,.755,1.150],[s*.985,.735,1.20],[s*1.000,.722,1.255]],.0095,23,8);bar(m,[[s*.852,.70,1.135],[s*.93,.71,1.160],[s*.985,.730,1.20]],.0075,23,8);
      const pw=(v,e)=>sign(v)*pow(abs(v),e),S=(k,y_)=>arr(16,t=>{const a=t*2*PI;return[x+.078*k*pw(cos(a),.42),y_,z+.112*k*pw(sin(a),.42)]});skin(m,[S(0,y+.0505),S(.5,y+.050),S(.80,y+.047),S(.92,y+.036),S(.985,y+.012),S(1,y-.018),S(.985,y-.026),S(.92,y-.024),S(.90,y-.014)],23);fan(m,S(.905,y-.015).slice(0,16),[0,-1,0],28)}}
  bar(m,[[.80,1.20,1.165],[.806,1.17,1.50],[.812,1.12,1.90]],.0032,23,4);
  // ---------- the hoop behind the cab, of bent tube, with bars before the rear window and a work lamp on it
  {const y=-.605,c=[[-.765,1.10],[-.765,1.40],[-.752,1.62],[-.735,1.685],[-.695,1.735],[-.63,1.757],[-.3,1.762],[0,1.763]];bar(m,[...c,...c.slice(0,-1).reverse().map(([x,z])=>[-x,z])].map(([x,z])=>[x,y,z]),.0225,28,8);bar(m,[[-.76,y,1.225],[.76,y,1.225]],.015,28,6);
    for(const x of[-.45,-.15,.15,.45])bar(m,[[x,y,1.225],[x,y,1.755]],.0095,28,6);for(const s of[-1,1]){bar(m,[[s*.762,y,1.48],[s*.822,-.98,1.115]],.015,28,8);box(m,[s*.825,-.61,1.121],[.052,.055,.006],28);box(m,[s*.825,-.98,1.121],[.040,.045,.006],28)}
    const L=[[0,.05],[.035,.045],[.052,.02],[.058,-.012],[.058,-.022],[.050,-.024],[.046,-.016],[0,-.018]];skin(m,arr(14,t=>{const a=t*2*PI;return L.map(([r,q])=>[.42+cos(a)*r,-.655+q,1.70+sin(a)*r])}),23);bar(m,[[.42,-.62,1.755],[.42,-.645,1.755]],.010,23,6)}
  cargo(m);return m.done()}
// ---------- what it carries
const BALES=[[-.02,-.86,.955,.47,.215,.195,.05],[.03,-1.335,.950,.47,.21,.19,-.07],[.19,-1.06,1.330,.47,.215,.185,.20]];   // middle, half sizes (long, wide, high), turned by
function cargo(m){let q=5;const rnd=()=>(q=q*16807%2147483647)/2147483647;
  BALES.forEach(([cx,cy,cz,a,b,c,yaw],bi)=>{const h=[a,b,c],R=.045,C=cos(yaw),S=sin(yaw),at=m.n,put=([x,y,z])=>[cx+x*C-y*S,cy+x*S+y*C,cz+z];
    const shape=p=>{const k=p.map((v,i)=>clamp(v,-h[i]+R,h[i]-R)),d=nrm(p.map((v,i)=>v-k[i]+1e-9)),s=min(1,abs(abs(p[0])-.21)/.03),n=.020*(noise(p[0]*9+bi*7+p[2]*5,p[1]*9+p[2]*7+20)-.5)+.012*(noise(p[0]*27+p[2]*13,p[1]*23+p[2]*19+9)-.5)-.013*(1-s*s)*(3-2*s)/3*3*(s<1?1:0),b_=.012*cos(p[0]/a*1.4);return put(k.map((v,i)=>v+d[i]*(R+n+(i?b_:0))))};
    for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,N=i=>i===0?17:8,D=[0,0,0];D[ax]=s;skin(m,arr(N(u),t=>arr(N(v),w=>{const p=[0,0,0];p[ax]=s*h[ax];p[u]=(t*2-1)*h[u];p[v]=(w*2-1)*h[v];return shape(p)})),26,[D[0]*C-D[1]*S,D[0]*S+D[1]*C,D[2]]);if(ax||s>0)weld(m,at,m.n-(N(u)+1)*(N(v)+1))}
    for(const s of[-1,1]){const L=arr(14,t=>{const w=t*2*PI,y=cos(w),z=sin(w),k=1/pow(pow(abs(y),6)+pow(abs(z),6),1/6);return put([s*.21+.004*sin(w*3),y*k*(b+.002),z*k*(c+.002)])});bar(m,L,.0042,29,3)}
    // loose stalks along the edges, so that its outline is not cut with a knife
    for(let i=0;i<56;i++){const p=[rnd()*2-1,rnd()*2-1,rnd()*2-1],ax=i%3,e=(ax+1+(rnd()>.5))%3;for(const j of[0,1,2])if(j!==ax)p[j]=j===e||rnd()>.45?sign(p[j]||1):p[j];if(p[2]<-.8)p[2]=.9;const o=nrm([p[0]+rnd()-.5,p[1]+rnd()-.5,p[2]*.6+rnd()-.5]),A=p.map((v,j)=>v*(h[j]-.012)),l=.018+.040*rnd(),w=.0016+.0012*rnd(),t=nrm([o[1]-o[2],o[2]-o[0],o[0]-o[1]]),P=[A,A.map((v,j)=>v+o[j]*l*.6+t[j]*w),A.map((v,j)=>v+o[j]*l-[0,0,.008][j])],Q=A.map((v,j)=>v+t[j]*w*2),n=nrm([o[0]*.4,o[1]*.4,.8]),k=m.n;for(const v of[P[0],Q,P[2],P[1]])m.vert(put(v),n,[26,0,0,1]);m.quad(k,k+1,k+2,k+3)}});
  // three fence posts, split and pointed, along the left wall over the wheel box. cut ends toward the back
  [[-.665,-.70,-2.36,.940,.940,.050],[-.725,-.63,-2.28,1.035,1.030,.045],[-.625,-.80,-2.41,1.030,1.022,.043]].forEach(([x,y0,y1,z0,z1,r],k)=>{const L=[[0,.002],[.05,.012],[.16,r*.78],[.20,r],[.5,r*1.03],[.8,r*.98],[.992,r],[1,r*.95]];skin(m,arr(10,t=>L.map(([u,w])=>{const a=t*2*PI,q=w*(1+.09*(noise(cos(a)*1.6+k*9+5,sin(a)*1.6+u*2)-.5)*2);return[x+cos(a)*q+.012*sin(u*4+k),mix(y0,y1,u),mix(z0,z1,u)+sin(a)*q]})),27);
    fan(m,arr(12,t=>{const a=t*2*PI;return[x+cos(a)*r*.96+.012*sin(4+k),y1-.001,z1+sin(a)*r*.96]}).slice(0,12),[0,-1,0],27)});
  // two milk cans
  for(const[x,y,t]of[[.30,-1.88,.3],[.655,-2.235,1.9]]){const z=.761;lathe(m,[x,y,z],[[0,.004],[.136,.004],[.150,.012],[.152,.026],[.149,.036],[.151,.18],[.150,.315],[.147,.345],[.134,.378],[.108,.412],[.092,.430],[.088,.450],[.089,.468],[.104,.472],[.107,.482],[.098,.503],[.060,.509],[.050,.517],[0,.520]],28,20,(a,h)=>-.030*exp(-sq((h-.20)/.07)-sq((a-2.2-t)/.45)));
    for(const s of[0,PI]){const a=t+s,o=(r,h)=>[x+cos(a)*r,y+sin(a)*r,z+h];bar(m,[o(.120,.385),o(.150,.402),o(.168,.392),o(.172,.365),o(.166,.335),o(.146,.318)],.0075,28,6)}bar(m,[[x-cos(t)*.05,y-sin(t)*.05,z+.505],[x-cos(t)*.045,y-sin(t)*.045,z+.545],[x+cos(t)*.045,y+sin(t)*.045,z+.545],[x+cos(t)*.05,y+sin(t)*.05,z+.505]],.006,28,6)}}
const b3=([x,y,z,a,b,c])=>`vec3f(${[x-a,y-b,z-c].map(v=>v.toFixed(3))}),vec3f(${[x+a,y+b,z+c].map(v=>v.toFixed(3))})`;
export const PICKUP=/*wgsl*/`
// a truck that stands in the shade of a mountain has no shadows in its bed: does the sun reach it at all
fn pickupL(ci:i32)->f32{return shadowW(F.carA[ci].xyz+vec3f(0.,0.,2.4),vec3f(0.,0.,1.),.5,4,1.);}
// how much sun reaches a place in the bed past its walls, the cab and the hay: the shared shade knows the car only as two boxes, and the bed is hollow
fn pickupS(ci:i32,r:vec3f,rn:vec3f,up:f32)->f32{let l=carP(ci,F.sun.xyz);let p=r+rn*up+l*.004;var s=slab(p,l,vec3f(-.72,-.50,1.0),vec3f(.72,.55,1.75));
 s=max(s,slab(p,l,vec3f(-.88,-2.50,.5),vec3f(-.825,-.54,1.112)));s=max(s,slab(p,l,vec3f(.825,-2.50,.5),vec3f(.88,-.54,1.112)));s=max(s,slab(p,l,vec3f(-.74,-2.52,.5),vec3f(.74,-2.462,1.112)));s=max(s,slab(p,l,vec3f(-.86,-.55,.5),vec3f(.86,-.51,1.115)));
 // hay does not shade itself here: its boxes are only roughly where its stalks are
 let hay=up>.04;let top_=r.z>1.15;if(!hay||r.y<-1.09||top_){s=max(s,slab(p,l,${b3([-.02,-.86,.955,.44,.19,.17])}));}if(!hay||r.y>-1.09||top_){s=max(s,slab(p,l,${b3([.03,-1.335,.95,.44,.19,.17])}));}if(!hay||!top_){s=max(s,slab(p,l,${b3([.19,-1.06,1.33,.42,.22,.16])}));}
 return 1.-s*pickupL(ci)*smoothstep(-.05,.15,dot(rn,l));}
// and past the body itself, for what hangs below it or lies in a gap
fn pickupU(ci:i32,r:vec3f)->f32{return 1.-pickupL(ci)*slab(r,carP(ci,F.sun.xyz),vec3f(-.86,-2.46,.475),vec3f(.86,2.42,1.05));}
fn pickupC(ci:i32,kd:i32,r:vec3f,rn:vec3f,e:f32,paint:vec3f,stp:f32,D0:vec3f,wd:f32)->Look{let ax=abs(r.x);let sx=sign(r.x);let yw=select(-1.62,1.62,r.y>0.);let side=smoothstep(.45,.65,abs(rn.x));
 var k=plain_(paint,.40,1.);
 if(kd==20){
  let cab=r.y>-.52;let hood=step(1.03,r.y)*step(.6,rn.z);
  // paint that has stood outside for thirty years: duller on top, and mud thrown up by the wheels, dried on the lower half in splashes
  let dn=fb2(r.yz*vec2f(1.7,3.4)+f32(ci)*7.);let up_=smoothstep(.98,.46,r.z);let sp=fb2(r.yz*vec2f(9.,13.)+f32(ci)*3.);let fine=vn2(r.yz*vec2f(70.,80.));let wh=smoothstep(1.02,.40,wd+.22*smoothstep(-.35,.35,r.y-yw));
  let bk=smoothstep(.95,.25,yw-r.y)*smoothstep(.30,-.10,r.y-yw);var mud=smoothstep(.62,.80,sp*.62+dn*.30+up_*.30+bk*.30*up_)*up_;mud=max(mud,smoothstep(.66,.76,fb2(r.yz*vec2f(34.,42.)+7.)*.62+sp*.22+up_*.16+bk*.16)*smoothstep(1.02,.76,r.z)*.85)*mix(.6,1.,side);let dust=sat(smoothstep(1.0,.40,r.z)*(.20+.75*dn)*.85+wh*.35*side*up_+.12*fb2(r.yx*5.)*(1.-side));
  k.alb=mix(paint*(.90+.16*fb2(r.xy*3.+r.z*2.)),DIRT,dust*.32);k.alb=mix(k.alb,vec3f(.205,.155,.100)*(.75+.5*fine),mud*.80);k.rg=mix(mix(.40,.55,smoothstep(.6,.9,rn.z)),.86,max(dust*.7,mud));k.coat=(1.-.55*smoothstep(.6,.95,rn.z))*(1.-.75*dust)*(1.-mud);
  k.n+=vec3f(0.,vn2(r.yz*46.)-.5,vn2(r.zy*46.+9.)-.5)*mud*.25;
  // gaps: door, fuel flap, bonnet, the wing's seam before the door
  let yd=select(-.335,-.335+.075*sat((r.z-1.15)*1.6),r.z>1.15);var g=min(abs(r.y-.905),abs(r.y-yd));let ind=step(-.36,r.y)*step(r.y,.93)*step(.525,r.z);var door=ln(g,.0034,e)*step(.525,r.z)*step(r.z,select(1.16,1.70,r.y<.3));door=max(door,ln(r.z-.527,.0034,e)*step(yd,r.y)*step(r.y,.905));
  var gap=door*side*f32(cab);gap=max(gap,ln(ax-.742-.02*(1.-sat((r.y-1.)/1.5)),.0034,e)*hood*step(r.y,2.45));gap=max(gap,ln(r.y-1.105+.05*sq(ax/.7),.0034,e)*hood*step(ax,.76));gap=max(gap,ln(bx(r.yz,vec2f(-.80,.80),vec2f(.075,.075),.02),.0024,e)*side*step(r.x,0.)*step(r.y,-.6));
  gap=max(gap,ln(r.z-1.022,.0034,e)*step(2.44,r.y)*step(ax,.76)*step(.5,rn.y));gap*=min(1.,.0046/e+.25);
  {let dl=select(yd,.905,abs(r.y-.905)<abs(r.y-yd));let s_=r.y-dl;k.n+=vec3f(0.,exp(-sq((abs(s_)-.007)/.003))*sign(s_)*.30*(1.-smoothstep(.0015,.005,e)),0.)*side*f32(cab)*step(.525,r.z)*step(r.z,1.14);k.occ*=1.-.35*exp(-sq(s_/.012))*side*f32(cab)*step(r.z,1.14);}
  // doors and walls bulge a little and waver, as pressed steel does
  k.n+=vec3f(0.,.012*sin(r.y*5.3+r.z*3.+f32(ci)),(r.z-.72)*.55*step(r.z,1.12)+.012*sin(r.z*9.-r.y*4.))*side;
  // two ribs pressed along the bonnet
  {let hd=(ax-.40-.03*(r.y-1.))/.016;k.n+=vec3f(sx*exp(-hd*hd)*hood*step(r.y,2.40)*.24,0.,0.);}
  // slots before the windscreen, where the cab breathes in
  if(cab&&r.y>1.02&&r.y<1.11&&rn.z>.5){let v=bx(vec2f(ax,r.y),vec2f(.33,1.066-.05*sq(ax/.7)),vec2f(.20,.012),.008);let d=1.-smoothstep(-e,e,v);let sl=step(.32,abs(fract(ax/.022)-.5)*2.);k.alb=mix(k.alb,vec3f(.006),d*mix(.3,1.,sl));k.coat*=1.-d;k.occ*=1.-.7*d;}
  if(F.hurt.z>0.&&i32(F.hurt.w)==ci&&hood>.5){let h=hollow(r.xy);k.n-=vec3f(h.xy,0.);k.occ*=1.-.25*sat(h.z*14.);k.rg=min(k.rg+.13*sat(h.z*60.),.8);}
  // a stripe in two bands along the flank, faded, of a time when that was done
  {let y=r.z-.988;let b=max(1.-smoothstep(.016-e,.016+e,abs(y)),1.-smoothstep(.0045-e,.0045+e,abs(y+.029)));let on_=b*side*step(r.y,2.36)*(1.-smoothstep(.45,.75,fb2(r.yz*vec2f(14.,30.)))*.7)*(1.-mud);let tone=select(vec3f(.42,.38,.30),vec3f(.16,.035,.025),lum3(paint)>.25);k.alb=mix(k.alb,tone,on_*.80);}
  // rust where stones hit and water stands: along the sill and the lips of the wings
  {let ru=smoothstep(.60,.74,fb2(r.yz*vec2f(17.,21.)+5.)*.75+.35*smoothstep(.56,.47,r.z)+.30*smoothstep(.448,.408,wd))*side;k.alb=mix(k.alb,vec3f(.105,.040,.016)*(.6+.8*fine),ru*.8);k.coat*=1.-ru;k.rg=mix(k.rg,.85,ru);}
  {let hr=bx(r.yz,vec2f(-.165,1.040),vec2f(.082,.030),.024)+(1.-side)+step(r.y,-.5);let dp=1.-smoothstep(-.012,.005+e,hr);k.alb*=1.-.6*dp;k.occ*=1.-.6*dp;k.coat*=1.-.7*dp;let lk=1.-smoothstep(.010-e,.010+e,length(r.yz-vec2f(-.275,1.000)));k.alb=mix(k.alb,vec3f(.03),lk*side);k.f0=mix(k.f0,vec3f(.5),lk*side);}
  k.alb*=1.-.94*gap;k.coat*=1.-gap;k.occ*=1.-.8*gap;
  // what is turned in, at the lips, behind the cab and beside the tailgate, lies in the dark
  {let in_=max(1.-smoothstep(.4050,.4085,wd),step(r.y,-2.43)*step(ax,.744)*step(.6,abs(rn.x)));k.alb*=1.-.88*sat(in_);k.coat*=1.-sat(in_);k.occ*=1.-.6*sat(in_);}
  // ---------- glass: door, windscreen, the window behind
  if(cab&&r.z>1.14){let ys=1.020-(r.z-1.189)*.977-.055;var q=1.;let c_=.5;
   if(abs(rn.x)>.55){q=max(max(1.186-r.z,r.z-1.668),max(r.y-ys+.115,-.275+.075*sat((r.z-1.15)*1.6)-r.y));let vt=abs(r.y-.535+.10*(r.z-1.18))-.011;q=max(q,-vt);}
   else if(rn.y>.18&&r.y<1.06){q=max(max(1.222-r.z,r.z-1.722),ax-.772+.245*(r.z-1.19));}
   else if(rn.y<-.5&&r.y<-.35){q=bx(vec2f(ax,r.z),vec2f(0.,1.450),vec2f(.600,.205),.05);}
   k.gl=1.-smoothstep(-e,e,q);let ru=(1.-smoothstep(.020-e,.020+e,q))*(1.-k.gl);k.alb=mix(k.alb,vec3f(.011),ru);k.rg=mix(k.rg,.62,ru);k.coat*=1.-ru;}
  // ---------- the nose
  if(r.y>2.40&&r.z<1.02&&rn.y>.3){let p=vec2f(ax,r.z);let sl0=D0.xz/max(-D0.y,.15);let pan=bx(p,vec2f(0.,.860),vec2f(.788,.1275),.012);
   let gr=bx(p,vec2f(0.,.860),vec2f(.452,.106),.014);let lc=p-vec2f(.590,.860);let lm=bx(lc,vec2f(0.),vec2f(.118,.092),.016);let tc=p-vec2f(.748,.860);let ts=bx(tc,vec2f(0.),vec2f(.029,.092),.010);
   if(pan<0.){k=plain_(vec3f(.030,.029,.027),.50,.12);k.occ=.8*smoothstep(-.02,.02,.985-r.z+.02);k.alb=mix(k.alb,DIRT,.22*fb2(r.xz*vec2f(9.,14.)));}
   if(gr<0.){// the grille: broad bars of painted steel, thin ones upright between them, and the dark of the radiator behind
    let pt=.0424;let y=(r.z-.754)/pt;let v=(fract(y)-.5)*2.;let bar_=1.-smoothstep(.50-e*50.,.50+e*50.,abs(v));let xb=r.x+sl0.x*.030;let zb=r.z+sl0.y*.030;let v2=ln(fract(xb/.052)-.5,.085,e*19.);let far_=ln(fract((r.x+sl0.x*.06)/.012)-.5,.22,e*83.);let b2=ln(fract((zb-.754)/pt)-.5,.27,e*24.);
    let mid=1.-smoothstep(.0135-e,.0135+e,abs(r.z-.8602));let front=max(bar_,mid);let post=v2*(1.-front);k.alb=mix(mix(vec3f(.010)*(1.+far_)*(1.-.6*b2),vec3f(.026),post),mix(vec3f(.19,.185,.17),vec3f(.24,.235,.22),mid),front);k.alb=mix(k.alb,DIRT*.7,.35*fb2(r.xz*vec2f(16.,30.))*front);k.f0=mix(vec3f(.02),vec3f(.10),front);k.rg=.42;k.coat=.25*front;k.occ=mix(mix(.25,.5,post),mix(.65,1.,sat(v*.7+.5)),front);k.n=vec3f(0.,0.,select(clamp(v/.5,-1.,1.)*.9,0.,mid>.5))*front;}
   if(ts<0.){let ri=.82+.30*sin(r.z*560.)*(1.-smoothstep(.002,.007,e));let q=tc+sl0*vec2f(sx,1.)*.03;k=plain_(vec3f(.80,.25,.016)*ri*mix(.55,1.,smoothstep(.11,.02,length(q))),.13,.9);k.emi=vec3f(1.,.33,.025)*.022*ri;}
   if(lm<0.){// a square lamp: ribbed glass over a deep mirror with the bulb in its middle
    let rk=1.-smoothstep(.002,.008,e);let q0=vec2f(lc.x*sx,lc.y);let dp=.055*(1.-.6*sat(max(sq(lc.x/.118),sq(lc.y/.092))));let p2=q0+sl0*dp+vec2f(sin(r.x*330.)*.0045*rk,0.);let n2=normalize(vec3f(-p2.x*6.2,1.,-p2.y*7.4));let rr=reflect(D0,n2);let sk=mirror(ci,r,rr,normalize(carW(vec4f(0.,0.,0.,F.carA[ci].w),F.carC[ci].w,rr)),.14);let l2=length(p2);let cap=1.-smoothstep(.015-e,.015+e,l2);
     k=plain_(vec3f(.014),.07,1.);k.f0=vec3f(.05);k.n=vec3f(q0.x*1.1,0.,q0.y*1.6);let rib=1.-.34*rk*ln(abs(fract(r.x/.0165)-.5)-.5,.11,.09)-.20*rk*ln(lc.y-.030,.0016,e)-.20*rk*ln(lc.y+.034,.0016,e);
     k.emi=sk*.78/max(F.sunE.g,1e-3)*mix(vec3f(1.,.98,.93),vec3f(.35),cap)*rib*mix(.40,1.,smoothstep(0.,-.022,lm))+vec3f(1.,.84,.60)*(.80*exp(-l2*l2*4200.)+.065*exp(-l2*l2*600.)+.008)*pow(sat(-D0.y),5.);}
   let c2=1.-smoothstep(.0050-e,.0050+e,min(min(abs(lm),abs(ts)),abs(gr)));k.alb=mix(k.alb,vec3f(.06),c2);k.f0=mix(k.f0,vec3f(.30,.295,.28),c2);k.rg=mix(k.rg,.34,c2);k.emi*=1.-c2;k.occ=mix(k.occ,.9,c2);}
  // ---------- the tail: gaps round the gate, dust that is drawn up behind
  if(r.y<-2.47&&rn.y<-.3){let q=bx(vec2f(ax,r.z),vec2f(0.,.915),vec2f(.738,.203),.01);let c=(1.-smoothstep(.0045-e,.0045+e,abs(q)))*step(r.z,1.108);k.alb*=1.-.9*c;k.occ*=1.-.7*c;k.coat*=1.-c;let du=.30+.4*fb2(r.xz*vec2f(3.,5.));k.alb=mix(k.alb,DIRT,du*(1.-c)*smoothstep(1.2,.7,r.z)*.8);k.coat*=1.-du;}
 }else if(kd==21){
  if(wd<.2185){// steel rims, once cream: round holes, a hub of bare metal with its nuts, rust and brake dust round them
   let st_=still_(ci);let an=atan2(r.z-.354,r.y-yw);let nh=8.;let u=(fract(an*nh/6.28318)-.5)*wd*6.28318/nh;let ho=length(vec2f(u,(wd-.153)))-.0215;let hole=mix(.42*exp(-sq((wd-.153)/.020)),1.-smoothstep(-e,e,ho),st_);let du=fb2(r.yz*24.+f32(ci));
   k=plain_(mix(vec3f(.40,.375,.32),vec3f(.20,.155,.105),sat(du*1.1-.12+.35*exp(-sq((wd-.195)/.012)))),.55,.25);k.alb*=1.-.95*hole;k.occ=mix(1.,.15,hole)*mix(.55,1.,smoothstep(.183,.200,wd)+smoothstep(.185,.13,wd));
   let nu=length(vec2f((fract(an*6./6.28318)-.5)*wd*1.0472,wd-.083))-.0105;let nt=(1.-smoothstep(-e,e,nu))*st_;k.alb=mix(k.alb,vec3f(.045,.035,.028),nt+.6*exp(-sq((wd-.083)/.016))*(1.-st_));k.f0=mix(k.f0,vec3f(.30),nt);
   if(wd<.0495){k=chrome_(.34);k.alb=vec3f(.03);k.f0=vec3f(.33,.32,.30);let c=ln(wd-.036,.002,e);k.occ=1.-.5*c;}}
  else{k=tyre_(ci,r,wd,e,yw,.354,.79,.074);// lugs that reach over the shoulder
   let an=atan2(r.z-.354,r.y-yw);let lug=smoothstep(.30,.36,abs(fract(an*4.4+.25*sx)-.5))*still_(ci);let sh=smoothstep(.306,.314,wd)*step(wd,.3535);k.alb*=1.-.75*lug*sh;k.occ*=1.-.6*lug*sh;k.alb=mix(k.alb,DIRT*.62,.45*sq(fb2(r.yz*vec2f(15.,17.)+4.))*smoothstep(.40,.25,wd));}}
 else if(kd==22){// the bed: the same paint, scraped to primer and steel where things are dragged, dust and chaff on its floor
  let fl=smoothstep(.6,.9,rn.z);let q=select(r.yz,r.xy,fl>.5);let wr=smoothstep(.42,.70,fb2(vec2f(q.x*7.,q.y*1.6)+3.)*.8+.25*vn2(vec2f(q.x*90.,q.y*3.))*fl+.12*fl);let ch=smoothstep(.48,.70,fb2(r.xy*5.)*.7+.35*vn2(r.xy*vec2f(130.,60.)))*fl;
  k=plain_(mix(paint*.75,vec3f(.115,.100,.085),wr*.8),.6,.25);k.f0=mix(vec3f(.04),vec3f(.16),wr);k.alb=mix(k.alb,DIRT*.85,.35+.25*fl);k.alb=mix(k.alb,vec3f(.40,.29,.11),ch*.65*step(r.z,.80));k.coat*=1.-wr;
  let s=pickupS(ci,r,rn,.012);k.alb*=mix(.10,1.,s);k.f0*=mix(.3,1.,s);k.occ=mix(1.,.45,smoothstep(1.10,.75,r.z));if(s<.5){k.alb*=2.2;k.occ*=.8;}if(ax<.746&&r.y<-2.44&&abs(rn.x)>.6){k.alb*=.06;k.f0*=.1;k.coat=0.;}}
 else if(kd==23){k=black_();
  if(r.y<-.50&&r.y>-.54&&ax<.85&&r.z<1.1){k.alb=vec3f(.002);k.f0=vec3f(.004);k.occ=.2;return k;}
  if(r.y<-2.47&&ax<.1&&r.z>.8){k.alb=vec3f(.004);}
  if((r.z<.48&&ax<.70)||(rn.z<-.9&&r.z<.48)){k=plain_(vec3f(.030,.026,.021)*mix(.2,1.,pickupU(ci,r)),.9,0.);k.f0=vec3f(.01);k.occ=.45;}
  else if(r.z<.55&&abs(rn.y)>.6&&ax>.65){let d=fb2(r.xz*vec2f(9.,6.)+r.y);k.alb=mix(vec3f(.012),DIRT*.6,.30*d);k.rg=.8;let w=bx(vec2f(ax,r.z),vec2f(.795,.245),vec2f(.075,.016),.004);if(r.y<0.){k.alb=mix(k.alb,vec3f(.36,.35,.32)*(1.-.5*d),1.-smoothstep(-e,e,w));}k.alb*=mix(.25,1.,pickupU(ci,r));}
  else if(wd<.45&&ax<.87&&r.z<.82){k=plain_(vec3f(.028,.024,.020)*mix(.15,1.,pickupU(ci,r)),.9,0.);k.f0=vec3f(.01);k.occ=.40;}
  else if(r.y>2.53&&r.z>.67){let l=length(vec2f(ax-.255,r.z-.752));if(l<.0655){let ri=.8+.3*sin(r.x*420.)*(1.-smoothstep(.002,.008,e));k=plain_(vec3f(.42,.30,.05)*ri*mix(1.,.45,l/.066),.08,1.);k.emi=vec3f(1.,.74,.26)*(.10*exp(-l*l*1400.)+.012)*ri*pow(sat(-D0.y),3.);let c=ln(l-.0635,.003,e);k.alb=mix(k.alb,vec3f(.04),c);}}
  else if(r.y<-.64&&r.z>1.62&&r.z<1.76&&rn.y<-.6){let l=length(vec2f(r.x-.42,r.z-1.70));if(l<.0465){k=plain_(mix(vec3f(.30,.30,.28),vec3f(.10),l/.047),.10,1.);k.f0=vec3f(.12);}}
  else if(r.y>.85&&r.y<1.1&&r.z>1.17){k.alb=vec3f(.004);k.f0=vec3f(.012);}
  else{k.alb=mix(k.alb,DIRT,.02+.10*sq(fb2(r.xz*9.+r.y*7.)));k.f0=vec3f(.03);}}
 else if(kd==24){// bumpers: sheet steel, chromed once in front and painted grey behind, dull, scratched and with rust in the corners
  let rear=r.y<0.;let w=vn2(vec2f(r.x*2.1+r.y,r.z*8.));let du=fb2(vec2f(r.x*5.+r.y*5.,r.z*9.)+f32(ci));let rs=smoothstep(.62,.76,fb2(vec2f(r.x*13.+r.y*13.,r.z*24.)+2.));
  if(rear){k=plain_(vec3f(.070,.068,.064),.52,.15);k.f0=vec3f(.09);if(rn.z>.7){let t=abs(fract(vec2f(r.x+r.y,r.x-r.y)/.030)-.5);let d=smoothstep(.36,.44,max(t.x,t.y))*(1.-smoothstep(.003,.012,e));k.alb=mix(k.alb,vec3f(.17),d*.6);k.rg=.6;}
   if(ax>.60&&ax<.70&&rn.y<-.7){let q=bx(vec2f(ax,r.z),vec2f(.65,.57),vec2f(.034,.020),.006);if(q<0.){k=plain_(vec3f(.42,.012,.010),.15,.8);}}}
  else{k=chrome_(.20+.22*du);k.n=vec3f(vn2(vec2f(r.x*2.1+r.y+.2,r.z*8.))-w,0.,0.)*.35;let gv=1.-smoothstep(.022-e,.022+e,abs(r.z-.575));k.f0=mix(k.f0,vec3f(.05),gv*.9);k.alb=mix(k.alb,vec3f(.020),gv);k.rg=mix(k.rg,.6,gv);}
  k.alb=mix(k.alb,vec3f(.12,.050,.022),rs*.75);k.f0*=1.-.85*rs;k.rg=mix(k.rg,.85,rs);let mu=sat(.20+du*.6)*smoothstep(.70,.50,r.z);k.alb=mix(k.alb,DIRT,mu*.45);k.f0*=1.-.5*mu;
  if(ax<.133&&abs(r.y)>select(2.579,2.584,rear)&&abs(rn.y)>.9){k=plain_(plateC(ci,vec2f(.128+select(-r.x,r.x,rear),.603-r.z),e)*.82,.45,.6);k.alb*=1.-.75*step(.128,ax);k.alb*=1.-.35*du;k.f0=vec3f(.02);}
  if(r.y<-2.1&&r.z<.46&&ax>.5){k=plain_(vec3f(.060,.042,.030),.7,0.);k.f0=vec3f(.12);k.occ=select(1.,.1,rn.y<-.8);}}
 else if(kd==25){// lamps behind, one over the other: turn light, brake, and white for reversing
  let q=vec2f(ax-.809,r.z);let sl=D0.xz/max(D0.y,.2);let am=step(.955,r.z);let wh=step(r.z,.810);let zc=select(select(.8825,.7735,wh>.5),.9965,am>.5);let q2=vec2f(q.x,r.z-zc)+vec2f(sl.x*sx,sl.y)*.034;let near=1.-smoothstep(.002,.007,e);let g=abs(fract(vec2f(q.x,r.z)/vec2f(.0145,.0125))-.5)*2.;let rb=1.-near*.5*max(sq(g.x*g.x),sq(g.y*g.y));let bowl=mix(.35,1.,smoothstep(.09,.02,length(q2)));let l2=dot(q2,q2);
  k=plain_(mix(mix(vec3f(.28,.008,.006),vec3f(.44,.14,.009),am),vec3f(.42,.41,.38),wh)*bowl*rb,.12,1.);k.n=vec3f(sx*q.x*3.,0.,(r.z-zc)*1.5);
  k.emi=(vec3f(1.,.040,.012)*(.012*bowl+stp*(.055*bowl+.50*exp(-l2/.0013)))+vec3f(1.,.30,.12)*stp*.75*exp(-l2/.00022))*(1.-am)*(1.-wh)*rb;let d=max(ln(r.z-.955,.003,e),ln(r.z-.810,.003,e));k.alb*=1.-.85*d;k.emi*=1.-.9*d;let du=.18+.35*fb2(r.xz*vec2f(8.,6.));k.alb=mix(k.alb,DIRT,du*.5);k.coat*=1.-du;}
 else if(kd==26){// hay: pressed stalks lying across each other, each with its own light and shade
  let a=abs(rn);var p=r.xy;if(a.x>a.y&&a.x>a.z){p=r.yz;}else if(a.y>a.z){p=r.xz;}let nr=1.-smoothstep(.0015,.008,e);
  var h=0.;var h2=0.;for(var i=0;i<3;i++){let t=f32(i)*.95-.80;let d=vec2f(cos(t),sin(t));let u=vec2f(dot(p,d),dot(p,vec2f(-d.y,d.x)));let w=u+vec2f(0.,.010*vn2(u*vec2f(7.,30.)+f32(i)*5.));let s=vn2(w*vec2f(17.,330.)+f32(i)*31.);h=max(h,s*(.62+.38*vn2(u*vec2f(6.,38.)+f32(i))));h2+=s;}
  let big=fb2(p*vec2f(7.,9.));let s=mix(.62,h,nr);k=plain_(mix(vec3f(.27,.180,.068),vec3f(.66,.455,.185),smoothstep(.30,.80,s))*(.72+.55*big),.85,0.);k.alb=mix(k.alb,vec3f(.33,.285,.115),.30*smoothstep(.45,.65,fb2(p*4.+7.)));k.f0=vec3f(.03);k.n=vec3f(vn2(p*170.)-.5,vn2(p*170.+5.)-.5,vn2(p*170.+9.)-.5)*.32*nr+vec3f(vn2(p*30.)-.5,vn2(p*30.+5.)-.5,0.)*.16;
  let sn=pickupS(ci,r,rn,.045);k.occ=mix(.45,1.,smoothstep(.75,1.05,r.z))*mix(.55,1.,smoothstep(.25,.6,s));k.alb*=mix(.50,1.,sn);}
 else if(kd==27){// larch, split and grey from the weather, fresh where it was sawn
  let end=step(.8,-rn.y);let g=vn2(vec2f(r.x*160.+r.z*120.,r.y*3.));let g2=fb2(vec2f(r.x*50.-r.z*60.,r.y*2.));k=plain_(mix(vec3f(.14,.108,.078),vec3f(.40,.32,.23),g*.55+g2*.5),.85,0.);let fresh=smoothstep(-.98,-.90,r.y);k.alb=mix(k.alb,vec3f(.42,.27,.13)*(.7+.5*g),fresh);k.alb*=1.-.6*smoothstep(.60,.75,vn2(vec2f(r.x*70.+r.z*50.,r.y*1.4)+8.));
  if(end>.5){let c=vn2(r.xz*24.);k.alb=vec3f(.38,.26,.14)*(.75+.35*sin((length(fract(r.xz*9.)-.5)+c*.08)*170.)*(1.-smoothstep(.0015,.005,e)))*(.8+.3*c);}let sn=pickupS(ci,r,rn,.012);k.alb*=mix(.35,1.,sn);k.occ=.85;}
 else if(kd==28){// bare metal: mirrors, the zinc of the hoop, handles, and milk cans of dull aluminium
  k=chrome_(.22);if(ax>.93&&r.y<.72){k=chrome_(.05);k.f0=vec3f(.72,.74,.74);k.alb=vec3f(.01);}
  else if(r.y<-.52){let c=r.y<-1.6&&r.z<1.33;let u=fb2(r.xz*vec2f(8.,8.)+r.y*6.);k=chrome_(select(.46,.36+.20*u,c));k.f0=select(vec3f(.34,.34,.33),vec3f(.55,.545,.53),c)*(.75+.35*u);k.alb=mix(vec3f(.045),DIRT*.5,.35*u);
   if(c){let z=r.z-.761;k.alb=mix(vec3f(.24,.238,.23),DIRT,.22*u);k.f0*=.62;k.n=vec3f(0.,0.,.10*sin(z*260.)*(1.-smoothstep(.002,.006,e)));let b=max(ln(z-.345,.003,e),ln(z-.034,.003,e));k.occ=(1.-.45*b)*(1.-.7*ln(z-.470,.0035,e));let sn=pickupS(ci,r,rn,.012);k.f0*=mix(.45,1.,sn);k.alb*=mix(.35,1.,sn);k.occ*=mix(.55,1.,smoothstep(0.,.35,z));}}}
 else{k=plain_(vec3f(.52,.13,.020),.7,0.);k.alb*=.8+.4*sin((r.x+r.y+r.z)*900.)*(1.-smoothstep(.001,.003,e));}
 return k;}
`;
