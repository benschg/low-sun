// Getting going without a foot on the road: whoever has something of its own under each foot draws two waves with them that cross and part again and again, and pulls his feet to the middle with force. Pump keeps the time of it in the place of Push (push.js) for every vehicle that has "pump" in its numbers (vehicles.js), and how wide it is. It knows nothing of bones: what it looks like belongs to the vehicle (pushing in v-skates.js)
// The wave never stops, also when he only rolls along: only how wide it is drawn changes, and never at once: a foot would slide aside over its wheels
import {mix,sst} from './world.js';
// x: 0 and .5 the feet cross, .25 and .75 they are farthest apart
// how many whole waves a second: pumping, at a walk and faster, and rolling along, slower and faster. OUT: how long he stays up after the last one, before he may fold up. REST: how much of the push there is all the time. the remainder comes as the feet are pulled in, from the widest to where they cross, twice in every wave
const PUMP=[.86,.96],ROLL=[.92,.55],OUT=.45,REST=.10,tug=x=>{const p=2*x%1;return p>.5?4*Math.sin(2*Math.PI*p)**2:0};
// TILL: slower than the first number, m/s, he begins, and he goes on until the second is reached: from there on folding up is worth more. but he does not begin for less than LEAST whole waves, unless he gets as fast as the third. OVER: and he leans no farther than this, radians, or the bend is all he has to do. a bend alone does not end it: he stays up, and goes on behind it
const TILL=[10,11,13.5],LEAST=4,OVER=[.28,.60];
// WIDTH: how far out a foot goes, metres. IDLE: how much of the wave there is as he only rolls along, slowly and fast. STEEP: how far at most a foot goes aside for each metre ahead: at a walk the wave gets narrower, or no ankle would follow it
// BENDS: from which lean to which the wave gets narrower, radians, and by how much: so much less does it drive him, too. EDGE: with how much room beside him to the edge of the paving, metres, there is next to nothing of it, and all of it. whoever is far beyond that edge is on a side street. SOFT: how quickly it follows both
// DRIFT: how much one wave differs from the next at most, in width and in time. it is thrown anew where the feet cross
const WIDTH=.38,IDLE=[.15,.016],STEEP=.60,BENDS=[.15,.40,.80],EDGE=[.05,.62],SOFT=9,DRIFT=[.035,.03];
// a number from 0 to 1 on a spring that never swings past: how strongly he pumps, how much of the wave is there at all, what a bend and the edge leave of it, how wide this one is
const to=(o,k,goal,w,dt)=>{const v=k+'v';o[v]+=(w*w*(goal-o[k])-2*w*o[v])*dt;o[k]=Math.min(1,Math.max(0,o[k]+o[v]*dt))};
export class Pump{
  constructor(){this.mode='';this.down=false;this.o=this.x=this.k=this.kv=this.w=this.wv=this.nv=this.ev=this.zv=0;this.n=this.e=1;this.z=this.p=.5;this.v=this.a=this.av=this.done=0;this.dice=7919}
  // the same as step() of Push, for the same who asks. down stays false: no shoe ever meets the road, so it does not ask for sweep either. lean: how far over he is, radians
  step(dt,v,wants,calm,ready,rush,sweep,lean=0){this.v=this.v?this.v+(v-this.v)*Math.min(1,3*dt):v;const any=()=>(this.dice=this.dice*16807%2147483647)/2147483647;
    if(wants){if(!this.mode)this.done=0;this.mode=ready||this.mode&&this.mode!=='up'?'go':'up';this.o=0}else if(this.mode==='up')this.mode='';else if(this.mode){this.mode='out';this.o+=dt/OUT;if(this.o>=1||!calm)this.mode=''}
    const room=this.room??9,x=this.x,d=dt*this.rate;this.x=(x+d)%1;this.done+=d*this.n;if((2*x|0)!==(2*this.x|0)){this.wide=any();this.p=any()}
    to(this,'k',this.mode==='go'?1:0,6.5,dt);to(this,'w',calm?1:0,calm?5:9,dt);to(this,'n',1-BENDS[2]*sst(BENDS[0],BENDS[1],Math.abs(lean)),SOFT,dt);to(this,'e',mix(1,mix(.05,1,sst(...EDGE,room)),sst(-.6,-.25,room)),SOFT,dt);to(this,'z',this.wide??.5,SOFT,dt);
    if(dt>0){const f=this.w*this.n*this.e*mix(mix(...IDLE,sst(3,19,this.v)),1,this.k)*(1+DRIFT[0]*(2*this.z-1)),a=f/(1+(f*WIDTH*2*Math.PI*this.rate/STEEP/Math.max(1.2,this.v))**6)**(1/6);this.av+=((a-this.a)/dt-this.av)*Math.min(1,30*dt);this.a=a}
    return dt*this.k*this.n*(REST+(1-REST)*tug(this.x))}
  get rate(){return mix(mix(...ROLL,sst(4,20,this.v)),mix(...PUMP,sst(1.5,4,this.v)),this.k)*(1+DRIFT[1]*(2*this.p-1))}
  // step() gives back seconds, not shares of a push
  get beat(){return 1}
  // slower than which speed he begins and up to which he goes on, and how far over he may lean for either (ride_ in game.js)
  get till(){return[TILL[0],this.done<LEAST?TILL[2]:TILL[1]]}
  get over(){return OVER}
  // how hard he pulls at this moment, 0 to 1: for whoever makes it heard and felt
  get tug(){return this.k*this.n*tug(this.x)/4}
  // for Figure: where in the wave he is, 0 to 1, how strongly he pumps, how much of the wave there is in him and how fast he rides. a: how wide the feet draw it, av: how fast that changes, a second. own: this pump itself, for whoever wants to remember something of this one rider (room: how much of the road there is beside him). i, o: Push has them, here nothing ever leaves the place where it stands
  get now(){return{x:this.x,k:this.k,w:this.w*this.n,a:this.a,av:this.av,v:this.v,rate:this.rate,own:this,i:0,o:0}}}
