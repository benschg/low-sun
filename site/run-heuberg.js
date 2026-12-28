// The road from the Fideriser Heuberge, 2000 m up on the other side of the Prättigau (Graubünden), down to Fideris and on to its station by the main road through the valley: Heubergstrasse and Fideriserstrasse, 12.8 km and 1232 m of fall. The real one, metre for metre, like the road to Küblis: line, heights and widths from the surveyors (run-heuberg-course.js).
// What a run may hold is told in k2/RUNS.md. As far as PANZER the road is of nearly white concrete, in truth as well. As far as NARROW, the village of Fideris, it is a lane for one car, without lines; from there on it is six metres wide, with white lines along its edges from 11280 on and none in the middle. It never rises
import {ROADS} from './roads.js';
import {STEP,US,TAB} from './run-heuberg-ground.js';
import {TURN,BASE,START,FINISH,PANZER,X0,Y0,LEN,HEAD,TOPZ,HW,SEGS} from './run-heuberg-course.js';
import {alpine,CONC,GRAVEL} from './run-heuberg-look.js';
import PACES from './run-heuberg-paces.js';import PAVED from './run-heuberg-sides.js';import HOUSES from './run-heuberg-walls.js';
import {Sides,bytes} from './sides.js';import {Walls} from './walls.js';
const D=Math.PI/180;
const COURSE=[[2,0,SEGS[1]/1e4]];for(let i=0;i<SEGS.length;i+=2)COURSE.push([LEN,SEGS[i]/1e5,SEGS[i+1]/1e4]);
export const NARROW=11120;export {TURN,PANZER};
export const HALF=s=>{const f=Math.max(0,Math.min(HW.length-1.001,s/20)),i=Math.floor(f);return(HW[i]+(HW[i+1]-HW[i])*(f-i))/100};
// the tight bends, found from the line itself: where one begins and ends, its smallest radius, and which way it goes
export const BEND=(()=>{const o=[];let q=null;for(let i=0;i<SEGS.length/2;i++){const k=SEGS[i*2]/1e5,s=2+i*LEN;if(Math.abs(k)>1/36){if(q&&Math.sign(k)===q.dir&&s-q.to<20){q.to=s+LEN;q.k=Math.max(q.k,Math.abs(k));q.turn+=k*LEN}else o.push(q={from:s-LEN,to:s+LEN,k:Math.abs(k),dir:Math.sign(k),turn:k*LEN})}}return o.map(q=>({...q,R:1/q.k,deg:q.turn/D}))})();
const part=x=>Math.round(START+x*(FINISH-START));
const RIGHT=[1.95,1.08,2.6],BEHIND=[-.55,1.12,2.95],HIGH=[1.2,1.45,2.9];
const GUIDED=START+260;   // the steepest piece of the whole road lies right behind the start, and at its foot three needle curves and one more tight bend follow each other without a pause, from 178 to 332. to let go of a newcomer before them or between them would be to let him fall. his own keys count all the same, as far as the bends allow
// what a newcomer is warned of: the first bend after that for which one has to brake, and the first two needle curves. a good two seconds before it begins
const SHARP=BEND.filter(b=>b.from>GUIDED);const WARN=[SHARP.find(b=>Math.abs(b.deg)>40),...SHARP.filter(b=>Math.abs(b.deg)>110).slice(0,2)];
export default{name:'heuberg',title:'Low Sun',dir:'assets-heuberg/',own:ROADS.find(r=>r.name==='heuberg')?.own??/^(world|probes)/,WITH:'kueblis',TURN,sheets:7,LAYERS:32,ROAD:BEND,HALF,WALLS:new Walls(HOUSES),SIDES:new Sides(PAVED),ENV:52,PACE:60,
// CONC: from here to there the lane is of concrete, poured in one piece, so nothing rattles as it does over the slabs of the road to Küblis. GRAVEL: this stretch has no asphalt. BRIDGES: a track passes below
CONC,GRAVEL,BRIDGES:[[7552,7563]],
// PAINT: the white lines along both edges as they lie there, read off the aerial picture at a tenth of a metre (heuberg/real/paint.py). LINES: side, from, to, and where a line is broken how long a stroke and the gap behind it are. nothing else is painted
PAINT:{FROM:0,LINES:[[-1,11280.5,11287.2],[-1,11287.8,11294.6,0.52,0.52],[-1,11295,11676.1],[-1,11676.7,11683.8,0.52,0.52],[-1,11684.3,11779.7],[-1,11780.2,11787.1,0.52,0.52],[-1,11787.4,12428.3],[-1,12428.7,12434.5,0.52,0.52],[-1,12434.8,12849.7],[-1,12850.2,12867.3,0.52,0.52],[-1,12867.6,13013.7],[-1,13014.2,13019.1,0.52,0.52],[-1,13019.5,13059.1],[-1,13059.5,13073.6,0.52,0.52],[-1,13074,13116.6],[1,11281.1,11384.9],[1,11406.4,11604.3],[1,11604.8,11614.9,0.52,0.52],[1,11615.3,11673.1],[1,11673.6,11698.5,0.52,0.52],[1,11699,11909.9],[1,11910.4,11922.1,0.52,0.52],[1,11922.6,11966.7],[1,11967.3,11974.1,0.52,0.52],[1,11974.5,12263],[1,12263.5,12273.6,0.52,0.52],[1,12274,13007.7],[1,13008.3,13014.9,0.52,0.52],[1,13015.4,13067.3],[1,13067.8,13088.7,0.52,0.52],[1,13089.1,13096.8],[1,13097.3,13115.4,0.52,0.52],[1,13115.8,13117.1]]},
LOD:[[/^firD/,[18,60]],[/^fir/,[30,92]],[/^tree/,[26,84]],[/^shrub/,[20,62]],[/^g[A-E]$/,[11,34]]],REACH:[[/^(firD|shrub)/,520],[/^(fir|tree)/,9000],[/^g[A-E]$/,210]],WINDS:[9000,9000,1],TRUNKS:{firA:[.30,20],firB:[.28,18],firC:[.24,14],treeA:[.34,5],treeB:[.26,4]},
START:[START,10,0],ENTRY:'tuck',GUIDED,OPENING:{up:1.04,back:3.0,level:.6,room:.35},
BENDS:WARN.map(p=>({at:Math.round(p.from-45),end:Math.round(p.to-4),v:.92*Math.sqrt(15*p.R)})),TIPS:[GUIDED+20,155],   // the hint for sliding comes up as the board is thrown for him the first time
// cars come up only where two get past each other, as on the other roads: below the village, and at six places of the lane that have four metres of asphalt for 20 m to each side. at all of them, and 18 m to each side, one has the car in view for two and a half seconds and mostly for four and more before one meets it, by the height models of the surveyors (LIST=1 k2/meet.mjs)
// CARS: on the very first ride. dir 1: goes the rider's way
CARS:[
  {at:5176,dir:-1,v:12,col:[.34,.045,.028]},
  {at:8606,dir:-1,v:12.5,col:[.62,.46,.03]},
  {at:10230,dir:-1,v:12.5,col:[.09,.10,.12]},
  {at:11245,dir:-1,v:13,col:[.55,.50,.42]},
  {at:11500,dir:-1,v:13.5,col:[.030,.08,.13]},
  {at:11782,dir:-1,v:22,col:[.008,.045,.34],wild:1},
  {at:11990,dir:-1,v:13,col:[.16,.035,.05]},
  {at:12252,dir:-1,v:13,col:[.050,.10,.050]},
  {at:12790,dir:-1,v:12.5,col:[.58,.52,.40]}],
MEET:[5176,8606,9310,10230,10590,10752,11170,11250,11430,11510,11590,11770,11910,11990,12180,12252,12430,12770,12835],
// WIDE: with several people a car turns in now and then where the road between them is empty (race.js), only from here to there
// BUSY: how many cars come up on one ride, from and to. WILD: right-hand bends one can see into, where somebody in a hurry may come up on the wrong side of the line, and how many of them there are
NARROW,WIDE:[NARROW,1e9],BUSY:[8,10],WILD:[11780,12425],WILDS:[1,2],PLATES:'GR',BUS:['FIDERIS','HEUBERGE'],PAIRS:[11490],FLOCKS:[],
EVENTS:{rocks:[],works:[],slow:[{at:11905,v:8},{at:12440,v:8}],queue:[{at:11440,len:42}]},
FLY:[[0,BEHIND],[NARROW,BEHIND],[NARROW+60,RIGHT],[11700,RIGHT],[11745,BEHIND],[11850,BEHIND],[11910,HIGH],[12200,HIGH],[12280,BEHIND],[12390,BEHIND],[12460,RIGHT],[12630,RIGHT],[12680,BEHIND],[12760,BEHIND],[12830,RIGHT]],
MIDDLE:[0,0],PLACES:[90,240,580,1040,1640,2170,2300,2910,3300,3960,4660,5180,5890,6500,6940,7560,8280,8620,9100,9640,10200,10400,10700,10930,11060,11400,11790,12270,12690,12880],SURVEY:[0,1040,2300,4660,6500,8620,10400,11060],STOP:FINISH+30,PAR:869,EVEN:true,LEE:false,SHADE:true,GLOOM:.10,
PACES,NICO:{FIRST:774,FASTEST:624,SLOWEST:862,NEAR:[637,720],TIGHT:[630,706],DEMO:695,NERVE:{fear:[.85,-.2],brake:[10.5,8,7],up:1.07},OWN:[part(.5),part(.7)],RISE:[part(.0),part(.12)],TIRE:[part(.54),part(.91)],MOST:1040},
BRAKE:[10,6.4,2,.6,.8],shaders:alpine,   // when whoever rides by himself slides (autopilot in game.js): earlier than on the road to Küblis, for bends of nine metres at the foot of steep pieces. as on the road to Schiers. with 2.5 and 1.5 for the third and fourth he is 6 s faster, but of three or four who start together one or two are pushed off the road at 260
make({RHW,clamp,mix}){
const TOP=0,PARK=[FINISH+22,-(HALF(FINISH+22)+1.62)],JOINT={at:2,x:X0,y:Y0,z:TOPZ-BASE,h:HEAD+TURN*D};
const B=Uint8Array.from(atob(TAB),c=>c.charCodeAt(0)),T=new Int16Array(B.buffer),n=US.length*2,rows=T.length/n,hillAt=s=>0,ledgeAt=s=>0;
// how high the ground lies above the middle of the road, beside it. from a table with a row every STEP metres: first the places on the right, then those on the left. US: metres from the edge of the asphalt
function profile(s,u){const a=Math.abs(u)-HALF(s);if(a<=US[0])return -.02-.05*clamp((a+.05)/.4,0,1);const f=clamp(s/STEP,0,rows-1.001),i=Math.floor(f),t=f-i,o=u>0?0:US.length;let j=0;while(j<US.length-2&&a>US[j+1])j++;const w=clamp((a-US[j])/(US[j+1]-US[j]),0,1.5),g=(r,c)=>T[r*n+o+c]*.005;return mix(mix(g(i,j),g(i,j+1),w),mix(g(i+1,j),g(i+1,j+1),w),t)}
return{COURSE,TOP,FINISH,PARK,JOINT,hillAt,ledgeAt,profile}}};
