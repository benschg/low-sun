// the course and the lane as points of the Swiss grid, for the pictures
import fs from 'fs';import * as W from '/home/claude/site/world.js';import run,{TURN,HALF} from '/home/claude/site/run-kueblis.js';W.use(run);
import {laneOf} from '/home/claude/site/lane.js';
const C=JSON.parse(fs.readFileSync('/home/claude/k/real/course.json')),D=Math.PI/180,cT=Math.cos(TURN*D),sT=Math.sin(TURN*D),toEN=(x,y)=>[C.e+x*cT-y*sT,C.n+y*cT+x*sT];
const path=new W.Path(),lane=laneOf(path),o={len:path.len,fin:W.FINISH,p:[],lane:[],a:lane.a,L:lane.L,b:lane.b};
for(let s=0;s<path.len-1;s+=1){const p=path.at(s),[e,n]=toEN(p.x,p.y);o.p.push([s,+e.toFixed(3),+n.toFixed(3),+(p.h-TURN*D).toFixed(5),+HALF(s).toFixed(3),+p.k.toFixed(5),+p.g.toFixed(4),+p.z.toFixed(2)])}
// and how far the asphalt of the lane is drawn to its left and right, from the road at its top to the road at its bottom (land.mjs, about ten seconds)
const{laneW,END}=await import('/home/claude/k2/land.mjs');
for(let s=lane.a;s<=lane.a+lane.L;s+=.5){const p=lane.at(s),[e,n]=toEN(p.x,p.y),on=s>lane.a+2&&s<END+2;o.lane.push([s,+e.toFixed(3),+n.toFixed(3),+(p.h-TURN*D).toFixed(5),+lane.half(s).toFixed(3),+p.z.toFixed(2),on?+laneW(s,-1).toFixed(3):0,on?+laneW(s,1).toFixed(3):0])}
fs.writeFileSync('/home/claude/streets/out/course.json',JSON.stringify(o));console.log(o.len,o.fin,o.a,o.L,o.b);
