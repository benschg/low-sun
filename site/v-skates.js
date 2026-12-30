// Freeskates: two small plates of aluminium, one under each foot, and under each of them two wheels one behind the other. Nothing joins them. What they are like to ride stands in vehicles.js, how such a thing is built up in shapes.js
// The measures are those of real ones: a plate of 187 by 148 mm, 96 mm over the road, wheels of 72 by 43 mm, 104 mm from axle to axle, the wheels held between two cheeks. The foot stands across, its middle on the middle of the plate. The line of the wheels does not run square to the foot but SKEW degrees off it, on the left one the other way than on the right: so both roll straight down the road while the toes of the front foot point a little ahead and those of the rear one a little back
// ---------- which bones, and what lies where
// The plate of the left foot hangs on wheel_fl with its front wheel, its rear wheel on wheel_bl. The right one on wheel_fr and wheel_br. So they can come off his feet, in a fall or into his hand; as long as he stands on them move() below lets them go wherever the soles go, and the two bones of one plate always turn together. At rest they lie under the feet of the resting figure (left foot at x .199, toes to -y), where the longboard would have its deck: z is counted from the bone of the deck, SOLE over it is where he stands. So one side is the mirror image of the other, which a fall of somebody goofy needs (turned in main.js)
// The bone of the deck carries nothing. It is the middle between both feet, SPAN ahead of it stands the front plate, SPAN behind it the rear one. In vehicles.js: up, hub, r as ever. half: from there to the outermost point of a wheel, wide: half a plate along the foot, axle: from there to the middle of a plate, track: 0, all four wheels run in one line, shift: as ever
import {Shape,frame,bent,mix,sst,blend,noise,n2} from './shapes.js';
import {TRACKS,POSES,STAGE} from './moves.js';import {rotv,xf} from './motion.js';
const {abs,sin,cos,acos,atan2,PI,max,min,sign,hypot,sqrt}=Math,DEG=PI/180;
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
// ---------- how one stands on it. for now only so that both plates stand flat: up, and low. an ankle gives 30 degrees, so the lower he gets the farther his hips go back behind his heels, and the chest comes down to meet that. the slides are those of the longboard on these feet
const seen=new Map(),on=(p,o={})=>{if(!seen.has(p))seen.set(p,{...p,...FEET,kneeF:[.97,.24,.05],kneeR:[.97,-.16,.05],...o});return seen.get(p)},UPRIGHT={hips:[-.185,.070,.985],pelvis:[80,20,0],chest:[60,33,0]};
export const LOW=on(POSES.TUCK,{hips:[-.285,.060,.775],pelvis:[80,42,2],chest:[56,66,4],head:[6,34,0],backL:[0,.10,.142,1.045],backR:[0,-.11,.155,1],upL:[.45,.55,-.70],foreL:[.05,.95,-.10],palmL:[-.45,-.25,-.8],wristL:[4,4,.42],upR:[.50,-.55,-.62],foreR:[.35,-.75,-.45],palmR:[-.45,-.25,-.8],wristR:[4,4,.42]}),UPR=on(POSES.STAND,UPRIGHT);
export const tracks=[...TRACKS.slice(0,2).map(l=>l.map(([t,p])=>[t,p===POSES.TUCK||t<1.2?LOW:on(p)])),[[0,LOW],[.2,LOW],[1.1,UPR],[1.15,UPR],[1.76,on(POSES.STAND2,UPRIGHT)],[2.42,on(POSES.STAND3,UPRIGHT)],[3,UPR],[3.05,UPR],[4.02,on(POSES.WIDE,UPRIGHT)],[5.1,on(POSES.WIDE,UPRIGHT)]]];
// the plates go where the soles are: each of its bones takes the turn of the foot
export const move=(fig,Q)=>{for(const p of fig.skates??=PLATES.map(p=>[p.foot,...p.bones].map(fig.bone))){const f=Q[p[0]],[w,x,y,z]=f,l=STAGE.GRIP;for(const i of p.slice(1)){const q=Q[i];for(let k=0;k<7;k++)q[k]=f[k];q[4]-=2*(x*z+w*y)*l;q[5]-=2*(y*z-w*x)*l;q[6]-=(1-2*(x*x+y*y))*l}}};
