// Freeskates: two small plates of aluminium, one under each foot, and under each of them two wheels one behind the other. Nothing joins them. What they are like to ride stands in vehicles.js, how such a thing is built up in shapes.js
// The measures are those of real ones: a plate of 187 by 148 mm, 96 mm over the road, wheels of 72 by 43 mm, 104 mm from axle to axle, the wheels held between two cheeks. The foot stands across, its middle on the middle of the plate. The line of the wheels does not run square to the foot but SKEW degrees off it, on the left one the other way than on the right: so both roll straight down the road while the toes of the front foot point a little ahead and those of the rear one a little back
// ---------- which bones, and what lies where
// The plate of the left foot hangs on wheel_fl with its front wheel, its rear wheel on wheel_bl. The right one on wheel_fr and wheel_br. So they can come off his feet, in a fall or into his hand; as long as he stands on them move() below lets them go wherever the soles go, and the two bones of one plate always turn together. At rest they lie under the feet of the resting figure (left foot at x .199, toes to -y), where the longboard would have its deck: z is counted from the bone of the deck, SOLE over it is where he stands. So one side is the mirror image of the other, which a fall of somebody goofy needs (turned in main.js)
// The bone of the deck carries nothing. It is the middle between both feet, SPAN ahead of it stands the front plate, SPAN behind it the rear one. In vehicles.js: up, hub, r as ever. half: from there to the outermost point of a wheel, wide: half a plate along the foot, axle: from there to the middle of a plate, track: 0, all four wheels run in one line, shift: as ever
import {Shape,frame,bent,mix,sst,blend,noise,n2} from './shapes.js';
import {POSES,STAGE,LIM,frames,qaxes,bent as bends,far,over,least} from './moves.js';import {rotv,xf,qm,spin,arc,about,hinged,part,len,between} from './motion.js';import {stand as rests} from './rest.js';import {halfAt,clamp,cross,nrm,sub,add,mul,dot} from './world.js';import {Brake,bodied,KEYS} from './v-skates-brake.js';import {arms} from './v-skates-arms.js';
const {abs,sin,cos,acos,asin,atan2,PI,max,min,sign,hypot,sqrt}=Math,DEG=PI/180;
export const SKEW=12,SPAN=.22,SHIFT=.07,SOLE=.0010,UP=.0955;
const R=.036,HUB=R-UP,AXLE=.052,LONG=.0935,WIDE=.0740,WHEEL=.0215,FOOT=[.1989,-.085];
// from the frame a plate is built in (x: to his right as he rides, along the axles, y: ahead, z: up, 0,0 its middle) to where it lies at rest. o: 1 the left one, -1 the right one, which is its mirror image: what is ahead on the left one is behind on the right one
const TURN=-(90+SKEW)*DEG,lay=([x,y,z],o)=>[o*(FOOT[0]+x*cos(TURN)-y*sin(TURN)),FOOT[1]+x*sin(TURN)+y*cos(TURN),z];
// for whoever moves him or takes them into a hand, all at rest: foot: which one stands on it, bones: its front and its rear wheel, the first carries the plate too, c: its middle, where he stands, ahead: the way it rolls as he rides, toes: which way the toes point, half: how far it reaches from its middle along the toes and along the way it rolls, plate and wheels
export const PLATES=[1,-1].map(o=>({foot:o>0?'foot_l':'foot_r',bones:o>0?['wheel_fl','wheel_bl']:['wheel_fr','wheel_br'],c:lay([0,0,SOLE],o),ahead:[cos(SKEW*DEG),-o*sin(SKEW*DEG),0],toes:[0,-1,0],half:[LONG,WIDE,AXLE+R]}));
export const wheels=[lay([0,AXLE,HUB],1),lay([0,-AXLE,HUB],-1),lay([0,-AXLE,HUB],1),lay([0,AXLE,HUB],-1)];
// half of a wheel cut through, from the rubber's inner edge to the tread: [how far from the axle, how far to the side]
const TREAD=[[.0222,.0182],[.0250,.0205],[.0285,WHEEL],[.0318,.0210],[.0342,.0185],[.0354,.0145],[.0359,.0085]];
// how high the lowest point of wheel i is when its bone is turned as q, along n (up, or square to the road). a tilted wheel stands on its shoulder: the middle of the sole is then 96.5 mm over the road when flat, 97 at 10 degrees, 95 at 20, 91 at 30. at 30 the shoe still has 21 mm of room, at 38 it touches
export const lowest=(q,i,n=[0,0,1])=>{const p=PLATES[i&1],a=rotv(q,[p.ahead[1],-p.ahead[0],0]),c=xf(q,wheels[i]),s=abs(a[0]*n[0]+a[1]*n[1]+a[2]*n[2]),k=sqrt(max(0,1-s*s));return c[0]*n[0]+c[1]*n[1]+c[2]*n[2]-TREAD.reduce((m,[r,x])=>max(m,r*k+x*s),R*k)};
// there is no deck whose shade would lie on the road between his feet. what darkens the ground under a plate are its four wheels and the shoe on it (light.js)
export const deck={c:[0,0,0],h:[0,0,0]};
// where the balls of his feet stand, and which way the toes point, as moves.js wants them (front, rear), so that the middle of each plate is in the line of the ride, SPAN ahead and behind
const BALL=.0652,OFF=.0042,stand=(s,a)=>[BALL*sin(a*DEG)+s*OFF*cos(a*DEG),s*SPAN+SHIFT+BALL*cos(a*DEG)-s*OFF*sin(a*DEG),a,0];
// the same for a plate that stands anywhere: its middle at x, y from the middle between both, rolling a degrees clockwise from straight ahead, its toes d degrees down
const foot=(i,x,y,a,d)=>{const s=i?-1:1,t=(a+90-s*SKEW)*DEG;return[x+BALL*sin(t)+s*OFF*cos(t),y+SHIFT+BALL*cos(t)-s*OFF*sin(t),t/DEG,d]};
export const FEET={front:stand(1,90-SKEW),rear:stand(-1,90+SKEW)};
// ---------- what it is made of
const ORANGE=[.86,.215,.022],MINT=[.24,.62,.48],CREAM=[.74,.66,.50],ALU=[.66,.65,.63],GRIT=[.030,.029,.030];
const edgeOf=(x,y)=>(abs(x)**3.2+abs(y)**3.2)**(1/3.2);   // 1 on the outline of a plate, 0 in its middle
const mill=(u,v)=>.90+.12*noise(u*3,v*330)+.08*noise(u*40,v*40);   // the fine lines of the cutter
// the ridges on it, the nearest first: [how far across, how high], in millimetres from its middle, toes up
const RIDGES=[[[-80,-34],[-52,-20],[-38,-27],[-9,-9],[6,-19],[20,-14],[44,-31],[80,-22]],[[-80,-8],[-58,3],[-40,-9],[-22,4],[2,-8],[30,13],[47,-1],[58,4],[80,-14]],[[-80,16],[-61,8],[-34,29],[-21,17],[-12,21],[12,5],[27,17],[43,9],[62,27],[80,12]]].map(l=>l.map(p=>p.map(x=>x*.001))),high=(l,x)=>{let i=1;while(i<l.length-1&&l[i][0]<x)i++;return mix(l[i-1][1],l[i][1],(x-l[i-1][0])/(l[i][0]-l[i-1][0]))};
const mats={
  // a plate from above, the toes at the top: grit only as wide as a shoe. what shows of the plate beside it, from behind and from above, is bare. on the grit the last light over three ridges
  grip:{at:[0,0,.40,.52],of:[2*WIDE,2*LONG],dot:(u,v)=>{const x=u*2-1,y=v*2-1,e=edgeOf(x*WIDE/.0632,y*LONG/.0890),rim=sst(.990,1,e);if(rim>.5)return{c:ORANGE.map(q=>q*mill(u,v)),m:.12,r:.36,h:.0006};
    const g=noise(u*430,v*560),f=noise(u*190+5,v*250),worn=n2(u*6,v*8)*sst(.95,.2,e),X=x*WIDE,Y=-y*LONG,k=RIDGES.findIndex(l=>Y<high(l,X)),d=hypot(X-.006,Y-.021);
    let c=(k<0?d<.030?ORANGE:GRIT:[GRIT,[.040,.115,.105],[.115,.29,.245]][k]).map(q=>q*(.70+.6*g));if(k>=0&&high(RIDGES[k],X)-Y<.0011)c=blend(c,CREAM,.62);if(k<0&&d>=.030)c=GRIT.map(q=>q*(.75+1.8*g*f));
    return{c:c.map(q=>q*(.82+.36*g)+.022*worn),r:.90,h:.00022*g+.00012*f}}},
  // and from below: pockets milled into it, so that it is light
  under:{at:[.41,0,.40,.52],of:[2*WIDE,2*LONG],dot:(u,v)=>{const x=(u*2-1)*WIDE,y=(v*2-1)*LONG,e=edgeOf(u*2-1,v*2-1),a=abs(x),b=abs(y),rib=min(abs(a*1.02-b*.98+.006)*.72,abs(b-.045)+(a>.05?9:0)),in_=sst(.90,.87,e)*sst(.0024,.0036,rib)*(a<.034&&b<.041?0:1);return{c:ORANGE.map(q=>q*mill(v,u)*mix(1,.74,in_)),m:.12,r:mix(.34,.50,in_),h:-.0016*in_}}},
  // its edge, from the lower side (v 1) to the upper one: turned bright where it was broken
  edge:{at:[0,.54,1,.04],of:[.52,.012],dot:(u,v)=>{const b=max(sst(.80,.90,v),sst(.24,.14,v));return{c:blend(ORANGE,ALU,.85*b).map(q=>q*mill(v*.1,u*2)),m:mix(.12,.70,b),r:mix(.34,.26,b)}}},
  // the cheeks and all between the wheels, blasted and left as it is
  alloy:{at:[0,.60,.30,.26],of:[.13,.07],dot:(u,v)=>{const g=n2(u*70,v*40);return{c:ALU.map(q=>q*(.80+.24*g)),m:.42,r:.40+.14*g,h:.00006*g}}},
  // the outer side of a cheek: a pocket in each arm, as deep as a fingernail is thick
  cheek:{at:[.31,.87,.42,.12],of:[2*(AXLE+.0112),.0587],dot:(u,v)=>{const x=abs(u*2-1)*(AXLE+.0112),z=-.0120-v*.0587,g=n2(u*70,v*40),[a,b]=[[.0205,-.0245],[.0405,-.0470]],q=min(1,max(0,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2))),d=hypot(x-mix(a[0],b[0],q),z-mix(a[1],b[1],q))-mix(.0058,.0036,q),in_=sst(.0006,-.0006,d);return{c:ALU.map(k=>k*(.80+.24*g)*mix(1,.62,in_)),m:.42,r:.40+.14*g,h:.00006*g-.0011*in_}}},
  // a wheel, once round it goes u, from its inner side over the tread to the outer one goes v. grey from the road in the middle, a ring printed on both sides, nothing on it that would tell whether it turns
  wheel:{at:[.31,.60,.42,.25],of:[.226,.080],dot:(u,v)=>{const s=abs(v-.5),d=.6*noise(u*190,v*66)+.4*noise(u*14,v*150),road=sst(.27,.06,s+.05*(noise(u*90,v*9)-.5)),ring=sst(.335,.341,s)*sst(.366,.360,s);let c=MINT.map(q=>q*(.97+.05*d));c=blend(c,[.20,.205,.18],road*(.30+.42*d));c=blend(c,CREAM,ring*.9);return{c,r:mix(.36,.60,road),h:.00006*d*road}}},
  // what carries the rubber inside
  core:{at:[.74,.60,.12,.12],of:[.14,.012],dot:(u,v)=>({c:CREAM.map(q=>q*(.86+.10*noise(u*60,v*6))),r:.42})},
  steel:{at:[.74,.73,.12,.08],of:[.05,.02],dot:(u,v)=>{const g=noise(u*9,v*90);return{c:[.70,.70,.69].map(q=>q*(.84+.2*g)),m:.62,r:.26+.10*g}}},
  black:{at:[.87,.60,.12,.12],of:[.05,.05],dot:(u,v)=>({c:[.020,.020,.022],r:.55,h:.00006*noise(u*60,v*60)})}};
// ---------- its shape
// where a line from p touches a circle round c. o: on which side
const touch=(p,c,r,o)=>atan2(p[1]-c[1],p[0]-c[0])+o*acos(r/hypot(p[0]-c[0],p[1]-c[1])),arcOf=(c,r,a,b,k)=>Array.from({length:k+1},(_,i)=>{const t=mix(a,b,i/k);return[c[0]+r*cos(t),c[1]+r*sin(t)]}),both=l=>[...l,...l.map(([x,y])=>[-x,y]).reverse()],corner=(a,b,c,r,k)=>bent([a,b,c].map(p=>[...p,0]),r,k).slice(1,-1);
// a cheek, seen from the side: from under the plate an arm goes down to each axle and round it. BOSS: how much there is round the bolt
const BOSS=.0112,cheek=(()=>{const c=[AXLE,HUB],a=[.0350,-.0120],b=[.0110,-.0455],t=touch(a,c,BOSS,-1),u=touch(b,c,BOSS,1),l=[...corner([0,a[1]],a,[c[0]+BOSS*cos(t),c[1]+BOSS*sin(t)],.004,3),...arcOf(c,BOSS,t,u-2*PI,14),...corner([c[0]+BOSS*cos(u),c[1]+BOSS*sin(u)],b,[-b[0],b[1]],.009,4)];return both(l)})();
// the piece between the wheels follows them round at CLEAR from their tread
const CLEAR=.0045,web=(()=>{const r=R+CLEAR,at=z=>atan2(z-HUB,-sqrt(r*r-(z-HUB)**2)),l=[[.0335,-.0120],[.0325,-.0215],...arcOf([AXLE,HUB],r,at(-.0265),at(-.0420),7),[.0118,-.0440],[.0070,-.0452]];return both(l)})();
const out=Array.from({length:61},(_,i)=>{const a=(i/60-.5)*PI;return[WIDE*abs(cos(a))**(2/3.2),sign(a)*LONG*abs(sin(a))**(2/3.2)]});
const LIP=(x,y)=>.0032*sst(.0608,.0735,abs(x)),TOP=.0004,THICK=.0084;
// one of them. first in the frame of the ride, then everything is laid where it belongs
const skate=(S,o)=>{const n=S.n,t=S.T.length,[main,other]=PLATES[o>0?0:1].bones;S.on(main);
  // the plate, its long side along the foot
  S.deck(out,(x,y)=>TOP+LIP(x,y),()=>THICK,{mat:'grip',side:'edge',under:'under',nx:28,e:.0030});for(let i=n;i<S.n;i++){const x=S.P[i*3],y=S.P[i*3+1],c=cos((90-SKEW)*DEG),s=sin((90-SKEW)*DEG);S.P[i*3]=x*c+y*s;S.P[i*3+1]=y*c-x*s}
  const low=TOP-THICK;S.box('black',[0,0,low-.0010],[.0300,.0365,.0012],{b:.0006});S.box('alloy',[0,0,low-.0044],[.0296,.0360,.0024],{b:.0009});
  // the cheeks, the piece between them, and through all of it the bolts on which the wheels turn
  for(const x of[-1,1])S.plate({...frame([x*.0246,0,0],[x,0,0],[0,1,0]),at:([a,b,c=0])=>[x*(.0246+c),x*a,b]},cheek,.0050,{mat:'cheek',side:'alloy',under:'alloy',b:.0011});
  S.plate({...frame([-.0250,0,0],[1,0,0],[0,1,0]),at:([a,b,c=0])=>[c-.0250,a,b]},web,.0500,{mat:'alloy',b:.0010});
  for(const y of[AXLE,-AXLE]){const h=frame([0,y,HUB],[1,0,0],[0,0,1]),k=frame([0,y,HUB],[-1,0,0],[0,0,1]);S.on(main);
    S.lathe(h,[{mat:'steel',l:[[0,-.0310],[.0040,-.0310],[.0040,.0300],[0,.0300]]}],{n:12});
    S.lathe(h,[{mat:'steel',l:[[0,.0290],[.0080,.0290],[.0080,.0302],[.0066,.0304],[.0066,.0335],[.0056,.0345],[.0034,.0345],[.0034,.0322],[0,.0322]]}],{n:18});
    S.lathe(k,[{mat:'steel',l:[[0,.0290],[.0080,.0290],[.0080,.0302],[0,.0302]]}],{n:18}).lathe(k,[{mat:'steel',l:[[0,.0300],[.0070,.0300],[.0070,.0345],[.0060,.0356],[0,.0356]]}],{n:6,flat:true}).lathe(k,[{mat:'steel',l:[[0,.0350],[.0040,.0350],[.0040,.0372],[.0034,.0378],[0,.0378]]}],{n:12});
    S.lathe(h,[{mat:'steel',l:[[0,-.0249],[.0062,-.0249],[.0062,.0249],[0,.0249]]}],{n:14});
    S.on(o*y>0?main:other);S.lathe(h,[{mat:'black',l:[[.0062,-.0128],[.0112,-.0128]]},{mat:'core',l:[[.0112,-.0128],[.0122,-.0150],[.0205,-.0165],[.0222,-.0182]]},{mat:'wheel',v:[.02,.98],l:[...TREAD.map(([r,x])=>[r,-x]),[R,0],...TREAD.toReversed()]},{mat:'core',l:[[.0222,.0182],[.0205,.0165],[.0122,.0150],[.0112,.0128]]},{mat:'black',l:[[.0112,.0128],[.0062,.0128],[.0062,-.0128]]}],{n:40})}
  // the four screws that hold the plate: flush with the grit, so that they do not come up into his sole
  S.on(main);for(const x of[-.020,.020])for(const y of[-.026,.026])S.lathe(frame([x,y,TOP-.001]),[{mat:'steel',l:[[0,0],[.0042,0],[.0042,.0012],[.0036,.0015],[0,.0015]]}],{n:12});
  for(let i=n;i<S.n;i++)S.P.splice(i*3,3,...lay(S.P.slice(i*3,i*3+3),o));if(o<0)for(let i=t;i<S.T.length;i+=3)[S.T[i+1],S.T[i+2]]=[S.T[i+2],S.T[i+1]]};
export const shape=()=>{const S=new Shape(mats,1024);skate(S,1);skate(S,-1);return S.done()};
// ---------- how one stands on it
// across the way he goes, the weight over the line in which all four wheels run. an ankle gives 30 degrees and both soles stay flat on their plates, so whoever wants to get lower has to go back with his hips and down with his chest. the numbers of a pose are those of moves.js
const seat={...FEET,kneeF:[.97,.24,.05],kneeR:[.97,-.16,.05],backL:[0,.10,.142,1.045],backR:[0,-.09,.150,1.02],roadL:[0,-.5,0,-60],roadR:[0,.5,0,60],board:[0,0,0,0]},as=(p,o)=>({...p,...seat,...o});
// up: knees soft, hips over the line, the chest half open to the road ahead, arms loose. STAND2, STAND3: the weight wanders
const STAND=as(POSES.STAND,{hips:[-.155,-.024,.968],pelvis:[78,22,0],chest:[57,33,0],head:[4,9,0],foreL:[.60,.70,-.22]}),STAND2=as(POSES.STAND2,{hips:[-.162,-.008,.958],pelvis:[76,24,2],chest:[54,36,3],head:[4,9,0]}),STAND3=as(POSES.STAND3,{hips:[-.150,-.034,.970],pelvis:[80,21,-2],chest:[60,32,-2],head:[4,9,0]});
// folded up: thighs level, the back nearly so, the front arm out ahead of him over the road, the other one on the small of his back, as people on skates do it. LOW2: a little of to and fro in it
const LOW=as(POSES.TUCK,{hips:[-.276,-.030,.690],pelvis:[76,31,1],chest:[45,70,3],head:[11,48,2],kneeF:[1.4,.24,.05],kneeR:[1.2,.04,.05],backR:[1,0,.108,1.12],upL:[.10,.80,-.62],foreL:[-.10,.90,-.10],palmL:[-.75,-.10,-.6],wristL:[2,4,.5],upR:[.3,-.7,.4],foreR:[-.44,-.84,-.05],palmR:[-.2,.1,1],wristR:[-8,0,.3],bladeR:[-1,0]}),LOW2={...LOW,hips:[-.272,-.022,.698],chest:[43,68,4],pelvis:[74,31,2],upL:[.14,.78,-.56]};
// between the two: the arm comes off his back first, then the legs push
const RISE=as(POSES.RISE1,{hips:[-.258,-.030,.790],pelvis:[78,30,0],chest:[48,58,1],head:[7,32,1],kneeF:[1.2,.24,.05],kneeR:[1.1,-.04,.05],upL:[.34,.62,-.64],foreL:[.12,.92,-.16],palmL:[-.6,-.15,-.7],wristL:[3,4,.46],upR:[.66,-.50,-.36],foreR:[.42,-.10,-.86],palmR:[-.5,-.1,-.7],wristR:[0,0,.4]}),RISE2=as(POSES.RISE2,{hips:[-.206,-.028,.890],pelvis:[78,26,0],chest:[53,45,0],head:[5,20,0],upL:[.56,.42,-.68],foreL:[.40,.84,-.22],upR:[.74,-.38,-.54],foreR:[.64,.20,-.56]});
// how he stands as he comes to a stop behind the line: both plates across, back up the road, in one long line from the plates to his head, his eyes on the way he goes. it is the pose of a slide on his toes without a hand, leaning back as for a slide at speed (EASE, below)
const TOE4=as(POSES.TOE4,{board:[.02,.2,87,26],front:stand(1,54),rear:stand(-1,86.5),hips:[.026,-.300,.880],pelvis:[125.6,22,22],chest:[62,46.5,60],head:[21,13.7,57],kneeF:[.838,-1.015,.1],kneeR:[.172,-.662,.1],
  upL:[.88,-.02,-.08],foreL:[.80,.36,.0],palmL:[.0,.1,-1],wristL:[-8,0,.3],upR:[.70,.24,-.56],foreR:[.52,.4,-.62],palmR:[-.3,.0,-.9],wristR:[-6,0,.32],bladeL:[0,0],bladeR:[0,0]});
const OPEN=as(POSES.WIDE,{hips:STAND.hips,pelvis:STAND.pelvis,chest:STAND.chest}),idle=[[0,LOW],[.06,LOW],[.55,LOW2],[1.04,LOW],[1.15,LOW]];
// braking is no movement that is written down here: it is made while he rides (v-skates-brake.js)
export const tracks=[idle,idle,[[0,LOW],[.2,LOW],[.51,RISE],[.83,RISE2],[1.1,STAND],[1.15,STAND],[1.76,STAND2],[2.42,STAND3],[3,STAND],[3.05,STAND],[4.02,OPEN],[5.1,OPEN]]];
export const HOW={LOW,LOW2,RISE,RISE2,STAND,STAND2,STAND3,TOE4};
// ---------- what he does with it
const mix3=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k)),UPW=[0,0,1],GRIP=STAGE.GRIP,TAU=2*PI,back_=q=>[q[0],-q[1],-q[2],-q[3]];
// free: the ride itself pulls no hand down to the road in a slide. where one lies on it, the pose he brakes in has put it there (v-skates-brake.js)
export const free=true;
// the bones of a leg for a hip at S and an ankle at W: the knee stays on the side where it was, turn degrees farther round
const knee=(Q,g,S,W,turn=0)=>{const A=xf(Q[g.th],g.S),E=xf(Q[g.th],g.E),K=xf(Q[g.ca],g.E),F=xf(Q[g.ca],g.W),n0=nrm(sub(F,A)),e0=part(sub(E,A),n0),h0=cross(n0,e0),v=sub(W,S),l=len(v),n=mul(v,1/l),D=min(l,g.A+g.B-.0015),c=clamp((g.A*g.A+D*D-g.B*g.B)/(2*g.A*D),-1,1),u=rotv(spin(n,turn*DEG),part(rotv(arc(n0,n),e0),n)),E1=add(S,add(mul(n,g.A*c),mul(u,g.A*sqrt(1-c*c))));return{A,E,K,F,h0,E1,h1:cross(n,u),W,S,l}};
const bendTo=(Q,g,S,W,turn)=>{const k=knee(Q,g,S,W,turn);about(Q[g.th],hinged(sub(k.E,k.A),k.h0,sub(k.E1,S),k.h1),k.A,S);about(Q[g.ca],hinged(sub(k.F,k.K),k.h0,sub(W,k.E1),k.h1),k.K,k.E1)};
// puts a plate, and the foot that stands on it, on the road at x, y: which way it rolls, clockwise from straight ahead, and how far it is tilted to its right, both in radians. h: how high the road is there. all four wheels are on the road afterwards
const under=(q,i,h)=>min(lowest(q,i),lowest(q,i+2))-h,place=(F,i,[x,y],yaw,tilt,h=0)=>{const p=PLATES[i],q=qm(spin([sin(yaw),cos(yaw),0],tilt),spin(UPW,PI-yaw-(90-(i?-1:1)*SKEW)*DEG)),m=rotv(q,[p.c[0],p.c[1],-UP]),P=[q[0],q[1],q[2],q[3],x-m[0],y-m[1],h-m[2]];P[6]-=under(P,i,h);const g=rotv(q,[0,0,GRIP]);for(let k=0;k<4;k++)F[k]=q[k];for(let k=0;k<3;k++)F[4+k]=P[4+k]+g[k]};
// how high the road is under the middle of a plate that rolls that way. where the paving ends the grass lies about 3 cm lower, and a plate half over that edge stands on what is higher
const under_=(high,x,y,yaw)=>{const a=high(x+AXLE*sin(yaw),y+AXLE*cos(yaw)),b=high(x-AXLE*sin(yaw),y-AXLE*cos(yaw));return abs(a-b)>.015?max(a,b):(a+b)/2};
// and how it stands: where it touches the road, which way it rolls, how far it is tilted
const reads=(F,i)=>{const p=PLATES[i],a=rotv(F,p.ahead),u=rotv(F,UPW),yaw=atan2(a[0],a[1]);return{at:xf(F,[p.c[0],p.c[1],-UP-GRIP]),yaw,tilt:asin(clamp(u[0]*cos(yaw)-u[1]*sin(yaw),-1,1))}};
// a punch. he stands across, and the arm that is on that side strikes: to his right the rear one, for the front one would go across his face or into his side, to his left the front one. in a slide on his toes his chest looks to the right and back already, and there it is the front one either way. toe: how far he is in that
// deep: how far he is down on the road in a slide. on his toes the right hand carries him there, so it is always the left one that strikes. on his heels each strikes to its own side, and the right one leaves the road for it (fist in v-skates-brake.js). hips and chest have no room to go along: most of what live() in motion.js does with them is taken away again
// he begins it more softly than on a longboard (soft: when it is what it would be there), because hips and chest have to go along: the shoulder that strikes comes ahead with the fist, and nothing is thrown back before it. up: how upright his chest is
const FLING=.10,BEGIN=.36,TURNS=[.80,.35],soft=t=>t<BEGIN?BEGIN*(t/BEGIN)**1.39:t,late=j=>{const d=max(0,j.t-max(.24,j.q?.off??1));return min(1,j.t+.8*d*d/(d+.1))},strikes=(j,toe,yaw,up,deep=0)=>{if(!j)return[0,0,null];const o=j.o,q=j.q;if(deep>.5&&q)q.arm??=o>0&&toe<.5?1:0;if(o>0&&q){q.arm??=toe>.5?0:1;q.yaw??=yaw;if(abs(yaw-q.yaw)>.06)q.off??=j.t}const l=late(j),t=soft(l),go=sst(.14,.34,t)*(1-sst(.50,.86,t)),k=(o>0?1-toe:1)*(1-deep),b=sst(0,.13,t)*(1-sst(.14,.26,t)),turn=o*(go*.55-b*.30)*mix(.15,1,sst(.1,.8,up)),w=.8*deep;return[k*(TURNS[o>0?1:0]*sst(0,.38,l)*(1-sst(.50,1,l))+turn),-.09*o*k*go,deep?{d:[-w*o*(.15*go-.04*b),0,0],hip:[0,-w*o*.05*go,w*turn*.35],body:[-w*.05*go,-w*o*.22*go,w*turn]}:null]};
// ---------- how he gains speed
// The feet draw waves against each other: one goes out to the right while the other goes out to the left, their tracks cross, part and cross again like a braid of two strands, and one foot stays the front one all the time. He pulls the feet to the middle with force, and that is what drives him (pump.js). Hips, chest and arms work along: hips highest as the feet cross, the chest turns against them, the arms hang and swing, past his thighs while the feet are apart, out to both sides as they cross.
// WAVE: each line goes round with the wave: [its middle, sin, cos, sin and cos of twice as fast]. it begins where the feet cross, the front one on its way to the right. metres and degrees, as seen from behind
export const WAVE={
  right:[[-.012,.372,-.010,0,0],[.022,-.400,-.043,0,0]],  // how far to the right the front and the rear plate are
  lead:[.315,0,.040,-.035,.078],  // how far the front one is ahead of the rear one: more where they cross, so that they pass each other
  tilt:[[3.7,-19.3,-6.1,-1.6,0],[1.6,17.4,6.8,-1,0]],  // how far each is tilted to its right: the edges toward the middle are down, most of all as he is widest
  hip:[[-.092,-.030,-.047,0,0],[.072,0,0,0,0],[.937,.013,0,-.009,.021]],  // the middle between his hips: right, ahead, over the road. the middle between his feet lies SHIFT ahead of where that is counted from
  knee:[[.6,0,1,0,.6],[2.6,4,.8,0,.7]],turn:.6,  // how far each knee is turned farther round than it would be by itself. turn: how much of the way its foot turns a knee goes with it, or the ankle would have to do all of it
  pelvis:[84,9,0,0,0],chest:[74,0,17,0,2],head:[27,0,6,0,0],  // which way they face, clockwise from straight ahead
  arm:[[[-.05,-.12,.39,0,0],[.02,0,0,.02,-.08],[-.46,.03,.03,0,.05]],[[-.08,0,-.47,0,0],[-.27,.04,-.05,0,.05],[-.43,-.03,.02,0,.07]]],  // from the shoulder to the hand: right, ahead, up. only the direction counts
  elbow:[[26,0,6,0,0],[18,0,-6,0,0]]},  // how far they are bent
  UPRIGHT={hip:[-.150,-.018,.939],pelvis:78,chest:57,head:4,tip:14,bow:10,back:[7,11]},  // what the pose has that he rides in (STAND), and by how much hips and chest are more upright. back: and how far they come back from leaning down the road, hips and chest: his head stays over the middle between his feet
  at=([m,a,b,c,d],t,k=1)=>m+k*(a*sin(t)+b*cos(t)+c*sin(2*t)+d*cos(2*t)),slope=([,a,b,c,d],t)=>a*cos(t)-b*sin(t)+2*c*cos(2*t)-2*d*sin(2*t);
// HANGS: how far his chest hangs over his toes, and which way as he turns it as in UPRIGHT, degrees. as it turns with the wave it goes on hanging that way, or his head would swing back and forth: leans gives what that takes, to the right and ahead
const HANGS=[30*DEG,65*DEG],leans=y=>[HANGS[0]*(sin(HANGS[1]+y)-sin(HANGS[1])),HANGS[0]*(cos(HANGS[1]+y)-cos(HANGS[1]))];
// how wide it is drawn, and that it gets narrower in a bend, along the edge of the paving and at a walk, is reckoned in pump.js. LEAN: how much of the lean into a bend a plate takes part in. MORE: feet, below
const LEAN=.72,MORE=5;
// ---------- how his feet go while he only rolls
// Nothing joins them, so each has a place of its own on the road, a tilt of its own and a spring of its own (Leg), and Legs says where the two want to go. Measured from people on such plates: the rear foot goes the same bend as the front one, but later and wider. so as he comes out of a bend it stands far out on the outer side, legs apart; only when he leans into the next one already do the feet close and pass each other in one line, and then it slides out to the other side. it is always the rear leg that reaches, the front one stays under him, bent, and carries. on a straight there is no stand at rest: one foot after the other drifts a hand's breadth aside
// load: which leg carries him just now, 1 the front one, -1 the rear one. wide: how far the knee of the other one falls aside
// All of it follows from how he leans, how fast he is and whether he is folded up, and from dice of his own (no: which rider), so nobody else moves like him and he never does the same twice. metres, seconds, radians, x to his right, y ahead. his weight stays in the middle, so when one foot goes out the other goes a little the other way
// OUT_: how far the rear foot goes out in a bend: slowly and fast, up on them and folded up. FULL: with which lean nearly all of that. SHARE: how much of it the front foot goes the other way. LEAD: how far the front one is ahead: up, folded up, and how much farther as they pass. OFF_: how far one is beside the other's line on a straight, up slowly and fast, folded up. TILT: how much of his lean each plate takes: front and rear, leaning to his heels and to his toes. the front one goes with a lean at once and even a little ahead of it, the rear one only takes the lean there was a moment ago (old), so at a change they part by up to 20 degrees, and at the end of a bend on his toes the rear one lies some ten degrees steeper. QUICK: how fast each spring is: the front foot, the rear one as it closes, as it opens to his heel side and to his toe side, on a straight
const OUT_=[.45,.37,.38],FULL=.30,SHARE=.27,LEAD=[.345,.305,.075],OFF_=[.21,.19,.16],TILT=[[.58,.72],[.95,1.05]],QUICK=[8.5,8,5.2,8.5,5.5],TURNED=.05,
  // SHIFTS: folded up on a straight there is nothing else that stirs. so at uneven times one foot alone goes a hand's breadth out, or ahead, and comes back, and meanwhile his weight is on the other one: how far out and ahead, metres, how long it stays there and after which time the next one goes, seconds
  SHIFTS={out:[.07,.11],on:[.07,.10],stay:[.35,.6],next:[.8,1.35]},
  // LASTS: the same in a bend that lasts: the rear leg does not go on standing out there. it comes in by a part of the way, reaches a little farther out than before, and so on until he comes up out of the bend. from when on, seconds, how much of the way it is in and how much farther out, and how long it stays so, seconds
  LASTS={from:.75,in:[.40,.60],out:[-.20,-.08],stay:[.40,.62]};
class Leg{constructor(y){this.x=this.vx=this.vy=this.vt=this.tilt=0;this.y=y}
  // most: how fast it may go aside, m/s: a plate only rolls where it points, and no farther round than an ankle follows
  to(x,y,tilt,w,wt,most,dt){const f=(k,V,goal,w,e)=>{const d=goal-this[k];this[V]+=(w*w*(e?e*Math.tanh(d/e):d)-2*w*this[V])*dt;this[k]+=this[V]*dt};f('x','vx',x,w,2.7*most/w);f('y','vy',y,w,2.7*most/w);f('tilt','vt',tilt,wt)}}
class Legs{
  constructor(no){this.n=Array.from({length:29},(_,i)=>7919*(no+3)*(i+1)%2147483647);this.t=0;this.l=[new Leg(.17),new Leg(-.17)];this.s=0;this.a=0;this.b=0;this.away=9;this.big=1;this.late=1;this.open=0;this.go=[0,0,0,0,0,0];this.due=[0,.3,.1,.6,.2,.5];this.in=this.turn=this.chest=this.chv=this.load=this.lov=this.wide=this.wiv=0;this.one={i:1,x:0,y:0,till:0,due:.4};this.brake=new Brake()}
  // each thing he does by himself has dice of its own, so that it comes out the same however long a step is
  any(i){return(this.n[i]=(this.n[i]*48271+11)%2147483647)/2147483647}
  // g: the ride (Ride in game.js), turned over for somebody goofy
  step(dt,g,K){const m=g.moves,B=this.brake,L=this.lean=g.feel.bank.x,v=max(2.6,g.v),fast=sst(5,19,v),up=m.up,A=abs(L),t=this.t+=dt,any=i=>this.any(i),
      // free: how much his feet have a life of their own. while he gains speed they have another, and when he brakes too (v-skates-brake.js). at a walk he stands still on them
      free=(1-sst(0,.5,K.k))*(K.mode==='go'?0:1)*sst(1,5,g.v),
      // as far as the paving goes to each side of him
      side=g.goofy?-1:1,rim=halfAt(g.s),room=o=>{const q=rim-o*side*g.u;return q<-.25?9:max(.02,q-.13)},keep=(x,i=B.in)=>clamp(x+i,-room(-1),room(1))-i;B.step(dt,g,this,K.ends,room);
    // a new bend: this time a little wider or narrower, sooner or later than the last one. how far out goes with the lean at once, and comes back slowly: until he is upright again and a little longer the foot stays where it is
    if(A>TURNED&&sign(L)!==this.s){this.s=sign(L);this.a=this.b=this.tall=this.in=this.turn=0;this.big=mix(.82,1.15,any(6));this.late=mix(.86,1.16,any(6));this.more=mix(-.02,.045,any(6));/* all three at once: a throw more or less at the end of a bend, and from then on he would do everything otherwise */this.ways=[LASTS.in,LASTS.out,LASTS.stay].map(x=>mix(...x,any(28)))}
    if(A>TURNED){this.b+=dt;this.away=0}else this.away+=dt;
    /* and how long of that he has been up on them: as he comes up out of the tuck his hand leaves his back, and the lower it goes the more his thigh is in its way */this.tall=up>.95?(this.tall||0)+(A>TURNED?dt:0):max(0,(this.tall||0)-4*dt);
    const wide=mix(OUT_[2],mix(OUT_[0],OUT_[1],fast),up)*Math.tanh(A/FULL)*this.big*(1+.10*sst(.6,2.2,this.b));this.a=wide>this.a?wide:this.a+(wide-this.a)*min(1,dt*(this.away?.15:.8));
    if(this.away)this.in=0;else if(this.b>LASTS.from&&t>this.turn){this.in=this.ways[this.in>0?1:0];this.turn=t+this.ways[2]*(this.in>0?1:1.15)}
    this.old=(this.old??L)+(L-(this.old??L))*min(1,dt*(L>this.old?14:8));this.open+=((this.away>.18?0:1)-this.open)*min(1,dt*(this.away?2.6:14));
    // on a straight, and a little in a long bend too: every now and then one of them goes somewhere else, never both at once. sideways it goes over to the other side of the other one's line
    const pace=mix(1,1.45,fast)*mix(1.25,1,up);for(let i=0;i<6;i++){const d=this.due[i],o=i^1;if(t>d){this.go[i]=(this.go[i]>0?-1:1)*(.6+.4*any(i));this.due[i]=d+pace*(i%2?mix(.55,1.15,any(i)):mix(.70,1.5,any(i)));if(this.due[o]-d<.22)this.due[o]=d+.22+.2*any(i)}}
    const e=this.open,z=this.one,S_=SHIFTS,still=(1-up)*(1-e);if(t>z.due){z.i=any(20)<.75?1-z.i:z.i;const o=(this.l[z.i].x-this.l[1-z.i].x)*3+(z.i?1:-1)*this.go[1]>0?1:-1,aside=any(21)<.6,k=any(22);z.x=o*(aside?mix(...S_.out,k):.012);z.y=aside?0:(z.i&&any(25)<.5?-1:1)*mix(...S_.on,k);z.till=t+mix(...S_.stay,any(23));z.due=t+mix(...S_.next,any(24))}
    const far=(i,a)=>z.i===i&&t<z.till?still*(a?z.y:z.x):0,out=-this.s*this.a*e*(1-this.in),w=(1-e)*mix(OFF_[2],mix(OFF_[0],OFF_[1],fast),up),r=out+w*this.go[1],own=mix(.024,.036,up),[F,R]=this.l,now=R.x-F.x,
      closes=out*now<0||abs(out)<abs(now),apart=max(0,1-(now/.26)**2),lead=mix(LEAD[1],LEAD[0],up)+LEAD[2]*apart+(this.more||0)*up-.05*sst(.30,.55,now),
      y0=.035*sst(.12,.42,abs(now)),rest=[SPAN,-SPAN],tilt=TILT.map(q=>L*q[L>0?1:0]),most=.40*v,fall=(k,i)=>mix(rest[i],k,free);
    const brakes=(l,f)=>l.to(keep(f.x),f.y,f.tilt,f.w,max(16,f.w),3.4,dt);if(B.f[0])brakes(F,B.f[0]);else F.to(keep(free*(-SHARE*r+own*this.go[0]*1.2+far(0)),B.to),fall(lead/2-y0+own*this.go[2]+far(0,1),0),free?tilt[0]+1.1*(L-(this.old??L))*TILT[0][L>0?1:0]+.05*F.vx:LEAN*L,QUICK[0],22,most,dt);
    if(B.f[1])brakes(R,B.f[1]);else R.to(keep(free*((1-SHARE)*r+far(1)),B.to),fall(-lead/2-y0+1.5*own*this.go[3]+far(1,1),1),free?this.old*TILT[1][this.old>0?1:0]+.05*R.vx:LEAN*L,(free?(e<.5?QUICK[4]:closes?QUICK[1]:out>0?QUICK[2]:QUICK[3])*this.late:K.mode==='go'?7:10),(L>this.old?13:10)*this.late,most,dt);
    {const f=(k,V,goal,w)=>{this[V]+=(w*w*(goal-this[k])-2*w*this[V])*dt;this[k]+=this[V]*dt};f('chest','chv',now,7.7);f('load','lov',mix(this.go[4]*(1-.55*e),z.i?1:-1,t<z.till?still:0),mix(3.6,5.5,still));f('wide','wiv',this.go[5],3.2)}
    // how fast he himself turns: both plates roll on a curve of their own round the same middle
    this.turns=9.81*Math.tan(L)/max(4,v);
    // on what the rest of him does it comes softly, or it would push him up as he gets up out of a slide anyway
    const all_=free*(1-B.W);this.soon=min(all_,(this.soon||0)+(all_-(this.soon||0))*min(1,dt*8));this.free=(this.free||0)+(this.soon-(this.free||0))*min(1,dt*9)}
}
// what the rest of him does along with his feet. chest and hips turn with the line of the feet: they open to the road ahead as the rear leg reaches out behind his heels, and close as it is out on the other side, there only as far as his neck still lets him look down the road. his hips come so low or so high that the rear leg is as straight as it should be, and stay over the front one, which is bent by as much as is left
// KNEE_: how far the rear knee is meant to be bent, degrees: upright with the feet in line and apart, in a bend as they pass, out to his heel side, out to his toe side. leaning to his heels it comes out at some 22 and not at 5: it is the leg that reaches, and ankles, hips and the length of the leg each hold back a little. three places hold a leg back before it is straight, and all three have to let go together: FAR here (of its length, where his hips begin to go after a foot), LONGEST in live() and seat() (reach in motion.js), far_ in feet(). ROUND_: how far hips and chest turn, to the heel side and to the toe side, radians. OUTER: how much farther to the left his hips are than the lean brings them, metres: leaning back he sits down as on a chair, on his toes the chest goes into the bend and the hips stay out of it. HELD: in a bend to his heel side the rear hand goes up to about the height of the shoulder and sinks again after a second in the same bend: how much lower it is at first and then, radians, and how much is left then of what throws it up. n_: where his weight is, 1 on the front foot, -1 on the rear one. folded up his hips are tipped toward the front foot, whose knee is the more bent one, and hips, shoulders and the front arm go along with the weight, so one sees it from behind as well
const KNEE_=[32,22,38,5,50],ROUND_=[[.28,.64],[.22,.24]],OUTER=[.05,.06],HIGHER=.22,LOW_=.6,FAR=1.01,LONGEST=[1,.008,1.004],SOONER=[.5,.35],HELD=[.2,.58,.4],along=(fig,Q,l,G,W,K,p)=>{const f=G.free*(1-K.k),j=1-.7*sst(0,.9,abs(p)),r=G.l[1].x-G.l[0].x,B=G.brake,/* who brakes out of the tuck is not up because the hand has left his back: that alone would throw him up for a tenth of a second */loose=1-max(l.rest,B.lies||0),up=mix(loose,min(loose,sst(.15,1,B.rise)),min(1,8*B.W)),c=G.chest/.42,R_=ROUND_[c>0?0:1],lean=G.lean,aside=sst(0,.32,abs(r)),hz=R_[0]*c*f*j*mix(.45,1,up),bz=R_[1]*c*f*j*mix(.35,1,up),
  n_=G.load*f,at_=G.l[n_>0?0:1].x,d=[l.d[0]-f*up*(OUTER[0]*sst(.05,.40,-lean)+OUTER[1]*sst(.05,.40,lean))+mix(.2,.35,up)*abs(n_)*at_,l.d[1]+.03*f*up*sst(.1,.4,abs(r))+mix(.03,.085,up)*n_+.13*f*(1-up),l.d[2]-.02*n_*(1-up)],hip=[l.hip[0]-f*mix(.46,0,up)-mix(.14,.11,up)*n_,l.hip[1],l.hip[2]+hz+.07*n_],
  // where the hip joint of the rear leg comes to be, and how much higher or lower it has to be for that knee
  S=fig.legs.map(g=>xf(Q[g.th],g.S)),M=xf(Q[fig.back[0][0]],fig.back[0][1]),T=qm(qm(spin(UPW,hip[2]),spin([0,1,0],hip[1])),spin([1,0,0],hip[0])),R=add(add(M,rotv(T,sub(S[1],M))),d),k=mix(mix(KNEE_[0]-14*n_,KNEE_[1],aside),mix(KNEE_[2],r*lean<0?KNEE_[r>0?3:4]:KNEE_[2],aside),sst(.03,.2,abs(lean))),g=fig.legs[1],n=sqrt(g.A*g.A+g.B*g.B+2*g.A*g.B*cos(k*DEG)),x=hypot(R[0]-W[1][0],R[1]-W[1][1]),e=W[1][2]+sqrt(max(.09,n*n-x*x))-R[2]+.012*aside*sst(.03,.2,-lean),m=HIGHER;
  d[2]+=up*f*m*Math.tanh(e/m);
  // a leg is only so long: where one would have to be longer his hips come to its foot, sooner aside than down
  for(let i=0;i<2;i++){const g=fig.legs[i],u=rotv(T,sub(S[i],M)),b=sub(add(add(M,u),d),W[i]),q=len(b),o=(q-FAR*(g.A+g.B))/.006,x=f*.006*(o>30?o:Math.log1p(Math.exp(o))),z=x*q/(b[0]*b[0]+SOONER[0]*b[1]*b[1]+SOONER[1]*b[2]*b[2]);d[0]-=z*b[0];d[1]-=z*SOONER[0]*b[1];d[2]-=z*SOONER[1]*b[2]}
  // the arms: leaning back the rear one swings out and stays up, otherwise both hang, and nothing throws them up as he goes from one bend into the next
  const low=1-LOW_*f*up,tired=sst(.7,1.5,G.tall),arm=l.arm.map(([a,...q],i)=>[(a>0?a*(i?mix(low,mix(.9,HELD[2],tired),sst(.02,.22,-lean)):low):a)-(i?f*up*sst(.1,.45,-lean)*mix(HELD[0],HELD[1],tired):0),...q]);return{...l,reach:f>.01?LONGEST.map((x,i)=>mix([.985,.04,.99][i],x,f)):undefined,arm:arm.map((q,i)=>i?q:[q[0]+.16*n_*(1-up),q[1]-.14*n_*(1-up),q[2],q[3]]),d,hip,knee:l.knee.map((x,i)=>x+f*((i?.10:-.05)+.14*G.wide+.09*n_)),body:[l.body[0],l.body[1]+.09*n_*(1-up),l.body[2]+bz+.14*n_*(1-up)]}};
// called with every step of a ride (game.js). what belongs to one rider is kept in his pump
export const steps=(dt,g,K=g.kick)=>{g.moves.seen.slide=0;/* no slide out of the clips is mixed in: bodied() draws it */(K.legs??=new Legs(g.nr??g.no??(g.alone?1:0))).step(dt,g,K)};
// an arm that balances goes up and back only as far as a shoulder turns: these poses hold both arms out already, and higher in a slide than on a longboard, where one hand is on the road
// AWAY: leaning to the left the rear arm goes up, and it would go up right behind his head, where one looks from. so the higher it is the farther it comes round to the side, radians
const AWAY=.75,most=(x,l)=>l*Math.tanh(x/l),calmer=([up,round,...q],sl)=>[up>0?most(up,mix(.62,.42,sl)):up,most(round,mix(.55,.45,sl)),...q];
// how far he leans back up the road as he comes to a stop behind the line goes by how hard it brakes, and that goes by how fast he is. the pose is that of the fast one. DEEP_: from where to where it changes, m/s, EASE: how much more upright the slow one is: hips (right, ahead, up, metres), hips and chest (back up the road, to the side, radians)
// RISES: as he has nearly stopped once more a share of that, and he gets up: from where to where that goes, m/s, and that share. UPRISE: how much his hips come up and over his feet, the chest comes up from over his toes and the arms sink
const DEEP_=[7,24],RISES=[2,9,.45],UPRISE={d:[.05,0,.04],hip:-.16,body:-.62,arm:[.35,.6]},EASE={d:[0,.22,.03],hip:[-.15,0],body:[-.28,0]};
// over a leg that reaches far out there are often two ways for his hips that are as good as each other (seat in moves.js), and a hair more or less sent him from one to the other: 3 cm from one picture to the next. so while he is down on his toes they come and go on a spring. not otherwise: as he taps the brake in a steep bend or leans over to the other side, hips that come late bend his ankle too far. CALM: how quickly, radians a second
const CALM=30,calm=(L,k)=>V=>{const s=L.sits??={t:-9},dt=L.t-s.t;if(dt<0||dt>.2){s.x=V.slice();s.v=V.map(()=>0)}else if(dt){const e=Math.exp(-CALM*dt);s.x=s.x.map((x,i)=>{const d=x-V[i],n=(s.v[i]+CALM*d)*dt;s.v[i]=(s.v[i]-CALM*n)*e;return V[i]+(d+n)*e})}s.t=L.t;return V.map((x,i)=>mix(x,s.x[i],k))};
// when he brakes the whole of him comes from there (v-skates-brake.js), before anything is laid on top of it. how he throws himself into it is in those poses already, so little is left of the lean of the ride
export const poses=(fig,v)=>{const L=v.life?.kick?.own?.legs;if(L)bodied(fig,L,{up:STAND,tuck:LOW,foot,SHIFT});fig.calm=L&&!v.fall&&L.brake.W>.001?calm(L,sst(0,.2,L.brake.W)*sst(0,.15,L.brake.toes)):null;const w=L?.brake.off;return w>.001?{...v,lean:v.lean*(1-.8*w)}:v};
const REST=[0,0,0,0];
export const pushing=(fig,Q,K,lean,high)=>{const B=K.own?.legs?.brake,br=B?B.W:0,t=TAU*K.x,w=TAU*K.rate,v=max(1.2,K.v),on=1-sst(.05,.5,br),a=K.a*on,da=K.av*on,o=new Float64Array(7);
  // b: how much he stands as one does who pumps, g: how much of the wave there is in hips, chest and arms. they work hard at a walk too, where the feet have little room
  const b=K.k*K.w*on,g=mix(a,sqrt(a),b),s=fig.skates??={h:[0,0]},knees=[0,0];const G=K.own?.legs,W_=[];Object.assign(s,{t,b,g,own:G?G.free:0,br,brake:B});
  fig.legs.forEach((q,i)=>{const F=reads(fig.leaned(0,q.ft,o),i),e=i?-.5:.5,o_=G?.l[i],j=B?.jar[i]||REST,a_=B?K.a*(1-B.off):a,da_=B?K.av*(1-B.off)-K.a*B.ov:da,x=a_*at(WAVE.right[i],t)+(o_?o_.x+j[0]+B.in:0),y=a_*e*(at(WAVE.lead,t)-2*SPAN)+(o_?o_.y+j[1]-2*e*SPAN:0),c=cos(F.yaw),n=sin(F.yaw),T=B?B.turn[i].x+j[2]:0,p=G?[x,SHIFT+y+e*2*SPAN]:[F.at[0]+x*c+y*n,F.at[1]-x*n+y*c],h=s.h[i]=high?under_((x,y)=>-high([x,y,0]),p[0],p[1],G?T:F.yaw):0,S=xf(Q[q.th],q.S);
    // where it goes while it rolls. a plate that stands across goes sideways over its wheels and points where he has turned it (T)
    const yaw=cos(T)**2*atan2(a_*w*slope(WAVE.right[i],t)+da_*at(WAVE.right[i],t)+(o_?o_.vx+B.iv+(y+2*e*SPAN)*G.turns*G.free:0),v+a_*w*e*slope(WAVE.lead,t)+da_*e*(at(WAVE.lead,t)-2*SPAN)+(o_?o_.vy-x*G.turns*G.free:0));knees[i]=WAVE.turn*yaw*(1-br)+g*at(WAVE.knee[i],t)*DEG;place(Q[q.ft],i,p,G?yaw+T:F.yaw+yaw,G?mix(LEAN*lean,o_.tilt+j[3],max(s.own,br))+a_*at(WAVE.tilt[i],t)*DEG:F.tilt+LEAN*lean*c+a*at(WAVE.tilt[i],t)*DEG,h);for(const b of q.sole)if(b!==q.ft)Q[b].set(Q[q.ft]);W_[i]=xf(Q[q.ft],q.W);bendTo(Q,q,S,W_[i])});
  // rest: only one hand is on his back, and that one is brought there by laid() below
  const U=UPRIGHT,sl=br,of=(l,m,j)=>b*(l[0]-m)+g*at([0,...l.slice(1)],t),life=l=>{const toe=B?.side>0?sst(.2,.8,br):0,yaw=1.4*toe,[lx,ly]=leans(-g*at([0,...WAVE.chest.slice(1)],t)*DEG),[p,px,lie]=strikes(l.jab,toe,max(0,yaw),rotv(Q[fig.back[3][0]],UPW)[2],B?br*B.low_:0),st=B?.stands||0,z=st*(1-sst(RISES[0],RISES[1],K.v)),e=st*(1-sst(...DEEP_,K.v))+RISES[2]*z,Z=UPRISE,less=1-.5*b;if(G)l=G.free>.001?along(fig,Q,l,G,W_,K,p):l;if(br>.001){/* down on the road with a hand on it less still of what the ride does to him: the arm has no more to give */const e=1-.7*br-.22*br*B.low_,k=x=>x.map(x=>x*e);l={...l,d:k(l.d),hip:k(l.hip),body:k(l.body),arm:l.arm.map(k)}}if(lie)l={...l,d:add(l.d,lie.d),hip:add(l.hip,lie.hip),body:add(l.body,lie.body)};return{...l,deck:l.deck&&/* the ride turns a board a little under him as it slides. here that would carry his feet 5 cm away from under their legs, and the plates jolt in a way of their own */l.deck*(1-br),jab:l.jab&&{...l.jab,t:soft(late(l.jab))},rest:0,knee:l.knee.map((q,i)=>q*(1-sl)+knees[i]),
      d:[l.d[0]*less+px+of(WAVE.hip[0],U.hip[0])+EASE.d[0]*e+Z.d[0]*z,l.d[1]*less+of(WAVE.hip[1],U.hip[1])+EASE.d[1]*e,l.d[2]*less+of(WAVE.hip[2],U.hip[2])+EASE.d[2]*e+Z.d[2]*z],
      hip:[l.hip[0]+b*(U.tip*cos(U.pelvis*DEG)+U.back[0])*DEG+EASE.hip[0]*e,l.hip[1]-b*U.tip*DEG*sin(U.pelvis*DEG)+EASE.hip[1]*e+Z.hip*z,l.hip[2]*less+.35*p-of(WAVE.pelvis,U.pelvis)*DEG],
      body:[l.body[0]-ly+b*(U.bow*cos(U.chest*DEG)+U.back[1])*DEG+EASE.body[0]*e,l.body[1]+lx-b*U.bow*DEG*sin(U.chest*DEG)+EASE.body[1]*e+Z.body*z,l.body[2]*less+p-of(WAVE.chest,U.chest)*DEG],
      head:[l.head[0],l.head[1],l.head[2]-of(WAVE.head,U.head)*DEG],
      arm:l.arm.map((q,i)=>{q=calmer(q,sl);return[q[0]-Z.arm[i]*z,q[1]+(i?AWAY*sst(.12,.50,q[0])*(1-sl)*(1-b):0),q[2],q[3]]})}};
  return{front:0,back:0,high:0,body:0,arms:.5*b,life}};
// the arms while he pumps: they hang from the shoulders and swing, elbows and hands a little after them. LEAVES: after which part of a punch the front and the rear one have left the swing. the front one has farther to go, and the rear one strikes sooner
const LAG=.45,LEAVES=[.20,.14],SAME=[1,0,0,0],swings=(fig,Q,v,W)=>{const{t,b,g}=W,j=v.life.jab;if(b<.002)return;const f=rotv(Q[fig.back[3][0]],[0,-1,0]),face=nrm([f[0],f[1],0]);
  fig.arms.forEach((a,i)=>{const w=b*(j?1-sst(0,LEAVES[i],j.t)*(1-sst(.62,1,j.t)):1);if(w<.002)return;const S=xf(Q[a.up],a.S),E=xf(Q[a.up],a.E),h=Q[a.hand],A=xf(h,a.W),side=[face[1]*(i?1:-1),-face[0]*(i?1:-1),0],go=t=>{const n=nrm(WAVE.arm[i].map(l=>at(l,t,g))),e=max(8,at(WAVE.elbow[i],t,g))*DEG,L=sqrt(a.A*a.A+a.B*a.B+2*a.A*a.B*cos(e)),c=(a.A*a.A+L*L-a.B*a.B)/(2*a.A*L),u=part(add(mul(face,-1),mul(side,.4)),n),E1=add(mul(n,a.A*c),mul(u,a.A*sqrt(max(0,1-c*c)))),W1=mul(n,L);return{E:E1,l:nrm(sub(W1,E1)),h:nrm(cross(E1,sub(W1,E1)))}},N=go(t),l=go(t-LAG).l,h0=nrm(cross(sub(E,S),sub(A,E)));
    const R1=between(SAME,hinged(sub(E,S),h0,N.E,N.h),w),E1=add(S,rotv(R1,sub(E,S))),R2=between(SAME,hinged(sub(A,E),h0,N.l,N.h),w),A1=add(E1,rotv(R2,sub(A,E))),p=part(sub(mul(side,-.8),mul(face,.6)),l),R3=qm(hinged(rotv(h,a.along),rotv(h,a.palm),l,p),h),q=between([...h.slice(0,4)],R3,w);
    fig.turn(Q,a,S,E,A,R1,E1,R2,A1,qm(q,back_(h)))})};
// the rear hand lies on his back when he is folded up and hangs at his side otherwise. on its way between the two it goes round his hip and his thigh on the outside, however the poses are mixed: next to them and in front it is at least that far out, unless it is so far ahead of him that nothing is in its way. ROUND: how far, from where to where, and where that ends, metres
const ROUND=[.17,-.20,-.02,.32,.50],aside=(fig,Q,on=1)=>{const a=fig.arms[1],[A,B]=fig.legs.map(g=>xf(Q[g.th],g.S)),d=sub(B,A),R=nrm([d[0],d[1],0]),W=xf(Q[a.hand],a.W),v=sub(W,B),y=v[1]*R[0]-v[0]*R[1],s=sst(ROUND[1],ROUND[2],y)*(1-sst(ROUND[3],ROUND[4],y))*(1-sst(-.04,.10,v[2])),o=ROUND[0]*s-v[0]*R[0]-v[1]*R[1],e=(o+sqrt(o*o+.0016))/2*min(1,3*s)*clamp(on,0,1);if(e>.004)fig.reach(Q,a,add(W,mul(R,e-.004)),[...Q[a.hand].slice(0,4)])};
// and on its way from his back, into a punch above all, it goes round his side as high as his ribs. far: how far out from the middle of him, fat: and how much more as low as the belly of a stout one, on: how much of that, out: how much farther still. back: how much it may stay where it is if it is behind him already: it lies on his back then, not in it
const round=(fig,Q,far,fat,on_,out,back)=>{const a=fig.arms[1],S=fig.arms.map(a=>xf(Q[a.up],a.S)),H=fig.legs.map(g=>xf(Q[g.th],g.S)),M=mul(add(H[0],H[1]),.5),N=mul(add(S[0],S[1]),.5),W=xf(Q[a.hand],a.W),up=sub(N,M),k=clamp(dot(sub(W,M),up)/dot(up,up),0,1),C=add(M,mul(up,k)),R=nrm(part(mix3(sub(H[1],H[0]),sub(S[1],S[0]),k),up)),F=nrm(cross(up,R)),v=sub(W,C),x=dot(v,R),y=dot(v,F),s=max(0,1-(y/.33)**2),lie=back*(1-sst(.05,.16,x)),on=on_*(1-lie*sst(.13,.18,-y)),o=(far+fat*mix(1,.3,sst(.4,.9,k)))*s-x,e=on*(o+sqrt(o*o+.0016))/2*min(1,2*s)+out,b=on_*lie*sst(.10,.16,-y)*max(0,.196+y);if(e>.004||b>0)fig.reach(Q,a,add(W,sub(mul(R,max(0,e-.004)),mul(F,b))),[...Q[a.hand].slice(0,4)])};
// and when the hips turn under him, in a punch, the thigh comes to where the hand is: then it goes round that as well. THIGH: how far from the line through the thigh, at the hip and at the knee
const THIGH=[.135,.105],past=(fig,Q,more=0)=>{const a=fig.arms[1],g=fig.legs[1],A=xf(Q[g.th],g.S),K=sub(xf(Q[g.ca],g.E),A),d=sub(A,xf(Q[fig.legs[0].th],fig.legs[0].S)),R=nrm([d[0],d[1],0]),W=xf(Q[a.hand],a.W),v=sub(xf(Q[a.hand],a.puck),A),k=clamp(dot(v,K)/dot(K,K),0,1),p=sub(v,mul(K,k)),o=mix(...THIGH,k)+more-len(p),e=(o+sqrt(o*o+.0004))/2;if(e>.004)fig.reach(Q,a,add(W,mul(nrm(add(p,mul(R,.12))),e-.004)),[...Q[a.hand].slice(0,4)])};
// folded up the rear hand lies on the small of his back, and stays there however the ride turns hips and chest: it goes where the clip has it on that part of him
const laid=(fig,Q,v,w)=>{const a=fig.arms[1],b=fig.back[1][0];if(w<.001)return;const L=fig.leaned(v.lean,b,new Float64Array(7)),h=fig.leaned(v.lean,a.hand,new Float64Array(7)),B=Q[b],t=qm(B,back_(L)),d=rotv(t,sub(xf(h,a.W),L.slice(4))),W=xf(Q[a.hand],a.W);fig.reach(Q,a,add(mul(W,1-w),mul(add([B[4],B[5],B[6]],d),w)),between([...Q[a.hand].slice(0,4)],qm(t,[...h.slice(0,4)]),w))};
// both soles stay flat on their plates. when a knee would go farther over the foot than the ankle bends, the hips go back or up or aside, the knee opens, or the plate tilts a little more: whichever takes least. seven numbers: hips right, ahead, up (centimetres), each knee, each plate (degrees)
const HOLD=1,GIVE=[.22,.30,.22,.12,.12,.40,.40],AT_ONCE=[110,110,110,170,170,100,100],SOFT=55;
export const feet=(fig,Q,v)=>{const{t}=frames(fig),hq=qm(Q[fig.back[0][0]],t),W=v.life?.kick&&fig.skates,H=W?W.h:[0,0],L=fig.legs.map((g,i)=>{const F=Q[g.ft],p=PLATES[i],r=reads(F,i),S=xf(Q[g.th],g.S),K=xf(Q[g.ca],g.E),W=xf(F,g.W);return{g,i,r,S,W,axis:rotv(F,p.ahead)}});
  // while he gains speed the shins lean farther than in any pose he rides in, so his ankles may bend a little more (MORE, degrees)
  const own=W?W.own:0,b_=W?W.br:0,/* a hand on the road: no way out that lifts it off again */holds=b_?fig.arms.filter(a=>a.down>.02).map(a=>[xf(Q[a.up],a.S),xf(Q[a.hand],a.W),a.A+a.B-.01,HOLD*a.down*b_]):[],far_=.99+.014*(v.life?.kick?.own?.legs?.free||0)*(1-b_),A_={x:[LIM.ankle.x[0],LIM.ankle.x[1]+MORE*(W?max(W.b,own,b_):0)],y:LIM.ankle.y+3.5*b_,z:LIM.ankle.z+3*b_},give=GIVE.map((x,i)=>i===1?mix(x,.55,own):x),long=x=>mix(3*over(x*100),1.2*over((x+.004)*400),own),at=v=>{const s=[v[0]*.01,v[1]*.01,v[2]*.01],l=[],r=[];for(const{g,i,r:P,S,W,axis}of L){const R=spin(axis,v[5+i]*DEG),W1=add(P.at,rotv(R,sub(W,P.at))),k=knee(Q,g,add(S,s),W1,v[3+i]),a=bends(qaxes(sub(k.E1,W1),k.h1),qm(qm(R,Q[g.ft]),t)),e=far(a,A_),h=far(bends(hq,qaxes(sub(k.S,k.E1),k.h1)),LIM.hip[i]);
      r.push(1.5*e[0],1.5*e[1],...h,3*over((.270-k.l)*100),long(k.l-(g.A+g.B)*far_),over(abs(P.tilt/DEG+v[5+i])-27))}
    for(const[S,P,l,k]of holds)r.push(k*over((len(sub(add(S,s),P))-l)*100));let low=0;for(const x of r)low+=x;for(let i=0;i<7;i++)r.push(give[i]*v[i]);return{r,low,s}};
  // how much room there is beside him: for the next picture's wave
  if(W&&v.life.kick.own&&v.r?.at!==undefined)v.life.kick.own.room=halfAt(v.r.at)-abs(v.r.u);
  const lies_=fig.arms.filter(a=>a.down>.02&&!v.fall).map(a=>[a,xf(Q[a.hand],a.W),[...Q[a.hand].slice(0,4)]]);const held=v.life?.rail&&fig.arms[v.life.rail.k.arm],rail=held&&[xf(Q[held.hand],held.W),[...Q[held.hand].slice(0,4)]],none=[0,0,0,0,0,0,0];let o=at(none);if(o.low>.01)o=least(at,7,24,25,null,.05);let V=o.v||none;
  // sometimes two ways are as good as each other, and which is the better one changes from one picture to the next. AT_ONCE: how fast he may go over from one to the other, centimetres and degrees a second. in a slide all goes faster, and there they come and go on a spring (SOFT, radians a second): one plate snaps across under him while he is on his way down, and his head would be thrown 4 cm aside from one picture to the next. how far off that spring may look goes by a sixtieth of a second, however often he is drawn, or he would come after it more slowly the faster the screen is
  if(W&&v.life.kick.own?.legs){const l=v.life.kick.own.legs,dt=l.t-l.at,most=mix(dt,max(dt,1/60),sst(0,.2,b_))*mix(4,1,min(1,own*5));if(dt>=0&&dt<.2){const was=l.V,v=l.Vv??=V.map(()=>0),e=Math.exp(-SOFT*dt),k=sst(0,.2,b_);V=V.map((x,i)=>clamp(x,was[i]-most*AT_ONCE[i],was[i]+most*AT_ONCE[i])).map((x,i)=>{const d=was[i]-x,n=(v[i]+SOFT*d)*dt;v[i]=(v[i]-SOFT*n)*e;return mix(x,x+(d+n)*e,k)});if(dt>0&&k<1)V.forEach((x,i)=>v[i]=mix((x-was[i])/dt,v[i],k))}l.V=V;l.at=l.t}
  const s=[V[0]*.01,V[1]*.01,V[2]*.01];/* the hips go after a leg that is a little too long for where its foot is. while he brakes as well: a leg that cannot reach its foot has no knee any more, and its shin and ankle hop round from one picture to the next */const keeps=max(own,b_);if(keeps)for(const{g,S,W}of L){const u=sub(add(S,s),W),q=len(u),o=keeps*max(0,q-mix(.99,.995,own)*(g.A+g.B));for(let i=0;i<3;i++)s[i]-=u[i]/q*o}
  if(V!==none||s.some(x=>x))for(let b=0;b<fig.n;b++)if(!fig.board.includes(b)&&!fig.legs.some(g=>b===g.th||b===g.ca)){Q[b][4]+=s[0];Q[b][5]+=s[1];Q[b][6]+=s[2]}
  for(const{g,i,r,S}of L){place(Q[g.ft],i,r.at,r.yaw,clamp(r.tilt+V[5+i]*DEG,-28.5*DEG,28.5*DEG),H[i]);for(const b of g.sole)if(b!==g.ft)for(let k=0;k<7;k++)Q[b][k]=Q[g.ft][k];bendTo(Q,g,add(S,s),xf(Q[g.ft],g.W),V[3+i])}
  // a hand that is on the road stays there, though the hips have moved
  for(const[a,P,q]of lies_)fig.reach(Q,a,mix3(xf(Q[a.hand],a.W),P,a.down),between([...Q[a.hand].slice(0,4)],q,a.down));
  if(v.life&&!(W&&W.br>.5)){const j=v.life.jab,mine=j&&(j.q?.arm??1)===1,lies=max(v.life.rest,W?.brake?.lies||0),m=fig.more,l=j?late(j):0,w=mine?sst(0,.14,soft(l))*(1-sst(.62,1,l)):0;laid(fig,Q,v,lies*(1-w));if(W)swings(fig,Q,v,W);aside(fig,Q);past(fig,Q);if(mine||lies<1)round(fig,Q,mix(.205,.235,w),((m?.belly||0)+(m?.wide||0)*.5)*w,mix(sst(0,1,1-lies),1,mine?sst(0,.06,l):0),mine?FLING*lies*sst(0,.14,l)*(1-sst(.14,.30,l)):0,mine?1-sst(0,.10,l):1)}
  // as he starts to brake and as he rolls again the rear hand has to come from his back or go there: then it goes farther round him, before he is in the pose and until he has left it
  if(v.life&&W&&W.br>.02){const up=clamp(1-2*fig.arms[1].down,0,1),k=up*sst(.02,.45,W.br);if(W.br>.5&&up){aside(fig,Q,up);round(fig,Q,.205,0,up,0,1)}if(k){past(fig,Q,.03*k);round(fig,Q,.265,(fig.more?.belly||0)+(fig.more?.wide||0)*.5,k,0,0)}}
  // the hand on a pickup's tailgate stays on it, though the hips have moved: the more firmly it holds, the less it goes along
  if(held){const w=v.life.rail.w,h=[...Q[held.hand].slice(0,4)];fig.reach(Q,held,mix3(xf(Q[held.hand],held.W),rail[0],w),between(h,rail[1],w))}};
// the plates are where the soles are: both bones of each take the turn of the foot
export const move=(fig,Q,v)=>{if(v)arms(fig,Q,v);fig.legs.forEach((g,i)=>{const F=Q[g.ft],u=rotv(F,[0,0,GRIP]);for(const n of PLATES[i].bones){const q=Q[fig.bone(n)];for(let k=0;k<7;k++)q[k]=F[k]-(k>3?u[k-4]:0)}})};
// ---------- a fall
// they are not fastened to him: each plate with its two wheels is a body of its own, .9 kg (Fall in body.js), and goes its own way. Q: his bones in the last picture of the ride
export const pieces=(Q,fig)=>PLATES.map(p=>{const q=Q[fig.bone(p.bones[0])],MID=-.040;return{bones:p.bones,kg:.9,turns:[.061,.050,.070],at:xf(q,[p.c[0],p.c[1],p.c[2]+MID]),x:rotv(q,p.ahead),z:rotv(q,UPW),
  // wheels roll easily, the edge of a plate scrapes
  wheels:[-1,1].map(o=>[o*AXLE,0,HUB-MID,R,.06]),corners:[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,y])=>[x*.054,y*.070,TOP-.009-MID,.009,.38]).concat([-1,1].map(y=>[0,y*(LONG-.009),TOP-.009-MID,.009,.38])),rod:[[0,-.048,-.006],[0,.048,-.006],.044]}});
// ---------- the end of a ride
// Behind the line he rolls on over his S to his place, throws both plates across and slides on his toes until he stands, looking back up the road. He steps back off one plate and then off the other, the heel last, so that each tips onto its heel edge and holds the other one up to him. He goes down, takes each by the edge that is up, claps them together grip to grip while he gets up, and goes to the edge of the road with both in one hand.
// Until he stands it is the pose of the ride that is seen, with the plates under his soles as ever. From there on Rest has him (rest.js), and lay() puts plates and hands on the bones. All places are in the frame of Rest: x to the side his toes point to as he rides, y down the road, z up from the road
// how both feet stand as he comes to a stop, in the frame of the board: what the pose of the slide has
const HALT=[TOE4.front,TOE4.rear].map(([x,y,t])=>{const[bx,by,a]=TOE4.board,c=cos(a*DEG),s=sin(a*DEG);return[bx+x*c+y*s,by-x*s+y*c,t+a]}),FACE=TOE4.board[2]+(TOE4.front[2]+TOE4.rear[2])/2;
// the same as one of the poses he brakes in: there a plate is put down by its middle. .005, .046 and 2 degrees: what the hips turn and shift him in the pose of the slide, so he comes to stand where he always did
KEYS.TS={...TOE4,hips:[TOE4.hips[0],TOE4.hips[1]-SHIFT,TOE4.hips[2]],feet:HALT.map(([x,y,a],i)=>{const o=i?-1:1,t=a*DEG;return[x-BALL*sin(t)-o*OFF*cos(t)-.005,y-SHIFT-BALL*cos(t)+o*OFF*sin(t)+.046,a-88+o*SKEW,TOE4.board[3]]})};
// BRAKE: how hard he brakes in the slide, m/s2, unless there is less room than that. ACROSS: how long it takes until the plates are across, seconds. BEHIND: how far behind the middle of both plates the balls of his feet stand when he takes them, APART: and how far each of them is from the middle between them
const BRAKE=3.7,ACROSS=.50,BEHIND=.35,APART=.115;
// the middle of a plate under a foot whose ball is at x, y and whose toes point to a
const midOf=({x,y,yaw},i)=>{const s=i?-1:1,c=cos(yaw*DEG),n=sin(yaw*DEG);return[x-BALL*n-s*OFF*c,y-BALL*c+s*OFF*n]};
// UNDER: how far the lower side of a plate is under the middle of its sole. EDGE: how a hand holds one. the fingers lie flat on its lower side, the thumb on the grip, and the edge at the toes stands between them: [how far that edge is from the wrist toward the fingers, and off the palm], for fingers that slope by SLOPE toward the palm. PAIR_: how far the middles of two are apart that lie grip on grip
// HOLDS: for the hand that keeps them and for the other one: how far the fingers point across the plate, toward the middle between his hands, how far along the edge from its middle the hand is, and how the elbow is turned (down at the road, up in front of him)
export const UNDER=SOLE-TOP+THICK;const EDGE=[.121,.019],SLOPE=14*DEG,PAIR_=2*(TOP+.0032-SOLE)+.0006,cs=cos(SLOPE),sn=sin(SLOPE);
// FRONT: where in front of him he brings the two together: right, ahead and up of the road under him, how steeply his fingers point down, how far they turn in, and how far the way there bows out round his knees
// DEEP: how he goes down for them: how far hips and chest tip over, how far ahead of his feet his chest comes and his hips stay back
const HOLDS=[{turn:.665,off:.024,low:.255,high:.396},{turn:.676,off:-.035,low:.180,high:.801}],FRONT={x:.014,y:.598,z:.738,down:.578,yaw:.420,bow:.080},DEEP={hp:42,cp:94,fx:.350,back:.108};
// a plate as three things: d, which way its toes point, n, which way its upper side looks, c, its middle. where the hand is that holds it so (a: that arm, o: how it holds), and where it is when a hand is there
const handOf=({d,n,c},a,o)=>{const C=cos(o.turn),S=sin(o.turn),g=mul(d,-1),w=mul(cross(n,g),a.side),g1=add(mul(g,C),mul(w,S)),l=sub(mul(g1,cs),mul(n,sn)),p=add(mul(g1,sn),mul(n,cs));return{l,p,W:sub(sub(add(sub(sub(c,mul(g,LONG)),mul(n,UNDER)),mul(w,o.off)),mul(l,EDGE[0])),mul(p,EDGE[1]))}},
  inHand=(l,p,W,a,o)=>{const C=cos(o.turn),S=sin(o.turn),g1=add(mul(l,cs),mul(p,sn)),n=sub(mul(p,cs),mul(l,sn)),w1=mul(cross(n,g1),a.side),g=sub(mul(g1,C),mul(w1,S)),w=add(mul(g1,S),mul(w1,C));return{d:mul(g,-1),n,c:sub(add(add(add(W,mul(l,EDGE[0])),mul(p,EDGE[1])),add(mul(g,LONG),mul(n,UNDER))),mul(w,o.off))}};
const qOf=({d,n})=>hinged([0,-1,0],UPW,d,n),boneOf=(o,i)=>{const q=qOf(o),t=rotv(q,PLATES[i].c);return[...q,o.c[0]-t[0],o.c[1]-t[1],o.c[2]-t[2]]},melt=(a,b,t)=>{if(t>=1)return b;const q=between(qOf(a),qOf(b),t);return{d:rotv(q,[0,-1,0]),n:rotv(q,UPW),c:a.c.map((x,j)=>mix(x,b.c[j],t))}},puts=(fig,Q,o,i)=>{const q=boneOf(o,i);for(const n of PLATES[i].bones)Q[fig.bone(n)].set(q)};
// how high the middle of a sole's plate is over the road when it is tipped onto its heels by th: on its wheels, and on its heel edge. the axles lie SKEW aslant under it, so that edge is REACH away from the line of the wheels. OVER: where both touch
const TIPS=.0145,REACH=((WIDE*sin(SKEW*DEG))**1.4545+(LONG*cos(SKEW*DEG))**1.4545)**.6875,high_=th=>{const c=cos(th),s=sin(th);return[(SOLE-HUB)*c+TREAD.reduce((m,[r,x])=>max(m,r*c+x*s),0),REACH*s+UNDER*c]},OVER=(()=>{let a=0,b=1.2;for(let i=0;i<30;i++){const t=(a+b)/2,[w,e]=high_(t);w>e?a=t:b=t}return a})();
// plate i when it has tipped so far, round the shoulder of its wheels. at: the road under it, t: which way its toes point, n: the way up there
const tipped=(i,at,t,n,th)=>{const c=cos(th),s=sin(th),e=nrm(part(t,rotv(qOf({d:t,n}),PLATES[i].ahead))),u=sub(mul(n,c),mul(e,s));return{d:rotv(hinged(e,n,add(mul(e,c),mul(n,s)),u),t),n:u,c:add(sub(at,mul(e,TIPS-TIPS*c+(UP+SOLE)*s)),mul(n,max(...high_(th))))}};
// how much of a shoe is below what the figure's file calls its sole
export const SHOE=.0155;
// how low a plate goes, its wheels and its edges: bone q, plate i
const lowOf=(q,i)=>{const p=PLATES[i],c=xf(q,p.c),A=rotv(q,p.ahead)[2],T=rotv(q,p.toes)[2],U=rotv(q,UPW)[2];return min(lowest(q,i),lowest(q,i+2),c[2]-LONG*abs(T)*.97,c[2]-WIDE*abs(A),c[2]-hypot(.075*T,.06*A)*1.3)-max(0,U)*.004};
const swell=(q,a,b)=>sst(a,b,q),turned_=a=>a-2*PI*Math.round(a/2/PI);
export const ending=Rest=>class extends Rest{
  constructor(g){super(g);this.w=0;this.feet=HALT.map(([x,y,yaw])=>({x,y,yaw,p:0,z:0,on:1}));this.In=this.M>0?0:1;this.Ou=1-this.In;if(this.sl!==this.M)this.sl=0;{const m=this.moves;if(m.state==='in'&&m.t>2.34)m.state='hold'}/* he is deep in the slide already: going into it once more would throw the clip back by a quarter of a second, and his hand by 4 cm */{const m=this.moves;if(m.hold<3&&m.ran<0){m.sway=-1;m.hold-=(7*g.vehicle.quick-5)/120}}/* and his arms go on the way they were going: turning round on the line itself they would jump by as much */this.pump=Object.assign(new g.kick.constructor(),g.kick,{ends:1});this.going=!g.kick.legs;g.kick.legs=null/* his feet go on here. the ride below gets others, which nobody sees */;this.sway_=[0,1].map(()=>new this.c.h.constructor());for(const[k,x]of[['h',FACE],['c',FACE-14],['n',FACE-60],['np',10]])this.c[k].x=x}
  // the soles stand on the plates, and on the road with what a shoe has under it. low: how much lower a plate and its foot really stood on a tilted road than reckoned. stepping back he comes down on the balls of his feet, and crouching he stays on them
  z_(f){return f.on?this.B.z+UP+SOLE+this.slope(f.x,f.y):f.z}
  sole(f){const s=super.sole(f);if(!this.bare){s.z+=SHOE;if(f.low&&f.air)s.z-=f.low*(1-sst(0,.6,f.way))}return s}
  // walking he rolls off over his toes, so that no leg is ever quite straight as its foot leaves the road
  walk(){const q=this.q,up=()=>this.feet.forEach((f,i)=>{if(f.air||f.on)return;const s=this.steps.find(s=>s.f===i);f.p=max(this.heel,s&&!s.flat?24*sst(s.t0-.22,s.t0+.02,q):0)});up();this.bare=1;super.walk();this.bare=0;up();if(q<this.T?.down[1])for(const f of this.feet)if(f.air)f.p=20*sst(.35,.8,f.way)*(1-sst(.86,1,f.way))}
  // no foot on the road and no hand: the plates go across in good time for how fast he is, and the slide ends where he wants to stand
  slows(dt,D){const v=this.v,full=v*v/(2*D);if(!this.sl&&this.t>.05&&D<v*ACROSS+v*v/(2*BRAKE)&&(D<6||v>3))this.sl=this.M;
    if(this.sl&&v<.6&&D>1.5)this.sl=0;   // somebody is in his way before that: he stands on them and waits
    return[this.sl?full*sst(.05,.8,this.moves.depth):v<4.6&&D>v*v/3+v?-1.3:.35,full>9?full:0]}
  // going: where a ride comes before the end it has stepped in the moment of the line already, and his feet and hands would take one step too many
  step(dt){super.step(dt);const p=this.pump,on=this.going;this.going=1;p.step(this.me&&on?dt:0,this.v,false,true,false);if(this.me&&on)steps(dt,this.me.mirrored,p);
    // rolling along he draws his S, narrower the slower he gets
    const k=sst(.4,2.2,this.v);Object.defineProperty(this.me,'kick',{configurable:true,value:{now:{...p.now,w:p.now.w*k,a:p.now.a*k,av:p.now.av*k}}})}
  get foot(){return 0}
  // his plates scrape as they do here, not as those of the ride below
  get heard(){return Object.create(super.heard,{kick:{value:this.pump}})}
  // what comes when, in seconds since he stands
  go(){const k=this.pace,m=this.feet.map(midOf),t=[sin(FACE*DEG),cos(FACE*DEG)],r=[t[1],-t[0]],c=[(m[0][0]+m[1][0])/2,(m[0][1]+m[1][1])/2],st=this.steps;this.e=this.M;this.n=this.level(0,0,.3);this.v_=this.v;
    this.plates=m.map((p,i)=>({at:[...p,under_((x,y)=>this.high(x,y),...p,(this.feet[i].yaw+90)*DEG)-this.B.z],n:this.level(...p),a:this.feet[i].yaw,t0:9}));
    [0,1].forEach(i=>{const s=i?1:-1,t0=(i?.70:.22)*k,t1=(i?1.14:.64)*k;st.push({f:i,t0,t1,to:[c[0]-t[0]*BEHIND+r[0]*s*APART,c[1]-t[1]*BEHIND+r[1]*s*APART,FACE+7*s],up:.105,flat:1});this.plates[i].t0=t0+.17*k});
    const o=i=>i===this.Ou?1:0;this.load=[[-.1,.5],[.18,.94],[.36,.84],[.62,.36],[.78,.05],[1.02,.12],[1.24,.5]].map(([t,w])=>[t*k,o(1)?w:1-w]);
    this.T={down:[.90*k,1.56*k],take:1.80*k,up:[1.86*k,2.54*k],clap:2.54*k,let:2.66*k,side:[2.66*k,3.34*k]};this.kick=[-9,-9,-9];this.lift=this.c0=-9;this.mine=2.50*k;
    this.over_(2.56*k,this.home())}
  // over to his place. the foot on that side goes first. the more it is sideways, the less one foot passes the other
  over_(from,to){const st=this.steps,k=this.pace,A=st.at(-2),O=st.at(-1),x0=(A.to[0]+O.to[0])/2,y0=(A.to[1]+O.to[1])/2,a0=(A.to[2]+O.to[2])/2,dx=to.x-x0,dy=to.y-y0,way=hypot(dx,dy),ang=to.a-a0,am=(a0+ang/2)*DEG,side=dx*cos(am)-dy*sin(am),aside=sst(.1,.6,abs(side)/max(.2,way)),n=2*max(2,Math.ceil(way/.52));let t=from,i=side>0?1:0;
    for(let j=0;j<n;j++){const p=mix(min(1,(j+1.15)/(n-1)),2*(Math.floor(j/2)+1)/n,aside),a=(a0+ang*p)*DEG,s=i?1:-1,last=j>=n-2,w=last?.142+.02*this.own(7):.118,on=last?s*.045*this.own(8)-.02:0;st.push({f:i,t0:t,t1:t+.385*k,to:[x0+dx*p+s*w*cos(a)+on*sin(a),y0+dy*p-s*w*sin(a)+on*cos(a),a/DEG+s*(last?15+7*this.own(i?23:22):7)],up:.065+.02*min(1,way)});
      const o=i===this.Ou?1:0,b=this.load.at(-1);this.load.push([max(b[0]+.02,t-.35),b[1]],[t-.03,o?.05:.95]);t+=.43*k;i=1-i}
    const b=this.load.at(-1);this.load.push([max(b[0]+.02,t-.22),b[1]],[t+.22,.5]);this.busy=t;this.face=to.a}
  home(){const o=super.home();return{...o,a:FACE+turned_((o.a-FACE)*DEG)/DEG}}
  leave(){const q=this.q,E=this.g.events;for(const p of this.plates)if(q>p.t0+.17&&!p.told){p.told=1;E.push(['knock',.10])}if(q>=this.T.clap&&!this.told){this.told=1;E.push(['knock',.22])}if(q>=this.busy+.1&&this.phase==='off')this.phase='wait'}
  // up on the balls of his feet as he goes down, and still a little as he gets up
  get heel(){if(this.rolls)return 0;const{down,up}=this.T;return 17*swell(this.q,...down)*(1-swell(this.q,mix(...up,.45),up[1]+.05))}
  get deep(){if(this.rolls)return 0;const{down,up}=this.T;return swell(this.q,...down)*(1-swell(this.q,...up))}
  // the plates while they lie on the road, from where they stood under his soles (was): they tip over as soon as the foot lets go of them, and come to lie with a small bounce
  lies(i){const p=this.plates[i],x=(this.q-p.t0)/.17,th=OVER*(x<0?0:x<1?x*x:1-.10*abs(sin(PI*(x-1)*1.35))*Math.exp(-2.2*(x-1))),n=p.n,t=part([sin(p.a*DEG),cos(p.a*DEG),0],n);const l=tipped(i,p.at,t,n,th);return p.was?melt(p.was,l,sst(-.6,1,x)):l}
  body(dt){if(!this.rolls&&this.q>=this.mine){super.body(dt);return}
    const c=this.c,q=this.q,f=this.feet,own=this.own,to=(n,x,w)=>c[n].to(x,w,dt),roll=this.rolls,A=this.arm,k=this.deep;this.wait(dt);if(roll)this.n=this.level(0,0,.3);
    // the pose of the ride is seen until he has nearly stopped. then he comes up out of the slide, and stands
    this.w=clamp(this.w+(!roll||this.sl&&this.v<BRAKE*.30?dt/.68:-dt/.22),0,1);if(!roll&&this.w===1)this.sl=0;
    const l=roll?.5:line_(this.load,q),mid=F=>[F.x-sin(F.yaw*DEG)*.045,F.y-cos(F.yaw*DEG)*.045],In=f[roll?0:this.In],Ou=f[roll?1:this.Ou],a=mid(In),b=mid(Ou),ya=(In.yaw+Ou.yaw)/2,back=.03+DEEP.back*k;this.l=l;
    to('hx',mix(a[0],b[0],.5+(l-.5)*.84)-sin(ya*DEG)*back,11);to('hy',mix(a[1],b[1],.5+(l-.5)*.84)-cos(ya*DEG)*back,11);to('fx',.028+DEEP.fx*k,13);
    const seen=this.gaze();to('h',ya,10);to('hp',5+DEEP.hp*k,12);to('hr',0,8);to('c',ya+(roll?-10:0),8);to('cp',8+DEEP.cp*k,12);to('cr',0,6);
    {const a=turned_((seen.a-c.c.x)*DEG)/DEG;to('n',c.c.x+clamp(a,-68,68),roll?6:seen.w);to('np',clamp(seen.b,-22,60),8);to('nr',0,5)}
    A.forEach((g,i)=>[4+26*k,22,24].forEach((x,j)=>g[j].to(x,7,dt)));const o=[0,0];o[this.In??0]=1-l;o[this.Ou??1]=l;this.height(dt,o)}
  // he walks with softer knees than he stands: a leg that is all but straight would snap as its foot leaves the road
  height(dt,load){const f=this.c.fx,x=f.x,q=this.q;if(!this.rolls)f.x+=.05*sst(this.mine-.25,this.mine,q)*(1-sst(this.busy-.1,this.busy+.5,q));super.height(dt,load);f.x=x}
  gaze(){const q=this.q,h=this.c.h.x;if(this.rolls)return{a:FACE-50,b:8,w:6};if(q<this.T.up[0]+.25){const w=sst(.1,.6,q);return{a:mix(FACE-46,FACE,w),b:mix(10,56,w),w:7}}const r=super.gaze();return{...r,a:h+turned_((r.a-h)*DEG)/DEG}}
  get carries(){return[-3,20,18]}
  get loaded(){return true}
  // he looked where the ride took him, and goes on from there: the pose of the ride is seen on, so nothing hides a jerk of head and shoulders at the line
  eye(x,dt){return this.eyed=mix(x,this.eyed??this.g.gaze,Math.exp(-4*dt))}
  // the hand with the plates swings a little after him as he walks
  hold(dt){const c=this.c,A=c.h.x*DEG,vx=c.hx.v,vy=c.hy.v;this.sway_[0].to(-(vx*cos(A)-vy*sin(A))*.10,6,dt);this.sway_[1].to(-(vx*sin(A)+vy*cos(A))*.16,6,dt)}
  get deck(){return{A:[0,0,0],c:add(mul(this.n||UPW,UP),[0,0,0]),a:[0,1,0],n:UPW}}
  get tip(){return 0}get grip(){return 0}get held(){return 0}
  lay(fig,Q,R){laid_(fig,Q,R);return Q}
};
// THUMB: how it closes on the edge of a plate, for the hand that keeps them and for the other one: how its root turns (along the fingers, out of the palm, across the hand) and how far its two joints bend round CURL, radians. it goes round the puck in his palm, which leaves it no way over the plate, and its tip lies on the edge beside the fingers
const THUMB=[[[-.316,-.751,-.365],.160,.407],[[-.141,-.624,-.369],.080,.319]],CURL=[.584,-.812,0],closes=(fig,Q,a,w,[root,...bends])=>{if(w<=0)return;const h=Q[a.hand],l=rotv(h,a.along),p=rotv(h,a.palm),c=cross(l,p),s=a.side,on=v=>add(add(mul(l,v[0]*s),mul(p,v[1]*s)),mul(c,v[2])),r=on(root),t=len(r),R0=spin(mul(r,1/t),t*w),x=rotv(R0,on(CURL)),b=[1,2,3].map(j=>fig.bone(`thumb_0${j}_${s>0?'l':'r'}`));b.forEach((k,j)=>{const R=j?spin(x,bends[j-1]*w):R0,o=xf(Q[k],fig.skel.J[k]);for(const e of b.slice(j))about(Q[e],R,o,o)})};
const line_=(l,t)=>{if(t<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(t<l[i][0])return mix(l[i-1][1],l[i][1],sst(l[i-1][0],l[i][0],t));return l.at(-1)[1]};
// on the bones
const laid_=(fig,Q,R)=>{
  // where his soles really are as he comes to a stop: there they stay
  if(R.rolls&&R.w>0&&!R.took){R.took=1;const o=R.root(),r=R.road,M=R.M,T=v=>[dot(v,o.r)*M,dot(v,o.f),v[2]],D=hinged([0,1,0],UPW,T(r.f),T(r.up)),d=T(sub(r.P,o.P));fig.legs.forEach((g,i)=>{const F=Q[g.ft],b=add(rotv(D,xf(F,fig.skel.J[fig.bone(i?'ball_r':'ball_l')])),d),t=rotv(D,rotv(F,[0,-1,0]));Object.assign(R.feet[i],{x:b[0]+R.c.hx.x,y:b[1]+R.c.hy.x,yaw:FACE+turned_(atan2(t[0],t[1])-FACE*DEG)/DEG})})}
  rests(fig,Q,R);const o=R.root(),o_=o,x0=R.c.hx.x,y0=R.c.hy.x,dz=R.B.z-o.P[2],at=p=>[p[0]-x0,p[1]-y0,p[2]+dz],q=R.q,T=R.T;
  // plates he stands on: all wheels on the road, and the sole on the plate
  fig.legs.forEach((g,i)=>{if(!R.feet[i].on||!R.w)return;const F=Q[g.ft],u=rotv(F,[0,0,GRIP]),P=[...F];for(let k=4;k<7;k++)P[k]-=u[k-4];const m=xf(P,PLATES[i].c),n=R.w<1&&R.rolls?R.n:R.level(m[0]+x0,m[1]+y0),A=rotv(P,PLATES[i].ahead),z=under_((x,y)=>R.high(x,y),m[0]+x0,m[1]+y0,atan2(A[0],A[1]))-o.P[2],e=R.w*(min(lowest(P,i,n),lowest(P,i+2,n))-m[0]*n[0]-m[1]*n[1]-z*n[2])/n[2];P[6]-=e;F[6]-=e;R.feet[i].low=e;for(const b of g.sole)if(b!==g.ft)Q[b][6]-=e;bendTo(Q,g,xf(Q[g.th],g.S),xf(F,g.W));for(const b of PLATES[i].bones)Q[fig.bone(b)].set(P);if(R.plates){const c=xf(P,PLATES[i].c);R.plates[i].was={d:rotv(P,PLATES[i].toes),n:rotv(P,UPW),c:[c[0]+x0,c[1]+y0,c[2]-dz]}}});
  if(R.rolls)return;
  const h=R.c.h.x*DEG,r=[cos(h),-sin(h),0],f=[sin(h),cos(h),0],m=fig.more||{belly:0,thigh:0,wide:0},b=(x,y,z)=>add(add(mul(r,x),mul(f,y)),[0,0,z]);
  // on the road, each for itself
  const lie=i=>{const p=R.lies(i);return{...p,c:at(p.c)}};[0,1].forEach(i=>{if(!R.feet[i].on&&(q<T.take))puts(fig,Q,lie(i),i)});
  if(q<T.take-.70)return;
  // where the hand is that keeps them, i: that one, s: on which side of him, k: its plate
  const i=R.In,s=i?1:-1,a=fig.arms[i],free=fig.arms[1-i],up=swell(q,T.take+.03,T.clap-.02),side=swell(q,...T.side),S=xf(Q[a.up],a.S),
    front=(()=>{const F=FRONT,g=add(mul(f,cos(F.down)),[0,0,-sin(F.down)]),y=F.yaw,n=add(mul(r,-s*cos(y)),mul(part(f,g),sin(y)));return{d:mul(g,-1),n:part(n,g),c:b(s*F.x,F.y+m.belly*.6,F.z)}})();
  const Ho=HOLDS[0],Go=HOLDS[1],goes=(A,B,t)=>{const q0=hinged([0,0,1],[0,1,0],A.l,A.p),q1=hinged([0,0,1],[0,1,0],B.l,B.p),q=between(q0,q1,t);return{l:rotv(q,[0,0,1]),p:rotv(q,[0,1,0]),W:A.W.map((v,j)=>mix(v,B.W[j],t))}};
  // the arm at his side: the hand hangs straight and its palm looks back, so that the wheels point ahead and behind, and it is far enough out that they stay clear of his thigh
  const sw=R.sway_,hang=(()=>{const y=78*DEG,l=nrm(add([0,0,-1],add(mul(r,sw[0].x),mul(f,.06+sw[1].x)))),p=part(add(mul(r,-s*cos(y)),mul(f,-sin(y))),l),g=fig.legs[i],T0=xf(Q[g.th],g.S),K0=xf(Q[g.ca],g.E),leg=t=>s*dot(sub(add(T0,mul(sub(K0,T0),t)),[0,0,0]),r),x0=.335+max(0,m.thigh)+m.wide*.8,e=max(leg(.45),leg(.75))+.20+max(0,m.thigh)+m.wide*.5-x0,x=s*(x0+(e+sqrt(e*e+.0009))/2),w=b(x,.03,0),L=(a.A+a.B)*.975,v=[w[0]-S[0],w[1]-S[1]];return{l,p,W:[w[0],w[1],S[2]-sqrt(max(.04,L*L-v[0]*v[0]-v[1]*v[1]))]}})();
  const reach=(a,H,w,e=0)=>{const h=Q[a.hand],W0=xf(h,a.W);fig.reach(Q,a,W0.map((x,j)=>mix(x,H.W[j],w)),between([...h.slice(0,4)],hinged(a.along,a.palm,H.l,H.p),w),e*a.side*w)};
  // down to them, and up again: past the knees in front of him, not through them
  const way=(j,B,a,o)=>{const A=lie(j),H=goes(handOf(A,a,o),handOf(B,a,o),up);H.W=add(H.W,mul(f,FRONT.bow*sin(PI*up)));return H},near=sst(T.take-.66,T.take-.02,q);
  // and none of them dips into the road on its way: the hand is held so much higher
  const clear=(H,j,a,o)=>{const P=inHand(H.l,H.p,H.W,a,o),e=.018*sst(T.take,T.take+.2,q)-(lowOf(boneOf(P,j),j)-(R.high(P.c[0]+x0,P.c[1]+y0)-o_.P[2]));H.W[2]+=(e+sqrt(e*e+4e-6))/2-.001;return H};
  // from there to his side it goes round his thigh on the outside, not through it: first aside, then down
  const around_=H=>{const k=sin(PI*side)**2,A=dot(handOf(front,a,Ho).W,r),B=dot(hang.W,r);H.W=add(H.W,add(mul(f,.09*k),mul(r,(B-A)*(sst(0,.68,side)-side)+s*.03*k)));return H};
  let H=q<T.take?handOf(lie(i),a,Ho):side>0?around_(goes(handOf(front,a,Ho),hang,side)):clear(way(i,front,a,Ho),i,a,Ho);reach(a,H,near,mix(Ho.low,Ho.high,up)*(1-side));
  let P=null;if(q>=T.take){const h=Q[a.hand];P=inHand(rotv(h,a.along),rotv(h,a.palm),xf(h,a.W),a,Ho);P=melt(lie(i),P,sst(T.take,T.take+.10,q));puts(fig,Q,P,i)}
  // the other one: the plate comes from the side until it lies on the first
  const mate=P&&{d:P.d,n:mul(P.n,-1),c:add(P.c,mul(P.n,PAIR_))},off=sst(T.let,T.let+.42,q),j=1-i;
  if(off<1){let G;if(q<T.take)G=handOf(lie(j),free,Go);else{const gap=.24*(1-sst(T.clap-.34,T.clap,q)),B={...mate,c:add(mate.c,mul(P.n,gap))};G=q<T.clap?clear(way(j,B,free,Go),j,free,Go):handOf(mate,free,Go);if(q>=T.clap)G.W=add(G.W,add(mul(G.p,-.10*sst(0,.7,off)),mul(G.l,-.05*sst(0,.5,off))))}reach(free,G,near*(1-off),mix(Go.low,Go.high,up))}
  // the empty hand keeps clear of his thigh while he walks
  if(off>.4&&!(R.akimbo>.5)){const g=fig.legs[j],o=-s,h=Q[free.hand],W=xf(h,free.W),A=xf(Q[g.th],g.S),K=xf(Q[g.ca],g.E),t=clamp((A[2]-W[2]+.09)/max(.1,A[2]-K[2]),0,1),e=o*dot(sub(add(A,mul(sub(K,A),t)),W),r)+.155+max(0,m.thigh)+m.wide*.4;fig.reach(Q,free,add(W,mul(r,o*(e+sqrt(e*e+.0004))/2*sst(.4,1,off)*(1-sst(0,.5,R.akimbo||0)))),[...h.slice(0,4)])}
  if(P){if(q<T.clap){const h=Q[free.hand];R.own_=melt(lie(j),inHand(rotv(h,free.along),rotv(h,free.palm),xf(h,free.W),free,Go),sst(T.take,T.take+.10,q));puts(fig,Q,R.own_,j)}else puts(fig,Q,R.own_?melt(R.own_,mate,sst(T.clap,T.clap+.07,q)):mate,j)}
  // the fingers of a hand that holds one lie flat on its lower side, where rest.js curls those of an empty one a little: they would come out through it. and the thumbs close on the edge
  const shut=sst(T.take-.12,T.take+.06,q),curl=R.w*mix(.30,.12,R.akimbo||0);[[a,shut],[free,shut*(1-off)]].forEach(([a,w],i)=>{if(w<=0)return;fig.clench(Q,a,-curl*w);closes(fig,Q,a,w,THUMB[i])})
};
