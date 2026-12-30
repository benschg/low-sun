// The Downhill board: a stiff deck of carbon over wood that hangs between its trucks instead of standing on them, so that he rides 37 mm lower than on the longboard. That is why it has wheel cut-outs: the wheels come up higher than the deck's own underside. What it is like to ride stands in vehicles.js, how it is built up in shapes.js. Front and rear truck are the same one, turned round
// what is real about its measures: 93 cm long, 24.6 cm wide, wheels of 73 by 62 mm, an axle of 8 mm that lies 59 mm under the face of the base plate, as with milled trucks of that kind
import {Shape,frame,bent,rounded,mix,sst,blend,noise,n2} from './shapes.js';
import {rotv,spin,about,xf} from './motion.js';
const {abs,sin,cos,PI,max,min,sign,floor,hypot,atan2,sqrt}=Math;
const HALF=.465,WIDE=.123,AXLE=.340,HUB=-.045,TRACK=.088,R=.0365,THICK=.012,NECK=.051,RISE=.008,TIP=.003;
export const wheels=[[-TRACK,AXLE,HUB],[TRACK,AXLE,HUB],[-TRACK,-AXLE,HUB],[TRACK,-AXLE,HUB]],deck={c:[0,0,-.004],h:[.115,.44,.008]};
// ---------- the deck. between the trucks it lies RISE lower than at its ends, and is hollow with steep rails: so rails and ends are nearly level, and his feet stand in between as in a tub. behind his rear foot runs a low ridge along the middle, for the foot to press against
const ends=y=>sst(.243,.284,abs(y)),top=(x,y)=>{const e=ends(y);return RISE*e+(1-e)*(.0112*(max(0,abs(x)-.040)/(WIDE-.040))**1.7+.0032*Math.exp(-((x/.015)**2))*sst(-.05,-.10,y)*sst(-.245,-.20,y))+TIP*(max(0,abs(y)-.395)/.07)**2};
// how wide it is at each place along: full, narrow between the wheels, and a short tip. it is a little wider ahead of the middle than behind it
const wide=y=>{const a=abs(y),full=WIDE-.0065*((y-.03)/.25)**2,tip=.0800;return a<.31?mix(full,NECK,sst(.252,.292,a)):a<.392?NECK:mix(NECK,tip,sst(.386,.416,a))*sqrt(max(0,1-(max(0,a-.418)/(HALF-.418))**2.6))};
const edge=(()=>{const o=[],l=[];for(let i=0;i<=30;i++)l.push(.245*i/30);for(let i=1;i<=14;i++)l.push(.245+.052*i/14);for(const a of[.312,.328,.344,.360,.374])l.push(a);for(let i=0;i<=11;i++)l.push(.384+.034*i/11);for(let i=1;i<=13;i++)l.push(.418+(HALF-.418)*sin(i/13*PI/2));for(const a of l.slice(1).reverse())o.push([a>HALF-1e-6?0:wide(-a),-a]);for(const a of l)o.push([a>HALF-1e-6?0:wide(a),a]);return o})();
// ---------- what it is made of
const ROSE=[.62,.034,.056],GLOW=[.86,.26,.055],GOLD=[.86,.60,.27],ASH=[.50,.36,.20],INK=[.017,.018,.021];
// a way of straight pieces as something one can ask how far away it is. it is asked row by row, so only what lies near this row is looked at
const line=(pts,far)=>{let row=null,l=[];const s=[0];for(let i=1;i<pts.length;i++)s.push(s[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return(x,y)=>{if(y!==row){row=y;l=[];for(let i=1;i<pts.length;i++)if(min(pts[i][1],pts[i-1][1])<y+far&&max(pts[i][1],pts[i-1][1])>y-far)l.push(i)}let d=far,at=0;for(const i of l){const[a,b]=pts[i-1],[c,e]=pts[i],u=c-a,v=e-b,t=max(0,min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1))),q=hypot(x-a-u*t,y-b-v*t);if(q<d){d=q;at=s[i-1]+hypot(u,v)*t}}return[d,at/s.at(-1)]}};
const way=(l,r)=>bent(l.map(([x,y])=>[x,y,0]),r,9).map(p=>[p[0],p[1]]);
// woven carbon: bundles of threads that go over two others and under two. what lies along and what lies across throws the light another way
const weave=(x,y,p=.0046)=>{const i=floor(x/p),j=floor(y/p),along=((i+j)%4+4)%4<2,a=(along?x:y)/p,b=(along?y:x)/p,round_=sin((a-floor(a))*PI),g=.86+.28*noise((along?x:y)*2600,(along?y:x)*160+i*7);return{c:INK.map(q=>q*(along?2.3:.70)*g*(.62+.38*round_)),r:along?.46:.56,h:.00010*round_+.00004*sin((b-floor(b))*PI)}};
// the ground under the road on its underside, as a map shows it: a mountain, a shoulder of it, and small forms on both
const land=(x,y)=>1.15*Math.exp(-(((x+.030)/.105)**2+((y-.115)/.135)**2))+.80*Math.exp(-(((x-.055)/.085)**2+((y+.135)/.115)**2))+.42*n2(x*13+5,y*13+9)-.10*abs(x)/.12;
// how high it is there, and how steep to the right and ahead. reckoned once every 2.5 mm and drawn out between, which takes a tenth of the time
const relief=(()=>{const d=.0025,X=.125,Y=.47,n=102,m=378;let g=null;return(x,y)=>{if(!g){g=new Float32Array(n*m);for(let j=0;j<m;j++)for(let i=0;i<n;i++)g[j*n+i]=land(i*d-X,j*d-Y)}const a=(x+X)/d,b=(y+Y)/d,i=floor(a),j=floor(b),u=a-i,v=b-j,k=j*n+i,A=g[k],B=g[k+1],C=g[k+n],D=g[k+n+1],l=A+(B-A)*u,h=C+(D-C)*u;return[l+(h-l)*v,((B-A)*(1-v)+(D-C)*v)/d,(h-l)/d]}})();
const under=line(way([[.004,.47],[.004,.262],[-.078,.232],[.072,.168],[-.086,.112],[.070,.050],[-.080,-.012],[.082,-.070],[-.056,-.132],[.060,-.186],[-.004,-.250],[-.004,-.47]],.021),.03);
const over_=line(way([[.13,.196],[-.074,.134],[.078,.052],[-.082,-.026],[.13,-.112]],.020),.03);
const mats={
  // seen from above, the nose at the top. grip as far as his feet stand, and through it a gap in the shape of a road with hairpins; the ends are bare
  grip:{at:[.31,0,.30,1],of:[.246,.93],dot:(u,v)=>{const x=(u-.5)*.246,y=HALF-v*.93,grit=noise(u*330,v*1240),fine=noise(u*620,v*2350),end=.268-.32*abs(x),lies=sst(.0007,-.0007,abs(y)-end),w=weave(x,y);if(lies<.5)return w;
    const gap=lies*sst(.0068,.0058,over_(x,y)[0]),worn=.35*sst(.35,.8,n2(u*5+2,v*17))*(sst(.10,.2,y)*sst(.27,.24,y)+sst(-.23,-.19,y)*sst(-.06,-.10,y));let c=blend([.0135,.0135,.0145].map(q=>q*(.55+.9*grit)),[.060,.056,.050],worn*(.5+.5*fine)+.05*fine);c=blend(c,ROSE.map(q=>q*(.86+.14*fine)),gap);return{c,r:mix(.93,.55,gap),h:gap>.5?-.0004:.00030*grit+.00012*fine}}},
  // from below: the road down from the light to the evening, over a map of its mountain
  under:{at:[0,0,.30,1],of:[.246,.93],dot:(u,v)=>{const x=(u-.5)*.246,y=HALF-v*.93,w=weave(x,y),N=13,[f_,fx,fy]=relief(x,y),f=f_*N,k=Math.round(f),off=abs(f-k)/max(20,N*hypot(fx,fy)),main=((k%4)+4)%4===0,in_=sst(.285,.262,abs(y)),lay=in_*sst(main?.00105:.0007,main?.0004:.0002,off)*(main?.80:.48);
    const[d,t]=under(x,y),warm=t<.5?blend(GOLD,GLOW,sst(.08,.46,t)):blend(GLOW,ROSE,sst(.46,.86,t)),halo=sst(.0098,.0086,d),road=sst(.0066,.0056,d),mid=sst(.0010,.0005,d)*((t*46)%1<.55?1:0);let c=blend(w.c,[.52,.46,.38],lay);c=blend(c,INK.map(q=>q*.5),halo);c=blend(c,warm,road);c=blend(c,INK,mid*.85);return{c,r:mix(w.r,.30,max(road,halo)),h:w.h*(1-halo)}}},
  // seen from the side: a skin of carbon above and below, between them the wood, its layers one light and one dark
  ply:{at:[.62,0,.38,.045],of:[1.9,.012],dot:(u,v)=>{const g=.84+.28*noise(u*300,v*30),k=floor((v-.16)/.136);return v<.16||v>.84?{c:INK.map(q=>q*(.9+.5*noise(u*600,3))),r:.30}:{c:(k%2?[.27,.165,.080]:ASH).map(q=>q*g),r:.42,h:-.0001*sst(.42,.5,abs(((v-.16)/.136)%1-.5))}}},
  // a wheel: round it goes u, from its inner side over the tread to the outer one goes v. cast, so it is lighter where it is thin. the tread is ground, and grey from the road
  wheel:{at:[.62,.06,.38,.26],of:[.229,.098],dot:(u,v)=>{const lip=sst(.09,.20,v)*sst(.33,.21,v)+sst(.91,.80,v)*sst(.67,.79,v),road=sst(.215,.245,v)*sst(.785,.755,v),d=n2(u*16,v*90),dirt=road*(.10+.26*d),a=v-.87,ring=sst(.0085,.0060,abs(a))*((u*24)%1<.62?1:0)*((u*3)%1<.75?1:0);let c=blend(ROSE.map(q=>q*.80),[.80,.090,.100],lip*.75);c=blend(c,[.19,.155,.145],dirt);c=blend(c,[.80,.70,.52],ring*.9);return{c,r:mix(.26,.58,road),h:road*(.00003*noise(u*400,v*3)+.00006*d)}}},
  core:{at:[.62,.33,.18,.05],of:[.10,.012],dot:(u,v)=>({c:[.60,.52,.39].map(q=>q*(.88+.2*noise(u*50,v*4))),r:.40})},
  // milled out of the full: fine marks of the tool
  milled:{at:[.62,.39,.18,.18],of:[.10,.10],dot:(u,v)=>{const g=noise(u*3,v*260),a=n2(u*9,v*9);return{c:[.60,.605,.62].map(q=>q*(.86+.14*g+.10*a)),m:1,r:.23+.10*g+.05*a,h:.000010*g}}},
  // the same dyed dark in a bath, its edges cut bright after that (milled)
  dark:{at:[.81,.39,.19,.18],of:[.10,.10],dot:(u,v)=>{const g=noise(u*3,v*240);return{c:[.040,.041,.046].map(q=>q*(.8+.35*g)),m:.55,r:.34+.10*g}}},
  steel:{at:[.81,.33,.19,.05],of:[.05,.02],dot:(u,v)=>{const g=noise(u*9,v*90);return{c:[.50,.50,.51].map(q=>q*(.82+.2*g)),m:1,r:.25+.10*g}}},
  rubber:{at:[.62,.58,.18,.05],of:[.09,.02],dot:(u,v)=>({c:GLOW.map(q=>q*(.80+.16*noise(u*20,v*9))),r:.36})},
  black:{at:[.81,.58,.19,.05],of:[.05,.05],dot:(u,v)=>({c:[.014,.014,.016],r:.55,h:.0001*noise(u*60,v*60)})}};
// ---------- the trucks. the base plate lies on the deck and reaches down through it, with the bolt all hangs on and the socket for the arm of the hanger. s: 1 in front, -1 behind. y counts outward from the axle
const RING=[.0225,-.0310],AWAY=[.640,-.768];   // where the ring of the hanger is, and which way the bolt goes that holds it: outward and down
const truck=(S,s)=>{const Y=y=>s*(AXLE+y),p=(y,z,x=0)=>[x,Y(y),z],f=s>0?'f':'b',pair=[['wheel_'+f+'l',.5],['wheel_'+f+'r',.5]],on=t=>p(RING[0]+AWAY[0]*t,RING[1]+AWAY[1]*t),d=[0,s*AWAY[0],AWAY[1]],F=frame(on(0),d,[1,0,0]);
  // cut out of a thick plate: an outline seen from the side, w wide to both sides
  const slab=(mat,l,w,o={})=>S.plate(frame([-w,0,0],[1,0,0],[0,1,0]),l.map(([y,z])=>[Y(y),z]),2*w,{mat,b:.0010,...o});
  S.on('deck');const flat=RISE;S.plate(frame(p(0,flat)),rounded(.0345,.0525,.011,5),.0060,{mat:'dark',side:'milled',under:'dark',b:.0013});
  // a pocket in it, so that one looks at the head of the bolt
  S.plate(frame(p(0,flat+.0058)),rounded(.0165,.0215,.006,4),.0006,{mat:'black',b:.0002});S.lathe(frame(p(.002,flat+.0062)),[{mat:'steel',l:[[0,0],[.0085,0],[.0085,.0012],[.0072,.0022],[0,.0022]]}],{n:6,flat:true});
  for(const x of[-.0245,.0245])for(const y of[-.0405,.0405]){S.lathe(frame(p(y,flat+.0056,x)),[{mat:'steel',l:[[0,0],[.0052,0],[.0052,.0009],[.0043,.0014],[.0026,.0014],[.0022,.0004],[0,.0004]]}],{n:12});const u=flat-THICK;S.lathe(frame(p(y,u+.0008,x),[0,0,-1]),[{mat:'steel',l:[[0,0],[.0052,0],[.0052,.0046],[.0044,.0054],[0,.0054]]}],{n:6,flat:true}).lathe(frame(p(y,u-.004,x),[0,0,-1]),[{mat:'steel',l:[[0,0],[.0024,0],[.0024,.0034],[0,.0038]]}],{n:8})}
  // the gap round it where it comes out of the deck, and the block itself: outside the seat of the bushing, inside the socket
  S.plate(frame(p(-.001,flat-THICK-.0004)),rounded(.0275,.0465,.006,4),.0010,{mat:'black',b:.0003});
  const at0=on(-.0180),t=[.768,.640],q=k=>[RING[0]-AWAY[0]*.0180+t[0]*k,RING[1]-AWAY[1]*.0180+t[1]*k];
  slab('dark',[[-.0435,.006],[-.0435,-.0085],[-.0370,-.0175],[-.0215,-.0175],[-.0150,-.0105],[-.0065,-.0135],q(-.0150),q(.0155),[.0340,-.0020],[.0385,.006]],.0215,{side:'dark'});
  S.lathe(frame(p(-.0285,-.0128),[0,s*.62,-.78]),[{mat:'milled',l:[[0,-.004],[.0112,-.004],[.0112,.0052],[.0100,.0064],[0,.0064]]}],{n:20});
  // two thick bushings with the ring between them. the upper one is pressed as he leans: its one end goes with the deck, the other with the hanger. everything beyond it belongs to the axle, which stays level with the road
  const give=x=>{const k=min(1,max(0,((x[1]-at0[1])*d[1]+(x[2]-at0[2])*d[2])/.0145));return[['deck',1-k],[pair[0][0],k/2],[pair[1][0],k/2]]};
  S.on(give).lathe(F,[{mat:'rubber',l:[[0,-.0182],[.0136,-.0182],[.0146,-.0168],[.0150,-.0110],[.0146,-.0050],[.0136,-.0036],[0,-.0036]]}],{n:24});
  S.on(()=>pair).lathe(F,[{mat:'milled',l:[[0,-.0040],[.0166,-.0040],[.0176,-.0030],[.0176,.0030],[.0166,.0040],[0,.0040]]}],{n:26}).lathe(F,[{mat:'rubber',l:[[0,.0036],[.0136,.0036],[.0146,.0050],[.0148,.0100],[.0138,.0150],[0,.0150]]}],{n:24}).lathe(F,[{mat:'steel',l:[[0,.0146],[.0140,.0146],[.0140,.0166],[.0128,.0172],[0,.0172]]}],{n:22}).lathe(F,[{mat:'steel',l:[[0,.0168],[.0078,.0168],[.0078,.0225],[.0066,.0238],[0,.0238]]}],{n:6,flat:true}).lathe(F,[{mat:'steel',l:[[0,.022],[.0046,.022],[.0046,.0262],[.0038,.0270],[0,.0270]]}],{n:10});
  // the hanger: a bar with flat faces, slimmer toward the wheels, a web to the ring and an arm to the socket
  const X=frame(p(0,HUB),[1,0,0],[0,cos(PI/8),sin(PI/8)]),half=[[.0088,.0745],[.0088,.0640],[.0102,.0610],[.0132,.0260],[.0140,.0200]];S.lathe(X,[{mat:'milled',l:[[0,-.0745],...half.map(([r,x])=>[r,-x])]},{mat:'milled',l:[half.at(-1),half.at(-1)].map(([r,x],i)=>[r,i?x:-x])},{mat:'milled',l:[...half.reverse(),[0,.0745]]}],{n:8,flat:true});
  slab('milled',[[-.0105,-.0530],[-.0110,-.0420],[-.0050,-.0325],[.0085,-.0290],q(-.0040).map((x,i)=>x+AWAY[i]*.0150),[.0300,-.0300],[.0265,-.0375],[.0130,-.0490],[.0060,-.0560]],.0125);
  S.tube('milled',[p(-.004,-.0420),p(-.0165,-.0270),p(-.0285,-.0130)],t=>mix(.0096,.0062,t),{n:14});
  for(const x of[-.0126,.0126])S.lathe(frame(p(.0010,-.0445,x),[sign(x),0,0]),[{mat:'black',l:[[0,-.001],[.0050,-.001],[.0050,.0003],[0,.0003]]}],{n:16});
  // the axle in it, and what holds the wheels
  for(const o of[-1,1]){const W=frame(p(0,HUB),[o,0,0],[0,0,1]);S.lathe(W,[{mat:'steel',l:[[0,.070],[.0040,.070],[.0040,.1140],[.0032,.1150],[0,.1150]]}],{n:12}).lathe(W,[{mat:'steel',l:[[0,.0742],[.0066,.0742],[.0066,.0765],[0,.0765]]}],{n:14}).lathe(W,[{mat:'steel',l:[[0,.1020],[.0066,.1020],[.0066,.1032],[0,.1032]]}],{n:14}).lathe(W,[{mat:'steel',l:[[0,.1030],[.0074,.1030],[.0074,.1085],[.0060,.1100],[0,.1100]]}],{n:6,flat:true})}};
export const shape=()=>{const S=new Shape(mats,1024);S.on('deck').deck(edge,top,()=>THICK,{mat:'grip',side:'ply',under:'under',nx:20,e:.0036});truck(S,1);truck(S,-1);
  wheels.forEach((c,i)=>{const o=sign(c[0]),W=frame(c,[o,0,0],[0,0,1]);S.on(['wheel_fl','wheel_fr','wheel_bl','wheel_br'][i]);
    // the lips stand out square. from the inner side the end of the hanger goes into it as far as the bearing
    S.lathe(W,[{mat:'wheel',v:[.02,.20],l:[[.0165,-.0120],[.0200,-.0165],[.0290,-.0285],[.0318,-.0306],[.0342,-.0310]]},{mat:'wheel',v:[.20,.80],l:[[.0342,-.0310],[.0358,-.0302],[R,-.0288],[R,-.0145],[R,0],[R,.0145],[R,.0288],[.0358,.0302],[.0342,.0310]]},{mat:'wheel',v:[.80,.98],l:[[.0342,.0310],[.0318,.0306],[.0290,.0285],[.0205,.0190],[.0182,.0172]]},{mat:'core',l:[[.0182,.0172],[.0172,.0172],[.0160,.0150],[.0114,.0150]]},{mat:'steel',l:[[.0114,.0150],[.0112,.0134]]},{mat:'black',l:[[.0112,.0134],[.0062,.0134]]},{mat:'steel',l:[[.0062,.0134],[.0062,.0140],[.0040,.0140],[.0040,-.0110],[.0062,-.0110]]},{mat:'black',l:[[.0062,-.0110],[.0114,-.0110]]},{mat:'core',l:[[.0114,-.0110],[.0114,-.0120],[.0165,-.0120]]}],{n:40})});
  return S.done()};
// ---------- as he leans, the axles turn into the bend: the one in front the way it goes, the one behind against it. that is what steers such a board. Q: the finished pose. how far follows from how the deck lies over its wheels
const TURNS=[.60,.40];export const move=(fig,Q)=>{const D=Q[fig.deck];['fl fr','bl br'].forEach((k,i)=>{const[a,b]=k.split(' ').map(n=>fig.bone('wheel_'+n)),q=Q[a],X=rotv(D,[1,0,0]),roll=Math.asin(max(-1,min(1,-X[2]))),g=max(-.26,min(.26,roll*TURNS[i]*(i?1:-1)));if(abs(g)<1e-5)return;const m=[0,1,2].map(j=>(xf(Q[a],wheels[i*2])[j]+xf(Q[b],wheels[i*2+1])[j])/2),R=spin([0,0,1],g);about(Q[a],R,m,m);about(Q[b],R,m,m)})};
// ---------- at the end of a ride he steps off as he does from the longboard. but he stands lower here, so his legs are nearly straight on a steep road, and there one sees each jerk of a foot in the knee: a foot that leaves the tilted deck comes level bit by bit, not all at once
export const ending=Rest=>class extends Rest{walk(){for(const s of this.steps){const f=this.feet[s.f];if(!s.from&&this.q>=s.t0&&f.on===1)f.n=this.n}super.walk();for(const s of this.steps)if(s.deck&&s.from){const f=this.feet[s.f],k=sst(0,.9,f.way),[x,y,z]=s.n0||[0,0,1],l=hypot(x*(1-k),y*(1-k),mix(z,1,k));f.n=[x*(1-k)/l,y*(1-k)/l,mix(z,1,k)/l]}}};
