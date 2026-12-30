// Getting going without a foot on the road: whoever has something of its own under each foot draws an S with both of them, and gains speed out of hips and knees all the time and not in pushes. Pump keeps the time of it in the place of Push (push.js) for every vehicle that has "pump" in its numbers (vehicles.js). It knows nothing of bones: what it looks like belongs to the vehicle (pushing in v-skates.js)
// The S never stops, also when he only rolls along: only how wide it is drawn changes, and that is reckoned where it is drawn
import {mix,sst} from './world.js';
// how many whole S a second: pumping, and rolling along, slower and faster. OUT: how long he stays up after the last one, before he may fold up. SWELL: how much more of the push comes out of the two bends of an S than from between them
const PUMP=1.22,ROLL=[.92,.55],OUT=.45,SWELL=.35;
// a number on a spring that never swings past: how strongly he pumps, how much of the S is there at all
const to=(o,k,goal,w,dt)=>{const v=k+'v';o[v]+=(w*w*(goal-o[k])-2*w*o[v])*dt;o[k]=Math.min(1,Math.max(0,o[k]+o[v]*dt))};
export class Pump{
  constructor(){this.mode='';this.down=false;this.o=this.x=this.k=this.kv=this.w=this.wv=0;this.v=0}
  // the same as step() of Push, for the same who asks. down stays false: no shoe ever meets the road
  step(dt,v,wants,calm,ready){this.v=this.v?this.v+(v-this.v)*Math.min(1,3*dt):v;
    if(wants&&(ready||this.mode)){this.mode='go';this.o=0}else if(this.mode){this.mode='out';this.o+=dt/OUT;if(this.o>=1||!calm)this.mode=''}
    to(this,'k',this.mode==='go'?1:0,6.5,dt);to(this,'w',calm?1:0,calm?5:9,dt);this.x=(this.x+dt*this.rate)%1;
    return dt*this.k*(1-SWELL*Math.cos(4*Math.PI*this.x))}
  get rate(){return mix(mix(...ROLL,sst(4,20,this.v)),PUMP,this.k)}
  // step() gives back seconds, not shares of a push
  get beat(){return 1}
  // for Figure: where in the S he is, 0 to 1, how strongly he pumps, how much of the S there is, how fast he rides. i, o: Push has them, here nothing ever leaves the place where it stands
  get now(){return{x:this.x,k:this.k,w:this.w,v:this.v,rate:this.rate,i:0,o:0}}}
