// what the new road takes over from the finished world of the first one (site/assets-kueblis), so that nobody can tell the two apart before the fork: plants, houses, ground and light, to the last digit. after the first road was built again, build the new one again too
import fs from 'fs';import {world} from './pack.mjs';import {LIGHT} from './lights.mjs';import {path,PATH0,W,foot,inside} from './land.mjs';import {OFF as NEW,SITE,SAME,REAL} from './place.mjs';
// in the light that is worked out now, which has to be there already
const first=NEW?world(SITE+'assets-kueblis/',LIGHT):{};export const LJ=first.LJ;
// whose land a point is: 1 it lies nearest to the stretch both roads share, 2 to the first road beyond the fork, 0 to the new road. decided for squares of 8 m
const pts=(p,a,b)=>{const o=[];for(let s=a;s<b;s+=8){const q=p.at(s);o.push(q.x,q.y)}return o},lines=to=>({L:NEW?[pts(path,to,path.len-1),pts(path,0,to),pts(PATH0,2260,PATH0.len-1)]:[],known:new Map()}),LAND=lines(SAME),GREEN=lines(SAME+50),look=(x,y,{L:LINES,known}=LAND)=>{const i=Math.floor(x/8),j=Math.floor(y/8),k=i*1e5+j;let v=known.get(k);if(v===undefined){const X=i*8+4,Y=j*8+4,d=LINES.map(L=>{let b=1e18;for(let n=0;n<L.length;n+=2){const e=(L[n]-X)**2+(L[n+1]-Y)**2;if(e<b)b=e}return b});v={side:d[0]<=d[1]&&d[0]<=d[2]?0:d[1]<=d[2]?1:2,d:Math.sqrt(Math.min(d[0],d[1]))};known.set(k,v)}return v};
export const side=(x,y)=>NEW?look(x,y).side:0,away=(x,y)=>look(x,y).d,green=(x,y)=>NEW?look(x,y,GREEN).side:0;   // away: metres to the road that is built. green: the same as side for the plants, which go on 50 m farther as on the first road: in the game the worlds change where one sees that far ahead
export const J=first.J;
const raw=first.raw;
export const words=(off,n)=>new Uint32Array(first.L.buffer,off,n);   // of its sky and surroundings
const whole=h=>{const s=h&0x8000?-1:1,e=h>>>10&31,m=h&1023;return s*(e?2**(e-15)*(1+m/1024):2**-14*m/1024)};
// a net as the builder has it before it is written: ten numbers a point, and four of light
export const mesh=k=>{const m=J.mesh[k],F=new Float32Array(raw.buffer,m.off,m.n*12),H=new Uint16Array(raw.buffer,m.off,m.n*24),V=new Float32Array(m.n*10),l=new Float32Array(m.n*4);for(let i=0;i<m.n;i++){V.set(F.subarray(i*12,i*12+10),i*10);for(let c=0;c<4;c++)l[i*4+c]=whole(H[i*24+20+c])}return{V,l,n:m.n,grid:m.grid,I:m.ni?new Uint32Array(raw.buffer,m.ioff,m.ni):null}};
// the plants of the first road that stand on its land. what is far from the new road is a flat picture there
const FARK={firA:'far_fir0',firB:'far_fir1',firC:'far_fir2',treeA:'far_leaf0',treeB:'far_leaf1'};
export function plants(add){const n=[0,0];for(const[k,q]of Object.entries(J.inst)){const F=new Float32Array(raw.buffer,q.off,q.n*7),U=new Uint32Array(raw.buffer,q.off,q.n*7);for(let i=0;i<q.n;i++){const[x,y,z,c]=F.subarray(i*7,i*7+4),o={x,y,z,c,raw:[...U.subarray(i*7+4,i*7+7)]};if(!green(x,y)||k==='flag')continue;
    if(q.all){add(k,{...o,s:0,all:1});n[0]++;continue}const f=inside(x,y)?foot(x,y):null;if(f&&f.d<(FARK[k]?130:50)){add(k,{...o,s:f.s});n[1]++}else if(FARK[k]){add(FARK[k],{...o,z:z-.25,s:0,all:1,flat:1});n[0]++}}}return n}
// a tree of the new road round the fork that stands on the first one as well is the same there: its kind, how it is turned, its light
export function twins(inst){const p=path.at(SAME+50),M=new Map(),key=(x,y)=>Math.floor(x)*1e5+Math.floor(y);for(const k of Object.keys(FARK)){const q=J.inst[k],F=new Float32Array(raw.buffer,q.off,q.n*7),U=new Uint32Array(raw.buffer,q.off,q.n*7);for(let i=0;i<q.n;i++){const[x,y,z,c]=F.subarray(i*7,i*7+4);if(Math.hypot(x-p.x,y-p.y)<300)M.set(key(x,y),[...(M.get(key(x,y))||[]),{k,x,y,c,raw:[...U.subarray(i*7+4,i*7+7)]}])}}
  let n=0;for(const k of Object.keys(FARK)){const v=inst[k]||[];for(let i=v.length-1;i>=0;i--){const q=v[i];if(q.raw)continue;let t=null;for(const a of[-1,0,1])for(const b of[-1,0,1])for(const o of M.get(key(q.x+a,q.y+b))||[])if(Math.hypot(o.x-q.x,o.y-q.y)<.3)t=o;if(!t)continue;n++;q.c=t.c;q.raw=t.raw;if(t.k!==k){v.splice(i,1);(inst[t.k]=inst[t.k]||[]).push(q)}}}return n}
// its houses, streets and signs: whole houses, not halves of them
export function town(){const{V,l,I}=mesh('tunnel'),HS=JSON.parse(fs.readFileSync(REAL+'houses.json')),G=new Map(),key=(x,y)=>Math.floor(x/50)*1e4+Math.floor(y/50);
  for(const b of HS)for(const p of b.p){const[x,y]=XY(p[0],p[1]),r=Math.hypot(p[2],p[3])/2+1.5,[x0,y0]=XY(b.p[0][0],b.p[0][1]);for(const dx of[-50,0,50])for(const dy of[-50,0,50]){const k=key(x+dx,y+dy);if(!G.has(k))G.set(k,[]);G.get(k).push([x,y,r,x0,y0])}}
  const id=new Map(),o={V:[],l:[],I:[]};for(let t=0;t<I.length;t+=3){const T=[I[t],I[t+1],I[t+2]];let x=0,y=0;for(const i of T){x+=V[i*10]/3;y+=V[i*10+1]/3}const h=(G.get(key(x,y))||[]).find(b=>Math.hypot(b[0]-x,b[1]-y)<b[2]);if(h){x=h[3];y=h[4]}if(!side(x,y)||away(x,y)>1500)continue;
    for(const i of T){if(!id.has(i)){id.set(i,o.V.length/10);o.V.push(...V.subarray(i*10,i*10+10));o.l.push(...l.subarray(i*4,i*4+4))}o.I.push(id.get(i))}}return o}
import {toXY as XY} from './land.mjs';
// the points of its wide nets, by place: the one at x, y that is nearest to height z
export const points=()=>{const{V,l,n}=mesh('far'),M=new Map(),key=(x,y)=>Math.round(x*20)*4e6+Math.round(y*20);for(let i=0;i<n;i++){const k=key(V[i*10],V[i*10+1]);if(!M.has(k))M.set(k,[]);M.get(k).push(i)}return(x,y,z)=>{let b=null,d=.8;for(const i of M.get(key(x,y))||[]){const e=Math.abs(V[i*10+2]-z);if(e<d){d=e;b=i}}return b===null?null:{V:V.subarray(b*10,b*10+10),l:l.subarray(b*4,b*4+4)}}};
