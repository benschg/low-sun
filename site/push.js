// How a rider gets going with one foot, the way skaters do it. He turns to look down the road, the front foot swivels to point ahead on the middle of the board and takes all his weight, and that knee bends until the other foot reaches the road beside the board.
// It comes down a little ahead of him and stays where it is on the road while he rolls past it, the heel comes up, the toes push off far behind him, the leg swings out and through beside the board and comes down again. After the last one it steps back onto the tail, and only then the front foot and the hips turn sideways again.
// Push keeps the time, pushing() puts it on the bones: a whole pose of its own, laid over the pose he rides in bone by bone, each from its own joint, so that every part of him goes over and comes back in its own time.
import {clamp,mix,sst,cross,nrm,sub,add,mul} from './world.js';
import {xf,rotv,qm,about,spin,hinged,between,part,arc,len} from './motion.js';
const {sin,cos,min,max,sqrt,atan2,floor,PI}=Math,DEG=PI/180,UPW=[0,0,1],AX=[1,0,0],AY=[0,1,0],back_=q=>[q[0],-q[1],-q[2],-q[3]];
// SWEEP: how far he rolls past the foot while it is on the road, m. IN, OUT, QUIT: seconds from the board to the first step, from the last one back onto the board, and the same in a hurry. FROM: stepping off joins the swing here, PASS: stepping back on leaves it here
const SWEEP=.77,IN=.54,OUT=.62,QUIT=.34,FROM=.42,PASS=.60;
// the leg swings a little faster the faster he goes. the foot goes back as fast as the road does, but no faster than a leg can
const swing=v=>mix(.70,.57,sst(3,8.5,v)),roll=v=>clamp(v,2.4,7.6);
export class Push{
  constructor(){this.mode='';this.road=this.down=false;this.x=this.i=this.o=0;this.c=.2;this.s=.65}
  // dt later. wants: he'd like to go faster. calm: nothing else keeps his feet busy. ready: he stands up straight enough. rush: his foot has to be back at once. sweep: how far he rolls past it each time. gives back how much of a push that was, 1 over a whole one. down: the foot has just met the road
  step(dt,v,wants,calm,ready,rush=!calm,sweep=SWEEP){let got=0;this.down=false;
    const land=()=>{this.road=this.down=true;this.x=0;this.c=sweep/roll(v);this.s=swing(v)},go=t=>{while(t>1e-9){const rate=this.road?roll(v)/sweep:1/this.s,a=this.x,d=min(t,(1-a)/rate);this.x=a+d*rate;t-=d;if(this.road)got+=sst(0,1,this.x)-sst(0,1,a);if(this.x>1-1e-9){if(this.road){this.road=false;this.x=0;if(!wants||!calm)return}else land()}}};
    if(!this.mode){if(!(wants&&ready))return 0;Object.assign(this,{mode:'in',i:0,o:0,x:FROM,road:false,s:swing(v),c:sweep/roll(v)})}
    if(this.mode==='in'){this.i=min(1,this.i+dt/IN);this.x=mix(FROM,1,this.i);if(!calm||!wants&&this.i<.6)this.mode='out';else if(this.i>=1){this.mode='go';land()}}
    else if(this.mode==='go'){go(dt);if(!calm||!wants&&!this.road&&this.x<.5)this.mode='out'}
    else{this.o+=dt/(rush?QUIT:OUT);if(this.i<1){const l=max(0,1-this.o/.22)**2;this.i=min(.999,this.i+dt/IN*l);this.x=max(this.x,mix(FROM,1,this.i))}if(this.road)go(dt);else this.x=max(this.x,min(PASS,this.x+dt/this.s));if(this.o>=1)this.mode=''}
    return got}
  // seconds from one push to the next
  get beat(){return this.c+this.s}
  // for Figure
  get now(){const{road,x,c,s,i,o}=this;return this.mode?{road,x,c,s,i,o}:null}}
// how much of him is in the push: the front foot turns first, then the hips and the other foot leaves. on the way back that foot is on the board before the front one turns. high: how much of it is as high as it would be beside the board, and no longer as high as on it
export const shares=({i,o},{ON}=SKATE)=>({front:sst(0,.46,i)*(1-sst(.58,.96,o)),back:sst(.20,.74,i)*(1-sst(ON[0],ON[1],o)),high:sst(.36,.88,i)*(1-sst(.03,.46,o)),body:sst(.02,.74,i)*(1-sst(.24,.97,o)),arms:sst(.04,.82,i)*(1-sst(.14,.97,o))});
// one push from the moment the foot comes down to the next time it does. the knots: it comes down, he has rolled half past it, the toes leave the road, the leg is out behind him, it passes the board, it reaches out ahead. metres, degrees
const BODY={
  z:    [.905,.886,.874,.914,.986,.962],   // the hips over the road: down on the bent front leg while he pushes, up on it while the other one swings
  y:    [-.075,-.035,.062,.024,-.028,-.062], // ahead of the ankle that carries him: they are thrown forward as the leg stretches
  x:    [.058,.064,.056,.034,.020,.040],   // to the side of the foot that pushes
  tip:  [20,24,28,24,13,16],               // hips tipped forward
  drop: [6,5,3,1,-2,3],                    // and down on that side
  tilt: [1,1,0,-3,-4,-1],                  // the chest over to the side of the foot that pushes
  bow:  [34,40,43,38,25,28],               // how far the chest leans forward
  // from here on it swings as a pendulum does, evenly over the whole of it however short the foot is on the road
  hip:  [12,2,-14,-15,0,12],               // that side of the hips forward
  turn: [-15,-3,15,17,1,-13],              // the shoulders against the hips
  arm:  [-48,-16,34,46,6,-42],             // the arm on that side forward, it goes against the leg
  far:  [46,14,-38,-50,-4,40],             // and the other one with it
  bend: [62,68,84,90,72,60],bendf:[88,76,60,62,74,86], // their elbows
  wide: [18,16,13,13,15,18],widef:[13,14,18,19,16,13]};
const STRICT=/^(z|y|x|tip|drop|tilt|bow)$/,EVEN=[0,.12,.28,.44,.66,.88];
// the foot that pushes: heel up. it lands flat, stays so until he has rolled half past it and leaves the road with the toes
const PITCH=[-6,0,0,60,78,44,6,-10],WHEN=[[0,0],[.15,0],[.45,0],[1,0],[1,.20],[1,.46],[1,.72],[1,.90]];
const HIPS=11,CHEST=7,TOES=10,FRONT=22;    // which way he faces while he pushes, off the way ahead towards the side of the foot that pushes, and how far that foot and the one on the board point there
const AHEAD=.285,BESIDE=.222,LIFT=.165;
// all of that together. somebody on another vehicle pushes otherwise (its file in site/, `pushing`): what is different there he gives along. ON: when that foot comes back onto the board, as shares of the way out of it. stays: 1 where the foot that carries him stands right for it already
const SKATE={BODY,PITCH,HIPS,CHEST,TOES,FRONT,AHEAD,BESIDE,LIFT,SWEEP,ON:[.15,.68],stays:0};
const SOLE=.0201,HEEL=.191; // where the ball of the foot comes down, ahead of the ankle that carries him and beside the middle of the board, how high it swings; the ball over the sole at rest, and how far behind it the heel is
// a smooth line through knots that comes round again after T
const curve=(at,p,T,t)=>{const n=at.length;let i=n-1;while(i>0&&t<at[i])i--;const u=j=>at[(j+n)%n]+T*floor(j/n),q=j=>p[(j+n)%n],m=j=>{const a=u(j)-u(j-1),b=u(j+1)-u(j);return((q(j)-q(j-1))/a*b+(q(j+1)-q(j))/b*a)/(a+b)},h=u(i+1)-u(i),s=(t-u(i))/h,r=s*s,c=r*s;return(2*c-3*r+1)*q(i)+(c-2*r+s)*h*m(i)+(3*r-2*c)*q(i+1)+(c-r)*h*m(i+1)};
// where the ball of that foot is, seen from the ankle that carries him and the middle of the board: ahead, to the side, over the road; and how far the heel is up
export const stepAt=({road,x,c,s},{PITCH,AHEAD,BESIDE,LIFT,SWEEP}=SKATE)=>{const T=c+s,t=road?x*c:c+x*s,pitch=curve(WHEN.map(([a,b])=>a*c+b*s),PITCH,T,t)*DEG,bend=clamp(pitch,0,46*DEG),low=max(SOLE,SOLE*cos(pitch)-HEEL*sin(pitch),SOLE*cos(pitch-bend)+.065*sin(pitch-bend));
  if(road)return{y:AHEAD-SWEEP*x,x:BESIDE,z:low,pitch,bend};
  // it leaves the road nearly as fast as the road goes back, is caught by the leg and comes forward; before it comes down it is on its way back again
  const up=sst(0,.30,x)*(x>.5?1-((x-.5)/.5)**2:1),fast=min(SWEEP/c,5.5)*s,out=(x,k)=>k*fast*x*Math.exp(-x/.14);
  return{y:mix(AHEAD-SWEEP,AHEAD,sst(0,1,x))-out(x,.80)+out(1-x,.62),x:BESIDE-.022*sin(PI*min(1,x/.62)),z:low+LIFT*up,pitch,bend:bend*(1-sst(0,.35,x))}};
// lays that over the pose Q he rides in. K: Push.now, lean: how far he leans into the bend, high: how high a point of his is over the road
export function pushing(fig,Q,K,lean,high,how){how={...SKATE,...how};const{BODY,HIPS,CHEST,TOES,FRONT,stays}=how;const w=shares(K,how);if(max(w.front,w.back,w.body,w.arms)<.002)return w;
  const{skel:{J,up,order},legs,arms}=fig,[hips,...spine]=fig.back.map(q=>q[0]),old=Q.map(q=>[...q]),N=fig.n,P=new Array(N),
    A=legs.map(g=>xf(Q[g.ft],g.W)),b=A[0][1]<A[1][1]?0:1,f=1-b,side=b?1:-1,mid=Q[fig.deck][4],face=(a,q)=>qm(spin(UPW,PI-side*a*DEG),q),set=(b,q,at)=>{const r=rotv(q,J[b]);P[b]=[q[0],q[1],q[2],q[3],at[0]-r[0],at[1]-r[1],at[2]-r[2]]};
  const T=K.c+K.s,t=K.road?K.x*K.c:K.c+K.x*K.s,at=[0,K.c/2,K.c,K.c+.22*K.s,K.c+.54*K.s,K.c+.82*K.s],even=EVEN.map(x=>x*T),k={};for(const n in BODY)k[n]=curve(STRICT.test(n)?at:even,BODY[n],T,t);
  // the front foot: from where it stands to the middle line of the board, a little behind the front trucks, and round on its sole
  const d=rotv(Q[legs[f].ft],[0,-1,0]),was=atan2(d[0],d[1]),to=side*FRONT*DEG,sole=(p,a,k)=>[p[0]+sin(a)*.055*k,p[1]+cos(a)*.055*k,p[2]],M0=sole(A[f],was,1),M1=stays?M0:[mid,A[b][1]+(M0[1]-A[b][1])*.84,A[f][2]],stand=sole(M1,to,-1),
    now=stays?was:mix(was,to,w.front),F=sole(M0.map((x,i)=>mix(x,M1[i],w.front)),now,-1);if(!stays)F[2]+=.014*sin(PI*w.front);
  // the other one, on the road or in the air
  const S=stepAt(K,how),L=.6*lean,out=max(0,side*sin(L))*.40,Rf=face(TOES,spin(AX,S.pitch*(K.road?1:mix(1,w.high,sst(0,.25,K.x))))),g=legs[b],ball=g.sole.find(i=>i!==g.ft),B=[mid+side*(S.x+out),stand[1]+S.y,S.z];if(high)B[2]-=high([B[0],B[1],0]);
  const G=add(B,rotv(Rf,sub(g.W,J[ball])));
  // the pose itself, from the hips up
  const tip=(p,q)=>{const c=cos(L),s=sin(L),h=p[2]-fig.pv;return[[p[0]*c+h*s,p[1],-p[0]*s+h*c+fig.pv],qm(spin(AY,L),q)]},level=q=>qm(spin(AY,L),q);
  {const[p,q]=tip([mid+side*k.x,stand[1]+k.y,k.z+stand[2]-.19],face(HIPS-k.hip,qm(spin(AX,k.tip*DEG),spin(AY,-side*k.drop*DEG))));set(hips,q,p)}
  const chest=level(face(CHEST-k.turn,qm(spin(AX,k.bow*DEG),spin(AY,-side*k.tilt*DEG)))),look=face(0,spin(AX,(6+.2*(k.bow-30))*DEG));spine.forEach((b,i)=>set(b,between(P[hips],chest,(i+1)/3),xf(P[up[b]],J[b])));set(fig.neck,between(chest,look,.5),xf(P[up[fig.neck]],J[fig.neck]));set(fig.head,look,xf(P[fig.neck],J[fig.head]));
  arms.forEach((a,i)=>{const own=i===b,s=a.side,sw=(own?k.arm:k.far)*DEG,wide=(own?k.wide:k.widef)*DEG,e=(own?k.bend:k.bendf)*DEG,R=level(face(CHEST-k.turn*.6,[1,0,0,0])),u=[s*sin(wide),-sin(sw)*cos(wide),-cos(sw)*cos(wide)],v=part([-s*.30,-1,0],u),l=add(mul(u,cos(e)),mul(v,sin(e))),h=cross(u,v),u0=nrm(sub(a.E,a.S)),l0=nrm(sub(a.W,a.E)),h0=nrm(cross(u0,l0));
    set(a.cl,P[up[a.cl]].slice(0,4),xf(P[up[a.cl]],J[a.cl]));set(a.up,qm(R,hinged(u0,h0,u,h)),xf(P[a.cl],J[a.up]));set(a.lo,qm(R,hinged(l0,h0,l,h)),xf(P[a.up],J[a.lo]))});
  legs.forEach((g,j)=>{const a=(HIPS-k.hip)*.5+(j===b?TOES:FRONT)*.5,S=xf(P[hips],g.S),W=j===b?G:stand,v=sub(W,S),n=nrm(v),D=min(len(v),g.A+g.B-.002),c=clamp((g.A*g.A+D*D-g.B*g.B)/(2*g.A*D),-1,1),u=part([side*sin(a*DEG),cos(a*DEG),0],n),E=add(S,add(mul(n,g.A*c),mul(u,g.A*sqrt(1-c*c)))),n0=nrm(sub(g.W,g.S)),h0=cross(n0,part([0,-1,0],n0)),h=cross(n,u);
    set(g.th,hinged(sub(g.E,g.S),h0,sub(E,S),h),S);set(g.ca,hinged(sub(g.W,g.E),h0,sub(W,E),h),E)});
  // over the pose he rides in
  const share=new Array(N).fill(0);for(const b of[hips,...spine,fig.neck,fig.head,legs[f].th,legs[f].ca])share[b]=w.body;for(const b of[g.th,g.ca])share[b]=w.back;for(const a of arms)for(const b of[a.cl,a.up,a.lo])share[b]=w.arms;
  const put=(b,q,at)=>{const r=rotv(q,J[b]),o=Q[b];o[0]=q[0];o[1]=q[1];o[2]=q[2];o[3]=q[3];o[4]=at[0]-r[0];o[5]=at[1]-r[1];o[6]=at[2]-r[2]};
  {const p=xf(old[hips],J[hips]),q=xf(P[hips],J[hips]);put(hips,between(old[hips],P[hips],w.body),p.map((x,i)=>mix(x,q[i],w.body)));
    const R=qm(Q[hips],back_(old[hips]));about(Q[fig.root],R,p,xf(Q[hips],J[hips]))}
  for(const b of order){const p=up[b];if(p<0||b===hips||fig.board.includes(b))continue;const l=qm(back_(old[p]),old[b]);put(b,qm(Q[p],share[b]?between(l,qm(back_(P[p]),P[b]),share[b]):l),add(xf(Q[p],J[b]),mul(sub(xf(old[b],J[b]),xf(old[p],J[b])),1-w.body)))}
  {const R=spin(UPW,was-now);for(const b of legs[f].sole)about(Q[b],R,A[f],F)}
  {const e=w.back,W=A[b].map((x,i)=>mix(x,G[i],i<2?e:w.high));W[2]+=.055*sin(PI*e);const q=between(old[g.ft],Rf,e),l=qm(back_(old[g.ft]),old[ball]);put(g.ft,q,W);put(ball,qm(q,between(l,spin(AX,-S.bend),e)),xf(Q[g.ft],J[ball]))}
  // hips and feet are where they are, the knees bend to suit
  legs.forEach((g,j)=>{const S=xf(Q[g.th],g.S),E=xf(Q[g.th],g.E),W=xf(Q[g.ft],g.W),v=sub(W,S),n=nrm(v),D=min(len(v),g.A+g.B-.0015),c=clamp((g.A*g.A+D*D-g.B*g.B)/(2*g.A*D),-1,1),u=part(sub(E,S),n),E1=add(S,add(mul(n,g.A*c),mul(u,g.A*sqrt(1-c*c))));
    about(Q[g.th],arc(nrm(sub(E,S)),nrm(sub(E1,S))),S,S);const K0=xf(Q[g.ca],g.E),W0=xf(Q[g.ca],g.W);about(Q[g.ca],arc(nrm(sub(W0,K0)),nrm(sub(W,E1))),K0,E1)});
  return w}
