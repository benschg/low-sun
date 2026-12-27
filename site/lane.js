// A lane that leaves the road and comes back to it farther down. Whoever takes it rides on a line of their own: the road up to the fork, the lane, and the road again from where the two meet.
// It has the same face as the road itself (Path in world.js). On the lane, places are counted on from the fork. RUN.CUT: {FROM, TO, HALFW, LINE}, see run-kueblis-cut.js
import {RUN,Path,clamp,mix,sst,halfOf} from './world.js';
const known=new WeakMap();
export const laneOf=path=>{if(!RUN.CUT||path.main)return null;let q=known.get(path);if(!q)known.set(path,q=branch(path,RUN.CUT));return q};
function branch(path,{FROM,TO,HALFW,LINE}){
  const n=LINE.length/3,P=Array.from({length:n},(_,i)=>LINE.slice(i*3,i*3+3)),st=path.step,a=Math.round(FROM/st),X=path.X.slice(0,a),Y=path.Y.slice(0,a),Z=path.Z.slice(0,a);let left=0;
  // the lane at even steps, then the road again
  const e=Math.round(TO/st);P[0]=[path.X[a],path.Y[a],path.Z[a]];P[n-1]=[path.X[e],path.Y[e],path.Z[e]];let k=0,q=P[0];X.push(q[0]);Y.push(q[1]);Z.push(q[2]);left=st;while(k<n-1){const r=P[k+1],d=Math.hypot(r[0]-q[0],r[1]-q[1]);if(d>=left){const t=left/d;q=q.map((v,i)=>mix(v,r[i],t));X.push(q[0]);Y.push(q[1]);Z.push(q[2]);left=st}else{left-=d;q=r;k++}}
  const b=X.length;for(let i=e+1;i<path.n;i++){X.push(path.X[i]);Y.push(path.Y[i]);Z.push(path.Z[i])}
  const N=X.length,H=new Array(N),K=new Array(N),G=new Array(N),turn=x=>x-2*Math.PI*Math.round(x/2/Math.PI),from=a-6,to=b+6;
  for(let i=0;i<N;i++){const j=i<from?i:i>to?i-b+e+1:-1;if(j>=0){H[i]=path.H[j];K[i]=path.K[j];G[i]=path.G[j]}else{const u=Math.max(0,i-1),v=Math.min(N-1,i+1);H[i]=Math.atan2(X[v]-X[u],Y[v]-Y[u]);G[i]=(Z[u]-Z[v])/((v-u)*st)}}
  for(let i=1;i<N;i++)H[i]=H[i-1]+turn(H[i]-H[i-1]);
  const soft=(A,w)=>{for(let r=0;r<w;r++){const B=A.slice();for(let i=from-2;i<=to+2;i++)A[i]=(B[i-1]+2*B[i]+B[i+1])/4}};soft(H,10);soft(G,14);for(let i=from-2;i<=to+2;i++)K[i]=(H[i+1]-H[i-1])/(2*st);soft(K,6);
  // where the two run side by side only a kerb lies between them, and where they meet again the lane opens wide. a road that knows its paving (RUN.SIDES) says itself how far it goes there
  const p=Object.create(Path.prototype),A=a*st,L=(b-a)*st,B=e*st;return Object.assign(p,{step:st,X,Y,Z,H,K,G,n:N,len:N*st,main:path,a:A,L,b:B,skip:B-A-L+st,
    half:s=>{const w=clamp(Math.min((s-A)/14,(A+L-s)/12),0,1);return s<=A?halfOf(s):s>=A+L?halfOf(s+p.skip):mix(halfOf(p.on(s)),HALFW+(RUN.SIDES?0:1.35*(1-sst(A+50,A+66,s))+1.1*sst(A+L-46,A+L-32,s)),w)},
    on:s=>s<A?s:s>A+L?s+p.skip:A+(s-A)*(B-A)/L})}   // on: which metre of the road lies beside it
// where a point of the world lies along a line, looked for from place s on
export const project=(path,x,y,s)=>{let p;for(let i=0;i<7;i++){p=path.at(s);const u=(x-p.x)*Math.cos(p.h)-(y-p.y)*Math.sin(p.h);s=clamp(s+((x-p.x)*Math.sin(p.h)+(y-p.y)*Math.cos(p.h))/clamp(1-p.k*u,.6,3),0,path.len-1)}p=path.at(s);return[s,(x-p.x)*Math.cos(p.h)-(y-p.y)*Math.sin(p.h)]};
