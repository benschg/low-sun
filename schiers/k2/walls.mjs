// The houses the camera has to know, for either road: every drawn building (walls, town.mjs) that stands closer than NEAR metres to paving one can ride on, written to site/run-<name>-walls.js. It takes the paving as the game reads it, so it runs after the build has written run-<name>-sides.js (build.mjs calls it at the end). node walls.mjs [schiers]
import fs from 'fs';import {run,path,lane,W,SD} from './land.mjs';import {walls,KEEP} from './houses.mjs';import {OFF as NEW,NAME,SITE} from './place.mjs';
// node walls.mjs paving [schiers]: only the paving for the game, without building the world
if(process.argv.includes('paving')){console.log('squares of paving',SD.give(SITE+`run-${NAME}-sides.js`,walls));process.exit()}
// a road that lies in the one game folder brings a world.js of its own along with it, which has to know the road as well
{const own=await import(SITE+'world.js');if(own.RUN!==run)own.use(run)}
const{over,bound,widthOf}=await import(SITE+'sides.js'),NEAR=10,R=48;
const d=new Float64Array(walls.length).fill(1e9),grid=new Map();walls.forEach((w,i)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=(Math.floor(w[0]/R)+a)*1e4+Math.floor(w[1]/R)+b;(grid.get(k)||grid.set(k,[]).get(k)).push(i)}});
const from=([x,y,c,s,w,l],px,py)=>Math.hypot(Math.max(0,Math.abs((px-x)*c+(py-y)*s)-w),Math.max(0,Math.abs((py-y)*c-(px-x)*s)-l));
for(const[P,a,b]of[[path,1,path.len-1],...(lane?[[lane,lane.a,lane.a+lane.L]]:[])])for(let s=a;s<b;s++)for(const o of[1,-1]){const p=P.at(s),far=bound(P,s,o)+.6;for(let u=0;u<=far;u++){if(u>widthOf(P,s)&&over(P,s,o*u)>0)break;const x=p.x+Math.cos(p.h)*u*o,y=p.y-Math.sin(p.h)*u*o;for(const i of grid.get(Math.floor(x/R)*1e4+Math.floor(y/R))||[])d[i]=Math.min(d[i],from(walls[i],x,y))}}
const cm=v=>Math.round(v*100),rows=walls.filter((w,i)=>d[i]<NEAR).map(([x,y,c,s,w,l,eave,top,out])=>[cm(x),cm(y),Math.round(Math.atan2(s,c)*1e4),cm(w),cm(l),cm(eave),cm(top),cm(out)].join()),file=`run-${run.name}-walls.js`;
fs.writeFileSync(SITE+file,`// The houses close to paving one can ride on, for the camera (walls.js), eight numbers each, in centimetres: the middle x and y, which way its width points (1/10000 radian), half the width and half the depth, the height of its eaves and of its ridge, how far the roof hangs over. Written by the build of this road (schiers/k2/walls.mjs)\nexport default[\n${rows.join(',\n')}];\n`);
console.log(file,rows.length,'of',walls.length,'houses,',(fs.statSync(SITE+file).size/1e3).toFixed(1)+' kB'+(NEW?`, ${KEEP.length} of the first road's to choose from`:''));
