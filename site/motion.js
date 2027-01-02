// How the riders' bodies move on top of their movements (moves.js: clips). Feel is what a body does from moment to moment: it follows the ride with springs, so that hips lead, shoulders come after and arms swing last.
// Figure puts that on the bones: feet stay on the board, a hand that is down stays on the road, hands in the tuck stay on the back. Neither knows of the graphics card, both run in Node (test/motion.mjs).
import {RUN,clamp,mix,sst,cross,nrm,sub,add,mul,dot,place,crown,profile,halfAt} from './world.js';
import {Skeleton} from './skeleton.js';
import {pushing} from './push.js';
import {here} from './vehicles.js';import {lift,over} from './sides.js';import {stand} from './rest.js';import {trunk,seat,settle,pace} from './moves.js';
const {sin,cos,abs,min,max,sqrt,atan2,exp,floor,PI}=Math,G=9.81;
// ---------- how each of them rides. a style of his own goes in here: every number is a share of what the other one does, seed sets when things happen to him
export const STYLES={
  rider:{seed:1,lean:1,sink:1,arms:1,loose:1,slide:1,turn:1,crouch:0,head:0,keys:1},
  nico:{seed:2,lean:.92,sink:1.12,arms:.88,loose:1.12,slide:1.06,turn:1.1,crouch:.012,head:.03,keys:0}};
// build: only to try one out (?build=heavy,slim): how the first, the second ... is drawn, whatever he has chosen. empty: as he is built (ride.build)
export const MOVES={build:[]};
// the movements go down and out as far as they should by themselves. how much the ride adds to a slide besides: dip: the shoulder that goes down first, throw: how far he drops as the board comes round, stay: how low he is still after it, hang: the arms beside the shins, work: how much he moves about in the hold, arm: how far the free arm sinks there
const O={dip:.2,throw:.25,stay:.3,work:.6,arm:.15};
// one who sits: LEANS: from what lean on he takes it for a bend, radians, down to which share of the most it asked for he stays over, and for how long it has to ask for less until he sits up again, seconds. WEIGHT: how far he leans as a share of what the bend asks for, and how fast he makes up his mind to it: a tap on a key hardly moves him. the third: what of that he gives to a key alone, where the road does not bend: there he only crosses the lane, and leaning far over for each key would be swaying again. HEEDS: how much road and keys have to ask for before he leans at all, m/s². GAZE: how far aside the road may go before he turns his head after it, radians. MOST: farther than this no bend and no key takes him over, sitting and lying, radians, and on ice less, as far as the runners hold: what a bend could ask of the slower sledges, whose lean the owner has seen and found right. these hold more, and for the same key he would go over farther
// WIDE: where the road only winds, in bends from the first of these radii on, he leans by so much of what they ask for (the third), sharper than the second he leans wholly: one goes faster now than on the sledges the owner found right, and he swung from side to side there half as often again
const WIDE=[120,70,.65],LEANS=[.045,.45,.25],GAZE=.05,MOST=[.445,.297],WEIGHT=[.75,3.6,.5],HEEDS=.3;
// what he rides on stands across the way it slides (drift.js), degrees: ALONG: from where on his weight goes over to the inner side, and from where on wholly. LOW: the same for getting right down to it, with a hand in the snow. ROUND: for giving that up and holding on while it goes round. COMES: whoever steers against it comes up and over to the other side only when it has nearly come back: wholly below the first, not at all above the second. a key held to and fro holds a drift, and with that only his feet work, he does not go to and fro himself
// AGAINST: how long he has to steer against it for all that, and for how long it stays, seconds. SETTING: so much of it he does before the rear comes out, while his heel digs in
const ALONG=[3,13],LOW=[10,28],ROUND=[58,84],COMES=[12,24],AGAINST=[.5,.3],SETTING=.55;
// PALM: where the hand is that he drags through the snow, metres to that side and ahead of him. beside: how much higher the snow lies there than under him: at the edge of the lane there is a groove, and then comes the bank, so steep that the lower one of two places counts: better his fingers in the bank than over it. no more than an arm can follow, HILLY, metres down and up
const PALM=[.64,-.14],HILLY=[-.08,.10],{sign}=Math,beside=(g,x,y)=>{if(!g.path||g.path.main||g.mouth)return 0;const t=(g.slip||0)+(g.drift||0),c=cos(t),n=sin(t),a=y*c-x*n,z=(s,u)=>g.path.at(s).z+(abs(u)>halfAt(s)&&over(g.path,s,u)>0?profile(s,u):lift(g.path,s,u));return clamp(min(z(g.s+a,g.u+x*c+y*n),z(g.s+a+x*.14*n,g.u+x*.86*c+y*n))-z(g.s,g.u)+g.path.at(g.s).g*a,...HILLY)};
// nears: how far it is from his middle to what stands at the edge of the lane on side o, metres, 9 where nothing does: the bank, or a wall that reaches in from there. he sees it a moment before he is beside it. KEEP: how far ahead of his middle hand and heel are, and how much farther out than its foot they may come: his hand drags along the foot of the bank and not through it, and his heel ploughs beside it
const KEEP=[[-.14,-.05],[.49,.06]],nears=(g,o)=>{const P=g.path;if(!P||P.main||g.mouth||!RUN.SHUT)return 9;const s=g.s+g.v*.08;if(!RUN.SHUT(P,s,o))return 9;let w=halfAt(s);for(const[a,b,d,in_]of RUN.STONE||[])if(d===o&&in_>0&&s>a-1&&s<b+1)w=min(w,halfAt(s)-in_);return w-g.u*o};
// smooth and without a beat: -1 to 1, a new place to go to with every whole x. k: which one of many
const h1=(i,k)=>{const a=sin(i*127.1+k*311.7)*43758.5453;return(a-floor(a))*2-1};
export const drift=(x,k)=>{const i=floor(x),f=x-i;return mix(h1(i,k),h1(i+1,k),f*f*(3-2*f))};
// up from a, highest at b, gone at c
const hump=(a,b,c,x)=>x<b?sst(a,b,x):1-sst(b,c,x);
// what a knock sets going: to and fro f times a second, a little less each time
const rings=(t,f,k)=>t>0?sin(6.2832*f*t)*exp(-k*t):0;
// a number that follows another as a weight on a spring does. f: swings a second, z: how soon it is still, 1 without swinging past. kick: speed that a knock gives it, over a twentieth of a second and not all at once
class Spring{constructor(){this.x=0;this.v=0;this.kick=0}to(goal,f,z,dt){const w=6.2832*f,k=this.kick*min(1,dt*28);this.kick-=k;this.v+=k+(w*w*(goal-this.x)-2*z*w*this.v)*dt;this.x+=this.v*dt;return this.x}}
// one who holds a bar with both hands (bar in vehicles.js). EVEN: so much of what draws him to the side only takes him back to the way the road goes (1.5 in game.js, m/s2 for each m/s): for that he does not lean over the other way. LEAN: with what weight he leans over, swings a second. OWN: what he steers himself, besides what the bend asks for: how fast he leans after that, a second, where he is nearly there and where he is far from it, and what near and far is, radians. SEEN: so much of that is seen as a lean. a key pushes him aside as hard as the sharpest bend does, and whoever corrects with left and right rocked him from side to side with it: he leans over half as far, and as soon
// ASKS: from where on that counts at all, and wholly, radians, and how much less of it there is while the bend has him lean already: a key pressed for a moment moves him once a little, in the middle of a bend hardly. ROAD: a straight on these maps is never quite straight, and at speed that would be enough to rock him: so he goes by the road on the average, round a point so far ahead of him and so long before and after it, seconds. what asks for less than the third number he lets be, from the fourth on he follows it wholly, as a share of his weight
// SHORT: a bend of half a second is lost in that average, and he went round it upright as on a rail. so the road is also looked at so closely round the same point, seconds: where that differs from the average by less than the second number it is only the road that is not quite straight, from the third on it is a bend, and he goes by it. WHEELS: how far apart his two wheels are, metres, for how far the bar has to turn
const EVEN=1.5,LEAN=1.7,OWN=[2,13,.03,.24],SEEN=.5,ASKS=[.03,.16,.87],ROAD=[.19,.55,.035,.12],SHORT=[.18,.08,.18],WHEELS=1;
export class Feel{
  constructor(style=STYLES.rider){this.k=style;const t0=this.t=style.seed*37.7;this.n=style.seed*7919;for(const s of['bank','side','touch','turn','dip','stay','high','quick','start','late','hip','top','z','nod','x','y','yaw','roll','board','up','back','bend','chin','eye','elbow','save','reel','under','fling','twitch','tip','heave'])this[s]=new Spring();
    this.bump=this.t+.4;this.grip=0;this.move=this.t;this.to=[0,0];this.push=0;this.was='tuck';this.held=0;this.free=-9;this.eager=0;this.tk=0;this.tall=0;this.sg=1;this.side.x=1;this.want=[0,0,0,0,0,0];this.next=[0,0,0,0,0,0];this.look=t0;this.eyes=[0,0];this.lean=[.5,-.5,.5,-.5,.5];this.due=[0,.2,.4,.6,.8].map(x=>x+t0)}
  // each of these numbers goes over to the other side in its own time, after lo to hi seconds: never still, and no beat either
  turns(l,due,t,lo,hi){for(let i=0;i<l.length;i++)if(t>due[i]){l[i]=(l[i]>0?-1:1)*(.40+.60*this.any());due[i]=t+mix(lo,hi,this.any())}}
  // another rider's shoulder struck him: k how hard, o which way he is thrown (1 right), f along the road (1 forward, -1 held up). the push lands at the shoulders: the chest goes with it, the hips come after, the arms swing out to catch it
  struck(k,o,f){const S=this,a=k*sqrt(max(0,1-f*f));S.roll.kick+=o*a*5;S.x.kick+=o*a*.55;S.yaw.kick-=o*a*2;S.top.kick+=o*a*2.5;S.nod.kick+=-f*k*2.6-.4*a;S.y.kick+=f*k*.5;S.z.kick-=.35*k}
  any(){this.n=(this.n*48271+11)%2147483647;return this.n/2147483647}
  // ---------- one who sits (sits, in the file of what he rides on: a sledge). nothing of what keeps somebody up on a board belongs to him: he does not balance, sways from no foot to the other and turns no shoulder ahead of a bend. he sits like a sack: into a bend he leans once and stays there until it is over, the ground comes up through the wood in short dull jolts, and his trunk gives a little forward when he is braked
  // way, far: to which side he leans and how far, over: for how long the bend has asked for much less than that
  sit(dt,g){const S=this,m=g.moves,t=S.t+=dt,h=dt*pace(g),q=sst(2,15,g.v),on=g.wx?.on,ice=on?.ice||0,soft=on?.snow||0,firm=(1-ice)*(1-soft),still=g.still??(g.done?.45:1);S.was=m.state;S.sg=1;S.side.x=1;
    // which way the bend pushes, without the twitches of the steering. while the sledge stands across he leans as well, how far says the file of what he sits on (mixes)
    const most=mix(...MOST,g.tuck||0)*(g.wx?.grip??1),p=S.push+=(clamp(atan2(g.acc,G),-most,most)*(g.vehicle?.drift?1:1-sst(0,.85,g.slideW))-S.push)*min(1,dt*9);
    // what he leans for is a bend of the road or a key that is down. when a key is let go the sledge swings back into line by itself, and that pushes the other way: from this he only comes back to the middle. at the end of the ride, along a bank and where he is turned round nobody asks, there it goes by the push alone
    const own=g.still!==undefined||g.along||g.guide,o=g.goofy?-1:1,k_=g.path.at(g.s).k,few=own?1:mix(WIDE[2],1,sst(1/WIDE[0],1/WIDE[1],abs(k_))),road=own?p:atan2(o*k_*g.v*g.v,G),asks=own?p*G:road*few*G+o*g.turns*9.4,bend=w=>min(max(0,p*w),max(0,road*w)),x_=w=>max(0,p*w)-(1-few)*bend(w);
    if(!S.way&&x_(Math.sign(p))>LEANS[0]&&asks*p>0&&abs(asks)>HEEDS){S.way=Math.sign(p);S.far=S.most=0;S.over=0}
    if(S.way){let x=p*S.way;const r=bend(S.way);if(x>0)x=few*r+WEIGHT[2]*(x-r);S.far+=max(0,x-S.far)*min(1,dt*WEIGHT[1]);S.most=max(S.most,x);S.over=x<S.most*LEANS[1]?S.over+dt:0;if(S.over>LEANS[2]||x<-LEANS[0])S.way=S.far=0}
    // in a drift the pose for it says how far he is over, and only a little of the bend comes on top
    const w=g.vehicle?.drift?S.works(dt,g,h):0;
    S.bank.to((S.way||0)*(S.far||0)*WEIGHT[0]*S.k.lean*(1-.75*w),1,1,h);S.hip.x=S.top.x=S.bank.x;
    // whoever is struck goes over to that side once and sits up again
    const hit=!g.crash&&g.sway;S.roll.to(hit?.30*hit.o*g.swayed:0,1.1,1,h);S.x.to(hit?.03*hit.o*g.swayed:0,1.1,1,h);S.yaw.to(0,1.4,1,h);
    // braked he gives forward, running he gives back
    S.pace??=g.v;const a=(g.v-S.pace)/max(dt,1e-4);S.pace=g.v;S.nod.to(clamp(-.016*a,-.05,.13)*still,1.1,.9,h);S.y.to(clamp(-.003*a,-.008,.015)*still,1.1,1,h);
    // the first answer to a key is there in the first picture: his head and shoulders go before the rest of him follows. lying down he lands, and that is felt
    if(g.tuck!==S.tk)S.tall=g.tuck<S.tk?1:0;S.start.to(m.state==='tuck'?(S.tall-m.up)*(1-m.show)*still:0,3.4,.9,dt);S.tk=g.tuck;{const l=m.look;if(l<.08&&S.late.x>=.08){S.heave.kick-=1.1;S.z.kick-=.16}S.late.x=l}
    // now and then something harder under the runners. in loose snow it is dull and slow, on ice there is nothing
    if(t>S.bump){const k=(.45+.55*S.any())*(S.any()<.16?1.5:1)*q*(firm+.45*soft)*still;S.z.kick+=.75*k;S.heave.kick-=1.5*k;S.bump=t+mix(.5,1.7,S.any())}
    S.z.to(0,mix(3.6,1.8,soft),.7,dt);S.heave.to(0,mix(3.4,1.7,soft),.75,dt);S.shake=q*still*(firm+.12*ice);S.sink=q*still*soft;
    // his head turns to where the road goes, once for each bend: what is less than GAZE he leaves alone
    const z=g.gaze||0;S.eye.at??=0;S.eye.at=clamp(S.eye.at,z-GAZE,z+GAZE);if(abs(z)<GAZE)S.eye.at*=1-min(1,dt*1.5);S.eye.to(S.eye.at,.9,1,h)}
  // how he works while the sledge stands across, in some numbers that follow the ride one after the other, each at the pace of a body. x: over to the inner side, -1 to 1, right is positive, low: how far down there, hand: how far that hand is on its way into the snow, foot: how far the other heel is in the snow to steer against it, back: how far all of him has come over to that side to catch it, round: he has lost it and only holds on. v-davos.js has the poses for them (mixes) and the hands (move)
  // it gives back how much of him that is
  works(dt,g,h){const S=this,W=S.work??={over:new Spring(),deep:new Spring(),lost:new Spring(),heel:new Spring(),come:new Spring(),hand:new Spring(),anti:0},D=180/PI,o=g.goofy?-1:1,a=o*(g.drift||0)*D,x=abs(a),s=a<0?-1:1,key=o*(g.turns||0),lost=sst(...ROUND,x),in_=sst(...ALONG,x);
    // before anything turns he goes over to the side on which the heel digs in. once it stands across, that says where he belongs
    const sets=SETTING*o*(g.heel||0)*sst(.2,1,g.dug||0)*(g.brakes||0)*(1-in_);
    // so much room is there for his arm and for his leg on that side, metres from the middle of the sledge. with little of it he stays higher up, and with hardly any both hands stay at the cord
    {const q=o*(sign(W.over.x+sets)||s),n=nears(g,q),t=clamp(((g.slip||0)+(g.drift||0))*q,-1,1);[W.arm,W.leg]=KEEP.map(([y,far],i)=>{const r=clamp((n-y*sin(t))/cos(t)+far,.2,.8),w=i?W.leg:W.arm;return w===undefined?r:w+(r-w)*(1-exp(-h/.06))})}const room=sst(.28,.56,W.arm);W.free=W.arm>(W.free?.32:.40);W.tight=(W.tight||0)+((W.free?0:1)-(W.tight||0))*(1-exp(-h/.1));
    W.over.to(s*in_*(1-lost)*(W.free?1:.5)+sets,1.5,1,h);W.deep.to(clamp(sst(...LOW,x)+.2*max(0,key*s)*in_+sst(.02,.2,g.tilt||0),0,1)*(1-lost)*mix(.3,1,room),1.25,1,h);W.lost.to(lost,1.5,1,h);
    const c=clamp(-1.3*key*s,0,1)*sst(3,9,x)*(1-lost);W.heel.to(c,2.2,1,h);W.anti+=clamp(c-W.anti,-dt/AGAINST[1],dt/AGAINST[0]);W.come.to(sst(.3,1,W.anti)*(1-sst(...COMES,x)),1.3,1,h);W.out=in_>(W.out?.12:.3);W.hand.to(W.out&&W.free&&W.come.x<.15?1-lost:0,1.5,1,h);W.tilt=g.tilt||0;W.floor=(W.floor||0)+((W.hand.x>.01?beside(g,min(PALM[0],W.arm+.08)*sign(g.drift||0),PALM[1]):0)-(W.floor||0))*(1-exp(-h/.04));return min(1,abs(W.over.x)+W.lost.x)}
  // the same as the picture needs it
  get worked(){const W=this.work;if(!W)return null;const n=k=>clamp(W[k].x,0,1),x=clamp(W.over.x,-1,1),round=n('lost');return abs(x)<.004&&round<.004?null:{x,low:n('deep'),hand:n('hand'),foot:max(n('heel'),n('come')),back:n('come'),round,tilt:W.tilt,floor:W.floor||0,arm:W.arm,leg:W.leg,tight:W.tight}}
  // his body at this moment: the same words as life() below has them, and sat: how upright he was when he began to brake, cord: what the cord in his hands remembers of how it swung (cord.js). up: 0 while he lies. there his neck is bent, so a turn of the head would tip it to the other side first: it turns less, and leans against that
  seat(g){const S=this,t=S.t,n=(f,i)=>drift(t*f,i),r=S.shake||0,s=S.sink||0,up=g.moves.look,z=S.z.x*mix(.6,1,up)+r*(.0016*n(23,71)+.0011*n(37,72))+s*.0045*n(3.1,73),j=S.heave.x*mix(.25,1,up),e=S.eye.x,breath=.010*sin(t*1.7+S.k.seed);
    return{d:[S.x.x,S.y.x,clamp(z,-.012,.018)],hip:[.25*S.nod.x+.3*j,.3*S.roll.x,0],body:[-S.nod.x+j+breath+r*.0035*n(17,74)-.22*S.start.x,S.roll.x,-.10*e*up],head:[-.35*S.nod.x+.25*j-.4*breath-.10*S.start.x,.25*S.roll.x+.15*(1-up)*e,-mix(.35,.85,up)*e],deck:0,one:1,knee:[r*.006*n(15,75),r*.006*n(16,76)],low:.02,touch:0,side:1,arm:[[0,0,0,0],[0,0,0,0]],flare:[0,0],rest:0,sat:g.moves.from,work:S.worked,cord:S.cord??={}}}
  // ---------- one who holds a bar with both hands (bar in vehicles.js) and stands on two large tyres that run straight by themselves. he does not balance: nothing in him goes from side to side. into a bend he and what he rides on lean once, as one, and stay so until it is over, hips and shoulders in line with it.
  // what is alive in him goes up and down and to and fro: knees and elbows take up the road, he braces himself when it brakes and looks where the road goes
  // whoever rides goofy is worked out the other way round (mirrored in game.js), but the road is not: so its bends are turned over here (side)
  holds(dt,g){const S=this,k=S.k,m=g.moves,t=S.t+=dt,h=dt*pace(g),q=sst(3,19,g.v),stand=m.up*(1-m.show),fold=(1-m.up)*(1-m.show),still=g.still??(g.done?.45:1),strain=g.strain-(S.shake||0);S.was=m.state;S.sg=S.side.x=1;S.shake=(S.shake||0)+strain*min(1,dt*(strain>0?14:6));
    const v2=g.v*g.v/G,side=g.goofy?-1:1,K=t=>g.mouth?0:side*v2*g.path.at(g.s+t*g.v).k,[A,B]=ROAD,C=SHORT[0],at=K(A),even=(K(A-B)+K(A+B)+2*(K(A-B/2)+at+K(A+B/2)))/8,off=(K(A-C)+K(A+C)+2*at)/4-even,near=even+off*sst(SHORT[1],SHORT[2],abs(off)),road=clamp(atan2(near,1),-.5,.5)*sst(ROAD[2],ROAD[3],abs(near)),own=clamp((g.acc+(g.tow?0:EVEN*g.vu))/G-K(0),-.55,.55),asks=x=>x*sst(ASKS[0],ASKS[1],abs(x)),p=asks(own*(1-ASKS[2]*sst(.05,.30,abs(road)))),e=p-S.push;S.push+=e*min(1,dt*mix(OWN[0],OWN[1],sst(OWN[2],OWN[3],abs(e))));const to=clamp(road+SEEN*S.push,-.55,.55);S.bank.to(to,LEAN,1,h);S.hip.x=S.top.x=S.bank.x;
    // the first answer to a key, in a bend as well, where he hardly leans for it: the bar turns to where the wheels really go (turn), before he has leaned over, and he looks there. up and down as on a board
    S.turn.to(clamp(g.acc/G,-.9,.9),4,1,dt);S.quick.to((asks(own)-S.push)*k.keys,2.6,1,dt);if(g.tuck!==S.tk)S.tall=g.tuck<S.tk?1:0;S.start.to((S.tall-m.up)*(1-m.show)*still*k.keys,3.6,.9,dt);S.tk=g.tuck;
    // struck by somebody's shoulder he is thrown to that side all the same, and the bar is torn round in his hands (struck above)
    const hit=!g.crash&&g.sway,ht=hit?hit.t:0;S.save.to(g.swayed||0,2.2,.7,dt);const thrown=hit?hit.o*(.35+.65*hit.k)*(1-sst(.75,1.15,ht)):0;S.reel.to(thrown*rings(ht+.02,1.05,1.7),4.5,.8,dt);S.roll.to(0,1.2,.75,h);S.x.to(0,1.2,.8,h);S.yaw.to(0,1.3,.8,h);S.twitch.to(thrown*rings(ht,3.4,3.6),9,.7,dt);
    // what brakes him pushes him forward, what draws him on back, and he holds against it. pull: metres a second in a second, smoothed
    S.last??=g.v;S.pull=(S.pull||0)+(clamp((g.v-S.last)/max(dt,1e-4),-9,4)-(S.pull||0))*min(1,dt*7);S.last=g.v;
    // the road: now and then something that the tyres don't swallow. he gives in the knees and comes up again, the chest after the hips
    if(t>S.bump){const a=(.4+.6*S.any())*(S.any()<.16?1.6:1)*q*still*k.loose;S.z.kick-=(.40-.06*fold)*a;S.nod.kick-=(.34-.04*fold)*a;S.bump=t+mix(.5,1.7,S.any())/(.6+.5*q)}
    // every few seconds he stands a little otherwise: farther ahead or back, higher or lower. easy: where he only rolls along, below 30 km/h, there is little else to be seen of him, and he takes it easier in the knees
    const easy=(1-sst(6.5,9.5,g.v))*stand*(g.still==null&&!g.tow&&!g.kick?.now?1:0);if(t>S.move){S.to=S.to.map(x=>(x>0?-1:1)*(.35+.65*S.any()));S.move=t+mix(1.5,3.4,S.any())}
    S.z.to(still*((1-m.show)*mix(.011+.010*easy,.010,fold)*S.to[1]-abs(S.bank.x)*(.050*stand+.014*fold)-k.crouch),2.1,.42,h);S.y.to(still*mix(.016,.019,fold)*S.to[0]-.0036*S.pull,.7,.95,h);S.nod.to(still*mix(.022,.016,fold)*S.to[1]-.75*S.z.x+.0075*S.pull,1.25,.6,h);
    // his chin comes up now and then for a look down the road, and to the side he looks only where that goes. rolling along slowly on a straight he also turns his head for a look over the meadows, once in some nine seconds, and only his head
    if(t>S.look){const up=S.eyes[0]<.5,aside=easy>.5&&!up&&t>(S.aside||0)&&S.any()<.4;if(aside)S.aside=t+5;S.eyes=[up?.6+.4*S.any():.3*S.any(),aside?(S.any()<.5?-1:1)*(.7+.3*S.any()):0];S.look=t+(up?mix(.7,1.5,S.any()):mix(.9,2.2,S.any()))}S.chin.to(S.eyes[0],1.2,.9,dt);S.eye.to((g.gaze||0)+.30*easy*sst(1.5,3.5,g.v)*(1-sst(.02,.10,abs(to)))*S.eyes[1],1.1,1,h)}
  // his body at that moment, in the words of life() below. bar: how far the bar is turned besides what the bend asks for, radians to the right
  held_(g){const S=this,k=S.k,m=g.moves,t=S.t,q=sst(3,19,g.v),up=m.look??m.up,stand=up*(1-m.show),fold=(1-up)*(1-m.show),still=g.still??(g.done?.45:1),n=(f,i)=>drift(t*f,i),L=S.bank.x,sk=S.shake||0,l=k.loose,bend=sst(.04,.30,abs(S.eye.x)),
      // the grain of the road, fine and quick, and his breath. gust: the wind that he stands in
      r=q*still*l*mix(1,.6,fold),z=r*(.0024*n(6.5,22)+.0017*n(11,23)+.0012*n(17,24)),gust=q*q*(.6+.4*n(.42,20))*stand,air=sin(t*2.1+k.seed)*.009,
      // when the tyres are about to let go the front one skips from grip to grip: the fork judders, the rear one steps to and fro by a centimetre, the bar goes on into the bend without the wheel following it, and he gets down over it
      skip=sk*(.65*sin(t*57)+.6*n(12.5,61)),nod=clamp(S.nod.x+air+.045*gust+r*.0065*n(8.5,27)+.010*skip,-.36,.30)+.042*S.start.x,
      // how high he stands, along the line on which he leans: straight down his hips would hang to the inside of a bend
      high=clamp(S.z.x+z-stand*(.060+.030*q)*still-.014*sk+.007*skip,-.26,.16)+.015*S.start.x;
    return{d:[S.x.x+.05*S.reel.x+high*sin(L),S.y.x-.012*gust,high*cos(L)],hip:[.35*nod,.45*S.roll.x+.10*S.reel.x,.5*S.yaw.x],body:[nod+fold*.022*S.chin.x,S.roll.x+.52*S.reel.x,S.yaw.x-.22*S.reel.x],
      head:[.25*nod+k.head+.016*n(.55,30)+r*.004*n(5,31)+(.06*stand+.18*fold)*S.chin.x+.10*fold*bend+.07*S.start.x,.3*S.roll.x-(.28+.4*S.save.x)*L,clamp(.3*S.yaw.x-1.05*S.eye.x-.16*S.quick.x,-.75,.75)],
      deck:.028*skip,bar:clamp(WHEELS*G*(S.turn.x-sin(L)/cos(L))/max(9,g.v*g.v),-.10,.10)+.0035*r*n(9,71)+.095*skip+.10*sk*L+.11*S.twitch.x,one:1,knee:[0,0],low:.104,touch:0,side:1,arm:[[0,0,0,0],[0,0,0,0]],flare:[0,0],rest:0}}
  // everything here follows from the ride and changes nothing in it
  step(dt,g){if(g.vehicle?.bar)return this.holds(dt,g);if(here(g.vehicle)?.sits)return this.sit(dt,g);const k=this.k,m=g.moves,d=g.slideW,q=sst(6,24,g.v),stand=m.up*(1-m.show),fold=(1-m.up)*(1-m.show),still=g.still??(g.done?.45:1),t=this.t+=dt,S=this,h=dt*pace(g);   // h: how fast his body follows, which depends on his build
    // the wheels are about to let go: the board shakes from side to side under him, five to six times a second, and his shoulders work against it
    this.shake=(this.shake||0)+(g.strain-(this.shake||0))*min(1,dt*(g.strain>(this.shake||0)?14:6));
    // which way the bend pushes, a moment before the board and the body have followed
    const push=clamp(atan2(g.acc,G),-.55,.55)*(1-sst(0,.85,d)),load=abs(push)/.55,sg=this.sg=m.state==='tuck'?this.sg:m.clip?-1:1,mt=m.t,into=m.state==='in',out=m.state==='out';
    if(m.state!==this.was){
      if(into){S.z.kick+=.42*k.slide;this.held=0;this.grip=t+.55;this.next.fill(0);this.want=[-.6,.5*sg,.6,.7,.5,.9*sg]}   // light on his feet for a moment, so that the board comes round
      if(m.state==='hold'){S.board.kick-=sg*1.5*k.slide;S.z.kick-=.26;if(sg>0)S.up.kick+=.4;this.grip=t+.30+.3*this.any()}   // it swings past where it should stop, and he drops into it
      if(out){S.z.kick+=.10;S.y.kick+=.30;this.free=t+1.2;this.eager=t+.15}   // the wheels bite again: that throws him up and forward
      this.was=m.state}
    if(m.state==='hold')this.held+=dt;const far=1-exp(-this.held/.95);
    // rolling: the road comes up through the knees every now and then
    if(t>this.bump){const a=(.35+.65*this.any())*(this.any()<.14?1.7:1)*q*(1-d)*(g.vehicle?.rough??1);S.z.kick-=(.46-.34*fold)*a*k.loose;S.nod.kick-=(.8-.5*fold)*a*k.loose;S.x.kick+=(this.any()-.5)*.34*a;S.roll.kick+=(this.any()-.5)*1.1*a;this.bump=t+mix(.30,1.15,this.any())/(.55+.6*q)}
    // sliding: the wheels catch and let go. it goes from the board into the hips, from there into the shoulders and the free arm
    if(d>.6&&t>this.grip){const a=(.45+.55*this.any())*k.slide,o=this.any()<.5?-1:1;S.board.kick+=o*.95*a;S.z.kick+=(this.any()<.6?.36:-.30)*a;S.x.kick-=o*.20*a;S.yaw.kick-=o*.75*a;S.up.kick+=o*.9*a;S.back.kick-=o*1.0*a;this.grip=t+mix(.26,.72,this.any())}
    // in the slide he works on: hips up and down, weight on the hand or on the board, shoulders open or shut, the arm high or low, the board more or less across. each in its own time and every time to the other side, so that he is never still and never does the same twice
    if(m.state==='hold')this.turns(this.want,this.next,t,.34,.78);const[hz,hx,hy,ch,ar,bo]=this.want;
    // rolling he works too, more slowly, and faster the faster it goes: the back leans, turns and gives, the elbows are never quite level
    this.turns(this.lean,this.due,t,.55-.15*q,1.30-.35*q);const[rl,ty,nd,ri,el]=this.lean,w=(1-d)*k.loose*(.45+.55*q);
    // he never stands still: every second or two the weight goes somewhere else
    if(t>this.move){this.to=this.to.map(x=>(x>0?-1:1)*(.45+.55*this.any()));this.move=t+mix(.6,1.6,this.any())}
    // and every now and then he lifts his chin and has a look down the road
    if(t>this.look){const up=this.eyes[0]<.5;this.eyes=[up?.6+.4*this.any():.3*this.any(),this.any()*2-1];this.look=t+(up?mix(.5,1.1,this.any()):mix(.6,1.4,this.any()))}S.chin.to(this.eyes[0],1.5,.75,dt);S.eye.to(this.eyes[1],1.2,.75,dt);
    const wind=into?hump(1.18,1.46,1.86,mt):0,thrown=into?hump(1.72,2.12,2.6,mt)*O.throw:0,rise=out?hump(3.55,4.00,4.50,mt):0,land=out?hump(4.25,4.60,5.05,mt):0,n=(f,i)=>drift(t*f,i),D=d*k.slide;
    // how far the whole of him leans, board and all: he can't be tipped over any faster than his weight goes, and on the way into a slide he only ever goes to the side of the hand
    this.push+=clamp(((into?sg*max(0,sg*push):push)-this.push)*min(1,dt*20),-3.2*dt,3.2*dt);S.side.to(sg,2.4,1,dt);S.bank.to(this.push,1.8,.9,dt);S.hip.to(this.push*k.lean,2.1,.72,dt);S.save.to(g.swayed||0,2.2,.7,dt);
    // whoever has been struck swings back over his feet and past them, a little less each time, until he has caught himself
    const hit=!g.crash&&g.sway,rock=hit?-hit.o*Math.pow(g.swayed,.7)*sin(7.3*max(0,hit.t-.10))*(1-.5*d):0;
    // for that moment he comes apart in the middle: the shoulders go the way he was thrown, the hips stay behind and go the other way, both arms swing through after them, the board twitches under his feet. then the same the other way round, smaller
    const thrownBy=hit?hit.o*(.35+.65*hit.k)*(1-sst(.75,1.15,hit.t)):0,ht=hit?hit.t:0;S.reel.to(thrownBy*rings(ht+.02,1.45,.9),4.5,.8,dt);S.under.to(-thrownBy*rings(ht-.03,1.45,.9),4,.8,dt);S.fling.to(thrownBy*rings(ht-.04,1.40,.6),3.6,.75,dt);S.twitch.to(thrownBy*rings(ht,3.4,3.6),9,.7,dt);
    S.top.to(S.bank.x*k.lean+.20*rock,1.5,.60,dt);
    // into a slide he looks round first. then the shoulder on that side goes down, so that the hand is on the road before the board swings. out of it he stays low, and the hand stays down until the wheels roll again
    S.turn.to(into?-sg*.38*(1-sst(1.70,2.25,mt)):0,2.5,.9,dt);S.dip.to((into?hump(1.15,1.68,2.25,mt)*(sg>0?1.15:1.5):out?hump(3.15,3.70,4.45,mt):0)*k.slide*O.dip,2.4,.85,dt);S.stay.to((out?sst(3.30,3.72,mt)*(1-.45*sst(4.15,5.00,mt)):m.state==='tuck'&&t<this.free-.35?.55*(1-sst(.05,.5,m.up)):0)*O.stay,t<this.free?1.6:2.2,.95,dt);S.touch.to(m.show*(into?sst(1.27,1.70,mt):out?1-sst(sg>0?3.76:3.86,sg>0?4.08:4.16,mt):m.state==='hold'?1:0),3.2,1,dt);
    // when the wheels roll again he comes up only little by little. whoever presses the key for the tuck only then doesn't wait for that
    if(t>this.eager&&g.tuck>this.tk&&this.tk<.02)this.free=min(this.free,t);
    // the first answer to a key is there in the first picture: the chest goes toward the bend and the head turns there, chest and chin come up or go down. it is small, and gone when the weight has followed. keys: only whoever has keys needs that
    if(g.tuck!==this.tk)this.tall=g.tuck<this.tk?1:0;S.quick.to(((into?sg*max(0,sg*push):push)-S.bank.x)*(1-d)*k.keys,3.6,.85,dt);S.start.to(into||m.state==='hold'?0:(this.tall-m.up)*(1-m.show)*still*k.keys,3.6,.9,dt);this.tk=g.tuck;S.late.to(m.up,2.2,1,dt);
    // down into the bend, up between two bends. in the slide down at first, then he works his way up over the board
    const W=min(1,this.held*2.5)*D*O.work;
    S.z.to(w*mix(.022,.012,fold)*ri+still*(-load*k.sink*(fold*.016+stand*.070)-k.crouch*(1-d)+.034*stand*min(1,abs(S.hip.v)/2.2))+D*(-.022+.040*far)+S.high.x*.080+W*.062*hz+.050*wind-.032*thrown+.060*rise-.045*land,1.45+.40*fold,.42-.08*fold,h);
    S.high.to(m.state==='hold'&&sg>0?sst(0,.6,this.held)*k.slide:0,1.4,.8,dt);
    S.nod.to(w*(.054-.034*fold)*nd-.10*load*(1-d)-1.1*(S.z.x-.03*q*stand)*(1-d)-.05*stand+W*(.07*n(.75,2)-.05*hz)-.05*far*D-.10*thrown+.10*rise,1.15,.45,h);
    S.x.to((1-d)*mix(.016,.030,stand)*this.to[0]*k.loose+D*sg*(-.018*far+.03*thrown)+W*sg*.040*hx,.70+.5*d,.80-.25*d,h);
    S.y.to((1-d)*mix(.026,.036,stand)*this.to[1]*k.loose+D*.012*far+W*.040*hy+.050*rise,.65+.5*d,.80-.25*d,h);
    // the shoulders turn away first, then with the throw, and open the longer it lasts
    S.yaw.to(w*(.075+.03*fold)*ty+k.turn*(-.36*S.top.x+.24*(S.hip.x-S.top.x))+sg*(.24*wind-.17*thrown-.16*rise)+D*sg*.10*far+W*sg*.17*ch-.40*S.board.x,1.45,.46,h);
    S.roll.to(w*(.060+.035*fold)*rl+D*sg*-.03*far+W*sg*.085*hx,1.2,.5,h);
    S.board.to(D*sg*(.055-.130*far)+W*.115*bo,1.45,.40,dt);
    // the free arm: drawn in, flung up as the board comes round, right hand down more than left, and down again at once. from there it works along at the height of the shoulder and below
    const toe=sg>0?1:0,peak=into?sst(1.80,2.10,mt):m.state==='hold'?1-sst(.04,.36,this.held):0;S.up.to(peak*mix(-.05,.34,toe)*k.arms+D*(1-peak)*(mix(-.22,-.42,toe)*O.arm+.17*ar)-.14*wind,1.5,.6,h);S.back.to(D*(.05+.16*far)*O.arm+peak*.30*toe+W*(1-peak)*.26*(.6*ch+.4*ar)-.22*wind,1.15,.5,h);S.elbow.to(w*mix(.22,.09,fold)*el,1.1,.6,h);S.bend.to(W*(1-peak)*(.26*n(.8,11)-.12*ar)+.22*wind-.40*peak*toe,1.4,.6,h);
    // own: an arm that is free balances. where the trunk tips over or the board jerks it goes to the other side, where he drops it stays up behind: late, softly, and a little past it
    S.tip.to(clamp(2.6*S.roll.x+7*S.x.x+1.3*(S.hip.x-S.top.x)+.9*S.board.x+.05*S.roll.v,-1,1),.70,.38,h);S.heave.to(clamp(-1.5*S.z.v-2.2*(S.z.x+.03*stand),-1,1),.75,.40,h)}
  // the body at this moment, for Figure. metres (right, ahead, up) and radians (nod back, lean to the right, turn to the left)
  life(g){if(g.vehicle?.bar){const l=this.held_(g),on=here(g.vehicle);return on?.rides?on.rides(l,this,g):l}if(here(g.vehicle)?.sits)return this.seat(g);const S=this,k=this.k,m=g.moves,t=this.t,d=g.slideW,q=sst(6,24,g.v),w=1-d,stand=m.up*(1-m.show),fold=(1-m.up)*(1-m.show),sg=S.side.x,n=(f,i)=>drift(t*f,i),L=S.bank.x,lead=(S.hip.x-L)*(1-.8*d),lag=(S.top.x-L)*(1-.6*d),dip=S.dip.x*(1-.85*clamp(sg*L/.45,0,1)),gaze=g.gaze,l=k.loose,bend=sst(.04,.30,abs(gaze));
    const gust=q*q*(.55+.45*n(.42,20))*stand,air=sin(t*2.7+k.seed+2.4*n(.35,58))*(.55+.45*n(.3,59)),z=clamp(S.z.x-stand*(.060+.030*q)*(g.still??(g.done?.45:1))-.055*dip-.15*S.stay.x+w*l*mix(1,.45,fold)*(.024*n(.9,21)+q*(.016*n(2.1,22)+.0060*n(3.6,23)))+.003*air*w,-mix(.12,.26,max(m.up,S.stay.x)),.16);
    const reel=S.reel.x,under=S.under.x,fling=S.fling.x,give=(1-.4*d)*(1-.5*clamp(S.reel.x*L*8,0,1));
    const buzz=d*k.slide,sk=(this.shake||0)*w,wag=sk*(.8*sin(t*35.2)+.35*n(7.5,61)),hip=[.35*S.nod.x+w*.03*n(.8,24),-mix(.14,.03,stand)*L+.40*lead+(.5*d-.45*w)*S.roll.x+sg*.10*dip+w*.03*n(.6,25)+.26*give*under,.10*give*reel+clamp(-mix(.16,.26,m.up)*S.hip.x*k.turn+(.25*d-.15*w)*S.yaw.x+.35*S.board.x,-.35,.35)];
    const body=[clamp(S.nod.x+w*l*mix(1,.4,fold)*(.055*n(.7,26)+q*.028*n(2.2,27))+mix(.014,.008,fold)*air+.075*gust+fold*.022*S.chin.x,-.36,.30)+.042*S.start.x,clamp(-mix(.25,-.22,stand)*L*k.lean+.45*lag+S.roll.x+sg*(.30*dip+.16*S.high.x)+w*l*.065*n(.6,28)-.055*wag,-.50,.50)+mix(.17,.10,m.show)*S.quick.x*k.lean+.52*give*reel,-.30*give*reel+clamp(S.yaw.x-.07*wag-.18*gaze*w+w*l*.08*n(.5,29),-.45,.45)];
    // the head stays quieter than what carries it, and looks where the road goes
    const head=[.30*body[0]+k.head+w*(.04*n(.55,30)+q*.016*n(2.4,31)+fold*(.20*S.chin.x+.12*bend))+.07*S.start.x,.30*(body[1]-.52*give*reel)-(.22+.45*S.save.x)*L,clamp(.22*body[2]-1.05*gaze*mix(1,.6,d)+(.14*w+.07*d)*S.eye.x+S.turn.x-.30*S.quick.x,-.75,.75)];
    // the arms balance: the one outside the bend goes up and back, the one inside reaches down and forward. a hand in the slide is on the road, the other one is free
    const tp=S.tip.x,hv=S.heave.x,low=mix(-.06,-.34,sst(-.5,.5,sg)),bal=(o,free,j)=>{const b=free*d;return j===0?a*(.18*o*tp+.08*hv)+b*(.32*o*tp+.30*hv):j===1?a*.04*tp+b*.42*tp:j===2?a*(.12*hv-.12*o*tp)+b*(.38*hv-.34*o*tp):-clamp((a+b)*(.045*o*S.tip.v+.04*S.heave.v),-.3,.3)};
    const x=(S.top.x-.05*S.top.v)*(1-.75*clamp(S.save.x,0,1)),a=stand*k.arms,arm=(o,i)=>{const s=o*x,free=clamp(.5+.5*o*sg,0,1);const f=o*fling*mix(1,free,d)*mix(k.arms,1,d);return[(f>0?1.12:.9)*f+a*((s>0?1.15:.62)*s+.13*n(.55,34+i)+.05*q*n(1.9,36+i)+.10*gust)+free*.80*Math.tanh(S.up.x/.80),+.6*o*f+a*(.42*x+o*(.16*gust+.12*n(.5,38+i)))+free*o*S.back.x,-.5*f+a*(.24*abs(s)+.14*n(.6,40+i)+.07*gust*n(2.7,42+i)-.05)+free*S.bend.x,a*(.10*n(.9,44+i)+.09*gust*n(3.1,46+i)-.05*o*S.top.v)-free*.07*S.up.v].map((x,j)=>x+(j?0:.20*S.save.x*mix(1,free,d))+bal(o,free,j)).map((x,j)=>!j&&x<low?mix(x,low-.09*Math.tanh((low-x)/.09),d):x)};   // in a slide on the heels it stays above the knees
    // rolling, board, shins and thighs lean as one piece, the knees stay where they are between hips and feet, and the body on top of them does the work
    return{d:[lead*mix(mix(.20,.45,m.up),mix(.55,.80,m.up),m.show)+L*(.05+.025*stand-.04*fold)*k.lean+S.x.x+.10*give*under+mix(.04,.17,m.show)*S.quick.x*k.lean,S.y.x-.02*gust+buzz*.004*n(3.1,51),z+.007*sk*n(6.5,62)+.015*S.start.x+.12*max(0,S.late.x-m.up)*w+buzz*.006*n(3.7,50)],hip,body,head,deck:clamp(S.board.x+.014*n(3.8,52),-.28,.28)*d+.15*wag+.17*S.twitch.x,one:(1-sst(0,.5,m.show))*(1-sst(0,.5,d)),knee:[[.9,48,1],[.8,49,-1]].map(([f,i,o])=>.03*w*n(f,i)+.30*S.hip.x*m.show+.35*S.board.x+o*d*sg*(.08+1.1*(S.z.x-.05))),low:.104,touch:clamp(S.touch.x,0,1),side:this.sg,arm:[arm(1,0),arm(-1,1)],flare:[S.elbow.x+q*.05*n(2.3,53),q*.05*n(2.1,54)-S.elbow.x],
      // how firmly the hands lie on his back. on the way down they get there first, then the hips follow
      rest:(1-sst(.15,1,m.up))*(1-sst(.05,.35,S.save.x))*(1-sst(0,.35,m.show))}}
}
// ---------- turning bones. a bone is seven numbers: turn (w x y z) and place
export const rotv=(q,a)=>{const w=q[0],x=q[1],y=q[2],z=q[3],u0=2*(y*a[2]-z*a[1]),u1=2*(z*a[0]-x*a[2]),u2=2*(x*a[1]-y*a[0]);return[a[0]+w*u0+y*u2-z*u1,a[1]+w*u1+z*u0-x*u2,a[2]+w*u2+x*u1-y*u0]};
export const xf=(q,a)=>{const r=rotv(q,a);r[0]+=q[4];r[1]+=q[5];r[2]+=q[6];return r};
export const qm=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
export const arc=(a,b)=>{const c=cross(a,b),w=1+dot(a,b),l=1/Math.hypot(w,c[0],c[1],c[2]);return[w*l,c[0]*l,c[1]*l,c[2]*l]}; // shortest turn from one direction to another
export const about=(q,R,at,to)=>{const n=qm(R,q),t=rotv(R,[q[4]-at[0],q[5]-at[1],q[6]-at[2]]);q[0]=n[0];q[1]=n[1];q[2]=n[2];q[3]=n[3];q[4]=t[0]+to[0];q[5]=t[1]+to[1];q[6]=t[2]+to[2]}; // turn a bone by R about a point, and carry that point to another
export const spin=(a,g)=>{const s=sin(g/2);return[cos(g/2),a[0]*s,a[1]*s,a[2]*s]},len=a=>sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),UPW=[0,0,1],DOWN=[0,0,-1];
// how far a leg goes out straight: what part of its whole length, and how many metres before that it begins to hold back. a vehicle on which one leg is nearly straight (v-skates.js) says so in life: reach
const REACH=[.985,.04,.99];
const turnBy=(p,r,y)=>qm([cos(y/2),0,0,sin(y/2)],qm([cos(r/2),0,sin(r/2),0],[cos(p/2),sin(p/2),0,0])); // nod about x, lean about the direction of travel, turn about the upright
export const part=(e,n)=>{const k=dot(e,n);return nrm([e[0]-n[0]*k,e[1]-n[1]*k,e[2]-n[2]*k])}; // what of e stands square to n
// the turn that takes direction a to b and, with it, the hinge of the joint from g to h: a knee bends in one plane only
export const hinged=(a,g,b,h)=>{a=nrm(a);b=nrm(b);const q=arc(a,b),c=part(rotv(q,g),b),e=part(h,b);return qm(spin(b,atan2(dot(cross(c,e),b),dot(c,e))),q)};
// how high a point of the rider is over the road, which slopes to both sides
const aloft=(r,path,p)=>{const m=r.m,P=[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);if(r.floor)return P[2]-r.floor(P[0],P[1]);let s=r.at??r.s,u=r.u;for(let i=0;i<3;i++){const H=path.at(s).h,q=place(path,s,u,0),x=P[0]-q[0],y=P[1]-q[1];s+=(x*sin(H)+y*cos(H))/(abs(u)>4?clamp(1-path.at(s).k*u,.6,3):1);u+=x*cos(H)-y*sin(H)}return P[2]-place(path,s,u,lift(path,s,u))[2]};
const NEAR=.526; // the shoulder is this far above the road at most while the hand is on it, else the hand comes off
const GRIP=[.050,.040],HOOK=[.80,1.0,.45]; // on a rail: how far the wrist is behind the place it holds, and above it, and how the fingers bend over it, joint after joint
const TURN=[.663,.122,.6]; // the back turns freely this far, then ever less, and never by the second number more. what is left over: this share of it the hips turn along, the rest the shoulder blades
const PV=.118;   // the lean of a carve turns about the travel axis at this height, that of the deck (another vehicle: size.up)
export class Figure{
  // names, joints: from the rider's file. spots: the four wheels and the two pucks, each with its bone and its middle at rest
  // on: what he rides on, if it is not the longboard (here in vehicles.js). it may move him itself in the end: move(fig,Q,v), for what turns on it and for hands that hold on to it
  constructor(names,joints,spots,on=null){const b=n=>names.indexOf(n),J=joints;this.on=on;this.pv=on?on.about??on.size.up:PV;this.n=names.length;this.J=J;this.bone=b;this.skel=new Skeleton(names,J,Object.fromEntries(spots.slice(0,4).map(q=>[names[q.b],q.c])));this.acc=new Float64Array(this.n*7);this.Q=names.map(()=>new Float64Array(7));
    // how much each bone joins the lean of a carve: the wheels stay on the road, the deck tilts on its trucks, the feet with it, the legs come after
    // about, in the file of what he rides on: it leans as a bicycle does, all of it and he with it, about a line so high over the road. leans: or it says so itself of each bone
    this.leanOf=names.map(n=>on?.leans?on.leans(n):on?.about!==undefined?1:/^wheel/.test(n)?0:n==='deck'?.42:/foot|ball/.test(n)?.46:/calf/.test(n)?.68:/thigh/.test(n)?.9:1);
    this.arms=['l','r'].map((k,i)=>{const a=n=>b(n+'_'+k);return{cl:a('clavicle'),C:this.skel.J[a('clavicle')],up:a('upperarm'),ut:a('upperarm_twist'),lo:a('lowerarm'),lt:[[a('lowerarm_twist1'),.46],[a('lowerarm_twist2'),.94]],hand:a('hand'),fingers:names.map((n,j)=>[n,j]).filter(([n])=>/^(index|middle|pinky|ring|thumb)/.test(n)&&n.endsWith('_'+k)).map(q=>q[1]),chains:['index','middle','ring','pinky'].map(f=>['_01_','_02_','_03_'].map(j=>b(f+j+k)).filter(i=>i>=0)),S:J['upperarm_'+k],E:J['lowerarm_'+k],W:J['hand_'+k],puck:spots[4+i].c,side:i?-1:1,...((x,p,W)=>({along:nrm(sub(mul(add(x,p),.5),W)),palm:mul(nrm(cross(sub(x,W),sub(p,W))),i?1:-1)}))(this.skel.J[a('index_01')],this.skel.J[a('pinky_01')],J['hand_'+k]),A:len(sub(J['lowerarm_'+k],J['upperarm_'+k])),B:len(sub(J['hand_'+k],J['lowerarm_'+k])),down:0,flat:new Float64Array(7),at:null,wrist:null}});
    this.legs=['l','r'].map(k=>({th:b('thigh_'+k),ca:b('calf_'+k),ft:b('foot_'+k),sole:names.map((n,i)=>[n,i]).filter(([n])=>n==='foot_'+k||n==='ball_'+k).map(q=>q[1]),S:J['thigh_'+k],E:J['calf_'+k],W:J['foot_'+k],A:len(sub(J['calf_'+k],J['thigh_'+k])),B:len(sub(J['foot_'+k],J['calf_'+k]))}));
    this.back=['pelvis','spine_01','spine_02','spine_03'].map(n=>[b(n),J[n]]);this.upper=names.map((n,i)=>[n,i]).filter(([n])=>/^(clavicle|upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)/.test(n)).map(q=>q[1]);this.board=names.map((n,i)=>[n,i]).filter(([n])=>/^(deck|wheel|foot|ball)/.test(n)).map(q=>q[1]);this.sideOf=names.map(n=>n.endsWith('_r')?1:0);this.neck=b('neck_01');this.head=b('head');this.root=b('Root');this.deck=b('deck')}
  mix(list,bq,bt){this.skel.mix(list,bq,bt,this.acc)}
  // one bone of the mixed clips, with the lean of the ride
  leaned(lean,b,r){const A=this.acc,o=b*7;let w=A[o],x=A[o+1],y=A[o+2],z=A[o+3];const l=1/sqrt(w*w+x*x+y*y+z*z);w*=l;x*=l;y*=l;z*=l;let t0=A[o+4],t2=A[o+6];const an=lean*this.leanOf[b];
    if(an){const c=cos(an/2),s=sin(an/2),W=c*w-s*y,X=c*x+s*z,Y=c*y+s*w,Z=c*z-s*x,ca=cos(an),sa=sin(an),h=t2-this.pv,n0=t0*ca+h*sa;t2=-t0*sa+h*ca+this.pv;t0=n0;w=W;x=X;y=Y;z=Z}
    r[0]=w;r[1]=x;r[2]=y;r[3]=z;r[4]=t0;r[5]=A[o+5];r[6]=t2;return r}
  // all bones of the rider as he is in this view: v.lean, v.life, v.r (where he is on the road) and v.fall. path: the road under his hand
  pose(v,path){const Q=this.Q;if(v.rest){if(v.rest.w<1)this.pose({...v,rest:null,r:v.rest.road},path);return(v.rest.lay||stand)(this,Q,v.rest)}const held=v.life?.rail;if(held&&this.on?.towed?.lean&&!v.fall)v={...v,lean:v.lean*(1-this.on.towed.lean*held.w)};v=this.on?.poses?.(this,v)||v;for(let b=0;b<this.n;b++)this.leaned(v.lean,b,Q[b]);
    for(const a of this.arms){const z=v.r&&!v.fall?xf(this.leaned(0,a.hand,a.flat),a.puck)[2]:1;a.near=1-sst(.02,.14,z);a.touch=v.r&&!v.fall&&!this.on?.free&&v.life?.side===-a.side?v.life.touch:0;a.down=max(a.near,a.touch);if(a.down>0){a.at=xf(Q[a.hand],a.puck);a.wrist=xf(Q[a.hand],a.W);const road=a.at[2]-aloft(v.r,path,a.at);a.wrist[2]+=road;a.foot=.05+road}}
    if(v.life){let l=v.life;
      // pushing with a foot: that is a pose of its own (push.js), and what the ride does to him shows less in it
      if(l.kick&&!v.fall){const w=(this.on?.pushing||pushing)(this,Q,l.kick,v.lean,v.r&&path?p=>aloft(v.r,path,p):null),less=(a,k)=>a.map(x=>x*(1-k));l=w.life?w.life(l):{...l,d:less(l.d,.85*w.body),hip:less(l.hip,.7*w.body),body:less(l.body,.6*w.body),knee:less(l.knee,w.body),arm:l.arm.map(a=>less(a,.7*w.arms))};for(const a of this.arms)this.clench(Q,a,.5*w.arms)}
      this.live(Q,l)}
    // a hand that the lean brings down to the road anyway stops there
    for(const a of this.arms)if(a.down>0||v.r&&!v.fall&&xf(Q[a.hand],a.puck)[2]<.2)this.plant(a,v,Q,path);settle(this,Q,v);this.on?.move?.(this,Q,v);return Q}
  live(Q,{d,hip,body,head,deck,knee,one,low,arm,flare,rest,jab,rail,reach=REACH}){
    // behind a pickup (tow.js): the truck pulls at his hand and the board at his feet, so he sits back a little, knees soft, and looks past it
    // towed, in the file of what he rides on: how he stands behind it on that. d, hip, body: as here, on top of what is, arm: which one holds on
    const T=rail&&this.on?.towed;if(T){const w=rail.w,to=(a,b)=>a.map((x,i)=>x*(1-.5*w)+b[i]*w);d=to(d,T.d);hip=to(hip,T.hip);body=to(body,T.body);rail.k.arm=T.arm}
    else if(rail){const w=rail.w;d=[d[0]*(1-.5*w),d[1]-.05*w,d[2]-.075*w];body=[body[0]*(1-.5*w)-.05*w,body[1]*(1-.4*w),body[2]*(1-.6*w)];hip=[hip[0]*(1-.4*w),hip[1],hip[2]*(1-.5*w)]}
    // a punch: he draws back a little, then shoulder, chest and hips go after the fist. go: how far it is out, back: how far it is drawn in, 0 to 1
    const F=jab?{o:jab.o,q:jab.q,w:sst(0,.14,jab.t)*(1-sst(.62,1,jab.t)),go:sst(.14,.34,jab.t)*(1-sst(.50,.86,jab.t)),back:sst(0,.13,jab.t)*(1-sst(.14,.26,jab.t))}:null;
    if(F){const k=this.on?.lunge??1,go=F.go*k,back=F.back*k,t=-F.o*(go*.55-back*.30)*mix(.15,1,sst(.1,.8,rotv(Q[this.back[3][0]],UPW)[2]));d=[d[0]+F.o*(.15*go-.04*back),d[1],d[2]-.03*F.w*(this.on?.dips??1)];hip=[hip[0],hip[1]+F.o*.05*go,hip[2]+t*.35];body=[body[0]+.05*go,body[1]+F.o*.22*go,body[2]+t];head=[head[0],head[1],head[2]-F.o*.45*F.w]}
    if(deck){const D=Q[this.deck],c=[D[4],D[5],D[6]],R=spin(UPW,deck);for(const b of this.board)about(Q[b],R,c,c)}
    // hips and chest, and the back bent evenly between them. he can't go down any farther than his heels: the lower he sits already, the less room there is
    const at=this.back.map(([b,j])=>xf(Q[b],j)),R=[0,.35,.72,1].map(w=>turnBy(mix(hip[0],body[0],w),mix(hip[1],body[1],w),mix(hip[2],body[2],w))),room=max(.03,at[0][2]-.36),to=[add(at[0],[d[0],d[1],d[2]<0?d[2]/sqrt(1+(d[2]/room)**2):d[2]])];let blades=R[3];const own=f=>{const[w,x,y,z]=R[3],k=f();blades=qm(qm(R[3],[w,-x,-y,-z]),blades);return k};
    // hips and chest turned against each other about the length of the chest: that takes away from the turn alone, the back stays as bent as it is
    const ax=i=>a=>rotv(R[i],rotv(Q[this.back[i][0]],a)),px=ax(0)([1,0,0]),turn=atan2(-dot(px,ax(3)([0,1,0])),dot(px,ax(3)([1,0,0]))),far=abs(turn)-TURN[0];
    if(far>0){const u=ax(3)(UPW),x=Math.sign(turn)*(far-TURN[1]*(1-exp(-far/TURN[1])));[0,.35,.72,1].forEach((w,i)=>R[i]=qm(spin(u,x*(TURN[2]-w)),R[i]))}
    own(()=>trunk(this,Q,R));
    for(let i=1;i<4;i++)to[i]=add(to[i-1],rotv(R[i-1],sub(at[i],at[i-1])));
    const go=(i,x)=>add(to[i],rotv(R[i],sub(x,at[i]))),leg=this.legs.map(g=>({S:xf(Q[g.th],g.S),E:xf(Q[g.th],g.E),W:xf(Q[g.ft],g.W),K:xf(Q[g.ca],g.E),F:xf(Q[g.ca],g.W)}));
    // no farther than legs and the arm on the road reach, and no deeper than knees fold
    const e=[0,0,0],hold=(p,q,lo,hi,k)=>{const v=sub(q,add(p,e)),l=len(v),o=l>hi?l-hi:l<lo?l-lo:0;if(o)for(let i=0;i<3;i++)e[i]+=v[i]/l*o*k},held=(p,q,hi)=>{const v=sub(q,p),l=len(v),x=max(0,l-hi+.03),o=x*x/(x+.03);return mul(v,.16*Math.tanh(o/.16)/l)},soft=(p,q,hi,z)=>{const l=len(sub(q,p)),x=l-hi+z;return x>0?hi-z*exp(-x/z):hi},deep=(p,q,lo)=>{const x=lo+.05-len(sub(q,p));return x>0?lo+.05*exp(-x/.05):lo};
    const hips=leg.map(l=>go(0,l.S));
    for(const a of this.arms)if(a.down>0){const o=held(go(3,xf(Q[a.up],a.S)),[a.wrist[0],a.wrist[1],mix(a.wrist[2],min(a.wrist[2],a.foot),a.touch)],a.A+a.B-.012);for(let i=0;i<3;i++)e[i]+=o[i]*a.down}
    const long=this.legs.map((g,j)=>soft(add(hips[j],e),leg[j].W,(g.A+g.B)*reach[0],reach[1])),short=this.legs.map((g,j)=>deep(add(hips[j],e),leg[j].W,.25));for(let i=0;i<3;i++)this.legs.forEach((g,j)=>hold(hips[j],leg[j].W,short[j],long[j],1));
    for(const p of to)for(let i=0;i<3;i++)p[i]+=e[i];
    // moves.js: no farther than hips and back bend
    {hips.forEach((h,j)=>hips[j]=add(h,e));e.fill(0);const u=leg.map(({S,E,W},j)=>{const n0=nrm(sub(W,S)),n=nrm(sub(W,hips[j])),t=atan2(n0[0],-n0[2])-atan2(n[0],-n[2]),tilt=spin([0,1,0],atan2(sin(t),cos(t))*one);return part(rotv(qm(spin(n,knee[j]),qm(arc(rotv(tilt,n0),n),tilt)),part(sub(E,S),n0)),n)}),k=own(()=>seat(this,Q,R,at,to,hips,leg.map(l=>l.W),u,reach[2]));knee=knee.map((x,j)=>x+k[j])}
    // the knees bend to suit, in the plane they were in, and are pushed to one side with the turn
    this.legs.forEach((g,j)=>{const{S,E,W,K,F}=leg[j],S1=add(hips[j],e),v=sub(W,S1),l=len(v),n=mul(v,1/l),D=min(l,g.A+g.B-.0015),c=clamp((g.A*g.A+D*D-g.B*g.B)/(2*g.A*D),-1,1),s=sqrt(1-c*c),n0=nrm(sub(W,S)),
      // when the hips go to the side over the feet the leg tilts with them about the line of travel. the shortest turn would twist it, and the knee would swing out
      t0=atan2(n0[0],-n0[2])-atan2(n[0],-n[2]),tilt=spin([0,1,0],atan2(sin(t0),cos(t0))*one);
      let u=part(rotv(qm(spin(n,knee[j]),qm(arc(rotv(tilt,n0),n),tilt)),part(sub(E,S),n0)),n),o=cross(n,u),r=Math.hypot(u[2],o[2]),need=(low-S1[2]-n[2]*g.A*c)/(g.A*s);if(u[2]<need&&r>1e-3){const top=atan2(o[2],u[2]),a=abs(top),f=need<r?Math.acos(need/r):0;u=rotv(spin(n,Math.sign(top)*(a-min(a,f))*(1-sst(2.7,PI,a))),u)}   // a knee doesn't go through the board or into the road: it swings out just as far as it has to
      const E1=add(S1,add(mul(n,g.A*c),mul(u,g.A*s)));
      const h0=nrm(cross(n0,sub(E,S))),h1=cross(n,u);about(Q[g.th],hinged(sub(E,S),h0,sub(E1,S1),h1),S,S1);about(Q[g.ca],hinged(sub(F,K),h0,sub(W,E1),h1),K,E1)});
    const N=xf(Q[this.neck],this.J.neck_01),H=xf(Q[this.head],this.J.head),N1=go(3,N),Rn=turnBy((head[0]+body[0])/2,(head[1]+body[1])/2,(head[2]+body[2])/2),H1=add(N1,rotv(Rn,sub(H,N)));
    const lay=rest>.001?this.arms.map(a=>({W:go(1,xf(Q[a.hand],a.W)),q:qm(R[1],Q[a.hand])})):null;
    about(Q[this.root],R[0],at[0],to[0]);this.back.forEach(([b],i)=>about(Q[b],R[i],at[i],to[i]));const cs=this.arms.map(a=>{const C=xf(Q[a.cl],a.C);return[C,go(3,C)]});for(const b of this.upper){const[C,C1]=cs[this.sideOf[b]];about(Q[b],blades,C,C1)}about(Q[this.neck],Rn,N,N1);about(Q[this.head],turnBy(head[0],head[1],head[2]),H,H1);
    this.arms.forEach((a,i)=>{if(rest<1)this.swing(Q,a,arm[i],1-rest);if(lay){const h=Q[a.hand],W=xf(h,a.W),p=lay[i];this.reach(Q,a,[0,1,2].map(j=>mix(W[j],p.W[j],rest)),between(h,p.q,rest),flare[i]*rest)}});if(F)this.fist(Q,F);if(rail)this.rail(Q,rail)}
  // the arm that strikes: the one whose shoulder is in front, unless that hand is on the road. own: folded up it is the one on that side, not the one across his face, and it stays the same through the whole punch (K). the fist starts at the shoulder and goes straight out to the side
  fist(Q,{o,w,go,back,q:K}){const S=this.arms.map(a=>xf(Q[a.up],a.S)),reach=j=>S[j][1]-this.arms[j].down+.75*o*(S[j][0]-S[1-j][0])/2,j=reach(1)>reach(0)?1:0,i=K?K.arm??=j:j,a=this.arms[i],s=S[i],L=a.A+a.B,h=Q[a.hand],W=xf(h,a.W),n=this.ahead(Q,[o,.10,-.10]),
      k=mix(.40-.10*back,.985,go)*L,T=[s[0]+n[0]*k,s[1]+n[1]*k+.10*(1-go),s[2]+n[2]*k-.10*(1-go)],r=hinged(rotv(h,a.along),rotv(h,a.palm),n,[0,.35*(1-go),-1]),q=qm(r,[h[0],h[1],h[2],h[3]]);this.elbow(Q,a,[0,1,2].map(j=>mix(W[j],T[j],w)),between(h,q,w),sub(s,S[1-i]),w);this.clench(Q,a,w)}
  // the front hand on the edge of a tailgate at p, how firmly: w. the palm lies on top, the fingers go down on the other side. k: keeps to one hand as long as he holds on
  rail(Q,{p,w,k}){const S=this.arms.map(a=>xf(Q[a.up],a.S)),i=k.arm??=S[1][1]>S[0][1]?1:0,a=this.arms[i],s=S[i],h=Q[a.hand],W=xf(h,a.W),v=sub(p,s),n=nrm([v[0]*.7,max(.2,v[1]),-.12]),r=hinged(rotv(h,a.along),rotv(h,a.palm),n,[0,-.12,-1]),q=qm(r,[h[0],h[1],h[2],h[3]]),T=add(sub(p,mul(n,GRIP[0])),[0,0,GRIP[1]]);
    this.elbow(Q,a,[0,1,2].map(j=>mix(W[j],T[j],w)),between(h,q,w),sub(s,S[1-i]),w*.8);this.clench(Q,a,w,HOOK)}
  // own: a fist goes to the side and not behind his back, however he leans
  ahead(Q,n){const b=rotv(Q[this.back[3][0]],[0,1,0]);return nrm(sub(n,mul(b,max(0,dot(n,b)-.02))))}
  // own: the hand comes round the side of him to his chin, not through him, and the elbow points down along his back and a little outward, however he is folded. out: from the other shoulder to this one
  elbow(Q,a,wt,q,out,w){const o=nrm(out),h=Q[a.hand],S=xf(Q[a.up],a.S),E=xf(Q[a.up],a.E),W=xf(h,a.W),A=a.A,B=a.B,T3=Q[this.back[3][0]],lie=1-sst(.1,.8,rotv(T3,UPW)[2]),v=sub(add(add(wt,mul(o,.56*w*(1-w))),mul(rotv(T3,[0,1,0]),.30*lie*w*(1-w)*(1-w))),S),d=clamp(len(v),abs(A-B)+.05,A+B-.0015),n=nrm(v),end=add(S,mul(n,d)),n0=nrm(sub(W,S)),e0=nrm(part(rotv(arc(n0,n),part(sub(E,S),n0)),n)),g=part(add(mul(o,.3),rotv(T3,[0,.45,-1])),n),e=rotv(spin(n,w*atan2(dot(cross(e0,g),n),dot(e0,g))),e0),c=clamp((A*A+d*d-B*B)/(2*A*d),-1,1),E1=add(S,add(mul(n,A*c),mul(e,A*sqrt(1-c*c)))),h0=nrm(cross(sub(E,S),sub(W,E))),h1=nrm(cross(sub(E1,S),sub(end,E1)));
    this.turn(Q,a,S,E,W,hinged(sub(E,S),h0,sub(E1,S),h1),E1,hinged(sub(W,E),h0,sub(end,E1),h1),end,qm(q,[h[0],-h[1],-h[2],-h[3]]))}
  // the fingers close, joint after joint, and each takes the ones after it along
  clench(Q,a,w,bend=[1.05,1.35,.9]){const h=Q[a.hand],along=rotv(h,a.along),palm=rotv(h,a.palm),ax=nrm(cross(along,palm));for(const c of a.chains)c.forEach((b,j)=>{const R=spin(ax,w*bend[j]),p=xf(Q[b],this.skel.J[b]);for(const e of c.slice(j))about(Q[e],R,p,p)})}
  // an arm that is free: up, round (to the left, seen from above), bent at the elbow, and the hand after it. the shoulder blade comes along a little
  swing(Q,a,[up,round,bend,hand],w){const C=xf(Q[a.cl],a.C),S=xf(Q[a.up],a.S),E=xf(Q[a.up],a.E),W=xf(Q[a.hand],a.W),u=sub(E,S),f=sub(W,E),x=cross(u,UPW),ax=mul(x,1/max(len(x),.4*a.A)),k=len(ax),R=qm(spin(UPW,round*w),spin(mul(ax,1/(k||1)),up*w*k)),Rc=qm(spin(UPW,round*w*.18),spin(mul(ax,1/(k||1)),up*w*k*(up>0?.32:.08))),S1=add(C,rotv(Rc,sub(S,C))),E1=add(S1,rotv(R,u));
    const h=cross(u,f),l=len(h),now=atan2(l,dot(u,f)),g=clamp(now+bend*w,.16,2.3)-now,hx=rotv(R,mul(h,1/(l||1))),F=qm(spin(hx,g),R),W1=add(E1,rotv(F,f)),P=qm(spin(hx,clamp(hand*w,-.35,.35)),F);
    about(Q[a.cl],Rc,C,C);about(Q[a.up],R,S,S1);about(Q[a.ut],R,S,S1);about(Q[a.lo],F,E,E1);for(const[b]of a.lt)about(Q[b],F,E,E1);for(const b of a.fingers)about(Q[b],P,W,W1);about(Q[a.hand],P,W,W1)}
  // brings the wrist to a place and the hand to a turn r: elbow and shoulder give way. flare: how far the elbow is turned up or down
  reach(Q,a,wt,r,flare=0){const h=Q[a.hand],S=xf(Q[a.up],a.S),E=xf(Q[a.up],a.E),W=xf(h,a.W),A=a.A,B=a.B,v=sub(wt,S),d0=len(v),d=clamp(d0,abs(A-B)+.02,A+B-.0015),n=mul(v,1/d0),n0=nrm(sub(W,S)),end=add(S,mul(n,d)),e=part(rotv(qm(spin(n,flare),arc(n0,n)),part(sub(E,S),n0)),n),c=clamp((A*A+d*d-B*B)/(2*A*d),-1,1),E1=add(S,add(mul(n,A*c),mul(e,A*sqrt(1-c*c))));
    const R1=arc(nrm(sub(E,S)),nrm(sub(E1,S))),w1=rotv(R1,sub(W,E)),R2=qm(arc(nrm(w1),nrm(sub(end,E1))),R1),R3=qm(r,[h[0],-h[1],-h[2],-h[3]]);
    this.turn(Q,a,S,E,W,R1,E1,R2,end,R3)}
  turn(Q,a,S,E,W,R1,E1,R2,end,R3){about(Q[a.up],R1,S,S);about(Q[a.ut],R1,S,S);about(Q[a.lo],R2,E,E1);
    // the forearm's skin turns with the hand, more and more towards the wrist (see bl/armshape.py)
    const ax=nrm(sub(end,E1)),X=qm(R3,[R2[0],-R2[1],-R2[2],-R2[3]]),tw=2*atan2(X[1]*ax[0]+X[2]*ax[1]+X[3]*ax[2],X[0]),tn=tw-2*PI*Math.round(tw/(2*PI));for(const[b,w]of a.lt)about(Q[b],qm(spin(ax,tn*w),R2),E,E1);
    for(const b of a.fingers)about(Q[b],R3,W,end);about(Q[a.hand],R3,W,end)}
  // the slide was posed on flat ground. in the game the body also leans and moves and the road is cambered, so the hand that is near the road stays where it was posed, at the height it was posed at.
  // near: how close to the road the clip has it. touch: how much the ride wants it on the road, sooner and longer than the clip does
  plant(a,v,Q,path){const h=Q[a.hand],k=a.down,p=xf(h,a.puck);if(k>0)for(let i=0;i<3;i++)p[i]=mix(p[i],a.at[i],k);
    const z0=xf(a.flat,a.puck)[2],z=aloft(v.r,path,p),T=[p[0],p[1],p[2]-z+mix(.02+(z-.02+Math.hypot(z-.02,.03))/2,mix(z0,min(z0,.018),a.touch),k)];let r=between(h,a.flat,k);
    // on the road the palm lies flat
    const pn=rotv(r,a.palm),c=clamp(-pn[2],-1,1),tip=Math.acos(c)-.30;if(tip>0)r=qm(spin(nrm(cross(pn,DOWN)),tip*a.touch*(1-a.near)),r);
    // what the arm can't reach out there it takes closer in: the hand rather slides nearer than comes off the road
    const S=xf(Q[a.up],a.S),L=a.A+a.B-.010,go=()=>{const w=sub(T,rotv(r,sub(a.puck,a.W))),x=w[0]-S[0],y=w[1]-S[1],z=w[2]-S[2],l=Math.hypot(x,y),o=-z-NEAR+.02,d=o>0?NEAR-.02*exp(-o/.02):-z,n=sqrt(L*L-d*d);if(o>0)w[2]=S[2]-d;if(l>n){w[0]=S[0]+x*n/l;w[1]=S[1]+y*n/l}this.reach(Q,a,w,r)};go();
    // the hand lies as it was posed, but turns on the road after the forearm before the wrist has to bend sideways any farther than it can
    const f=sub(xf(h,a.W),xf(Q[a.up],a.E)),al=rotv(r,a.along),fl=Math.hypot(f[0],f[1])/len(f),up=rotv(r,a.palm)[2]>0?1:-1,b=-up*a.side*atan2(f[0]*al[1]-f[1]*al[0],f[0]*al[0]+f[1]*al[1]),over=b>.45?b-.45:b<-.30?b+.30:0;
    if(over){r=qm(spin(UPW,up*a.side*clamp(over,-.75,.75)*sst(.05,.25,fl)*k),r);go()}}
}
export const between=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-t:t,q=[a[0]*(1-t)+b[0]*s,a[1]*(1-t)+b[1]*s,a[2]*(1-t)+b[2]*s,a[3]*(1-t)+b[3]*s],l=1/Math.hypot(q[0],q[1],q[2],q[3]);return[q[0]*l,q[1]*l,q[2]*l,q[3]*l]};
