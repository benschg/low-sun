// The third way down from Tratza, 1650 m up above Pany in the Prättigau (Graubünden), and the shortest: the road to Schiers as far as below Buchen; there, where that one turns round a needle curve, straight on into Josäbodenstrasse, and over a stream down to the hamlet of Rüti. The real one, metre for metre, like the other two: line, heights and widths from the surveyors (run-rueti-course.js).
// What a run may hold is told in run-coast.js. As far as FIRST this world and that of the road to Küblis are the same, as far as FORK this one and that of the road to Schiers. As far as Buchen it is a lane for one car, from NARROW on two cars get past each other, and from ALONE on it is a lane again. Nowhere before the finish does it rise. Behind it the real road climbs 3.5 m to a crest, and there the ride rolls out
import {ROADS} from './roads.js';
import {STEP,US,TAB} from './run-rueti-ground.js';
import {X0,Y0,PANZER,LEN,HEAD,TOPZ,HW,SEGS,FORK} from './run-rueti-course.js';
import {alpine} from './run-kueblis-look.js';
import PAVED from './run-rueti-sides.js';
import {Sides,bytes} from './sides.js';
const D=Math.PI/180,BASE=690;   // BASE: so many metres above the sea lies height 0 of this world
const COURSE=[[2,0,SEGS[1]/1e4]];for(let i=0;i<SEGS.length;i+=2)COURSE.push([LEN,SEGS[i]/1e5,SEGS[i+1]/1e4]);
const START=75,FINISH=8822;
export const FIRST=2204,NARROW=6745,ALONE=7810;export {FORK};
export const HALF=s=>{const f=Math.max(0,Math.min(HW.length-1.001,s/20)),i=Math.floor(f);return(HW[i]+(HW[i+1]-HW[i])*(f-i))/100};
// the tight bends, found from the line itself: where one begins and ends, its smallest radius, and which way it goes
export const BEND=(()=>{const o=[];let q=null;for(let i=0;i<SEGS.length/2;i++){const k=SEGS[i*2]/1e5,s=2+i*LEN;if(Math.abs(k)>1/36){if(q&&Math.sign(k)===q.dir&&s-q.to<20){q.to=s+LEN;q.k=Math.max(q.k,Math.abs(k));q.turn+=k*LEN}else o.push(q={from:s-LEN,to:s+LEN,k:Math.abs(k),dir:Math.sign(k),turn:k*LEN})}}return o.map(q=>({...q,R:1/q.k,deg:q.turn/D}))})();
const part=x=>Math.round(START+x*(FINISH-START));
const RIGHT=[1.95,1.08,2.6],BEHIND=[-.55,1.12,2.95];
export const TURN=119;   // how far this world is turned against the compass, degrees: as that of the road to Küblis
// the second fork, below Buchen, where the road to Schiers turns off round its needle curve and this one goes straight on. what either road says of it is told in the form of FORK below, and MOUTH is the paved mouth of Josäbodenstrasse in the form of mouth.js: corners as metres to the right of the middle of this road and metre of it, after the aerial picture. fork.js knows one fork only until now: tried out there as if this were the one (../k2/second.mjs); what it needs for both on one ride is told in ../HANDOFF.md
export const SECOND={rueti:{AT:FORK,TO:'schiers',NAME:'Rüti',SAY:'straight on',PAST:7815,SHUT:7828},schiers:{AT:FORK,TO:'rueti',NAME:'Schiers',SAY:'turn right',PAST:7815,SHUT:7821,SLOW:[11.5,7802]},
MOUTH:{ON:'rueti',TO:'schiers',from:7782,to:7826,apart:7808,fast:14,poly:[[-3.6,7788],[-3.6,7800],[-3.05,7806.5],[-2.4,7814],[-1.9,7820],[-1.83,7827],[1.83,7827],[1.9,7820],[2.3,7815],[2.8,7810],[3.6,7807],[5.1,7805.8],[7.2,7805.8],[10.2,7805.8],[12.4,7805.3],[10.9,7799.3],[8.2,7799.3],[6,7798.3],[4.5,7796.4],[3.7,7793.7],[3.6,7788]]}};
// PAINT: the white lines, as run-schiers.js tells them, up to the fork the same. beyond it nothing is painted on the lane. those of the road to Schiers that begin in the mouth lie across this road and are drawn from ../real/paint.json. BRIDGES: the one over the stream above the hamlet
export default{name:'rueti',title:'Low Sun',dir:'assets-rueti/',TURN,own:ROADS.find(r=>r.name==='rueti')?.own??/^(world|probes)/,WITH:'kueblis',sheets:7,LAYERS:31,ROAD:BEND,HALF,PLATES_TO:PANZER,SIDES:new Sides(PAVED),FORK:{AT:FIRST,TO:'kueblis',NAME:'Rüti',SAY:'turn right',PAST:2240,SHUT:2246,SLOW:[11.5,2222]},
PAINT:{FROM:FIRST+2,LINES:[[-1,7277.5,7282.5,.5,.5],[-1,7283,7308],[-1,7308.5,7314,.5,.5],[-1,7314.5,7365],[-1,7365.5,7374,.5,.5],[-1,7374.5,7465],[-1,7465.5,7472,.5,.5],[-1,7472.5,7630.5],[-1,7784.5,7792.5],[1,7277,7328.5],[1,7559.5,7792.5]]},BRIDGES:[[8579,8586]],ENV:40,PACE:60,
LOD:[[/^fir/,[30,92]],[/^tree/,[26,84]],[/^g[A-E]$/,[11,34]]],REACH:[[/^(fir|tree)/,9000],[/^g[A-E]$/,210]],WINDS:[9000,9000,1],TRUNKS:{firA:[.30,20],firB:[.28,18],firC:[.24,14],treeA:[.34,5],treeB:[.26,4]},
START:[START,17,0],ENTRY:'tuck',GUIDED:START+40,OPENING:{up:1.04,back:3.0,level:.6,room:.35},
BENDS:BEND.filter(b=>b.from>300&&Math.abs(b.deg)>40).slice(0,1).map(p=>({at:Math.round(p.from-24),end:Math.round(p.to-4),v:.92*Math.sqrt(15*p.R)})),TIPS:[START+25,START+190],
// cars come up only between NARROW and the fork, at the same places as on the road to Schiers (k2/sight.mjs there: one sees a car 60 m before one is at it, at the place of WILD for 90 m)
CARS:[{at:7065,dir:-1,v:12,col:[.34,.045,.028]},{at:7419,dir:-1,v:22,col:[.008,.045,.34],wild:1},{at:7690,dir:-1,v:12.5,col:[.40,.40,.38]}],
MEET:[6855,7065,7250,7395,7500,7690],BUSY:[2,4],WILD:[7419],WILDS:[0,1],PLATES:'GR',PAIRS:[],FLOCKS:[],
EVENTS:{rocks:[],works:[],slow:[],queue:[]},
FLY:[[0,BEHIND],[NARROW,BEHIND],[NARROW+60,RIGHT],[FORK-120,RIGHT],[FORK-40,BEHIND]],
MIDDLE:[0,0],PLACES:[90,520,1040,1500,2040,2200,2700,3300,4100,4900,5500,6200,6750,7200,7770,7900,8110,8240,8340,8570,8700,8810],SURVEY:[0,1040,3300,5500,7200,8240],STOP:FINISH+64,PAR:630,EVEN:true,LEE:false,SHADE:true,GLOOM:.10,
NICO:{FIRST:558,FASTEST:461,SLOWEST:613,NEAR:[469,525],TIGHT:[464,515],DEMO:528,NERVE:{fear:[.85,-.2],brake:[10.5,8,7],up:1.07},OWN:[part(.5),part(.7)],RISE:[part(.0),part(.12)],TIRE:[part(.54),part(.91)],MOST:740},
BRAKE:[10,6.4,2,.6,.8],shaders:(name,s)=>alpine(name,s,true),   // when whoever rides by himself slides (autopilot in game.js). the fourth number is low so that he does not let go of a slide just before a needle curve: a new one would come too late there
make({RHW,clamp,mix}){
const TOP=0,PARK=[FINISH+52,-(HALF(FINISH+52)+2.1)],JOINT={at:2,x:X0,y:Y0,z:TOPZ-BASE,h:HEAD+TURN*D};
const T=new Int16Array(bytes(TAB).buffer),n=US.length*2,rows=T.length/n,hillAt=s=>0,ledgeAt=s=>0;
// how high the ground lies above the middle of the road, beside it. from a table with a row every STEP metres: first the places on the right, then those on the left. US: metres from the edge of the asphalt
function profile(s,u){const a=Math.abs(u)-HALF(s);if(a<=US[0])return -.02-.05*clamp((a+.05)/.4,0,1);const f=clamp(s/STEP,0,rows-1.001),i=Math.floor(f),t=f-i,o=u>0?0:US.length;let j=0;while(j<US.length-2&&a>US[j+1])j++;const w=clamp((a-US[j])/(US[j+1]-US[j]),0,1.5),g=(r,c)=>T[r*n+o+c]*.005;return mix(mix(g(i,j),g(i,j+1),w),mix(g(i+1,j),g(i+1,j+1),w),t)}
return{COURSE,TOP,FINISH,PARK,JOINT,hillAt,ledgeAt,profile}}};
