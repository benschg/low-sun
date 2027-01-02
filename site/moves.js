// The rider's movements, reckoned: folded up in the tuck, up on the board, arms wide, carving to both sides, a slide to each side with a hand on the road. Nothing here is recorded.
// A pose is a set of numbers (below, KEYS): where the hips are, which way hips, chest and head face, where the feet stand on the board, which way each arm goes. Body puts that on the bones: feet stay on the board, knees and elbows bend as far as they have to, a hand that is down lies on the road.
// A movement is a few such poses with the times they are reached at. In between every number runs along a smooth line, and each part of the body has a start of its own: he looks first, then come the hips, then the chest, the arms last.
// clips() writes all of it out as pictures, sixty a second, as the turn and place of every bone, so that whoever plays them needs to know nothing of this (main.js, fitting.js).
// The joints come from the figure's own file: any figure with bones of these names can move this way. Knows nothing of the graphics card and runs in Node (k2/moves.mjs). What the game asks for is written down in rider/MOVES.md
import {clamp,mix,sst,cross,nrm,sub,add,mul,dot} from './world.js';
import {rotv,xf,qm,arc,spin,hinged,between,part,about,len,Figure,MOVES} from './motion.js';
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
  // on: what he rides on, if it is not the longboard (here in vehicles.js)
  constructor(names,joints,spots,on){const b=n=>names.indexOf(n);this.names=names;this.b=b;this.on=on?.size||null;const s=this.skel=new Skeleton(names,joints,Object.fromEntries((spots||[]).slice(0,4).map(q=>[names[q.b],q.c]))),J=this.J=s.J;
    this.legs=[['l','front','kneeF'],['r','rear','kneeR']].map(([k,on,knee])=>({on,knee,th:b('thigh_'+k),ca:b('calf_'+k),ft:b('foot_'+k),ball:b('ball_'+k)})).map(g=>({...g,S:J[g.th],E:J[g.ca],W:J[g.ft],A:len(sub(J[g.ca],J[g.th])),B:len(sub(J[g.ft],J[g.ca]))}));
    this.arms=['l','r'].map((k,i)=>{const at=n=>b(n+'_'+k),j=n=>J[at(n)],W=j('hand'),x=j('index_01'),p=j('pinky_01'),U=k.toUpperCase();
      return{s:i?-1:1,U,cl:at('clavicle'),up:at('upperarm'),ut:at('upperarm_twist'),lo:at('lowerarm'),lt:[[at('lowerarm_twist1'),.46],[at('lowerarm_twist2'),.94]],hand:at('hand'),S:j('upperarm'),E:j('lowerarm'),W,C:j('clavicle'),A:len(sub(j('lowerarm'),j('upperarm'))),B:len(sub(W,j('lowerarm'))),puck:spots?.[4+i]?.c||W,
        along:nrm(sub(mul(add(x,p),.5),W)),palm:mul(nrm(cross(sub(x,W),sub(p,W))),i?1:-1),fingers:[['index',.8],['middle',.95],['ring',1.08],['pinky',1.2]].map(([f,w])=>({w,l:[1,2,3].map(n=>at(f+'_0'+n))})),thumb:[1,2,3].map(n=>at('thumb_0'+n))}});
    this.back=['spine_01','spine_02','spine_03'].map(b)}
  // on the way from pose to pose the hand that lies on the road may be too far for the arm: how far the hips have to go after it
  short(p){const h=p.hips;for(let i=0;i<4;i++){const P=this.pose(p),a=this.arms.find(a=>p['road'+a.U][0]>.97);if(!a)break;const[,x,y]=p['road'+a.U],k=xf(P[a.hand],a.puck),d=[x-k[0],y-k[1],STAGE.PUCK-k[2]];if(len(d)<.003)break;p.hips=add(p.hips,d)}const o=sub(p.hips,h);p.hips=h;return o}
  // the bones for one set of numbers: turn and place of each, seven numbers
  pose(p){const{names,b,J}=this,up=this.skel.up,P=new Array(names.length),set=(i,q,at)=>{const r=rotv(q,J[i]);P[i]=[q[0],q[1],q[2],q[3],at[0]-r[0],at[1]-r[1],at[2]-r[2]]},hang=(i,q)=>set(i,q,xf(P[up[i]],J[i]));
    // the board, and the wheels that stay flat on the road under it
    // on another deck his feet stay where they are, and what is lower or higher under them he goes along with
    const O=this.on,high=O?O.up:STAGE.DECK,[,,ba,br]=p.board,yaw=spin(UPW,-ba*DEG),D=qm(yaw,spin(AY,br*DEG)),deck=b('deck'),[bx,by]=O?add([p.board[0],p.board[1],0],rotv(yaw,[0,O.shift,0])):p.board;set(deck,D,[bx,by,high]);
    for(const n of['fl','fr','bl','br']){const i=b('wheel_'+n);if(i>=0){const at=add([bx,by,high],rotv(yaw,J[i]));P[i]=[...yaw,0,0,0];set(i,yaw,at)}}
    // hips and back
    const H=facing(...p.pelvis),C=facing(...p.chest),N=facing(...p.head),hips=b('pelvis');set(hips,H,O?add(p.hips,[0,0,O.up-STAGE.DECK]):p.hips);P[b('Root')]=[...P[hips]];
    this.back.forEach((i,k)=>hang(i,between(H,C,[.26,.55,1][k])));hang(b('neck_01'),between(C,N,.45));hang(b('head'),N);
    // feet on the board, knees where they are told to go. low: a fifth number, for one who sits: so far over the deck his foot is, beside it in the snow or up at the horns. heel: below 0 his toes are up
    for(const g of this.legs){const[x,y0,a,heel,low=0]=p[g.on],y=O?y0-O.shift:y0,q=qm(D,qm(spin(UPW,PI-a*DEG),spin(AX,heel*DEG))),R0=J[g.ball],at=add(P[deck].length?xf(P[deck],[x,y,STAGE.GRIP+low+R0[2]]):0,[0,0,0]);set(g.ft,q,add(at,rotv(q,sub(g.W,R0))));set(g.ball,qm(q,spin(AX,-clamp(heel,0,60)*DEG)),at);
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
// how many pictures each movement has
export const NC=313;
// ---------- builds
// how thick he is, in metres, written as the figures' files write it (rider.json, slim.json, heavy.json: measures). belly, waist and chest: height, half width, half depth, where the middle lies front to back. thigh, upper arm: radius. a figure's file can bring its own (rig)
export const BUILDS={strong:{belly:[.96,.162,.105,-.052],waist:[1.11,.141,.096,-.054],chest:[1.29,.210,.123,-.043],thigh:.086,upperarm:.081},
  slim:{belly:[.96,.136,.094,-.048],waist:[1.08,.110,.077,-.056],chest:[1.29,.157,.109,-.034],thigh:.072,upperarm:.052},
  heavy:{belly:[.96,.221,.210,-.106],waist:[1.15,.189,.176,-.084],chest:[1.24,.214,.148,-.046],thigh:.107,upperarm:.087}};
// how quickly a build follows what the ride does to it: only how it looks, not how it rides
const PACE={strong:1,slim:1.12,heavy:.84};export const pace=g=>PACE[MOVES.build[g.no??(g.alone?1:0)]||g.build?.key]??1;
// what a build has more than the strong one: how much farther belly and chest stand out ahead of him, how much wider he is to a side, thigh and upper arm
// how stout he is, 0 to 1: nothing of what is made for a stout one touches the others
const stoutly=e=>clamp((e.belly-.02)/.06,0,1);
// how near the middle of his belly may come to the middle of a thigh: his flesh gives by nearly three quarters of what the belly stands out farther than the strong one's (limits.mjs lets through the same)
const stop=e=>.1415-.22*e.belly+e.thigh;
const ahead=q=>q[2]-q[3],behind=q=>q[2]+q[3],extra=(m,s=BUILDS.strong)=>({belly:max(ahead(m.waist),ahead(m.belly))-max(ahead(s.waist),ahead(s.belly)),chest:ahead(m.chest)-ahead(s.chest),wide:m.waist[1]-s.waist[1],rear:behind(m.waist)-behind(s.waist),thigh:m.thigh-s.thigh,arm:m.upperarm-s.upperarm});
// a key pose for somebody thicker or thinner. a little by rule: a thin one folds deeper in the tuck, the hands lie on his back wherever that is, the arms hang clear of his sides and go along when the chest comes up. the rest is looked for (least): belly and chest get room over the thighs, by hips that sit higher, a back that comes up or leans, knees that open, whichever takes least, and no joint goes too far for it. room and joints are counted from what the strong one has in the same pose (was). thirteen numbers: hips right, ahead, up (centimetres), hips and chest tipped, to the side, turned (degrees), knees (degrees), the hand on the road right and ahead (centimetres)
const DEEP=.6,SIDE=.6,TAILOR=[.3,.3,.25,.10,.14,.12,.12,.28,.24,.04,.03,.35,.35];
const tailored=(B,fig,p00,e)=>{const w=stoutly(e),fat=w&&STOUT.get(p00),p0=fat?Object.fromEntries(Object.keys(p00).map(k=>[k,p00[k].map((x,i)=>mix(x,(fat[k]||p00[k])[i],w))])):p00,thin=p0.roadL[0]+p0.roadR[0]>.4?0:Math.min(0,e.belly),fold=clamp((.92-p0.hips[2])/.30,0,1),o=max(0,e.belly)*.5+e.chest*.4+e.wide,out=(u,on)=>[u[0]+(on?0:1.6*o*(u[2]<0?1:.3)),u[1],u[2]],back=q=>[q[0],q[1],q[2]+mix(.35*e.belly,e.rear,w),q[3]],turn=(k,a)=>{const c=cos(a*DEG),s=sin(a*DEG);return[k[0]*c+k[1]*s,k[1]*c-k[0]*s,k[2]]},f=frames(fig),road=p0.roadL[0]>.4?'roadL':p0.roadR[0]>.4?'roadR':'',arm=fig.arms[road==='roadL'?0:1],lb=[0,1].map(i=>B.b('calf_'+'lr'[i]));
  const c0=p0.chest[0]*DEG,arms=a=>{const q=spin([-cos(c0),sin(c0),0],(road?.15:.8)*a*DEG),o={};for(const k of['L','R'])if(p0['road'+k][0]<.4)for(const n of['up','fore'])o[n+k]=rotv(q,p[n+k]);return o};
  const p={...p0,hips:add(p0.hips,[0,0,1.6*thin*fold]),backL:back(p0.backL),backR:back(p0.backR),upL:out(p0.upL,p0.roadL[0]>.4),upR:out(p0.upR,p0.roadR[0]>.4)},put=v=>({...p,hips:add(p.hips,[v[0]*.01,v[1]*.01,v[2]*.01]),pelvis:[p.pelvis[0]+v[5],p.pelvis[1]+v[3],p.pelvis[2]+v[4]],chest:[p.chest[0]+v[8],p.chest[1]+v[6],p.chest[2]+v[7]],...arms(v[6]),kneeF:turn(p.kneeF,-v[9]),kneeR:turn(p.kneeR,v[10]),...(road?{[road]:[p[road][0],p[road][1]+v[11]*.01,p[road][2]+v[12]*.01,p[road][3]]}:{})});
  const rests=(q,e)=>{const{ra,rc,h}=room(e,road?1:0),P=B.pose(q),hip=qm(P[f.pel],f.t),bel=qm(P[f.bel],f.t),r=[];fig.legs.forEach((g,i)=>{const S=xf(P[g.th],g.S),K=xf(P[g.th],g.E),W=xf(P[g.ft],g.W),l=len(sub(W,S)),n=nrm(sub(W,S)),h1=cross(n,part(sub(K,S),n)),T=add(S,mul(sub(K,S),.2));r.push(...far(bent(hip,qaxes(sub(S,K),h1)),LIM.hip[i]),...far(bent(qaxes(sub(K,W),h1),qm(P[g.ft],f.t)),LIM.ankle),over((.270-l)*100),over((l-(g.A+g.B)*.99)*100));
      r.push(2*over((ra-near(xf(P[f.bel],[-h,-.005-.5*e.belly,1.13]),xf(P[f.bel],[h,-.005-.5*e.belly,1.13]),T,K)[2])*100),over((rc-near(xf(P[f.che],[-h,-.04-.4*e.chest,1.30]),xf(P[f.che],[h,-.04-.4*e.chest,1.30]),T,K)[2])*100))});
    r.push(...far(bent(hip,bel),LIM.waist),...far(bent(bel,qm(P[f.che],f.t)),LIM.back));return[r,P]},[was,P0]=rests(p00,NONE),K0=road&&add(xf(P0[arm.hand],arm.puck),[p0[road][1]-p00[road][1],p0[road][2]-p00[road][2],0]);
  const deep=w&&p0.backL[0]>.9?w:0,nk=B.b('neck_01'),neck=P=>xf(P[nk],B.J[nk]),N0=neck(P0);
  const at=v=>{const q=put(v),[r0,P]=rests(q,e),r=r0.map((x,i)=>max(0,x-was[i]));if(deep){const l=[-1,1].map(o=>xf(P[f.bel],belly_(e,o*.065)));const N=sub(neck(P),N0);r.push(deep*DEEP*N[2]*100,deep*SIDE*N[0]*100);fig.legs.forEach(g=>r.push(2.2*deep*press(e,...l,xf(P[g.th],g.S),xf(P[g.th],g.E))))}if(road){const k=xf(P[arm.hand],arm.puck),w=100*q[road][0];r.push(w*(k[0]-K0[0]-v[11]*.01),w*(k[1]-K0[1]-v[12]*.01),w*(k[2]-K0[2]))}for(let i=0;i<13;i++)r.push(TAILOR[i]*v[i]);return{r}};
  return put(least(at,13,14,8).v)};
// how much room belly and chest need over a thigh, from the middle of one to the middle of the other, and how wide the belly is to both sides. low: a hand is on the road. folded up in the tuck he is pressed together more than that
const room=(e,low)=>{const w=stoutly(e);return{ra:mix(mix(.134,.15,low)+mix(.50,.34,low)*e.belly+mix(.55,.85,low)*e.thigh,stop(e)-mix(.053,.007,low),w),rc:.165+mix(.5,mix(.1,.5,low),w)*e.chest+mix(1,mix(.1,1,low),w)*e.thigh,h:e.belly>.005?.065:.03}};
// everything one rider needs to move: his figure and his movements. file: names of the bones, joints, and for each build, if it has any, joints and measures of its own
// on: what he rides on (here in vehicles.js), or nothing for the longboard: its wheels are where the longboard's are not. spots, deck: where its wheels and the hand pucks are, and the box of its deck, for dust, falls and the soft shade (main.js, light.js). a vehicle whose wheels are no four small ones says itself where it touches the road (spots) and what shades it (shade)
export function rig(file,spots,build='strong',on=null){const own=file.builds?.[build],joints=own?.joints||file.joints,m=extra({...BUILDS[build],...own?.measures},{...BUILDS.strong,...file.builds?.strong?.measures}),at=on?[...on.wheels.map((c,i)=>({c,b:spots[i].b,r:on.size.r})),...spots.slice(4)]:own?.spots||spots,fig=new Figure(file.bones,joints,at,on);fig.more=m;return{fig,joints,spots:on?.spots?[...on.spots.map(q=>({...q,b:file.bones.indexOf(q.on)})),...spots.slice(4)]:at,deck:on?.deck,shade:on?.shade?.map(q=>({...q,b:file.bones.indexOf(q.on)})),...clips(file.bones,joints,at,m,on)}}
// ---------- the poses
const LOOSE={bladeL:[0,0],bladeR:[0,0],roadL:[0,-.5,0,-60],roadR:[0,.5,0,60],backL:[0,.085,.165,.965],backR:[0,-.085,.165,.965]};
// folded up: the back flat over the front thigh, the rear knee tucked in behind the front one and that heel up, both hands behind him on the small of the back, chin up
const TUCK={...LOOSE,board:[0,0,0,0],front:[.031,.258,24,0],rear:[.046,-.112,32,45],hips:[-.036,-.130,.655],pelvis:[6,34,11],chest:[11,95,3],head:[0,49,0],kneeF:[-.03,1,.48],kneeR:[.28,.94,-.62],
  upL:[.42,-.62,.35],foreL:[-.42,-.86,-.1],palmL:[-.2,.1,1],wristL:[-14,0,.25],upR:[.42,-.62,.35],foreR:[-.42,-.86,-.1],palmR:[-.2,.1,1],wristR:[-14,0,.25],backL:[1,.10,.142,1.045],backR:[1,-.11,.155,1],bladeR:[-1,0]};
// up on the board: knees soft, the weight between both feet, the arms loose and a little away from him
const STAND={...LOOSE,board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,5],hips:[-.06,-.028,.97],pelvis:[56,8,-2],chest:[38,18,-1],head:[5,9,0],kneeF:[.5,1,0],kneeR:[1,.6,0],
  upL:[.70,.24,-.66],foreL:[.62,.66,-.26],palmL:[-.45,-.25,-.8],wristL:[4,4,.42],upR:[.72,-.34,-.62],foreR:[.72,.34,-.42],palmR:[-.45,-.25,-.8],wristR:[4,4,.42]};
const WIDE={...STAND,hips:[-.031,.015,.986],pelvis:[60,4,-1],chest:[52,3,-1],head:[2,0,0],
  upL:[.95,.02,.06],foreL:[.95,.16,.14],palmL:[.05,.3,-.95],wristL:[-8,0,.22],upR:[.95,-.02,.02],foreR:[.95,.16,.12],palmR:[.05,.3,-.95],wristR:[-8,0,.22],board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,4],kneeF:[.5,1,0],kneeR:[1,.6,0]};
// toes: the board across, nose to the right. the rear knee drops in behind the front one, that heel comes up, he hangs in over his toes with the right hand on the road and looks over the left shoulder down the road
const TOE={...LOOSE,board:[-.055,.215,60,-3],front:[.025,.215,43,27],rear:[.055,-.09,35,58],hips:[-.061,.165,.543],pelvis:[100,29,4],chest:[52,72,46],head:[19,12,30],kneeF:[.32,-.04,.1],kneeR:[1.76,-.13,.11],
  upL:[.86,.1,.28],foreL:[.68,.64,.24],palmL:[.05,.1,-1],wristL:[-10,0,.3],upR:[.3,-.11,-.97],foreR:[.24,.36,-.9],palmR:[-.5,-.5,-.5],wristR:[-40,0,.12],roadR:[1,.471,-.102,102],bladeR:[-1,27]};
// heels: the board across, nose to the left. he sits back behind his heels, low, the left hand on the road behind him, the right arm out ahead
const HEEL={...LOOSE,board:[.132,.288,-64,0],front:[.028,.26,39,0],rear:[.033,-.12,68,0],hips:[.035,-.192,.369],pelvis:[-13,-22,-32],chest:[-8,33,-34],head:[2,12,-4],kneeF:[-.11,.97,.24],kneeR:[.23,1,.25],
  upL:[.32,-.36,-.88],foreL:[.3,.05,-.95],palmL:[-.3,.3,-.8],wristL:[-40,0,.12],upR:[.55,.8,.1],foreR:[.05,.98,.2],palmR:[-.2,.1,-1],wristR:[-8,0,.3],roadL:[1,-.54,-.14,-80],bladeL:[-5,0]};
// ---------- on the way from one to the next
// out of the tuck: the hands leave his back and the chest lifts first, then the legs push, last the chest opens and the arms swing out
const RISE1={...TUCK,backL:[0,.10,.142,1.045],backR:[0,-.11,.155,1],rear:[.046,-.114,54,26],hips:[-.08,-.132,.767],pelvis:[36,30,-4],chest:[18,56,0],head:[1,23,0],kneeF:[.33,1,.26],kneeR:[.7,.9,-.15],
  upL:[.66,-.43,-.42],foreL:[.34,.1,-.9],palmL:[-.5,-.1,-.7],wristL:[0,0,.4],upR:[.65,-.47,-.4],foreR:[.36,.06,-.9],palmR:[-.5,-.1,-.7],wristR:[0,0,.4],bladeR:[-1,0],board:[0,0,0,0],front:[.032,.261,34,0]};
const RISE2={...STAND,rear:[.046,-.115,58,15],hips:[-.081,-.077,.887],pelvis:[48,18,-3],chest:[29,35,-1],head:[3,14,0],kneeF:[.42,1,.1],kneeR:[.9,.72,-.05],
  upL:[.74,.06,-.60],foreL:[.60,.58,-.44],palmL:[-.45,-.2,-.8],wristL:[2,2,.42],upR:[.76,-.34,-.54],foreR:[.66,.32,-.54],palmR:[-.45,-.2,-.8],wristR:[2,2,.42],board:[0,0,0,0],front:[.032,.262,34,0]};
// upright he is never quite still: one hand up and the other down, the weight from one foot to the other
const STAND2={...STAND,hips:[-.069,-.018,.964],pelvis:[53,9,1],chest:[34,20,3],
  upL:[.78,.26,-.52],foreL:[.70,.64,-.10],upR:[.64,-.30,-.72],foreR:[.62,.42,-.54],board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,7],head:[5,9,0],kneeF:[.51,.99,0],kneeR:[1,.6,0],palmL:[-.45,-.25,-.8],wristL:[4,4,.42],palmR:[-.45,-.25,-.8],wristR:[4,4,.42]};
const STAND3={...STAND,hips:[-.06,-.019,.971],pelvis:[58,8,-3],chest:[41,18,-2],
  upL:[.64,.18,-.74],foreL:[.56,.66,-.38],upR:[.78,-.36,-.50],foreR:[.80,.30,-.28],board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,5],head:[5,9,0],kneeF:[.51,1,0],kneeR:[1,.6,0],palmL:[-.45,-.25,-.8],wristL:[4,4,.42],palmR:[-.45,-.25,-.8],wristR:[4,4,.42]};
const WIDE2={...WIDE,hips:[-.044,.025,.99],pelvis:[58,6,0],chest:[49,6,2],
  upL:[.94,.06,.16],foreL:[.94,.18,.26],upR:[.95,-.04,-.08],foreR:[.95,.14,0],board:[0,0,0,0],front:[.032,.262,34,0],rear:[.046,-.115,60,4],head:[2,0,0],kneeF:[.49,1,0],kneeR:[1,.61,0],palmL:[.05,.3,-.95],wristL:[-8,0,.22],palmR:[.05,.3,-.95],wristR:[-8,0,.22]};
// into the slide to his right: the head turns, hands leave the back, the right one goes down to the road beside the board while the left one swings out; then the weight comes off the wheels and the board goes round under him
const TOE1={...TUCK,backL:[0,.10,.142,1.045],backR:[0,-.11,.155,1],board:[0,.02,5,-5],front:[.03,.255,36,5],rear:[.048,-.11,48,44],hips:[-.069,-.075,.615],pelvis:[41,26,3],chest:[30,64,26],head:[12,20,8],kneeF:[.59,.94,.33],kneeR:[.9,.75,-.15],
  upL:[.8,-.3,.1],foreL:[.7,.15,-.45],palmL:[-.2,0,-1],wristL:[-4,0,.35],upR:[.3,-.02,-.92],foreR:[.26,.3,-.92],palmR:[-.5,-.4,-.6],wristR:[-24,0,.2],roadR:[.45,.44,.02,80],bladeR:[-1,0]};
const TOE2={...TOE,board:[-.022,.095,27,-6],front:[.026,.235,40,16],rear:[.043,-.095,47,52],hips:[-.083,.032,.557],pelvis:[64,24,14],chest:[42,71,43],head:[18,15,24],kneeF:[.55,.31,.17],kneeR:[1.4,.53,.02],
  upL:[.86,.02,.36],foreL:[.74,.50,.32],roadR:[1,.468,-.05,91],bladeR:[-8,36],palmL:[.05,.1,-1],wristL:[-10,0,.3],upR:[.3,-.12,-1.05],foreR:[.24,.36,-.9],palmR:[-.5,-.5,-.5],wristR:[-40,0,.12]};
const TOE4={...TOE,hips:[-.073,.166,.548],pelvis:[98,30,6],chest:[52,72,47],head:[17,12,30],
  upL:[.88,-.04,.2],foreL:[.69,.63,.14],bladeR:[-2,28],board:[-.055,.215,60,-3],front:[.025,.215,43,26],rear:[.055,-.09,35,58],kneeF:[.32,-.04,.1],kneeR:[1.76,-.13,.11],palmL:[.05,.1,-1],wristL:[-10,0,.3],upR:[.3,-.11,-.97],foreR:[.24,.36,-.9],palmR:[-.5,-.5,-.5],wristR:[-40,0,.12]};
// and to his left: he sits down behind his heels, the left hand reaches back for the road
const HEEL1={...TUCK,backL:[0,.10,.142,1.045],backR:[0,-.11,.155,1],board:[.005,.02,-5,3],front:[.031,.261,35,0],rear:[.043,-.115,52,35],hips:[-.02,-.16,.609],pelvis:[16,23,-14],chest:[-5,55,-16],head:[-4,20,-4],kneeF:[.16,1.02,.38],kneeR:[.59,1,-.05],
  upL:[.4,-.47,-.8],foreL:[.48,.05,-.9],palmL:[-.3,.2,-.8],wristL:[-20,0,.2],upR:[.90,-.24,-.12],foreR:[.84,.30,-.26],palmR:[-.4,-.05,-.8],wristR:[-2,0,.38],roadL:[.45,-.46,0,-72],bladeR:[-1,0]};
const HEEL2={...HEEL,board:[.055,.125,-29,2],front:[.038,.26,32,0],rear:[.046,-.126,58,11],hips:[-.013,-.215,.446],pelvis:[-3,-5,-25],chest:[-2,46,-36],head:[-2,16,-4],kneeF:[-.12,.96,.33],kneeR:[.17,1.01,.13],
  upL:[.32,-.4,-.91],foreL:[.32,.05,-.94],upR:[.85,.36,.02],foreR:[.42,.88,.12],roadL:[1,-.514,-.043,-73],bladeL:[-20,22],palmL:[-.3,.3,-.8],wristL:[-40,0,.12],palmR:[-.2,.1,-1],wristR:[-8,0,.3]};
const HEEL4={...HEEL,hips:[.036,-.215,.374],pelvis:[-10,-20,-30],chest:[-4,30,-37],
  upR:[.62,.72,0],foreR:[.16,.96,.08],bladeL:[-6,0],board:[.132,.288,-64,0],front:[.028,.26,39,0],rear:[.033,-.12,68,0],head:[2,12,-4],kneeF:[-.11,.97,.24],kneeR:[.23,1,.25],upL:[.3,-.35,-.88],foreL:[.3,.05,-.95],palmL:[-.3,.3,-.8],wristL:[-40,0,.12],palmR:[-.2,.1,-1],wristR:[-8,0,.3]};
// ---------- a stout man
// he gets as low as the others another way: the belly goes between the thighs, for that the rear knee opens to his right and the front one a little to his left, the hips stay farther back, and the belly gives way where it lies on the thighs. what he does otherwise than the pose of that name; the more belly, the more of it (tailored)
const TUCK_={hips:[-.03,-.13,.668],pelvis:[20,27.5,8.5],chest:[18,80.5,4.5],head:[-4,50,-6],kneeF:[.03,1,.23],kneeR:[.69,.87,-.4],front:[.031,.258,18,0],rear:[.046,-.112,49,44.5],backL:[1,.102,.138,1.11],backR:[1,-.12,.147,1.065],upL:[.42,-.64,.29],upR:[.39,-.65,.34]};
const STOUT=new Map([[TUCK,TUCK_],[HEEL1,{palmL:[-.4,-.35,-.75],wristL:[-6,0,.2],hips:[-.02,-.165,.58],chest:[-5,50,-19],kneeF:[-.02,1.02,.38],kneeR:[.68,1,-.05]}],[HEEL,{hips:[.032,-.175,.38]}],[HEEL4,{hips:[.034,-.195,.385]}],[HEEL2,{hips:[-.013,-.19,.465],kneeF:[-.26,.96,.33],kneeR:[.26,1.01,.13]}],[TOE,{hips:[-.047,.165,.577],pelvis:[101,31,7],chest:[52.5,68.5,54.5],kneeF:[.44,.08,.04],kneeR:[1.75,-.13,.15],roadR:[1,.505,-.139,102],rear:[.055,-.09,37,54]}],[TOE4,{hips:[-.059,.166,.582],pelvis:[99,32,9],chest:[52.5,68.5,55.5],kneeF:[.44,.08,.04],kneeR:[1.75,-.13,.15],roadR:[1,.505,-.139,102],rear:[.055,-.09,37,54]}],[TOE1,{kneeR:[1,.7,-.15],roadR:[.38,.39,-.01,80]}],[TOE2,{hips:[-.078,.032,.57],pelvis:[60,25,14],chest:[42.5,62,47],roadR:[1,.485,-.065,91],rear:[.043,-.095,47,51]}]]);
// ball of the foot and which way the toes point as he stands upright, front and rear: from there rest.js takes over
export const STANCE=[STAND.front,STAND.rear].map(f=>f.slice(0,3));
export const POSES={TUCK,STAND,WIDE,TOE,HEEL,RISE1,RISE2,STAND2,STAND3,WIDE2,TOE1,TOE2,TOE4,HEEL1,HEEL2,HEEL4};
// ---------- movements
const TUCK2={...TUCK,hips:[-.032,-.125,.664],chest:[10,93,4],head:[1,47,0],pelvis:[6,35,12]};
// which pose at what second. the times are those of the ride (game.js, Moves): folded up to 1.15, the board goes round to 2.30, holds, lets go from 3.38 and is straight again by 4.1; folded up at 4.75
STOUT.set(TUCK2,{...TUCK_,hips:[-.026,-.126,.675],chest:[17,79,5.5],head:[-3,48,-5]});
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
export const back_=smooth(BACK.map(k=>k[0]),BACK.map(k=>k[1]));
// the way up out of the tuck, at an even pace: which second of it belongs to which share of the way that hands, head and hips cover together, a little softer at both ends
const RISE=[.2,1.1],evenly=(B,at)=>{const N=36,pts=['hand_l','hand_r','head','pelvis','lowerarm_l','lowerarm_r'].map(B.b),P=[];for(let i=0;i<=N;i++){const q=B.pose(at(mix(...RISE,i/N)));P.push(pts.map(b=>xf(q[b],B.J[b])))}const S=[0];for(let i=1;i<=N;i++)S.push(S[i-1]+.004+Math.max(...pts.map((_,k)=>len(sub(P[i][k],P[i-1][k]))*(k===2||k===3?1.6:1))));
  return t=>{if(t<=RISE[0]||t>=RISE[1])return t;const x=(t-RISE[0])/(RISE[1]-RISE[0]),y=mix(x,x*x*(3-2*x),.35)*S[N];let i=0;while(S[i+1]<y)i++;return mix(...RISE,(i+(y-S[i])/(S[i+1]-S[i]))/N)}};
// all of them written out: 60 pictures a second, NC of each movement: slide on the toes, on the heels, up on the board. boneQ: the turns, boneT: the places
// on: what he rides on. it may bring movements of its own (tracks), three like those above
export function clips(names,joints,spots,e=NONE,on=null){const TRACKS_=on?.tracks||TRACKS,B=new Body(names,joints,spots,on),fig=new Figure(names,joints,spots,on),done=new Map(),fit=Object.values(e).every(x=>abs(x)<.002)?k=>k:k=>k.map(([t,p])=>{if(!done.has(p))done.set(p,tailored(B,fig,p,e));return[t,done.get(p)]}),n=names.length,Q=new Float32Array(TRACKS_.length*NC*n*4),T=new Float32Array(TRACKS_.length*NC*n*3);
  TRACKS_.forEach((keys,c)=>{const at=track(fit(keys)),even=c===2?evenly(B,at):t=>t,late=c<2?Array.from({length:NC},(_,f)=>B.short(at(f/60>3.26?back_(f/60):f/60))):null,go=f=>{const o=[0,0,0];if(late)for(let i=-8;i<=8;i++){const q=late[clamp(f+i,0,NC-1)],w=(9-abs(i))/81;for(let k=0;k<3;k++)o[k]+=q[k]*w}return o};for(let f=0;f<NC;f++){const t=f/60,p=at(c<2&&t>3.26?back_(t):even(t)),P=B.pose({...p,hips:add(p.hips,go(f))}),F=(c*NC+f)*n;for(let b=0;b<n;b++){const q=P[b];for(let k=0;k<4;k++)Q[(F+b)*4+k]=q[k];for(let k=0;k<3;k++)T[(F+b)*3+k]=q[4+k]}}});
  return{boneQ:Q,boneT:T}}
// ---------- as far as a joint goes
// what the ride adds to a pose (Feel) knows nothing of joints. so at the end each one is looked at: whatever goes too far is held, softly, over the last sixth of the way. degrees, those of JOINT in body.js or a little less. x: forward and back, y: to the sides, z: about itself
const LIM={waist:{x:[-35,17],y:16.5,z:16},back:{x:[-35,17],y:16.5,z:31},neck:{x:[-48,48],y:38,z:62},wrist:{x:[-23,32],y:75,z:82},ankle:{x:[-48,30],y:20,z:18},hip:[{x:[-22,123],y:[30,49],z:40},{x:[-22,123],y:[49,30],z:40}]};
const qaxes=(z,x)=>{z=nrm(z);x=part(x,z);const y=cross(z,x),q=arc(UPW,z);return qm(spin(z,Math.atan2(dot(cross(rotv(q,AX),x),z),dot(rotv(q,AX),x))),q)};
// how b stands to a: swung forward, to the side, turned about itself, degrees
const bent=(a,b)=>{const r=qm(inv(a),b),n=sqrt(r[0]*r[0]+r[3]*r[3])||1e-9,k=r[0]<0?-1:1,c=k*r[0]/n,s=k*r[3]/n,x=k*(r[1]*c-r[2]*s),y=k*(r[2]*c+r[1]*s),l=sqrt(x*x+y*y),f=l<1e-9?0:2*Math.atan2(l,n)/l/DEG;return[x*f,y*f,2*Math.atan2(s,c)/DEG]};
const bend=(a,[x,y,z])=>{const l=sqrt(x*x+y*y);return qm(a,qm(l<1e-9?[1,0,0,0]:spin([x/l,y/l,0],l*DEG),spin(UPW,z*DEG)))},ease=r=>r<.84?r:.84+.16*(1-Math.exp(-(r-.84)/.16)),share=(v,L)=>Math.hypot(v[0]/(v[0]>0?L.x[1]:-L.x[0]),v[1]/(L.y.length?L.y[v[1]>0?1:0]:L.y));
// b as it was, or as near to that as the joint lets it
const within=(a,b,L)=>{const v=bent(a,b),r=share(v,L),t=abs(v[2])/L.z;if(r<.84&&t<.84)return b;const k=r>0?ease(r)/r:1,m=t>0?ease(t)/t:1;return bend(a,[v[0]*k,v[1]*k,v[2]*m])};
const frames=fig=>fig.frames??=(()=>{const J=fig.J,b=fig.bone,up=UPW,right=[-1,0,0],F=(z,x)=>qaxes(z,x);const t=F(up,right);return{t,pel:b('pelvis'),bel:b('spine_02'),che:b('spine_03'),
  legs:['l','r'].map(k=>({ball:fig.skel.J[b('ball_'+k)],bb:b('ball_'+k)})),
  arms:fig.arms.map((a,i)=>{const o=i?1:-1,u=nrm(sub(a.E,a.S)),f=nrm(sub(a.W,a.E)),h=nrm(cross(u,f)),al=[-o*.4255,-.7197,-.5486],palm=[o*.7754,.0226,-.6310];return{fa:F(sub(a.E,a.W),mul(h,h[0]>0?-1:1)),ha:F(mul(al,-1),mul(palm,-o)),tips:['index','middle','ring','pinky'].map(n=>[1,2,3].map(q=>b(`${n}_0${q}_${i?'r':'l'}`))).filter(l=>l.every(b=>b>=0)).map(l=>[l,l.map(b=>fig.skel.J[b])])}})}})();
// how much too far, softly: next to nothing while there is room, the rest itself beyond
const over=e=>e<-16?0:e>16?e:2*Math.log(1+Math.exp(e/2)),far=(a,L)=>{const r=share(a,L);return[over(r>.01?(r-.93)*Math.hypot(a[0],a[1])/r:-20),over(abs(a[2])-.93*L.z)]};
// the smallest n numbers with which the rests that at() gives go away as far as they can. a few steps are enough: it starts where the ride has put him. h: how far it feels its way each time. half a centimetre is coarse, and where the ground is flat it stops up to 2 cm beside the lowest place, now here, now there: whoever would be seen to twitch by that takes a finer one
const sum=(a,b=a)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
const least=(at,n,k,most,from,h=.5)=>{let v=from||new Array(n).fill(0),o=at(v),c=sum(o.r),l=.01;while(k-->0){const J=v.map((_,j)=>{const x=v.slice();x[j]+=h;const q=at(x).r;for(let i=0;i<q.length;i++)q[i]=(q[i]-o.r[i])/h;return q}),A=J.map((a,i)=>[...J.map((b,j)=>j<i?0:sum(a,b)),-sum(a,o.r)]);for(let i=0;i<n;i++)for(let j=0;j<i;j++)A[i][j]=A[j][i];let c1=c,still=false;
    for(let tries=0;tries<8;tries++){const M=A.map((a,i)=>{const x=a.slice();x[i]*=1+l;x[i]+=.002;return x});for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(j!==i){const q=M[j][i]/M[i][i];for(let m=i;m<=n;m++)M[j][m]-=q*M[i][m]}
      const w=v.map((x,i)=>x+clamp(M[i][n]/M[i][i],-most,most)),p=at(w),e=sum(p.r);if(e<c){still=l<.3&&w.every((x,i)=>abs(x-v[i])<.2);v=w;o=p;c=e;l*=.2;break}l=max(l,.02)*8}if(c===c1||still)break}o.v=v;return o};
// hips, belly and chest: R holds the turns the ride wants to give each part of the back
export function trunk(fig,Q,R){const f=frames(fig),q=[f.pel,f.bel,f.che].map((b,i)=>qm(qm(R[[0,2,3][i]],Q[b]),f.t)),b=within(q[0],q[1],LIM.waist),c=within(b,q[2],LIM.back);if(b!==q[1]){R[2]=qm(b,inv(qm(Q[f.bel],f.t)));R[1]=between(R[0],R[2],.49)}if(c!==q[2]||b!==q[1])R[3]=qm(c,inv(qm(Q[f.che],f.t)))}
export function settle(fig,Q,v){const f=frames(fig);if(v.fall)return;
  // the head: what the neck does not give he looks less far
  {const h=qm(Q[fig.head],f.t),n=within(qm(Q[f.che],f.t),h,LIM.neck);if(n!==h){const D=qm(n,inv(h)),N=xf(Q[fig.neck],fig.J.neck_01),H=xf(Q[fig.head],fig.J.head);about(Q[fig.neck],between([1,0,0,0],D,.5),N,N);about(Q[fig.head],D,H,xf(Q[fig.neck],fig.J.head))}}
  if(fig.on?.feet)fig.on.feet(fig,Q,v);else fig.legs.forEach((g,i)=>foot(fig,Q,g,f.legs[i],f.t,i,!fig.on?.sits&&(!i||!v.life?.kick)));
  // an arm that is free goes round his legs and not through them
  if(!v.life?.jab)fig.arms.forEach(a=>{if(a.down<.5)round_(fig,Q,a,1-2*a.down)});
  // the wrists. a hand on the road stays where its puck lies, and the arm goes along
  // it turns on its puck first, to where it has to bend straight back and not to the side as well
  fig.arms.forEach((a,i)=>{if(a.down<.05)return;const F=qm(Q[a.lo],f.arms[i].fa),H=qm(Q[a.hand],f.arms[i].ha),bad=g=>{const v=bent(F,qm(spin(UPW,g),H));return 60*max(0,share(v,LIM.wrist)-.78)**2+60*max(0,abs(v[2])/LIM.wrist.z-.80)**2+(g/.9)**2};if(bad(0)<1e-6)return;
    let x=-1,y=1;for(let k=0;k<14;k++){const c=y-(y-x)*.618,d=x+(y-x)*.618;if(bad(c)<bad(d))y=d;else x=c}const g=(x+y)/2*sst(.05,.6,a.down),q=qm(spin(UPW,g),Q[a.hand]),P=xf(Q[a.hand],a.puck);fig.reach(Q,a,sub(P,rotv(q,sub(a.puck,a.W))),q)});
  fig.arms.forEach((a,i)=>{for(let k=0;k<(a.down>.01?3:1);k++){const h=qm(Q[a.hand],f.arms[i].ha),n=within(qm(Q[a.lo],f.arms[i].fa),h,LIM.wrist);if(n===h)return;const q=qm(n,inv(f.arms[i].ha)),W=xf(Q[a.hand],a.W),P=xf(Q[a.hand],a.puck),W1=sub(P,rotv(q,sub(a.puck,a.W)));fig.reach(Q,a,[0,1,2].map(j=>mix(W[j],W1[j],a.down)),q)}});
  // the road bends the fingers up. what they do not give, a hand that is only on its way there keeps above it
  fig.arms.forEach((a,i)=>{const e=lift(Q,a,f.arms[i].tips),free=1-min(a.down,(fig.on?.free?a.near:a.touch)||0);if(e>.002&&free>.02)fig.reach(Q,a,add(xf(Q[a.hand],a.W),[0,0,(e-.002)*free]),Q[a.hand].slice(0,4))})}
// fingers: each turns at its knuckle until its end lies on the road, forty-five degrees at the most. gives back how deep one still is
function lift(Q,a,tips){let left=0;for(const[l,J]of tips){const A=xf(Q[l[0]],J[0]),B=xf(Q[l[1]],J[1]),C=xf(Q[l[2]],J[2]),T=add(C,mul(sub(C,B),.8)),d=sub(T,A);if(T[2]>.008)continue;const h=Q[a.hand],n=nrm(rotv(h,cross(a.along,a.palm))),c=cross(n,d)[2],k=n[2]*dot(n,d),z=d[2]-k,s=c>0?1:-1;const end=g=>A[2]+k+z*cos(g)+s*c*sin(g);let g=0;for(let w=45*DEG;w>.002;w/=2)if(end(g+w)<.008)g+=w;g=min(g,45*DEG);const q=spin(n,s*g);for(const b of l)about(Q[b],q,A,A);left=max(left,.008-end(g))}return left}
// a foot stands on its ball, and where two poses are mixed the ball comes down to the board again (stands). when the knee goes farther over it than the ankle bends, the heel comes up, the foot turns a little on the board or rolls onto its edge, and the knee gives way: whichever takes least. four numbers, degrees: heel, edge, turned, knee
const COST=[.10,.40,.28,.16];
function foot(fig,Q,g,f,t,i,stands){const hip=qm(Q[fig.back[0][0]],t),S=xf(Q[g.th],g.S),K=xf(Q[g.ca],g.E),W0=xf(Q[g.ft],g.W),B0=xf(Q[g.ft],f.ball),n=rotv(Q[fig.deck],UPW),off=stands?dot(sub(B0,xf(Q[fig.deck],[0,0,STAGE.GRIP+f.ball[2]])),n):0,W=sub(W0,mul(n,off)),B=sub(B0,mul(n,off)),toe=part(rotv(Q[g.ft],[0,-1,0]),n),lat=cross(toe,n),n0=nrm(sub(W0,S)),e0=part(sub(K,S),n0),h0=cross(n0,e0),w=sub(W,B),shin=qaxes(sub(K,W0),h0),A=g.A,L=g.B,tip=Math.asin(clamp(-dot(rotv(Q[g.ft],[0,-1,0]),n),-1,1))/DEG,m_=fig.more||NONE,stout=stoutly(m_)>0,o_=fig.legs[0],bar=stout&&(i?[xf(Q[o_.ca],o_.E),xf(Q[o_.ca],o_.W)]:[]),lap=stout&&[-1,1].map(o=>xf(Q[fig.frames.bel],belly_(m_,o*.065)));
  const at=v=>{const Rb=qm(spin(n,v[2]*DEG),spin(toe,v[1]*DEG)),Rf=qm(Rb,spin(lat,-v[0]*DEG)),W1=add(B,rotv(Rf,w)),d=sub(W1,S),l=len(d),m=mul(d,1/l),D=min(l,A+L-.0015),c=clamp((A*A+D*D-L*L)/(2*A*D),-1,1),u=rotv(spin(m,v[3]*DEG),part(rotv(arc(n0,m),e0),m)),K1=add(S,add(mul(m,A*c),mul(u,A*sqrt(1-c*c)))),h1=cross(m,u),Rc=hinged(sub(W0,K),h0,sub(W1,K1),h1);
    const a=bent(qm(Rc,shin),qm(qm(Rf,Q[g.ft]),t)),o=far(a,LIM.ankle),h=far(bent(hip,qaxes(sub(S,K1),h1)),LIM.hip[i]),p=tip+v[0];return{r:[1.5*o[0],1.5*o[1],...h,max(0,p-58)+(fig.on?.sits?0:min(0,p)),.8*max(0,abs(v[1])-8),3*over((.270-l)*100),COST[0]*v[0],COST[1]*v[1],COST[2]*v[2],COST[3]*v[3],...(stout?[2*press(m_,...lap,S,K1),i?beside(m_,S,K1,...bar):0]:[])],Rb,Rf,W1,K1,h1,Rc}};
  const o0=at([0,0,0,0]).r,far_=o0[0]+o0[1]+o0[2]+o0[3]+(o0[11]||0)+(o0[12]||0);if(far_<.01&&abs(off)<5e-4)return;const o=far_<.01?at([0,0,0,0]):least(at,4,24,25);
  about(Q[g.ft],o.Rf,B0,B);about(Q[f.bb],o.Rb,xf(Q[f.bb],f.ball),B);about(Q[g.th],hinged(sub(K,S),h0,sub(o.K1,S),o.h1),S,S);about(Q[g.ca],o.Rc,K,o.K1)}
// how he sits over his feet. where a thigh would have to come up or out farther than the hip lets it, or into his belly, the hips tip the other way, he sits a little higher, the knee swings aside or the back comes up: whichever takes least
// at: joints of the back as they were, to: where they go, R: their turns, legs: hip, knee and ankle, hips: where the hips go, u: which way each knee goes. seven numbers: hips tipped, over to the side, turned (degrees), up (centimetres), knees, back (degrees)
const SEAT=[.16,.2,.2,.45,.16,.16,.2],SHIN=.118,NONE={belly:0,chest:0,wide:0,rear:0,thigh:0,arm:0};
// a stout one: how far his belly lies in a thigh beyond what it gives (the thigh is thinner toward the knee), and how far his rear thigh lies in the front shin
const belly_=(e,x)=>[x,-.005-.5*e.belly,1.15-(e.belly>0?.25:.1)*e.belly],up4=(S,K)=>add(S,mul(sub(K,S),.25)),press=(e,p,q,S,K)=>{const T=up4(S,K),[,o,x]=near(p,q,T,K);return over((stop(e)-x-.026*len(sub(o,T))/len(sub(K,T)))*400)},apart=(e,S,[[,K],[,L]])=>{const T=up4(S[0],K),U=up4(S[1],L),[p,q,x]=near(T,K,U,L);return over((.169+2*e.thigh-x-.026*(len(sub(p,T))/len(sub(K,T))+len(sub(q,U))/len(sub(L,U))))*300)},beside=(e,S,K,A,B)=>over((SHIN+e.thigh-near(up4(S,K),K,A,B)[2])*300);
export function seat(fig,Q,R,at,to,hips,W,u,reach=.99){const down=fig.arms.filter(a=>a.down>.05).map(a=>({right:a===fig.arms[1],S:sub(add(to[3],rotv(R[3],sub(xf(Q[a.up],a.S),at[3]))),to[1]),W:[a.wrist[0],a.wrist[1],mix(a.wrist[2],min(a.wrist[2],a.foot),a.touch)],L:a.A+a.B-.016,k:.8*a.down,on:sst(.8,1,a.touch)})).map(a=>{const d=sub(a.W,add(to[1],a.S));return{...a,L:mix(max(a.L,len(d)),a.L,a.on),H:mix(max(.505,-d[2]),.505,a.on)}}),f=frames(fig),q=qm(qm(R[0],Q[f.pel]),f.t),b=qm(qm(R[2],Q[f.bel]),f.t),X=rotv(q,AX),Y=rotv(q,AY),Z=rotv(q,UPW),P=to[1],go=(i,x)=>add(to[i],rotv(R[i],sub(x,at[i]))),X_=fig.more||NONE,belly=sub(go(2,xf(Q[f.bel],belly_(X_,0))),P),chest=sub(go(3,xf(Q[f.che],[0,-.03-.4*X_.chest,1.28])),P),high=sub(go(3,xf(Q[f.che],[0,-.02-.4*X_.chest,1.37])),P),{ra,rc,h:hw}=room(X_,down.reduce((m,a)=>max(m,a.k/.8),0)),wb=rotv(b,[-hw,0,0]),wc=rotv(qm(qm(R[3],Q[f.che]),f.t),[-max(hw,.055),0,0]),
    n0=hips.map((S,i)=>nrm(sub(W[i],S))),stout=2.2*stoutly(X_);
  const at_=v=>{const D=qm(spin(X,v[0]*DEG),qm(spin(Y,v[1]*DEG),spin(Z,v[2]*DEG))),P1=[P[0],P[1],P[2]+(fig.on?.sits?0:v[3])*.01],hq=qm(D,q),B=spin(X,v[6]*DEG),r=[],bel=add(P1,rotv(B,belly)),che=add(P1,rotv(B,chest)),top=add(P1,rotv(B,high)),S1=[],bars=[];let low=0;
    fig.legs.forEach((g,i)=>{const S=S1[i]=add(P1,rotv(D,sub(hips[i],P))),d=sub(W[i],S),l=len(d),m=mul(d,1/l),D1=min(l,g.A+g.B-.0015),c=clamp((g.A*g.A+D1*D1-g.B*g.B)/(2*g.A*D1),-1,1),w=rotv(spin(m,v[4+i]*DEG),part(rotv(arc(n0[i],m),u[i]),m)),K=add(S,add(mul(m,g.A*c),mul(w,g.A*sqrt(1-c*c)))),h=far(bent(hq,qaxes(sub(S,K),cross(m,w))),LIM.hip[i]);
      // knees bend so far and no farther, and a leg is only so long
      r.push(h[0],h[1],3*over((.270-l)*100),over((l-(g.A+g.B)*reach)*100));const e=sub(K,S);const T=add(S,mul(e,.25));bars.push([T,K]);[[bel,ra,rotv(B,wb)],[che,rc,rotv(B,wc)],[top,rc-.012,rotv(B,wc)]].forEach(([p,a,w],k)=>{r.push(1.6*over((a-near(add(p,w),sub(p,w),T,K)[2])*100)+(k||!stout?0:1.4*stout*press(X_,add(p,w),sub(p,w),S,K)))})});
    // the thighs of a stout one are in each other's way sooner: the rear one stays off the front shin
    if(stout)r.push(stout*beside(X_,S1[1],bars[1][1],bars[0][1],W[0]),stout*apart(X_,S1,bars));
    // the hand that is on the road has to stay there
    for(const a of down){const S=add(P1,rotv(B,a.S)),d=sub(a.W,S);const hold=1+.4*stout*a.on**6,x=hold*a.k*over((len(d)-a.L)*100),y=hold*a.k*over((-d[2]-a.H)*100);r.push(x,y);low+=(x+y-.3)*a.on;
      // and its upper arm beside the thigh
      const M=add(S,mul(d,.55));for(const[T,K]of bars){const z=a.k*over((.118+.5*(X_.thigh+X_.arm)-near(S,M,T,K)[2])*100);r.push(z);low+=z*a.on}}
    const wa=far(bent(hq,qm(B,b)),LIM.waist);for(let i=0;i<14;i++)low+=r[i];r.push(wa[0],wa[1]);for(let i=0;i<7;i++)r.push((SEAT[i]+(i===1?.16*stout:0))*v[i]);return{r,D,P1,B,S1,low}};
  const fits=at_([0,0,0,0,0,0,0]).low<.02;if(fits&&!fig.calm)return[0,0];// a stout one with his right hand on the road is so cramped that there are two ways out, and the search from where he is would take now the one and now the other. it starts on the way to the better one: hips turned in and up, the front knee ahead
  const right=stout&&down.find(a=>a.right),t=right?stout/2.2*sst(.1,.9,right.k/.8):0;let o=fits?{v:[0,0,0,0,0,0,0]}:least(at_,7,30,14,t?[-5,0,14,2,-20,0,-5].map(x=>x*t):null);/* a vehicle may have the answer come and go on a spring (calm in v-skates.js) */if(fig.calm){const v=fig.calm(o.v);o=at_(v);o.v=v}const old=to.map(x=>x.slice());
  R[0]=qm(o.D,R[0]);to[0]=add(o.P1,rotv(o.D,sub(old[0],P)));to[1]=o.P1;for(let i=2;i<4;i++){to[i]=add(o.P1,rotv(o.B,sub(old[i],P)));R[i]=qm(o.B,R[i])}R[1]=between(R[0],R[2],.49);hips.forEach((_,i)=>hips[i]=o.S1[i]);return[o.v[4]*DEG,o.v[5]*DEG]}
// forearm and hand against thighs and shins: where they are too close the wrist gives way, square to both, and then the elbow
const ROUND=[['th',.072],['ca',.056]];
function round_(fig,Q,a,w){const f=frames(fig),m=fig.more||NONE,wide=m.belly+m.chest+m.arm>.005;for(let k=0;k<4;k++){const E=xf(Q[a.up],a.E),H=xf(Q[a.hand],a.puck),W=xf(Q[a.hand],a.W),S=xf(Q[a.up],a.S),push=[0,0,0],el=[0,0,0];let hit=0;
    const bars=fig.legs.flatMap(g=>ROUND.map(([n,r])=>n==='th'?[xf(Q[g.th],g.S),xf(Q[g.th],g.E),r+m.thigh]:[xf(Q[g.ca],g.E),xf(Q[g.ca],g.W),r]));if(wide)for(const o of[-1,1])bars.push([xf(Q[f.bel],[o*(.065+.6*m.belly),-.3*m.belly,1.09]),xf(Q[f.che],[o*(.07+.4*m.chest),-.2*m.chest,1.28]),.085+.35*m.belly]);
    for(const[A,B,r]of bars){for(const[p,q,R,which]of[[E,W,.040,1],[W,H,.040,1],[S,E,.046,0]]){const[x,y,d,t]=near(p,q,A,B),e=r+R-d;if(e<=0||d<1e-4)continue;const n=mul(sub(x,y),1/d),f=e*w*(which?.35+.65*t:t);hit=1;for(let i=0;i<3;i++){if(which)push[i]+=n[i]*f;else el[i]+=n[i]*f}}}
    if(!hit)return;const by=[0,1,2].map(i=>push[i]+.6*el[i]),n=nrm(sub(W,S)),e0=part(sub(E,S),n),side=cross(n,e0),fl=clamp(dot(el,side)/max(.05,len(part_(sub(E,S),n))),-.5,.5);fig.reach(Q,a,add(W,by),[Q[a.hand][0],Q[a.hand][1],Q[a.hand][2],Q[a.hand][3]],fl)}}
const part_=(e,n)=>sub(e,mul(n,dot(e,n)));
// nearest points of two straight pieces, how far apart, and where on the first
function near(p,q,r,s){const u=sub(q,p),v=sub(s,r),w=sub(p,r),a=dot(u,u),e=dot(v,v),f=dot(v,w),c=dot(u,w),b=dot(u,v),D=a*e-b*b;let x=D>1e-9?clamp((b*f-c*e)/D,0,1):0,y=(b*x+f)/(e||1);if(y<0){y=0;x=clamp(-c/(a||1),0,1)}else if(y>1){y=1;x=clamp((b-c)/(a||1),0,1)}const A=add(p,mul(u,x)),B=add(r,mul(v,y));return[A,B,len(sub(A,B)),x]}
// for a vehicle that says itself how his feet stand on it (feet in v-skates.js): the same limits, and the same way of finding what gives way least
export{LIM,frames,qaxes,bent,within,far,over,least,tailored,stoutly};
