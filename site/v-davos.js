// The Davoser: the sledge everybody up there has at home. Two runners of ash with a strip of steel under them, bent up in front, three yokes, a seat of slats and a cord. What it is like to ride stands in vehicles.js, how it is built in davoser.js, its cord in cord.js.
// He sits on it with his feet up at the horns, holds the cord, lies back when it is to go fast, steers with one heel in the snow and brakes with both
import {mix,sst} from './shapes.js';
import {UP,shape} from './davoser.js';
import {ENDS,hang,loose,grasp} from './cord.js';
import {add,sub,mul,dot,nrm,cross} from './world.js';
import {hinged,xf,rotv,qm,arc,spin,about,between} from './motion.js';
import {shares} from './push.js';
import {back_} from './moves.js';
const {sin,cos,max,min,abs,PI}=Math,DEG=PI/180;
// it has no wheels: their bones carry the cord. in a fall that flies after it (fell)
export {shape};export const wheels=ENDS,fell=loose,deck={c:[0,-.1,-.02],h:[.145,.42,.02]};
// where it touches the snow, and what shades it: the two runners and the two edges of the seat (moves.js, rig)
export const spots=[[-.145,.35],[.145,.35],[-.145,-.50],[.145,-.50]].map(([x,y])=>({on:'deck',c:[x,y,-UP+.035],r:.035})),shade=[[-.145,.022,-UP+.022],[.145,.022,-UP+.022],[-.09,.05,-.03],[.09,.05,-.03]].map(([x,r,z])=>({on:'deck',a:[x,-.5,z],e:[x,.42,z],r}));
// sits: his hips lie on it and stay there, his feet stand wherever they are told to. free: no hand of his goes down to the road. single: the cord is one, and goofy does not give its bones to the other side
export const sits=true,free=true,single=true;
// how much of the lean each part of him takes: the sledge stays flat on the snow, and it grows from his hips to his head
export const leans=n=>/^wheel|^deck/.test(n)?0:/foot|ball/.test(n)?.15:/calf/.test(n)?.25:/thigh/.test(n)?.35:/Root|pelvis/.test(n)?.45:/spine_01/.test(n)?.65:/spine_02/.test(n)?.85:1;
// ---------- how he sits on it. feet: ball of the foot to the right and ahead of the middle, where the toes point, how far they are up, and how high over the snow the ball is
const F=(x,y,a,up,z)=>[x,y,a,-up,z-UP-.017],base={backL:[0,.10,.142,1.045],backR:[0,-.11,.155,1],roadL:[0,-.45,0,-80],roadR:[0,.45,0,80],bladeL:[0,0],bladeR:[0,0],board:[0,0,0,0],
  upL:[.30,.45,-.85],foreL:[-.30,.90,.10],palmL:[-.7,.1,-.5],wristL:[0,0,1.1],upR:[.30,.45,-.85],foreR:[-.30,.90,.10],palmR:[-.7,.1,-.5],wristR:[0,0,1.1]};
const SIT={...base,front:F(-.225,.625,-8,46,.172),rear:F(.225,.625,8,46,.172),hips:[0,-.275,.225],pelvis:[0,-14,0],chest:[0,10,0],head:[0,2,0],kneeF:[-.45,.2,1],kneeR:[.45,.2,1]},
  // lying: hips forward on the seat, the back low over the slats, the shoulders at its rear end, the legs long beside the horns with the toes up, the chin on the chest. he looks down the road between his feet. the feet are so far apart that the horns stay out of the wide legs of the snow trousers
  LIE={...SIT,front:F(-.252,.765,-9,66,.270),rear:F(.252,.765,9,66,.270),hips:[0,-.105,.231],pelvis:[0,-81,0],chest:[0,-83,0],head:[0,-34,0],kneeF:[-.32,.1,1],kneeR:[.32,.1,1]},
  // half way down and half way up he rolls over his back: the hips tip first and the chest comes after
  HALF={...LIE,front:F(-.242,.690,-8,54,.215),rear:F(.242,.690,8,54,.215),hips:[0,-.205,.230],pelvis:[0,-50,0],chest:[0,-30,0],head:[0,-4,0],kneeF:[-.35,.15,1],kneeR:[.35,.15,1]},
  BRAKE={...SIT,front:F(-.255,.555,-10,14,.095),rear:F(.255,.555,10,14,.095),hips:[0,-.30,.228],pelvis:[0,-20,0],chest:[0,-6,0],head:[0,8,0]};
// to the right: that heel goes down into the snow, the other foot presses the horn, and he turns and leans that way. mirrored: the same to the left
const RIGHT={...SIT,rear:F(.290,.545,24,22,.108),front:F(-.215,.655,-4,40,.200),hips:[.02,-.285,.226],pelvis:[6,-16,5],chest:[14,2,16],head:[14,2,-4]};
// the sledge stands across, its nose to the right, and slides on over its left runner: he works against it (Feel.works in motion.js says how much of which). WORK: his weight goes over to the inner side, that heel ploughs far out in the snow, the other foot presses the horn, shoulders and head stay turned to where he is going
const WORK={...SIT,rear:F(.400,.490,38,18,.080),front:F(-.234,.665,-7,42,.206),hips:[.040,-.300,.226],pelvis:[1,-22,9],chest:[-8,-8,25],head:[-13,4,8],kneeR:[.85,.2,1]},
  // DEEP: far across. he lies nearly on his side over the edge of the seat, that arm stretched down into the snow (move), the other leg long against its horn
  DEEP={...WORK,rear:F(.440,.455,42,18,.080),front:F(-.234,.700,-7,48,.216),hips:[.060,-.305,.228],pelvis:[2,-28,16],chest:[-6,-16,47],head:[-12,2,19],kneeR:[1,.1,.9]},
  // STEM: he steers against it, and that is work for his feet: the other heel goes down, the one that ploughed comes out of the snow. his weight stays where it is, or the sledge would go over. STEMS: the same from right down there
  STEM={...WORK,front:F(-.345,.520,-30,18,.082),rear:F(.330,.560,18,30,.150),hips:[.045,-.300,.227],pelvis:[-2,-23,10],chest:[-11,-9,26],head:[-14,3,9],kneeF:[-.7,.2,1],kneeR:[.7,.2,1]},STEMS={...STEM,hips:[.055,-.302,.228],pelvis:[-1,-26,14],chest:[-10,-13,41],head:[-14,3,16]},
  // CATCH: it comes back, and he comes up with it, a little over to the other side
  CATCH={...SIT,front:F(-.345,.520,-30,18,.082),rear:F(.222,.635,6,42,.195),hips:[-.020,-.285,.226],pelvis:[-3,-15,-4],chest:[-11,1,-8],head:[-12,3,-3],kneeF:[-.8,.2,1]},
  // ROUND: it goes round, and there is nothing to be done any more. he makes himself small, both feet up at the horns and both hands at the seat, and looks where he is going
  ROUND={...SIT,front:F(-.222,.575,-5,40,.215),rear:F(.222,.575,5,40,.215),hips:[0,-.285,.226],pelvis:[0,-6,0],chest:[0,20,0],head:[0,2,0]};
// and braking across: both heels in, that one deeper, and the sledge comes round a little under him. BEND: so far, degrees
const BEND=16,swung=(p,a)=>{const[x,y,z]=p.hips,c=cos(a*DEG),s=sin(a*DEG);return{...p,board:[0,0,a,0],hips:[x*c+y*s,y*c-x*s,z]}},SKID=swung({...BRAKE,rear:F(.290,.530,22,12,.085),front:F(-.245,.590,-4,20,.110),pelvis:[12,-20,4],chest:[10,-6,12],head:[2,6,-2]},BEND);
// lying in a bend he stays down: that heel comes down into the snow far ahead of him, the other foot presses the horn, and the weight of his shoulders goes over to that side
const LRIGHT={...LIE,rear:F(.275,.720,20,50,.120),front:F(-.250,.775,-3,64,.268),hips:[.02,-.110,.231],pelvis:[-4,-80,4],chest:[-13,-79,8],head:[9,-33,6]};
const mirrored=p=>{const o={...p},m=(a,b)=>{const f=v=>[-v[0],v[1],-v[2],...v.slice(3)];o[a]=f(p[b]);o[b]=f(p[a])},n=k=>o[k]=[-p[k][0],p[k][1],-p[k][2]];m('front','rear');{const k=v=>[-v[0],v[1],v[2]];o.kneeF=k(p.kneeR);o.kneeR=k(p.kneeF);o.hips=k(p.hips)}n('pelvis');n('chest');n('head');o.board=[0,0,-p.board[2],0];return o},LEFT=mirrored(RIGHT),LLEFT=mirrored(LRIGHT);
export const POSES={SIT,LIE,BRAKE,RIGHT,LEFT,LRIGHT,LLEFT,WORK,DEEP,STEM,STEMS,CATCH,ROUND,SKID,DIKS:mirrored(SKID)};
// braking to the right and to the left, sitting up out of lying and braking to a halt, as moves.js has them, and some that only hold a pose: steering, sitting and lying, and working while it stands across. HALT: when in the third one he brakes
const HALT=4.6,HELD=2.34,over=P=>[[0,LIE],[1.15,LIE],[2.05,P],[2.34,P],[3.26,P]],still=P=>[[0,P],[5.2,P]],
  // five poses in one movement, each held for a while. WHEN: where in it each of them is found
  WHEN={work:.5,deep:1.5,stem:[2.1,2.7],catch:3.6,round:4.9},works=f=>[[0,WORK],[.6,WORK],[1.1,DEEP],[1.6,DEEP],[2.1,STEM],[2.7,STEMS],[3.1,CATCH],[3.7,CATCH],[4.3,ROUND],[5.2,ROUND]].map(([t,p])=>[t,f(p)]);
export const tracks=[over(BRAKE),over(BRAKE),[[0,LIE],[.2,LIE],[.65,HALF],[1.1,SIT],[3,SIT],[4.02,BRAKE],[5.1,BRAKE]],still(RIGHT),still(LEFT),still(LRIGHT),still(LLEFT),works(p=>p),works(mirrored)];
// which of them are seen (main.js). in a bend the foot that steers goes down as far as he leans. braking straight on both do. halt: he brakes with both heels because the ride is over, 0 to 1
// brakes: he is on his way from lying to braking. who sat when he began does not lie down first for that: so much of him (sat) is in the last pose at once
const brakes=c=>c.clip<2&&c.t>1.15&&c.t<HELD;
// a place of a track in three parts: down: how much of it is that he brakes, and that has a side of its own. of the rest lies says how much lies back, and so much of a bend he steers lying, the other part sitting.
// only the rest leans into the bend, and wholly: when he lets go of the brake in a bend and lies down again, his shoulders stay on that side (from 3.26 on the way down runs backward, back_ in moves.js). were the bend taken out until he is down, his head would swing to the middle and back within a second
const down=c=>c.clip<2?sst(1.15,2.05,c.t>3.26?back_(c.t):c.t):0,lies=c=>c.clip<2?1:c.clip===2?1-sst(.2,1.1,c.t):0;
const steers=v=>{const l=v.lean||0,sat=v.life?.sat||0,cur=sat>.01&&v.cur.some(brakes)?v.cur.flatMap(c=>brakes(c)?[{...c,w:c.w*(1-sat)},{...c,t:HELD,w:c.w*sat}]:c):v.cur,k=v.fall?0:.9*sst(.03,.34,abs(l)),h=v.halt||0,o=l>0?0:1;if(k<.01&&!h)return cur;
  const parts=cur.flatMap(c=>{const d=down(c);return d>0&&d<1&&k>.01?[{...c,t:HELD,w:c.w*d,d:1},{...c,t:0,w:c.w*(1-d),d:0}]:{...c,d}}),turn=f=>parts.reduce((a,c)=>a+c.w*(1-c.d)*f(c),0)*k*(1-h);
  return[...parts.map(({d,...c})=>({...c,w:c.w*(1-k*(1-d))*(1-h)})),{clip:3+o,t:1,w:turn(c=>1-lies(c))},{clip:5+o,t:1,w:turn(lies)},{clip:2,t:HALT,w:h}].filter(c=>c.w>1e-4)}
// and over all of that, while the sledge stands across (drift.js), he works against it. the ride says nothing of leaning there, he would sit bolt upright in the middle of a drift. a fall begins as he sat a moment before
const ACROSS=7;
export const mixes=v=>{const W=v.life?.work,l=steers(v);if(!W)return l;const h=1-(v.halt||0),x=min(1,abs(W.x)),r=W.round,all=.97*h*min(1,x+r),q=all/max(1e-6,x+r),clip=ACROSS+(W.x>0?0:1),k=q*x,i=k*(1-W.foot);
  return[...l.map(c=>({...c,w:c.w*(1-all)})),{clip,t:WHEN.work,w:i*(1-W.low)},{clip,t:WHEN.deep,w:i*W.low},{clip,t:mix(...WHEN.stem,W.low),w:k*(W.foot-W.back)},{clip,t:WHEN.catch,w:k*W.back},{clip,t:WHEN.round,w:q*r}].filter(c=>c.w>1e-4)};
// both hands hold the cord between the knees. lying back one of them holds the edge of the seat behind him. when he strikes at somebody he lets go
// in a drift (life.work) the hand on the inner side lets go of it, goes out over his thigh and down, and is dragged through the snow behind him with its fingers, the other one draws the cord in. when it goes round both of them hold on to the seat
export function move(fig,Q,v){const D=Q[fig.deck],up=rotv(Q[fig.back[3][0]],[0,0,1]),K=v?.fall?null:v?.life?.work,over=K?min(1,abs(K.x)):0,o=K?.x>0?1:-1,low=K?K.low*(1-K.back)*(1-K.round):0,lost=K?.round||0,lie=sst(.15,.80,-up[1])*(1-min(1,over*1.5+lost*2)),j=v?.life?.jab,on=v?.fall?0:j?1-sst(0,.14,j.t)*(1-sst(.7,1,j.t)):1;
  const fat=max(0,fig.more?.belly||0),pull=over*(.35+.65*low),G=xf(D,[mix(0,-.055,lie)+o*over*(.05*low-.03*(K?.back||0)),mix(mix(.15,-.03,lie),.03+.8*fat,pull),mix(.335,.325+.6*fat,lie)+.09*pull]);if(K)closer(fig,Q,K);
  // held: how firmly each hand has the cord: whichever goes somewhere else lets go of it at once, and the other one keeps all of it
  const held=[1,1];if(on>0)fig.arms.forEach((a,i)=>{const s=i?1:-1,back=max(i?lie:0,lost),snow=K&&s===o?over*K.hand:0,al=nrm([-s*.45,.88,-.10]),pn=nrm([-s*.35,-.05,-.95]),T=add(G,[s*.028,s*.030,s*.018]),round=4*back*(1-back),off=4*lost*(1-lost),B=xf(D,[s*(.172+.11*round+.32*off),mix(-.06,-.33,lost)+.06*off,-.012+.10*round+.33*off]),al2=nrm([s*.10,.10,-1]),pn2=nrm([-s,.05,-.05]),W=sub(T,mul(al,.075)),W2=sub(B,add(mul(al2,.075),mul(pn2,.018))),h=Q[a.hand],W0=xf(h,a.W);
    let to=[0,1,2].map(k=>mix(W0[k],mix(W[k],W2[k],back),on)),turn=between([h[0],h[1],h[2],h[3]],between(hinged(a.along,a.palm,al,pn),hinged(a.along,a.palm,al2,pn2),back),on);
    if(snow>0)drags(fig,Q,a,s,K,D,to,turn,snow,lost);
    else{const h=led(fig,Q,a,to,turn),q=K&&s===o?(K.tight||0)*sst(.1,.4,over)*(1-back):0;if(q>0)h.to=add(h.to,rotv(D,[s*.028*q,0,0]));h.go(ELBOW*s*lie*on);const l=max(sst(0,.4,off),back*(1-lost)*.55,q);if(l>0){h.limp(mix(1.6,WRIST,l));h.go()}}
    fig.clench(Q,a,mix(.95,.22,sst(.78,.98,snow))*on);held[i]=(1-sst(.02,.28,back))*(1-sst(.02,.22,snow))*sst(.5,.95,on);/* on its way through the air his hand stays the fist it was, thumb and all, and opens just before the snow */grasp(fig,Q,i,'cord',max(held[i],snow>0?on*(1-back)*(1-sst(.74,.97,snow)):0));grasp(fig,Q,i,'edge',sst(.35,.9,back)*(1-snow)*on)});else held.fill(0);hang(fig,Q,v,held,pull)}
// a hand on its way: to: where the wrist goes, turn: how the hand is turned. go: brings it there. on its way to and fro it hangs on in the way of the forearm and gives back only a little (limp, bent: how far at most, radians)
export const led=(fig,Q,a,to,turn)=>{const h={to,turn,go:(f=0)=>fig.reach(Q,a,h.to,h.turn,f),limp:bent=>{const f=nrm(sub(xf(Q[a.hand],a.W),xf(Q[a.up],a.E))),A=rotv(h.turn,a.along),c=dot(A,f);if(c<cos(bent)){const q=nrm(sub(A,mul(f,c)));h.turn=qm(arc(A,add(mul(f,cos(bent)),mul(q,sin(bent)))),h.turn)}return f}};return h};
// and the one that goes from there into the snow on the side s and is dragged through it. snow: how far on its way it is. a Rodel's goes the same way (v-rodel.js)
export const drags=(fig,Q,a,s,K,D,to,turn,snow,lost)=>{const h=led(fig,Q,a,to,turn),S=xf(Q[a.up],a.S),X=s*min(s*S[0]+.18,max(.38,K.arm??9)),t=snow,u=1-t,knee=[min(.70,(K.arm??9)+.12),0,.50],up_=(q,w)=>{const[x,y,z]=q.map((v,k)=>mix(v,knee[k],lost)),h=mix(z+.10*max(K.back,K.foot),z,lost);return xf(D,[s*min(x,knee[0]-w),y,h])},C=up_(OVER,0),E=up_(PAST,.04),P=[X,S[1]+.09,.12],dn=(abs(X)+.16)*K.tilt,from=to,way=()=>{h.to=from.map((p,k)=>u*u*u*p+3*u*u*t*C[k]+3*u*t*t*E[k]+t*t*t*P[k]);h.go()};way();
      const f=h.limp(PI);h.turn=between(h.turn,hinged(a.along,a.palm,nrm(add(mul(f,.6),mul(nrm([s*.42,-.45,-.62]),.4))),[-s,-.1,-.35]),sst(0,.35,t));h.limp(mix(1.6,WRIST,sst(0,LIMP,t)));way();
      // then all of it goes down until the ends of his fingers are in the snow, as far as the arm is long. as long as he only leans over it stays above it
      const gap=min(...a.fingers.map(b=>xf(Q[b],fig.skel.J[b])[2]))+dn+.006-(K.floor||0)*low_(K),far=.985*(a.A+a.B);P[2]=max(P[2]-gap,S[2]-far*mix(.80,1,low_(K)));way();h.limp(mix(1.6,WRIST,sst(0,LIMP,t)));h.go()};
// beside the bank there is no room for the heel that ploughs: that foot comes in as far as it has to (leg in Feel.works), the knee gives way in the plane it is in
export const closer=(fig,Q,K)=>{const g=fig.legs[K.x>0?1:0],o=K.x>0?1:-1,D=Q[fig.deck],X=rotv(D,[o,0,0]),b=g.sole.find(k=>k!==g.ft),d=dot(sub(xf(Q[b],fig.skel.J[b]),[D[4],D[5],D[6]]),X)-(K.leg??9);if(d<=.001)return;
  const S=xf(Q[g.th],g.S),E=xf(Q[g.th],g.E),W=xf(Q[g.ca],g.W),K_=xf(Q[g.ca],g.E),W1=sub(W,mul(X,d)),v=sub(W1,S),l=min(Math.hypot(...v),g.A+g.B-.0015),n=nrm(v),n0=nrm(sub(W,S)),flat=(e,n)=>nrm(sub(e,mul(n,dot(e,n)))),u=flat(rotv(arc(n0,n),flat(sub(E,S),n0)),n),c=max(-1,min(1,(g.A*g.A+l*l-g.B*g.B)/(2*g.A*l))),E1=add(S,add(mul(n,g.A*c),mul(u,g.A*Math.sqrt(1-c*c)))),to=add(S,mul(n,l)),h0=nrm(cross(n0,sub(E,S))),h1=cross(n,u);
  about(Q[g.th],hinged(sub(E,S),h0,sub(E1,S),h1),S,S);about(Q[g.ca],hinged(sub(W,K_),h0,sub(to,E1),h1),K_,E1);for(const k of g.sole)for(let i=0;i<3;i++)Q[k][4+i]+=to[i]-W[i]};
// WRIST: the most his hand may bend against his forearm, radians, and LIMP: how soon on its way. ELBOW: lying down his elbows point outward, so that his arms are seen beside him from behind and the shirt does not hang from one sleeve to the other, radians
// OVER, PAST: the way of the hand into the snow: back and low over the middle of his thigh, where that is lowest, then past the edge of the seat and down. over the knee it came up to his shoulder first, with the thumb out, as if he wanted a lift. from the middle of the deck, metres
const OVER=[.27,-.05,.40],PAST=[.58,-.12,.26];
const WRIST=.42,LIMP=.02,ELBOW=-.8,low_=K=>sst(0,.8,K.low);
// ---------- getting going: both heels go down ahead of him, pull back beside the runners, come up and go forward again. push.js keeps the time, legs and back follow (live in motion.js)
export function pushing(fig,Q,K,lean){const w=shares(K),D=Q[fig.deck],x=K.x,t=K.road?mix(.60,.20,x):mix(.20,.60,sst(0,1,x)),z=K.road?.075:.075+.16*sin(PI*min(1,x*1.02)),tip=K.road?mix(24,-6,x):mix(-6,24,sst(.1,.8,x));
  fig.legs.forEach((g,i)=>{const o=i?1:-1,b=g.sole.find(k=>k!==g.ft),f=Q[g.ft],J=fig.skel.J[b],B=xf(f,J),q=qm([D[0],D[1],D[2],D[3]],qm(spin([0,0,1],PI-o*10*DEG),spin([1,0,0],-tip*DEG))),R=between([1,0,0,0],qm(q,[f[0],-f[1],-f[2],-f[3]]),w.back),T=xf(D,[o*.275,t,z-UP]),to=B.map((p,k)=>mix(p,T[k],w.back));for(const k of g.sole)about(Q[k],R,B,to)});
  const rock=K.road?mix(.10,-.16,sst(0,1,x)):mix(-.16,.10,sst(0,1,x));return{...w,arms:0,life:l=>({...l,body:[l.body[0]-w.body*(.10-rock),l.body[1],l.body[2]]})}}
// ---------- the end: he brakes with both heels until he stands, and stays where he is, looks round and gets his breath. nobody steps off it as yet
export const ending=Rest=>class extends Rest{
  constructor(g){super(g);this.busy=1;this.halt=0}
  go(){} walk(){} body(){} hold(){} leave(){this.phase='wait'}
  step(dt){super.step(dt);const on=this.rolls&&(this.down||this.v>0&&this.v<4)&&!this.sl;this.halt+=clamp_((on?1:0)-this.halt,dt/(on?.35:.9))}
  // a sledge is longer than a board and its feet go ahead: he keeps farther from the others, and brakes with the one before him
  get beside(){return[2.2,1.4]}
  get behind(){return[3.6,.95,4.6,1]} get stays(){return 1.9}
  // who stands gets upright at the line, but a sledge lies on the slope as it did before, and he with it. the way it points is in psi already, all of it: what the ride below still turns by (two of them rub each other there) is none of his
  root(){const p=this.phase;this.phase='roll';const r=super.root(),t=(this.me?Object.create(this.me,ONCE):this.g).root(true);this.phase=p;return{...r,r:t.r,f:t.f,up:t.up,m:new Float32Array([...mul(t.r,this.M),0,...t.f,0,...t.up,0,...r.P,1])}}
  view(){return{...super.view(),rest:null,halt:this.halt}}};
const ONCE={jog:{value:0},skew:{value:0},drift:{value:0}};
const clamp_=(x,m)=>max(-m,min(m,x));
