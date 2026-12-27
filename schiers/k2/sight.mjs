// how far one sees along the road: from the rider's eyes to a car that comes up on its own side, past the ground, the houses and the trees of the finished world. node sight.mjs [schiers] [from=6745] [to=10450] [step=10]
// for MEET and WILD of a run: every place, how many metres before it one sees a car stand there, and the bend it lies in
import {W,path,J,net as mesh,plants,A} from './finished.mjs';import {run} from './place.mjs';
const from=+(A.from||6745),to=+(A.to||10450),step=+(A.step||10);
// what stands in the way, on a grid of 1 m: the highest point of everything, but nothing above the road itself
let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let s=from-260;s<to+260&&s<path.len;s+=20){const p=path.at(s);x0=Math.min(x0,p.x-90);x1=Math.max(x1,p.x+90);y0=Math.min(y0,p.y-90);y1=Math.max(y1,p.y+90)}
const NX=Math.ceil(x1-x0),NY=Math.ceil(y1-y0),H=new Float32Array(NX*NY).fill(-1e3),put=(x,y,z)=>{const i=Math.floor(x-x0),j=Math.floor(y-y0);if(i>=0&&j>=0&&i<NX&&j<NY&&z>H[j*NX+i])H[j*NX+i]=z};
const net=({F,I})=>{for(let t=0;t<I.length;t+=3){const[a,b,c]=[I[t]*12,I[t+1]*12,I[t+2]*12];if(Math.max(F[a],F[b],F[c])<x0||Math.min(F[a],F[b],F[c])>x1||Math.max(F[a+1],F[b+1],F[c+1])<y0||Math.min(F[a+1],F[b+1],F[c+1])>y1)continue;
  const n=Math.min(60,Math.ceil(Math.max(Math.hypot(F[a]-F[b],F[a+1]-F[b+1]),Math.hypot(F[a]-F[c],F[a+1]-F[c+1]),Math.hypot(F[b]-F[c],F[b+1]-F[c+1]))/.7)+1);for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v;put(F[a]*u+F[b]*v+F[c]*w,F[a+1]*u+F[b+1]*v+F[c+1]*w,F[a+2]*u+F[b+2]*v+F[c+2]*w)}}};
const strip=({F,grid:{rows,cols}})=>{for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){const q=(r*cols+c)*12,e=q+12,f=q+cols*12;if(F[q]<x0||F[q]>x1||F[q+1]<y0||F[q+1]>y1)continue;const n=Math.ceil(Math.hypot(F[e]-F[q],F[e+1]-F[q+1])/.7)+1;for(let i=0;i<=n;i++)for(const k of[0,.5]){const t=i/n;put(W.mix(W.mix(F[q],F[e],t),F[f],k),W.mix(W.mix(F[q+1],F[e+1],t),F[f+1],k),W.mix(W.mix(F[q+2],F[e+2],t),F[f+2],k))}}};
for(const k of['terrR','terrL'])strip(mesh(k));for(const k of['far','tunnel'])net(mesh(k));
for(const k of Object.keys(J.inst)){if(!/^(fir|tree)/.test(k))continue;const F=plants(k),fir=/^fir/.test(k);for(let i=0;i<F.length/7;i++){const[x,y,z,g]=F.subarray(i*7);const R=fir?1.1:.4;for(let a=-R;a<=R;a+=.55)for(let b=-R;b<=R;b+=.55)put(x+a,y+b,z+3)}}
const at=(s,u,z)=>{const p=path.at(s);return[p.x+Math.cos(p.h)*u,p.y-Math.sin(p.h)*u,p.z+z]},half=s=>run.HALF(s);
// whether a car at metre b shows its windscreen to somebody at metre a. the two metres next to the road do not count, there grass and posts stand, and neither does what lies on the road
const sees=(a,b)=>{const p=at(a,half(a)*.35,1.35),q=at(b,-half(b)*.5,1.15),n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1]));for(let i=2;i<n-2;i++){const t=i/n,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,z=p[2]+(q[2]-p[2])*t,c=Math.floor(x-x0),r=Math.floor(y-y0);if(c<0||r<0||c>=NX||r>=NY)return false;if(H[r*NX+c]>z+.15)return false}return true};
const out=[];for(let s=from;s<=to;s+=step){let d=4,miss=0;for(let a=4;a<260&&s-a>2;a+=4){if(sees(s-a,s)){d=a;miss=0}else if(++miss>1)break}let k=0;for(let a=-14;a<=14;a+=4)k+=path.at(W.clamp(s+a,0,path.len-1)).k;out.push([s,d,k/8])}
console.log(out.map(([s,d,k])=>`${s}:${d}${Math.abs(k)>.0085?k>0?'R':'L':Math.abs(k)>.0035?k>0?'r':'l':''}`).join(' '));
