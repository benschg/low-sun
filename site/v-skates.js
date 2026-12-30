// Freeskates: two small plates of aluminium, one under each foot, and under each of them two wheels one behind the other. Nothing joins them. What they are like to ride stands in vehicles.js, how such a thing is built up in shapes.js
// The measures are those of real ones: a plate of 187 by 148 mm, 96 mm over the road, wheels of 72 by 43 mm, 104 mm from axle to axle, the wheels held between two cheeks. The foot stands across, its middle on the middle of the plate. The line of the wheels does not run square to the foot but SKEW degrees off it, on the left one the other way than on the right: so both roll straight down the road while the toes of the front foot point a little ahead and those of the rear one a little back
// ---------- which bones, and what lies where
// The plate of the left foot hangs on wheel_fl with its front wheel, its rear wheel on wheel_bl. The right one on wheel_fr and wheel_br. So they can come off his feet, in a fall or into his hand; as long as he stands on them move() below lets them go wherever the soles go, and the two bones of one plate always turn together. At rest they lie under the feet of the resting figure (left foot at x .199, toes to -y), where the longboard would have its deck: z is counted from the bone of the deck, SOLE over it is where he stands. So one side is the mirror image of the other, which a fall of somebody goofy needs (turned in main.js)
// The bone of the deck carries nothing. It is the middle between both feet, SPAN ahead of it stands the front plate, SPAN behind it the rear one. In vehicles.js: up, hub, r as ever. half: from there to the outermost point of a wheel, wide: half a plate along the foot, axle: from there to the middle of a plate, track: 0, all four wheels run in one line, shift: as ever
import {Shape,frame,bent,mix,sst,blend,noise,n2} from './shapes.js';
import {POSES,STAGE,LIM,frames,qaxes,bent as bends,far,over,least} from './moves.js';import {rotv,xf,qm,spin,arc,about,hinged,part,len,between} from './motion.js';import {clamp,cross,nrm,sub,add,mul} from './world.js';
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
// a slide on the heels: both plates across, tilted back onto their heels. he looks down the road and sits back against it, arms out
const HEEL=as(POSES.HEEL,{board:[.02,.2,-68,-22],hips:[-.125,-.31,.585],pelvis:[18,-3,8],chest:[28,42,8],head:[2,16,2],kneeF:[.14,.9,.2],kneeR:[.54,1.08,.2],
  upL:[.62,-.3,-.72],foreL:[.66,.1,-.6],palmL:[-.3,.1,-.9],wristL:[-6,0,.32],upR:[.7,.52,.02],foreR:[.52,.8,.16],palmR:[-.2,.1,-1],wristR:[-8,0,.3],bladeL:[0,0],bladeR:[0,0]}),HEEL4={...HEEL,hips:[-.115,-.32,.6],chest:[32,38,6],upL:[.80,-.16,-.30],upR:[.76,.40,-.18]};
const HEEL1=as(POSES.HEEL1,{board:[0,.01,-6,-1],hips:[-.275,-.055,.755],pelvis:[72,28,2],chest:[44,58,3],head:[5,29,3],upL:[.48,.36,-.70],foreL:[.40,.80,-.30],palmL:[-.4,-.1,-.9],wristL:[0,0,.36],upR:[.70,-.52,-.32],foreR:[.52,-.02,-.72],palmR:[-.4,-.05,-.8],wristR:[-2,0,.36]}),HEEL2=as(POSES.HEEL2,{board:[.01,.10,-38,-10],hips:[-.200,-.215,.695],pelvis:[41,14,1],chest:[28,53,3],head:[2,21,1],kneeF:[.62,.95,.1],kneeR:[.82,.71,.1],upL:[.66,.10,-.60],foreL:[.62,.62,-.36],palmL:[-.3,.1,-.9],wristL:[-4,0,.34],upR:[.80,.12,-.24],foreR:[.66,.62,-.10],palmR:[-.3,.05,-.9],wristR:[-5,0,.33],bladeL:[0,0]});
// and on the toes: he faces back up the road and leans into it, and looks over his shoulder where he goes
const TOE=as(POSES.TOE,{board:[.02,.2,68,24],hips:[-.035,.175,.825],pelvis:[155,22,6],chest:[121,38,12],head:[62,15,2],kneeF:[.54,-.95,.1],kneeR:[.02,-1,.1],
  upL:[.84,-.02,-.24],foreL:[.80,.36,.0],palmL:[.0,.1,-1],wristL:[-8,0,.3],upR:[.62,.3,-.66],foreR:[.52,.4,-.62],palmR:[-.3,.0,-.9],wristR:[-6,0,.32],bladeL:[0,0],bladeR:[0,0]}),TOE4={...TOE,hips:[-.025,.165,.837],chest:[117,35,10],upL:[.88,-.02,-.08],upR:[.70,.24,-.56]};
const TOE1=as(POSES.TOE1,{board:[0,.01,6,1],hips:[-.270,.000,.770],pelvis:[84,29,3],chest:[59,57,3],head:[12,29,3],upL:[.60,.20,-.60],foreL:[.52,.62,-.36],palmL:[-.3,0,-.9],wristL:[-2,0,.35],upR:[.62,-.44,-.44],foreR:[.44,.10,-.72],palmR:[-.4,-.05,-.8],wristR:[-2,0,.36],bladeR:[0,0]}),TOE2=as(POSES.TOE2,{board:[.01,.10,38,12],hips:[-.160,.120,.815],pelvis:[118,23,5],chest:[90,44,6],head:[36,20,3],kneeF:[.96,-.67,.1],kneeR:[1.01,-.99,.1],upL:[.78,.02,-.36],foreL:[.70,.50,-.10],palmL:[-.1,.05,-1],wristL:[-6,0,.32],upR:[.72,.08,-.56],foreR:[.60,.54,-.40],palmR:[-.3,-.0,-.9],wristR:[-4,0,.34],bladeR:[0,0]});
const slide=(a,b,c,d)=>[[0,LOW],[.06,LOW],[.55,LOW2],[1.04,LOW],[1.15,LOW],[1.47,a],[1.80,b],[2.34,c],[3.26,d]],OPEN=as(POSES.WIDE,{hips:STAND.hips,pelvis:STAND.pelvis,chest:STAND.chest});
export const tracks=[slide(TOE1,TOE2,TOE,TOE4),slide(HEEL1,HEEL2,HEEL,HEEL4),[[0,LOW],[.2,LOW],[.51,RISE],[.83,RISE2],[1.1,STAND],[1.15,STAND],[1.76,STAND2],[2.42,STAND3],[3,STAND],[3.05,STAND],[4.02,OPEN],[5.1,OPEN]]];
export const HOW={LOW,LOW2,RISE,RISE2,STAND,STAND2,STAND3,TOE1,TOE2,TOE,TOE4,HEEL1,HEEL2,HEEL,HEEL4};
// ---------- what he does with it
const UPW=[0,0,1],GRIP=STAGE.GRIP,TAU=2*PI,back_=q=>[q[0],-q[1],-q[2],-q[3]];
// free: no hand goes down to the road in a slide
export const free=true;
// the bones of a leg for a hip at S and an ankle at W: the knee stays on the side where it was, turn degrees farther round
const knee=(Q,g,S,W,turn=0)=>{const A=xf(Q[g.th],g.S),E=xf(Q[g.th],g.E),K=xf(Q[g.ca],g.E),F=xf(Q[g.ca],g.W),n0=nrm(sub(F,A)),e0=part(sub(E,A),n0),h0=cross(n0,e0),v=sub(W,S),l=len(v),n=mul(v,1/l),D=min(l,g.A+g.B-.0015),c=clamp((g.A*g.A+D*D-g.B*g.B)/(2*g.A*D),-1,1),u=rotv(spin(n,turn*DEG),part(rotv(arc(n0,n),e0),n)),E1=add(S,add(mul(n,g.A*c),mul(u,g.A*sqrt(1-c*c))));return{A,E,K,F,h0,E1,h1:cross(n,u),W,S,l}};
const bendTo=(Q,g,S,W,turn)=>{const k=knee(Q,g,S,W,turn);about(Q[g.th],hinged(sub(k.E,k.A),k.h0,sub(k.E1,S),k.h1),k.A,S);about(Q[g.ca],hinged(sub(k.F,k.K),k.h0,sub(W,k.E1),k.h1),k.K,k.E1)};
// puts a plate, and the foot that stands on it, on the road at x, y: which way it rolls, clockwise from straight ahead, and how far it is tilted to its right, both in radians. h: how high the road is there. all four wheels are on the road afterwards
const under=(q,i,h)=>min(lowest(q,i),lowest(q,i+2))-h,place=(F,i,[x,y],yaw,tilt,h=0)=>{const p=PLATES[i],q=qm(spin([sin(yaw),cos(yaw),0],tilt),spin(UPW,PI-yaw-(90-(i?-1:1)*SKEW)*DEG)),m=rotv(q,[p.c[0],p.c[1],-UP]),P=[q[0],q[1],q[2],q[3],x-m[0],y-m[1],h-m[2]];P[6]-=under(P,i,h);const g=rotv(q,[0,0,GRIP]);for(let k=0;k<4;k++)F[k]=q[k];for(let k=0;k<3;k++)F[4+k]=P[4+k]+g[k]};
// and how it stands: where it touches the road, which way it rolls, how far it is tilted
const reads=(F,i)=>{const p=PLATES[i],a=rotv(F,p.ahead),u=rotv(F,UPW),yaw=atan2(a[0],a[1]);return{at:xf(F,[p.c[0],p.c[1],-UP-GRIP]),yaw,tilt:asin(clamp(u[0]*cos(yaw)-u[1]*sin(yaw),-1,1))}};
// a punch: he stands across, so his chest comes round to the road ahead for it, and to his right he strikes with the arm that is there. otherwise the front one would go across his face or into his side
const turned=j=>{if(!j)return 0;if(j.o>0&&j.q)j.q.arm??=1;return sst(0,.14,j.t)*(1-sst(.62,1,j.t))};
// the S. IDLE: how far to each side a foot goes as he rolls along, slowly and fast, PUMP: and as he pumps, metres. STEEP: how far at most a foot goes aside for each metre ahead: at a walk the S gets narrower, or no ankle would follow it. LAG: the rear foot comes that much of a beat later. LEAN: how much of the lean into a bend a plate takes part in. TIP: how much of what an S that narrow would ask for a plate is tilted
const IDLE=[.058,.006],WIDTH=.135,STEEP=.36,LAG=.25,LEAN=.72,TIP=.42;
// an arm that balances goes up and back only as far as a shoulder turns: these poses hold both arms out already, and higher in a slide than on a longboard, where one hand is on the road
const most=(x,l)=>l*Math.tanh(x/l),calmer=([up,round,...q],sl)=>[up>0?most(up,mix(.62,.42,sl)):up,most(round,mix(.55,.45,sl)),...q];
export const pushing=(fig,Q,K,lean,high)=>{const D=rotv(Q[fig.deck],[0,1,0]),across=abs(atan2(D[0],D[1])),t=TAU*K.x,calm=(1-.6*sst(.05,.40,abs(lean)))*(1-sst(.05,.5,across)),w=TAU*K.rate,A0=K.w*calm*mix(mix(...IDLE,sst(3,19,K.v)),WIDTH,K.k),A=A0/sqrt(1+(A0*w/STEEP/max(1.2,K.v))**2),turn=A*w/max(1.2,K.v),tip=TIP*Math.atan(A*w*w/9.81),o=new Float64Array(7),x=[0,0];fig.skates??=[0,0];
  fig.legs.forEach((g,i)=>{const a=t-i*TAU*LAG,F=reads(fig.leaned(0,g.ft,o),i);x[i]=A*sin(a);const p=[F.at[0]+x[i]*cos(F.yaw),F.at[1]-x[i]*sin(F.yaw)],h=fig.skates[i]=high?-high([p[0],p[1],0]):0,S=xf(Q[g.th],g.S);place(Q[g.ft],i,p,F.yaw+Math.atan(turn*cos(a)),F.tilt+LEAN*lean*cos(F.yaw)-tip*sin(a),h);for(const b of g.sole)if(b!==g.ft)Q[b].set(Q[g.ft]);bendTo(Q,g,S,xf(Q[g.ft],g.W))});
  // rest: only one hand is on his back, and that one is brought there by laid() below
  // hips and chest work with it: the hips go after the feet and turn with the line between them, the shoulders turn against that, and in each of the two bends he sinks
  const k=A0/WIDTH,s=(l,n=1)=>sin(n*t-l),sl=sst(.1,.9,across),life=l=>{const p=turned(l.jab);return{...l,rest:0,knee:l.knee.map(q=>q*(1-sl)),d:[l.d[0]+.45*A*s(1.5),l.d[1],l.d[2]+k*(-.052-.034*Math.cos(2*t-1.2))],hip:[l.hip[0],l.hip[1]-.10*k*s(1.3),l.hip[2]+.3*p-.20*k*s(.8+PI/2)],body:[l.body[0]+.05*k,l.body[1]+.10*k*s(1.6),l.body[2]+.6*p+.26*k*s(.5+PI/2)],arm:l.arm.map((q,i)=>{const e=i?-1:1;q=calmer(q,sl);return[q[0]+.10*k*s(1.1,2),q[1]+.42*k*s(.2+PI/2),q[2]+.16*k*e*s(.6),q[3]]})}};
  return{front:0,back:0,high:0,body:0,arms:0,life}};
// the rear hand lies on his back when he is folded up and hangs at his side otherwise. on its way between the two it goes round his hip and his thigh on the outside, however the poses are mixed: next to them and in front it is at least that far out. ROUND: how far, and from where to where, metres
const ROUND=[.17,-.20,-.02],aside=(fig,Q)=>{const a=fig.arms[1],[A,B]=fig.legs.map(g=>xf(Q[g.th],g.S)),d=sub(B,A),R=nrm([d[0],d[1],0]),W=xf(Q[a.hand],a.W),v=sub(W,B),y=v[1]*R[0]-v[0]*R[1],o=ROUND[0]*sst(ROUND[1],ROUND[2],y)*(1-sst(-.04,.10,v[2]))-v[0]*R[0]-v[1]*R[1],e=(o+sqrt(o*o+.0016))/2;if(e>.004)fig.reach(Q,a,add(W,mul(R,e-.004)),[...Q[a.hand].slice(0,4)])};
// folded up the rear hand lies on the small of his back, and stays there however the ride turns hips and chest: it goes where the clip has it on that part of him
const laid=(fig,Q,v)=>{const w=v.life.rest,a=fig.arms[1],b=fig.back[1][0];if(w<.001)return;const L=fig.leaned(v.lean,b,new Float64Array(7)),h=fig.leaned(v.lean,a.hand,new Float64Array(7)),B=Q[b],t=qm(B,back_(L)),d=rotv(t,sub(xf(h,a.W),L.slice(4))),W=xf(Q[a.hand],a.W);fig.reach(Q,a,add(mul(W,1-w),mul(add([B[4],B[5],B[6]],d),w)),between([...Q[a.hand].slice(0,4)],qm(t,[...h.slice(0,4)]),w))};
// both soles stay flat on their plates. when a knee would go farther over the foot than the ankle bends, the hips go back or up or aside, the knee opens, or the plate tilts a little more: whichever takes least. seven numbers: hips right, ahead, up (centimetres), each knee, each plate (degrees)
const GIVE=[.22,.30,.22,.12,.12,.40,.40];
export const feet=(fig,Q,v)=>{const{t}=frames(fig),hq=qm(Q[fig.back[0][0]],t),H=v.life?.kick&&fig.skates||[0,0],L=fig.legs.map((g,i)=>{const F=Q[g.ft],p=PLATES[i],r=reads(F,i),S=xf(Q[g.th],g.S),K=xf(Q[g.ca],g.E),W=xf(F,g.W);return{g,i,r,S,W,axis:rotv(F,p.ahead)}});
  const at=v=>{const s=[v[0]*.01,v[1]*.01,v[2]*.01],l=[],r=[];for(const{g,i,r:P,S,W,axis}of L){const R=spin(axis,v[5+i]*DEG),W1=add(P.at,rotv(R,sub(W,P.at))),k=knee(Q,g,add(S,s),W1,v[3+i]),a=bends(qaxes(sub(k.E1,W1),k.h1),qm(qm(R,Q[g.ft]),t)),e=far(a,LIM.ankle),h=far(bends(hq,qaxes(sub(k.S,k.E1),k.h1)),LIM.hip[i]);
      r.push(1.5*e[0],1.5*e[1],...h,3*over((.270-k.l)*100),3*over((k.l-(g.A+g.B)*.99)*100),over(abs(P.tilt/DEG+v[5+i])-27))}
    let low=0;for(const x of r)low+=x;for(let i=0;i<7;i++)r.push(GIVE[i]*v[i]);return{r,low,s}};
  const held=v.life?.rail&&fig.arms[v.life.rail.k.arm],rail=held&&[xf(Q[held.hand],held.W),[...Q[held.hand].slice(0,4)]],none=[0,0,0,0,0,0,0];let o=at(none);if(o.low>.01)o=least(at,7,24,25);const V=o.v||none,s=o.s;
  if(V!==none)for(let b=0;b<fig.n;b++)if(!fig.board.includes(b)&&!fig.legs.some(g=>b===g.th||b===g.ca)){Q[b][4]+=s[0];Q[b][5]+=s[1];Q[b][6]+=s[2]}
  for(const{g,i,r,S}of L){place(Q[g.ft],i,r.at,r.yaw,r.tilt+V[5+i]*DEG,H[i]);for(const b of g.sole)if(b!==g.ft)for(let k=0;k<7;k++)Q[b][k]=Q[g.ft][k];bendTo(Q,g,add(S,s),xf(Q[g.ft],g.W),V[3+i])}
  // the hand on a pickup's tailgate stays on it, though the hips have moved
  if(held)fig.reach(Q,held,...rail);if(v.life&&!v.life.jab&&held!==fig.arms[1]){laid(fig,Q,v);aside(fig,Q)}};
// the plates are where the soles are: both bones of each take the turn of the foot
export const move=(fig,Q)=>{fig.legs.forEach((g,i)=>{const F=Q[g.ft],u=rotv(F,[0,0,GRIP]);for(const n of PLATES[i].bones){const q=Q[fig.bone(n)];for(let k=0;k<7;k++)q[k]=F[k]-(k>3?u[k-4]:0)}})};
