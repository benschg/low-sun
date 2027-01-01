// How he brakes on the Freeskates. Nothing joins the two plates, so they never go across together: the rear one goes first and far out while the front one still rolls straight on under him and carries, and only when he holds the slide at speed does that one snap across as well, a fifth of a second later
// Measured from people on such plates. A touch of the key, or a slide that is slow: the rear plate alone is dragged across, out to the right behind his heels or to the left behind his toes, its leg nearly straight, the front knee bent. Held at speed on his heels: he drops into a ball, the front hand goes to the road beside his heel, the rear foot shoots out and across, then the front plate, then the other hand lands behind him. For a moment he sits low between his knees with both hands behind him, then he turns on to the left, one leg folded, the other long, and leans back on the rear hand. On his toes there is no picture of it: there the same order is used the other way round, with the rear hand on the road in front of his toes
// Brake keeps the time of it, for each rider by himself, and is worked out with every step of the ride (Legs in v-skates.js). It knows no bones: it says where each foot goes (f), and how much there is of which pose (KEYS) in which part of him, each part on springs of its own. bodied() makes numbers of that and the bones out of those. What he does follows from what the ride does (Moves in game.js) and changes nothing in it
import {clamp,mix,sst} from './world.js';import {drift} from './motion.js';import {Body,tailored} from './moves.js';import {BONES} from './skeleton.js';
const{abs,sin,cos,min,max,sign}=Math,DEG=Math.PI/180;
// ---------- the poses. like those of moves.js, but x, y are counted from the middle between both feet as he rolls. feet: where the middle of each plate is, which way it rolls, clockwise from straight ahead, and how far its toes are down (less than 0: up), degrees
const AIR={roadL:[0,-.4,-.2,-90],roadR:[0,.4,-.3,90],backL:[0,.10,.142,1.045],backR:[0,-.09,.150,1.02],bladeL:[0,0],bladeR:[0,0]},HANDS={palmL:[-.3,.1,-.9],wristL:[-4,0,.34],palmR:[-.3,.05,-.9],wristR:[-5,0,.33]},DOWN={palmL:[-.3,.3,-.8],wristL:[-30,0,.12],palmR:[-.3,.3,-.8],wristR:[-30,0,.12]};
const KEYS_={
  // on his heels, one plate across. the same from the tuck: there he stays as low as he was
  HC:{...AIR,...HANDS,feet:[[-.03,.15,-1,5],[.44,.01,-63,-12]],hips:[-.189,-.121,.824],pelvis:[84,31,10],chest:[40,38,-4],head:[3,12,0],kneeF:[.95,.22,.05],kneeR:[.53,.85,.1],
    upL:[.42,.4,-.78],foreL:[.16,.8,-.5],upR:[.9,.22,.02],foreR:[.84,.46,.14]},
  HL:{...AIR,...HANDS,feet:[[-.03,.15,0,6],[.42,.02,-61,-9]],hips:[-.226,-.116,.701],pelvis:[73,32,15],chest:[40,60,-2],head:[5,34,0],kneeF:[.97,.2,.05],kneeR:[.53,.85,.1],
    upL:[.54,.02,-.7],foreL:[.2,.88,-.3],upR:[.38,-.05,-.12],foreR:[.7,.44,-.28]},
  // down: the front hand is on the road, he sits on his front heel, the rear foot is on its way
  H2:{...AIR,...DOWN,feet:[[.02,.11,-4,8],[.42,.18,-53,-23]],hips:[-.302,-.157,.391],pelvis:[75,-14,-6],chest:[41,52,-32],head:[2,14,-6],kneeF:[.78,.6,.3],kneeR:[.45,.85,.35],
    palmL:[-.15,.52,-.82],wristL:[-29,9.28,.11],palmR:[-.3,.3,-.8],wristR:[-30,0,.12],upL:[.65,-.87,-1.03],foreL:[1.16,.35,-1.26],roadL:[1,-.64,.22,7.13],upR:[.85,.21,-.38],foreR:[.42,.09,-.44]},
  // the rear leg is out as far as it goes, the front plate still rolls
  H3:{...AIR,...DOWN,feet:[[0,.09,-16,6],[.5,.31,-53,-25]],hips:[-.216,-.23,.313],pelvis:[40,-25,12],chest:[18,29,-20],head:[0,12,-4],kneeF:[.55,.5,.6],kneeR:[.35,.75,.55],
    palmL:[-.79,.14,-.94],wristL:[-29,21,.12],palmR:[-.3,.3,-.8],wristR:[-30,12,.12],upL:[.38,-.51,-1.02],foreL:[1.03,-.08,-.91],roadL:[1,-.63,-.08,-43.62],upR:[.67,-.52,-.34],foreR:[.58,-.4,-.84],roadR:[0,.32,-.5,110]},
  // both across: for a moment he sits square to the road, both knees up, both hands behind him
  H5:{...AIR,...DOWN,feet:[[-.28,.21,-86,-24],[.3,.21,-89,-24]],hips:[-.017,-.282,.239],pelvis:[-3,-43,3],chest:[2,14,1],head:[0,8,0],kneeF:[-.7,.5,.6],kneeR:[.7,.5,.6],
    palmL:[-.21,-.19,-.9],wristL:[-22,-11.39,.09],palmR:[-.92,.19,-.62],wristR:[-35,18,.12],upL:[.22,-.19,-.42],foreL:[.28,.18,-1.1],roadL:[1,-.32,-.43,-48.93],upR:[.2,-.38,-.76],foreR:[.54,-.32,-.95],roadR:[1,.4,-.41,112.52]},
  // and on: turned to the left, the rear leg folded, the front one long, leaning back on the rear hand. the front one is light
  H7:{...AIR,...DOWN,feet:[[-.52,.25,-115,-24],[-.08,.14,-127,-21]],hips:[.07,-.34,.18],pelvis:[-37.1,-49.63,-8.71],chest:[-26.04,-35.41,9.6],head:[0,12,2],kneeF:[-.8,.35,.6],kneeR:[.35,.6,.7],palmL:[-.28,.31,-.91],wristL:[-10,6.09,.32],
    palmR:[-.23,.38,-.67],wristR:[-47,-8.02,.14],upL:[.18,-.21,-.94],foreL:[.43,.99,-.76],roadL:[1,.14,-.59,-74.82],upR:[.36,-.54,-.52],foreR:[.65,-.07,-.78],roadR:[1,.69,-.27,108.01]},
  // out of it: the front plate rolls again under him, the rear one comes in, and the hands leave the road
  HP:{feet:[[-.04,.15,0,2],[.36,-.06,-6,-6]]},
  HX:{...AIR,...DOWN,feet:[[-.04,.11,-5,3],[.23,.11,-64,-15]],hips:[-.33,-.15,.43],pelvis:[53.58,11.98,3],chest:[26.76,33.5,3.75],head:[0,14,-2],kneeF:[.76,1.18,.59],kneeR:[.41,.37,.21],
    palmL:[-.42,-1.17,-.99],wristL:[-10,-9.9,.27],palmR:[-.67,0,-.73],wristR:[-30,12,.1],upL:[.52,-.1,-.9],foreL:[.52,.13,-1.2],roadL:[0,-.41,.02,-70.16],upR:[.82,-.48,-.64],foreR:[.05,-.35,-.93],roadR:[0,.3,-.46,110]},
  HO:{...AIR,...DOWN,feet:[[-.05,.15,0,3],[.1,-.1,-13,1]],hips:[-.36,-.1,.52],pelvis:[90.91,-2.11,-9.93],chest:[33,35,-3],head:[2,18,0],kneeF:[.9,.3,.3],kneeR:[.8,.4,.35],palmL:[-.76,-.39,-1.15],wristL:[-4,3.77,.42],
    palmR:[-.3,.3,-.8],wristR:[-30,0,.12],upL:[.35,.43,-.22],foreL:[.3,.46,-.18],upR:[.39,-.58,-.84],foreR:[.35,-.1,-1.11],roadR:[0,.36,-.46,125]},
  // on his toes, one plate across behind him on the left
  TC:{...AIR,...HANDS,feet:[[.04,.16,0,12],[-.43,-.06,53,25]],hips:[-.132,.079,.874],pelvis:[126,7,2],chest:[70,34,8],head:[8,12,8],kneeF:[.98,.1,.05],kneeR:[.35,-.9,.1],
    upL:[.86,.14,-.16],foreL:[.8,.46,.02],upR:[.49,-.19,-.65],foreR:[.57,.53,-.85]},
  TL:{...AIR,...HANDS,feet:[[.03,.16,3,11],[-.41,-.08,53,26]],hips:[-.215,.103,.745],pelvis:[125,5,-5],chest:[66,58,10.17],head:[12,30,8],kneeF:[.98,.1,.05],kneeR:[.35,-.9,.1],
    upL:[.8,.3,-.3],foreL:[.64,.7,-.06],upR:[.71,.11,-.47],foreR:[.87,.34,-.53]},
  T2:{...AIR,...DOWN,feet:[[.03,.18,12,15],[-.36,0,53,26]],hips:[-.217,.174,.67],pelvis:[135,-10,4],chest:[74,62,26],head:[18,16,20],kneeF:[.95,-.1,.1],kneeR:[.35,-.9,.1],
    palmL:[.05,.1,-1],wristL:[-8,0,.3],upL:[.86,.1,.1],foreL:[.74,.5,.16],upR:[.19,-.2,-1.19],foreR:[.03,.49,-1.21],roadR:[0,.43,-.34,68.73]},
  T7:{...AIR,...DOWN,feet:[[-.04,.26,62,23],[-.4,.05,56,24]],hips:[-.35,.18,.36],pelvis:[153.45,21.16,-8.89],chest:[45.16,5.28,98.51],head:[-5,3,25],kneeF:[.75,-.71,.43],kneeR:[.58,-1.49,.16],
    palmL:[.05,.1,-1],wristL:[-10,0,.3],upL:[.86,.1,.28],foreL:[.7,.62,.22],upR:[.85,.22,-.83],foreR:[1.56,.28,-.05],roadR:[1,.45,-.07,119.77]},
  TP:{feet:[[.03,.16,0,8],[-.4,-.08,6,6]]},
  TO:{...AIR,...DOWN,feet:[[.02,.16,1,12],[-.12,-.13,8,20]],hips:[-.29,.09,.62],pelvis:[117.77,6.93,56.77],chest:[57.73,63.31,16.79],head:[16,18,14],kneeF:[.84,.08,-.32],kneeR:[.49,-.33,-.05],palmL:[.05,.1,-1],wristL:[-8,0,.3],
    palmR:[-.3,.3,-.8],wristR:[-30,-1.7,.12],upL:[.8,.3,-.2],foreL:[.64,.7,0],upR:[-.05,-.65,-.21],foreR:[.31,.31,-.74],roadR:[0,.28,-.43,101.98]}};
// what belongs together and moves together: each of these goes from pose to pose on a spring of its own, at so many radians a second and so many seconds after the hips
const PARTS={hips:[['hips','pelvis'],10,0],legs:[['kneeF','kneeR'],11,.02],chest:[['chest'],9,.03],head:[['head'],11,0],armL:[['upL','foreL','palmL','wristL','roadL','backL','bladeL'],10,.02],armR:[['upR','foreR','palmR','wristR','roadR','backR','bladeR'],9,.06]},NAMES=Object.keys(PARTS);
// ---------- what comes when, seconds after the key. WAIT: from then on it is a slide that is held, not a touch: so long after the key and faster than that, m/s. body: which pose. front, rear: where a foot goes: [when, as in which pose, how quickly, radians a second], '=': it stays where it was, 0: it rolls along as ever. armL: the front arm, where it does something else than the rest of him
// out: the same when he lets go: the plate that carries him turns parallel first, while the other one still brakes, and that one comes in after it. stay: how long he is in these poses at all
const WAIT=[.32,10.3],
  GO={heel:{body:[[0,'HC']],front:[[0,'HC',9]],rear:[[0,'HC',11]],out:{body:[[0,'HC'],[.14,0]],front:[[0,'HC',9],[.12,0]],rear:[[0,'HP',13],[.20,0]],stay:.22}},
    heels:{body:[[0,'HC'],[.32,'H2'],[.48,'H3'],[.68,'H5'],[.92,'H7']],armL:[[0,'HC'],[.30,'H2'],[.48,'H3'],[.68,'H5'],[1,'H7']],front:[[0,'HC',9],[.32,'H2',11],[.62,'H5',17],[.92,'H7',8]],rear:[[0,'HC',11],[.32,'H3',12],[.74,'H5',10],[.96,'H7',8]],out:{body:[[0,'HX'],[.22,'HO'],[.36,0]],front:[[0,'HX',10],[.40,0]],rear:[[0,'HX',8],[.24,'HO',12],[.44,0]],stay:.54}},
    toe:{body:[[0,'TC']],front:[[0,'TC',9]],rear:[[0,'TC',11]],out:{body:[[0,'TC'],[.14,0]],front:[[0,'TC',9],[.12,0]],rear:[[0,'TP',13],[.20,0]],stay:.22}},
    toes:{body:[[0,'TC'],[.32,'T2'],[.52,'T7']],front:[[0,'TC',9],[.32,'T2',10],[.53,'T7',15]],rear:[[0,'TC',11],[.32,'T2',11],[.46,'T7',11]],out:{body:[[0,'TO'],[.24,0]],front:[[0,'TO',15],[.32,0]],rear:[[0,'='],[.17,'TO',13],[.38,0]],stay:.40}},
    stop:{body:[[0,'TC'],[.26,'TS']],front:[[0,'TC',9],[.30,'TS',11]],rear:[[0,'TS',10]],out:{body:[[0,'TC'],[.14,0]],front:[[0,'TC',12],[.16,0]],rear:[[0,'TP',12],[.24,0]],stay:.26}}},LOWS=['H2','H3','H5','H7','HX','HO','T2','T7','TO'];
const at=(l,t)=>{let q=l[0];for(const x of l)if(x[0]<=t)q=x;return q};
// while he holds it nothing in him stands still: [how far, how often it changes, seconds, how quickly, radians a second, the share of it with only one plate across]. turn: all of him round the hand on the road, each foot by itself: right, ahead, its turn, its tilt, then the seat: aside, up, how far he leans back, and where the hand drags. metres, degrees
const WORK=[[13,.66,5,.35],[.045,.46,7,.4],[.034,.40,7,.4],[9,.36,9,.3],[4,.30,10,.5],[.045,.42,7,.8],[.036,.36,7,.8],[10,.33,9,.9],[4.5,.28,10,1],[.026,.55,5,.8],[.022,.46,6,.8],[6,.62,5,.8],[.035,.55,6,0]];
export class Brake{
  // side: -1 on his heels, 1 on his toes, as he was last. on: whether he brakes, T: for how long, or how long he has stopped. W: how much of him is in one of these poses, off: how far his feet have left the wave, if he was gaining speed: they have farther to go than the rest of him. f: where each foot goes, or nothing: then it rolls along as ever. turn: which way each plate points, w: for each part how much there is of each pose. d: WORK, h: how much of it. jar: how each plate chatters just now: right, ahead, turn, tilt
  constructor(){this.on=0;this.side=-1;this.T=9;this.W=this.Wv=this.deep=this.h=this.off=this.ov=0;this.fist=[0,0];this.fv=[0,0];this.hit=[0,0];this.hv=[0,0];this.rise=1;this.f=[null,null];this.turn=[{x:0,v:0},{x:0,v:0}];this.w={};this.plan=GO.heel;this.d=WORK.map(()=>({x:0,v:0,g:0,t:0}));this.jar=[[0,0,0,0],[0,0,0,0]];this.p=[0,2]}
  // how much there is in his hips of a pose, or of those low down on the road
  of(...l){let n=0;for(const k of l)n+=this.w.hips?.[k]?.x||0;return n}
  get stands(){return this.of('TS')}
  // what rubs on the road just now, 0 to 1: the front and the rear plate, one wheel after the other, the left and the right hand. for dust, marks and sound
  get rub(){const[f,r]=this.turn.map(q=>this.W*sst(.25,.75,abs(sin(q.x)))),[l,h]=['L','R'].map(k=>{let n=0;for(const p in this.w['arm'+k])n+=this.w['arm'+k][p].x*(KEYS_[p]?.['road'+k]?.[0]||0);n*=1-this.fist[+(k==='R')];return sst(.75,.97,n*this.W)});return[f,r,f,r,l,h]}
  // how much of him is down on the road. fist: how far the left and the right hand have left it, because he strikes to that side or lets go. hit: how far that forearm is up for a punch: a hand close to the road would be held down there
  get low_(){return min(1,this.of(...LOWS))}
  // stop: the ride is over, and he brakes until he stands
  step(dt,g,L,stop){const m=g.moves,now=m.state==='in'||m.state==='hold'?m.clip?-1:1:0;if(!this.was){this.was=1;if(now&&m.show>.9)this.begins(now,m,L)}this.T+=dt;
    // who is still low when he brakes again stays low, on the other side too. who is half up already goes down by way of the first of these poses, or his hand would come from nowhere
    if(now!==this.on){if(now){const n=this.of(...LOWS)*this.W,low=n>.4&&g.v>6;this.T=low?now===this.side&&this.of('H3','H5','H7','T7')*this.W>.6?.50:.32:0;this.side=now;this.deep=low?1:0;if(this.W<.02)this.w={}}else this.T=0;this.on=now}
    if(now&&!this.deep&&!stop&&g.down&&this.T>=WAIT[0]&&g.v>WAIT[1])this.deep=1;
    if(now){const k=stop&&this.side>0&&(!this.deep||g.v<6)?'stop':(this.side<0?'heel':'toe')+(this.deep?'s':'');if(k==='stop'&&this.deep){this.deep=0;this.T=.3}this.plan=GO[k]}
    {const q=g.punch,o=q&&q.t<.30&&this.side<0&&this.low_>.5?q.o*(g.goofy?-1:1):0;for(const i of[0,1]){const hit=i?o>0:o<0,to=hit||!now&&this.side<0?1:0,w=hit?30:to?i?11:20:16,z=hit?30:16;this.fv[i]+=(w*w*(to-this.fist[i])-2*w*this.fv[i])*dt;this.fist[i]=clamp(this.fist[i]+this.fv[i]*dt,0,1);this.hv[i]+=(z*z*(hit-this.hit[i])-2*z*this.hv[i])*dt;this.hit[i]=clamp(this.hit[i]+this.hv[i]*dt,0,1)}}
    const t=this.T,plan=now?this.plan:this.plan.out,up=this.up=now?m.up:m.look,go=now||t<plan.stay?1:0;
    this.rise+=(up-this.rise)*(this.W<.02?1:min(1,dt*25));
    {const w=go?14:10;this.Wv+=(w*w*(go-this.W)-2*w*this.Wv)*dt;this.W=clamp(this.W+this.Wv*dt,0,1);this.ov+=(56*(go-this.off)-15*this.ov)*dt;this.off=clamp(this.off+this.ov*dt,0,1)}
    if(this.W<1e-4&&!now){if(!this.f[0]&&!this.f[1]&&!this.h)return;this.f=[null,null];this.h=this.off=this.ov=0;for(const q of[...this.turn,...this.d])q.x=q.v=0;this.jar=[[0,0,0,0],[0,0,0,0]];return}
    this.works(dt,g,L,now&&!stop?sst(.25,.9,t):0);const D=this.d.map((q,i)=>q.x*this.h*WORK[i][0]*(this.deep?1:WORK[i][3])),S=D[0]*DEG,cs=cos(S),sn=sin(S),piv=KEYS_[this.deep?this.side<0?'H7':'T7':this.side<0?'HC':'TC'].hips;this.D=D;this.piv=piv;
    for(const n of NAMES){const[,f_,late]=PARTS[n],f=now||t<.3?f_:.8*f_,goal=this.low(at(plan[n]||plan.body,now||t>late?t-(now?late:0):0)[1]||'0'),w=this.w[n]??=this.low('0',1);
      for(const k in goal)w[k]??={x:0,v:0,g:0};let all=0;for(const k in w){const q=w[k];q.g+=((goal[k]||0)-q.g)*min(1,dt*22);q.v+=(f*f*(q.g-q.x)-2*f*q.v)*dt;q.x+=q.v*dt;all+=q.x}for(const k in w)w[k].x/=all;/* as he rides: folded or up as he is just now, not as he was when he began. not the arms: from his back a hand has to come round him, and that takes its time */if(w.up&&w.tuck&&!n.startsWith('arm')){const s=w.up.x+w.tuck.x;w.up.x=s*this.rise;w.tuck.x=s*(1-this.rise)}}
    [plan.front,plan.rear].forEach((l,i)=>{const q=this.turn[i],[,k,w]=at(l,t);if(!k)this.f[i]=null;else if(k!=='='){const[x,y,a,d]=KEYS_[k].feet[i],o=1+4*i,X=x-piv[0],Y=y-piv[1];this.f[i]={x:piv[0]+X*cs+Y*sn+D[o],y:piv[1]-X*sn+Y*cs+D[o+1],a:(a+D[o+2])*DEG+S,tilt:clamp(d+D[o+3],-28,28)*DEG,w}}
      const a=this.f[i]?.a||0,u=this.f[i]?.w||13;q.v+=(u*u*(a-q.x)-2*u*q.v)*dt;q.x+=q.v*dt})}
  // a ride that opens with a slide: he stands in it in the first picture already, with one plate across, and goes on from there
  begins(now,m,L){this.on=this.side=now;this.T=WAIT[0]-.05;this.W=this.off=1;this.up=m.up;this.plan=GO[now<0?'heel':'toe'];const k=now<0?'HC':'TC';for(const n of NAMES)this.w[n]=this.low(k,1);KEYS_[k].feet.forEach(([x,y,a,d],i)=>{Object.assign(L.l[i],{x,y,tilt:d*DEG});this.turn[i].x=a*DEG})}
  // his work while he holds it. dice of his own for each thing, so no slide is like another, and it comes out the same however long a step is
  works(dt,g,L,on){this.h+=(on-this.h)*min(1,dt*7);this.d.forEach((q,i)=>{const[,pace,w]=WORK[i],any=()=>L.any(7+i);if((q.t-=dt)<0){q.t+=pace*mix(.5,1.5,any());q.g=(q.g>0?-1:1)*mix(.25,1,any())}q.v+=(w*w*(q.g-q.x)-2*w*q.v)*dt;q.x+=q.v*dt});
    // the wheels grip and let go, ten times a second and more, each plate for itself, now harder, now hardly at all
    const fast=sst(4,14,g.v)*this.W;this.jar.forEach((j,i)=>{const o=1+4*i,across=sin(this.turn[i].x)**2,n=fast*across*sst(-.5,.9,this.d[o].x+.6*this.d[o+3].x);this.p[i]+=dt*(66+14*this.d[o+1].x+9*i);const a=sin(this.p[i]),b=sin(this.p[i]*1.37+1);j[0]=.0016*n*b;j[1]=.0045*n*a;j[2]=1.5*DEG*n*b;j[3]=1.1*DEG*n*a})}
  // one pose by name, as shares of poses. from the tuck he brakes lower. 0: as he rides, up or folded
  low(k,as){const u=this.up,o=k==='0'?{up:u,tuck:1-u}:k==='HC'?{HC:u,HL:1-u}:k==='TC'?{TC:u,TL:1-u}:{[k]:1};return as?Object.fromEntries(Object.entries(o).map(([k,x])=>[k,{x,v:0,g:x}])):o}
}
// ---------- on the bones
// turns what Brake says into the bones of a pose, and mixes it with what he does otherwise. fig: the figure, L: his legs (Legs), base: {up, tuck}: how he rides, as poses, foot: which numbers of a pose put a plate at x, y, SHIFT: how far ahead of where a pose counts from the middle between his feet is
export const bodied=(fig,L,{up,tuck,foot,SHIFT})=>{const B=L.brake,W=B.W;if(W<1e-3)return;
  const own=fig.brakes??=(()=>{const on=fig.on,i=n=>BONES.indexOf(n),body=new Body(BONES,fig.J,[...on.wheels.map((c,k)=>({b:i('wheel_'+['fl','fr','bl','br'][k]),c})),{c:fig.arms[0].puck},{c:fig.arms[1].puck}],on),e=fig.more,fit=e&&Object.values(e).some(x=>abs(x)>.002),as=p=>{const q={...p,board:[0,0,0,0],hips:[p.hips[0],p.hips[1]+(p.feet?SHIFT:0),p.hips[2]]};for(const k of['roadL','roadR'])if(p.feet)q[k]=[p[k][0],p[k][1],p[k][2]+SHIFT,p[k][3]];if(p.feet)p.feet.forEach(([x,y,a,d],k)=>q[k?'rear':'front']=foot(k,x,y,a,d));delete q.feet;return fit?tailored(body,fig,q,e):q},keys={};for(const k in KEYS_)if(KEYS_[k].hips)keys[k]=as(KEYS_[k]);keys.up=as(up);keys.tuck=as(tuck);return{body,keys,q:new Float64Array(3*fig.n*4),t:new Float64Array(3*fig.n*3)}})();
  const p={board:[0,0,0,0]};for(const n of NAMES){const w=B.w[n];for(const f of PARTS[n][0]){const first=Object.keys(w)[0],o=new Array(own.keys[first][f].length).fill(0);if(/^(road|back)/.test(f)){let all=0;for(const k in w)all+=w[k].x*own.keys[k][f][0];o[0]=clamp(all,0,1);for(const k in w){const q=own.keys[k][f],x=all>1e-3?w[k].x*q[0]/all:w[k].x;for(let i=1;i<o.length;i++)o[i]+=x*q[i]}}else for(const k in w){const q=own.keys[k][f];for(let i=0;i<o.length;i++)o[i]+=w[k].x*q[i]}p[f]=o}}
  ['L','R'].forEach((k,i)=>{p['road'+k][0]*=1-B.fist[i];p['up'+k][2]+=.3*B.hit[i];p['fore'+k][2]+=1.4*B.hit[i]});
  {const D=B.D;if(D){p.hips[0]+=D[9];p.hips[2]+=D[10];p.pelvis[0]+=D[0];p.chest[0]+=.8*D[0];p.pelvis[1]+=.5*D[11];p.chest[1]+=D[11];/* the hands go round with him, or an arm would soon be too short */const[px,py]=B.piv,c=cos(D[0]*DEG),n=sin(D[0]*DEG);for(const k of['roadL','roadR']){const X=p[k][1]-px,Y=p[k][2]-py-SHIFT;p[k][1]=px+X*c+Y*n+D[12]*(k==='roadR'?1:-.6);p[k][2]=py+SHIFT-X*n+Y*c+D[12]*.7;p[k][3]+=D[0]}}}
  L.l.forEach((l,i)=>{const j=B.jar[i];p[i?'rear':'front']=foot(i,l.x+j[0],l.y+j[1],(B.turn[i].x+j[2])/DEG,(l.tilt+j[3])/DEG)});
  const P=own.body.pose(p),{q,t}=own,n=fig.n,A=fig.acc;fig.braked=p;
  for(let b=0;b<n;b++){const o=b*7,l=1/Math.hypot(A[o],A[o+1],A[o+2],A[o+3]);for(let k=0;k<4;k++){q[b*4+k]=A[o+k]*l;q[(n+b)*4+k]=q[(2*n+b)*4+k]=P[b][k]}for(let k=0;k<3;k++){t[b*3+k]=A[o+4+k];t[(n+b)*3+k]=t[(2*n+b)*3+k]=P[b][4+k]}}
  const w=W*W*(3-2*W);fig.skel.mix(w>.9995?[{i:1,f:0,w:1}]:[{i:0,f:0,w:1-w},{i:1,f:0,w}],q,t,A)};
export{KEYS_ as KEYS};
