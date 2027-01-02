// A sledge does not point where it slides. It has a heading of its own, and what turns that against its way is reckoned here: what the runners hold, front and rear, on ice, on trodden and on loose snow, his heel in the snow on one side, his weight, and how he steers. Whatever has drift in vehicles.js rides by it, everything else never comes here.
// g.drift: how far it stands across the way it slides, radians, right is positive, beyond PI/2 it goes backwards. g.spin: how fast that changes, radians a second. g.tilt: how far it is tipped up over the runner that lies ahead, radians. there is no chance in any of it: the same keys on the same snow do the same
// Four things can be felt, in this order. The rear holds: up to STUCK nothing comes of steering but the bend. It breaks out: by a heel in the snow on one side while he brakes, once that has dug in (HEEL, SETS), sooner when the bend asks for all there is (LOAD). steering alone never does it. It slides: then the runners pull it back only softly, more the farther across it is, so that a key held to and fro holds it anywhere between 15 and 40 degrees. And it is lost: whoever leaves the heel in all the same is taken farther and farther round (KEPT), from LOST on nothing brings it back but his own steering, and a little later not even that
import {RUN,clamp,mix,sst} from './world.js';
const {abs,sign,min,max,sin,cos,exp,round,PI}=Math,DEG=PI/180,turn=a=>a-2*PI*round(a/2/PI);
// STUCK: up to so far across the rear holds, and from the second number on it slides. BACK: how hard it is pulled straight when it slides, at the second of these places and at the third, radians/s2 on trodden snow, all of it less on ice. LOST: from where on that is gone, and from where on it goes round by itself with all it has (OFF, radians/s2)
const STUCK=[6*DEG,13*DEG],BACK=[1.1,4.2,42*DEG],LOST=[60*DEG,86*DEG],OFF=6;
// FIRM: how much it takes to break the rear out. LOAD: how much less when the bend takes all the runners hold, and between which speeds, m/s, that begins to count
const FIRM=6.2,LOAD=[.25,12,20];
// STEERS: what his foot and his weight turn it with, SAVES: how much more than that against a drift that has gone far, for then he throws all his weight over. HEEL: how much more while he brakes. farther across (REACH) the heel turns it less, and at a walk hardly at all any more (SWIFT, m/s): nobody is turned round who has nearly stopped
const STEERS=3.6,SAVES=2.4,HEEL=8.6,REACH=[9*DEG,42*DEG],SWIFT=[2.2,5];
// a heel that is to turn it has to dig in first, and that takes a moment of leaning over to that side with the brake down: SETS[0] seconds where the road is straight, SETS[1] in a tight bend (TIGHT, 1/m), SETS[2] more for whoever was braking with both heels before he began to steer, and only so much of it as SETS[3] says for whoever is slow (below 30 km/h, less of that up to 50). so a correction of the line while he brakes stays one, and the rear comes out for whoever wants it. on ice the heel slips: SETS[4] times as long again there, for hardly anything answers there and everybody holds both keys longer than he means to
// LEANS: whoever leans into a wide bend first and brakes then wants a drift: from so many seconds of leaning on, all of it at the second number, only the third of that time, and only where the road bends as much as the last two say, 1/m
const SETS=[1.3,.12,.4,.6,.9],TIGHT=[1/50,1/22],LEANS=[.2,.35,.45,1/60,1/45];
// KEPT: whoever leaves the heel in while it slides puts more and more of his weight on it, and the runners let go: after the first number of seconds that begins, and from the second on only the third of what pulls it straight is left, the heel loses so much less of its hold farther across as the fourth says, and where he is slow (SLOW, m/s), with little way to turn it with, it has so many times more as the fifth, until it goes round by itself (LOST), or it would whirl like a top. by then the heel turns it and brakes no more, and the runners scrape only so much of what they did as the sixth says: it goes round with some way left. that is what makes both keys held through a needle one second too long go round. until it begins the sledge hangs at some 40 degrees for a moment: that is the time to read the word and to answer it, and it was tried until that is half a second for most
const KEPT=[.5,1,0,1,4,.75],SLOW=[10,18];
// HOOKS: whoever glides along the bank with the nose in it is turned farther round by that, and with the rear in it straightened, radians/s2
const HOOKS=4;
// DULL: how fast it stops turning, 1/s: on trodden snow, on ice, in loose snow, and when it is going round. FOLLOWS: how much of the turning of his way it does not follow by itself
const DULL=[5.6,4.4,8.5,.9],FOLLOWS=.2;
// REAR: how far off backwards it is taken for that, and after so many seconds of it he puts a foot down and comes round, if no key does it sooner
const REAR=[30*DEG,1];
// HOLD: what the runners hold across, m/s2 (times what the ground gives), against 9 when it runs straight. PULLS: how hard it draws him to the side it points to. STEER: what is left of steering itself. SCRAPE: how much of its speed that costs, m/s2, straight across, in deep snow, and going round
const HOLD=13.4,PULLS=2.2,STEER=4,SCRAPE=[4.4,3,3];
// TIPS: what the runners across the way may hold before it goes up on one of them, m/s2. at a walk (WALK, m/s) nothing throws it over any more, it falls back. BITES: how much they hold, and how much more in deep snow, and what a sudden change adds, from ice onto snow. on trodden snow and ice that is so little that it goes round before it can tip, in deep snow it is not. at the speed FAST, m/s, they dig in twice as hard. OVER: from so far on nothing brings it back down, radians. QUICK: how fast it goes
const TIPS=7.2,BITES=[8.2,11,6.5],FAST=23,OVER=.7,QUICK=4.5,WALK=[2.5,6];
// where it is out, and where it has caught again: that is told (events)
const OUT=12*DEG,IN=6*DEG;
// GLIDE: whoever brings it back without having lost it runs on: so much for a second, m/s2
const GLIDE=1.1;
// ONE: whoever brakes and steers has only one heel in the snow. so much of the brake is left then, and less and less of it the farther across the sledge stands (ACROSS): then the heel turns it more than it brakes
const ONE=.92,ACROSS=.4;
// EASY: a needle one is already slow enough for. whoever holds both keys there wants the rear out and not to stop, so the heel that has dug in brakes only so much of what it would (the first number) and turns it so much more (the second). slow enough is two things: what the bend asks for, as a share of what the runners hold standing across (all of it below the third, none above the fourth), and how fast he is (all of it below the fifth, m/s, none above the sixth: from 45 km/h on everything is as it was tuned for quick bends). with so little of his weight on the heel it takes longer until the runners let go (KEPT): only so much of that time counts as the seventh says
// SLIPS: the slower it goes the less the runners dig in: below the first speed, m/s, they scrape only so much as the third says, from the second on all of it
// FAR: both are for a drift that is well held. farther across than this they go out, and not for whoever has let it go too far either: a lost drift costs and turns as it did, or it would be over a runner more often than round
// before both of these a drift begun at 30 km/h was a brake: whoever did what the word on the screen says came out of the first needles at a walk
const EASY=[.3,1.35,.55,.95,9.5,12.5,.6],SLIPS=[7,12.5,.4],FAR=[30*DEG,44*DEG];
// what of all this is another on another sledge, each times what it is on the Davoser (slews in vehicles.js): firm: how much it takes to break the rear out, back: how hard it is pulled straight again, heel: what whatever brakes it turns it with, hold: what it holds across, drag: what that costs, bites: how much it digs in and goes up on one side
const as=g=>g.vehicle.slews;
export const zero=()=>({drift:0,spin:0,tilt:0,tips:0,load:0,out:null,glide:0,jolt:0,held_:1,behind:0,whirl:0,leads:0,dug:0,heel:0,kept:0,over:0,leant:0,braked:0,easy:0,dig:0});
// how deep in a slide that is for everything that knows slides: 0 straight, 1 from 26 degrees on
export const depth=g=>{const x=abs(g.drift);return sst(9*DEG,26*DEG,min(x,PI-x*.85))};
// how far he turns his head after the way he really goes, against where it points, radians
export const looks=g=>.42+.6*depth(g);
// how far across it will stand in a moment (SOON, seconds) if he goes on like this, radians: whoever sees only where it stands now is warned when it is too late, for it turns fast then and he answers late
// UNHURRIED: below the third speed, m/s, it goes round so slowly that there is time to see whether he lets go of the brake by himself: there what is said looks only so many seconds ahead as the first says, and the heel has to stay in for as long as the second. from the fourth speed on it is SOON and LONG. before this the word came in 300 of 960 drifts of somebody who let go in time, and none of them was ever lost: it read as a fault. now in 57
const SOON=.3,TELLS=38*DEG,SURE=46*DEG,LONG=.3,UNHURRIED=[.2,.38,9,11];
const nears=(g,soon=SOON)=>abs(g.drift)+max(0,g.spin*sign(g.drift))*soon;
// how near to losing it, 0 to 1: for the camera, the pad and whoever listens. tells_: whether it will soon stand too far across. says: whether that has to be said (play.js, duo.js): not to somebody who steers against it already, and to somebody who has just set the rear out only if the heel stays in for LONG, seconds, or if it is SURE to go
export const warns=g=>max(sst(38*DEG,60*DEG,nears(g))*(1-sst(100*DEG,140*DEG,abs(g.drift))),sst(.04,.35,g.tilt)),tells_=g=>nears(g)>TELLS&&abs(g.drift)<PI/2,says=g=>{const[soon,long,a,b]=UNHURRIED,f=sst(a,b,g.v);return tells_(g)&&g.over!==-sign(g.drift)&&(g.braked>0&&g.kept>mix(long,LONG,f)||nears(g,mix(soon,SOON,f))>SURE)};
// how far the runners have let go because the heel stayed in, 0 to 1 (KEPT)
const loose=g=>sst(KEPT[0],KEPT[1],g.kept);
// what comes of standing across, for this step of the ride: w: how much of it counts, hold: what the runners hold, pull: to which side it draws him, steer: what is left of the steering, drag: what it costs
export const slides=(g,W,steer=0)=>{const l=loose(g),x=abs(g.drift),o=sign(g.drift),s=abs(sin(g.drift)),w=sst(8*DEG,20*DEG,x);
  return{w,hold:HOLD*as(g).hold*mix(1,.5,sst(45*DEG,90*DEG,x)),pull:o*PULLS*w*max(0,cos(g.drift)),steer:mix(STEER,1.5,sst(60*DEG,100*DEG,x)),drag:mix(1,KEPT[5],l)*mix(mix(SLIPS[2],1,sst(SLIPS[0],SLIPS[1],g.v)),1,max(l,sst(...FAR,x)))*as(g).drag*(SCRAPE[0]*(W?.grip??1)+SCRAPE[1]*(W?.on.snow||0))*s*w+SCRAPE[2]*sst(60*DEG,85*DEG,x)*(x<PI/2?1:s),glide:GLIDE*g.glide,heels:mix(1,ONE,clamp(abs(steer)*1.2-.2,0,1))*mix(1,ACROSS*(1-l),min(1,s*1.2))*mix(1,EASY[0],g.easy)}};
// how hard it is pulled straight again, x across, firm: what it takes to break it out
const back=(x,firm)=>x<STUCK[0]?firm*x/STUCK[0]:x<STUCK[1]?mix(firm,BACK[0],sst(...STUCK,x)):x<BACK[2]?mix(BACK[0],BACK[1],((x-STUCK[1])/(BACK[2]-STUCK[1]))**1.6):BACK[1]*(1-sst(BACK[2],LOST[0],x));
// how far a heel has dug in on one side, 0 to 1 (g.dug, and g.heel says for which way), key: what he steers, before it has gone through his body, on: whether he brakes. once the rear is out it holds at once, but never for the other side: whoever steers against a drift with the brake down does not throw it over
const digs=(g,dt,key,on)=>{const w=abs(key)>.3?sign(key):0,P=g.path,k=max(P.at(g.s).k*w,P.at(g.s+g.v*.35).k*w,P.at(g.s+g.v*.7).k*w);if(w!==g.over){g.over=w;g.leant=g.dug=0;g.heel=w}else if(w)g.leant+=dt;g.braked=on?g.braked+dt:0;
  g.dug=!on||!w?0:g.drift*w>STUCK[g.out?0:1]?1:g.drift*w<-STUCK[0]?0:min(1,g.dug+dt/mix(SETS[0]*(1+SETS[4]*(g.wx?.on.ice||0))*mix(1,LEANS[2],sst(LEANS[0],LEANS[1],g.leant-g.braked)*sst(LEANS[3],LEANS[4],k))+(g.braked-g.leant>.2?SETS[2]:0),SETS[1],sst(...TIGHT,k))/mix(SETS[3],1,sst(8,14,g.v)));const d=sst(.5,1,g.dug);g.easy=d*sst(...TIGHT,k)*(1-sst(EASY[2],EASY[3],g.v*g.v*k/HOLD/as(g).hold/(g.wx?.grip??1)))*(1-sst(EASY[4],EASY[5],g.v))*(1-sst(...FAR,abs(g.drift)));g.kept=d>.5&&abs(g.drift)>STUCK[1]?g.kept+dt*mix(1,EASY[6],g.easy):max(0,g.kept-2.5*dt);return d};
// one step. key, on: his keys, steer: how far his foot and weight are over by now, brake: how hard he brakes, 0 to 1, a: what turns his way, m/s2, grip: what the runners hold at most
export const slews=(g,dt,steer,brake,a,grip,key,on,need)=>{const digs_=digs(g,dt,key,on),v=max(g.v,1),W=g.wx,q=W?.on,ice=q?.ice||0,snow=q?.snow||0,h=W?.grip??1,x=abs(g.drift),o=sign(g.drift)||sign(steer)||1,rear=PI-x<REAR[0];
  g.load+=(clamp(need*sign(steer)/max(.5,grip),0,1)-g.load)*min(1,dt*4);
  const firm=FIRM*as(g).firm*mix(h,1,.3)*(1-LOAD[0]*g.load**2*sst(LOAD[1],LOAD[2],v)),goes=sst(1.5,5,v),swift=sst(...SWIFT,v),
    keeps=loose(g),heel=(g.heel*steer>0?HEEL*as(g).heel*mix(1,EASY[1],g.easy)*digs_*(1+KEPT[4]*keeps*(1-sst(...SLOW,v))*(1-sst(...LOST,x))):0)*brake*(.55+.45*sst(6,14,v))*(1-sst(...REACH,x)*mix(1,.45+.2*ice,swift)*(1-KEPT[3]*keeps))*(1-.35*ice),lost=sst(...LOST,x)*(1-sst(115*DEG,150*DEG,x)),away=g.spin*o>0;
  let m=steer*(STEERS*(1-.2*ice)*(rear?1.4:steer*o>0?1-.45*sst(...REACH,x):1+SAVES*sst(30*DEG,50*DEG,x))+heel)*goes-o*back(x,firm)*(x<STUCK[1]?1:as(g).back*h*mix(1,KEPT[2],keeps))+(away?o*OFF*lost*(.5+.5*h)*goes:0)+(g.along||0)*HOOKS*sst(32*DEG,48*DEG,x)*(x<PI/2)*goes;
  // backwards it runs quite well by itself. after a moment he puts a foot down
  if(rear){g.behind=g.behind+dt;m+=o*3*(PI-x)/REAR[0];if(g.behind>REAR[1]&&abs(steer)<.3)m+=(g.whirl||o)*4.2*goes}else g.behind=0;
  const dull=mix(mix(mix(DULL[0],DULL[1],ice),DULL[2],snow),DULL[3],sst(62*DEG,84*DEG,x)*(rear?.4:1));
  g.spin+=(m-dull*g.spin-FOLLOWS*DULL[0]*clamp(a/v,-1.2,1.2)*(1-lost)*min(1,x/STUCK[1]))*dt;if(v<1.6)g.spin-=(g.spin+g.drift*2)*min(1,dt*3);
  g.drift=turn(g.drift+g.spin*dt);g.glide=max(0,g.glide-dt/1.1);
  // up on one runner: what they hold across, against his weight. s: how far across the runners are
  {const s=sin(g.drift)**2,k=max(0,h-g.held_)/dt;g.held_=h;g.jolt=g.jolt*exp(-dt/.12)+k*dt*BITES[2]/.12;const c=sst(...WALK,g.v)*as(g).bites*(BITES[0]*h*(1+(v/FAST)**2*(1-ice))+BITES[1]*snow*min(1.4,v/12)*s+g.jolt)*s;g.tips+=(QUICK*(c-TIPS*(1-.42*g.tilt/OVER))-3*g.tips)*dt;g.tilt+=g.tips*dt;if(!g.leads||g.tilt<=0)g.leads=sign(g.drift)||1;if(g.tilt<=0||g.done){g.tilt=0;g.tips=max(0,g.done?0:g.tips)}}   // behind the line nobody falls any more
  tells(g,dt)};
const tells=(g,dt)=>{const x=abs(g.drift),o=sign(g.drift)||1;let q=g.out;
  if(!q){if(x>OUT){g.out={o,t:0,most:x,spin:0,round:0};g.events.push(['drift',o])}}
  else{q.t+=dt;q.most=max(q.most,x);q.spin=max(q.spin*exp(-dt*5),abs(g.spin));if(!q.round&&x>PI/2){q.round=1;g.whirl=sign(g.spin)||o;g.events.push(['spun',o])}
    if(x<IN&&abs(g.spin)<2.5){g.events.push(['caught',q.o,min(1,q.spin/2.5)]);if(!q.round&&q.t>.5&&q.most>16*DEG)g.glide=1;g.out=null}}
  if(g.tilt>=OVER){const c=g.slip+g.drift,s=-g.leads;g.events.push(['tipped',g.leads]);g.tumble(null,{o:s,push:[s*cos(c)*2,-s*sin(c)*2],tips:g.kept>.1?2:1});if(!g.crash){g.tilt=OVER*.6;g.tips=0}}};
// somebody's shoulder, o which way he is thrown, or the bank, turns it. whoever comes into the bank standing far across sticks in it with one end, and the rest goes on: KNOCKS: how hard that throws it up on one runner, by how fast he comes at the bank and by how fast he goes. up to 40 degrees across it falls back, at 60 and 30 km/h it goes over
// SOFTLY: who only touches it, slower than the first, m/s, is not thrown up at all, and from the second on with all of it: else whoever steered against a drift half a second after the word went over at the inner bank of a wide bend
const KNOCKS=[1.6,.36],SOFTLY=[1.2,2.6];
export const knocked=(g,k,o)=>{g.spin+=o*k*1.3};
export const banked=(g,out,o)=>{const s=abs(sin(g.drift));if(s>.4)g.tips+=s*s*(out*KNOCKS[0]+g.v*KNOCKS[1])*sst(...SOFTLY,out);g.spin*=.6};
// how much room it takes to the side as it stands, from its middle, a: how far it is turned against the road, metres
export const takes=(g,a)=>{const Z=g.vehicle.size;return Z.half*abs(sin(a))+Z.wide*abs(cos(a))};
// ---------- over the network there is a number from 0 to 1 for how deep somebody is in a slide, and of a sledge it says how far it stands across, all the way round (net.js, netrace.js). off: how far what was heard is from x, the shorter way round
export const sent=g=>.5+turn(g.drift)/2/PI,heard=n=>(n-.5)*2*PI,off=(n,x)=>turn(heard(n)-x),onto=(g,d)=>{g.drift=turn(g.drift+d)};
// ---------- what flies up. throws: how much, for the picture (view in game.js): by the runners that stand across, by his heels, and what lies there. null while there is nothing. there: how much ice lies so far from him, metres in the world. flies: the snow itself (dust, fx.js), m: where he is, h: which way the road goes there and g how steep, both of them as main.js has them
// NOSE: and where a front runner that digs in (digs.js) throws it up, as heels in vehicles.js
const NOSE=[.02,.60,0];
export const throws=g=>{const x=g.drift||g.skew||0,s=abs(sin(x)),k=s*sst(8*DEG,24*DEG,abs(x))*min(1.5,g.v/12),f=g.dig>0?1.3*sst(.03,.45,g.dig):0,b=max((g.brakes||0)*min(1.3,g.v/11),f),W=g.wx?.on;return g.crash||g.v<1.5||k+b<.03?null:{k,b,s,way:g.slip,ice:W?.ice||0,snow:W?.snow||0,due:g.flung??=[0,0,0,0,0,0],heels:f&&!(g.brakes>.1)?NOSE:g.vehicle.heels,there(x,y){const h=g.path.at(g.s).h;return RUN.ICE?RUN.ICE(g.s+x*sin(h)+y*cos(h),g.u+x*cos(h)-y*sin(h)):0}}};
// three things fly, each with a number of its own for what it is made of (winter.js draws them by it). SPRAY: what the edge throws up, a sheet of grains that opens as it flies and falls back at once. it is what one sees of a drift. MIST: the fine dust of it, flat over the road, left behind, thin and slow to settle. 2: crumbs, small and many, most of them hardly to be seen by themselves, and a few larger ones that fall apart as they fly
// so many of each in a second, off the runners and off his heels, ROOM: so many at most at one time
export const SPRAY=1.25,MIST=.9;const MANY=[[900,250,1150],[420,120,520]],ROOM=1060;
export const flies=(dust,q,m,v,h,g,dt)=>{dust.most=ROOM;const R=(a,b)=>a+(b-a)*Math.random(),V=[sin(h+q.way)*v,cos(h+q.way)*v,-g*v],o=V[0]*m[0]+V[1]*m[1]+V[2]*m[2]<0?-1:1,out=[m[0]*o,m[1]*o],full=()=>dust.P.length>ROOM-160,n=(i,rate)=>{q.due[i]+=rate*dt;const n=q.due[i]|0;q.due[i]-=n;return n},
  // from a place on the sledge, with so much of its speed (f), so fast to the side (s) and up. it left the ground some time since the last picture, not all of it at once, or it would fly in clumps
  off=(x,y,z,f,s,u,size,life,a,grow,k)=>{const t=R(0,dt),w=[V[0]*f+out[0]*s+R(-.35,.35),V[1]*f+out[1]*s+R(-.35,.35),V[2]*f+u];dust.puff([0,1,2].map(i=>m[i]*x+m[4+i]*y+m[8+i]*z+m[12+i]+(w[i]-V[i])*t),w,size,life,a,0,grow,k)},
  crumb=(x,y,f,s,u)=>{if(full())return;const e=R(0,1),big=e>.97,c=(big?R(.007,.014):.0016+.0060*e**4)*(1-.35*q.ice);off(x,y,.02,f,s,u,c,big?R(.45,.9):R(.22,.7),1,big?-c*.6:0,2)};
  // how much there is to throw: on ice only what the steel scrapes off it, in deep snow a wave. it goes ahead of the runner that leads and up, the sledge comes after it, and it falls beside him
  const much=mix(mix(.72,.50,q.ice),1.2,q.snow),fine=1-.45*q.ice,high=(.85+.4*q.snow)*min(1,.5+q.k*.8),[hx,hy,hr]=q.heels,lead=()=>o*(R(0,1)<.72?hr+.010:.010-hr),heel=()=>(R(0,1)<.5?-1:1)*(hx+R(-.035,.045));
  for(let i=n(0,MANY[0][0]*q.k*much);i>0;i--)off(lead(),R(-.46,.34),.012,R(.62,1.02),R(.3,2.7)*high,R(.9,3.5)*high,R(.035,.095)*fine,R(.24,.58),R(.34,.75)*fine*fine,R(.25,.75),SPRAY);
  for(let i=n(1,MANY[0][1]*q.k*much);i>0;i--)off(lead(),R(-.52,.30),.05,R(.18,.62),R(.1,1.5)*high,R(.10,.60)*high,R(.08,.18),R(.5,1.5),R(.26,.55)*fine,R(.40,1.0),MIST);
  for(let i=n(2,MANY[0][2]*q.k*(much+.15));i>0;i--)crumb(lead(),R(-.50,.40),R(.6,1.05),R(.2,3.2)*high,R(.7,4)*high);
  for(let i=n(3,MANY[1][0]*q.b*much);i>0;i--)off(heel(),hy+R(-.06,.10),.012,R(.62,1),R(-.7,.7),R(.5,2),R(.025,.065)*fine,R(.16,.38),R(.24,.52)*fine*fine,R(.2,.5),SPRAY);
  for(let i=n(4,MANY[1][1]*q.b*much);i>0;i--)off(heel(),hy+R(-.10,.08),.04,R(.15,.6),R(-.5,.5),R(.05,.42),R(.06,.13),R(.4,1.1),R(.16,.34)*fine,R(.3,.7),MIST);
  for(let i=n(5,MANY[1][2]*q.b*(much+.12));i>0;i--)crumb(heel(),hy+R(-.04,.12),R(.6,1.05),R(-.9,.9),R(.5,2.5))};
// what is scraped into the snow: by each of the two runners that stand across a band, as wide as the part of it that lies on the road is long across the way (BAND: from the middle to the edge when it runs straight, and what comes to that straight across, metres), and by each heel that brakes a furrow (HEEL_). what was in it lies as a small ridge along the side it was pushed to
// last: where each of the four was. the picture knows such a piece by its number (winter.js): 4 and how wide in centimetres from the middle, below 0 if the ridge lies to the left, and behind the point three parts of four bits: how deep, and how much ice lies at its left and at its right edge
const BAND=[.016,.27],HEEL_=.03;
export const tracks=(dust,last,q,m)=>{const Y=[m[4],m[5]];for(let i=0;i<4;i++){const run=i<2,deep=!q||i===1&&q.heels[2]===0?0:run?q.k>.02?min(1,.15+q.k*1.4):0:min(1,q.b*.9)*.8;if(!deep){last[i]=null;continue}const[hx,hy,hr]=q.heels,x=(i&1?1:-1)*(run?hr:hx),y=run?-.08:hy,p=[0,1,2].map(k=>m[k]*x+m[4+k]*y+m[8+k]*(run?.004:0)+m[12+k]),l=last[i];
  if(!l){last[i]=[...p,0];continue}const dx=p[0]-l[0],dy=p[1]-l[1],d=Math.hypot(dx,dy);if(d<.13)continue;const r=[dy/d,-dx/d],a=Y[0]*r[0]+Y[1]*r[1],f=(Y[0]*dx+Y[1]*dy)/d,side=run?(a*f>0?-1:1):i&1?1:-1,half=run?BAND[0]+BAND[1]*abs(a):HEEL_,n=x=>round(15*clamp(x,0,1)),
    ice=o=>n(q.there(p[0]-m[12]+r[0]*half*o,p[1]-m[13]+r[1]*half*o)),w=side*(4+round(100*half)+(n(deep*(.7+.3*q.snow))*256+ice(-1)*16+ice(1))/4096);
  // where it begins it is as wide as there, and not yet deep
  if(d<3)dust.mark(l[3]?l:[p[0]-dx,p[1]-dy,l[2],side*(4+round(100*half)+(abs(w)*4096%256)/4096)],[...p,w]);last[i]=[...p,w]}};
// ---------- somebody who rides by himself (autopilot and nico in game.js) and knows all this. a: what he was about to do. in a needle where he is too fast to run round it he sets the rear out, holds it at about AIM and lets it catch where the bend ends. everywhere else he keeps it straight. rounds: how much faster he may come to such a bend for that. needle: in how many seconds the next one begins at the speed he has, 0 if there is none within two and a half or if he is in one already
const AIM=25*DEG,NEEDLE=[1/24,1/14];
export const needle=g=>{for(let t=0;t<2.5;t+=.1)if(abs(g.path.at(g.s+g.v*t).k)>1/15)return t;return 0};
// the word for whoever is to be taught it (play.js): while he still has the time to read it (TEACH: seconds before the needle), quick enough to get something out of it (the third, m/s), and does not stand across already. SAVE: what he is told who is about to lose it
const TEACH=[1.3,2.4,10];
export const teach=g=>{if(g.v<TEACH[2]||g.out||abs(g.drift)>STUCK[0])return false;const t=needle(g);return t>=TEACH[0]&&t<TEACH[1]},save=g=>['Steer against it',g.braked>0?'and let go of the brake':'or it goes right round'];
export const rounds=k=>1+.3*sst(...NEEDLE,abs(k));
export const tames=(g,a)=>{if(g.done||g.crash||a.steer===undefined)return a;const P=g.path,v=g.v,x=abs(g.drift),W=g.wx,h=W?.grip??1,Y=g.build.grip;let k=0;for(let d=1;d<3+v*.5;d+=2){const q=P.at(g.s+d).k;if(abs(q)>abs(k))k=q}
  const o=sign(k),far=P.at(g.s+v*.45).k*o,want=abs(k)>1/19&&far>1/32&&v>5&&v*v*abs(k)>.82*9*h*Y,aim=want?o*(AIM+clamp((a.line-g.u)*o*7,-7,7)*DEG):0;
  if(!want&&x<4*DEG&&abs(g.spin)<.25)return a.slide&&abs(a.steer)>.35?{...a,steer:clamp(a.steer,-.35,.35)}:a;
  if(want&&g.drift*o<11*DEG&&g.spin*o<1&&(g.heel!==o&&(g.braked=0),true))return{...a,slide:true,tuck:false,steer:o,side:o};
  const ice=W?.on.ice||0,dull=mix(DULL[0],DULL[1],ice),slide=want?v*v*abs(k)>HOLD*as(g).hold*h*Y*.92:a.slide,m=dull*clamp((aim-g.drift)*3.2-g.spin*.4,-1.6,1.6)+sign(g.drift)*back(x,FIRM*as(g).firm*h)*(x<STUCK[1]?1:as(g).back*h)*(aim?1:.3)+FOLLOWS*DULL[0]*clamp(v*k,-1.2,1.2)*(want?1:0);
  return{...a,slide,tuck:false,steer:clamp(m/(STEERS+(slide?HEEL*as(g).heel*.7:0)),-1,1)}};
