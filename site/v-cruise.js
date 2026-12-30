// The Cruiser: a short board of maple with a tail that bends up, clear grip on it, and soft wheels the colour of honey. What it is like to ride stands in vehicles.js, how it is built up in shapes.js. Front and rear truck are the same one, turned round
import {Shape,frame,mix,sst,blend,noise,n2} from './shapes.js';
const {abs,sin,cos,PI,max,sign,floor}=Math;
const HALF=.345,WIDE=.102,AXLE=.212,HUB=-.083,TRACK=.0775,R=.030,TAIL=.036;
export const wheels=[[-TRACK,AXLE,HUB],[TRACK,AXLE,HUB],[-TRACK,-AXLE,HUB],[TRACK,-AXLE,HUB]],deck={c:[0,0,-.004],h:[.098,.325,.008]};
// ---------- the deck: hollow across like the longboard, so that his feet stand on the edges as they do there. behind the back truck it bends up, and a little at the nose
const top=(x,y)=>.0090*(abs(x)/WIDE)**2.2*(1-.3*(abs(y)/HALF)**6)+TAIL*(max(0,-y-.262)/.083)**1.6+.010*(max(0,y-.262)/.083)**1.7;
const edge=Array.from({length:47},(_,i)=>{const a=(i/46-.5)*PI,n=a<0?3.3:2.5,y=sign(a)*abs(sin(a))**(2/n)*HALF;return[WIDE*abs(cos(a))**(2/n)*(1-.13*((y+.06)/.405)**2),y]});
// ---------- what it is made of
const MAPLE=[.52,.345,.175],RUST=[.36,.052,.018],CREAM=[.66,.55,.37],HONEY=[.62,.30,.050];
const grain=(u,v)=>.80+.26*n2(u*46+2*noise(v*3,1),v*2.6)+.10*noise(u*170,v*7);
const mats={
  // seen from above, the nose at the top. two stripes down each side, worn where his shoes stand
  grip:{at:[0,0,.30,1],of:[.204,.69],dot:(u,v)=>{const g=grain(u,v),s=abs(u-.5),worn=n2(u*7+3,v*19),grit=noise(u*620,v*2100),line=(s>.265&&s<.335||s>.355&&s<.375)?1-.55*sst(.55,.8,worn+.25*grit):0,feet=.30*sst(.35,.75,n2(u*5,v*13+4))*(sst(.10,.2,v)*sst(.42,.3,v)+sst(.60,.68,v)*sst(.92,.8,v));let c=blend(MAPLE.map(x=>x*g),RUST,line);c=blend(c,[.13,.115,.095],feet+.10);return{c:c.map(x=>x*(.80+.34*grit)),r:.86,h:.00016*grit}}},
  // from below: a low sun over the sea
  under:{at:[.30,0,.30,1],of:[.204,.69],dot:(u,v)=>{const x=(u-.5)*.204,y=(v-.5)*.69,g=grain(u,v),d=Math.hypot(x,y+.02),low=y+.02>0,band=(y+.02)/.0135,sun=d<.078&&(!low||(band%1)>.28+.10*floor(band)),scrape=sst(.66,.72,n2(u*3+5,v*36))*sst(.80,.97,v);let c=sun?CREAM.map(q=>q*(.92+.12*g)):RUST.map(q=>q*(.8+.3*g));c=blend(c,MAPLE.map(q=>q*g*.9),scrape);return{c,r:scrape>.4?.6:.30,h:-.0002*scrape}}},
  // seven layers of wood, the one in the middle dyed
  ply:{at:[.61,0,.39,.05],of:[1.6,.012],dot:(u,v)=>{const k=floor(v*7),g=.84+.28*noise(u*260,v*40);return{c:(k===3?RUST:k%2?[.30,.175,.085]:MAPLE).map(x=>x*g),r:.5,h:-.0001*sst(.40,.5,abs((v*7)%1-.5))}}},
  // a wheel: round it goes u, from its inner side over the tread to the outer one goes v. the tread is grey from the road, the outer side has a ring printed on it
  wheel:{at:[.61,.06,.39,.24],of:[.19,.085],dot:(u,v)=>{const road=sst(.23,.28,v)*sst(.77,.72,v),d=n2(u*30,v*22),ring=sst(.850,.857,v)*sst(.892,.885,v)*(u*3%1<.86?1:0);let c=blend(HONEY,[.23,.19,.145],road*(.30+.42*d));c=blend(c,CREAM,ring*.85);return{c,r:mix(.38,.62,road),h:.00006*d*road}}},
  // cast and blasted
  cast:{at:[.61,.31,.19,.19],of:[.12,.12],dot:(u,v)=>{const g=n2(u*38,v*38);return{c:[.44,.44,.45].map(x=>x*(.72+.36*g)),m:.94,r:.40+.18*g,h:.00016*g}}},
  steel:{at:[.81,.31,.19,.09],of:[.05,.03],dot:(u,v)=>{const g=noise(u*9,v*120);return{c:[.56,.56,.57].map(x=>x*(.82+.2*g)),m:1,r:.24+.10*g}}},
  rubber:{at:[.81,.41,.09,.09],of:[.05,.02],dot:(u,v)=>({c:RUST.map(x=>x*(1.5+.3*noise(u*20,v*9))),r:.48})},
  black:{at:[.91,.41,.09,.09],of:[.05,.05],dot:(u,v)=>({c:[.022,.022,.024],r:.62,h:.0001*noise(u*60,v*60)})}};
// ---------- its shape
const truck=(S,s)=>{const Y=y=>s*(AXLE+y),p=(y,z,x=0)=>[x,Y(y),z];
  S.box('black',p(0,-.0140),[.0285,.0415,.0024],{b:.001});S.box('cast',p(0,-.0195),[.0265,.0390,.0032],{b:.0014});
  S.tube('cast',[p(-.004,-.020),p(-.010,-.030),p(-.013,-.037)],t=>mix(.0195,.0150,t),{n:18});S.tube('cast',[p(.024,-.020),p(.021,-.034),p(.017,-.050)],t=>mix(.0125,.0085,t),{n:14});
  // round the bolt that holds it together: rubber, the ring of the hanger, rubber, a washer and the nut
  const a=p(-.013,-.036),d=[0,-s*.36,-.93],F=frame(a,d,[1,0,0]);S.lathe(F,[{mat:'rubber',l:[[0,0],[.0142,0],[.0162,.003],[.0162,.009],[.0142,.012],[0,.012]]}],{n:20}).lathe(F,[{mat:'cast',l:[[0,.0115],[.0175,.0115],[.0188,.0130],[.0188,.0185],[.0175,.0200],[0,.0200]]}],{n:22}).lathe(F,[{mat:'rubber',l:[[0,.0195],[.0150,.0195],[.0154,.0225],[.0120,.0305],[0,.0305]]}],{n:20}).lathe(F,[{mat:'steel',l:[[0,.030],[.0128,.030],[.0128,.0322],[0,.0322]]}],{n:20}).lathe(F,[{mat:'steel',l:[[0,.032],[.0076,.032],[.0076,.0375],[.0062,.0388],[0,.0388]]}],{n:6,flat:true}).lathe(F,[{mat:'steel',l:[[0,.037],[.0042,.037],[.0042,.0425],[0,.0430]]}],{n:10});
  const ring=F.at([0,0,.0157]);S.tube('cast',[ring,p(-.006,-.071),p(0,HUB)],t=>mix(.0098,.0135,t),{n:14});S.tube('cast',[p(0,HUB),p(.010,-.066),p(.0172,-.047)],t=>mix(.0130,.0062,t),{n:14});
  // the hanger, the axle in it and what holds the wheels
  const X=frame(p(0,HUB),[1,0,0],[0,0,1]);S.lathe(X,[{mat:'cast',l:[[0,-.0535],[.0078,-.0535],[.0086,-.0520],[.0098,-.034],[.0135,-.015],[.0150,0],[.0135,.015],[.0098,.034],[.0086,.0520],[.0078,.0535],[0,.0535]]}],{n:20});
  for(const o of[-1,1]){const W=frame(p(0,HUB),[o,0,0],[0,0,1]);S.lathe(W,[{mat:'steel',l:[[0,.050],[.0040,.050],[.0040,.1035],[.0032,.1045],[0,.1045]]}],{n:12}).lathe(W,[{mat:'steel',l:[[0,.0945],[.0076,.0945],[.0076,.0995],[.0064,.1010],[0,.1010]]}],{n:6,flat:true})}};
export const shape=()=>{const S=new Shape(mats,1024);S.on('deck').deck(edge,top,()=>.011,{mat:'grip',side:'ply',under:'under',nx:16,e:.0042});truck(S,1);truck(S,-1);
  for(const s of[1,-1])for(const x of[-.0205,.0205])for(const y of[-.0265,.0265]){const Y=s*AXLE+y;S.lathe(frame([x,Y,top(x,Y)-.001]),[{mat:'steel',l:[[0,0],[.0046,0],[.0046,.0014],[.0036,.0022],[0,.0022]]}],{n:10})}
  wheels.forEach((c,i)=>{const o=sign(c[0]),W=frame(c,[o,0,0],[0,0,1]);S.on(['wheel_fl','wheel_fr','wheel_bl','wheel_br'][i]);
    S.lathe(W,[{mat:'wheel',v:[.02,.20],l:[[.0110,-.0175],[.0180,-.0200],[.0262,-.0225]]},{mat:'wheel',v:[.20,.80],l:[[.0262,-.0225],[.0284,-.0216],[.0296,-.0190],[R,-.0150],[R,0],[R,.0150],[.0296,.0190],[.0284,.0216],[.0262,.0225]]},{mat:'wheel',v:[.80,.98],l:[[.0262,.0225],[.0215,.0208],[.0165,.0185]]},{mat:'black',l:[[.0165,.0185],[.0150,.0150],[.0115,.0150]]},{mat:'steel',l:[[.0115,.0150],[.0112,.0158],[.0046,.0158],[.0046,.0100]]},{mat:'black',l:[[.0046,.0100],[.0046,-.0150],[.0110,-.0150],[.0110,-.0175]]}],{n:36})});
  return S.done()};
