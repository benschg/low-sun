// The road over the Albula pass, its southern side: from the hump behind the pass, 2301 m, down to the first houses of La Punt in the Engadin (Graubünden), 6.5 km and 512 m of fall. The real one, metre for metre: line, heights and widths from the surveyors (run-lapunt-course.js).
// What a run may hold is told in k2/RUNS.md. So far this is only the bare line on flat ground, to see whether it can be ridden (TRACKS.md, stage 3)
import {STEP,US,TAB} from './run-lapunt-ground.js';
import {TURN,BASE,START,FINISH,X0,Y0,LEN,HEAD,TOPZ,HW,SEGS} from './run-lapunt-course.js';
import {alpine} from './run-kueblis-look.js';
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
export default{name:'lapunt',title:'Low Sun',dir:'assets-lapunt/',own:/^(world|probes)/,WITH:'kueblis',TURN,ROAD:BEND,HALF,PACE:60,BRIDGES:[],
START:[START,10,0],ENTRY:'tuck',GUIDED,OPENING:{up:1.04,back:3.0,level:.6,room:.35},
BENDS:WARN.map(p=>({at:Math.round(p.from-45),end:Math.round(p.to-4),v:.92*Math.sqrt(15*p.R)})),TIPS:[GUIDED+20,155],
CARS:[],MEET:[],WIDE:[0,1e9],BUSY:[0,0],WILD:[],WILDS:[0,0],PLATES:'GR',PAIRS:[],FLOCKS:[],EVENTS:{rocks:[],works:[],slow:[],queue:[]},
FLY:[[0,BEHIND],[60,BEHIND]],MIDDLE:[0,0],PLACES:[part(0),part(.5),part(1)],SURVEY:[part(0),part(.5)],STOP:FINISH+30,PAR:480,EVEN:true,LEE:false,SHADE:true,GLOOM:.10,
NICO:{FIRST:430,FASTEST:340,SLOWEST:480,NEAR:[350, 400],TIGHT:[345, 395],DEMO:380,NERVE:{fear:[.85,-.2],brake:[10.5,8,7],up:1.07},OWN:[part(.5),part(.7)],RISE:[part(.0),part(.12)],TIRE:[part(.54),part(.91)],MOST:600},
BRAKE:[10,6.4,2,.6,.8],shaders:alpine,
make({RHW,clamp,mix}){
const TOP=0,PARK=[FINISH+22,-(HALF(FINISH+22)+1.62)],JOINT={at:2,x:X0,y:Y0,z:TOPZ-BASE,h:HEAD+TURN*D};
const B=Uint8Array.from(atob(TAB),c=>c.charCodeAt(0)),T=new Int16Array(B.buffer),n=US.length*2,rows=T.length/n,hillAt=s=>0,ledgeAt=s=>0;
// how high the ground lies above the middle of the road, beside it. from a table with a row every STEP metres: first the places on the right, then those on the left. US: metres from the edge of the asphalt
function profile(s,u){const a=Math.abs(u)-HALF(s);if(a<=US[0])return -.02-.05*clamp((a+.05)/.4,0,1);const f=clamp(s/STEP,0,rows-1.001),i=Math.floor(f),t=f-i,o=u>0?0:US.length;let j=0;while(j<US.length-2&&a>US[j+1])j++;const w=clamp((a-US[j])/(US[j+1]-US[j]),0,1.5),g=(r,c)=>T[r*n+o+c]*.005;return mix(mix(g(i,j),g(i,j+1),w),mix(g(i+1,j),g(i+1,j+1),w),t)}
return{COURSE,TOP,FINISH,PARK,JOINT,hillAt,ledgeAt,profile}}};
