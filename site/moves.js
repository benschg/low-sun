// The rider's movements, reckoned: folded up in the tuck, up on the board, arms wide, carving to both sides, a slide to each side with a hand on the road. Nothing here is recorded.
// A pose is a set of numbers (below, KEYS): where the hips are, which way hips, chest and head face, where the feet stand on the board, which way each arm goes. Body puts that on the bones: feet stay on the board, knees and elbows bend as far as they have to, a hand that is down lies on the road.
// A movement is a few such poses with the times they are reached at. In between every number runs along a smooth line, and each part of the body has a start of its own: he looks first, then come the hips, then the chest, the arms last.
// clips() writes all of it out as pictures, sixty a second, in the form the stored clips have (turn and place of every bone), so that whoever plays them needs to know nothing of this (main.js, fitting.js). ?moves=own in the address switches them on.
// The joints come from the figure's own file: any figure with bones of these names can move this way. Knows nothing of the graphics card and runs in Node (k2/moves.mjs). What the game asks for is written down in rider/MOVES.md
import {clamp,mix,sst,cross,nrm,sub,add,mul,dot} from './world.js';
import {rotv,xf,qm,arc,spin,hinged,between,part,about,len} from './motion.js';
import {Skeleton} from './skeleton.js';
const {sin,cos,min,max,sqrt,abs,PI}=Math,DEG=PI/180,AX=[1,0,0],AY=[0,1,0],UPW=[0,0,1],inv=q=>[q[0],-q[1],-q[2],-q[3]];
// ---------- the stage: metres and degrees. x to his right, y ahead, z up from the road, 0,0 under the middle of the board. a: which way something points, clockwise from straight ahead
// DECK: where the board's own middle is over the road, GRIP: how high the soles stand over it, PUCK: how high the middle of the slide puck is over the road when it lies flat
export const STAGE={DECK:.118,GRIP:.017,PUCK:.016};
const way=(a,up=0)=>[sin(a*DEG)*cos(up*DEG),cos(a*DEG)*cos(up*DEG),sin(up*DEG)];
// hips, chest or head: which way it faces, how far it is tipped forward, how far over to its own right, degrees
const facing=(a,tip,side)=>qm(spin(UPW,PI-a*DEG),qm(spin(AX,tip*DEG),spin(AY,-side*DEG)));
// ---------- the numbers of a pose
//  board   place of its middle, which way the nose points, how far it is tipped toward the toes
//  front, rear   a foot, seen from the board: where its ball stands (across, along), which way the toes point off the nose, how far the heel is up
//  hips    where they are: right, ahead, over the road. pelvis, chest, head: facing, tipped forward, over to his own right
//  kneeF, kneeR   the way each knee goes (right, ahead, up)
//  for each arm, L and R: up_ the upper arm, fore_ the forearm, palm_ the palm: directions, seen from the chest as it faces, but upright: outward, forward, up. wrist_: bent toward the palm, toward the thumb, and how far the fingers are closed. blade_: the shoulder raised, brought forward
//  road_   how much this hand is on the road, where its puck lies (right, ahead), which way the fingers point. back_: how much it lies on the small of the back, and where, as on a body that stands and faces -y
export class Body{
  // names: the bones in the file's order, joints: those the file names. spots: middle of the four wheels and of the two pucks
  constructor(names,joints,spots){const b=n=>names.indexOf(n);this.names=names;this.b=b;const s=this.skel=new Skeleton(names,joints,Object.fromEntries((spots||[]).slice(0,4).map(q=>[names[q.b],q.c]))),J=this.J=s.J;
    this.legs=[['l','front','kneeF'],['r','rear','kneeR']].map(([k,on,knee])=>({on,knee,th:b('thigh_'+k),ca:b('calf_'+k),ft:b('foot_'+k),ball:b('ball_'+k)})).map(g=>({...g,S:J[g.th],E:J[g.ca],W:J[g.ft],A:len(sub(J[g.ca],J[g.th])),B:len(sub(J[g.ft],J[g.ca]))}));
    this.arms=['l','r'].map((k,i)=>{const at=n=>b(n+'_'+k),j=n=>J[at(n)],W=j('hand'),x=j('index_01'),p=j('pinky_01'),U=k.toUpperCase();
      return{s:i?-1:1,U,cl:at('clavicle'),up:at('upperarm'),ut:at('upperarm_twist'),lo:at('lowerarm'),lt:[[at('lowerarm_twist1'),.46],[at('lowerarm_twist2'),.94]],hand:at('hand'),S:j('upperarm'),E:j('lowerarm'),W,C:j('clavicle'),A:len(sub(j('lowerarm'),j('upperarm'))),B:len(sub(W,j('lowerarm'))),puck:spots?.[4+i]?.c||W,
        along:nrm(sub(mul(add(x,p),.5),W)),palm:mul(nrm(cross(sub(x,W),sub(p,W))),i?1:-1),fingers:[['index',.8],['middle',.95],['ring',1.08],['pinky',1.2]].map(([f,w])=>({w,l:[1,2,3].map(n=>at(f+'_0'+n))})),thumb:[1,2,3].map(n=>at('thumb_0'+n))}});
    this.back=['spine_01','spine_02','spine_03'].map(b)}
  // the bones for one set of numbers: turn and place of each, seven numbers
  pose(p){const{names,b,J}=this,up=this.skel.up,P=new Array(names.length),set=(i,q,at)=>{const r=rotv(q,J[i]);P[i]=[q[0],q[1],q[2],q[3],at[0]-r[0],at[1]-r[1],at[2]-r[2]]},hang=(i,q)=>set(i,q,xf(P[up[i]],J[i]));
    // the board, and the wheels that stay flat on the road under it
    const[bx,by,ba,br]=p.board,yaw=spin(UPW,-ba*DEG),D=qm(yaw,spin(AY,br*DEG)),deck=b('deck');set(deck,D,[bx,by,STAGE.DECK]);
    for(const n of['fl','fr','bl','br']){const i=b('wheel_'+n);if(i>=0){const at=add([bx,by,STAGE.DECK],rotv(yaw,J[i]));P[i]=[...yaw,0,0,0];set(i,yaw,at)}}
    // hips and back
    const H=facing(...p.pelvis),C=facing(...p.chest),N=facing(...p.head),hips=b('pelvis');set(hips,H,p.hips);P[b('Root')]=[...P[hips]];
    this.back.forEach((i,k)=>hang(i,between(H,C,[.30,.66,1][k])));hang(b('neck_01'),between(C,N,.45));hang(b('head'),N);
    // feet on the board, knees where they are told to go
    for(const g of this.legs){const[x,y,a,heel]=p[g.on],q=qm(D,qm(spin(UPW,PI-a*DEG),spin(AX,heel*DEG))),R0=J[g.ball],at=add(P[deck].length?xf(P[deck],[x,y,STAGE.GRIP+R0[2]]):0,[0,0,0]);set(g.ft,q,add(at,rotv(q,sub(g.W,R0))));set(g.ball,qm(q,spin(AX,-min(heel,60)*DEG)),at);
      const S=xf(P[hips],g.S),W=xf(P[g.ft],g.W),v=sub(W,S),l=len(v),n=mul(v,1/l),d=min(l,g.A+g.B-.002),c=clamp((g.A*g.A+d*d-g.B*g.B)/(2*g.A*d),-1,1),u=part(p[g.knee],n),E=add(S,add(mul(n,g.A*c),mul(u,g.A*sqrt(1-c*c)))),n0=nrm(sub(g.W,g.S)),h0=cross(n0,part([0,-1,0],n0)),h=cross(n,u);
      set(g.th,hinged(sub(g.E,g.S),h0,sub(E,S),h),S);set(g.ca,hinged(sub(g.W,g.E),h0,sub(W,E),h),E)}
    // arms
    const f=way(p.chest[0]),rt=[f[1],-f[0],0];for(const a of this.arms){const U=a.U,s=a.s,to=v=>nrm([-s*v[0]*rt[0]+v[1]*f[0],-s*v[0]*rt[1]+v[1]*f[1],v[2]]);let u=to(p['up'+U]),v=to(p['fore'+U]),pn=to(p['palm'+U]);
      // the shoulder blade goes along: up with an arm that is raised, forward and back with it
      const c=rotv(inv(C),u),high=clamp((Math.asin(clamp(c[2],-1,1))/DEG+48)/90,0,1.3),fw=clamp(-c[1],-1,1),[su,sf]=p['blade'+U],Rc=qm(C,qm(spin(UPW,-s*(sf+14*fw)*DEG),spin(AY,-s*(su+24*high)*DEG)));
      set(a.cl,Rc,xf(P[up[a.cl]],a.C));const S=xf(P[a.cl],a.S);let E=add(S,mul(u,a.A)),W=add(E,mul(v,a.B)),q=null;
      const[on,...lay]=p['back'+U],[down,rx,ry,ra]=p['road'+U],[flex,dev,curl]=p['wrist'+U],hand=(v,pn)=>{let al=v,n=part(pn,v);const h=nrm(cross(al,n)),F=spin(h,flex*DEG);al=rotv(F,al);n=rotv(F,n);const T=spin(n,s*dev*DEG);al=rotv(T,al);return hinged(a.along,a.palm,al,n)};
      const bent=(T,k)=>{const W1=add(mul(W,1-k),mul(T,k)),w=sub(W1,S),l=len(w),n=mul(w,1/l),d=clamp(l,abs(a.A-a.B)+.03,a.A+a.B-.004),c=clamp((a.A*a.A+d*d-a.B*a.B)/(2*a.A*d),-1,1),e=part(sub(E,S),n);E=add(S,add(mul(n,a.A*c),mul(e,a.A*sqrt(1-c*c))));W=add(S,mul(n,d))};
      if(on>.001){bent(xf(P[hips],lay),on)}
      if(down>.001){const al=way(ra,-6),Q=hinged(a.along,a.palm,al,[0,0,-1]),T=sub([rx,ry,STAGE.PUCK],rotv(Q,sub(a.puck,a.W)));bent(T,down);q=Q}
      u=nrm(sub(E,S));v=nrm(sub(W,E));const u0=nrm(sub(a.E,a.S)),v0=nrm(sub(a.W,a.E)),h0=nrm(cross(u0,v0)),h=nrm(cross(u,v)),qu=hinged(u0,h0,u,h),ql=hinged(v0,h0,v,h);let qh=hand(v,pn);if(q)qh=between(qh,q,down);
      set(a.up,qu,S);set(a.lo,ql,E);
      // of a turn of the upper arm about itself the shoulder's own flesh takes less than half, and the skin of the forearm goes with the hand, more and more toward the wrist
      set(a.ut,between(qm(arc(nrm(rotv(Rc,u0)),u),Rc),qu,.45),xf(P[a.up],J[a.ut]));
      const X=qm(qh,inv(ql)),tw=2*Math.atan2(X[1]*v[0]+X[2]*v[1]+X[3]*v[2],X[0]),tn=tw-2*PI*Math.round(tw/(2*PI));for(const[i,w]of a.lt)set(i,qm(spin(v,tn*w),ql),xf(P[a.lo],J[i]));set(a.hand,qh,W);
      // the fingers close a little, the outer ones more than the first
      const ax=nrm(cross(a.along,a.palm));for(const{w,l}of a.fingers){let r=[1,0,0,0];l.forEach((i,j)=>{r=qm(r,spin(ax,curl*w*[1.05,1.3,.9][j]));hang(i,qm(qh,r))})}{let r=[1,0,0,0];a.thumb.forEach((i,j)=>{r=qm(r,spin(ax,curl*[.1,.35,.4][j]));hang(i,qm(qh,r))})}}
    for(let i=0;i<P.length;i++)if(!P[i])set(i,P[max(0,up[i])]?.slice(0,4)||[1,0,0,0],up[i]>=0?xf(P[up[i]],J[i]):J[i]);return P}
}
// ---------- the poses
const LOOSE={bladeL:[0,0],bladeR:[0,0],roadL:[0,-.5,0,-60],roadR:[0,.5,0,60],backL:[0,.085,.165,.965],backR:[0,-.085,.165,.965]};
// folded up: the back flat over the front thigh, the rear knee tucked in behind the front one and that heel up, both hands behind him on the small of the back, chin up
const TUCK={...LOOSE,board:[0,0,0,0],front:[.032,.261,34,0],rear:[.046,-.113,51,37],hips:[-.056,-.135,.657],pelvis:[27,30,-5],chest:[10,76,2],head:[0,27,0],kneeF:[.28,1.05,.38],kneeR:[.53,.97,-.26],
  upL:[.42,-.62,.35],foreL:[-.42,-.86,-.1],palmL:[-.2,.1,1],wristL:[-8,0,.35],upR:[.42,-.62,.35],foreR:[-.42,-.86,-.1],palmR:[-.2,.1,1],wristR:[-8,0,.35],backL:[1,.07,.14,1.03],backR:[1,-.1,.149,1.013],bladeR:[-1,0]};
// up on the board: knees soft, the weight between both feet, the arms loose and a little away from him
const STAND={...LOOSE,board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,5],hips:[-.06,-.028,.97],pelvis:[56,8,-2],chest:[38,18,-1],head:[5,9,0],kneeF:[.5,1,0],kneeR:[1,.6,0],
  upL:[.56,.16,-.8],foreL:[.5,.58,-.56],palmL:[-.45,-.25,-.8],wristL:[4,4,.42],upR:[.6,-.22,-.76],foreR:[.56,.36,-.64],palmR:[-.45,-.25,-.8],wristR:[4,4,.42]};
const WIDE={...STAND,hips:[-.031,.015,.986],pelvis:[60,4,-1],chest:[52,3,-1],head:[2,0,0],
  upL:[.95,.02,.06],foreL:[.95,.16,.14],palmL:[.05,.3,-.95],wristL:[-8,0,.22],upR:[.95,-.02,.02],foreR:[.95,.16,.12],palmR:[.05,.3,-.95],wristR:[-8,0,.22],board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,4],kneeF:[.5,1,0],kneeR:[1,.6,0]};
// toes: the board across, nose to the right. the rear knee drops in behind the front one, that heel comes up, he hangs in over his toes with the right hand on the road and looks over the left shoulder down the road
const TOE={...LOOSE,board:[-.055,.215,60,-3],front:[.025,.215,43,27],rear:[.055,-.09,35,58],hips:[-.061,.165,.543],pelvis:[100,29,4],chest:[52,72,46],head:[19,12,30],kneeF:[.32,-.04,.1],kneeR:[1.76,-.13,.11],
  upL:[.86,.1,.28],foreL:[.8,.48,.3],palmL:[.05,.1,-1],wristL:[-10,0,.3],upR:[.3,-.11,-.97],foreR:[.24,.36,-.9],palmR:[-.5,-.5,-.5],wristR:[-40,0,.12],roadR:[1,.471,-.102,102],bladeR:[-1,27]};
// heels: the board across, nose to the left. he sits back behind his heels, low, the left hand on the road behind him, the right arm out ahead
const HEEL={...LOOSE,board:[.132,.288,-64,0],front:[.028,.26,39,0],rear:[.033,-.12,68,0],hips:[.035,-.192,.369],pelvis:[-13,-22,-32],chest:[-8,33,-34],head:[2,12,-4],kneeF:[-.11,.97,.24],kneeR:[.23,1,.25],
  upL:[.32,-.36,-.88],foreL:[.3,.05,-.95],palmL:[-.3,.3,-.8],wristL:[-40,0,.12],upR:[.55,.8,.1],foreR:[.05,.98,.2],palmR:[-.2,.1,-1],wristR:[-8,0,.3],roadL:[1,-.54,-.14,-80],bladeL:[-5,0]};
// ---------- on the way from one to the next
// out of the tuck: the hands leave his back and the chest lifts first, then the legs push, last the chest opens and the arms swing out
const RISE1={...TUCK,backL:[0,.07,.14,1.03],backR:[0,-.1,.149,1.013],rear:[.046,-.114,54,26],hips:[-.08,-.132,.767],pelvis:[36,30,-4],chest:[18,56,0],head:[1,23,0],kneeF:[.33,1,.26],kneeR:[.7,.9,-.15],
  upL:[.66,-.43,-.42],foreL:[.34,.1,-.9],palmL:[-.5,-.1,-.7],wristL:[0,0,.4],upR:[.65,-.47,-.4],foreR:[.36,.06,-.9],palmR:[-.5,-.1,-.7],wristR:[0,0,.4],bladeR:[-1,0],board:[0,0,0,0],front:[.032,.261,34,0]};
const RISE2={...STAND,rear:[.046,-.115,58,15],hips:[-.081,-.077,.887],pelvis:[48,18,-3],chest:[29,35,-1],head:[3,14,0],kneeF:[.42,1,.1],kneeR:[.9,.72,-.05],
  upL:[.68,.01,-.66],foreL:[.52,.52,-.62],palmL:[-.45,-.2,-.8],wristL:[2,2,.42],upR:[.7,-.27,-.62],foreR:[.56,.32,-.68],palmR:[-.45,-.2,-.8],wristR:[2,2,.42],board:[0,0,0,0],front:[.032,.262,34,0]};
// upright he is never quite still: one hand up and the other down, the weight from one foot to the other
const STAND2={...STAND,hips:[-.069,-.018,.964],pelvis:[53,9,1],chest:[34,20,3],
  upL:[.63,.2,-.7],foreL:[.6,.58,-.42],upR:[.53,-.16,-.82],foreR:[.46,.38,-.74],board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,7],head:[5,9,0],kneeF:[.51,.99,0],kneeR:[1,.6,0],palmL:[-.45,-.25,-.8],wristL:[4,4,.42],palmR:[-.45,-.25,-.8],wristR:[4,4,.42]};
const STAND3={...STAND,hips:[-.06,-.019,.971],pelvis:[58,8,-3],chest:[41,18,-2],
  upL:[.52,.13,-.83],foreL:[.46,.54,-.64],upR:[.68,-.23,-.66],foreR:[.64,.36,-.5],board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,5],head:[5,9,0],kneeF:[.51,1,0],kneeR:[1,.6,0],palmL:[-.45,-.25,-.8],wristL:[4,4,.42],palmR:[-.45,-.25,-.8],wristR:[4,4,.42]};
const WIDE2={...WIDE,hips:[-.044,.025,.99],pelvis:[58,6,0],chest:[49,6,2],
  upL:[.94,.06,.16],foreL:[.94,.18,.26],upR:[.95,-.04,-.08],foreR:[.95,.14,0],board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,4],head:[2,0,0],kneeF:[.49,1,0],kneeR:[1,.61,0],palmL:[.05,.3,-.95],wristL:[-8,0,.22],palmR:[.05,.3,-.95],wristR:[-8,0,.22]};
// into the slide to his right: the head turns, hands leave the back, the right one goes down to the road beside the board while the left one swings out; then the weight comes off the wheels and the board goes round under him
const TOE1={...TUCK,backL:[0,.07,.14,1.03],backR:[0,-.1,.149,1.013],board:[0,.02,5,-5],front:[.03,.255,36,5],rear:[.048,-.11,48,42],hips:[-.057,-.07,.655],pelvis:[45,26,3],chest:[30,64,26],head:[12,20,8],kneeF:[.59,.94,.33],kneeR:[.9,.75,-.15],
  upL:[.8,-.3,.1],foreL:[.7,.15,-.45],palmL:[-.2,0,-1],wristL:[-4,0,.35],upR:[.3,-.02,-.92],foreR:[.26,.3,-.92],palmR:[-.5,-.4,-.6],wristR:[-24,0,.2],roadR:[.45,.44,.02,80],bladeR:[-1,0]};
const TOE2={...TOE,board:[-.022,.095,27,-6],front:[.026,.235,40,16],rear:[.043,-.095,47,52],hips:[-.083,.032,.557],pelvis:[64,24,14],chest:[42,71,43],head:[18,15,24],kneeF:[.55,.31,.17],kneeR:[1.4,.53,.02],
  upL:[.86,.02,.36],foreL:[.8,.34,.34],roadR:[1,.468,-.05,91],bladeR:[-8,36],palmL:[.05,.1,-1],wristL:[-10,0,.3],upR:[.3,-.12,-1.05],foreR:[.24,.36,-.9],palmR:[-.5,-.5,-.5],wristR:[-40,0,.12]};
const TOE4={...TOE,hips:[-.073,.166,.548],pelvis:[98,30,6],chest:[52,72,47],head:[17,12,30],
  upL:[.88,-.04,.2],foreL:[.8,.42,.16],bladeR:[-2,28],board:[-.055,.215,60,-3],front:[.025,.215,43,26],rear:[.055,-.09,35,58],kneeF:[.32,-.04,.1],kneeR:[1.76,-.13,.11],palmL:[.05,.1,-1],wristL:[-10,0,.3],upR:[.3,-.11,-.97],foreR:[.24,.36,-.9],palmR:[-.5,-.5,-.5],wristR:[-40,0,.12]};
// and to his left: he sits down behind his heels, the left hand reaches back for the road
const HEEL1={...TUCK,backL:[0,.07,.14,1.03],backR:[0,-.1,.149,1.013],board:[.005,.02,-5,3],front:[.031,.261,35,0],rear:[.043,-.115,54,35],hips:[-.02,-.156,.622],pelvis:[16,25,-14],chest:[-5,55,-16],head:[-4,20,-4],kneeF:[.16,1.02,.38],kneeR:[.59,1,-.05],
  upL:[.4,-.47,-.8],foreL:[.48,.05,-.9],palmL:[-.3,.2,-.8],wristL:[-20,0,.2],upR:[.72,.1,-.3],foreR:[.42,.78,-.2],palmR:[-.2,0,-1],wristR:[-4,0,.35],roadL:[.45,-.46,0,-72],bladeR:[-1,0]};
const HEEL2={...HEEL,board:[.055,.125,-29,2],front:[.038,.26,32,0],rear:[.046,-.126,58,11],hips:[.002,-.215,.442],pelvis:[-3,-4,-25],chest:[-2,48,-36],head:[-2,16,-4],kneeF:[-.12,.96,.25],kneeR:[.17,1.01,.13],
  upL:[.32,-.4,-.91],foreL:[.32,.05,-.94],upR:[.7,.55,.12],foreR:[.24,.95,.22],roadL:[1,-.516,-.043,-73],bladeL:[-15,17],palmL:[-.3,.3,-.8],wristL:[-40,0,.12],palmR:[-.2,.1,-1],wristR:[-8,0,.3]};
const HEEL4={...HEEL,hips:[.036,-.215,.374],pelvis:[-10,-20,-30],chest:[-4,30,-37],
  upR:[.62,.72,0],foreR:[.16,.96,.08],bladeL:[-6,0],board:[.132,.288,-64,0],front:[.028,.26,39,0],rear:[.033,-.12,68,0],head:[2,12,-4],kneeF:[-.11,.97,.24],kneeR:[.23,1,.25],upL:[.3,-.35,-.88],foreL:[.3,.05,-.95],palmL:[-.3,.3,-.8],wristL:[-40,0,.12],palmR:[-.2,.1,-1],wristR:[-8,0,.3]};
// ball of the foot and which way the toes point as he stands upright, front and rear: from there rest.js takes over
export const STANCE=[STAND.front,STAND.rear].map(f=>f.slice(0,3));
export const POSES={TUCK,STAND,WIDE,TOE,HEEL,RISE1,RISE2,STAND2,STAND3,WIDE2,TOE1,TOE2,TOE4,HEEL1,HEEL2,HEEL4};
// ---------- movements
const TUCK2={...TUCK,hips:[-.052,-.130,.663],chest:[9,74,3],head:[1,25,0],pelvis:[27,31,-4]};
// which pose at what second. the times are those of the ride (game.js, Moves): folded up to 1.15, the board goes round to 2.30, holds, lets go from 3.38 and is straight again by 4.1; folded up at 4.75
const idle=[[0,TUCK],[.06,TUCK],[.55,TUCK2],[1.04,TUCK],[1.15,TUCK]],round=(a,b,c,d)=>[...idle,[1.47,a],[1.80,b],[2.34,c],[3.26,d]];
export const TRACKS=[round(TOE1,TOE2,TOE,TOE4),round(HEEL1,HEEL2,HEEL,HEEL4),[[0,TUCK],[.2,TUCK],[.51,RISE1],[.83,RISE2],[1.1,STAND],[1.15,STAND],[1.76,STAND2],[2.42,STAND3],[3,STAND],[3.05,STAND],[4.02,WIDE],[4.56,WIDE2],[5.1,WIDE]]];
// on the way out of a slide he goes back the way he came: which second of the way in belongs to which of the way out. so he can turn back at any moment without a jump
const BACK=[[3.26,3.26],[3.38,2.34],[3.72,1.98],[4.12,1.62],[4.75,1.15],[5.2,1.04]];
// seconds by which a part comes later than the hips
const LATE=n=>n==='head'?-.05:/^(up|fore|palm|wrist|blade)/.test(n)?.045:n==='chest'?.02:0;
// a smooth line through [time, value] that never swings past any of them
const smooth=(X,Y)=>{const n=X.length,h=[],d=[],m=new Array(n).fill(0);for(let i=0;i<n-1;i++){h[i]=X[i+1]-X[i];d[i]=(Y[i+1]-Y[i])/h[i]}for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}
  return t=>{if(t<=X[0])return Y[0];if(t>=X[n-1])return Y[n-1];let i=0;while(t>X[i+1])i++;const s=(t-X[i])/h[i],r=s*s,c=r*s;return(2*c-3*r+1)*Y[i]+(c-2*r+s)*h[i]*m[i]+(3*r-2*c)*Y[i+1]+(c-r)*h[i]*m[i+1]}};
// the numbers of a movement at any second
export function track(keys){const X=keys.map(k=>k[0]),L=Object.keys(keys[0][1]).map(n=>[n,LATE(n),keys[0][1][n].map((_,i)=>smooth(X,keys.map(k=>k[1][n][i])))]);return t=>{const p={};for(const[n,late,f]of L)p[n]=f.map(g=>g(t-late));return p}}
const back_=smooth(BACK.map(k=>k[0]),BACK.map(k=>k[1]));
// all of them written out: 60 pictures a second, NC of each movement, in the order of the stored clips. boneQ: the turns, boneT: the places
export function clips(names,joints,spots,NC=313){const B=new Body(names,joints,spots),n=names.length,Q=new Float32Array(TRACKS.length*NC*n*4),T=new Float32Array(TRACKS.length*NC*n*3);
  TRACKS.forEach((keys,c)=>{const at=track(keys);for(let f=0;f<NC;f++){const t=f/60,P=B.pose(at(c<2&&t>3.26?back_(t):t)),F=(c*NC+f)*n;for(let b=0;b<n;b++){const q=P[b];for(let k=0;k<4;k++)Q[(F+b)*4+k]=q[k];for(let k=0;k<3;k++)T[(F+b)*3+k]=q[4+k]}}});
  return{boneQ:Q,boneT:T}}
