// The Heuberge trike: what one hires at the Berghaus and rides down the road to Fideris, standing up. An orange frame of one deep tube, a large spoked wheel with a sprung fork in front, a deck like that of a board, and behind it two small fat wheels far apart. What it is like to ride stands in vehicles.js, how it is built up in shapes.js and bar.js
// Measures from photographs of the ones that stand up there, by their 20 inch front wheel: 1.5 m long, 1.12 m from axle to axle, grips 1.14 m over the road with the stem pulled out for a grown-up, deck 19 cm high, rear wheels 26 cm, .43 m from middle to middle
// It leans through its deck: frame, fork and front wheel tilt together about a line that runs from where the front tyre stands to the pivot over the rear axle. The axle and its two wheels stay flat on the road, and two springs between them push it upright again
// Which bone carries what: deck: the frame. wheel_fr: all that steers (fork, stem, bar). wheel_fl: the front wheel. wheel_bl: both rear wheels, for they lie on one axle and turn as one. Root: the rear axle, level with the road; nothing of him hangs on that bone, so it is free. wheel_br: the two brake levers
import {Shape,frame,bent,mix,sst,blend,noise,n2,rounded} from './shapes.js';import {unit,off,put,go,seat,parks,through,hoop,rod,disc,wheel} from './bar.js';
import {qm,rotv,spin,xf} from './motion.js';import {pushing as push} from './push.js';import {mount as entry} from './vehicles.js';
const {abs,sin,cos,tan,PI,min,max,floor,hypot,sqrt}=Math,DEG=PI/180,TAU=2*PI;
// ---------- the measures. UP: how high one stands. heights in what follows are over the road, at() makes places of them as they are at rest: x right, y ahead, from the middle of the deck. F, R: the wheels: how far ahead, how large, R.x: how far to the side. TYRE: how thick the front tyre is (radius)
const UP=.19,F={y:.745,r:.257},R={y:-.370,r:.130,x:.215},TYRE=.0285,at=(x,y,z)=>[x,y,z-UP];
// the line the fork turns about: leans back by 22 degrees, passes 4 cm behind the hub and meets the road 6 cm ahead of where the wheel stands, so that it runs straight by itself. ax(t): a place on it, t metres up from beside the hub. ahead: so far in front of it
const LEAN=22*DEG,AY=-sin(LEAN),AZ=cos(LEAN),ax=(t,x=0,ahead=0)=>at(x,F.y+AY*t+AZ*(ahead-.04),F.r+AZ*t-AY*(ahead-.04));
export const STEER={o:ax(.52),d:[0,AY,AZ]};
// what it leans about: from the middle of the front tyre where that stands to the pivot over the rear axle
export const PIVOT=at(0,R.y,R.r),AXIS=unit([0,F.y-R.y,TYRE-R.r]);
// the bar from its middle to its right end: out of the clamp, steeply up, then out and back to him. HOLD: where the clamp has it
const TOP=.785,HOLD=ax(TOP,0,.030),BAR=[[0,0,0],[.074,-.003,.016],[.142,-.036,.152],[.350,-.100,.166]].map(([x,y,z])=>[x,HOLD[1]+y,HOLD[2]+z]);
const OUT=unit(BAR[3].map((x,i)=>x-BAR[2][i])),bar=(x,s=1)=>{const t=(x-BAR[2][0])/OUT[0];return[s*x,BAR[2][1]+OUT[1]*t,BAR[2][2]+OUT[2]*t]},REACH=[0,cos(32*DEG),-sin(32*DEG)];   // OUT: which way the right grip points. bar(x): a place on that last part of it. REACH: from the bar to the brake lever
// ---------- for whoever stands on it (all at rest, metres, the left one first): the middle of each grip, which way it points (outward), how thick and long it is. the levers: the middle of the blade and which way it is pulled, and how far
export const GRIPS=[-1,1].map(s=>({c:bar(.289,s),d:[s*OUT[0],OUT[1],OUT[2]],r:.0158,l:.116})),LEVERS=[-1,1].map(s=>({c:off(bar(.272,s),REACH,.052),pull:REACH.map(x=>-x),far:.012}));
// where the soles stand, for a regular rider: the ball of the foot (right, ahead of the middle of the deck), which way the toes point (degrees to the right): as far apart sideways as the deck is wide enough for, so that from behind one sees daylight and the frame between his shins, and the deck itself: from where to where soles find room on it, how wide it is on each side at such a place. BRACE: the thin tube that comes down between his feet and the front of the deck: he must not stand nearer to it than that
export const SOLES={front:{ball:[-.050,.142],a:-4},rear:{ball:[.063,-.118],a:20},from:-.300,to:.330,wide:y=>half(y)},BRACE={y:.236,r:.0135};
// what the ride asks of the vehicle alone. the bones: joints of the four in their order
export const wheels=[at(0,F.y,F.r),STEER.o,PIVOT,off(HOLD,REACH,.03)],deck={c:[0,.02,-.022],h:[.105,.345,.022]};
// where it touches the road: the front tyre stands for two of the wheels of a board (dust, marks, falls). the middle of the wheel, what it hangs on without turning, how large it is
export const spots=[...[-1,1].map(s=>({c:at(s*.02,F.y,F.r),on:'wheel_fr',r:F.r})),...[-1,1].map(s=>({c:at(s*R.x,R.y,R.r),on:'Root',r:R.r}))];
// what throws the soft shade instead of four small wheels: the front tyre where it stands on the road and as an upright bar, and each rear wheel
export const shade=[{on:'wheel_fr',a:at(0,F.y-.022,.0295),e:at(0,F.y+.022,.0295),r:.0285},{on:'wheel_fr',a:at(0,F.y,.085),e:at(0,F.y,2*F.r-.04),r:.036},...[-1,1].map(s=>({on:'Root',a:at(s*R.x,R.y-.022,.060),e:at(s*R.x,R.y+.022,.060),r:.056}))];
// no bone has a twin on the other side: seen in a mirror each part is still the same one
export const single=true;
// ---------- how it moves. lean: how far it leans into the bend. steer: how far the bar is turned, to the right as seen by him: just as much as the bend asks for that he leans into, little at speed, clearly when slow. roll: how far each wheel has turned: the rear ones not while they slip (slid: how many metres that was, stuck: how much they do just now, game.js). fast: 0 to 1, how much of the spokes has run together, front and rear: the small wheels turn twice as fast
const BASE=F.y-R.y,held=(x,m)=>max(-m,min(m,x));
export const stance=v=>{const lean=v.lean||0,s=v.s??v.r?.s??0,q=max(3,v.v||0),still=v.fall?1-sst(0,1.4,v.t-(v.fall.t0??v.t)):1;return{lean,steer:held(BASE*9.81*tan(lean)/(q*q)/cos(LEAN),.55),roll:[-(s/F.r)%TAU,-((s-(v.slid||0))/R.r)%TAU],fast:[sst(1.7,4.6,v.v||0)*still,sst(.9,2.4,v.v||0)*still*(1-(v.stuck||0))]}};
// the rear axle, on the road and level with it. to be called again after everything that moves all of him above his feet (seat in bar.js): the bone it hangs on is counted as one of his there
export const level=(fig,Q,shift)=>put(Q,fig.root,[1,0,0,0],PIVOT,[PIVOT[0],PIVOT[1]+shift,PIVOT[2]+UP]);
// puts all of it where stance() says. shift: where the deck stands under him. pull: how firmly he brakes, 0 to 1
export function mount(fig,Q,{lean,steer,roll,fast,pull=0},shift){const b=n=>fig.bone(n),P=[PIVOT[0],PIVOT[1]+shift,PIVOT[2]+UP],turn=spin(STEER.d,-steer);let q=spin(AXIS,lean),o,q1,s1,hub;const place=()=>{o=go(q,P,PIVOT,[0,0,0]);q1=qm(q,turn);s1=go(q,o,[0,0,0],STEER.o);hub=go(q1,s1,STEER.o,wheels[0])};place();
  // a bar that is turned while it leans would press the front tyre into the road, or lift it: the frame nods about the pivot until it just stands there
  const low=hub[2]-(F.r-TYRE)*sqrt(1-rotv(q1,[1,0,0])[2]**2)-TYRE;if(abs(low)>1e-5){q=qm(spin([1,0,0],-low/BASE),q);place()}
  put(Q,b('deck'),q,[0,0,0],o);level(fig,Q,shift);put(Q,b('wheel_bl'),spin([1,0,0],roll[1]),PIVOT,P);put(Q,b('wheel_fr'),q1,STEER.o,s1);put(Q,b('wheel_fl'),qm(q1,spin([1,0,0],roll[0])),wheels[0],hub);
  put(Q,b('wheel_br'),q1,wheels[3],go(q1,s1,STEER.o,off(wheels[3],LEVERS[0].pull,LEVERS[0].far*pull)));fig.turns={[b('wheel_fl')]:fast[0],[b('wheel_bl')]:fast[1]}}
// ---------- how he stands on it. he leans with the deck, about the line it leans about: so high over the road that line is under him
export const about=.078;
// poses as in moves.js. where the arms go is only said roughly: his hands are put on the grips at the end (seat in bar.js)
const SHIFT=entry('trike').size.shift,sole=({ball:[x,y],a},heel=0,turn=0)=>[x,y+SHIFT,a+turn,heel],LOOSE={board:[0,0,0,0],bladeL:[0,0],bladeR:[0,0],roadL:[0,-.5,0,-60],roadR:[0,.5,0,60],backL:[0,.085,.165,.965],backR:[0,-.085,.165,.965],palmL:[0,-.5,-.85],palmR:[0,-.5,-.85],wristL:[0,0,.9],wristR:[0,0,.9]};
const both=(up,fore)=>({upL:up,upR:up,foreL:fore,foreR:fore});
// upright and at ease, as the grown-ups on the photographs: the hips over the rear foot, knees soft, the chest a little forward to the high bar, the elbows loose. he stands as on a cart that carries him and looks about
const STAND={...LOOSE,front:sole(SOLES.front),rear:sole(SOLES.rear),hips:[.004,-.190,1.075],pelvis:[9,13,0],chest:[2,21,0],head:[0,4,0],kneeF:[-.14,1,0],kneeR:[.46,1,0],...both([.44,.16,-.88],[.06,.92,-.38])};
// three wheels carry him: he has nothing to balance and does not sway from side to side. what moves goes up and down, back and forth: once he pushes himself up on the bar, once he sinks into his knees
const STAND2={...STAND,hips:[.004,-.174,1.083],pelvis:[9,12,0],chest:[2,19.5,0]},STAND3={...STAND,hips:[.004,-.200,1.066],pelvis:[9,14,0],chest:[2,23,0],head:[0,6,0]};
// small behind the bar, for the wind has all of him: knees deep, the hips back over the axle, he pulls himself in under his hands, the chin just over the bar
const TUCK={...LOOSE,front:sole(SOLES.front),rear:sole(SOLES.rear,22,-6),hips:[.006,-.372,.775],pelvis:[5,40,0],chest:[1,58,0],head:[0,8,0],kneeF:[-.20,1,.2],kneeR:[.36,1,0],...both([.40,.05,-.90],[.05,.97,.22])},TUCK2={...TUCK,hips:[.006,-.362,.785],chest:[1,56,0],head:[0,6,0]};
// he brakes: sits back against it with long arms, low over the rear wheels, so that these hold
const BRAKE={...STAND,rear:sole(SOLES.rear,5),hips:[.004,-.400,.925],pelvis:[6,20,0],chest:[1,27,0],head:[0,3,0],kneeF:[-.18,1,0],kneeR:[.46,1,0]},BRAKE2={...BRAKE,hips:[.004,-.388,.912],chest:[1,29,0]};
// the ride is over: tall and easy
const WIDE={...STAND,hips:[.006,-.120,1.120],pelvis:[8,8,0],chest:[2,9,0],head:[0,2,0]},WIDE2={...WIDE,hips:[.006,-.112,1.116],chest:[2,10,0]};
const idle=[[0,TUCK],[.06,TUCK],[.55,TUCK2],[1.04,TUCK],[1.15,TUCK]],stop=[...idle,[2.30,BRAKE],[2.80,BRAKE2],[3.26,BRAKE],[5.2,BRAKE]];
export const tracks=[stop,stop,[[0,TUCK],[.2,TUCK],[1.1,STAND],[1.15,STAND],[1.76,STAND2],[2.42,STAND3],[3,STAND],[3.05,STAND],[4.02,WIDE],[4.56,WIDE2],[5.1,WIDE]]];
// getting going: he stays on the front foot and the other one pushes beside the deck, between him and the rear wheel: a short step, that comes down well ahead of him and is over before the foot is back at the wheel. the deck is high, so that knee bends deep. numbers as in push.js, sweep in vehicles.js
const HOW={stays:1,ON:[.38,.90],SWEEP:entry('trike').sweep,HIPS:7,CHEST:3,TOES:4,FRONT:2,AHEAD:.450,BESIDE:.212,LIFT:.130,PITCH:[-6,0,0,34,48,32,8,-6],BODY:{z:[.776,.770,.772,.788,.828,.818],y:[-.025,-.020,-.012,-.018,-.042,-.040],x:[.045,.050,.046,.032,.022,.034],tip:[16,18,20,18,14,14],drop:[8,7,5,2,-2,4],tilt:[1,1,0,-1,-1,0],bow:[22,24,26,24,20,20],hip:[8,2,-8,-9,0,8],turn:[-6,-2,6,7,0,-5],arm:[0,0,0,0,0,0],far:[0,0,0,0,0,0],bend:[80,80,80,80,80,80],bendf:[80,80,80,80,80,80],wide:[20,20,20,20,20,20],widef:[20,20,20,20,20,20]}};
// CLEAR: how far back of the middle of the deck his ankle may be at most as long as the foot is low beside the deck, for there the rear wheel runs. it goes out to the side first, and forward with it
const CLEAR=-.117,WHEEL=2*R.r;
export const pushing=(fig,Q,K,lean,high)=>{const g=fig.legs[1],D=Q[fig.deck],A=xf(Q[g.ft],g.W),w=push(fig,Q,K,lean,high,HOW);fig.step=w.back;if(w.back<=0)return w;
  let p=xf(Q[g.ft],g.W);const out=w.back<1?(p[0]-A[0])*(sst(0,.40,w.back)/w.back-1):0,x=p[0]+out-D[4],low=1-sst(WHEEL-.02,WHEEL+.16,p[2]),o=(CLEAR-(p[1]-D[5]))*sst(.07,.13,x)*max(low,.35),e=o>.02?o:o>-.02?(o+.02)**2/.08:0;for(const b of g.sole){Q[b][4]+=out;Q[b][5]+=e}return w};
export const lunge=.5,towed={arm:1,d:[-.02,.20,-.02],hip:[-.16,0,.30],body:[-.50,0,.80],lean:.55};const LEANS=[.17,.30,1];
// how it stands in this view, with what his hands do to it. when the tail comes round (skew) he turns the bar against it: the front wheel goes on pointing where the ride goes
const rolling=v=>{const s=stance(v);s.pull=v.brakes||0;if(!v.fall)s.steer=held(s.steer-(v.skew||0)+(v.life?.bar??.35*(v.life?.deck||0)),.55);return s};
// the line about which the frame leans runs from the road in front up to the axle, so where he stands it lies RISE over the road, and what leans about it goes outward with its foot. his weight has to stay over the wheels: he comes in by as much, and leans in line with it about the road, as on two wheels
const RISE=R.r*(F.y+.08)/(F.y-R.y),comes=(fig,Q,lean)=>{const x=RISE*sin(lean);for(let b=0;b<fig.n;b++)if(!fig.board.includes(b)&&b!==fig.root)Q[b][4]+=x};
export function move(fig,Q,v){const L=v.life,s=rolling(v),D0=[...Q[fig.deck]],step=L?.kick?fig.step||0:0,shift=fig.on.size.shift;mount(fig,Q,s,shift);if(v.fall)return;comes(fig,Q,s.lean);seat(fig,Q,v,{D0,lean:s.lean,pull:s.pull,step,GRIPS,LEVERS,LEANS});level(fig,Q,shift)}

// ---------- what it is made of
const ORANGE=[.74,.092,.008],CREAM=[.66,.56,.40],ALU=[.60,.60,.60],DIRT=[.20,.165,.12],BLACK=[.013,.013,.0135],DUST=[.088,.082,.073];
// enamel that has been hired out for some summers on a road of gravel: fine dust in it, a few chips down to the primer, now and then to the metal. low: 0 to 1, how near the road it is: there the stones hit it
const enamel=(u,v,a,b,low=0)=>{const g=n2(u*a*60,v*b*60),d=n2(u*a*24+5,v*b*24),c=n2(u*a*110+31,v*b*110+7),chip=sst(.80-.10*low,.82-.10*low,c),core=sst(.83-.09*low,.845-.09*low,c),dust=.07*sst(.45,.9,d)+.03*g+.22*low*sst(.3,.8,d);let k=blend(ORANGE.map(x=>x*(.92+.13*g)),DIRT,dust);k=blend(k,[.24,.225,.21],chip);k=blend(k,[.34,.33,.32],core);return{c:k,m:.7*core,r:mix(.24,.60,max(chip,min(1,dust*2.4))),h:-.00012*chip}};
// the ridge on the deep tube, seen from the side with its foot along the rear edge: how far down the tube each corner is and how far toward the front, metres. SUN: the low sun between two peaks
const PEAKS=[[.090,.004],[.150,.034],[.168,.027],[.212,.053],[.246,.030],[.262,.036],[.300,.012],[.356,.044],[.392,.022],[.408,.026],[.450,.004]],SUN=[.302,.040,.0088],ridge=t=>{const i=PEAKS.findIndex(p=>p[0]>t);if(i<1)return -1;const[a,x]=PEAKS[i-1],[b,y]=PEAKS[i];return mix(x,y,(t-a)/(b-a))};
// rubber with dust of the road on it: k: how much of a block is there (0 in the grooves), run: how much it is worn by the road, g: something uneven
const rubber_=(k,run,g,deep)=>({c:blend(blend([.0085,.0092,.0100],[.026,.026,.026],k),DUST,k*(.22+.55*run)*(.35+.9*g)+.10*g),r:.86-.10*run*k,h:deep*k-.00015*g,o:.42+.58*k});
const mats={
  enamel:{at:[0,0,.16,.42],of:[.12,.60],dot:(u,v)=>enamel(u,v,.12,.60,sst(.72,1,v))},
  // the deep tube, round it goes u from the middle of its front over his right, along it v from the head down
  spar:{at:[.16,0,.20,.42],of:[.196,.60],dot:(u,v)=>{const p=enamel(u,v,.196,.60,sst(.70,1,v)*.8+.5*sst(.10,.0,min(u,1-u))*sst(.3,.7,v)),y=(u<.5?.405-u:u-.595)*.196,t=v*.60,in_=y>-.002&&y<.062,land=in_?sst(.0007,-.0007,y-ridge(t)):0,sun=in_?sst(.0007,-.0007,hypot(t-SUN[0],y-SUN[1])-SUN[2])*(1-land):0,keep=p.m>.05?0:1;return{...p,c:blend(blend(p.c,[.016,.016,.018],land*keep),CREAM,sun*keep)}}},
  // the deck from above, its nose at the top. grit, worn grey where shoes stand, dust in it, and at the tail a low sun
  grip:{at:[.36,0,.25,.72],of:[.29,.738],dot:(u,v)=>{const X=(u-.5)*.29,Y=.408-v*.738,g=noise(u*700,v*2030),f=n2(u*9,v*26),stand=sst(.115,.02,abs(X+.02))*(sst(-.26,-.12,Y)*sst(.30,.17,Y)),w=stand*(.35+.75*f),d=.35*sst(.4,.8,n2(u*4+3,v*11)),sy=Y+.258,sun=hypot(X,sy)<.046&&!(sy<.012&&((sy+.05)/.0125%1)<.30+(.012-sy)*4),worn=sst(.62,.74,n2(u*30,v*88));let c=blend([.0150,.0150,.0160],[.115,.110,.102],w*.70+d*.40);if(sun)c=blend(ORANGE,c,.20+.65*worn);return{c:c.map(x=>x*(.70+.55*g)),r:.88,h:.00022*g*(1-.4*w)}}},
  under:{at:[.36,.72,.14,.28],of:[.29,.738],dot:(u,v)=>{const g=noise(u*143,v*287),k=n2(u*46,v*5),f=n2(u*3,v*6),e=sst(.30,.5,abs(u-.5)),w=sst(.92,.99,n2(u*70+9,v*9));return{c:blend([.020,.019,.018].map(x=>x*(.7+.7*k)),DIRT,.05+.10*f+.13*e+.16*g*g+.22*w),r:.50+.16*g}}},   // black stain that lets the grain through, dust, more of it at the edges
  // nine layers of wood, seen from the side
  ply:{at:[0,.94,.36,.06],of:[1.8,.012],dot:(u,v)=>{const k=floor(v*9),g=.82+.30*noise(u*300,v*40);return{c:(k%2?[.27,.150,.068]:[.50,.335,.175]).map(x=>x*g),r:.52,h:-.0001*sst(.40,.5,abs((v*9)%1-.5))}}},
  // the front tyre, one eighth of the way round: u goes with it, v from one rim over the tread to the other. two rows of blocks in the middle, one beside them that is half a step on, one on the shoulder with room between
  tyre:{at:[.61,0,.39,.16],of:[.196,.149],dot:(u,v)=>{const s=abs(v-.5),o=v>.5?.5:0,row=(a,b,p,l)=>{const e=(u*11+p+(s-a)*.9)%1,m=min(e,1-e)*2;return sst(a-.006,a+.004,s)*sst(b+.006,b-.004,s)*sst(1-l-.07,1-l+.07,1-m)},k=max(row(.007,.075,o,.70),row(.092,.152,.5+o,.62),row(.172,.246,o,.55)),run=sst(.20,.05,s),g=n2(abs(u-.5)*60,v*26),p=rubber_(k,run,g,.0030);if(s>.26){const l=sst(.006,.003,abs(s-.335))+sst(.005,.002,abs(s-.405));return{c:blend([.0110,.0115,.0125].map(x=>x*(.85+.4*g)),DUST,.16*g+.10*sst(.33,.27,s)),r:.70,h:.0005*l}}return p}},
  // a rear tyre, one sixth of the way round: large blocks with a slit in each, slanted a little against each other, and long lugs on the shoulder with room between
  block:{at:[.61,.16,.39,.16],of:[.136,.193],dot:(u,v)=>{const x=v-.5,s=abs(x),o=x>0?.5:0,row=(a,b,p,l,tilt,slit)=>{const e=((u*6+p+(s-a)*tilt)%1+1)%1,m=min(e,1-e)*2;return sst(a-.005,a+.004,s)*sst(b+.005,b-.004,s)*sst(1-l-.05,1-l+.05,1-m)*(1-slit*sst(.06,.03,m)*sst(a+.012,a+.018,s))},k=max(row(.006,.058,o,.78,2.6,.7),row(.074,.128,.5+o,.76,-2.6,.7),row(.144,.232,o,.62,0,0)),run=sst(.17,.08,s),g=n2(abs(u-.5)*40,v*30),p=rubber_(k,run,g,.0036);if(s>.24){const l=sst(.006,.003,abs(s-.345))+sst(.004,.002,abs(s-.40));return{c:blend([.0110,.0115,.0125].map(x=>x*(.85+.4*g)),DUST,.20*g+.12*sst(.33,.25,s)),r:.70,h:.0006*l}}return p}},
  // the front rim: black, its edges rubbed bright. its second half mirrors the first, so that no edge is seen where one eighth of the way round meets the next
  rim:{at:[.61,.32,.39,.05],of:[.150,.062],dot:(u,v)=>{u=abs(u-.5)*2;const g=n2(u*12,v*24),s=abs(v-.5),e=sst(.012,.004,abs(s-.34))*(.3+.7*g);return{c:blend(BLACK.map(x=>x*(1+.6*g)),[.40,.40,.40],e*.6),m:.6*e,r:.30+.14*g}}},
  // cast and turned, dull grey from the road
  cast:{at:[.61,.37,.20,.15],of:[.12,.12],dot:(u,v)=>{const g=n2(u*34,v*34),d=n2(u*6+2,v*6);return{c:blend(ALU.map(x=>x*(.78+.22*g)),DIRT,.10+.30*sst(.5,.9,d)),m:.86-.4*sst(.5,.9,d),r:.36+.18*g,h:.00010*g}}},
  web:{at:[.81,.37,.10,.08],of:[.05,.05],id:17,dot:(u,v)=>{const g=n2(u*14,v*14);return{c:blend(ALU.map(x=>x*(.80+.20*g)),DIRT,.10+.2*g),m:.80,r:.36+.14*g}}},
  // a bar of aluminium as it comes from the mill
  bar:{at:[.81,.45,.19,.07],of:[.28,.05],dot:(u,v)=>{const g=noise(u*3,v*80),s=sst(.72,.80,n2(u*40,v*7)),d=n2(u*9,v*3);return{c:blend(ALU.map(x=>x*(.84+.18*g)),DIRT,.10+.28*sst(.45,.9,d)),m:.90-.3*sst(.45,.9,d),r:.32+.12*g+.12*s}}},
  chrome:{at:[.91,.37,.09,.08],of:[.05,.05],dot:(u,v)=>{const g=noise(u*9,v*90),s=n2(u*4,v*6);return{c:[.62,.62,.62].map(x=>x*(.90+.1*g)),m:1,r:.15+.07*g+.10*s}}},
  // stem and bar: black, polished. fork and clamps: cast, painted dull
  gloss:{at:[.50,.72,.10,.28],of:[.07,.6],dot:(u,v)=>{const g=n2(u*7,v*50),w=sst(.79,.83,n2(u*14+3,v*120));return{c:blend([.0125,.0125,.0140],[.15,.148,.145],w*.6),m:.5*w,r:.20+.10*g+.2*w}}},
  black:{at:[.61,.52,.16,.12],of:[.10,.10],dot:(u,v)=>{const g=n2(u*22,v*22),w=sst(.76,.82,n2(u*30+9,v*30)),d=n2(u*5+1,v*5);return{c:blend(blend(BLACK.map(x=>x*1.3),DIRT,.05+.10*d),[.16,.158,.155],w*.4),m:.4*w,r:.42+.14*g}}},
  // the lower half of the fork: black, a pale band on it, dust and scratches toward the road
  leg:{at:[.77,.52,.11,.16],of:[.11,.34],dot:(u,v)=>{const g=n2(u*12,v*36),low=sst(.55,.0,v),w=sst(.80-.07*low,.84-.07*low,n2(u*75,v*240)),b=v>.66&&v<.685||v>.695&&v<.702;return{c:blend(blend(b?CREAM:BLACK.map(x=>x*1.2),DIRT,.04+.16*low*g),[.18,.178,.175],w*.5),m:.4*w,r:.30+.16*g+.14*low}}},
  // rubber grips: rings that lie close to each other, worn smooth where the fingers go round
  rubber:{at:[.61,.64,.16,.12],of:[.099,.125],dot:(u,v)=>{const k=v*28%1,h=sst(.0,.22,k)*sst(1,.78,k),w=n2(u*3,v*9);return{c:BLACK.map(x=>x*(.6+.5*h+.5*w)),r:.70-.16*w*h,h:.0009*h*(1-.3*w),o:.7+.3*h}}},
  // thick plastic under the front of the deck, scraped
  skid:{at:[.88,.52,.12,.10],of:[.18,.10],dot:(u,v)=>{const g=n2(u*30,v*18),s=sst(.62,.74,n2(u*8,v*40));return{c:blend([.018,.018,.019],[.10,.097,.092],s*.7+.15*g),r:.60+.2*g,h:-.0003*s}}},
  cable:{at:[.88,.62,.12,.03],of:[.016,.6],dot:()=>({c:[.017,.017,.018],r:.36})},
  // ribs of glass that throw the light back
  tail:{at:[.88,.65,.06,.06],of:[.05,.03],dot:(u,v)=>{const g=.5+.5*cos(v*46);return{c:[.62*(.55+.6*g),.020,.012],r:.16+.1*g,h:.0004*g}}},
  spoke:{at:[.77,.68,.11,.03],of:[.007,.2],id:17,dot:(u,v)=>{const g=noise(u*3,v*30);return{c:[.50,.50,.49].map(x=>x*(.86+.16*g)),m:1,r:.24}}},
  dark:{at:[.77,.71,.05,.04],of:[.02,.03],id:17,dot:()=>({c:BLACK,r:.5})},
  hole:{at:[.82,.71,.05,.04],of:[.02,.03],dot:()=>({c:[.004,.004,.004],r:.9})},
  // a brake disc: round it goes u, outward v: drilled, blue-grey where the pads run
  rotor:{at:[.88,.71,.12,.05],of:[.43,.022],dot:(u,v)=>{const a=(u*30)%1-.5,r=v-.28-.44*((floor(u*30)%2)),q=hypot(a*.0143,r*.022)<.0031,g=noise(u*4,v*60);return{c:q?[.006,.006,.006]:[.46,.45,.44].map(x=>x*(.82+.24*g)),m:q?0:1,r:q?.9:.22+.16*g,o:q?.3:1}}},
  // what spokes that run together look like: thin ones a grey veil, denser toward the hub (v-trotti.js), those of the rear wheels a dull shine
  veil:{at:[.61,.76,.25,.10],of:[.8,.17],id:18,dot:(u,v)=>({c:[.24,.24,.24],r:.6,o:.055+.060/mix(.12,1,v)})},
  blur:{at:[.86,.76,.14,.10],of:[.3,.04],id:18,dot:(u,v)=>({c:[.30,.295,.285].map(x=>x*(.85+.3*v)),r:.42,o:mix(.74,.52,v)})},
  // the plate on the head: a low sun over the ridge. round it goes u, outward v
  badge:{at:[.61,.86,.10,.10],of:[.11,.018],dot:(u,v)=>{const x=v*cos(u*TAU),y=-v*sin(u*TAU),h=-.12+.34*max(0,1-abs(x+.28)/.42)+.52*max(0,1-abs(x-.24)/.36),sun=hypot(x+.36,y-.36)<.24,land=y<h,ring=v>.88;return{c:ring?ALU:land?[.016,.018,.022]:sun?ORANGE:CREAM,m:ring?.9:0,r:.24,h:ring?.0004:0}}}};
// ---------- pieces
// a bar with a rectangular section and round edges along a way in the middle plane: w, d: half as wide (left to right) and half as deep at t, 0 to 1. round it goes u, from the middle of its front over his right
const girder=(S,mat,way,w,d,{r=.012,k=5,v=[0,1]}={})=>S.body(()=>{const m=way.length,s=[0];for(let i=1;i<m;i++)s.push(s[i-1]+hypot(...way[i].map((x,j)=>x-way[i-1][j])));const rows=way.map((o,i)=>{const a=way[max(0,i-1)],b=way[min(m-1,i+1)],D=unit(b.map((x,j)=>x-a[j])),N=[0,-D[2],D[1]],t=s[i]/s[m-1],q=rounded(d(t),w(t),r,k);/* N: ahead, if the way leads down */const l=[[d(t),0],...q,[d(t),0]],g=[0];for(let j=1;j<l.length;j++)g.push(g[j-1]+hypot(l[j][0]-l[j-1][0],l[j][1]-l[j-1][1]));return{o,N,l,g,t}});
  const row=(q,z=1)=>q.l.map(([a,b],j)=>[[q.o[0]+b*z,q.o[1]+q.N[1]*a*z,q.o[2]+q.N[2]*a*z],q.g[j]/q.g.at(-1),mix(...v,q.t)]),all=[row(rows[0],0),...rows.map(q=>row(q)),row(rows[m-1],0)];S.sheet(mat,all.length,all[0].length,(i,j)=>all[i][j])});
// a coil: between two heights, c: its middle. what it hangs on is asked for every point
const coil=(S,mat,c,z0,z1,R,r,turns,n=13)=>{const l=[];for(let i=0;i<=turns*n;i++){const t=i/(turns*n),a=i/n*TAU,e=mix(z0,z1,sst(0,1,t)*.35+t*.65);l.push([c[0]+R*cos(a),c[1]+R*sin(a),e])}S.tube(mat,l,r,{n:6})};
// the right edge of the deck, from the middle of its tail to the middle of its nose: narrow in front, wide under the rear foot, round behind. half(y): how wide it is there
const TAIL=-.330,NOSE=.408,WIDE_=.145,half=y=>y<-.190?WIDE_*sqrt(max(0,1-((y+.190)/(TAIL+.190))**2)):y>.388?.086-.018*sst(.388,NOSE,y)**2:mix(WIDE_,.086,sst(-.215,.300,y));
const EDGE=[...Array.from({length:13},(_,i)=>{const a=i/12*PI/2;return[WIDE_*sin(a),-.190+(TAIL+.190)*cos(a)]}),...Array.from({length:17},(_,i)=>{const y=mix(-.190,.388,(i+1)/17);return[half(y),y]}),[.0845,.3985],[.0795,.4055],[.0720,NOSE],[.030,NOSE],[0,NOSE]];
const DECK=.012,BOX={y:.384,z:.155},FOOT=.370;   // DECK: how thick it is. BOX: the middle of the cross piece under its front, FOOT: where the deep tube ends in it
const LINE=z=>mix(FOOT,ax(.525)[1],(z-.150)/(ax(.525)[2]+UP-.150));   // how far ahead the deep tube is at a height over the road
export const shape=()=>{const S=new Shape(mats,1024),flip=p=>[-p[0],p[1],p[2]],N=[0,AZ,-AY],H=(t,x=0,a=0)=>frame(ax(t,x,a),STEER.d,[1,0,0]);
  const bolt=(c,z,r,h,n=12)=>S.lathe(frame(c,z),[{mat:'chrome',l:[[0,0],[r,0],[r*.94,h*.6],[r*.55,h],[0,h]]}],{n}),nut=(c,z,r,h)=>{S.lathe(frame(c,z),[{mat:'chrome',l:[[0,0],[r*1.35,0],[r*1.35,h*.22],[0,h*.22]]}],{n:16}).lathe(frame(off(c,z,h*.2),z),[{mat:'chrome',l:[[0,0],[r,0],[r,h*.68],[r*.84,h*.8],[0,h*.8]]}],{n:6,flat:true})};
  // ---------- the frame: head tube, the plate on it, the deep tube down to the cross piece, the thin tube behind it that comes down through the deck
  S.on('deck');S.lathe(H(.442),[{mat:'enamel',v:[.02,.30],l:[[.0150,0],[.0262,0],[.0272,.0015],[.0272,.0130],[.0236,.0300],[.0224,.0800],[.0228,.1260],[.0252,.1440],[.0252,.1540],[.0243,.1560],[.0150,.1560],[.0150,0]]}],{n:28});
  {const o=ax(.522,0,.0212);S.lathe(frame(o,N,[1,0,0]),[{mat:'badge',v:[1,1],l:[[0,0],[.0180,0],[.0180,.0030]]},{mat:'badge',v:[1,0],l:[[.0180,.0030],[.0170,.0040],[0,.0044]]}],{n:24})}
  {const a=ax(.525),b=at(0,FOOT,.150);girder(S,'spar',[0,.12,.3,.5,.7,.85,1].map(t=>a.map((x,i)=>mix(x,b[i],t))),t=>mix(.0165,.0200,t),t=>mix(.0240,.0360,sst(0,1,t)),{r:.0125})}
  S.tube('enamel',through([at(0,LINE(.450)-.012,.450),at(0,.386,.352),at(0,.318,.262),at(0,.262,.206),at(0,.228,.166)],5),.0135,{n:14,v:[.35,.70]});
  S.box('enamel',at(0,BOX.y,BOX.z),[.0850,.0340,.0225],{b:.0045,side:'enamel'});
  // the plate it lands on when a kerb is higher than one thought
  S.plate(frame(at(0,.388,.1195)),[[-.078,-.045],[.078,-.045],[.090,-.030],[.092,.020],[.082,.036],[.058,.0425],[-.058,.0425],[-.082,.036],[-.092,.020],[-.090,-.030]],.0135,{mat:'skid',b:.003});for(const s of[-1,1])bolt(at(s*.066,.385,.1200),[0,0,-1],.0065,.003);
  // the deck, rubber where the thin tube goes through it, the bolts that hold it, the beam and the cross plates it lies on, and an orange rail under each edge in front
  S.deck(EDGE,()=>0,()=>DECK,{mat:'grip',side:'ply',under:'under',nx:12,e:.0026});
  S.plate(frame(at(0,.2475,UP-.0005)),rounded(.0200,.0275,.018,4),.0028,{mat:'black',b:.0012});
  for(const[x,y]of[[.062,.330],[.062,.120],[.090,-.120]])for(const s of[-1,1])bolt(at(s*x,y,UP-.0004),[0,0,1],.0062,.0024);
  S.box('black',at(0,.020,.1570),[.0260,.3300,.0200],{b:.003});for(const[y,w]of[[.120,.050],[-.120,.112]])S.box('black',at(0,y,.1745),[w,.0210,.0036],{b:.001});for(const s of[-1,1])S.box('enamel',at(s*.0620,.205,.1665),[.0075,.1500,.0115],{b:.002});
  // the pivot: a thick tube under the tail that the axle hangs on, and behind the tail a cross bar for the springs with a red glass on it
  S.box('black',at(0,-.2850,.1500),[.0190,.0420,.0230],{b:.003});S.lathe(frame(at(0,-.2620,R.r),[0,-1,0],[1,0,0]),[{mat:'black',l:[[0,0],[.0250,0],[.0268,.002],[.0268,.0800],[.0250,.0820],[0,.0820]]}],{n:26});S.lathe(frame(at(0,-.340,R.r),[0,-1,0],[1,0,0]),[{mat:'chrome',l:[[0,0],[.0105,0],[.0105,.052],[0,.052]]}],{n:16});
  S.lathe(frame(at(0,-.3905,R.r),[0,-1,0],[1,0,0]),[{mat:'chrome',l:[[0,0],[.0225,0],[.0225,.0024],[0,.0024]]}],{n:22}).lathe(frame(at(0,-.3925,R.r),[0,-1,0],[1,0,0]),[{mat:'chrome',l:[[0,0],[.0150,0],[.0150,.0095],[.0128,.0115],[0,.0115]]}],{n:6,flat:true});
  S.tube('black',through([at(0,-.312,.158),at(0,-.340,.1660),at(0,-.360,.1800),at(0,-.3720,.1960)],4),.0100,{n:12});rod(S,'gloss',at(-.0620,-.3720,.1965),at(.0620,-.3720,.1965),.0102,16);
  for(const s of[-1,1]){disc(S,'rubber',at(s*.0610,-.3720,.1965),[s,0,0],.0122,.0065,16);S.lathe(frame(at(s*.0440,-.3720,.1885),[0,0,-1]),[{mat:'black',l:[[0,0],[.0148,0],[.0148,.0045],[0,.0045]]}],{n:16})}
  S.lathe(frame(at(0,-.3790,.1985),[0,-1,0],[1,0,0]),[{mat:'black',l:[[0,0],[.0175,0],[.0190,.0050],[.0170,.0075],[0,.0075]]}],{n:22});S.lathe(frame(at(0,-.3862,.1985),[0,-1,0],[1,0,0]),[{mat:'tail',l:[[0,0],[.0165,0],[.0150,.0030],[0,.0048]]}],{n:22});
  // ---------- the rear axle, level with the road: a drilled bar with a ring round the pivot, a plate at each end for the brake, the stubs the wheels turn on
  S.on('Root');S.lathe(frame(at(0,-.3480,R.r),[0,-1,0],[1,0,0]),[{mat:'cast',l:[[.0120,0],[.0285,0],[.0300,.0015],[.0300,.0405],[.0285,.0420],[.0120,.0420],[.0120,0]]}],{n:26});
  for(const s of[-1,1]){S.box('bar',at(s*.0820,R.y,R.r),[.0580,.0055,.0135],{b:.0012});for(const x of[.046,.068,.090,.112])for(const y of[-1,1])disc(S,'hole',at(s*x,R.y+y*.0054,R.r),[0,y,0],.0048,.0005,12);
    S.plate(frame(at(s*.1370,R.y,R.r),[s,0,0],[0,1,0]),[[-.034,.010],[-.020,-.018],[.014,-.021],[.021,-.010],[.021,.012],[.006,.040],[-.012,.060],[-.034,.056]].map(([a,b])=>[a,b*s]),.0050,{mat:'cast'});rod(S,'chrome',at(s*.1400,R.y,R.r),at(s*.1720,R.y,R.r),.0085,14);
    S.lathe(frame(at(s*.0440,R.y,R.r+.0130),[0,0,1]),[{mat:'black',l:[[0,0],[.0148,0],[.0148,.0040],[0,.0040]]}],{n:16});
    // its brake: a block over the disc, and an arm that the cable pulls forward
    const c=at(s*.1610,R.y-.0230,R.r+.0420),up=unit([0,-.48,.88]);S.box('black',c,[.0105,.0165,.0125],{z:up,x:[1,0,0],b:.003});rod(S,'black',at(s*.1440,R.y-.0260,R.r+.0460),at(s*.1520,R.y-.0260,R.r+.0460),.0060,10);
    S.tube('cast',through([at(s*.1500,R.y-.0200,R.r+.0480),at(s*.1470,R.y-.0200,R.r+.0640),at(s*.1465,R.y-.0060,R.r+.0850)],4),t=>mix(.0058,.0040,t),{n:8});bolt(at(s*.1465,R.y-.0060,R.r+.0850),[0,-.4,.9],.0052,.004,10);
    // the cable to it comes out from under the tail in a bow. it hangs on the frame at one end and on the axle at the other
    S.on(p=>{const t=sst(.080,.135,abs(p[0]));return t>.999?[['Root',1]]:t<.001?[['deck',1]]:[['Root',t],['deck',1-t]]}).tube('cable',through([at(s*.0240,-.235,.160),at(s*.0560,-.268,.1640),at(s*.0920,-.306,.1690),at(s*.1220,-.330,.1960),at(s*.1420,-.350,.2170),at(s*.1465,R.y-.0060,R.r+.0880)],5),.0024,{n:7});S.on('Root');
    // the spring: its upper end goes with the frame, its lower one with the axle
    S.on(p=>{const t=sst(0,1,(p[2]+UP-.1475)/.0360);return t>.999?[['deck',1]]:t<.001?[['Root',1]]:[['deck',t],['Root',1-t]]});coil(S,'cast',at(s*.0440,R.y-.0010,0),R.r+.0170-UP+.0010,.1842-UP,.0112,.0022,4);S.on('Root')}
  // ---------- the rear wheels: fat tyres on cast rims with five arms, a brake disc on the inner side
  S.on('wheel_bl');for(const s of[-1,1]){const W=frame(at(s*R.x,R.y,R.r),[s,0,0],[0,0,1]),side=[[.0655,.0290],[.0700,.0350],[.0840,.0398],[.1020,.0396],[.1160,.0366],[.1254,.0300],[.1291,.0180]],T=[...side.map(([r,x])=>[r,-x]),[R.r,0],...side.slice().reverse()];hoop(S,W,'block',[...T,T[0]],48,6,1);
    S.lathe(W,[{mat:'cast',l:[[.0560,-.0280],[.0600,-.0325],[.0680,-.0330],[.0690,-.0290],[.0665,-.0200],[.0665,.0200],[.0690,.0290],[.0690,.0335],[.0668,.0352],[.0605,.0345],[.0572,.0305],[.0560,.0240],[.0560,-.0280]]}],{n:36});
    S.lathe(W,[{mat:'cast',l:[[0,-.0440],[.0190,-.0440],[.0190,.0060],[.0215,.0150],[.0225,.0250],[.0205,.0285],[0,.0285]]}],{n:24}).lathe(W,[{mat:'black',l:[[0,.0280],[.0140,.0280],[.0140,.0330],[.0115,.0355],[0,.0360]]}],{n:20});
    for(let i=0;i<5;i++){const a=i/5*TAU,x=[0,1,2].map(q=>W.X[q]*cos(a)+W.Y[q]*sin(a));S.plate(frame(W.at([0,0,.0100]),W.Z,x),[[.0170,-.0095],[.0330,-.0100],[.0480,-.0125],[.0580,-.0185],[.0580,.0185],[.0480,.0125],[.0330,.0100],[.0170,.0095]],.0120,{mat:'web',b:.0025})}
    S.lathe(W,[{mat:'blur',l:[[.0200,.0157],[.0568,.0157]]},{mat:'blur',v:[1,1],l:[[.0568,.0157],[.0568,.0163]]},{mat:'blur',v:[1,0],l:[[.0568,.0163],[.0200,.0163]]},{mat:'blur',v:[0,0],l:[[.0200,.0163],[.0200,.0157]]}],{n:32});
    S.lathe(W,[{mat:'rotor',l:[[.0360,-.0500],[.0550,-.0500]]},{mat:'chrome',l:[[.0550,-.0500],[.0550,-.0480]]},{mat:'rotor',v:[1,0],l:[[.0550,-.0480],[.0360,-.0480]]},{mat:'chrome',l:[[.0360,-.0480],[.0360,-.0500]]}],{n:40}).lathe(W,[{mat:'black',l:[[0,-.0510],[.0365,-.0510],[.0370,-.0500],[.0370,-.0470],[.0200,-.0430],[0,-.0430]]}],{n:24})}
  // ---------- the front wheel, and the brake disc on its left with five arms
  S.on('wheel_fl');wheel(S,wheels[0],{r:F.r,rim:.2110,bed:.1935,n:32,sides:64,T:TYRE,wide:1.15,hub:'black',glass:0,open:1});
  {const W=frame(at(-.0370,F.y,F.r),[-1,0,0],[0,0,1]);S.lathe(W,[{mat:'rotor',l:[[.0580,-.0010],[.0800,-.0010]]},{mat:'chrome',l:[[.0800,-.0010],[.0800,.0010]]},{mat:'rotor',v:[1,0],l:[[.0800,.0010],[.0580,.0010]]},{mat:'chrome',l:[[.0580,.0010],[.0580,-.0010]]}],{n:48}).lathe(W,[{mat:'black',l:[[0,-.0090],[.0215,-.0090],[.0215,.0012],[0,.0012]]}],{n:20});
    for(let i=0;i<5;i++){const a=i/5*TAU,x=[0,1,2].map(q=>W.X[q]*cos(a)+W.Y[q]*sin(a));S.plate(frame(W.at([0,0,-.0009]),W.Z,x),[[.018,-.0060],[.040,-.0010],[.0600,.0075],[.0600,.0150],[.036,.0080],[.018,.0060]],.0018,{mat:'dark',b:.0005})}}
  // ---------- all that steers. the fork: a crown with two clamps, bright tubes that slide in black legs, a bridge between those over the tyre
  S.on('wheel_fr');const X=.0600,A=.0220,leg=(t,s,x=0,a=0)=>ax(t,s*(X+x),A+a);
  S.lathe(H(.386),[{mat:'black',l:[[0,0],[.0215,0],[.0240,.004],[.0252,.030],[.0232,.0420],[0,.0420]]}],{n:24});S.tube('black',through([leg(.399,-1,.004),leg(.413,-1,-.020,-.006),ax(.414,0,.004),leg(.413,1,-.020,-.006),leg(.399,1,.004)],5),t=>mix(.0150,.0172,sst(.5,.15,abs(t-.5))),{n:14});
  for(const s of[-1,1]){S.lathe(frame(leg(.378,s),STEER.d),[{mat:'black',l:[[0,0],[.0188,0],[.0204,.0020],[.0204,.0420],[.0188,.0445],[0,.0460]]}],{n:22});disc(S,'chrome',leg(.4225,s),STEER.d,.0100,.0040,16);rod(S,'chrome',leg(.262,s),leg(.384,s),.0140,20);
    S.lathe(frame(leg(-.030,s),STEER.d),[{mat:'leg',v:[0,1],l:[[0,0],[.0125,0],[.0158,.0050],[.0168,.0300],[.0168,.1200],[.0172,.2000],[.0186,.2700],[.0190,.3000]]},{mat:'rubber',v:[.1,.3],l:[[.0190,.3000],[.0200,.3010],[.0200,.3090],[.0172,.3150],[.0140,.3160],[0,.3160]]}],{n:22});
    const h=at(s*.0480,F.y,F.r);S.lathe(frame(h,[s,0,0],[0,0,1]),[{mat:'black',l:[[0,0],[.0150,0],[.0165,.0015],[.0165,.0205],[.0150,.0220],[0,.0220]]}],{n:20});rod(S,'chrome',at(s*.0425,F.y,F.r),at(s*.0490,F.y,F.r),.0070,12);nut(at(s*.0698,F.y,F.r),[s,0,0],.0082,.0110)}
  S.tube('leg',through([leg(.254,-1,-.002,.004),leg(.276,-1,-.006,.016),leg(.297,-1,-.024,.024),ax(.303,0,A+.026),leg(.297,1,-.024,.024),leg(.276,1,-.006,.016),leg(.254,1,-.002,.004)],5),.0112,{n:12,v:[.30,.45]});
  // its brake: on the inner side of the left leg, behind it
  {const c=ax(.0450,-.0375,-.0230),z=unit([0,-.75,.66]);S.box('black',c,[.0135,.0210,.0165],{z,x:[1,0,0],b:.004});S.box('black',ax(.0480,-.0530,.0000),[.0055,.0170,.0200],{z:STEER.d,x:[1,0,0],b:.002});S.tube('cast',through([ax(.0560,-.0510,-.0300),ax(.0740,-.0530,-.0380),ax(.0920,-.0530,-.0330)],4),t=>mix(.0056,.0040,t),{n:8});bolt(ax(.0920,-.0530,-.0330),STEER.d,.0050,.004,10)}
  // the bearings above and below the head tube, the stem with the two clamps that say how high it stands, and the block that holds the bar
  S.lathe(H(.4270),[{mat:'chrome',l:[[.010,0],[.0225,0],[.0250,.003],[.0262,.0100],[.0245,.0145],[.010,.0145],[.010,0]]}],{n:24}).lathe(H(.5985),[{mat:'black',l:[[.010,0],[.0245,0],[.0245,.0050],[.0215,.0110],[.010,.0110],[.010,0]]}],{n:24});S.lathe(H(.6060),[{mat:'gloss',l:[[0,0],[.0170,0],[.0170,.080],[.0170,.1660],[0,.1660]]}],{n:22});
  for(const t of[.6110,.6370]){S.lathe(H(t),[{mat:'black',l:[[.0160,0],[.0212,0],[.0222,.0012],[.0222,.0178],[.0212,.0190],[.0160,.0190],[.0160,0]]}],{n:22});S.box('black',ax(t+.0095,0,-.0255),[.0100,.0070,.0080],{z:STEER.d,x:[1,0,0],b:.0015});rod(S,'chrome',ax(t+.0095,-.0128,-.0268),ax(t+.0095,.0128,-.0268),.0034,8)}
  S.box('black',ax(TOP,0,.0090),[.0255,.0225,.0190],{z:STEER.d,x:[1,0,0],b:.0045});S.box('black',ax(TOP,0,.0405),[.0255,.0082,.0190],{z:STEER.d,x:[1,0,0],b:.0040});for(const s of[-1,1])for(const t of[-.0125,.0125])S.lathe(frame(ax(TOP+t,s*.0165,.0482),N),[{mat:'chrome',l:[[0,0],[.0040,0],[.0040,.0036],[.0022,.0036],[.0022,.0014],[0,.0014]]}],{n:10});
  // the bar with its cross tube
  S.tube('gloss',bent([flip(BAR[3]),flip(BAR[2]),flip(BAR[1]),BAR[1],BAR[2],BAR[3]],.042,6),.0111,{n:14});{const t=.74,p=BAR[1].map((x,i)=>mix(x,BAR[2][i],t));rod(S,'gloss',flip(p),p,.0072,12);for(const s of[-1,1])disc(S,'gloss',off([s*p[0],p[1],p[2]],[-s,0,0],.0090),[-s,0,0],.0090,.0035,12)}
  const perch=s=>({end:off(bar(.176,s),REACH,.030)});
  for(const s of[-1,1]){const d=[s*OUT[0],OUT[1],OUT[2]],g=frame(bar(.2240,s),d);S.lathe(g,[{mat:'rubber',v:[0,.05],l:[[.0105,0],[.0185,0],[.0195,.0015],[.0195,.0045],[.0180,.0060]]},{mat:'rubber',v:[.05,.95],l:[[.0180,.0060],[.0156,.0080],[.0158,.0320],[.0162,.0640],[.0158,.0950],[.0156,.1190]]},{mat:'rubber',v:[.95,1],l:[[.0156,.1190],[.0178,.1200],[.0184,.1230],[.0170,.1265],[0,.1275],[0,.1200],[.0105,0]]}],{n:20});
    // what the lever hangs on: a ring round the bar, and an arm that goes forward and down
    const q=perch(s);S.lathe(frame(off(bar(.1965,s),d,-.007),d),[{mat:'black',l:[[.0100,0],[.0155,0],[.0165,.001],[.0165,.013],[.0155,.014],[.0100,.014],[.0100,0]]}],{n:18});S.tube('black',[off(bar(.1965,s),REACH,.012),off(bar(.1945,s),REACH,.026),off(bar(.1900,s),REACH,.036)],t=>mix(.0082,.0070,t),{n:10});rod(S,'chrome',q.end,off(q.end,[s,0,0],.018),.0042,8)}
  // a bell, on the left
  {const b=bar(.1660,-1),d=[-OUT[0],OUT[1],OUT[2]];S.lathe(frame(off(b,d,-.004),d),[{mat:'black',l:[[.010,0],[.0148,0],[.0148,.008],[.010,.008],[.010,0]]}],{n:14});const z=unit([0,-.30,.95]);rod(S,'black',off(b,z,.010),off(b,z,.022),.0050,8);S.lathe(frame(off(b,z,.019),z),[{mat:'gloss',l:[[0,.0015],[.0195,.0015],[.0205,0],[.0205,.0022],[.0190,.0085],[.0150,.0135],[.0085,.0165],[0,.0175]]}],{n:22});disc(S,'chrome',off(b,z,.0360),z,.0045,.002,10)}
  // the cable of the front brake: a bow out from the left lever, down beside the head, behind the leg to the arm of the brake
  {const a=perch(-1).end;S.tube('cable',through([a,off(a,[1,0,0],.020),[-.112,a[1]+.078,a[2]-.012],[-.082,a[1]+.126,a[2]-.130],ax(.560,-.072,.075),ax(.430,-.090,.030),ax(.300,-.088,.012),ax(.180,-.080,-.020),ax(.1150,-.0580,-.0340),ax(.0950,-.0530,-.0330)],7),.0025,{n:7})}
  // the cable of the rear brakes: a bow out from the right lever, down beside the head and into the deep tube. on its way from what steers to what does not it hangs on both
  {const a=perch(1).end,h=a[2]-.05,l=ax(.560)[2],e=at(.0168,LINE(.505)+.004,.505),way=through([a,off(a,[-1,0,0],.020),[.104,a[1]+.084,a[2]-.012],[.064,a[1]+.138,a[2]-.130],[.046,ax(.62)[1]+.080,ax(.62)[2]],[.0370,ax(.500)[1]+.040,ax(.500)[2]],[.0300,LINE(.610)+.016,.610-UP],[.0235,LINE(.550)+.009,.550-UP],e,at(.0060,LINE(.470),.470)],7);S.on(p=>{const t=sst(l,h,p[2]);return t>.999?[['wheel_fr',1]]:t<.001?[['deck',1]]:[['wheel_fr',t],['deck',1-t]]}).tube('cable',way,.0025,{n:7});S.on('deck').lathe(frame(off(e,[1,0,0],-.0010),[.80,.12,.55]),[{mat:'rubber',l:[[0,0],[.0062,0],[.0062,.0032],[.0048,.0048],[0,.0048]]}],{n:12})}
  // ---------- the levers
  S.on('wheel_br');for(const s of[-1,1])S.tube('cast',through([off(bar(.1880,s),REACH,.036),off(bar(.208,s),REACH,.047),off(bar(.247,s),REACH,.0525),off(bar(.290,s),REACH,.0510),off(bar(.318,s),REACH,.0465)],4),t=>mix(.0052,.0040,sst(0,.5,t))+.0016*sst(.94,1,t),{n:9});
  return S.done()};
// ---------- how it falls (build_ in body.js): the frame, the fork that turns in it, and the axle that gives way under it with a wheel at each end. what of it touches the road besides the wheels, and what of it he does not fall through. kg and turn: of real ones, estimated part by part. it is heavy and low and stands on three wheels: it rolls on for a moment, goes over on its side and slides
const FAT=.037,side=(x,y,z)=>[at(-x,y,z),at(x,y,z)],knobs=(on,l,r,of)=>l.map(c=>[on,c,r,of]);
export const solid={frame:{kg:7.6,c:at(0,.17,.27),turn:[.27,.13,.26]},fork:{kg:5.8,c:at(0,.62,.56),turn:[.36,.37,.14],axis:STEER,most:1.3,bones:['wheel_fl','wheel_fr','wheel_br']},axle:{kg:4.6,c:PIVOT,turn:[.09,.20,.19],axis:{o:PIVOT,d:AXIS},most:.55,spring:190,rub:6,bones:['wheel_bl','Root']},
  wheels:[[1,wheels[0],F.r-TYRE,TYRE,'wheel_fl'],...side(R.x,R.y,R.r).map((c,i)=>[2,c,R.r-FAT,FAT,i?null:'wheel_bl'])],
  knobs:[...knobs(1,GRIPS.map(g=>off(g.c,g.d,.050)),.0175,'cap'),...knobs(1,side(.072,F.y,F.r),.010,'steel'),[1,ax(TOP+.012,0,.03),.024,'steel'],...knobs(2,side(R.x+.030,R.y,R.r),.012,'steel'),...knobs(0,[...side(.128,-.215,.184),...side(.082,.375,.184),...side(.080,.390,.122),at(0,-.318,.184)],.011,'steel'),[0,ax(.590),.026,'steel'],[0,at(0,.415,.300),.034,'steel']],
  rods:[[1,ax(.45),ax(TOP),.022,/hand|foot/],[1,bar(.33,-1),bar(.33),.016,/hand|foot/],...[-1,1].map(s=>[1,HOLD,bar(.150,s),.014,/hand|foot/]),[0,ax(.55),at(0,FOOT,.150),.046,/hand|foot/],...[-1,1].map(s=>[0,at(s*.080,-.23,.172),at(s*.055,.37,.172),.030,/hand|foot/]),...[-1,1].flatMap(s=>[[2,at(s*.185,R.y,R.r),at(s*.245,R.y,R.r),.105,/hand|foot/]]),[1,at(0,F.y-.225,F.r),at(0,F.y+.225,F.r),.031,/hand|foot/],[1,at(0,F.y,F.r-.225),at(0,F.y,F.r+.225),.031,/hand|foot/]],
  // however hard a car hits it, it goes up no faster than so, m/s, and round no faster, radians a second: it weighs 18 kg, and frame and rims bend
  blow:[7,14],
  // it goes over on its side and does not stand on its bar with the rear wheels in the air (tips in body.js)
  tips:[.05,.3,40,60],
  // how it leaves him, from and to: roll: tips over, bar: the fork turns away to that side, yaw, nod: the rear wheels come up, below 0: they are pressed down, radians a second. keeps: share of its speed. up, out: m/s
  kick:{roll:[2.2,3.2],bar:[1,3.2],yaw:[.2,.9],nod:[-.4,0],keeps:[.88,.96],up:[.05,.3],out:[.2,.7]}};
// in a fall his hands come open
export {fell} from './bar.js';
// ---------- the end of a ride (parks in bar.js). he brakes, steps down on the side of the grass, ahead of the rear wheel, and lets it stand: it needs nobody. one hand stays on the grip, not to hold it but because it is his for today
// as he puts his weight on the edge of the deck to step down it gives way to that side (GIVES, radians), and springs back once he is off: how fast, 1/s, and how much of the swing is braked
const GIVES=.075,SWING=[12,.24];
const rests=parks({SPACE:3,BOW:.10,INSIDE:.75,PAST:.92,SOFT:2.3,HARD:6,TILT:0,FLOP:-.2,ONTO:.007,TREAD:.78,FIRST:{x:.320,y:[.07,.05],a:10},OTHER:{x:.225,y:[.08,.08],a:0},AWAY:{x:.50,y:-.02,a:-40},AT:{x:.62,y:-.14,a:108},BACK:.11,LIFT:.055,EARLY:.5,SINK:.13,DOWN:[.05,.5],GOES:[.2,.9],STEP:.08,OVER:.70,FORE:.02,track:R.x,SOLES,SHIFT,GRIPS,LEVERS,front:F.y,rear:R.y,axle:fig=>fig.root,mount,rolling});
export const ending=Rest=>class extends rests(Rest){leans(dt,off){const q=this.tread,g=this.tilts,[w,z]=SWING;g.v+=((this.M*GIVES*(off?0:sst(0,.55,q)*(1-sst(.72,.95,q)))-g.x)*w*w-2*z*w*g.v)*dt;g.x+=g.v*dt}};
