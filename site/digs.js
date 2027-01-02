// What too much gives on a sledge with a runner ahead of him (dives in vehicles.js). In loose snow its front runner ploughs, and the more so the more of his weight lies on it: whoever stays ducked over the bar there at speed feels it bite and shake, is told to sit up, and if he does not he goes over the bar. Sitting up or braking, with his weight back, it only costs him speed, as loose snow always does. Nothing of this is chance: the same keys in the same snow do the same
import {clamp,mix,sst} from './world.js';
const {max,min,sign}=Math;
// DEEP: how much of what lies under him has to be loose for it, FAST: and how fast he has to be, m/s: none of it below the first, all of it from the second on. TAKES: seconds until he goes over, where both are so, GIVES: how much faster than that it comes free again once he sits up. SAYS: at what share of that time he is told: he has more than half of it left. BITES: what it costs him meanwhile, m/s2
const DEEP=[.45,.80],FAST=[9.5,15],TAKES=1.9,GIVES=3,SAYS=.36,BITES=2.2;
const ploughs=(g,snow=g.wx?.on.snow||0)=>sst(...DEEP,snow)*sst(...FAST,g.v)*g.vehicle.dives;
// one step of the ride. yes: he is over the bar
export const digs=(g,dt)=>{const w=g.done||g.along?0:ploughs(g)*sst(.5,.9,g.tuck),was=g.dig||0,d=g.dig=max(0,was+(w>.05?w/TAKES:-GIVES/TAKES)*dt);if(!d)return false;
  g.v=max(g.build.floor??3,g.v-BITES*sst(.1,1,d)*dt);g.hit=max(g.hit||0,.34*sst(.15,1,d));if(d>=SAYS&&was<SAYS)g.events.push(['digs']);
  if(d<1)return false;g.dig=0;const o=sign(g.vu)||1;g.tumble(null,{o,push:[o*.4,2.6],tips:3});return!!g.crash};
// what is said to whoever went over, and what to do about it. f: his fall. tips: 3 over the bar, 2 in a drift with the heel in, 1 in a drift without (drift.js)
export const felled=(f,v)=>f.tips===3?'over the bar: sit up in loose snow':`tipped over: ${f.tips>1?'let go of the '+v.slows.toLowerCase():'steer against it'} sooner`;
// somebody who rides by himself (game.js) knows it: he sits up before such snow. a: what he was about to do
export const wary=(g,a)=>a.tuck&&ploughs(g)>.15?{...a,tuck:false}:a;
