// The mouth of the road to Schiers at Börtji: what is paved where the two roads part, junction 11 in streets/HANDOFF.md. This is the only place that says how far it reaches and how high it lies. The riding takes its room from here, and whoever builds one of the two worlds draws the asphalt after the same corners and heights.
// UNTIL THE WORLDS ARE BUILT WITH IT the wedge between the two roads can be ridden on, but it is still drawn as grass.
// poly: corners as [u,s], metres to the right of the middle of the road ON and metre of that road: the form of streets/k2/j/contacts.json. Down to s 2236 it follows the land register, with its black border counted in. on the inner side it takes a corner of the parking strip (junction 10). it holds the asphalt of ON from 2210 to 2243 and the beginning of the road TO as well, so that it is one piece
// from, to: between which metres of either road all this holds. apart: from this metre of either road on the two have only a corner of the mouth in common. strip: as far as here somebody on the parking strip gets back onto either road. fast: whoever is faster, m/s, does not get round
import {RUN,clamp,mix,sst,place,crown,RHW} from './world.js';
const {abs,min,max,hypot,sin,cos}=Math;
export const MOUTH={n:11,ON:'kueblis',TO:'schiers',from:2204,to:2246,apart:2232,strip:2222,fast:14,poly:[[-1.9,2210],[-1.9,2222],[-1.87,2228],[-1.84,2236],[-1.83,2243],[1.83,2243],[1.95,2239.5],[2.5,2237],[3.7,2234.8],[5.6,2232.8],[8,2231],[10.5,2229.2],[13.2,2226.9],[10.4,2222.6],[7.6,2223.2],[5.2,2222.3],[3.4,2220],[2,2217],[1.9,2213],[1.9,2210]]};
// the second one, below Buchen: here the road to Schiers turns off round its needle curve and Josäbodenstrasse goes straight on to Rüti, after the aerial picture. in the same form. MOUTHS: one for each fork, in the order in which one comes to them
export const MOUTHS=[MOUTH,{n:12,ON:'rueti',TO:'schiers',from:7782,to:7826,apart:7808,fast:14,poly:[[-3.4,7788],[-3.4,7800],[-2.9,7806.5],[-2.3,7814],[-1.8,7820],[-1.75,7827],[1.75,7827],[1.8,7820],[2.2,7815],[2.7,7810],[3.1,7807.6],[3.8,7806.1],[5.24,7805.3],[7.24,7805.49],[10.11,7805.36],[12.2,7804.97],[10.96,7799.45],[8.14,7799.51],[5.78,7798.49],[4.2,7796.49],[3.48,7793.76],[3.4,7788]]}];
const SOFT=2.5;   // so many metres beside the road ON the ground goes over from its height to that of the road TO
export class Mouth{
  // ways: the two roads, paths: their lines, M: which of the mouths it is
  constructor(ways,paths,M=MOUTH){this.M=M;this.open=false;const i=ways.findIndex(r=>r.name===this.M.ON);this.A=this.side(ways[i],paths[i]);this.B=this.side(ways[1-i],paths[1-i]);
    // the outline in the world, with corners close enough together to follow the bend of the road
    const P=this.M.poly,R=this.ring=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1]));for(let k=0;k<n;k++)R.push(place(this.A.path,mix(a[1],b[1],k/n),mix(a[0],b[0],k/n)).slice(0,2))})}
  side(run,path){const X=[];for(let s=this.M.from-4;s<=this.M.to+6;s++){const p=path.at(s);X.push([s,p.x,p.y])}return{run,path,X}}
  // where a place in the world lies along one of the two roads, and how far to the right of its middle
  on({path,X},x,y){let d=1e9,s=0;for(const q of X){const e=(q[1]-x)**2+(q[2]-y)**2;if(e<d){d=e;s=q[0]}}let p;for(let i=0;i<4;i++){p=path.at(s);s+=clamp(((x-p.x)*sin(p.h)+(y-p.y)*cos(p.h))/max(.3,1-p.k*((x-p.x)*cos(p.h)-(y-p.y)*sin(p.h))),-1,1)}p=path.at(s);return[s,(x-p.x)*cos(p.h)-(y-p.y)*sin(p.h)]}
  // how far outside its edge a place lies, metres, below 0 inside
  out(x,y){const R=this.ring;let d=1e9,odd=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const[a,b]=R[j],[c,e]=R[i],X=c-a,Y=e-b,t=clamp(((x-a)*X+(y-b)*Y)/(X*X+Y*Y),0,1);d=min(d,hypot(x-a-X*t,y-b-Y*t));if(b>y!==e>y&&x<a+(y-b)/Y*X)odd=!odd}return odd?-d:d}
  // the same, by the road
  find(run,x,y){return this.on(run.name===this.M.ON?this.A:this.B,x,y)}
  // how much farther than the edge of the road that is ridden somebody may go who is at s and u on it. on the left of the road ON nothing is added
  room(path,s,u){const own=RUN.name===this.M.ON;if(!this.near(s)||own&&u<0)return 0;const p=place(path,s,u);return max(0,abs(u)-RUN.HALF(s)-this.out(p[0],p[1]))}
  // how high the asphalt lies: on the road ON as that road, on the road TO as that one, and between them from the one to the other. flat: without the crown of the road
  high(x,y,flat){const[a,b]=[this.A,this.B].map(q=>{const[s,u]=this.on(q,x,y),p=q.path.at(s);return{z:p.z+(flat?0:crown(clamp(u,-RHW,RHW))),d:max(0,abs(u)-q.run.HALF(s))}});return a.d?mix(a.z,b.z,sst(0,SOFT,a.d)*a.d/(a.d+b.d)):a.z}
  // the same for whoever rides or stands there. beside the outline, on the parking strip (junction 10), the asphalt lies up to 65 cm lower: as high as the grid of sides.js has it
  ground(x,y,flat){const z=this.high(x,y,flat),o=this.out(x,y);if(!RUN.SIDES||o<=0)return z;const[s,u]=this.on(this.A,x,y),e=abs(u)-this.A.run.HALF(s),q=RUN.SIDES.find(x,y);return e<=0||q.high===null||q.room<-1?z:mix(z,q.high,sst(0,1,o)*sst(.1,.8,e))}
  // on which side of him the other road goes off, 1 right, for somebody who is where he could still take it. open: whether that is still undecided (fork.js)
  toward(q){return!this.open?0:RUN.name===this.M.ON?q.s>this.M.from+6&&q.s<this.M.to-6&&q.v<this.M.fast?1:0:q.s>this.M.from&&q.s<this.M.from+22?-1:0}
  // how much farther from the middle of the road than elsewhere the camera may be
  wide(s){return 5*sst(this.M.from,this.M.from+6,s)*(1-sst(this.M.to,this.M.to+10,s))}
  near(s){return s>this.M.from&&s<this.M.to}
}
