// The other way down from Tratza, 1650 m up above Pany in the Prättigau (Graubünden): the road to Küblis as far as Börtji, there round the needle curve into Nuoiserstrasse, and by way of Plattis, Buchen and Lunden down to the edge of Schiers. The real one, metre for metre, like the road to Küblis: line, heights and widths from the surveyors (run-schiers-course.js), the houses, streams, side roads and woods beside it as well.
// What a run may hold is told in k2/RUNS.md. As far as FORK this world and that of the road to Küblis are the same. As far as Buchen it is a lane for one car, without lines, which falls by more than a tenth nearly all the way; from there on two cars get past each other
import {ROADS} from './roads.js';
import {STEP,US,TAB} from './run-schiers-ground.js';
import {X0,Y0,PANZER,LEN,HEAD,TOPZ,HW,SEGS,FORK} from './run-schiers-course.js';
import {alpine} from './run-kueblis-look.js';
import PACES from './run-schiers-paces.js';import PAVED from './run-schiers-sides.js';import HOUSES from './run-schiers-walls.js';
import {Sides,bytes} from './sides.js';import {Walls} from './walls.js';
const D=Math.PI/180,BASE=690;   // BASE: so many metres above the sea lies height 0 of this world
const COURSE=[[2,0,SEGS[1]/1e4]];for(let i=0;i<SEGS.length;i+=2)COURSE.push([LEN,SEGS[i]/1e5,SEGS[i+1]/1e4]);
const START=75,FINISH=10450;
export const NARROW=6745;export {FORK};
export const HALF=s=>{const f=Math.max(0,Math.min(HW.length-1.001,s/20)),i=Math.floor(f);return(HW[i]+(HW[i+1]-HW[i])*(f-i))/100};
// the tight bends, found from the line itself: where one begins and ends, its smallest radius, and which way it goes
export const BEND=(()=>{const o=[];let q=null;for(let i=0;i<SEGS.length/2;i++){const k=SEGS[i*2]/1e5,s=2+i*LEN;if(Math.abs(k)>1/36){if(q&&Math.sign(k)===q.dir&&s-q.to<20){q.to=s+LEN;q.k=Math.max(q.k,Math.abs(k));q.turn+=k*LEN}else o.push(q={from:s-LEN,to:s+LEN,k:Math.abs(k),dir:Math.sign(k),turn:k*LEN})}}return o.map(q=>({...q,R:1/q.k,deg:q.turn/D}))})();
const part=x=>Math.round(START+x*(FINISH-START));
const RIGHT=[1.95,1.08,2.6],BEHIND=[-.55,1.12,2.95],HIGH=[1.2,1.45,2.9];
export const TURN=119;   // how far this world is turned against the compass, degrees: as that of the road to Küblis
export default{name:'schiers',title:'Low Sun',dir:'assets-schiers/',TURN,own:ROADS.find(r=>r.name==='schiers').own,WITH:'kueblis',sheets:7,LAYERS:31,ROAD:BEND,HALF,PLATES_TO:PANZER,SIDES:new Sides(PAVED),WALLS:new Walls(HOUSES),SUNK:[2204,2246],FORK:{AT:FORK,TO:'kueblis',NAME:'Schiers and Rüti',SAY:'turn right',PAST:2240,SHUT:2246,SLOW:[11.5,2222]},FORK2:{AT:7790,TO:'rueti',NAME:'Schiers',SAY:'turn right',PAST:7815,SHUT:7821,SLOW:[11.5,7802]},
// PAINT: the white lines as they lie on the real road, read off the aerial picture at a tenth of a metre (real/schiers/close.py). LINES: side, from, to, and where a line is broken how long a stroke and the gap behind it are. -1 is the left edge, 1 the right one, 0 the middle. nothing else is painted from the fork on
// BRIDGES: from where to where the road is carried by a bridge, with a stream below it: at Mittellunden, over the Seebach, and two more below it. the model of the ground is cut out under each of them
PAINT:{FROM:FORK+2,LINES:[[-1,7277.5,7282.5,.5,.5],[-1,7283,7308],[-1,7308.5,7314,.5,.5],[-1,7314.5,7365],[-1,7365.5,7374,.5,.5],[-1,7374.5,7465],[-1,7465.5,7472,.5,.5],[-1,7472.5,7630.5],[-1,7784.5,7794],[-1,7794.5,7803,.5,.5],[-1,7803.5,8034],[-1,10394,10586],[1,7277,7328.5],[1,7559.5,7850.5],[1,10398.5,10474],[1,10474.5,10480,.5,.5],[1,10480.5,10586],[0,10392.5,10426.5,4,2],[0,10432.5,10586,3,6]]},BRIDGES:[[8571,8596],[9019,9033],[9599,9615],[10135,10149]],TWIN:{TO:'rueti',AT:7790},ENV:40,PACE:60,
LOD:[[/^fir/,[30,92]],[/^tree/,[26,84]],[/^g[A-E]$/,[11,34]]],REACH:[[/^(fir|tree)/,9000],[/^g[A-E]$/,210]],WINDS:[9000,9000,1],TRUNKS:{firA:[.30,20],firB:[.28,18],firC:[.24,14],treeA:[.34,5],treeB:[.26,4]},
START:[START,17,0],ENTRY:'tuck',GUIDED:START+40,OPENING:{up:1.04,back:3.0,level:.6,room:.35},
BENDS:BEND.filter(b=>b.from>300&&Math.abs(b.deg)>40).slice(0,1).map(p=>({at:Math.round(p.from-24),end:Math.round(p.to-4),v:.92*Math.sqrt(15*p.R)})),TIPS:[START+25,START+190],
// cars only below Buchen, where two get past each other. all the places are picked from k2/sight.mjs: one sees a car there 60 m before one is there. WILD: right-hand bends that somebody in a hurry really cuts, and that one can see into for 90 m
WIDE:[NARROW,1e9],CARS:[
  {at:7065,dir:-1,v:12,col:[.34,.045,.028]},
  {at:7419,dir:-1,v:22,col:[.008,.045,.34],wild:1},
  {at:7690,dir:-1,v:12.5,col:[.40,.40,.38]},
  {at:7930,dir:-1,v:13.5,col:[.62,.46,.03]},
  {at:8275,dir:-1,v:12.5,col:[.58,.52,.40]},
  {at:8610,dir:-1,v:13,col:[.09,.10,.12]},
  {at:8942,dir:-1,v:23,col:[.36,.37,.38],wild:1},
  {at:9125,dir:-1,v:13,col:[.16,.035,.05]},
  {at:9480,dir:-1,v:23,col:[.05,.10,.05],wild:1},
  {at:9630,dir:-1,v:13,col:[.030,.08,.13]},
  {at:9990,dir:-1,v:13,col:[.55,.50,.42]},
  {at:10225,dir:-1,v:13.5,col:[.050,.10,.050]},
  {at:9850,dir:1,v:12,col:[.42,.42,.40]}],
MEET:[6855,7065,7250,7395,7500,7690,7930,8030,8130,8275,8385,8440,8610,8755,8850,8905,9080,9125,9290,9365,9472,9530,9630,9780,9850,9935,9990,10160,10225,10290],
BUSY:[11,14],WILD:[7419,8684,8942,9098,9220,9480,9556],WILDS:[2,4],PLATES:'GR',BUS:['SCHIERS','PANY'],PAIRS:[7505],FLOCKS:[],
// TOW: where a pickup draws one along (tow.js): the flat stretch at 1 to 2 %
TOW:[[8560,8885]],
EVENTS:{rocks:[],works:[],slow:[{at:8400,v:8},{at:9540,v:8}],queue:[{at:7470,len:42}]},
FLY:[[0,BEHIND],[PANZER+40,BEHIND],[FORK+60,BEHIND],[NARROW,BEHIND],[6940,RIGHT],[7100,BEHIND],[7330,BEHIND],[7460,RIGHT],[7570,BEHIND],[7700,HIGH],[7840,BEHIND],[8040,RIGHT],[8290,HIGH],[8470,BEHIND],[8520,BEHIND],[8650,RIGHT],[8850,RIGHT],[8990,BEHIND],[9045,BEHIND],[9130,RIGHT],[9300,HIGH],[9530,RIGHT],[9760,BEHIND],[9980,RIGHT],[10230,HIGH],[10370,BEHIND],[FINISH,RIGHT]],
MIDDLE:[0,0],PLACES:[90,520,1040,1500,2040,2200,2700,3300,4100,4900,5500,6200,6750,7200,7800,8500,9200,9900,10300],SURVEY:[0,1040,3300,5500,7200,9200],STOP:FINISH+30,PAR:773,EVEN:true,SHADE:true,GLOOM:.10,
PACES,NICO:{FIRST:679,FASTEST:560,SLOWEST:736,NEAR:[569,635],TIGHT:[564,622],DEMO:662,NERVE:{fear:[.85,-.2],brake:[10.5,8,7],up:1.07},OWN:[part(.5),part(.7)],RISE:[part(.0),part(.12)],TIRE:[part(.54),part(.91)],MOST:860},
BRAKE:[10,6.4,2,.6,.8],shaders:alpine,
make({RHW,clamp,mix}){
const TOP=0,PARK=[FINISH+22,-(HALF(FINISH+22)+1.62)],JOINT={at:2,x:X0,y:Y0,z:TOPZ-BASE,h:HEAD+TURN*D};
const T=new Int16Array(bytes(TAB).buffer),n=US.length*2,rows=T.length/n,hillAt=s=>0,ledgeAt=s=>0;
// how high the ground lies above the middle of the road, beside it. from a table with a row every STEP metres: first the places on the right, then those on the left. US: metres from the edge of the asphalt
function profile(s,u){const a=Math.abs(u)-HALF(s);if(a<=US[0])return -.02-.05*clamp((a+.05)/.4,0,1);const f=clamp(s/STEP,0,rows-1.001),i=Math.floor(f),t=f-i,o=u>0?0:US.length;let j=0;while(j<US.length-2&&a>US[j+1])j++;const w=clamp((a-US[j])/(US[j+1]-US[j]),0,1.5),g=(r,c)=>T[r*n+o+c]*.005;return mix(mix(g(i,j),g(i,j+1),w),mix(g(i+1,j),g(i+1,j+1),w),t)}
return{COURSE,TOP,FINISH,PARK,JOINT,hillAt,ledgeAt,profile}}};
