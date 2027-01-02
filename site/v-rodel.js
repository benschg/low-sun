// The Rodel: what the families hire at Preda. Two yokes, runners that are splayed and bent up in one long curve, a seat woven of belts, and two reins. What it is like to ride stands in vehicles.js, how it is built in rodel.js, its reins in reins.js.
// He sits on it leaning back, a rein in each hand, and lies down flat when it is to go fast. Into a bend he presses the outer horn inward with his leg and draws that rein, opens the other leg and lays his shoulders over, and the Rodel stands on the sharp edge of its outer runner while the inner one comes a little off the snow: that is what makes it turn and hold. He brakes with both soles
import {mix,sst} from './shapes.js';
import {UP,TINTS,shape} from './rodel.js';
import {ENDS,GRIP,WAY,hang,loose} from './reins.js';
import {grasp} from './cord.js';
import {add,sub,mul,dot,nrm,cross} from './world.js';
import {hinged,xf,rotv,qm,spin,about,between} from './motion.js';
import {shares} from './push.js';
import {led,drags,closer,mixes,ending} from './v-davos.js';
export {shape,mixes,ending};
const {sin,cos,max,min,abs,sign,PI}=Math,DEG=PI/180,TRACK=.186;
// it has no wheels: their bones carry the reins. in a fall those fly after it (fell)
export const wheels=ENDS,fell=loose,deck={c:[0,-.05,-.02],h:[.160,.44,.02]};
// where it touches the snow, and what shades it: the two runners, the two rails and the belts between them (moves.js, rig)
export const spots=[[-TRACK,.26],[TRACK,.26],[-TRACK,-.46],[TRACK,-.46]].map(([x,y])=>({on:'deck',c:[x,y,-UP+.035],r:.035})),shade=[[-.178,-.52,.34,.022,-UP+.024],[.178,-.52,.34,.022,-UP+.024],[-.150,-.50,.42,.020,-.018],[.150,-.50,.42,.020,-.018],[-.055,-.34,.13,.055,-.050],[.055,-.34,.13,.055,-.050]].map(([x,a,b,r,z])=>({on:'deck',a:[x,a,z],e:[x,b,z],r}));
// as on the Davoser (v-davos.js): he sits, no hand goes down to the road by itself, and goofy does not change the sides of the reins. lunge: when he strikes his hips stay in the hollow of the belts, or his thigh would come over a rein
export const sits=true,free=true,single=true,lunge=.55;
// the lean grows from his hips to his head. what the Rodel itself tips by is not in it (TIPS)
export const leans=n=>/^wheel|^deck/.test(n)?0:/foot|ball/.test(n)?.12:/calf/.test(n)?.2:/thigh/.test(n)?.3:/Root|pelvis/.test(n)?.42:/spine_01/.test(n)?.6:/spine_02/.test(n)?.82:1;
// ---------- how he sits on it. F: a foot: its ball to the right and ahead of the middle, where the toes point, how far they are up, and how high over the snow the ball is
const F=(x,y,a,up,z)=>[x,y,a,-up,z-UP-.017],base={backL:[0,.10,.142,1.045],backR:[0,-.11,.155,1],roadL:[0,-.45,0,-80],roadR:[0,.45,0,80],bladeL:[0,0],bladeR:[0,0],board:[0,0,0,0],
  upL:[.30,.30,-.90],foreL:[-.10,.95,-.05],palmL:[-.95,.1,-.1],wristL:[0,0,1.1],upR:[.30,.30,-.90],foreR:[-.10,.95,-.05],palmR:[-.95,.1,-.1],wristR:[0,0,1.1]};
// sitting he leans back already, against the reins, and his legs go down along the outside of the horns
const SIT={...base,front:F(-.232,.640,-8,44,.185),rear:F(.232,.640,8,44,.185),hips:[0,-.270,.214],pelvis:[0,-25,0],chest:[0,-10,0],head:[0,4,0],kneeF:[-.45,.2,1],kneeR:[.45,.2,1]},
  // lying: the small of his back on the belts, the shoulders over their rear end, the legs long and low beside the horns with the toes forward, the chin on the chest
  LIE={...SIT,front:F(-.250,.845,-8,50,.262),rear:F(.250,.845,8,50,.262),hips:[0,-.085,.219],pelvis:[0,-82,0],chest:[0,-84,0],head:[0,-35,0],kneeF:[-.32,.1,1],kneeR:[.32,.1,1]},
  HALF={...LIE,front:F(-.243,.715,-8,48,.220),rear:F(.243,.715,8,48,.220),hips:[0,-.190,.218],pelvis:[0,-54,0],chest:[0,-38,0],head:[0,-6,0],kneeF:[-.36,.15,1],kneeR:[.36,.15,1]},
  // both soles flat on the snow beside the runners, and he leans back against them
  BRAKE={...SIT,front:F(-.272,.560,-10,6,.072),rear:F(.272,.560,10,6,.072),hips:[0,-.295,.217],pelvis:[0,-30,0],chest:[0,-25,0],head:[0,10,0]};
// to the right: the left leg presses its horn inward, long and close to it, the right one comes up, opens and lets its horn go, and his shoulders lie over to the right. no heel in the snow: that would only brake. mirrored: the same to the left
const RIGHT={...SIT,front:F(-.206,.690,-1,36,.168),rear:F(.305,.605,20,50,.235),hips:[.024,-.275,.215],pelvis:[5,-27,7],chest:[11,-17,20],head:[10,4,-5],kneeF:[-.25,.2,1],kneeR:[.80,.15,1]},
  LRIGHT={...LIE,front:F(-.216,.862,-1,44,.232),rear:F(.318,.760,20,56,.312),hips:[.022,-.090,.220],pelvis:[-4,-81,5],chest:[-12,-80,9],head:[8,-34,6],kneeF:[-.15,.1,1],kneeR:[.70,.1,1]};
// ---------- it stands across: for all its edges that does happen, and then he works against it as on the Davoser (Feel.works in motion.js says how much of which): over to the inner side with that heel far out in the snow, right down on it with the arm in the snow as well, the other heel down to steer against it, up again when it catches, and small with both hands at the rails when it goes round
const WORK={...SIT,rear:F(.415,.500,38,16,.078),front:F(-.240,.690,-6,40,.200),hips:[.042,-.292,.216],pelvis:[1,-30,10],chest:[-8,-17,26],head:[-13,6,8],kneeR:[.85,.2,1]},
  DEEP={...WORK,rear:F(.455,.465,42,16,.078),front:F(-.244,.725,-6,46,.212),hips:[.062,-.298,.218],pelvis:[2,-34,17],chest:[-6,-22,47],head:[-12,4,19],kneeR:[1,.1,.9]},
  STEM={...WORK,front:F(-.360,.530,-30,16,.080),rear:F(.338,.575,18,30,.155),hips:[.046,-.292,.217],pelvis:[-2,-31,11],chest:[-11,-21,27],head:[-14,5,9],kneeF:[-.7,.2,1],kneeR:[.7,.2,1]},STEMS={...STEM,hips:[.056,-.295,.218],pelvis:[-1,-33,15],chest:[-10,-24,41],head:[-14,5,16]},
  CATCH={...SIT,front:F(-.360,.530,-30,16,.080),rear:F(.232,.650,6,42,.200),hips:[-.020,-.278,.216],pelvis:[-3,-25,-4],chest:[-11,-12,-8],head:[-12,5,-3],kneeF:[-.8,.2,1]},
  ROUND={...SIT,front:F(-.232,.590,-5,40,.222),rear:F(.232,.590,5,40,.222),hips:[0,-.280,.216],pelvis:[0,-12,0],chest:[0,12,0],head:[0,4,0]};
const turned=v=>[-v[0],v[1],-v[2],...v.slice(3)],aside=v=>[-v[0],v[1],v[2]],other=v=>[-v[0],v[1],-v[2]],mirrored=p=>({...p,front:turned(p.rear),rear:turned(p.front),kneeF:aside(p.kneeR),kneeR:aside(p.kneeF),hips:aside(p.hips),pelvis:other(p.pelvis),chest:other(p.chest),head:other(p.head)}),LEFT=mirrored(RIGHT),LLEFT=mirrored(LRIGHT);
export const POSES={SIT,LIE,BRAKE,RIGHT,LEFT,LRIGHT,LLEFT,WORK,DEEP,STEM,STEMS,CATCH,ROUND};
// the movements in the order and with the times of the Davoser's, whose mixes chooses among them
const over=P=>[[0,LIE],[1.15,LIE],[2.05,P],[2.34,P],[3.26,P]],still=P=>[[0,P],[5.2,P]],works=f=>[[0,WORK],[.6,WORK],[1.1,DEEP],[1.6,DEEP],[2.1,STEM],[2.7,STEMS],[3.1,CATCH],[3.7,CATCH],[4.3,ROUND],[5.2,ROUND]].map(([t,p])=>[t,f(p)]);
export const tracks=[over(BRAKE),over(BRAKE),[[0,LIE],[.2,LIE],[.65,HALF],[1.1,SIT],[3,SIT],[4.02,BRAKE],[5.1,BRAKE]],still(RIGHT),still(LEFT),still(LRIGHT),still(LLEFT),works(p=>p),works(mirrored)];
// ---------- TIPS: so far it comes up in a bend, and between which leans, radians. the outer runner bites, for his leg presses on it and his weight is thrown there, and the inner one is drawn off the snow: it tips away from the bend while he leans into it. it goes flat again when it stands across, and when he brakes, for then both his feet are on the snow
const TIPS=[3.6*DEG,.04,.30];
// where his fists are, seen from the one on the right: sitting, GRIP (reins.js). LAID: lying, on his belly. DRAWN: how far the outer one goes back with its rein in a bend, LENT: and where the inner one goes that lets its own go slack. HAULS: the outer one while it stands across, over his thigh and clear of his belly. HIPS: lying he draws less, his arms are nearly long already. ELBOW: lying down they point outward, radians
const LAID=[.060,-.030,.324],DRAWN=[.016,-.085,-.020],LENT=[.030,.045,-.035],HAULS=[.030,.030,.065],HIPS=.55,ELBOW=-.75;
// what hangs on each of the three parts of his back above the pelvis, from the lowest on: the part itself, and all that is over it
const upward=fig=>fig.upward??=[1,2,3].map(k=>{const no=new Set([...fig.board,fig.root,...fig.back.slice(0,k).map(b=>b[0]),...fig.legs.flatMap(g=>[g.th,g.ca,...g.sole])]);return fig.Q.map((_,b)=>b).filter(b=>!no.has(b))});
export function move(fig,Q,v){const H=Q[fig.deck],K=v?.fall?null:v?.life?.work,over=K?min(1,abs(K.x)):0,o=K?.x>0?1:-1,lost=K?.round||0,l=v?.fall?0:v?.lean||0,bend=sst(TIPS[1],TIPS[2],abs(l))*(1-over)*(1-lost)*(1-(v?.halt||0));
  if(bend>0){const s=sign(l),c=[-s*TRACK,0,0],a=s*bend*TIPS[0];for(const q of Q)about(q,spin([0,1,0],-a),c,c);
    // seat and legs go with it. from the waist up he does not: he leans into the bend as far as he did, a little of it at each place where his back bends
    const R=spin([0,1,0],a*2/3);upward(fig).forEach((l,k)=>{const[b,j]=fig.back[k+1],w=xf(Q[b],j);for(const i of l)about(Q[i],R,w,w)})}
  const up=rotv(Q[fig.back[3][0]],[0,0,1]),lie=sst(.35,.85,-up[1])*(1-min(1,over*1.5+lost*2)),j=v?.life?.jab,on=v?.fall?0:j?1-sst(0,.14,j.t)*(1-sst(.7,1,j.t)):1,fat=max(0,fig.more?.belly||0),legs=!v?.fall&&v?.life?.kick?shares(v.life.kick).back:0;if(K)closer(fig,Q,K);
  // held: how firmly each hand has its rein, tight: how hard it draws. legs: how much he pushes: then his knees come up between his hands and him, and the hands make room
  const held=[1,1],tight=[0,0];if(on>0)fig.arms.forEach((a,i)=>{const s=i?1:-1,inner=bend>0&&s===sign(l),snow=K&&s===o?over*K.hand:0,far=mix(1,HIPS,lie),go=inner?LENT:DRAWN,pull=over*(s===o?.2:1);
    const P=[0,1,2].map(k=>mix(GRIP[k],LAID[k],lie)+bend*far*go[k]+pull*HAULS[k]);P[0]=s*(P[0]-.022*legs);P[1]+=.5*fat*(1-lie);P[2]+=.065*legs;P[2]+=.45*fat*lie;
    // the hand: the rein runs up through the fist, in at the little finger and out at the thumb, the back of the hand is outside. about the rein it is turned the way the forearm comes, so that the wrist stays straight: al: along the hand, pn: out of the palm
    const bar=rotv(H,WAY(s)),round=4*lost*(1-lost),B=xf(H,[s*(.190+.30*round),-.280+.04*round,.008+.30*round]),al2=rotv(H,nrm([s*.06,.16,-1])),pn2=rotv(H,nrm([-s,.05,-.05])),W2=sub(B,add(mul(al2,.075),mul(pn2,.018))),h=Q[a.hand],h0=[h[0],h[1],h[2],h[3]],W0=xf(h,a.W),C=xf(H,P),hand=f=>{const al=nrm(sub(f,mul(bar,dot(f,bar)))),pn=mul(cross(al,bar),-s);return[W0.map((x,k)=>mix(x,mix(C[k]-al[k]*.078,W2[k],lost),on)),between(h0,between(hinged(a.along,a.palm,al,pn),hinged(a.along,a.palm,al2,pn2),lost),on)]};
    let g=led(fig,Q,a,...hand(rotv(H,[-s*.25,.93,-.1])));g.go(ELBOW*s*lie*on);g=led(fig,Q,a,...hand(sub(xf(h,a.W),xf(Q[a.up],a.E))));
    g.go();if(lost>0){g.limp(mix(1.6,.28,sst(0,.25,lost)));g.go()}if(snow>0)drags(fig,Q,a,s,K,H,g.to,g.turn,snow,lost);
    fig.clench(Q,a,mix(.95,.22,sst(.78,.98,snow))*on);held[i]=(1-sst(.02,.28,lost))*(1-sst(.02,.22,snow))*sst(.5,.95,on);tight[i]=max(inner?0:bend,pull,.35*sst(0,1,v?.halt||0));
    grasp(fig,Q,i,'cord',max(held[i],snow>0?on*(1-lost)*(1-sst(.74,.97,snow)):0));grasp(fig,Q,i,'edge',sst(.35,.9,lost)*(1-snow)*on)});else held.fill(0);hang(fig,Q,v,held,tight,lie)}
// ---------- getting going: both heels go down ahead of him, pull back beside the runners, come up and go forward again. push.js keeps the time, legs and back follow (live in motion.js)
export function pushing(fig,Q,K,lean){const w=shares(K),H=Q[fig.deck],x=K.x,t=K.road?mix(.62,.21,x):mix(.21,.62,sst(0,1,x)),z=K.road?.075:.075+.17*sin(PI*min(1,x*1.02)),tip=K.road?mix(22,-8,x):mix(-8,22,sst(.1,.8,x));
  fig.legs.forEach((g,i)=>{const o=i?1:-1,b=g.sole.find(k=>k!==g.ft),f=Q[g.ft],B=xf(f,fig.skel.J[b]),q=qm([H[0],H[1],H[2],H[3]],qm(spin([0,0,1],PI-o*10*DEG),spin([1,0,0],-tip*DEG))),R=between([1,0,0,0],qm(q,[f[0],-f[1],-f[2],-f[3]]),w.back),T=xf(H,[o*.290,t,z-UP]),to=B.map((p,k)=>mix(p,T[k],w.back));for(const k of g.sole)about(Q[k],R,B,to)});
  // he sits back on it, so his trunk swings farther than on the Davoser: forward over his feet as they go down, back with the pull
  const rock=K.road?mix(.20,-.16,sst(0,1,x)):mix(-.16,.20,sst(0,1,x));return{...w,arms:0,life:l=>({...l,body:[l.body[0]-w.body*(.02-rock),l.body[1],l.body[2]]})}}
