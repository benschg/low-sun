// The paved ground beside a road: side streets, yards, turnouts (run-<name>-sides.js, RUN.SIDES). Whoever rides off the edge of the road where one joins is still on asphalt: this says how far it goes on and how high it lies there.
// It is the same grid from which the asphalt in the picture was made (k2/sides.mjs), so there is no edge that cannot be seen
import {RUN,clamp,mix,sst,crown,halfOf} from './world.js';
export const bytes=t=>{const b=atob(t),o=new Uint8Array(b.length);for(let i=0;i<o.length;i++)o[i]=b.charCodeAt(i);return o};   // by hand, since a second world brings its tables while somebody rides: Uint8Array.from takes 20 ms for the grid, this 2
export class Sides{
  constructor({G,AT,KEYS,ROOM,HIGH,ROW=512}){this.G=G;this.ROW=ROW;this.AT=AT;this.R=new Int8Array(bytes(ROOM).buffer);this.H=new Int16Array(bytes(HIGH).buffer);const K=new Int32Array(bytes(KEYS).buffer);this.at=new Map();this.low=new Float32Array(K.length/2);for(let t=0;t<K.length/2;t++){this.at.set(K[t*2],t);this.low[t]=K[t*2+1]/100}}
  // looks a place up. room: metres inside everything paved, the road with it, less than 0 outside. high: the height of the paving in the world, null where there is none
  find(x,y){const[a,b,c,s]=this.AT,f=a+x*c-y*s,g=b+y*c+x*s,i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j,G=this.G;let room=0,z=0,w=0;for(let k=0;k<4;k++){const p=i+(k&1),q=j+(k>>1),m=(k&1?u:1-u)*(k>>1?v:1-v),t=this.at.get(Math.floor(q/G)*this.ROW+Math.floor(p/G));if(t===undefined){room-=8*m;continue}const o=t*G*G+q%G*G+p%G,h=this.H[o];room+=this.R[o]/16*m;if(h>=0){z+=(this.low[t]+h/100)*m;w+=m}}
    this.room=room;this.high=w>.5?z/w:null;return this}
}
const HERE={x:0,y:0,z:0,h:0,k:0},spot=(path,s,u)=>{const p=path.at(s);HERE.x=p.x+Math.cos(p.h)*u;HERE.y=p.y-Math.sin(p.h)*u;HERE.z=p.z;HERE.h=p.h;HERE.k=p.k;return HERE};
export const widthOf=(path,s)=>path.half?path.half(s):halfOf(s);
// how far a place lies beyond the edge of everything paved, metres. less than 0: on it
export const over=(path,s,u)=>{const e=Math.abs(u)-widthOf(path,s);if(!RUN.SIDES||e<-.6)return e;const p=spot(path,s,u);return Math.min(e,-RUN.SIDES.find(p.x,p.y).room)};
// where the road itself lies lower than its line (RUN.SUNK, from and to which metre): at the fork the road to Schiers follows the mouth (mouth.js), and whoever rides it without a fork, as on a phone, has no mouth. 1: there it goes by the grid, 0: elsewhere
export const sunk=(path,s)=>{const q=!path.main&&RUN.SUNK;return q&&s>q[0]&&s<q[1]?sst(q[0],q[0]+3,s)*(1-sst(q[1]-6,q[1],s)):0};
// how high he stands there above the middle of the road. a lane that leaves the road slopes down from it at first, over most of its width
export const lift=(path,s,u)=>{if(!RUN.SIDES)return crown(u);const w=widthOf(path,s),a=Math.abs(u),e=a-w,k=sunk(path,s);if(e<=0&&!k&&(!path.main||a<.3))return crown(u);const c=crown(Math.min(a,w)),p=spot(path,s,u),q=RUN.SIDES.find(p.x,p.y);return q.high===null||q.room<-1?c:mix(c,q.high-p.z,path.main?sst(.3,.7,a):Math.max(k,sst(.1,.8,e)))};
// how far to one side (o: 1 right, -1 left) he can go before he is led back: as far out as WIDE from the middle, and on the inner side of a bend not so near its centre that places there run into one another. it does not come suddenly: at every place it lets for what is ahead, as far as the paving goes on
const WIDE=12.5;export const bound=(path,s,o)=>{let m=WIDE;for(let a=0;a<30;a+=2){const w=widthOf(path,s+a);if(a>2&&over(path,s+a,o*(w+1))>0)break;const k=path.at(s+a).k*o;if(k>1e-3)m=Math.min(m,Math.max(.55/k,w+.6)+.4*a)}return m};
// how far from the middle the paving goes on without a break, to one side
export const reach=(path,s,o)=>{const w=widthOf(path,s);if(!RUN.SIDES)return w;let u=w+.3;while(u<WIDE+2&&over(path,s,o*u)<0)u+=.5;return u>w+.4?u:w};
