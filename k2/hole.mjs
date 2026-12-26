// looks for places round the road that neither the strips nor the far land cover
import fs from 'fs';import * as L from './land.mjs';const J=JSON.parse(fs.readFileSync('/home/claude/site/assets-kueblis/world.json')),{path,W}=L;
// world.bin is raw before packing
const b=fs.readFileSync('world.bin'),B=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),cs=1,x0=L.GX,y0=L.GY,nx=Math.ceil(L.NX*L.CELL/cs),ny=Math.ceil(L.NY*L.CELL/cs),M=new Uint8Array(nx*ny);
const tri=(a,b,c)=>{const X0=Math.max(0,Math.floor((Math.min(a[0],b[0],c[0])-x0)/cs)),X1=Math.min(nx-1,Math.ceil((Math.max(a[0],b[0],c[0])-x0)/cs)),Y0=Math.max(0,Math.floor((Math.min(a[1],b[1],c[1])-y0)/cs)),Y1=Math.min(ny-1,Math.ceil((Math.max(a[1],b[1],c[1])-y0)/cs));const A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(!A)return;for(let j=Y0;j<=Y1;j++)for(let i=X0;i<=X1;i++){const x=x0+i*cs,y=y0+j*cs,u=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/A,v=((c[0]-b[0])*(y-b[1])-(c[1]-b[1])*(x-b[0]))/A,w=1-u-v;if(u>=-1e-3&&v>=-1e-3&&w>=-1e-3)M[j*nx+i]=1}};
for(const k of['terrR','terrL','road']){const m=J.mesh[k],F=new Float32Array(B,m.off,m.n*12),g=m.grid,P=(r,c)=>{const o=(r*g.cols+c)*12;return[F[o],F[o+1]]};for(let r=0;r<g.rows-1;r++)for(let c=0;c<g.cols-1;c++){tri(P(r,c),P(r,c+1),P(r+1,c+1));tri(P(r,c),P(r+1,c+1),P(r+1,c))}}
{const m=J.mesh.far,F=new Float32Array(B,m.off,m.n*12),I=new Uint32Array(B,m.ioff,m.ni),P=i=>[F[i*12],F[i*12+1]];for(let t=0;t<I.length;t+=3)tri(P(I[t]),P(I[t+1]),P(I[t+2]))}
let n=0;const H={};for(let j=8;j<ny-8;j++)for(let i=8;i<nx-8;i++)if(!M[j*nx+i]){const x=x0+i*cs,y=y0+j*cs,q=L.foot(x,y);n++;const k=Math.round(q.s/20)*20+(q.u>0?' R ':' L ')+Math.round(q.d/5)*5;H[k]=(H[k]||0)+1}
console.log(n,'m2 open',Object.entries(H).sort((a,b)=>b[1]-a[1]).slice(0,25).map(x=>x.join('=')).join(' | '))
