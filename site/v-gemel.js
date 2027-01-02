// The Velogemel: a bicycle for the snow, as the postman of Grindelwald had it. Two boards on edge with steel under them, one behind the other, a saddle, a bar. What it is like to ride stands in vehicles.js, how it is built in gemel.js, what it shares with the two that have wheels and a bar in bar.js.
// He sits upright on it with both hands on the bar, his feet up on the batten while it runs, and on the snow as long as it is slow. Into a bend he and it lean as one, as on a bicycle, and the inner foot goes out over the snow. It has no brakes but his boots
// Which bone carries what: deck: the frame. wheel_fr: all that turns with the bar. the other three carry nothing and go with one of the two
import {mix,sst} from './shapes.js';
import {UP,TINTS,shape,at,ax,bar,STEER,REST,SEAT} from './gemel.js';
import {unit,put,go,hold,knees} from './bar.js';export {fell} from './bar.js';
import {xf,rotv,qm,spin,about as turned,arc,between,len} from './motion.js';
import {add,sub,mul,nrm,cross,clamp} from './world.js';
import {shares} from './push.js';
import {mixes as steered,ending} from './v-davos.js';
export {shape,ending};
const {sin,cos,tan,max,min,abs,exp,sign,PI}=Math,DEG=PI/180,AXIS=[0,1,0];
// where it touches the snow: F, R: the middle of each runner
const F=.51,R=-.32,BASE=F-R;
// what the ride asks of it alone. the bones: joints of the four in their order
export const wheels=[at(0,F,.035),STEER.o,at(0,R,.035),ax(.986)],deck={c:[0,-.12,.0],h:[.05,.40,.12]};
export const spots=[[-1,F,'wheel_fr'],[1,F,'wheel_fr'],[-1,R,'deck'],[1,R,'deck']].map(([s,y,on])=>({on,c:at(s*.012,y,.035),r:.035}));
export const shade=[['wheel_fr',.35,.70,.021,.019],['deck',-.56,-.07,.021,.019],['wheel_fr',.42,.72,.070,.032],['deck',-.44,-.02,.105,.045]].map(([on,a,b,z,r])=>({on,a:at(0,a,z),e:at(0,b,z),r}));
// sits: his hips lie on the saddle and stay there, his feet stand wherever they are told to. free: no hand goes down to the road. single: all its parts stand in the middle, seen in a mirror each is still the same one. about: it leans with all of him about the line its runners stand on. lunge: when he strikes he stays in the saddle, dips: and does not go down in his knees for it, as one does who stands
export const sits=true,free=true,single=true,about=0,lunge=.5,dips=0;
// the middle of each grip and which way it points, the left one first
const GX=.205,OUT=unit(sub(bar(GX+.05),bar(GX-.05)));
export const GRIPS=[-1,1].map(s=>({c:bar(GX,s),d:[s*OUT[0],OUT[1],OUT[2]],r:.0162,l:.11}));
// ---------- how it moves. lean: how far it leans into the bend. steer: how far the bar is turned, to the right as seen by him: as much as the bend asks for that he leans into, little at speed, clearly when slow. when the tail comes round (skew) he turns against it
const held=(x,m)=>max(-m,min(m,x));
export const stance=v=>{const lean=v.lean||0,q=max(3.2,v.v||0);return{lean,steer:held(BASE*9.81*tan(lean)/(q*q)/STEER.d[2]+(v.fall?0:(v.life?.bar||0)-(v.skew||0))+SHAKES*(shakes(v)?.s||0),.5)}};
export function mount(fig,Q,{lean,steer}){const b=n=>fig.bone(n),q=spin(AXIS,lean),o=rotv(q,[0,0,UP]),q1=qm(q,spin(STEER.d,-steer)),s1=go(q,o,[0,0,0],STEER.o);
  put(Q,b('deck'),q,[0,0,0],o);put(Q,b('wheel_fr'),q1,STEER.o,s1);put(Q,b('wheel_bl'),q,wheels[2],go(q,o,[0,0,0],wheels[2]));for(const[n,i]of[['wheel_fl',0],['wheel_br',3]])put(Q,b(n),q1,wheels[i],go(q1,s1,STEER.o,wheels[i]))}
// what the ride does to him (held_ in motion.js) is meant for legs that give. in the saddle it goes into his back. pace: how fast he takes himself to be: struck hard by the bank he is slower at once, and yet his feet need a moment to the snow
// dig: the runner ahead of him bites in loose snow (digs.js). how much of it is there, and how it goes in strokes: 0 to 1, no two alike, as snow is
export const rides=(l,feel,g)=>{const t=feel.t,p=feel.pace,d=g.dig||0;feel.pace=p?[t,mix(g.v,p[1],exp(-7*max(0,t-p[0])))]:[t,g.v];const e={...l,pace:feel.pace[1],d:[0,.2*l.d[1],0],hip:[.5*l.hip[0],l.hip[1],l.hip[2]]};if(!d)return e;
  const k=sst(.06,.55,d),s=sin(t*41)+.55*sin(t*67+1),b=max(0,s)/1.55;return{...e,dig:{k,b:b*k,far:d,s:s/1.55*k},body:[l.body[0]+k*(.03+.09*b),l.body[1],l.body[2]],head:[l.head[0]+.10*k*b,l.head[1],l.head[2]]}};
// it shows before it throws him: the runner goes down into the snow in strokes, the bar shakes, the rear gets light and hops, and he with it. SINKS: how deep that runner goes, NODS: how far the rear comes up about it, radians: with every stroke, and for good the nearer he is to going over, SHAKES: how far the bar is jerked to and fro, radians
const SINKS=.050,NODS=[.085,.100],SHAKES=.130,BITES=[0,.62,0],shakes=v=>v.fall?null:v.life?.dig;
const ploughs=(fig,Q,g)=>{const a=NODS[0]*g.b+NODS[1]*g.far*g.far,R=spin([1,0,0],-a),to=[0,BITES[1],-SINKS*(.45*g.k+.55*g.b)];for(const q of Q)turned(q,R,BITES,to)};
// ---------- how he sits on it. foot: its ball to the right and ahead of the middle, where the toes point, how far they are up, and how high over the snow the ball is. where the arms go is only said roughly: his hands are put on the grips at the end (move)
const foot=(x,y,a,up,z)=>[x,y,a,-up,z-UP-.017],base={backL:[0,.10,.142,1.045],backR:[0,-.11,.155,1],roadL:[0,-.45,0,-80],roadR:[0,.45,0,80],bladeL:[0,0],bladeR:[0,0],board:[0,0,0,0],palmL:[0,-.5,-.85],palmR:[0,-.5,-.85],wristL:[0,0,.9],wristR:[0,0,.9]},both=(up,fore)=>({upL:up,upR:up,foreL:fore,foreR:fore});
const LOW=SEAT.z-UP,RX=.113,RZ=REST.z+.009+.040;
const SIT={...base,front:foot(-RX,REST.y,-5,18,RZ),rear:foot(RX,REST.y,5,18,RZ),hips:[0,-.335,LOW+.247],pelvis:[0,4,0],chest:[0,15,0],head:[0,3,0],kneeF:[-.30,.3,1],kneeR:[.30,.3,1],...both([.28,.50,-.82],[-.04,.95,-.30])},
  // small behind the bar: back on the saddle as far as that goes, the back flat, the chin over the bar, the elbows out and low
  TUCK={...SIT,hips:[0,-.420,LOW+.272],pelvis:[0,46,0],chest:[0,70,0],head:[0,12,0],...both([.62,.05,-.78],[-.22,.95,.20])},
  // both heels in the snow ahead of him, as far as his legs are long, and he hangs back on the bar against them
  BRAKE={...SIT,front:foot(-.235,.150,-12,24,.104),rear:foot(.235,.150,12,24,.104),hips:[0,-.375,LOW+.263],pelvis:[0,-10,0],chest:[0,-3,0],head:[0,8,0],kneeF:[-.40,.3,1],kneeR:[.40,.3,1],...both([.24,.72,-.65],[0,.97,-.22])},
  // slow: both feet beside it on the snow, and he helps with them
  SLOW={...SIT,front:foot(-.215,.030,-10,5,.066),rear:foot(.215,.030,10,5,.066),hips:[0,-.335,LOW+.262],pelvis:[0,7,0],chest:[0,19,0]};
// to the right: that foot leaves the batten and goes out ahead low over the snow, ready to catch him, the other one presses down on it. mirrored: the same to the left
const RIGHT={...SIT,rear:foot(.335,.215,14,16,.118),front:foot(-RX,REST.y,-3,14,RZ),hips:[.006,-.340,LOW+.249],pelvis:[2,2,0],chest:[5,14,-3],kneeR:[.55,.2,1]},
  TRIGHT={...TUCK,hips:[.010,-.420,LOW+.276],chest:[3,69,0],kneeR:[.75,.2,1],kneeF:[-.18,.3,1]};
const aside=v=>[-v[0],v[1],-v[2],...v.slice(3)],over=v=>[-v[0],v[1],v[2]],mirrored=p=>({...p,front:aside(p.rear),rear:aside(p.front),kneeF:over(p.kneeR),kneeR:over(p.kneeF),hips:over(p.hips),pelvis:aside(p.pelvis),chest:aside(p.chest),head:aside(p.head)}),LEFT=mirrored(RIGHT),TLEFT=mirrored(TRIGHT);
export const POSES={SIT,TUCK,BRAKE,SLOW,RIGHT,LEFT,TRIGHT,TLEFT};
// in the order of those of the Davoser, whose mixes chooses among them: braking twice, up out of the tuck and braking to a halt, bends sitting and in the tuck. the last one is for when he is slow
const stops=[[0,TUCK],[1.15,TUCK],[2.05,BRAKE],[2.34,BRAKE],[3.26,BRAKE]],still=P=>[[0,P],[5.2,P]];
export const tracks=[stops,stops,[[0,TUCK],[.2,TUCK],[1.1,SIT],[3,SIT],[4.02,BRAKE],[5.1,BRAKE]],still(RIGHT),still(LEFT),still(TRIGHT),still(TLEFT),still(SLOW)];
// FROM: from what lean on he does something for a bend, and how soon all of it: a little one he only leans into. CRAWL: below the first speed his feet are on the snow, from the second on up, m/s
const FROM=[.085,1.25],CRAWL=[3.1,5.0],crawls=v=>v.fall?0:1-sst(...CRAWL,v.life?.pace??v.v??0);
export const mixes=v=>{const l=v.lean||0,s=crawls(v);let m=steered({...v,lean:sign(l)*max(0,abs(l)-FROM[0])*FROM[1]});if(s<=0)return m;let down=0;
  m=m.map(c=>{const k=s*(c.clip===3||c.clip===4?1:c.clip===2?sst(.2,1.1,c.t)*(1-sst(3,4.02,c.t)):0);down+=c.w*k;return{...c,w:c.w*(1-k)}});return[...m,{clip:7,t:1,w:down}].filter(c=>c.w>1e-4)};
// ---------- his feet. those on the batten lean with it. one that is on the snow or low over it stays as high over that as it is without the lean, and flat on it. LOWS: how high the ball of a foot is for the one and for the other, LEAST: lower than that is none
const LOWS=[.085,.215],LEAST=.050;
const treads=(fig,Q,lean)=>{const back=spin(AXIS,-lean);fig.legs.forEach(g=>{const b=g.sole.find(k=>k!==g.ft),B=xf(Q[b],fig.skel.J[b]),z=rotv(back,B)[2],down=1-sst(...LOWS,z),W=xf(Q[g.ft],g.W),up=(z-B[2])*down,to=[W[0],W[1],W[2]+up+max(0,LEAST-B[2]-up)];if(down<=0&&to[2]===W[2])return;const T=spin(AXIS,-lean*down);for(const k of g.sole)turned(Q[k],T,W,to)})};
// his shoulders come no farther from the bar than his arms are long, and no nearer than they fold: his back bends for it, from the waist up, and he looks where he did
const above=fig=>fig.above??=(()=>{const no=new Set([...fig.board,fig.root,fig.back[0][0],fig.back[1][0],...fig.legs.flatMap(g=>[g.th,g.ca,...g.sole])]);return fig.Q.map((_,b)=>b).filter(b=>!no.has(b))})();
const reaches=(fig,Q,grips,ahead,free)=>{const[wb,wj]=fig.back[1],c=xf(Q[wb],wj),S=fig.arms.map(a=>xf(Q[a.up],a.S)),m=mul(add(S[0],S[1]),.5),e=[0,0,0],soft=.05;
  for(let n=0;n<6;n++)fig.arms.forEach((a,i)=>{const p=add(grips[i].G,add(mul(ahead,-.075),[0,0,.035])),d=sub(p,add(S[i],e)),l=len(d),hi=(a.A+a.B)*.965,x=l-hi+soft,y=.215+soft-l,o=(x>0?x-soft*(1-exp(-x/soft)):0)-(y>0?y-soft*(1-exp(-y/soft)):0);if(o)for(let k=0;k<3;k++)e[k]+=d[k]/l*o*.6*(1-free[i])});
  if(len(e)<1e-4)return;const v=sub(m,c),T=arc(nrm(v),nrm(add(v,e))),H=Q[fig.head],q0=[H[0],H[1],H[2],H[3]];for(const b of above(fig))turned(Q[b],T,c,c);const h=xf(H,fig.J.head);turned(H,qm(q0,[H[0],-H[1],-H[2],-H[3]]),h,h)};
// ---------- at the very end of a picture: it where it belongs, his feet and his hands on it, and legs, back and arms so that they reach
export function move(fig,Q,v){const s=stance(v);mount(fig,Q,s);if(v.fall)return;if(shakes(v))ploughs(fig,Q,v.life.dig);treads(fig,Q,s.lean);knees(fig,Q,s.lean);
  const f=Q[fig.bone('wheel_fr')],grips=GRIPS.map(({c,d})=>({G:xf(f,c),D:rotv(f,d)})),ahead=nrm(cross([0,0,1],rotv(f,[1,0,0]))),j=v.life?.jab,free=fig.arms.map((_,i)=>j&&j.q?.arm===i?sst(0,.14,j.t)*(1-sst(.62,1,j.t)):0);
  reaches(fig,Q,grips,ahead,free);fig.arms.forEach((_,i)=>hold(fig,Q,i,1-free[i],grips[i].G,grips[i].D,ahead,[0,0,0],[0,0]))}
// ---------- getting going: both feet go forward beside it, come down ahead of him and push back. push.js keeps the time, legs and back follow (live in motion.js)
export function pushing(fig,Q,K){const w=shares(K),D=Q[fig.deck],x=K.x,y=K.road?mix(.30,-.20,x):mix(-.20,.30,sst(0,1,x)),z=K.road?.062:.062+.13*sin(PI*min(1,x*1.02)),tip=K.road?mix(12,-26,x):mix(-26,12,sst(.1,.8,x));
  fig.legs.forEach((g,i)=>{const o=i?1:-1,b=g.sole.find(k=>k!==g.ft),f=Q[g.ft],B=xf(f,fig.skel.J[b]),q=qm([D[0],D[1],D[2],D[3]],qm(spin([0,0,1],PI-o*8*DEG),spin([1,0,0],-tip*DEG))),T=between([1,0,0,0],qm(q,[f[0],-f[1],-f[2],-f[3]]),w.back),P=xf(D,[o*.222,y,z-UP]),to=B.map((p,k)=>mix(p,P[k],w.back));for(const k of g.sole)turned(Q[k],T,B,to)});
  const rock=K.road?mix(.10,-.06,sst(0,1,x)):mix(-.06,.10,sst(0,1,x));return{...w,arms:0,life:l=>({...l,body:[l.body[0]-w.body*(.03-rock),l.body[1],l.body[2]]})}}
// ---------- how it falls (build_ in body.js): the frame and the fork turn against each other about the line of the hinges. what of it touches the snow, and what of it he does not fall through. kg and turn: estimated part by part, of ash
const P=(y,z,x=0)=>at(x,y,z),HF=/hand|foot/;
export const solid={frame:{kg:5.2,c:P(-.24,.36),turn:[.36,.17,.27]},fork:{kg:2.9,c:P(.44,.42),turn:[.25,.27,.06],axis:STEER,most:.9,bones:['wheel_fl','wheel_fr','wheel_br']},wheels:[],
  knobs:[[1,P(.827,.100),.018,'steel'],[1,P(.342,.022),.018,'steel'],[1,P(.602,.019),.018,'steel'],[0,P(-.595,.022),.018,'steel'],[0,P(-.330,.019),.018,'steel'],[0,P(-.075,.019),.018,'steel'],[0,P(.030,.112),.018,'steel'],[0,P(-.475,.625),.024,'steel'],...[-1,1].flatMap(s=>[[1,bar(.258,s),.0165,'grip'],[0,P(REST.y,REST.z,s*.160),.013,'steel'],[0,P(-.430,.668,s*.070),.014,'grip']]),[0,P(-.215,.655),.018,'grip'],...[[.10,.246],[.10,.615],[.33,.617],[.42,.33],[-.41,.36]].map(p=>[0,P(...p),.024,'grip']),[1,ax(1.010,0,.026),.020,'steel']],
  rods:[[1,ax(.14,0,.026),ax(.98,0,.026),.024,HF],[1,bar(.255,-1),bar(.255,1),.017,HF],[0,P(-.40,.612),P(.27,.618),.027,HF],[0,P(-.43,.225),P(.41,.268),.024,HF],[0,P(-.434,.10),P(-.376,.56),.026,HF],[0,P(-.40,.650,-.05),P(-.40,.650,.05),.022,HF],[0,P(REST.y,REST.z,-.15),P(REST.y,REST.z,.15),.018,HF],[0,P(-.50,.065),P(-.02,.110),.045,HF],[1,P(.372,.060),P(.762,.075),.036,HF]],
  // how it leaves him, from and to: roll: tips over, bar: the fork turns away to that side, yaw, nod: the rear comes up, radians a second. keeps: share of its speed. up, out: m/s
  // over the bar, when the runner ahead of him bites in loose snow (digs.js): what the numbers are stands at start() in body.js
  over:{at:P(.62,0),keeps:[.50,.56],turns:[3.7,4.1],holds:.30,slows:3,rolls:[.1,.4],bar:[.1,.4],grips:[bar(GX,-1),bar(GX)],firm:400,lets:.18},
  // to the side, on ice, in a bend or pushed
  side:{at:P(.05,0),rolls:[1.6,2.4],pushed:.5,ahead:[3.2,3.8],out:[0,.4],bar:[.5,2]},
  kick:{roll:[1.6,3.0],bar:[1,4],yaw:[.3,1.2],nod:[.2,1.0],keeps:[.88,.96],up:[.1,.4],out:[.2,.7]}};
