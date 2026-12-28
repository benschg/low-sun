// The road from Tratza, 1650 m up above Pany in the Prättigau (Graubünden), by way of Castanna, Pany and Luzein down to the edge of Küblis: the real one, metre for metre. Where it runs, how it falls and how wide it is come from the surveyors (run-kueblis-course.js), and so do the houses, streams, side roads and woods beside it.
// What a run may hold is told in k2/RUNS.md. As far as the fork above Castanna it is a gravel road in truth, and lies under slabs of concrete here (PANZER). The first four kilometres are a lane for one car, without lines; then follows the road to Küblis, with white lines along its edges and none in the middle, as it is there
import {ROADS} from './roads.js';
import {STEP,US,TAB} from './run-kueblis-ground.js';
import {X0,Y0,SHIFT,PANZER,LEN,HEAD,TOPZ,HW,SEGS} from './run-kueblis-course.js';
import {alpine} from './run-kueblis-look.js';
import {FROM,TO,HALFW,LINE} from './run-kueblis-cut.js';
import PACES from './run-kueblis-paces.js';import PAVED from './run-kueblis-sides.js';import HOUSES from './run-kueblis-walls.js';
import {Sides,bytes} from './sides.js';import {Walls} from './walls.js';
const D=Math.PI/180,BASE=690;   // BASE: so many metres above the sea lies height 0 of this world
const COURSE=[[2,0,SEGS[1]/1e4]];for(let i=0;i<SEGS.length;i+=2)COURSE.push([LEN,SEGS[i]/1e5,SEGS[i+1]/1e4]);
const START=75,FINISH=6590+SHIFT,NARROW=1130+SHIFT;
export const HALF=s=>{const f=Math.max(0,Math.min(HW.length-1.001,s/20)),i=Math.floor(f);return(HW[i]+(HW[i+1]-HW[i])*(f-i))/100};
// the tight bends, found from the line itself: where one begins and ends, its smallest radius, and which way it goes
export const BEND=(()=>{const o=[];let q=null;for(let i=0;i<SEGS.length/2;i++){const k=SEGS[i*2]/1e5,s=2+i*LEN;if(Math.abs(k)>1/36){if(q&&Math.sign(k)===q.dir&&s-q.to<20){q.to=s+LEN;q.k=Math.max(q.k,Math.abs(k));q.turn+=k*LEN}else o.push(q={from:s-LEN,to:s+LEN,k:Math.abs(k),dir:Math.sign(k),turn:k*LEN})}}return o.map(q=>({...q,R:1/q.k,deg:q.turn/D}))})();
// the places below were found when the road began at Castanna: D_ is what has come on top since
const D_=SHIFT-665,at_=l=>l.map(x=>x+D_);
const part=x=>Math.round(START+x*(FINISH-START));
const RIGHT=[1.95,1.08,2.6],LEFT=[-1.95,1.08,2.6],BEHIND=[-.55,1.12,2.95],HIGH=[1.2,1.45,2.9];
export const TURN=119;   // how far this world is turned against the compass, degrees: the sun of these roads then stands in the west, over the valley, as on a summer evening
export default{FORK:{AT:2204,TO:'schiers',NAME:'Küblis',SAY:'straight on',PAST:2240,SHUT:2256},name:'kueblis',title:'Low Sun',dir:'assets-kueblis/',own:ROADS.find(r=>r.name==='kueblis').own,sheets:7,LAYERS:31,ROAD:BEND,HALF,PLATES_TO:PANZER,CUT:{FROM,TO,HALFW,LINE,NAME:'Rathausgasse, closed to traffic'},SIDES:new Sides(PAVED),
// the walls on either side where the railway crosses over the road, just before the finish (schiers/k2/town.mjs): how far they stand from the middle of it, every two metres. whoever falls there stays before them, and so does the camera. behind: one can also lie behind them
WALL:{behind:true,...Object.fromEntries(['L','R'].map(k=>[k,Array.from({length:Math.ceil(FINISH/2)+20},(_,i)=>FINISH-2*i>5&&FINISH-2*i<33?4.55:99)]))},
WALLS:new Walls(HOUSES),ENV:40,PACE:60,
LOD:[[/^fir/,[30,92]],[/^tree/,[26,84]],[/^g[A-E]$/,[11,34]]],REACH:[[/^(fir|tree)/,9000],[/^g[A-E]$/,210]],WINDS:[9000,9000,1],TRUNKS:{firA:[.30,20],firB:[.28,18],firC:[.24,14],treeA:[.34,5],treeB:[.26,4]},
START:[START,17,0],ENTRY:'tuck',GUIDED:START+40,OPENING:{up:1.04,back:3.0,level:.6,room:.35},
BENDS:BEND.filter(b=>b.from>300&&Math.abs(b.deg)>40).slice(0,1).map(p=>({at:Math.round(p.from-24),end:Math.round(p.to-4),v:.92*Math.sqrt(15*p.R)})),TIPS:[START+25,START+190],
WIDE:[NARROW,1e9],CARS:[
  {at:D_+2805,dir:-1,v:12,col:[.34,.045,.028]},
  {at:D_+3565,dir:-1,v:13.5,col:[.62,.46,.03]},
  {at:D_+2050,dir:-1,v:12.5,col:[.40,.40,.38]},
  {at:D_+3262,dir:-1,v:22,col:[.008,.045,.34],wild:1},
  {at:D_+3930,dir:-1,v:13,col:[.09,.10,.12]},
  {at:D_+4202,dir:-1,v:23,col:[.36,.37,.38],wild:1},
  {at:D_+4625,dir:-1,v:13.5,col:[.55,.50,.42]},
  {at:D_+4976,dir:-1,v:23,col:[.008,.045,.34],wild:1},
  {at:D_+5370,dir:-1,v:13,col:[.16,.035,.05]},
  {at:D_+5665,dir:-1,v:13,col:[.030,.08,.13]},
  {at:D_+6032,dir:-1,v:23.5,col:[.05,.10,.05],wild:1},
  {at:D_+6770,dir:-1,v:12.5,col:[.58,.52,.40]},
  {at:D_+7000,dir:-1,v:13,col:[.050,.10,.050]},
  {at:D_+6495,dir:1,v:12,col:[.42,.42,.40]}],
MEET:at_([1900,2050,2300,2570,2720,2870,3020,3170,3320,3480,3630,3780,3930,4140,4290,4450,4600,4750,4900,5060,5210,5370,5530,5710,5860,6010,6160,6310,6460,6610,6770,6940,7100]),
// BUSY: how many cars come up the valley on one ride, from and to. WILD: right-hand bends one can see into, where somebody in a hurry may come up on the wrong side of the line, and how many of them there are
BUSY:[17,21],WILD:at_([2364,3032,3262,3462,4202,4442,4538,4976,5568,5866,6032,6296,6854]),WILDS:[4,6],PLATES:'GR',BUS:['KÜBLIS','PANY'],PAIRS:[4865+D_],FLOCKS:[],
EVENTS:{rocks:[],works:[],slow:[{at:D_+3115,v:8},{at:D_+5915,v:8}],queue:[{at:D_+4815,len:42}]},
FLY:[[0,BEHIND],[PANZER+40,BEHIND],[NARROW,BEHIND],[NARROW+60,RIGHT],[2225+D_,BEHIND],[2705+D_,RIGHT],[3365+D_,HIGH],[3665+D_,RIGHT],[4045+D_,BEHIND],[4225+D_,RIGHT],[4665+D_,HIGH],[4965+D_,RIGHT],[5365+D_,BEHIND],[5565+D_,RIGHT],[6065+D_,BEHIND],[6225+D_,RIGHT],[6725+D_,BEHIND],[6985+D_,RIGHT]],
MIDDLE:[0,0],PLACES:[90,520,1040,1500,2040,...at_([330,640,1000,1450,1780,1965,2425,2865,3315,3715,4081,4465,4915,5185,5425,5765,6100,6465,6775,6935,7160,7240])],SURVEY:[0,1040,...at_([700,1565,2365,3365,5365,6965])],STOP:FINISH+30,PAR:601,EVEN:true,LEE:false,SHADE:true,GLOOM:.10,
PACES,NICO:{FIRST:537,FASTEST:440,SLOWEST:596,NEAR:[447,502],TIGHT:[443,492],DEMO:505,NERVE:{fear:[.85,-.2],brake:[10.5,8,7],up:1.07},OWN:[part(.5),part(.7)],RISE:[part(.0),part(.12)],TIRE:[part(.54),part(.91)],MOST:720},
shaders:alpine,
make({RHW,clamp,mix}){
const TOP=0,PARK=[FINISH+22,-(HALF(FINISH+22)+1.62)],JOINT={at:2,x:X0,y:Y0,z:TOPZ-BASE,h:HEAD+TURN*D};
const T=new Int16Array(bytes(TAB).buffer),n=US.length*2,rows=T.length/n,hillAt=s=>0,ledgeAt=s=>0;
// how high the ground lies above the middle of the road, beside it. from a table with a row every STEP metres: first the places on the right, then those on the left. US: metres from the edge of the asphalt
function profile(s,u){const a=Math.abs(u)-HALF(s);if(a<=US[0])return -.02-.05*clamp((a+.05)/.4,0,1);const f=clamp(s/STEP,0,rows-1.001),i=Math.floor(f),t=f-i,o=u>0?0:US.length;let j=0;while(j<US.length-2&&a>US[j+1])j++;const w=clamp((a-US[j])/(US[j+1]-US[j]),0,1.5),g=(r,c)=>T[r*n+o+c]*.005;return mix(mix(g(i,j),g(i,j+1),w),mix(g(i+1,j),g(i+1,j+1),w),t)}
return{COURSE,TOP,FINISH,PARK,JOINT,hillAt,ledgeAt,profile}}};
