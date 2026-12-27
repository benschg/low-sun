// The helmet once more: the shell of rider/dress.mjs, but with points laid exactly along the edges of visor, frame and air slots, so that nothing about them is ragged. The edges are those of site/own.js (visor, slots), which colours them.
// node helmet.mjs <WORK>   -> WORK/helmet.f32 (places), WORK/helmet.u32 (triangles)
import fs from 'fs';import * as L from '../rider/lib.mjs';const {min,max,hypot,abs,pow,atan2,sqrt,smin,smax,sub,dot,sst}=L,out=process.argv[2]+'/';
const HC=[0,-.050,1.652],mul=L.mul;
const shell=(x,y,z)=>{const q=[x/.121,(y-HC[1])/.141,(z-HC[2])/.119],l=hypot(...q);let d=(l-1)*.121;const c=[x/.097,(y+.092)/.112,(z-1.572)/.064];d=smin(d,(pow(pow(abs(c[0]),2.5)+pow(abs(c[1]),2.3)+pow(abs(c[2]),2.4),1/2.4)-1)*.066,.045);const e=[x/.082,(y-.022)/.092,(z-1.662)/.074];return smin(d,(hypot(...e)-1)*.070,.05)};
const visor=(x,y,z)=>{if(y>.05)return 1;const u=atan2(abs(x),-(y+.045))*.115,v=z-1.634+.18*sqrt(u*u+.0004);return hypot(max(u-.118,0),max(abs(v)-.030,0))-.018};
const cap=(p,a,b)=>{const q=sub(p,a),e=sub(b,a);return hypot(...sub(q,mul(e,L.clamp(dot(q,e)/dot(e,e)))))};
const slots=(x,y,z)=>{const p=[abs(x),y,z];return min(min(cap(p,[.030,-.198,1.560],[.060,-.182,1.563]),cap([x,y,z],[-.013,-.203,1.560],[.013,-.203,1.560]))-.0068,min(cap(p,[.038,-.115,1.758],[.044,-.055,1.775]),cap(p,[.030,.118,1.70],[.034,.128,1.650]))-.0072)};
const band=(x,y,z)=>z-1.576-.14*(y+.02)-.02*Math.sin(y*17),rim=(x,y,z)=>z-1.528-.10*max(y+.02,0);
const body=(x,y,z)=>smax(smax(shell(x,y,z),-(shell(x,y,z)+.020),.004),1.528+.10*max(y+.02,0)-z,.008);
let m=L.onto(L.mesh(body,[-.15,-.24,1.49],[.15,.17,1.80],.0062),body,5);{const k=[];for(let t=0;t<m.T.length;t+=3){const deep=[0,1,2].every(j=>{const i=m.T[t+j]*3;return shell(m.P[i],m.P[i+1],m.P[i+2])<-.013&&m.P[i+2]>1.575});if(!deep)k.push(m.T[t],m.T[t+1],m.T[t+2])}m=L.tidy(m.P,k)}
let P=[];for(let i=0;i<m.P.length;i+=3)P.push([...m.P.subarray(i,i+3)]);let T=[];for(let i=0;i<m.T.length;i+=3)T.push([...m.T.subarray(i,i+3)]);
const outer=p=>shell(...p)>-.007,back=p=>{for(let k=0;k<3;k++){const g=L.slope(shell,p);p=sub(p,mul(g,shell(...p)/dot(g,g)))}return p};
function along(f,at){                                                // points along the line f = at
  const g=(p)=>{const a=L.slope(f,p),n=L.nrm(L.slope(shell,p));return sub(a,mul(n,dot(a,n)))},v=P.map(p=>outer(p)?f(...p)-at:9);
  P.forEach((p,i)=>{if(abs(v[i])>.004)return;const a=g(p),l=hypot(...a)||1;if(abs(v[i])/l<.0009&&!fix[i]){for(let k=0;k<3;k++)p=sub(p,mul(a,(f(...p)-at)/(l*l)));P[i]=back(p);v[i]=0;fix[i]=1}});
  const mid=new Map(),pt=(a,b)=>{const q=min(a,b)*1e6+max(a,b);if(mid.has(q))return mid.get(q);let lo=P[a],hi=P[b],vl=v[a];for(let k=0;k<18;k++){const c=L.lerp(lo,hi,.5),w=f(...c)-at;if(w*vl>0)lo=c;else hi=c}let p=back(L.lerp(lo,hi,.5));P.push(p);v.push(0);fix.push(1);mid.set(q,P.length-1);return P.length-1},T2=[];
  for(const t of T){const s=t.map(i=>v[i]>0?1:v[i]<0?-1:0);if(!t.every(i=>v[i]!==9)||max(...s)*min(...s)>=0){T2.push(t);continue}
    let r=0;const z=s.filter(x=>x===0).length;if(z===1){r=s.indexOf(0);const [a,b,c]=[t[r],t[(r+1)%3],t[(r+2)%3]],q=pt(b,c);T2.push([a,b,q],[a,q,c]);continue}
    r=[0,1,2].find(k=>s[k]*s[(k+1)%3]<0&&s[k]*s[(k+2)%3]<0);const [a,b,c]=[t[r],t[(r+1)%3],t[(r+2)%3]],p=pt(a,b),q=pt(a,c);T2.push([a,p,q]);const d=(i,j)=>hypot(...sub(P[i],P[j]));if(d(b,q)<d(p,c))T2.push([p,b,q],[b,c,q]);else T2.push([p,b,c],[p,c,q])}
  T=T2}
let fix=P.map(()=>0);
const V=[[.0064,0],[.0050,.0011],[.0016,.0011],[.0002,-.0010],[-.0008,-.0034]],Z=[[.0020,0],[.0004,-.0009],[-.0010,-.0050],[-.0030,-.0070]];
for(const[a]of V)along(visor,a);for(const[a]of Z)along(slots,a);along(band,0);along(rim,.0095);
const step=(l,x)=>{if(x>=l[0][0])return 0;for(let i=1;i<l.length;i++)if(x>=l[i][0])return L.mix(l[i-1][1],l[i][1],(l[i-1][0]-x)/(l[i-1][0]-l[i][0]));return l.at(-1)[1]};
P=P.map(p=>{if(!outer(p)||rim(...p)<.012)return p;const h=min(step(V,visor(...p)+1e-7),1)+step(Z,slots(...p)+1e-7);if(!h)return p;const g=L.nrm(L.slope(shell,p));return L.add(p,mul(g,h))});
// what fell together or turned over
const a3=(t)=>hypot(...L.cross(sub(P[t[1]],P[t[0]]),sub(P[t[2]],P[t[0]])));T=T.filter(t=>new Set(t).size===3&&a3(t)>1e-9);const r=L.tidy(Float32Array.from(P.flat()),Uint32Array.from(T.flat()));fs.writeFileSync(out+'helmet.f32',r.P);fs.writeFileSync(out+'helmet.u32',r.T);console.log('helmet',r.P.length/3,'points',r.T.length/3,'triangles');
