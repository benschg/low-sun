// what the new road takes over from the finished world of the first one (site/assets-kueblis), so that nobody can tell the two apart before the fork: plants, houses, ground and light, to the last digit. after the first road was built again, build the new one again too
import fs from 'fs';import zlib from 'zlib';import {path,PATH0,W,foot,inside} from './land.mjs';import {NEW,SITE,SAME,REAL} from './place.mjs';
const{unpack}=await import(SITE+'unpack.js');
// whose land a point is: 1 it lies nearest to the stretch both roads share, 2 to the first road beyond the fork, 0 to the new road. decided for squares of 8 m
const pts=(p,a,b)=>{const o=[];for(let s=a;s<b;s+=8){const q=p.at(s);o.push(q.x,q.y)}return o},LINES=NEW?[pts(path,SAME,path.len-1),pts(path,0,SAME),pts(PATH0,2260,PATH0.len-1)]:[],known=new Map(),look=(x,y)=>{const i=Math.floor(x/8),j=Math.floor(y/8),k=i*1e5+j;let v=known.get(k);if(v===undefined){const X=i*8+4,Y=j*8+4,d=LINES.map(L=>{let b=1e18;for(let n=0;n<L.length;n+=2){const e=(L[n]-X)**2+(L[n+1]-Y)**2;if(e<b)b=e}return b});v={side:d[0]<=d[1]&&d[0]<=d[2]?0:d[1]<=d[2]?1:2,d:Math.sqrt(Math.min(d[0],d[1]))};known.set(k,v)}return v};
export const side=(x,y)=>NEW?look(x,y).side:0,away=(x,y)=>look(x,y).d;   // away: metres to the road that is built
export const J=NEW&&JSON.parse(fs.readFileSync(SITE+'assets-kueblis/world.json'));
const raw=NEW&&(()=>{const d=SITE+'assets-kueblis/',P=JSON.parse(fs.readFileSync(d+'packed.json')).world,o=new Uint8Array(P.size),row=P.w*3;P.parts.forEach(([h,at],i)=>{const f=fs.readFileSync(d+`world_${i}.png`),z=[];for(let p=8;p<f.length;){const l=f.readUInt32BE(p);if(f.toString('latin1',p+4,p+8)==='IDAT')z.push(f.subarray(p+8,p+8+l));p+=l+12}const b=zlib.inflateSync(Buffer.concat(z));for(let r=0;r<h;r++){const to=at+r*row;if(to<P.size)o.set(b.subarray(r*(row+1)+1,r*(row+1)+1+Math.min(row,P.size-to)),to)}});return unpack(o,P.plan)})();
export const bytes=(off,n)=>raw.subarray(off,off+n),words=(off,n)=>new Uint32Array(raw.buffer,off,n);
const whole=h=>{const s=h&0x8000?-1:1,e=h>>>10&31,m=h&1023;return s*(e?2**(e-15)*(1+m/1024):2**-14*m/1024)};
// a net as the builder has it before it is written: ten numbers a point, and four of light
export const mesh=k=>{const m=J.mesh[k],F=new Float32Array(raw.buffer,m.off,m.n*12),H=new Uint16Array(raw.buffer,m.off,m.n*24),V=new Float32Array(m.n*10),l=new Float32Array(m.n*4);for(let i=0;i<m.n;i++){V.set(F.subarray(i*12,i*12+10),i*10);for(let c=0;c<4;c++)l[i*4+c]=whole(H[i*24+20+c])}return{V,l,n:m.n,grid:m.grid,I:m.ni?new Uint32Array(raw.buffer,m.ioff,m.ni):null}};
// the plants of the first road that stand on its land. what is far from the new road is a flat picture there
const FARK={firA:'far_fir0',firB:'far_fir1',firC:'far_fir2',treeA:'far_leaf0',treeB:'far_leaf1'};
export function plants(add){const n=[0,0];for(const[k,q]of Object.entries(J.inst)){const F=new Float32Array(raw.buffer,q.off,q.n*7),U=new Uint32Array(raw.buffer,q.off,q.n*7);for(let i=0;i<q.n;i++){const[x,y,z,c]=F.subarray(i*7,i*7+4),o={x,y,z,c,raw:[...U.subarray(i*7+4,i*7+7)]};if(!side(x,y)||k==='flag')continue;
    if(q.all){add(k,{...o,s:0,all:1});n[0]++;continue}const f=inside(x,y)?foot(x,y):null;if(f&&f.d<(FARK[k]?130:50)){add(k,{...o,s:f.s});n[1]++}else if(FARK[k]){add(FARK[k],{...o,z:z-.25,s:0,all:1});n[0]++}}}return n}
// its houses, streets and signs: whole houses, not halves of them
export function town(){const{V,l,I}=mesh('tunnel'),HS=JSON.parse(fs.readFileSync(REAL+'houses.json')),G=new Map(),key=(x,y)=>Math.floor(x/50)*1e4+Math.floor(y/50);
  for(const b of HS)for(const p of b.p){const[x,y]=XY(p[0],p[1]),r=Math.hypot(p[2],p[3])/2+1.5,[x0,y0]=XY(b.p[0][0],b.p[0][1]);for(const dx of[-50,0,50])for(const dy of[-50,0,50]){const k=key(x+dx,y+dy);if(!G.has(k))G.set(k,[]);G.get(k).push([x,y,r,x0,y0])}}
  const id=new Map(),o={V:[],l:[],I:[]};for(let t=0;t<I.length;t+=3){const T=[I[t],I[t+1],I[t+2]];let x=0,y=0;for(const i of T){x+=V[i*10]/3;y+=V[i*10+1]/3}const h=(G.get(key(x,y))||[]).find(b=>Math.hypot(b[0]-x,b[1]-y)<b[2]);if(h){x=h[3];y=h[4]}if(!side(x,y)||away(x,y)>1500)continue;
    for(const i of T){if(!id.has(i)){id.set(i,o.V.length/10);o.V.push(...V.subarray(i*10,i*10+10));o.l.push(...l.subarray(i*4,i*4+4))}o.I.push(id.get(i))}}return o}
import {toXY as XY} from './land.mjs';
// the points of its wide nets, by place: the one at x, y that is nearest to height z
export const points=()=>{const{V,l,n}=mesh('far'),M=new Map(),key=(x,y)=>Math.round(x*20)*4e6+Math.round(y*20);for(let i=0;i<n;i++){const k=key(V[i*10],V[i*10+1]);if(!M.has(k))M.set(k,[]);M.get(k).push(i)}return(x,y,z)=>{let b=null,d=.8;for(const i of M.get(key(x,y))||[]){const e=Math.abs(V[i*10+2]-z);if(e<d){d=e;b=i}}return b===null?null:{V:V.subarray(b*10,b*10+10),l:l.subarray(b*4,b*4+4)}}};
