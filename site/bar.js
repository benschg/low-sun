// For whatever has a bar to hold on to (v-trotti.js, v-trike.js): his hands on the grips through everything he does, the arms and knees that follow from that, how he steps off it at the end of a ride, and the pieces such a thing is built of that shapes.js has none for: spoked wheels, mudguards, thin rods. What only one of them has stays in its own file
import {frame,mix,sst,rounded} from './shapes.js';
import {qm,rotv,spin,xf,about as turned,arc,hinged,part,between,len,drift} from './motion.js';import {RUN,FINISH,halfAt,cross,nrm,sub,add,mul,dot,clamp} from './world.js';import {stand as bones,Go} from './rest.js';
const {abs,sin,cos,PI,min,max,hypot,sqrt}=Math,DEG=PI/180,TAU=2*PI;
// a direction of length one. a place k metres on that way
export const unit=a=>{const l=hypot(...a);return a.map(x=>x/l)},off=(p,d,k)=>p.map((x,i)=>x+d[i]*k);
// one bone: turned by q, with the place c (at rest) carried to p
export const put=(Q,b,q,c,p)=>{const r=rotv(q,c),o=Q[b];for(let i=0;i<4;i++)o[i]=q[i];for(let i=0;i<3;i++)o[4+i]=p[i]-r[i]},go=(q,o,c,x)=>{const r=rotv(q,x.map((a,i)=>a-c[i]));return[o[0]+r[0],o[1]+r[1],o[2]+r[2]]};
// ---------- his hands. a hand lies on the bar so that the bar runs across its palm, below the knuckles: BAR_: how far that is from the wrist and out of the palm, SLANT: how far the row of knuckles stands off it. FINGER: how thick one is (radius), TIP: how long its last part
const ACROSS=[.088,.036],SLANT=8*DEG,FINGER=.0092,TIP=.024,THUMB=[[.060,-.046,.022],[.070,-.060,.054],[.097,-.060,.062]];
// on the upper edge of a tailgate the palm lies on top, the fingers go down on the far side of it, and the thumb lies along it: where that edge is, seen from the wrist (EDGE: along the hand, out of the palm, how round), and where the thumb goes
const EDGE=[.062,.054,.010],LIES=[[.052,-.056,.014],[.066,-.082,.022],[.074,-.106,.026]];
export const holds=fig=>fig.holds??=fig.arms.map((a,i)=>{const J=fig.skel.J,k=i?'r':'l',b=n=>fig.bone(n+'_'+k),ax=nrm(cross(a.along,a.palm)),out=mul(ax,a.side),at=([x,y,z])=>add(a.W,add(add(mul(a.along,x),mul(out,y)),mul(a.palm,z))),bar=nrm(add(mul(out,cos(SLANT)),mul(a.along,-sin(SLANT)))),c=at([ACROSS[0],0,ACROSS[1]]),fingers=['index','middle','ring','pinky'].map(n=>{const l=[1,2,3].map(q=>b(n+'_0'+q)),p=l.map(q=>J[q]);return{l,p:[...p,off(p[2],nrm(sub(p[2],p[1])),TIP)]}});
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
export function hold(fig,Q,i,g,G,D,ahead,lever,on,beside=0,behind=0,far=0){const a=fig.arms[i],h=holds(fig)[i],o=i?1:-1,hand=Q[a.hand],S=xf(Q[a.up],a.S),E=xf(Q[a.up],a.E),W=xf(hand,a.W),free=[hand[0],hand[1],hand[2],hand[3]],up=cross(D,ahead)[2]>0?cross(D,ahead):cross(ahead,D),A=a.A,B=a.B;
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
// knees for feet and hips that have been moved: as they were, and in a bend the inner one goes out
export const knees=(fig,Q,lean)=>fig.legs.forEach((g,j)=>{const S=xf(Q[g.th],g.S),E=xf(Q[g.th],g.E),W0=xf(Q[g.ca],g.W),W=xf(Q[g.ft],g.W),v=sub(W,S),n=nrm(v),d=min(len(v),g.A+g.B-.0015),c=clamp((g.A*g.A+d*d-g.B*g.B)/(2*g.A*d),-1,1),o=j?1:-1,u0=part(sub(E,S),n),u=part(add(u0,[o*.75*max(0,o*lean),0,0]),n),E1=add(S,add(mul(n,g.A*c),mul(u,g.A*sqrt(1-c*c)))),h0=nrm(cross(sub(E,S),sub(W0,E))),h1=nrm(cross(sub(E1,S),sub(W,E1)));
    const K0=xf(Q[g.ca],g.E);turned(Q[g.th],hinged(sub(E,S),h0,sub(E1,S),h1),S,S);turned(Q[g.ca],hinged(sub(W0,K0),h0,sub(W,E1),h1),K0,E1)});
// all of him where what he rides on is, now that it stands where it belongs. D0: where its deck was before, under his feet. lean: how far it leans. pull: how firmly he brakes. step: how far his rear foot is away from it, pushing. GRIPS, LEVERS, LEANS: of what he rides on (v-trotti.js tells what they are)
export function seat(fig,Q,v,{D0,lean,pull,step,GRIPS,LEVERS,LEANS}){const L=v.life,D1=Q[fig.deck],inv=[D0[0],-D0[1],-D0[2],-D0[3]],R=qm(D1,inv),F=Q[fig.bone('wheel_fr')],turn=rotv(F,[1,0,0]),q=rotv(D1,[0,1,0]);
  const grips=GRIPS.map(({c,d})=>({G:xf(F,c),D:rotv(F,d)})),ahead=nrm(cross([0,0,1],turn)),jab=L?.jab,rail=L?.rail,free=fig.arms.map((_,i)=>jab&&jab.q?.arm===i?sst(0,.14,jab.t)*(1-sst(.62,1,jab.t)):rail&&rail.k?.arm===i?sst(0,.6,rail.w):0);
  // the soles stay on the footboard as they stood on it
  fig.legs.forEach((g,j)=>{const w=j===1?1-step:1;if(w<=0)return;const A=xf(Q[g.ft],g.W),to=add(rotv(R,sub(A,[D0[4],D0[5],D0[6]])),[D1[4],D1[5],D1[6]]),P=A.map((x,k)=>x+(to[k]-x)*w),r=between([1,0,0,0],R,w);for(const b of g.sole)turned(Q[b],r,A,P)});
  // no farther from the bar than his arms are long, and no nearer than they fold: else all of him above the feet gives way. an arm does so softly, from some centimetres before it is straight or folded: how long it may be follows from how long it would be
  const e=[0,0,0],S=fig.arms.map(a=>xf(Q[a.up],a.S)),hip=fig.legs.map(g=>xf(Q[g.th],g.S)),W=fig.legs.map(g=>xf(Q[g.ft],g.W)),keep=(p,q,lo,hi,k)=>{const d=sub(q,add(p,e)),l=len(d),o=l>hi?l-hi:l<lo?l-lo:0;if(o)for(let i=0;i<3;i++)e[i]+=d[i]/l*o*k},m=.06,grip=grips.map(({G},i)=>{const a=fig.arms[i],p=add(G,add(mul(ahead,-.075),[0,0,.035])),l=len(sub(p,S[i])),hi=(a.A+a.B)*.965,x=l-hi+m,y=.235+m-l;return{p,hi:hi-m*Math.exp(-abs(x)/m),lo:.235+m*Math.exp(-abs(y)/m)}});
  // where his wrist is when that hand lies on the tailgate. what his arm lacks to it, he leans after it, but not while it is still far off
  const far=rail&&rail.k?.arm!==undefined?rail.k.arm:-1,behind=w=>(p=>{const v=sub(p,S[far]);return add(S[far],mul(v,min(1,((fig.arms[far].A+fig.arms[far].B)*.985+LEANS[0]+LEANS[1]*sst(.7,1,w))/len(v))))})(add(sub(rail.p,mul(nrm([(rail.p[0]-S[far][0])*.7,max(.2,rail.p[1]-S[far][1]),-.12]),.050)),[0,0,.040]));
  // w: how much of that hand is there. hold: which hands are not on the bar
  const gives=(w,edge,off_)=>{for(let n=0;n<6;n++){if(far>=0&&w>0)keep(S[far],edge,.3,(fig.arms[far].A+fig.arms[far].B)*.985,1-(1-.995*sst(.5,1,w))**(1/6));fig.arms.forEach((a,i)=>{if(off_[i]<.5)keep(S[i],grip[i].p,grip[i].lo,grip[i].hi,.6)});fig.legs.forEach((g,i)=>keep(hip[i],W[i],.27,(g.A+g.B)*.995,.6))}};
  const edge=far<0?null:behind(rail.w);
  // LEANS[2]: for whoever has a long way between the two. he is worked out holding on and holding the bar with both hands, and goes from the one to the other as evenly as that hand does. while he lets go he keeps the lean he had (rail.k is the hold in tow.js, its clock t stands still from then on): the truck draws away, and he would lean after it until his other shoulder is past the bar
  if(far>=0&&LEANS[2]){gives(1,behind(1),free.map((x,i)=>i===far?1:x));const K=rail.k,a=K.leant?.t===K.t?K.leant.e:[...e];K.leant={t:K.t,e:a};e.fill(0);gives(0,null,free.map((x,i)=>i===far?0:x));for(let i=0;i<3;i++)e[i]+=(a[i]-e[i])*rail.w}else gives(far<0?0:rail.w,edge,free);
  if(len(e)>1e-5)for(let b=0;b<fig.n;b++)if(!fig.board.includes(b)){Q[b][4]+=e[0];Q[b][5]+=e[1];Q[b][6]+=e[2]}
  if(far>=0){const a=fig.arms[far],h=Q[a.hand],W=xf(h,a.W);fig.elbow(Q,a,W.map((x,j)=>x+(edge[j]-x)*rail.w),[h[0],h[1],h[2],h[3]],sub(xf(Q[a.up],a.S),xf(Q[fig.arms[1-far].up],fig.arms[1-far].S)),1)}
  knees(fig,Q,lean);
  const lever=LEVERS.map(({c,pull:way_,far},i)=>rotv(F,sub(off(c,way_,far*pull),GRIPS[i].c)));
  // the first finger lies on the lever all the time, the second one comes to it when he brakes
  fig.arms.forEach((_,i)=>hold(fig,Q,i,1-free[i],grips[i].G,grips[i].D,ahead,lever[i],[1,sst(0,1,pull)],0,far>=0&&i!==far?rail.w:0,i===far?sst(0,.3,rail.w):0))}
// his hands come open as he lets go of it: over so many seconds every finger goes from round the bar to half bent
const LETS=[.05,.40];
export function fell(fig,Q,v){const w=sst(...LETS,v.t-(v.fall.t0??v.t));if(!w)return;const J=fig.skel.J;for(const a of fig.arms){const H=Q[a.hand],q0=[H[0],H[1],H[2],H[3]],ax=nrm(cross(rotv(H,a.along),rotv(H,a.palm))),l=[...a.chains,holds(fig)[a.side<0?1:0].thumb.map(t=>t.b)];l.forEach((c,k)=>{let at=xf(H,J[c[0]]),x=0;c.forEach((b,j)=>{x+=k<4?[.35,.55,.35][j]:0;const o=Q[b],r=between([o[0],o[1],o[2],o[3]],qm(spin(ax,x),q0),w),t=rotv(r,J[b]);for(let i=0;i<4;i++)o[i]=r[i];for(let i=0;i<3;i++)o[4+i]=at[i]-t[i];if(c[j+1]!==undefined)at=xf(o,J[c[j+1]])})})}}
// ---------- the end of a ride (rest.js), for what stands beside him when it is over. he brakes to his place with both hands, takes the foot on the side of the grass down beside it, steps over with the other one and lets go with the far hand. the near one stays on its grip while he turns toward the road and back up it, and so he waits. ending in the file of what he rides on is parks() of its own numbers, metres, seconds, radians and degrees:
// SPACE: how far apart they stop, for each is longer than a board. BOW: how much farther from the edge each stops than the one before, for every metre, so that they see each other. INSIDE: how far inside the edge the first one does. PAST: how far from the middle of one that stands there the others ride past it. SOFT: how hard he brakes if there is room, m/s2, HARD: how hard he would with his levers pulled right through
// TILT: how far it leans toward him, FLOP: how far its bar turns that way. ONTO: how much higher he stands on it than on a board of that height. TREAD: how long the first foot takes down to the road, LIFT: how high it goes up on its way, EARLY: in what part of that time it is as far ahead as it has to be. SINK: how far the knee of the other leg gives meanwhile, as a share of that leg, DOWN: from when to when: the higher he stands the more. GOES: when his hips go over to that side. STEP: how high the other foot goes over it, OVER: in what part of that time it is across, 0: as in any other step. FORE: how much farther back everything is at most where the road rises ahead. BACK: how far his hips are behind the middle as he rolls out
// FIRST, OTHER, AWAY: where the feet go, from the middle of it toward the grass and ahead (y: the left one's, the right one's), and how far the toes point that way: the first one, the other one beside it, and the first one again, away from it. AT: where he then stands, and how far round he has turned
// front, rear, track: how far ahead its wheels touch the road and how far to the side. axle: a bone that belongs to it and is not among those of a board. mount, rolling: how it is put on the bones, and how it stands in a view
// SHOE: how far the drawn sole is below what rest.js calls it
const SHOE=.0155;
export const parks=({SPACE,BOW,INSIDE,PAST,SOFT,HARD,TILT,FLOP,ONTO,TREAD,FIRST,OTHER,AWAY,AT,BACK=.076,LIFT=.050,EARLY=.66,SINK=.11,DOWN=[.1,.7],GOES=[.6,1],STEP=.15,OVER=0,FORE=.25,track=.15,SOLES,SHIFT,GRIPS,LEVERS,front,rear,axle=()=>-1,mount,rolling})=>Rest=>class extends Rest{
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
  stands(){const f=front+SHIFT,b=rear+SHIFT,zf=super.high(0,f)-this.B.z,zb=super.high(0,b)-this.B.z,g=(zf-zb)/(f-b);this.n=nrm([-(super.high(track,.1)-super.high(-track,.1))/(2*track),-g,1]);this.rise=zb-g*b;for(const q of this.feet)if(q.on===1)q.up=ONTO+this.rise}
  // the foot on the side of the grass, while he still stands on it with the other one. standing still he has it on the road
  treads(dt){this.stands();const v=this.v,i=this.M>0?1:0,e=this.M,f=this.feet[i],[x0,y0,a0,p0]=this.at0[i],down=v<.75&&this.S-this.s<.35||v<.2;let q=this.tread=clamp(this.tread+dt*(down?1:-1.4)/(TREAD*this.pace),0,1-.22*sst(.02,.45,v));
    if(!q){Object.assign(f,{x:x0,y:y0,yaw:a0,p:p0,on:1,air:0,up:ONTO+this.rise});return q}
    const x=e*FIRST.x,y=FIRST.y[i]+this.fore,m=sst(0,.66,q),z0=this.B.z+this.Z.up+.010+ONTO+this.slope(x0,y0),z1=this.high(x,y);f.x=mix(x0,x,m);f.y=mix(y0,y,sst(0,EARLY,q));f.yaw=mix(a0,e*FIRST.a,m);f.on=0;f.air=q<1?1:0;f.way=q;f.z=mix(z0,z1,sst(.30,1,q))+LIFT*sin(PI*sst(0,.8,q));f.g=mix(z0-this.Z.up,z1,m);f.n=this.level(x,y);f.p=mix(p0,0,m)+16*sin(PI*sst(0,.8,q));
    if(q===1&&!this.trod){this.trod=1;this.g.events.push(['push',.6,.07])}return q}
  // where the road falls away ahead of him the bar stands farther ahead over it, and so does he
  get fore(){return clamp(-this.slope(0,1),-FORE,.25)}
  // what comes when
  go(){this.In=this.M>0?0:1;this.Ou=1-this.In;const e=this.e=this.M,k=this.pace,i=this.In,f=this.feet[i];this.v_=this.v;this.hit_=1;this.lift=-1;this.c0=99;this.kick=[-3,-2,.5*k];this.lets=[.22*k,.52*k];
    // over the footboard, and then away from it, already turning
    this.steps.push({f:i,t0:.12*k,t1:.68*k,to:[e*OTHER.x,OTHER.y[i]+this.fore,e*OTHER.a],up:STEP,over:OVER},{f:this.Ou,t0:.76*k,t1:1.14*k,to:[e*AWAY.x,AWAY.y+this.fore,AWAY.a*e],up:.065});
    this.load=[[-.1,.6],[.12*k,.95],[.56*k,.93],[.74*k,.06],[1.06*k,.08]];this.turnTo(1.22*k,this.home());this.load=this.load.map(([t,l],i)=>i<5?[t,l]:[t,.5+(l-.5)*.7])}   // small steps, and he does not sway over the bar with them
  // over a wide deck the foot goes across first and comes down only beyond the edge, or it would come down through it. it leaves the deck as that lies, not level, or its heel would drop into it
  walk(){const s=OVER&&this.steps.find(s=>s.over&&this.q>=s.t0);if(s&&!s.from)this.feet[s.f].n=this.n;super.walk();if(!s||s.done)return;const f=this.feet[s.f],x=(this.q-s.t0)/(s.t1-s.t0),k=min(1,x/OVER),e=k*k*k*(10-15*k+6*k*k);f.x=mix(s.from[0],s.to[0],e);f.y=mix(s.from[1],s.to[1],e);f.z=mix(s.from[3]+this.slope(f.x,f.y)-this.slope(s.from[0],s.from[1]),s.z1,sst(.5,1,x))+STEP*sin(PI*sst(0,.94,x))}
  home(){return{x:this.e*AT.x,y:AT.y+this.fore,a:-this.e*(AT.a+5*this.own(6))}}
  get has(){return this.Ou}
  // no more weight from one leg to the other than that hand goes along with
  wait(dt){super.wait(dt);this.shift*=.6}
  get turns(){return this.e>0?[-8,40]:[-40,8]}
  get tip(){return 0}get grip(){return 0}get held(){return 0}
  hold(){}
  // up the road he looks over the shoulder that is toward it, however he stands just then
  gaze(){const g=super.gaze(),h=this.c.h.x,e=this.e;if(this.phase==='off'&&this.q>.62*this.pace){let d=(g.a-h)%360;if(d*e>40)d-=360*e;g.a=h+clamp(d,-120,120)}return g}
  // how far it leans while he steps off it and stands beside it
  leans(dt,off){this.tilts.to(this.M*TILT*(off?1:sst(.2,1,this.tread))+(off?.007*drift(this.t*.31,72):0),7,dt)}
  body(dt){const e=this.M,t=this.t,off=!this.rolls;this.leans(dt,off);this.flops.to(off?e*FLOP*sst(.3,1.6,this.q)+.03*drift(t*.23,73):0,5,dt);if(off){super.body(dt);return}
    const c=this.c,f=this.feet,q=this.treads(dt),N=f[e>0?1:0],F=f[e>0?0:1],to=(n,x,w)=>c[n].to(x,w,dt),b=this.hard.x,over=sst(0,.45,q)*(1-sst(.6,1,q)),on=sst(.6,1,q),look=sst(0,.3,q);
    this.w=clamp(this.w+(this.v<max(2.7,this.dec*1.05)?dt/.8:-dt/.4),0,1);
    to('hx',.7*F.x*over+mix(F.x,N.x,.55)*sst(...GOES,q),9);to('hy',mix(-BACK-.10*b+.8*this.fore,mix(F.y,N.y,.55)-.075,on),8);to('fx',.014+SINK*sst(...DOWN,q)*(1-on),10);to('h',mix(8,4,on),7);to('hp',8+6*b,8);to('hr',0,7);to('c',2*(1-on),6.5);to('cp',12+8*b+4*over,7);to('cr',0,6);
    to('n',e*20*look,7);to('np',4+22*look,7);to('nr',0,6);this.arm.forEach(a=>[-34,18,50].forEach((x,j)=>a[j].to(x,6,dt)));const o=[1,1];o[e>0?1:0]=max(1-sst(0,.2,q),sst(.75,1,q));this.height(dt,o)}
  get heard(){return Object.create(super.heard,{brakes:{value:this.pull_.x}})}
  view(){return this.shown={...super.view(),brakes:this.pull_.x}}
  // no farther from the bar than that arm is long, how: how firmly each hand has it: else all of him above the feet gives way
  comes(fig,Q,at,how){const e=[0,0,0],keep=(p,q,hi,k)=>{const d=sub(q,add(p,e)),l=len(d);if(l>hi)for(let i=0;i<3;i++)e[i]+=d[i]/l*(l-hi)*k},S=fig.arms.map(a=>xf(Q[a.up],a.S)),H=fig.legs.map(g=>xf(Q[g.th],g.S)),W=fig.legs.map(g=>xf(Q[g.ft],g.W));for(let n=0;n<6;n++){fig.arms.forEach((a,i)=>{if(how[i]>0)keep(S[i],at[i],(a.A+a.B)*.965,.7*how[i])});fig.legs.forEach((g,i)=>keep(H[i],W[i],(g.A+g.B)*.995,.6))}
    if(len(e)<1e-5)return;for(let b=0;b<fig.n;b++)if(!fig.board.includes(b)&&b!==axle(fig)){Q[b][4]+=e[0];Q[b][5]+=e[1];Q[b][6]+=e[2]}knees(fig,Q,0)}
  // on the bones: he as any other, then the scooter where it stands, and his hands on it
  lay(fig,Q,R){bones(fig,Q,R);const v=R.shown,o=R.root(),r=R.road,M=R.M,w=sst(0,1,R.w),n=R.n,up=[0,0,1],y=[0,1,0],T=v=>[dot(v,o.r)*M,dot(v,o.f),v[2]],s=rolling(v),tip=Math.atan2(n[0],n[2]),turn=between(hinged(y,up,T(r.f),T(r.up)),hinged(y,up,nrm([0,n[2],-n[1]]),n),w),d0=T(sub(r.P,o.P)),d1=[-R.c.hx.x,-R.c.hy.x,R.B.z+R.rise-o.P[2]],k=TILT?abs(R.tilts.x)/TILT:0;
    s.lean=mix(s.lean,R.tilts.x-tip*min(1,k),w);s.steer+=R.flops.x;mount(fig,Q,s,SHIFT);for(const b of[...['deck','wheel_fl','wheel_fr','wheel_bl','wheel_br'].map(n=>fig.bone(n)),axle(fig)])if(b>=0)turned(Q[b],turn,[0,0,0],d0.map((x,i)=>mix(x,d1[i],w)));
    const F=Q[fig.bone('wheel_fr')],ahead=nrm(cross(up,rotv(F,[1,0,0]))),near=R.rolls?0:sst(0,.5,R.q);
    const G=GRIPS.map(({c})=>xf(F,c)),how=[0,1].map(i=>R.rolls||i===R.Ou?1:1-sst(...R.lets,R.q));R.comes(fig,Q,G.map(p=>add(p,add(mul(ahead,-.075),[0,0,.035]))),how.map((g,i)=>g*(i===R.Ou||R.rolls?1:0)));
    how.forEach((g,i)=>{if(g>0)hold(fig,Q,i,g,G[i],rotv(F,GRIPS[i].d),ahead,rotv(F,sub(off(LEVERS[i].c,LEVERS[i].pull,LEVERS[i].far*s.pull),GRIPS[i].c)),[1,sst(0,1,s.pull)],i===R.Ou?near:0)});return Q}
};
// ---------- pieces that shapes.js has none for
// a smooth way through some places
export const through=(P,k=7)=>{const o=[],g=i=>P[max(0,min(P.length-1,i))];for(let i=0;i<P.length-1;i++)for(let j=0;j<k;j++){const t=j/k,[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];o.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)))}o.push(P.at(-1));return o};
// a mudguard: bent plate round a wheel from angle a to angle b (degrees from straight ahead, upward), r: how far out its middle is, w: half as wide. it hangs down a little to both sides, and its ends are drawn in to an edge
export const gutter=(S,mat,c,r,a,b,w,n=34,m=8,sag=.011,t=.0011)=>S.body(()=>S.sheet(mat,n+3,2*(m+1)+1,(i,j)=>{const k=min(max(i-1,0),n),end=i===0||i===n+2,q=j%(2*m+2),o=q<=m,x=mix(-1,1,(o?q:2*m+1-q)/m),v=k/n,g=mix(a,b,v)*DEG,round=1-.30*(max(0,1-min(v,1-v)*n/2.2))**2,rr=r-sag*x*x+(end?0:o?t:-t);return[[c[0]+x*w*round,c[1]+rr*cos(g),c[2]+rr*sin(g)],.5+.5*x*round,v]}));
// a wheel turned about its own axis, in k equal parts, so that the picture of its tread goes round k times. open: the last stretch of l only closes it on the inside, and the picture ends before that, or its middle would not be the middle of the tread. where two parts meet their points are made one, or each part would have an edge there in the light
export const hoop=(S,W,mat,l,n,k,open=0)=>S.body(()=>{const s=[0],from=S.n,at=new Map();for(let i=1;i<l.length;i++)s.push(s[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const end=s.at(open?-2:-1);for(let q=0;q<k;q++)S.sheet(mat,n/k+1,l.length,(i,j)=>{const t=(q+i*k/n)/k*TAU,[r,x]=l[j];return[W.at([r*cos(t),r*sin(t),x]),i*k/n,open?min(1,s[j]/end):s[j]/end]});for(let i=from;i<S.n;i++){const p=[0,1,2].map(c=>Math.round(S.P[i*3+c]*2e5)).join();if(at.has(p))S.S[i]=at.get(p);else at.set(p,S.S[i]=i)}});
export const rod=(S,mat,a,b,r,n=6)=>S.lathe(frame(a,b.map((x,i)=>x-a[i])),[{mat,l:[[0,0],[r,0],[r,hypot(...b.map((x,i)=>x-a[i]))],[0,hypot(...b.map((x,i)=>x-a[i]))]]}],{n});
export const disc=(S,mat,c,z,r,h,n=16)=>S.lathe(frame(c,z),[{mat,l:[[0,0],[r,0],[r,h*.7],[r*.9,h],[0,h]]}],{n});
// ---------- a whole wheel, c: its middle. rim: how far out the outer edge of the rim is, bed: where the spokes end. spokes cross each other, every other one goes to the other side of the hub. T: how thick the tyre is (radius), wide: how much wider the rim is than that of the Trottinett, hub: what the hub is made of, glass: with two reflectors between the spokes, open: as in hoop
export const wheel=(S,c,{r,rim,bed,n,sides,T=.0245,wide=1,hub:barrel='alu',glass=1,open=0})=>{const W=frame(c,[1,0,0],[0,1,0]),m=r-T,tyre=[];for(let i=0;i<=16;i++){const a=mix(-150,150,i/16)*DEG;tyre.push([m+T*cos(a),T*sin(a)*(1-.05*cos(a))])}
  hoop(S,W,'tyre',[...tyre,tyre[0]],sides,8,open);
  hoop(S,W,'rim',[[rim,-.0132],[rim-.0025,-.0140],[bed+.0045,-.0135],[bed+.0010,-.0105],[bed,-.0045],[bed,.0045],[bed+.0010,.0105],[bed+.0045,.0135],[rim-.0025,.0140],[rim,.0132],[rim-.0045,.0105],[rim-.0045,-.0105],[rim,-.0132]].map(([a,b])=>[a,b*wide]),sides,8);
  // the hub: a barrel with two flanges
  const half=[[.0165,.0205],[.0245,.0225],[.0255,.0238],[.0255,.0258],[.0245,.0270],[.0150,.0278],[.0125,.0330],[.0118,.0430]],hub=[...half.map(([a,b])=>[a,-b]).reverse(),[.0140,-.012],[.0136,0],[.0140,.012],...half];S.lathe(W,[{mat:barrel,l:[[0,-.0430],hub[0]]},{mat:barrel,l:hub},{mat:barrel,l:[hub.at(-1),[0,.0430]]}],{n:20});
  const P=(a,q,x)=>W.at([q*cos(a),q*sin(a),x]);for(let i=0;i<n;i++){const s=i%2?1:-1,a=(i+.5)/n*TAU,w=((i>>1)%2?1:-1)*TAU*.145;S.lathe(frame(P(a+w,.0222,s*.0255),P(a,bed+.002,s*.0030).map((x,k)=>x-P(a+w,.0222,s*.0255)[k])),[{mat:'spoke',l:(l=>[[0,0],[.0011,0],[.0011,l],[0,l]])(hypot(...P(a,bed+.002,s*.0030).map((x,k)=>x-P(a+w,.0222,s*.0255)[k])))}],{n:4})}
  rod(S,'dark',P(0,bed+.001,0),P(0,bed-.026,0),.0030,8);rod(S,'chrome',P(0,bed+.001,0),P(0,bed-.004,0),.0048,6);
  if(glass)for(const a of[PI*.52,PI*1.48]){const q=mix(.0255,bed,.62),o=P(a,q,-.0045),t=P(a+PI/2,1,0).map((x,k)=>x-c[k]);S.plate(frame(o,[1,0,0],t),rounded(.026,.0085,.004,3),.009,{mat:'amber'})}
  S.lathe(W,[{mat:'veil',l:[[.030,-.0003],[bed-.001,-.0003]]},{mat:'veil',v:[1,1],l:[[bed-.001,-.0003],[bed-.001,.0003]]},{mat:'veil',v:[1,0],l:[[bed-.001,.0003],[.030,.0003]]},{mat:'veil',v:[0,0],l:[[.030,.0003],[.030,-.0003]]}],{n:40})};
