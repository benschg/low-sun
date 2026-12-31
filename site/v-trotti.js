// The Trottinett: what one hires at the top of a lift and rides down the road to the valley. A steel frame in madder red, one strong tube bent down from the head to a low footboard of chequer plate, spoked wheels with air tyres, the front one larger, a wide bar with two brakes. What it is like to ride stands in vehicles.js, how it is built up in shapes.js. Measures as of real ones with 20 and 16 inch wheels: 1.6 m long, bar at 1.02 m and .63 m wide, .45 m to stand on
// Two wheels one behind the other take the bones otherwise than a board does: wheel_fl is the front wheel, wheel_bl the rear one, wheel_fr all that steers (fork, stem, bar, front mudguard), wheel_br the two brake levers. The frame hangs on the deck
import {Shape,frame,bent,mix,sst,blend,noise,n2,rounded} from './shapes.js';
import {qm,rotv,spin,xf,about as turned,arc,hinged,part,between,len,drift} from './motion.js';import {pushing as push} from './push.js';import {RUN,FINISH,halfAt,cross,nrm,sub,add,mul,dot,clamp} from './world.js';import {mount as entry} from './vehicles.js';import {stand as bones,Go} from './rest.js';
const {abs,sin,cos,tan,PI,min,max,floor,hypot,sqrt}=Math,DEG=PI/180,TAU=2*PI;
// ---------- the measures. UP: how high one stands. heights in what follows are over the road, at() makes places of them as they are at rest: x right, y ahead, from the middle of the footboard
const UP=.125,F={y:.64,r:.250},R={y:-.50,r:.200},at=(x,y,z)=>[x,y,z-UP];
// the line the fork turns about: leans back by 18 degrees and meets the road 4 cm ahead of where the front wheel stands, so that it runs straight by itself. ax(t): a place on it, t metres up from beside the hub. off: so far ahead of it
const LEAN=18*DEG,AY=-sin(LEAN),AZ=cos(LEAN),ax=(t,x=0,off=0)=>at(x,.602+AY*t+AZ*off,.2376+AZ*t-AY*off);
export const STEER={o:ax(.60),d:[0,AY,AZ]};
// the bar from its middle to its right end: flat, up, then out and back
const TOP=.775,BAR=[[.050,0,0],[.122,-.002,.047],[.315,-.050,.051]],bar=(x,s=1)=>{const o=ax(TOP),a=abs(x),i=a<BAR[0][0]?-1:a<BAR[1][0]?0:1;if(i<0)return[s*x,o[1],o[2]];const t=(a-BAR[i][0])/(BAR[i+1][0]-BAR[i][0]);return[s*a,o[1]+mix(BAR[i][1],BAR[i+1][1],t),o[2]+mix(BAR[i][2],BAR[i+1][2],t)]};
const unit=a=>{const l=hypot(...a);return a.map(x=>x/l)},off=(p,d,k)=>p.map((x,i)=>x+d[i]*k);
const OUT=unit([BAR[2][0]-BAR[1][0],BAR[2][1]-BAR[1][1],BAR[2][2]-BAR[1][2]]),REACH=[0,cos(35*DEG),-sin(35*DEG)];   // OUT: which way the right grip points. REACH: from the bar to the brake lever
// ---------- for whoever stands on it (all at rest, metres, the left one first): the middle of each grip, which way it points (outward), how thick and long it is. the levers: the middle of the blade and which way it is pulled, and how far
export const GRIPS=[-1,1].map(s=>({c:bar(.262,s),d:[s*OUT[0],OUT[1],OUT[2]],r:.0158,l:.112})),LEVERS=[-1,1].map(s=>({c:off(bar(.245,s),REACH,.052),pull:REACH.map(x=>-x),far:.012}));
// where the soles stand, for a regular rider: the ball of the foot (right, ahead of the middle of the footboard), which way the toes point (degrees to the right), and the footboard itself: how far it goes to the front, to the back and to a side
export const SOLES={front:{ball:[-.034,.140],a:-2},rear:{ball:[.045,-.040],a:35},from:-.225,to:.222,wide:.075};
// what the ride asks of the vehicle alone. the bones: joints of the four in their order
export const wheels=[at(0,F.y,F.r),STEER.o,at(0,R.y,R.r),off(ax(TOP),REACH,.03)],deck={c:[0,0,-.014],h:[.072,.235,.014]};
// where it touches the road: each tyre stands for two of the wheels of a board (dust, marks, falls). the middle of the wheel, what it hangs on without turning, how large it is
export const spots=[[-1,F,'wheel_fr'],[1,F,'wheel_fr'],[-1,R,'deck'],[1,R,'deck']].map(([s,w,on])=>({c:at(s*.02,w.y,w.r),on,r:w.r}));
// what throws the soft shade instead of four small wheels: each tyre where it stands on the road, and the rest of it as an upright bar
export const shade=[[F,'wheel_fr'],[R,'deck']].flatMap(([w,on])=>[{on,a:at(0,w.y-.022,.0265),e:at(0,w.y+.022,.0265),r:.0255},{on,a:at(0,w.y,.085),e:at(0,w.y,2*w.r-.04),r:.034}]);
// all its parts stand in the middle plane: seen in a mirror each is still the same one
export const single=true;
// ---------- how it moves. lean: how far it leans into the bend, all of it at once, about the line its tyres stand on. steer: how far the bar is turned, to the right as seen by him: just as much as the bend asks for that he leans into, little at speed, clearly when slow. roll: how far each wheel has turned. fast: 0 to 1, how much of the spokes has run together
const BASE=F.y-R.y,held=(x,m)=>max(-m,min(m,x));
export const stance=v=>{const lean=v.lean||0,s=v.s??v.r?.s??0,q=max(3,v.v||0);return{lean,steer:held(BASE*9.81*tan(lean)/(q*q)/cos(LEAN),.55),roll:[-(s/F.r)%TAU,-(s/R.r)%TAU],fast:sst(1.7,4.6,v.v||0)*(v.fall?1-sst(0,1.4,v.t-(v.fall.t0??v.t)):1)}};
// one bone: turned by q, with the place c (at rest) carried to p
const put=(Q,b,q,c,p)=>{const r=rotv(q,c),o=Q[b];for(let i=0;i<4;i++)o[i]=q[i];for(let i=0;i<3;i++)o[4+i]=p[i]-r[i]},go=(q,o,c,x)=>{const r=rotv(q,x.map((a,i)=>a-c[i]));return[o[0]+r[0],o[1]+r[1],o[2]+r[2]]};
// puts all of it where stance() says. shift: where the footboard stands under him. pull: how firmly he brakes, 0 to 1
export function mount(fig,Q,{lean,steer,roll,fast,pull=0},shift){const b=n=>fig.bone(n),q=spin([0,1,0],lean),up=rotv(q,[0,0,UP]),o=[up[0],shift+up[1],up[2]],q1=qm(q,spin(STEER.d,-steer)),s1=go(q,o,[0,0,0],STEER.o),hub=go(q1,s1,STEER.o,wheels[0]);
  put(Q,b('deck'),q,[0,0,0],o);put(Q,b('wheel_fr'),q1,STEER.o,s1);put(Q,b('wheel_fl'),qm(q1,spin([1,0,0],roll[0])),wheels[0],hub);put(Q,b('wheel_bl'),qm(q,spin([1,0,0],roll[1])),wheels[2],go(q,o,[0,0,0],wheels[2]));
  put(Q,b('wheel_br'),q1,wheels[3],go(q1,s1,STEER.o,off(wheels[3],LEVERS[0].pull,LEVERS[0].far*pull)));fig.turns={[b('wheel_fl')]:fast,[b('wheel_bl')]:fast}}
// ---------- how he stands on it. it leans as a bicycle does, he and it as one, about the line its tyres stand on
export const about=0;
// poses as in moves.js. he looks and stands straight ahead, one foot behind the other. where the arms go is only said roughly: his hands are put on the grips at the end (move)
const SHIFT=entry('trotti').size.shift,sole=({ball:[x,y],a},heel=0,turn=0)=>[x,y+SHIFT,a+turn,heel],LOOSE={board:[0,0,0,0],bladeL:[0,0],bladeR:[0,0],roadL:[0,-.5,0,-60],roadR:[0,.5,0,60],backL:[0,.085,.165,.965],backR:[0,-.085,.165,.965],palmL:[0,-.5,-.85],palmR:[0,-.5,-.85],wristL:[0,0,.9],wristR:[0,0,.9]};
const both=(up,fore)=>({upL:up,upR:up,foreL:fore,foreR:fore});
// upright, knees soft, the elbows loosely bent
const STAND={...LOOSE,front:sole(SOLES.front),rear:sole(SOLES.rear,4),hips:[.004,-.128,1.050],pelvis:[8,13,0],chest:[2,22,0],head:[0,5,0],kneeF:[-.10,1,0],kneeR:[.42,1,0],...both([.45,.10,-.88],[.06,.88,-.46])};
const STAND2={...STAND,hips:[-.010,-.118,1.044],pelvis:[9,14,1.5],chest:[1,24,1.5]},STAND3={...STAND,hips:[.016,-.135,1.050],pelvis:[7,12,-1.5],chest:[3,21,-1.5]};
// small behind the bar: hips far back over the rear wheel, the back flat, the elbows in, the chin over the bar
const TUCK={...LOOSE,front:sole(SOLES.front),rear:sole(SOLES.rear,24,-8),hips:[.006,-.350,.762],pelvis:[5,42,0],chest:[1,64,0],head:[0,8,0],kneeF:[-.16,1,.2],kneeR:[.34,1,0],...both([.40,-.10,-.90],[.05,.97,.22])},TUCK2={...TUCK,hips:[.002,-.342,.770],chest:[1,62,1],head:[0,6,0]};
// he brakes: up, arms and legs braced against it, the weight as far back as the arms are long
const BRAKE={...STAND,front:sole(SOLES.front),rear:sole(SOLES.rear,6),hips:[.004,-.395,.868],pelvis:[6,24,0],chest:[1,31,0],head:[0,3,0],kneeF:[-.12,1,0],kneeR:[.40,1,0],...both([.34,.42,-.84],[.06,.90,-.42])},BRAKE2={...BRAKE,hips:[.010,-.378,.852],chest:[2,33,1.5]};
// the ride is over: tall and easy
const WIDE={...STAND,hips:[.006,-.082,1.058],pelvis:[8,8,0],chest:[2,12,0],head:[0,2,0]},WIDE2={...WIDE,hips:[-.008,-.077,1.053],chest:[1,13,1.5]};
const idle=[[0,TUCK],[.06,TUCK],[.55,TUCK2],[1.04,TUCK],[1.15,TUCK]],stop=[...idle,[2.30,BRAKE],[2.80,BRAKE2],[3.26,BRAKE],[5.2,BRAKE]];
export const tracks=[stop,stop,[[0,TUCK],[.2,TUCK],[1.1,STAND],[1.15,STAND],[1.76,STAND2],[2.42,STAND3],[3,STAND],[3.05,STAND],[4.02,WIDE],[4.56,WIDE2],[5.1,WIDE]]];
// getting going: he stays on the front foot, the other one pushes beside the footboard, the chest leans over the bar. numbers as in push.js
const HEEL=SOLES.rear.ball[1]-.135*cos(SOLES.rear.a*DEG)-.012,HOW={stays:1,ON:[.38,.90],HIPS:7,CHEST:3,TOES:4,FRONT:2,AHEAD:.300,BESIDE:.178,LIFT:.150,BODY:{z:[.875,.862,.862,.905,.955,.930],y:[-.185,-.165,-.130,-.135,-.165,-.190],x:[.045,.050,.046,.032,.022,.034],tip:[24,28,32,30,20,20],drop:[6,5,3,1,-2,3],tilt:[1,1,0,-2,-3,-1],bow:[30,34,37,34,27,27],hip:[10,2,-10,-11,0,10],turn:[-8,-2,8,9,0,-7],arm:[0,0,0,0,0,0],far:[0,0,0,0,0,0],bend:[80,80,80,80,80,80],bendf:[80,80,80,80,80,80],wide:[20,20,20,20,20,20],widef:[20,20,20,20,20,20]}};
// the foot leaves the footboard to the side and comes back to it from the side, round the tube that rises behind it: only beside the board may it be farther back than it stands. so it stays out there until it has come forward, whenever he calls it back: that is what out does
export const pushing=(fig,Q,K,lean,high)=>{const g=fig.legs[1],D=Q[fig.deck],A=xf(Q[g.ft],g.W),w=push(fig,Q,K,lean,high,HOW);fig.step=w.back;if(w.back>0&&w.back<1){let p=xf(Q[g.ft],g.W);const out=(p[0]-A[0])*(sst(0,.25,w.back)/w.back-1);for(const b of g.sole)Q[b][4]+=out;p[0]+=out;const x=(p[0]-D[4])*cos(lean)-(p[2]-D[6])*sin(lean),o=HEEL-(p[1]-D[5])-.6*sst(.10,.17,x);if(o>-.02){const e=o>.02?o:(o+.02)**2/.08;for(const b of g.sole)Q[b][5]+=e}}return w};
// lunge: how far shoulders and hips go after a fist, as a share of what they do on a board. the other hand stays on the bar, and its arm is only so long
export const lunge=.6;
// behind a pickup he stands a wheel's length farther from its tailgate than on a board: hips and chest come forward, one shoulder goes ahead, and that arm is held out long. the other shoulder goes back, or it would hang over its own grip and the wrist would have to bend aside. numbers as in live (motion.js). lean: so much less he leans in a bend, for the truck draws him round it
export const towed={arm:1,d:[-.02,.20,-.02],hip:[-.16,0,.30],body:[-.50,0,.80],lean:.5},LEANS=[.17,.30];   // LEANS: how far he leans after his hand at most while he reaches for it, and how much more once he holds on, metres: in a bend the scooter leans away under him, and the truck keeps him from going with it
// ---------- his hands. a hand lies on the bar so that the bar runs across its palm, below the knuckles: BAR_: how far that is from the wrist and out of the palm, SLANT: how far the row of knuckles stands off it. FINGER: how thick one is (radius), TIP: how long its last part
const ACROSS=[.088,.036],SLANT=8*DEG,FINGER=.0092,TIP=.024,THUMB=[[.060,-.046,.022],[.070,-.060,.054],[.097,-.060,.062]];
// on the upper edge of a tailgate the palm lies on top, the fingers go down on the far side of it, and the thumb lies along it: where that edge is, seen from the wrist (EDGE: along the hand, out of the palm, how round), and where the thumb goes
const EDGE=[.062,.054,.010],LIES=[[.052,-.056,.014],[.066,-.082,.022],[.074,-.106,.026]];
const holds=fig=>fig.holds??=fig.arms.map((a,i)=>{const J=fig.skel.J,k=i?'r':'l',b=n=>fig.bone(n+'_'+k),ax=nrm(cross(a.along,a.palm)),out=mul(ax,a.side),at=([x,y,z])=>add(a.W,add(add(mul(a.along,x),mul(out,y)),mul(a.palm,z))),bar=nrm(add(mul(out,cos(SLANT)),mul(a.along,-sin(SLANT)))),c=at([ACROSS[0],0,ACROSS[1]]),fingers=['index','middle','ring','pinky'].map(n=>{const l=[1,2,3].map(q=>b(n+'_0'+q)),p=l.map(q=>J[q]);return{l,p:[...p,off(p[2],nrm(sub(p[2],p[1])),TIP)]}});
  // the thumb goes round the other way, under the bar: each of its parts from where it is at rest to where it has to point
  const t=[1,2,3].map(q=>b('thumb_0'+q)),P=[J[t[0]],...THUMB.map(at)],R=[J[t[0]],J[t[1]],J[t[2]],off(J[t[2]],nrm(sub(J[t[2]],J[t[1]])),.028)];
  const L=[J[t[0]],...LIES.map(at)],to=(P,q)=>arc(nrm(sub(R[q+1],R[q])),nrm(sub(P[q+1],P[q]))),h={ax,out,bar,c,fingers,thumb:t.map((b,q)=>({b,q:to(P,q),lies:to(L,q)}))};h.round=fingers.map(f=>curl(h,f,[[c,.0158]]));h.over=fingers.map(f=>curl(h,f,[0,1,2,3,4].map(k=>[at([EDGE[0],0,EDGE[1]+.016*k]),EDGE[2]])));return h});
// how far each joint of a finger bends until it lies on what it holds: round bars [middle, radius] that run as the grip does. seen from the hand at rest
const curl=(h,{p},bars,most=[80*DEG,105*DEG,70*DEG])=>{let q=[1,0,0,0],o=p[0];const g=[];for(let k=0;k<3;k++){const v=sub(p[k+1],p[k]),near=x=>{const d=rotv(qm(q,spin(h.ax,x)),v);let m=1;for(const[c,r]of bars)for(const t of[.45,.75,1])m=min(m,len(cross(sub(off(o,d,t),c),h.bar))-r-FINGER);return m};let x=0;while(x<most[k]&&near(x+.07)>0)x+=.07;for(let s=.035;s>.004;s/=2)if(x+s<=most[k]&&near(x+s)>0)x+=s;g.push(x);q=qm(q,spin(h.ax,x));o=add(o,rotv(q,v))}return g};
// a finger on the lever: its last joint comes to lie over the blade c, just before it, and its tip hangs down in front of that. seen from the hand at rest
const reach=(h,{p},c)=>{const flat=v=>sub(v,mul(h.ax,dot(v,h.ax))),turn=(a,b)=>Math.atan2(dot(cross(a,b),h.ax),dot(a,b)),b=flat(sub(c,h.c)),e=nrm(b),up=nrm(sub(flat(sub(p[0],h.c)),mul(e,dot(flat(sub(p[0],h.c)),e)))),v=flat(sub(add(add(c,mul(up,.0046+FINGER)),mul(e,-.004)),p[0])),v1=flat(sub(p[1],p[0])),v2=flat(sub(p[2],p[1])),A=len(v1),B=len(v2),d=clamp(len(v),abs(A-B)+.002,A+B-.0005),x=Math.acos(clamp((A*A+d*d-B*B)/(2*A*d),-1,1)),y=PI-Math.acos(clamp((A*A+B*B-d*d)/(2*A*B),-1,1)),a=clamp(turn(v1,v)-x,-25*DEG,85*DEG);return[a,clamp(y-turn(v1,v2),0,100*DEG),clamp(.25+.45*y,0,65*DEG)]};
// one hand on its grip. g: how much of it is there, 0 to 1: a hand that strikes or holds on to something else is away. q: how the bar stands, G: the middle of the grip, D: which way it points. lever: where its blade is, seen from the grip, and how many fingers lie on it, first and second. beside: 1 for one who stands beside it and holds it from there: his elbow hangs down behind, and the hand turns on the grip where the wrist cannot go on, GIVES: how far that goes to a side, and how far the hand turns at most, GIVEN: the same while he rides, where it lies firmer and only does so in a tight bend, CLEAR: how far from his middle that elbow stays
const GIVES=[14*DEG,46*DEG],GIVEN=[28*DEG,18*DEG],CLEAR=.25;
// an elbow on its way from where it is (a) to where it has to be (b), g: how far. n: from the shoulder to the hand, both stand square to it. it goes round that line and never past no: up and in front of his chest no elbow goes. a straight line between the two would lead through the arm itself where they lie opposite each other, and there it leaps
const way=(n,no,a,b,g)=>{const f=part(no,n),r=cross(n,f),at=x=>{const t=Math.atan2(dot(x,r),dot(x,f));return t<0?t+TAU:t},t=at(a)+(at(b)-at(a))*g;return add(mul(f,cos(t)),mul(r,sin(t)))};
function hold(fig,Q,i,g,G,D,ahead,lever,on,beside=0,behind=0,far=0){const a=fig.arms[i],h=holds(fig)[i],o=i?1:-1,hand=Q[a.hand],S=xf(Q[a.up],a.S),E=xf(Q[a.up],a.E),W=xf(hand,a.W),free=[hand[0],hand[1],hand[2],hand[3]],up=cross(D,ahead)[2]>0?cross(D,ahead):cross(ahead,D),A=a.A,B=a.B;
  // the hand goes on in the line of the forearm, the wrist a little raised, over the bar or up behind it: how far the knuckles point down follows from where the elbow comes to be, and that from the hand
  let p=.45,y=0,q,T,E1,n,e;const D0=D,A0=ahead,O=beside?xf(Q[fig.arms[1-i].up],fig.arms[1-i].S):S,X=beside?nrm(sub(S,O)):D,Y=beside?mul(cross(up,X),a.side):A0;behind*=sst(0,.15,dot(sub(S,G),up));for(let k=0;k<7;k++){if(y){const t=spin(up,y);D=rotv(t,D0);ahead=rotv(t,A0)}const al=add(mul(ahead,cos(p)),mul(up,-sin(p)));q=hinged(h.bar,part(a.along,h.bar),D,part(al,D));T=sub(G,rotv(q,sub(h.c,a.W)));if(g<1){T=W.map((x,j)=>x+(T[j]-x)*g);q=between(free,q,g)}
    const v=sub(T,S),d=clamp(len(v),abs(A-B)+.03,A+B-.001),low=sst(.34,.02,dot(sub(S,G),up));n=nrm(v);const c=clamp((A*A+d*d-B*B)/(2*A*d),-1,1);let u=part(add(add(mul(D0,(.55-.10*low)*(1-beside)*(1-.8*behind)),mul(up,-.85)),add(mul(A0,-.25*(1-beside)-behind),mul(Y,-.35*beside))),n);if(far){const f=part(add(add(mul(D0,.45),mul(up,-.6)),mul(A0,-.9)),n);u=nrm(part(u.map((x,j)=>x+(f[j]-x)*far),n))}else if(g<1)u=way(n,sub(up,D0),part(sub(E,S),n),u,g);
    // and past his own side, not through it: where it would be, it goes out, and as far behind him or ahead as that takes
    if(beside){const x=part(X,n),h=A*sqrt(max(1e-4,1-c*c)),k0=dot(u,x),k=min(1,(CLEAR-len(sub(S,O))/2-A*c*dot(X,n))/(h*max(.2,dot(X,x))));if(k>k0){const b=cross(n,x),t=dot(u,b),v=add(mul(x,k),mul(b,sqrt(1-k*k)*(t<0?-1:1))),g=beside*sst(0,.25,abs(t));u=nrm(part(u.map((w,j)=>w+(v[j]-w)*g),n))}}
    e=u;E1=add(S,add(mul(n,A*c),mul(e,A*sqrt(max(0,1-c*c)))));const f=nrm(sub(T,E1)),x=Math.atan2(-dot(f,up),dot(f,ahead))-.20;p=clamp(p+(x-p)*.8,-.75,1.05);const b=Math.atan2(dot(cross(A0,f),up),dot(A0,f)),l=sst(.35,.75,hypot(dot(A0,f),dot(cross(A0,up),f))),to=Math.sign(b)*max((beside||behind*l)*clamp(abs(b)-GIVES[0],0,GIVES[1]),l*clamp(abs(b)-GIVEN[0],0,GIVEN[1]));y+=(to-y)*.7}
  const end=add(S,mul(n,min(len(sub(T,S)),A+B-.001))),h0=nrm(cross(sub(E,S),sub(W,E))),h1=nrm(cross(sub(E1,S),sub(end,E1)));fig.turn(Q,a,S,E,W,hinged(sub(E,S),h0,sub(E1,S),h1),E1,hinged(sub(W,E),h0,sub(end,E1),h1),end,qm(q,[free[0],-free[1],-free[2],-free[3]]));
  // the fingers
  const H=Q[a.hand],H4=[H[0],H[1],H[2],H[3]],blade=on[0]+on[1]>.001?add(h.c,rotv([q[0],-q[1],-q[2],-q[3]],lever)):null,put=(b,r,at)=>{const J=fig.skel.J[b];let w=qm(H4,r);if(g<1&&!far)w=between([Q[b][0],Q[b][1],Q[b][2],Q[b][3]],w,g);const t=rotv(w,J);Q[b][0]=w[0];Q[b][1]=w[1];Q[b][2]=w[2];Q[b][3]=w[3];for(let j=0;j<3;j++)Q[b][4+j]=at[j]-t[j]};
  h.fingers.forEach((f,k)=>{let c=h.round[k];const w=on[k]||0;if(w>.001){const l=reach(h,f,blade,o);c=c.map((x,j)=>x+(l[j]-x)*w)}if(far)c=c.map((x,j)=>h.over[k][j]+(x-h.over[k][j])*g);let r=[1,0,0,0],at=xf(H,f.p[0]);f.l.forEach((b,j)=>{r=qm(r,spin(h.ax,c[j]));put(b,r,at);at=xf(Q[b],f.p[j+1])})});
  let at=xf(H,fig.skel.J[h.thumb[0].b]);h.thumb.forEach(({b,q,lies},j)=>{put(b,far?between(lies,q,g):q,at);if(j<2)at=xf(Q[b],fig.skel.J[h.thumb[j+1].b])})}
// how it stands in this view, with what his hands do to it
const rolling=v=>{const s=stance(v),L=v.life;s.pull=v.brakes||0;if(L&&!v.fall)s.steer+=.55*(L.deck||0)+.045*drift((v.t||0)*.9,71)*(1-sst(3,9,v.v||0));return s};
// knees for feet and hips that have been moved: as they were, and in a bend the inner one goes out
const knees=(fig,Q,lean)=>fig.legs.forEach((g,j)=>{const S=xf(Q[g.th],g.S),E=xf(Q[g.th],g.E),W0=xf(Q[g.ca],g.W),W=xf(Q[g.ft],g.W),v=sub(W,S),n=nrm(v),d=min(len(v),g.A+g.B-.0015),c=clamp((g.A*g.A+d*d-g.B*g.B)/(2*g.A*d),-1,1),o=j?1:-1,u0=part(sub(E,S),n),u=part(add(u0,[o*.75*max(0,o*lean),0,0]),n),E1=add(S,add(mul(n,g.A*c),mul(u,g.A*sqrt(1-c*c)))),h0=nrm(cross(sub(E,S),sub(W0,E))),h1=nrm(cross(sub(E1,S),sub(W,E1)));
    const K0=xf(Q[g.ca],g.E);turned(Q[g.th],hinged(sub(E,S),h0,sub(E1,S),h1),S,S);turned(Q[g.ca],hinged(sub(W0,K0),h0,sub(W,E1),h1),K0,E1)});
// at the very end of a picture: the scooter where it belongs, his soles on it, his hands on the bar, and arms and legs so that they reach
export function move(fig,Q,v){const L=v.life,s=rolling(v),D0=[...Q[fig.deck]],step=L?.kick?fig.step||0:0;mount(fig,Q,s,fig.on.size.shift);if(v.fall)return;
  const D1=Q[fig.deck],inv=[D0[0],-D0[1],-D0[2],-D0[3]],R=qm(D1,inv),F=Q[fig.bone('wheel_fr')],turn=rotv(F,[1,0,0]),q=rotv(D1,[0,1,0]);
  const grips=GRIPS.map(({c,d})=>({G:xf(F,c),D:rotv(F,d)})),ahead=nrm(cross([0,0,1],turn)),jab=L?.jab,rail=L?.rail,free=fig.arms.map((_,i)=>jab&&jab.q?.arm===i?sst(0,.14,jab.t)*(1-sst(.62,1,jab.t)):rail&&rail.k?.arm===i?sst(0,.6,rail.w):0);
  // the soles stay on the footboard as they stood on it
  fig.legs.forEach((g,j)=>{const w=j===1?1-step:1;if(w<=0)return;const A=xf(Q[g.ft],g.W),to=add(rotv(R,sub(A,[D0[4],D0[5],D0[6]])),[D1[4],D1[5],D1[6]]),P=A.map((x,k)=>x+(to[k]-x)*w),r=between([1,0,0,0],R,w);for(const b of g.sole)turned(Q[b],r,A,P)});
  // no farther from the bar than his arms are long, and no nearer than they fold: else all of him above the feet gives way. an arm does so softly, from some centimetres before it is straight or folded: how long it may be follows from how long it would be
  const e=[0,0,0],S=fig.arms.map(a=>xf(Q[a.up],a.S)),hip=fig.legs.map(g=>xf(Q[g.th],g.S)),W=fig.legs.map(g=>xf(Q[g.ft],g.W)),keep=(p,q,lo,hi,k)=>{const d=sub(q,add(p,e)),l=len(d),o=l>hi?l-hi:l<lo?l-lo:0;if(o)for(let i=0;i<3;i++)e[i]+=d[i]/l*o*k},m=.06,grip=grips.map(({G},i)=>{const a=fig.arms[i],p=add(G,add(mul(ahead,-.075),[0,0,.035])),l=len(sub(p,S[i])),hi=(a.A+a.B)*.965,x=l-hi+m,y=.235+m-l;return{p,hi:hi-m*Math.exp(-abs(x)/m),lo:.235+m*Math.exp(-abs(y)/m)}});
  // where his wrist is when that hand lies on the tailgate. what his arm lacks to it, he leans after it, but not while it is still far off
  const far=rail&&rail.k?.arm!==undefined?rail.k.arm:-1,edge=far<0?null:(p=>{const v=sub(p,S[far]);return add(S[far],mul(v,min(1,((fig.arms[far].A+fig.arms[far].B)*.985+LEANS[0]+LEANS[1]*sst(.7,1,rail.w))/len(v))))})(add(sub(rail.p,mul(nrm([(rail.p[0]-S[far][0])*.7,max(.2,rail.p[1]-S[far][1]),-.12]),.050)),[0,0,.040]));
  for(let n=0;n<6;n++){if(far>=0)keep(S[far],edge,.3,(fig.arms[far].A+fig.arms[far].B)*.985,1-(1-.995*sst(.5,1,rail.w))**(1/6));fig.arms.forEach((a,i)=>{if(free[i]<.5)keep(S[i],grip[i].p,grip[i].lo,grip[i].hi,.6)});fig.legs.forEach((g,i)=>keep(hip[i],W[i],.27,(g.A+g.B)*.995,.6))}
  if(len(e)>1e-5)for(let b=0;b<fig.n;b++)if(!fig.board.includes(b)){Q[b][4]+=e[0];Q[b][5]+=e[1];Q[b][6]+=e[2]}
  if(far>=0){const a=fig.arms[far],h=Q[a.hand],W=xf(h,a.W);fig.elbow(Q,a,W.map((x,j)=>x+(edge[j]-x)*rail.w),[h[0],h[1],h[2],h[3]],sub(xf(Q[a.up],a.S),xf(Q[fig.arms[1-far].up],fig.arms[1-far].S)),1)}
  knees(fig,Q,s.lean);
  const lever=LEVERS.map(({c,pull,far},i)=>rotv(F,sub(off(c,pull,far*s.pull),GRIPS[i].c)));
  // the first finger lies on the lever all the time, the second one comes to it when he brakes
  fig.arms.forEach((_,i)=>hold(fig,Q,i,1-free[i],grips[i].G,grips[i].D,ahead,lever[i],[1,sst(0,1,s.pull)],0,far>=0&&i!==far?rail.w:0,i===far?sst(0,.3,rail.w):0))}
// ---------- the end of a ride (rest.js). he brakes to his place with both hands, takes the foot on the side of the grass down beside it and lets the scooter lean that way, steps over with the other one and lets go with the far hand. the near one stays on its grip while he turns toward the road and back up it, and so he waits: beside it, and it leans a little against his hand
// SPACE: how far apart they stop, metres, for each is 1.6 m long. BOW: how much farther from the edge each stops than the one before, for every metre, so that they see each other. INSIDE: how far inside the edge the first one does. PAST: how far from the middle of one that stands there the others ride past it. SOFT: how hard he brakes if there is room, m/s2, HARD: how hard he would with his levers pulled right through
const SPACE=3,BOW=.10,INSIDE=.62,PAST=.86,SOFT=2.3,HARD=6.5;
// TILT: how far it leans toward him, FLOP: how far its bar turns that way (radians). SHOE: how far the drawn sole is below what rest.js calls it, ONTO: and how much higher he stands on the footboard than on a board of that height. TREAD: how long the first foot takes down to the road, s
const TILT=.066,FLOP=.13,SHOE=.0155,ONTO=.007,TREAD=.52;
export const ending=Rest=>class extends Rest{
  constructor(g){super(g);this.saw=g.gaze||0;this.fast=false;this.sl=0;this.tread=0;this.hard=new Go(g.moves.show);this.pull_=new Go(g.brakes||0);this.tilts=new Go(0);this.flops=new Go(0);this.feet.forEach((f,i)=>{const o=i?SOLES.rear:SOLES.front;Object.assign(f,{x:o.ball[0],y:o.ball[1]+SHIFT,yaw:o.a,p:i?4:0,up:ONTO})});this.at0=this.feet.map(f=>[f.x,f.y,f.yaw,f.p])}
  // the first of them stops where a rider on a board would, the others behind him. if there are many the row begins earlier, and whoever comes in fast has a longer way
  plan(){const c=this.crew,first=FINISH+(RUN.REST??max(14,RUN.STOP-FINISH-6))-SPACE*max(0,this.g.crew.length-2)+clamp(this.v*this.v/8.4-(RUN.STOP-FINISH-6),0,10),l=[0,1,2,3,4,-1,-2].map(k=>first+k*SPACE),apart=S=>c.every(o=>abs(o.S-S)>2.4),S=this.S=l.find(S=>S-this.s>max(7,this.v*this.v/12)&&apart(S))??l.find(apart)??l[0];
    this.slot=l.indexOf(S);this.bow=halfAt(S)<2.6?0:BOW*max(0,S-(c.length?min(...c.map(o=>o.S)):S));this.stand=[S+AT.y,this.edge+AT.x]}
  get edge(){return halfAt(this.S)-INSIDE-this.bow}
  past(a){return min(this.u-PAST,super.past(a))}
  get long(){return .7}
  get tail(){return 1.5}
  get ready(){return this.tread>=1}
  // his hands brake, as evenly as the way that is left asks. if somebody held him up before his place he pushes on
  slows(dt,D){const v=this.v,full=v*v/(2*D);if(!this.down&&this.t>.1&&full>SOFT)this.down=this.t;return[v<.9&&D>.6||!this.down&&v<4.6&&D>v*v/3+v?-1:this.down?mix(.3,full,sst(0,.4,this.t-this.down)):.3,full]}
  play(dt){const m=this.moves,b=this.rolls?clamp(this.dec/HARD,0,1):0;m.step(dt,0,1,true,0);m.show=clamp(this.hard.to(b,8,dt),0,1);m.sv=0;this.pull_.to(this.rolls?max(b,.4*sst(.6,.1,this.v)):.4*(1-sst(.2,.9,this.q)),14,dt)}
  // into the bend he goes on looking as he did, and only then ahead: his head does not jerk round on the line
  eye(x){return mix(this.saw??this.g.gaze??0,x,sst(0,.7,this.t))}
  high(x,y){return super.high(x,y)+SHOE}
  // a foot on the footboard goes with it when it leans
  sole(f){const s=super.sole(f);if(f.on!==1)return s;const a=this.tilts.x,z=s.z-this.B.z,c=cos(a),k=sin(a),n=s.n;return{...s,x:s.x*c+z*k,z:this.B.z+z*c-s.x*k,n:[n[0]*c+n[2]*k,n[1],n[2]*c-n[0]*k]}}
  // it stands on both its tyres, wherever they are: n: which way is up for it, rise: how much higher that is under him than the road there
  stands(){const f=F.y+SHIFT,b=R.y+SHIFT,zf=super.high(0,f)-this.B.z,zb=super.high(0,b)-this.B.z,g=(zf-zb)/(f-b);this.n=nrm([-(super.high(.15,.1)-super.high(-.15,.1))/.3,-g,1]);this.rise=zb-g*b;for(const q of this.feet)if(q.on===1)q.up=ONTO+this.rise}
  // the foot on the side of the grass, while he still stands on it with the other one. standing still he has it on the road
  treads(dt){this.stands();const v=this.v,i=this.M>0?1:0,e=this.M,f=this.feet[i],[x0,y0,a0,p0]=this.at0[i],down=v<.75&&this.S-this.s<.35||v<.2;let q=this.tread=clamp(this.tread+dt*(down?1:-1.4)/(TREAD*this.pace),0,1-.22*sst(.02,.45,v));
    if(!q){Object.assign(f,{x:x0,y:y0,yaw:a0,p:p0,on:1,air:0,up:ONTO+this.rise});return q}
    const x=e*FIRST.x,y=FIRST.y[i]+this.fore,m=sst(0,.66,q),z0=this.B.z+this.Z.up+.010+ONTO+this.slope(x0,y0),z1=this.high(x,y);f.x=mix(x0,x,m);f.y=mix(y0,y,m);f.yaw=mix(a0,e*FIRST.a,m);f.on=0;f.air=q<1?1:0;f.way=q;f.z=mix(z0,z1,sst(.30,1,q))+.050*sin(PI*sst(0,.8,q));f.g=mix(z0-this.Z.up,z1,m);f.n=this.level(x,y);f.p=mix(p0,0,m)+16*sin(PI*sst(0,.8,q));
    if(q===1&&!this.trod){this.trod=1;this.g.events.push(['push',.6,.07])}return q}
  // where the road falls away ahead of him the bar stands farther ahead over it, and so does he
  get fore(){return clamp(-this.slope(0,1),-.25,.25)}
  // what comes when
  go(){this.In=this.M>0?0:1;this.Ou=1-this.In;const e=this.e=this.M,k=this.pace,i=this.In,f=this.feet[i];this.v_=this.v;this.hit_=1;this.lift=-1;this.c0=99;this.kick=[-3,-2,.5*k];this.lets=[.22*k,.52*k];
    // over the footboard, and then away from it, already turning
    this.steps.push({f:i,t0:.12*k,t1:.68*k,to:[e*OTHER.x,OTHER.y[i]+this.fore,e*OTHER.a],up:.15},{f:this.Ou,t0:.76*k,t1:1.14*k,to:[e*.40,-.22+this.fore,-40*e],up:.065});
    this.load=[[-.1,.6],[.12*k,.95],[.56*k,.93],[.74*k,.06],[1.06*k,.08]];this.turnTo(1.22*k,this.home());this.load=this.load.map(([t,l],i)=>i<5?[t,l]:[t,.5+(l-.5)*.7])}   // small steps, and he does not sway over the bar with them
  home(){return{x:this.e*AT.x,y:AT.y+this.fore,a:-this.e*(AT.a+5*this.own(6))}}
  get has(){return this.Ou}
  // no more weight from one leg to the other than that hand goes along with
  wait(dt){super.wait(dt);this.shift*=.6}
  get turns(){return this.e>0?[-8,40]:[-40,8]}
  get tip(){return 0}get grip(){return 0}get held(){return 0}
  hold(){}
  // up the road he looks over the shoulder that is toward it, however he stands just then
  gaze(){const g=super.gaze(),h=this.c.h.x,e=this.e;if(this.phase==='off'&&this.q>.62*this.pace){let d=(g.a-h)%360;if(d*e>40)d-=360*e;g.a=h+clamp(d,-120,120)}return g}
  body(dt){const e=this.M,t=this.t,off=!this.rolls;this.tilts.to(e*TILT*(off?1:sst(.2,1,this.tread))+(off?.007*drift(t*.31,72):0),7,dt);this.flops.to(off?e*FLOP*sst(.3,1.6,this.q)+.03*drift(t*.23,73):0,5,dt);if(off){super.body(dt);return}
    const c=this.c,f=this.feet,q=this.treads(dt),N=f[e>0?1:0],F=f[e>0?0:1],to=(n,x,w)=>c[n].to(x,w,dt),b=this.hard.x,over=sst(0,.45,q)*(1-sst(.6,1,q)),on=sst(.6,1,q),look=sst(0,.3,q);
    this.w=clamp(this.w+(this.v<max(2.7,this.dec*1.05)?dt/.8:-dt/.4),0,1);
    to('hx',.7*F.x*over+mix(F.x,N.x,.55)*on,9);to('hy',mix(-.076-.10*b+.8*this.fore,mix(F.y,N.y,.55)-.075,on),8);to('fx',.014+.11*sst(.1,.7,q)*(1-on),10);to('h',mix(8,4,on),7);to('hp',8+6*b,8);to('hr',0,7);to('c',2*(1-on),6.5);to('cp',12+8*b+4*over,7);to('cr',0,6);
    to('n',e*20*look,7);to('np',4+22*look,7);to('nr',0,6);this.arm.forEach(a=>[-34,18,50].forEach((x,j)=>a[j].to(x,6,dt)));const o=[1,1];o[e>0?1:0]=max(1-sst(0,.2,q),sst(.75,1,q));this.height(dt,o)}
  get heard(){return Object.create(super.heard,{brakes:{value:this.pull_.x}})}
  view(){return this.shown={...super.view(),brakes:this.pull_.x}}
  // no farther from the bar than that arm is long, how: how firmly each hand has it: else all of him above the feet gives way
  comes(fig,Q,at,how){const e=[0,0,0],keep=(p,q,hi,k)=>{const d=sub(q,add(p,e)),l=len(d);if(l>hi)for(let i=0;i<3;i++)e[i]+=d[i]/l*(l-hi)*k},S=fig.arms.map(a=>xf(Q[a.up],a.S)),H=fig.legs.map(g=>xf(Q[g.th],g.S)),W=fig.legs.map(g=>xf(Q[g.ft],g.W));for(let n=0;n<6;n++){fig.arms.forEach((a,i)=>{if(how[i]>0)keep(S[i],at[i],(a.A+a.B)*.965,.7*how[i])});fig.legs.forEach((g,i)=>keep(H[i],W[i],(g.A+g.B)*.995,.6))}
    if(len(e)<1e-5)return;for(let b=0;b<fig.n;b++)if(!fig.board.includes(b)){Q[b][4]+=e[0];Q[b][5]+=e[1];Q[b][6]+=e[2]}knees(fig,Q,0)}
  // on the bones: he as any other, then the scooter where it stands, and his hands on it
  lay(fig,Q,R){bones(fig,Q,R);const v=R.shown,o=R.root(),r=R.road,M=R.M,w=sst(0,1,R.w),n=R.n,up=[0,0,1],y=[0,1,0],T=v=>[dot(v,o.r)*M,dot(v,o.f),v[2]],s=rolling(v),tip=Math.atan2(n[0],n[2]),turn=between(hinged(y,up,T(r.f),T(r.up)),hinged(y,up,nrm([0,n[2],-n[1]]),n),w),d0=T(sub(r.P,o.P)),d1=[-R.c.hx.x,-R.c.hy.x,R.B.z+R.rise-o.P[2]],k=abs(R.tilts.x)/TILT;
    s.lean=mix(s.lean,R.tilts.x-tip*min(1,k),w);s.steer+=R.flops.x;mount(fig,Q,s,SHIFT);for(const b of['deck','wheel_fl','wheel_fr','wheel_bl','wheel_br'])turned(Q[fig.bone(b)],turn,[0,0,0],d0.map((x,i)=>mix(x,d1[i],w)));
    const F=Q[fig.bone('wheel_fr')],ahead=nrm(cross(up,rotv(F,[1,0,0]))),near=R.rolls?0:sst(0,.5,R.q);
    const G=GRIPS.map(({c})=>xf(F,c)),how=[0,1].map(i=>R.rolls||i===R.Ou?1:1-sst(...R.lets,R.q));R.comes(fig,Q,G.map(p=>add(p,add(mul(ahead,-.075),[0,0,.035]))),how.map((g,i)=>g*(i===R.Ou||R.rolls?1:0)));
    how.forEach((g,i)=>{if(g>0)hold(fig,Q,i,g,G[i],rotv(F,GRIPS[i].d),ahead,rotv(F,sub(off(LEVERS[i].c,LEVERS[i].pull,LEVERS[i].far*s.pull),GRIPS[i].c)),[1,sst(0,1,s.pull)],i===R.Ou?near:0)});return Q}
};
// where the feet go, metres from the middle of the scooter toward the grass and ahead (y: the left one's, the right one's), and how far the toes point that way: the first one, the other one beside it. AT: where he then stands, and how far round he has turned
const FIRST={x:.300,y:[-.01,-.10],a:12},OTHER={x:.178,y:[-.03,-.07],a:2},AT={x:.50,y:-.22,a:117};
// ---------- how it falls (build_ in body.js): two parts that turn against each other about the line of the fork, wheels to roll on, what else of it touches the road, and what of it he does not fall through. kg and turn: of real ones, estimated part by part
const TYRE=.0245,ends=[-1,1].flatMap(s=>[[1,off(GRIPS[s<0?0:1].c,GRIPS[s<0?0:1].d,.044),.0165,'grip'],[1,at(s*.066,F.y,F.r),.009,'steel'],[0,at(s*.072,R.y,R.r),.009,'steel'],[0,at(s*.066,.235,.112),.014,'steel'],[0,at(s*.066,-.222,.112),.014,'steel']]);
export const solid={frame:{kg:6.8,c:at(0,-.10,.20),turn:[.31,.10,.31]},fork:{kg:4.2,c:at(0,.55,.50),turn:[.33,.35,.13],axis:STEER,most:1.4,bones:['wheel_fl','wheel_fr','wheel_br']},
  wheels:[[1,wheels[0],F.r-TYRE,TYRE,'wheel_fl'],[0,wheels[2],R.r-TYRE,TYRE,'wheel_bl']],
  knobs:[...ends,[1,ax(TOP+.01),.022,'steel'],[0,at(0,.16,.1035),.021,'steel'],[0,at(0,-.22,.1035),.021,'steel'],[0,at(0,-.655,.335),.024,'steel'],[0,at(0,-.350,.400),.040,'steel']],
  rods:[[1,ax(.36),ax(TOP-.02),.020,/hand|foot/],[1,bar(.30,-1),bar(.30,1),.016,/hand|foot/],[0,ax(.36),at(0,.283,.1035),.022,/hand|foot/],[0,at(0,-.24,.112),at(0,.24,.112),.045,/hand|foot/],[0,at(0,-.66,.30),at(0,-.33,.36),.030,/hand|foot/],[0,at(0,-.68,.2),at(0,-.30,.2),.030,/hand|foot/],[1,at(0,.41,.25),at(0,.87,.25),.028,/hand|foot/],[1,at(0,.64,.02),at(0,.64,.48),.028,/hand|foot/]],
  // how it leaves him, from and to: roll: tips over, bar: the fork turns away to that side, yaw, nod: the rear wheel comes up, radians a second. keeps: share of its speed. up, out: m/s
  kick:{roll:[1.8,3.2],bar:[1,4],yaw:[.3,1.2],nod:[.2,1.1],keeps:[.90,.97],up:[.1,.5],out:[.2,.8]}};
// his hands come open as he lets go of it: over so many seconds every finger goes from round the bar to half bent
const LETS=[.05,.40];
export function fell(fig,Q,v){const w=sst(...LETS,v.t-(v.fall.t0??v.t));if(!w)return;const J=fig.skel.J;for(const a of fig.arms){const H=Q[a.hand],q0=[H[0],H[1],H[2],H[3]],ax=nrm(cross(rotv(H,a.along),rotv(H,a.palm))),l=[...a.chains,holds(fig)[a.side<0?1:0].thumb.map(t=>t.b)];l.forEach((c,k)=>{let at=xf(H,J[c[0]]),x=0;c.forEach((b,j)=>{x+=k<4?[.35,.55,.35][j]:0;const o=Q[b],r=between([o[0],o[1],o[2],o[3]],qm(spin(ax,x),q0),w),t=rotv(r,J[b]);for(let i=0;i<4;i++)o[i]=r[i];for(let i=0;i<3;i++)o[4+i]=at[i]-t[i];if(c[j+1]!==undefined)at=xf(o,J[c[j+1]])})})}}
// ---------- what it is made of
const RED=[.365,.021,.010],CREAM=[.66,.56,.40],ALU=[.60,.60,.60],DIRT=[.20,.165,.12],BLACK=[.013,.013,.0135];
// paint that has been hired out for some summers: dull with fine dust, chipped down to the grey primer and the steel in a few places
const paint=(u,v,l=1)=>{const g=n2(u*7,v*60*l),d=n2(u*3+5,v*11*l),c=n2(u*13+31,v*110*l+7),chip=sst(.775,.80,c),core=sst(.81,.825,c),dust=.10*sst(.45,.9,d)+.05*g;let k=blend(RED.map(x=>x*(.90+.16*g)),DIRT,dust);k=blend(k,[.20,.19,.18],chip);k=blend(k,[.30,.27,.25],core);return{c:k,m:.7*core,r:mix(.25,.62,max(chip,dust*3)),h:-.00012*chip}};
const mats={
  paint:{at:[0,0,.22,.60],of:[.13,1.2],dot:(u,v)=>paint(u,v)},
  // a mudguard from above: along it goes v, from its front end. a cream stripe down the middle, and what the tyre has thrown up at its rim
  guard:{at:[.22,0,.12,.60],of:[.062,.5],dot:(u,v)=>{const p=paint(u*.55,v*.42+.3),s=abs(u-.5),l=sst(.150,.135,s),rim=sst(.40,.5,s);return{...p,c:blend(blend(p.c,CREAM.map(x=>x*(.86+.2*n2(u*9,v*40))),p.m>.2?0:l),DIRT,.35*rim*n2(u*5,v*30))}}},
  // chequer plate: short bars, each across the last, shining where shoes have rubbed them, dirt between them
  plate:{at:[.34,0,.31,.60],of:[.150,.447],dot:(u,v)=>{const X=u*.150,Y=v*.447,s=.0118,i=floor(X/s),j=floor(Y/s),x=X-(i+.5)*s,y=Y-(j+.5)*s,o=(i+j)%2?1:-1,a=(x+y*o)*.7071,b=(x-y*o)*.7071,d=(a/.0070)**2+(b/.0019)**2,top=sst(1.15,.55,d),g=n2(X*90,Y*90),f=n2(X*420,Y*420),walk=sst(.2,.7,n2(X*14+3,Y*9)),low=(1-top)*(.36+.42*g)*(1.1-.45*walk),mark=sst(.70,.76,n2(X*30+9,Y*16))*.5*(1-top*.6);
    let c=blend(ALU.map(q=>q*(.74+.22*g+.12*top*walk)),DIRT.map(q=>q*.8),low);c=blend(c,[.03,.03,.03],mark);return{c,m:(1-low*.9)*(1-mark)*.93,r:mix(.50,.30,top*walk)+.14*f*(1-top)+.3*low,h:.0009*sst(1.3,.6,d),o:1-.25*(1-top)*sst(3.2,1.2,d)}}},
  // the tyre, one eighth of the way round: u goes with it, v from one rim over the tread to the other. a pale ring on each side throws back the light of cars
  tyre:{at:[.65,0,.35,.15],of:[.190,.133],dot:(u,v)=>{const s=abs(v-.5),run=sst(.17,.07,s),e=(u*10+s*7*1)%1,cut=(s>.075&&s<.245?sst(.06,.10,e)*sst(.30,.26,e):0),f=(u*10+.5+s*7)%1,side=(s>.155&&s<.25?sst(.06,.10,f)*sst(.24,.2,f):0),line=sst(.010,.006,abs(s-.052)),deep=max(cut,line,side)*sst(.262,.25,s),ring=sst(.013,.010,abs(s-.337)),g=n2(abs(u-.5)*48,v*18);
    let c=[.0095,.0108,.0125].map(x=>x*(.85+.5*g));c=blend(c,[.034,.034,.035],run*(.40+.35*g)*(1-deep));c=blend(c,DIRT.map(x=>x*.30),sst(.34,.22,s)*.14*g+deep*.08);c=blend(c,[.50,.50,.47],ring*(.82-.25*g));return{c,r:mix(.80,.42,ring),h:-.0016*deep-.00012*g+.0002*ring,o:1-.55*deep}}},
  // the rim: brushed, the sides rubbed bright by the brakes. v goes round its outline. its second half mirrors the first, so that no edge is seen where one eighth of the way round meets the next
  rim:{at:[.65,.15,.35,.05],of:[.150,.062],dot:(u,v)=>{u=abs(u-.5)*2;const g=noise(u*3,v*70),f=noise(u*7,v*190),s=abs(v-.5),bed=sst(.30,.24,s),line=sst(.006,.003,abs(s-.262));return{c:blend(ALU.map(x=>x*(.86+.18*g)),[.035,.033,.030],.55*bed*n2(u*20,v*7)+line*.8),m:.95*(1-line*.8),r:mix(.24,.36,bed)+.10*f}}},
  alu:{at:[.65,.20,.17,.15],of:[.10,.10],dot:(u,v)=>{const g=n2(u*30,v*30);return{c:ALU.map(x=>x*(.80+.22*g)),m:.95,r:.30+.16*g,h:.00008*g}}},
  chrome:{at:[.82,.20,.18,.08],of:[.05,.05],dot:(u,v)=>{const g=noise(u*9,v*90),s=n2(u*4,v*6);return{c:[.62,.62,.62].map(x=>x*(.90+.1*g)),m:1,r:.15+.07*g+.10*s}}},
  black:{at:[.82,.28,.18,.07],of:[.05,.10],dot:(u,v)=>{const g=n2(u*11,v*40),w=sst(.72,.80,g);return{c:blend(BLACK,[.12,.118,.115],w*.5),m:.5*w,r:.44+.12*g}}},
  // rubber grips: rings that lie close to each other, worn smooth where the fingers go round
  rubber:{at:[.65,.35,.17,.12],of:[.099,.115],dot:(u,v)=>{const k=v*26%1,h=sst(.0,.22,k)*sst(1,.78,k),w=n2(u*3,v*9);return{c:BLACK.map(x=>x*(.6+.5*h+.5*w)),r:.70-.16*w*h,h:.0009*h*(1-.3*w),o:.7+.3*h}}},
  cable:{at:[.82,.35,.18,.03],of:[.016,.6],dot:()=>({c:[.017,.017,.018],r:.36})},
  // ribs of glass that throw the light back
  tail:{at:[.82,.38,.09,.07],of:[.05,.03],dot:(u,v)=>{const g=.5+.5*cos(v*46);return{c:[.62*(.55+.6*g),.020,.012],r:.16+.1*g,h:.0004*g}}},
  amber:{at:[.91,.38,.09,.07],of:[.04,.02],id:17,dot:(u,v)=>{const g=.5+.5*cos(v*30)*cos(u*30);return{c:[.95*(.6+.5*g),.30*(.6+.5*g),.012],r:.16,h:.0003*g}}},
  spoke:{at:[.65,.47,.17,.03],of:[.007,.2],id:17,dot:(u,v)=>{const g=noise(u*3,v*30);return{c:[.62,.62,.61].map(x=>x*(.86+.16*g)),m:1,r:.22}}},
  dark:{at:[.82,.45,.09,.05],of:[.02,.03],id:17,dot:()=>({c:BLACK,r:.5})},
  // what spokes that run together look like: a grey veil, denser toward the hub, with a faint band where the amber glass goes round. o: how much of it there is: about as much as spokes of a real wheel cover, 6 of 100 out at the rim and seven times that at the hub, and a little more, or nobody would see that something turns there
  veil:{at:[.65,.50,.35,.10],of:[.8,.17],id:18,dot:(u,v)=>{const r=mix(.12,1,v),b=sst(.075,.045,abs(v-.62));return{c:blend([.30,.30,.30],[.55,.20,.03],b*.75),r:.6,o:.055+.060/r+.05*b}}},
  // the plate on the head: a low sun over the sea. round it goes u, outward v
  badge:{at:[.91,.45,.09,.05],of:[.10,.018],dot:(u,v)=>{const x=v*cos(u*TAU),y=-v*sin(u*TAU),d=hypot(x,y+.10),low=y+.10<0,k=-(y+.10)/.15,sun=d<.56&&(!low||k%1>.36),ring=v>.86;return{c:ring?ALU:sun?CREAM:[.030,.075,.085],m:ring?.9:0,r:.26,h:ring?.0004:0}}}};
// ---------- pieces that shapes.js has none for
// a smooth way through some places
const through=(P,k=7)=>{const o=[],g=i=>P[max(0,min(P.length-1,i))];for(let i=0;i<P.length-1;i++)for(let j=0;j<k;j++){const t=j/k,[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];o.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)))}o.push(P.at(-1));return o};
// a mudguard: bent plate round a wheel from angle a to angle b (degrees from straight ahead, upward), r: how far out its middle is, w: half as wide. it hangs down a little to both sides, and its ends are drawn in to an edge
const gutter=(S,mat,c,r,a,b,w,n=34,m=8,sag=.011,t=.0011)=>S.body(()=>S.sheet(mat,n+3,2*(m+1)+1,(i,j)=>{const k=min(max(i-1,0),n),end=i===0||i===n+2,q=j%(2*m+2),o=q<=m,x=mix(-1,1,(o?q:2*m+1-q)/m),v=k/n,g=mix(a,b,v)*DEG,round=1-.30*(max(0,1-min(v,1-v)*n/2.2))**2,rr=r-sag*x*x+(end?0:o?t:-t);return[[c[0]+x*w*round,c[1]+rr*cos(g),c[2]+rr*sin(g)],.5+.5*x*round,v]}));
// a wheel turned about its own axis, in k equal parts, so that the picture of its tread goes round k times. where two parts meet their points are made one, or each part would have an edge there in the light
const hoop=(S,W,mat,l,n,k)=>S.body(()=>{const s=[0],from=S.n,at=new Map();for(let i=1;i<l.length;i++)s.push(s[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));for(let q=0;q<k;q++)S.sheet(mat,n/k+1,l.length,(i,j)=>{const t=(q+i*k/n)/k*TAU,[r,x]=l[j];return[W.at([r*cos(t),r*sin(t),x]),i*k/n,s[j]/s.at(-1)]});for(let i=from;i<S.n;i++){const p=[0,1,2].map(c=>Math.round(S.P[i*3+c]*2e5)).join();if(at.has(p))S.S[i]=at.get(p);else at.set(p,S.S[i]=i)}});
const rod=(S,mat,a,b,r,n=6)=>S.lathe(frame(a,b.map((x,i)=>x-a[i])),[{mat,l:[[0,0],[r,0],[r,hypot(...b.map((x,i)=>x-a[i]))],[0,hypot(...b.map((x,i)=>x-a[i]))]]}],{n});
const disc=(S,mat,c,z,r,h,n=16)=>S.lathe(frame(c,z),[{mat,l:[[0,0],[r,0],[r,h*.7],[r*.9,h],[0,h]]}],{n});
// ---------- a whole wheel, c: its middle. rim: how far out the outer edge of the rim is, bed: where the spokes end. spokes cross each other, every other one goes to the other side of the hub
const wheel=(S,c,{r,rim,bed,n,sides})=>{const W=frame(c,[1,0,0],[0,1,0]),T=.0245,m=r-T,tyre=[];for(let i=0;i<=16;i++){const a=mix(-150,150,i/16)*DEG;tyre.push([m+T*cos(a),T*sin(a)*(1-.05*cos(a))])}
  hoop(S,W,'tyre',[...tyre,tyre[0]],sides,8);
  hoop(S,W,'rim',[[rim,-.0132],[rim-.0025,-.0140],[bed+.0045,-.0135],[bed+.0010,-.0105],[bed,-.0045],[bed,.0045],[bed+.0010,.0105],[bed+.0045,.0135],[rim-.0025,.0140],[rim,.0132],[rim-.0045,.0105],[rim-.0045,-.0105],[rim,-.0132]],sides,8);
  // the hub: a barrel with two flanges
  const half=[[.0165,.0205],[.0245,.0225],[.0255,.0238],[.0255,.0258],[.0245,.0270],[.0150,.0278],[.0125,.0330],[.0118,.0430]],hub=[...half.map(([a,b])=>[a,-b]).reverse(),[.0140,-.012],[.0136,0],[.0140,.012],...half];S.lathe(W,[{mat:'alu',l:[[0,-.0430],hub[0]]},{mat:'alu',l:hub},{mat:'alu',l:[hub.at(-1),[0,.0430]]}],{n:20});
  const P=(a,q,x)=>W.at([q*cos(a),q*sin(a),x]);for(let i=0;i<n;i++){const s=i%2?1:-1,a=(i+.5)/n*TAU,w=((i>>1)%2?1:-1)*TAU*.145;S.lathe(frame(P(a+w,.0222,s*.0255),P(a,bed+.002,s*.0030).map((x,k)=>x-P(a+w,.0222,s*.0255)[k])),[{mat:'spoke',l:(l=>[[0,0],[.0011,0],[.0011,l],[0,l]])(hypot(...P(a,bed+.002,s*.0030).map((x,k)=>x-P(a+w,.0222,s*.0255)[k])))}],{n:4})}
  rod(S,'dark',P(0,bed+.001,0),P(0,bed-.026,0),.0030,8);rod(S,'chrome',P(0,bed+.001,0),P(0,bed-.004,0),.0048,6);
  for(const a of[PI*.52,PI*1.48]){const q=mix(.0255,bed,.62),o=P(a,q,-.0045),t=P(a+PI/2,1,0).map((x,k)=>x-c[k]);S.plate(frame(o,[1,0,0],t),rounded(.026,.0085,.004,3),.009,{mat:'amber'})}
  S.lathe(W,[{mat:'veil',l:[[.030,-.0003],[bed-.001,-.0003]]},{mat:'veil',v:[1,1],l:[[bed-.001,-.0003],[bed-.001,.0003]]},{mat:'veil',v:[1,0],l:[[bed-.001,.0003],[.030,.0003]]},{mat:'veil',v:[0,0],l:[[.030,.0003],[.030,-.0003]]}],{n:40})};
// ---------- a rim brake: two arms that stand beside the wheel on a boss and press a block of rubber each against the rim. c: the wheel's middle, u: which way they point from it, w: from what carries them to where they stand, rim: how far out that is, x0: how far to the side the bosses are, over: how far out the arms end, where the cable goes across
const brake=(S,c,u,w,rim,x0,over)=>{const P=(x,q,k=0)=>[x,c[1]+u[1]*q+w[1]*(k+.0205),c[2]+u[2]*q+w[2]*(k+.0205)];for(const s of[-1,1]){rod(S,'alu',P(s*x0,rim-.032,-.018),P(s*x0,rim-.032,.007),.0072,12);disc(S,'chrome',P(s*x0,rim-.032,.007),w,.0050,.003,6);
    S.tube('alu',through([P(s*x0,rim-.032),P(s*(x0-.001),rim-.004),P(s*(x0-.004),rim+.022),P(s*.034,over)],4),t=>mix(.0066,.0044,t),{n:8});
    S.box('black',P(s*.0192,rim-.0065),[.0046,.021,.0048],{z:u,x:[1,0,0]});rod(S,'chrome',P(s*.022,rim-.0065),P(s*(x0+.006),rim-.0065),.0030,8)}
  rod(S,'chrome',P(-.036,over-.004),P(.036,over-.004),.0011,5);return P};
const HIP=at(0,.350,.428),KNEE=at(0,.283,.1035);   // where the strong tube bends: under the head, and in front of the footboard
export const shape=()=>{const S=new Shape(mats,1024),A=at(0,F.y,F.r),B=at(0,R.y,R.r);
  // ---------- the frame. head tube with a ring at each end, and the plate with the sun on it
  S.on('deck');const H=t=>frame(ax(t),STEER.d,[1,0,0]);S.lathe(H(.312),[{mat:'paint',v:[.02,.14],l:[[.0145,0],[.0205,0],[.0212,.0015],[.0212,.0085],[.0190,.0105],[.0190,.1295],[.0212,.1315],[.0212,.1385],[.0205,.14],[.0145,.14],[.0145,0]]}],{n:26});
  {const N=[0,AZ,-AY],o=ax(.388,0,.0170);S.lathe(frame(o,N,[1,0,0]),[{mat:'badge',v:[1,1],l:[[0,0],[.0170,0],[.0170,.0030]]},{mat:'badge',v:[1,0],l:[[.0170,.0030],[.0160,.0040],[0,.0044]]}],{n:24})}
  // the one strong tube: down from the head, under the footboard, up behind it to where the rear brake and the mudguard are held
  S.tube('paint',tight(),t=>t<.62?.0208:mix(.0205,.0140,sst(.62,.80,t)),{n:18,v:[.12,.95]});
  function tight(){const a=bent([ax(.390),HIP,KNEE],.22,9),b=bent([HIP,KNEE,at(0,0,.1035)],.060,8),c=bent([at(0,0,.1035),at(0,-.264,.1035),at(0,-.270,.302)],.046,8),d=bent([at(0,-.264,.1035),at(0,-.271,.302),at(0,-.3655,.3940)],.06,6);return[...a.slice(0,-1),...b.slice(1,-1),...c.slice(1,-1),...d.slice(1)]}
  // two cream rings on it, below the head
  {const l=tight(),L=i=>hypot(...l[i+1].map((x,k)=>x-l[i][k])),i=l.slice(0,14).reduce((m,_,i)=>L(i)>L(m)?i:m,0),p=l[i],d=l[i+1].map((x,k)=>x-p[k]);for(const[a,b]of[[.10,.24],[.28,.32]])S.lathe(frame(off(p,d,a),d),[{mat:'guard',u:[.40,.60],v:[.3,.4],l:[[.0205,0],[.0212,.0004],[.0212,hypot(...d)*(b-a)-.0004],[.0205,hypot(...d)*(b-a)],[.0205,0]]}],{n:22})}
  // a rail under each edge of the footboard, from a cross tube in front back and up to the rear axle
  rod(S,'paint',at(-.0605,.2435,.1085),at(.0605,.2435,.1085),.0130,14);rod(S,'paint',at(-.0605,-.2300,.1085),at(.0605,-.2300,.1085),.0100,12);
  for(const s of[-1,1]){S.tube('paint',bent([at(s*.0605,.2435,.1092),at(s*.0605,-.2280,.1092),at(s*.0590,-.4840,.1935)],.10,7),.0117,{n:12,v:s<0?[.05,.60]:[.40,.95]});
    // the plates the axle sits in, its nuts, and the thin stays up to the bridge
    const D=frame(at(s*.0560,R.y,R.r),[s,0,0],[0,1,0]);S.plate(D,[[-.021,-.004],[-.016,-.014],[-.004,-.0175],[.016,-.0165],[.030,-.0120],[.032,-.0010],[.022,.0070],[.0115,.0200],[-.002,.0215],[-.014,.0170]].map(([a,b])=>[a,b*s]),.0052,{mat:'paint'});
    S.lathe(D,[{mat:'chrome',l:[[0,.004],[.0125,.004],[.0125,.0062],[0,.0062]]}],{n:16}).lathe(D,[{mat:'chrome',l:[[0,.006],[.0088,.006],[.0088,.0135],[.0072,.0150],[0,.0150]]}],{n:6,flat:true}).lathe(D,[{mat:'chrome',l:[[0,.014],[.0046,.014],[.0046,.0195],[0,.0200]]}],{n:10});rod(S,'chrome',at(s*.0425,R.y,R.r),at(s*.0565,R.y,R.r),.0075,12);
    S.tube('paint',[at(s*.0465,-.3655,.3940),at(s*.0510,-.4310,.2990),at(s*.0588,-.4965,.2060)],.0072,{n:10,v:[.1,.35]})}
  rod(S,'paint',at(-.0500,-.3655,.3940),at(.0500,-.3655,.3940),.0085,12);
  // the footboard, held by six bolts
  S.plate({...frame(at(0,0,UP-.004),[0,0,1],[1,0,0])},[[.060,-.225],[.071,-.221],[.075,-.210],[.075,.150],[.073,.176],[.060,.208],[.050,.219],[.040,.222]].flatMap(p=>[p]).concat([[.060,-.225],[.071,-.221],[.075,-.210],[.075,.150],[.073,.176],[.060,.208],[.050,.219],[.040,.222]].reverse().map(([x,y])=>[-x,y])),.004,{mat:'plate',side:'alu',under:'alu',b:.0012});
  for(const s of[-1,1])for(const y of[-.195,-.02,.155])S.lathe(frame(at(s*.0605,y,UP-.0005)),[{mat:'chrome',l:[[0,0],[.0056,0],[.0050,.0018],[.0030,.0026],[0,.0026]]}],{n:12});
  // the stand, folded up under the left side
  S.box('black',at(-.0665,-.300,.1290),[.0075,.016,.012],{b:.002});S.tube('black',bent([at(-.0730,-.296,.1270),at(-.0790,-.326,.1235),at(-.0820,-.515,.1530)],.03,4),.0060,{n:9});rod(S,'rubber',at(-.08185,-.503,.1511),at(-.0823,-.533,.1558),.0082,10);
  // the rear mudguard with its stays and the red glass
  gutter(S,'guard',B,.2130,26,166,.0290);for(const s of[-1,1]){const g=138*DEG,e=[s*.0285,B[1]+.2030*cos(g),B[2]+.2030*sin(g)];S.tube('chrome',[at(s*.0640,R.y-.004,R.r+.004),[s*.0560,mix(B[1],e[1],.55),mix(B[2],e[2],.55)],e],.0021,{n:6})}
  {const g=157*DEG,n=[0,cos(g),sin(g)],o=[0,B[1]+.2140*n[1],B[2]+.2140*n[2]];S.lathe(frame(o,n,[1,0,0]),[{mat:'black',l:[[0,0],[.0215,0],[.0230,.0060],[.0205,.0085],[0,.0085]]}],{n:22});S.lathe(frame(off(o,n,.0082),n,[1,0,0]),[{mat:'tail',l:[[0,0],[.0200,0],[.0185,.0032],[0,.0052]]}],{n:22})}
  {const u=[0,.5675,.8234],w=[0,-.8234,.5675],P=brake(S,B,u,w,.1600,.0555,.2265);cableR(P)}
  function cableR(P){const a=perch(1);
    // the cable of the rear brake: a bow out from the right lever, then down the frame, under the footboard and up to the brake. on its way from what steers to what does not it hangs on both
    const way=through([a.end,off(a.end,[-1,0,0],.022),[.075,a.end[1]+.085,a.end[2]-.010],[.036,a.end[1]+.132,a.end[2]-.130],[.029,ax(.40)[1]+.052,at(0,0,.660)[2]],[.0265,ax(.40)[1]-.045,at(0,0,.545)[2]],[.0245,.366,.432-UP],[.0245,.308,.262-UP],[.026,.268,.130-UP],[.0285,.200,.1075-UP],[.0285,-.200,.1075-UP],[.0250,-.262,.140-UP],[.0230,-.285,.280-UP],[.036,-.322,.352-UP],[.0560,-.3600,.4130-UP],P(.050,.2380,.002),P(.034,.2265)],7),h=a.end[2],l=at(0,0,.56)[2];
    S.on(p=>{const t=p[1]<-.1?0:sst(l,h-.06,p[2]);return t>.999?[['wheel_fr',1]]:t<.001?[['deck',1]]:[['wheel_fr',t],['deck',1-t]]}).tube('cable',way,.0025,{n:7});S.on('deck')}
  // ---------- the wheels
  S.on('wheel_fl');wheel(S,A,{r:F.r,rim:.2085,bed:.1915,n:28,sides:56});S.on('wheel_bl');wheel(S,B,{r:R.r,rim:.1600,bed:.1435,n:20,sides:48});
  // ---------- all that steers. the fork: a crown and two straight legs, the plates at their ends, the axle's nuts
  S.on('wheel_fr');const c=ax(.285),N=[0,AZ,-AY];rod(S,'paint',ax(.272),ax(.300),.0178,18);disc(S,'black',ax(.2725),STEER.d.map(x=>-x),.0140,.003,16);
  for(const s of[-1,1]){const foot=at(s*.0530,F.y-.0050,F.r+.0110),top=ax(.2905,s*.0490);S.tube('paint',bent([ax(.2905,s*.004),top,[0,1,2].map(i=>mix(top[i],foot[i],.4)),foot],.034,7),t=>mix(.0132,.0085,sst(.25,1,t)),{n:14,v:s<0?[.55,.85]:[.10,.40]});const D=frame(at(s*.0510,F.y,F.r),[s,0,0],[0,1,0]);
    S.plate(D,[[-.0135,-.004],[-.008,-.0125],[.003,-.0145],[.0125,-.008],[.0135,.003],[.0060,.0145],[-.004,.0225],[-.0125,.0150]].map(([a,b])=>[a,b*s]),.0050,{mat:'paint'});S.lathe(D,[{mat:'chrome',l:[[0,.0045],[.0118,.0045],[.0118,.0066],[0,.0066]]}],{n:16}).lathe(D,[{mat:'chrome',l:[[0,.006],[.0082,.006],[.0082,.0130],[.0068,.0145],[0,.0145]]}],{n:6,flat:true}).lathe(D,[{mat:'chrome',l:[[0,.014],[.0044,.014],[.0044,.0190],[0,.0195]]}],{n:10});rod(S,'chrome',at(s*.0425,F.y,F.r),at(s*.0515,F.y,F.r),.0072,12)}
  // the bearings above and below the head tube, the stem, and the clamp that holds the bar
  S.lathe(H(.299),[{mat:'chrome',l:[[.010,0],[.0205,0],[.0222,.003],[.0222,.0085],[.0205,.0125],[.010,.0125],[.010,0]]}],{n:24}).lathe(H(.4525),[{mat:'chrome',l:[[.010,0],[.0205,0],[.0222,.003],[.0222,.0090],[.0195,.0125],[.0195,.0140],[.010,.0140],[.010,0]]}],{n:24}).lathe(H(.4665),[{mat:'black',l:[[0,0],[.0178,0],[.0178,.0150],[.0165,.0165],[0,.0165]]}],{n:8,flat:true});
  S.lathe(H(.470),[{mat:'chrome',l:[[0,0],[.0142,0],[.0142,.165],[.0142,.300],[0,.300]]}],{n:20});S.lathe(H(.610),[{mat:'black',l:[[0,0],[.0168,0],[.0178,.0015],[.0178,.0255],[.0168,.027],[0,.027]]}],{n:20});rod(S,'chrome',ax(.6235,.0175),ax(.6235,.0265),.0045,6);
  {const o=ax(TOP),C=frame(off(o,[1,0,0],-.0240),[1,0,0],N);S.lathe(C,[{mat:'alu',l:[[0,0],[.0175,0],[.0190,.0015],[.0190,.0465],[.0175,.0480],[0,.0480]]}],{n:22});S.lathe(H(.742),[{mat:'alu',l:[[0,0],[.0170,0],[.0182,.0015],[.0182,.024],[0,.026]]}],{n:20});for(const s of[-1,1])S.lathe(frame(off(ax(TOP,s*.013,.0165),STEER.d,-.004),N),[{mat:'black',l:[[0,0],[.0046,0],[.0046,.0050],[0,.0055]]}],{n:8})}
  const e=BAR.map(([x,y,z])=>[x,ax(TOP)[1]+y,ax(TOP)[2]+z]),flip=p=>[-p[0],p[1],p[2]];S.tube('black',bent([flip(e[2]),flip(e[1]),flip(e[0]),e[0],e[1],e[2]],.045,5),.0111,{n:14});
  for(const s of[-1,1]){const d=[s*OUT[0],OUT[1],OUT[2]],g=frame(bar(.2055,s),d);S.lathe(g,[{mat:'rubber',v:[0,.05],l:[[.0105,0],[.0185,0],[.0195,.0015],[.0195,.0045],[.0180,.0060]]},{mat:'rubber',v:[.05,.95],l:[[.0180,.0060],[.0156,.0080],[.0158,.030],[.0162,.060],[.0158,.090],[.0156,.1130]]},{mat:'black',l:[[.0156,.1130],[.0148,.1155],[0,.1160],[0,.1100],[.0105,0]]}],{n:20});
    // what the lever hangs on: a ring round the bar, and an arm that goes forward and down
    const q=perch(s);S.lathe(frame(off(bar(.1755,s),d,-.007),d),[{mat:'black',l:[[.0100,0],[.0155,0],[.0165,.001],[.0165,.013],[.0155,.014],[.0100,.014],[.0100,0]]}],{n:18});S.tube('black',[off(bar(.1755,s),REACH,.012),off(bar(.1735,s),REACH,.026),off(bar(.1690,s),REACH,.036)],t=>mix(.0082,.0070,t),{n:10});rod(S,'chrome',q.end,off(q.end,[s,0,0],.016),.0042,8)}
  function perch(s){return{end:off(bar(.150,s),REACH,.030)}}
  // a bell, on the left
  {const b=bar(.142,-1);S.lathe(frame(off(b,[-OUT[0],OUT[1],OUT[2]],-.004),[-OUT[0],OUT[1],OUT[2]]),[{mat:'black',l:[[.010,0],[.0148,0],[.0148,.008],[.010,.008],[.010,0]]}],{n:14});const z=unit([0,-.30,.95]);rod(S,'black',off(b,z,.010),off(b,z,.022),.0050,8);S.lathe(frame(off(b,z,.019),z),[{mat:'chrome',l:[[0,.0015],[.0195,.0015],[.0205,0],[.0205,.0022],[.0190,.0085],[.0150,.0135],[.0085,.0165],[0,.0175]]}],{n:22})}
  // the front mudguard, its stays, the front brake and its cable
  gutter(S,'guard',A,.2625,58,196,.0290,36);rod(S,'chrome',ax(.258),ax(.275),.0050,8);for(const s of[-1,1]){const g=168*DEG,e=[s*.0285,A[1]+.2525*cos(g),A[2]+.2525*sin(g)];S.tube('chrome',[at(s*.0590,F.y-.006,F.r+.006),[s*.0530,mix(A[1],e[1],.55),mix(A[2],e[2],.55)],e],.0021,{n:6})}
  {const u=unit([0,c[1]-A[1],c[2]-A[2]]),w=[0,u[2],-u[1]],P=brake(S,A,u,w,.2085,.0530,.2840),a=perch(-1);S.tube('cable',through([a.end,off(a.end,[1,0,0],.022),[-.078,a.end[1]+.090,a.end[2]-.012],[-.034,a.end[1]+.150,a.end[2]-.130],[-.022,a.end[1]+.158,a.end[2]-.290],P(-.030,.378,.030),P(-.044,.326,.010),P(-.046,.300,.001),P(-.034,.2840)],7),.0025,{n:7})}
  // ---------- the levers
  S.on('wheel_br');for(const s of[-1,1])S.tube('alu',through([off(bar(.1670,s),REACH,.036),off(bar(.186,s),REACH,.047),off(bar(.225,s),REACH,.0525),off(bar(.268,s),REACH,.0510),off(bar(.296,s),REACH,.0465)],4),t=>mix(.0052,.0040,sst(0,.5,t))+.0016*sst(.94,1,t),{n:9});
  return S.done()};
