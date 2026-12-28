// The road over the Albula pass, its northern side: from the pass, 2309 m, by Preda and through Bergün, past the Bergüner Stein down to Filisur (Graubünden), 20 km and 1260 m of fall. The real one, metre for metre: line, heights and widths from the surveyors (run-filisur-course.js). It climbs three times, as in truth: before Preda, before Bergün and behind it.
// What a run may hold is told in k2/RUNS.md. It is six metres wide and more, with a broken white line in the middle down to 1220, and from there on mostly with lines along its edges. The railway crosses it five times
import {STEP,US,TAB} from './run-filisur-ground.js';
import {TURN,BASE,START,FINISH,X0,Y0,LEN,HEAD,TOPZ,HW,SEGS} from './run-filisur-course.js';
import {ROADS} from './roads.js';import {look} from './run-albula-look.js';
import PAVED from './run-filisur-sides.js';import HOUSES from './run-filisur-walls.js';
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
export default{name:'filisur',title:'Low Sun',dir:'assets-filisur/',own:ROADS.find(r=>r.name==='filisur')?.own??/^(world|probes)/,WITH:'kueblis',TURN,sheets:7,LAYERS:42,ROAD:BEND,HALF,WALLS:new Walls(HOUSES),SIDES:new Sides(PAVED),ENV:82,PACE:40,
// BRIDGES: over the Alvra and its side streams, and at 8498 over the railway
BRIDGES:[[3358,3400],[4060,4071],[7325,7341],[8486,8510],[9614,9636],[10043,10057],[10248,10282],[12023,12037],[13793,13817],[17684,17704]],
// PAINT: the white lines as they lie there, found in three flights (albula/real/marks.py, paint.py). LINES: side, 0 the middle, from, to, and where a line is broken how long a stroke and the gap behind it are
PAINT:{FROM:0,LINES:[[0,2.36,31.5,3.1,5.5],[0,37.28,112.4,3.1,5.87],[0,118.39,211.3,3.1,5.86],[0,216.63,605.2,3.2,5.76],[0,614.21,888,3.3,5.71],[0,893.9,979.2,3.15,5.95],[0,984.41,1215.6,3.35,5.75],[0,2350.57,2422.7,1.65,7.13],[0,2423.4,2425.1],[0,2426.9,2431.5],[0,2433.47,2443.6,1.75,6.4],[0,4227.32,4284.2,1.35,7.88],[0,4285.5,4287],[0,4376.1,4377.3],[0,4381.12,4426,1.55,7.08],[0,4428.7,4433.3],[0,4435.8,4437.6],[0,5866.1,5867.8],[0,5980.6,6040.4,4.2,5.03],[0,8853.6,8858.2],[0,15410.9,15412.2],[0,15422.4,15443.7,2,7.6],[0,20374.3,20469.8,3.5,5.68],[0,20471.8,20476.5],[0,20478.2,20482.6],[0,20483.9,20488.8],[0,20490.1,20494.7],[0,20496.3,20501.1],[0,20502.5,20507.2],[0,20509.1,20513.6],[0,20515.1,20556,3.95,5.24],[-1,1223,13084.5],[1,1223,13084.5],[-1,13892,20555.5],[1,13892,20555.5]]},
// WINDS: from no place does one see the road, or what stands 8 m high beside it, farther along it than 5900 m (by the bare ground)
LOD:[[/^firD/,[18,60]],[/^fir/,[30,92]],[/^tree/,[26,84]],[/^shrub/,[20,62]],[/^g[A-E]$/,[11,34]],[/^boul/,[11,36]],[/^rock/,[7,20]],[/^stone/,[5,12]]],REACH:[[/^boul/,240],[/^(firD|shrub)/,520],[/^(fir|tree)/,9000],[/^g[A-E]$/,210]],WINDS:[6500,6500,1],TRUNKS:{firA:[.30,20],firB:[.28,18],firC:[.24,14],treeA:[.34,5],treeB:[.26,4]},
START:[START,10,0],ENTRY:'tuck',GUIDED,OPENING:{up:1.04,back:3.0,level:.6,room:.35},
BENDS:WARN.map(p=>({at:Math.round(p.from-45),end:Math.round(p.to-4),v:.92*Math.sqrt(15*p.R)})),TIPS:[GUIDED+20,155],
// CARS: on the very first ride. dir -1: comes up the road. MEET, WILD: found by albula/k2/meet.mjs as on the south side: the car is in view for 2.5 seconds at least before one meets it
CARS:[{at:1080,dir:-1,v:12.5,col:[.34,.045,.028]},{at:2260,dir:-1,v:13.5,col:[.09,.10,.12]},{at:3480,dir:-1,v:12,col:[.55,.50,.42]},{at:4640,dir:-1,v:13,col:[.62,.46,.03]},{at:5920,dir:-1,v:12.5,col:[.030,.08,.13]},{at:7200,dir:-1,v:13.5,col:[.16,.035,.05]},{at:8500,dir:-1,v:12,col:[.42,.43,.44]},{at:9620,dir:-1,v:13,col:[.06,.16,.09]},{at:10920,dir:-1,v:12.5,col:[.34,.045,.028]},{at:12180,dir:-1,v:13.5,col:[.09,.10,.12]},{at:13520,dir:-1,v:12,col:[.55,.50,.42]},{at:14760,dir:-1,v:13,col:[.62,.46,.03]},{at:15980,dir:-1,v:12.5,col:[.030,.08,.13]},{at:17320,dir:-1,v:13.5,col:[.16,.035,.05]},{at:18560,dir:-1,v:12,col:[.42,.43,.44]},{at:2500,dir:-1,v:22,col:[.008,.045,.34],wild:1}],
MEET:[380,520,640,840,1080,1200,1320,1620,1800,1920,2120,2260,2480,2740,3080,3220,3340,3480,3880,4100,4520,4640,4820,4940,5060,5320,5500,5620,5920,6180,6400,6840,7080,7200,7340,7500,7620,7740,8000,8380,8500,8660,9240,9460,9620,9980,10500,10920,11080,11200,11560,11680,11820,12180,12320,12440,12600,12820,12940,13060,13180,13520,13640,13900,14020,14140,14260,14380,14500,14620,14760,14940,15860,15980,16220,16400,16520,16700,16960,17080,17320,17540,17660,17780,17900,18060,18200,18320,18440,18560,18680,18800,18980,19140,19260,19400,19520,19640,19840],WIDE:[0,1e9],BUSY:[19,25],WILD:[1620,3060,3480,9460,16420],WILDS:[2,4],PLATES:'GR',PAIRS:[],FLOCKS:[],EVENTS:{rocks:[],works:[],slow:[{at:4640,v:8},{at:11200,v:8},{at:17540,v:8}],queue:[]},
FLY:[[0,BEHIND],[60,BEHIND]],MIDDLE:[0,0],PLACES:[part(0),part(.5),part(1)],SURVEY:[part(0),part(.5)],STOP:FINISH+30,PAR:1350,EVEN:true,LEE:false,SHADE:true,GLOOM:.10,
NICO:{FIRST:1220,FASTEST:1034,SLOWEST:1343,NEAR:[1053,1150],TIGHT:[1043,1134],DEMO:1127,NERVE:{fear:[.85,-.2],brake:[10.5,8,7],up:1.07},OWN:[part(.5),part(.7)],RISE:[part(.0),part(.12)],TIRE:[part(.54),part(.91)],MOST:1800},
BRAKE:[10,6.4,2,.6,.8],shaders:look({name:'filisur',GREY:true,WOOD:1.5,PICS:[[19,2750,-6400,3600],[28,50,-5950,3600],[30,-1850,-3800,3600],[31,-3150,-1100,3600],[32,-5450,1350,3600],[33,-7100,2850,3600],[34,3650,-5800,2500],[35,1650,-5900,2500],[36,-350,-4850,2500],[37,-1600,-3300,2500],[38,-2100,-1300,2500],[39,-3550,700,2500],[40,-5500,2500,2500],[41,-6650,3550,2500]]}),
make({RHW,clamp,mix}){
const TOP=0,PARK=[FINISH+22,-(HALF(FINISH+22)+1.62)],JOINT={at:2,x:X0,y:Y0,z:TOPZ-BASE,h:HEAD+TURN*D};
const B=Uint8Array.from(atob(TAB),c=>c.charCodeAt(0)),T=new Int16Array(B.buffer),n=US.length*2,rows=T.length/n,hillAt=s=>0,ledgeAt=s=>0;
// how high the ground lies above the middle of the road, beside it. from a table with a row every STEP metres: first the places on the right, then those on the left. US: metres from the edge of the asphalt
function profile(s,u){const a=Math.abs(u)-HALF(s);if(a<=US[0])return -.02-.05*clamp((a+.05)/.4,0,1);const f=clamp(s/STEP,0,rows-1.001),i=Math.floor(f),t=f-i,o=u>0?0:US.length;let j=0;while(j<US.length-2&&a>US[j+1])j++;const w=clamp((a-US[j])/(US[j+1]-US[j]),0,1.5),g=(r,c)=>T[r*n+o+c]*.005;return mix(mix(g(i,j),g(i,j+1),w),mix(g(i+1,j),g(i+1,j+1),w),t)}
return{COURSE,TOP,FINISH,PARK,JOINT,hillAt,ledgeAt,profile}}};
