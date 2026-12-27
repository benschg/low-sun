// The road over the Albula pass, its southern side: from the hump behind the pass, 2301 m, down to the first houses of La Punt in the Engadin (Graubünden), 6.5 km and 512 m of fall. The real one, metre for metre: line, heights and widths from the surveyors (run-lapunt-course.js).
// What a run may hold is told in k2/RUNS.md. It is seven metres wide, with a broken white line in the middle down to 5940, and from there on with lines along its edges. It does not rise after the start
import {STEP,US,TAB} from './run-lapunt-ground.js';
import {TURN,BASE,START,FINISH,X0,Y0,LEN,HEAD,TOPZ,HW,SEGS} from './run-lapunt-course.js';
import {ROADS} from './roads.js';import {look} from './run-albula-look.js';
import PAVED from './run-lapunt-sides.js';import HOUSES from './run-lapunt-walls.js';
import {Sides} from './sides.js';import {Walls} from './walls.js';
const D=Math.PI/180;
const COURSE=[[2,0,SEGS[1]/1e4]];for(let i=0;i<SEGS.length;i+=2)COURSE.push([LEN,SEGS[i]/1e5,SEGS[i+1]/1e4]);
export {TURN};
export const HALF=s=>{const f=Math.max(0,Math.min(HW.length-1.001,s/20)),i=Math.floor(f);return(HW[i]+(HW[i+1]-HW[i])*(f-i))/100};
// the tight bends, found from the line itself: where one begins and ends, its smallest radius, and which way it goes
export const BEND=(()=>{const o=[];let q=null;for(let i=0;i<SEGS.length/2;i++){const k=SEGS[i*2]/1e5,s=2+i*LEN;if(Math.abs(k)>1/36){if(q&&Math.sign(k)===q.dir&&s-q.to<20){q.to=s+LEN;q.k=Math.max(q.k,Math.abs(k));q.turn+=k*LEN}else o.push(q={from:s-LEN,to:s+LEN,k:Math.abs(k),dir:Math.sign(k),turn:k*LEN})}}return o.map(q=>({...q,R:1/q.k,deg:q.turn/D}))})();
const part=x=>Math.round(START+x*(FINISH-START));
const RIGHT=[1.95,1.08,2.6],BEHIND=[-.55,1.12,2.95],HIGH=[1.2,1.45,2.9];
const GUIDED=START+200;
const SHARP=BEND.filter(b=>b.from>GUIDED);const WARN=[SHARP.find(b=>Math.abs(b.deg)>40),...SHARP.filter(b=>Math.abs(b.deg)>110).slice(0,2)].filter(Boolean);
export default{name:'lapunt',title:'Low Sun',dir:'assets-lapunt/',own:ROADS.find(r=>r.name==='lapunt')?.own??/^(world|probes)/,WITH:'kueblis',TURN,sheets:7,LAYERS:32,ROAD:BEND,HALF,WALLS:new Walls(HOUSES),SIDES:new Sides(PAVED),ENV:40,PACE:60,
// BRIDGES: the Ova d'Alvra passes below, and a track
BRIDGES:[[1134,1163],[2913,2926]],
// PAINT: the white lines as they lie there, found in three flights (albula/real/marks.py, paint.py). LINES: side, 0 the middle, from, to, and where a line is broken how long a stroke and the gap behind it are
PAINT:{FROM:0,LINES:[[0,-0.4,47.4,3.2,5.674],[0,50.1,53.3],[0,55.8,59],[0,62.11,277.8,3.3,5.543],[0,283.03,596.7,3.3,5.561],[0,601.25,888.4,3.3,5.564],[0,893.98,933.1,3.4,5.49],[0,935.37,947.8,3.45,5.3],[0,951.1,954.6],[0,958.17,1096.7,3.4,5.596],[0,1102.43,1134.7,3.35,6.225],[0,1140.24,1312.1,3.2,5.667],[0,1317.5,1579.2,3.4,5.5],[0,1583.93,1640.5,3.4,5.425],[0,1646.51,2014.4,3.3,6.042],[0,2019.05,2461.2,3.3,5.651],[0,2467.11,2863.9,3.4,5.536],[0,2867.7,2871.1],[0,2874.94,2933.1,3.5,5.577],[0,2937.31,3281.4,3.3,5.662],[0,3286.23,3540.4,3.3,5.652],[0,3544.85,3637.4,3.4,5.5],[0,3644.05,3737.3,3.3,5.677],[0,3742.78,4023.6,3.3,5.645],[0,4029.12,4347.3,3.3,5.69],[0,4353.05,4374.7,3.4,5.65],[0,4377.82,4474.2,3.4,5.88],[0,4479.07,4636.5,3.3,5.755],[0,4642.37,4690.8,3.25,5.737],[0,4695.02,4745.1,3.1,6.247],[0,4751.68,4834.3,3.3,6.587],[0,4839.79,4901.8,3.3,6.459],[0,4907.52,4938.4,3.25,5.9],[0,4940.8,5024.6,3.4,5.509],[0,5067.07,5250.7,3.6,5.39],[0,5256.55,5278.5,3.5,5.65],[0,5280.6,5287.5],[0,5292.72,5358.7,3.5,5.398],[0,5364.3,5467.4,3.35,5.698],[0,5472.56,5492.8,3.2,5.225],[0,5499.3,5520,3,5.75],[0,5526.27,5538.5,2.95,6.1],[0,5545,5549.3],[0,5553.4,5799.5,3.2,5.791],[0,5804.59,5940.7,3.2,5.645],[1,5944,6002],[1,6002.5,6028,0.9,0.6],[1,6028.5,6290],[1,6329,6425],[1,6435,6457],[1,6457.5,6466.5,0.5,0.5],[1,6489,6502],[1,6502.5,6511,0.5,0.5],[1,6511.5,6797],[-1,6234,6257],[-1,6257.5,6262.5,0.5,0.5],[-1,6323,6509],[-1,6744.5,6754,0.5,0.5],[-1,6786,7001],[-1,7001.5,7013,0.5,0.5],[-1,7022,7069.5]]},
LOD:[[/^firD/,[18,60]],[/^fir/,[30,92]],[/^tree/,[26,84]],[/^shrub/,[20,62]],[/^g[A-E]$/,[11,34]]],REACH:[[/^(firD|shrub)/,520],[/^(fir|tree)/,9000],[/^g[A-E]$/,210]],WINDS:[9000,9000,1],TRUNKS:{firA:[.30,20],firB:[.28,18],firC:[.24,14],treeA:[.34,5],treeB:[.26,4]},
START:[START,10,0],ENTRY:'tuck',GUIDED,OPENING:{up:1.04,back:3.0,level:.6,room:.35},
BENDS:WARN.map(p=>({at:Math.round(p.from-45),end:Math.round(p.to-4),v:.92*Math.sqrt(15*p.R)})),TIPS:[GUIDED+20,155],
CARS:[],MEET:[],WIDE:[0,1e9],BUSY:[0,0],WILD:[],WILDS:[0,0],PLATES:'GR',PAIRS:[],FLOCKS:[],EVENTS:{rocks:[],works:[],slow:[],queue:[]},
FLY:[[0,BEHIND],[60,BEHIND]],MIDDLE:[0,0],PLACES:[part(0),part(.5),part(1)],SURVEY:[part(0),part(.5)],STOP:FINISH+30,PAR:480,EVEN:true,LEE:false,SHADE:true,GLOOM:.10,
NICO:{FIRST:430,FASTEST:340,SLOWEST:480,NEAR:[350, 400],TIGHT:[345, 395],DEMO:380,NERVE:{fear:[.85,-.2],brake:[10.5,8,7],up:1.07},OWN:[part(.5),part(.7)],RISE:[part(.0),part(.12)],TIRE:[part(.54),part(.91)],MOST:600},
BRAKE:[10,6.4,2,.6,.8],shaders:look({name:'lapunt',PICS:[[19,-2600,-1500,3600],[28,900,-1500,3600],[30,-2200,-600,1900],[31,-350,-650,1900]]}),
make({RHW,clamp,mix}){
const TOP=0,PARK=[FINISH+22,-(HALF(FINISH+22)+1.62)],JOINT={at:2,x:X0,y:Y0,z:TOPZ-BASE,h:HEAD+TURN*D};
const B=Uint8Array.from(atob(TAB),c=>c.charCodeAt(0)),T=new Int16Array(B.buffer),n=US.length*2,rows=T.length/n,hillAt=s=>0,ledgeAt=s=>0;
// how high the ground lies above the middle of the road, beside it. from a table with a row every STEP metres: first the places on the right, then those on the left. US: metres from the edge of the asphalt
function profile(s,u){const a=Math.abs(u)-HALF(s);if(a<=US[0])return -.02-.05*clamp((a+.05)/.4,0,1);const f=clamp(s/STEP,0,rows-1.001),i=Math.floor(f),t=f-i,o=u>0?0:US.length;let j=0;while(j<US.length-2&&a>US[j+1])j++;const w=clamp((a-US[j])/(US[j+1]-US[j]),0,1.5),g=(r,c)=>T[r*n+o+c]*.005;return mix(mix(g(i,j),g(i,j+1),w),mix(g(i+1,j),g(i+1,j+1),w),t)}
return{COURSE,TOP,FINISH,PARK,JOINT,hillAt,ledgeAt,profile}}};
