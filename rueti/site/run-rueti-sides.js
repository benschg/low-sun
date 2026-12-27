// Where it is paved beside the road, for riding it before its world is built: the squares of the road to Schiers as far as the second fork, and none beside the lane to Rüti. The build of the world writes its own grid over this file, in the form of run-schiers-sides.js
import PAVED from './run-schiers-sides.js';
const LANE=[[2773195,1201362],[2773218,1201290],[2773219,1201200],[2773222,1201100],[2773260,1200960],[2773178,1200985],[2773300,1200880],[2773357,1200636]];   // the lane from 25 m after the fork, in the Swiss grid
const from=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),to=a=>{const b=new Uint8Array(a.buffer);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)};
const off=(e,n)=>Math.min(...LANE.slice(1).map((b,i)=>{const a=LANE[i],X=b[0]-a[0],Y=b[1]-a[1],t=Math.max(0,Math.min(1,((e-a[0])*X+(n-a[1])*Y)/(X*X+Y*Y)));return Math.hypot(e-a[0]-X*t,n-a[1]-Y*t)}));
const{G,AT}=PAVED,K=new Int32Array(from(PAVED.KEYS).buffer),R=new Int8Array(from(PAVED.ROOM).buffer),H=new Int16Array(from(PAVED.HIGH).buffer),keep=[];
for(let t=0;t<K.length/2;t++){const a=K[t*2]%512,b=(K[t*2]-a)/512;if(off(2772100+a*G+4,1200400+b*G+4)>12)keep.push(t)}
const pick=(A,n,T)=>{const o=new T(keep.length*n);keep.forEach((t,i)=>o.set(A.subarray(t*n,t*n+n),i*n));return to(o)};
export default{G,AT,KEYS:pick(K,2,Int32Array),ROOM:pick(R,G*G,Int8Array),HIGH:pick(H,G*G,Int16Array)};
