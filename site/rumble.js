// Gamepads that shake: what goes through the board goes through the hands. One Rumble for each player, set once for every picture. Knows nothing about the graphics card.
// A pad has two motors, a heavy slow one (low) and a light quick one (high), each from 0 to 1. What lasts (sliding, wheels that skip, gravel) is worked out anew every time, what is over in a moment (a joint, a push, a punch) is a knock that dies away.
import {RUN} from './world.js';import {rough} from './game.js';import {joint} from './sound.js';import {pad} from './pad.js';
const {max,min,abs,sin,pow,floor,exp}=Math,clamp=(x,a,b)=>min(b,max(a,x));
// EVERY: at most so often a pad is told something, ms: over Bluetooth more would pile up. LAST: how long it goes on by itself. so it falls still when the game is held, hidden or stuck, without being told. FADE: how fast a knock dies away, a second
const EVERY=30,LAST=180,FADE=13;
// how strong: a slide at full speed, the board coming round, brakes on the rims, wheels that skip, gravel, a joint in the road, a rough spot. [low, high]
const SLIDE=[.26,.62],BITE=[.55,.35],BRAKE=[.05,.20],SLIPS=[.10,.34],SKIP=[.10,.50],GRAVEL=[.05,.22],JOINT=[.24,.42],SPOT=[.16,.22];
// TUG: his feet pulled in on two plates, twice in every wave (tug in pump.js). it swells and dies away with the pull, softer than a foot that pushes
const TUG=[.20,.07];
// a crash: [low, high, for how long at full strength, s, how fast it dies away then, a second]. both motors are at their end here, so what makes it hard is how long it lasts. BLOWS: how much stronger the blows of the body after it are than those on the board
const CRASH={car:[1,1,.60,2.2],else:[1,.85,.25,4]},BLOWS=1.7;
// in the snow there are no joints and no gravel. there: the chatter of the runners on ice, heels that brake, and what happens to a sledge that stands across: it holds again, or it goes round (drift.js). that it stands across is felt like a slide, that it is about to be lost like wheels that skip
const CHATTER=[.02,.20],HEELS=[.10,.34],SLEDGE={caught:[.52,.30],spun:[.40,.46]};
const PUNCH={swing:[0,.28],hit:[.45,.45],down:[.75,.60]};

export class Rumble{
  constructor(){this.k=[0,0];this.top=[0,0];this.sent=[0,0];this.at=-1e9;this.s=null;this.d=this.q=this.t=0;this.slam=null}
  knock([a,b],k=1){this.k[0]=max(this.k[0],a*k);this.k[1]=max(this.k[1],b*k)}
  // what happens on the ride, as the sound hears it (events in game.js). whatever shakes the camera is not in here, it comes through cam.hit below
  hear(what,x){if(what==='push')this.knock([.30,.12]);else if(what==='jab')this.knock(PUNCH[x]||PUNCH.swing);else if(what==='cone')this.knock([.35,.50]);else if(what==='tow'&&x==='on')this.knock([.30,.22]);else if(SLEDGE[what])this.knock(SLEDGE[what])}
  // g: whose ride. i: which pad, nothing for the one that was used last. on: does he ride himself
  set(g,dt,i,on=true){this.t+=dt;const f=exp(-FADE*dt),[a,b]=on?this.feel(g,dt):(this.s=null,this.k=[0,0]),l=[a,b].map((x,j)=>clamp(max(x,this.k[j]),0,1));this.k=this.k.map(x=>x*f);this.send(l,i)}
  feel(g,dt){const s=g.s,s0=this.s??s,d=g.crash||g.rest?0:clamp(g.slideW,0,1),d0=this.d;this.s=s;this.d=d;if(g.rest){this.slam=null;return[0,0]}   // off the board only his steps are felt
    // knocks: the edge of the road, stones, shoulders and fists, and in a fall every blow of the body. the camera shivers by the same number when the wheels are about to let go, but that has a beat of its own below
    const q=g.crash?0:g.strain||0,c=g.cam?.hit||0,x=c>.36*(this.q=max(this.q*exp(-5*dt),q))+.01?c:0,hit=[.92*pow(x,.85),.70*pow(x,.8)];
    if(g.crash){if(this.slam&&g.crash<this.slam.c)this.slam=null;const F=g.fall,m=this.slam??={t:0,k:F?.by?1:clamp(Math.hypot(...(F?.v||[g.v]))/16,.6,1),w:F?.by?CRASH.car:CRASH.else};const e=m.k*exp(-m.w[3]*max(0,m.t-m.w[2]));m.t+=dt;m.c=g.crash;return[0,1].map(i=>max(m.w[i]*e,min(1,BLOWS*hit[i])))}
    this.slam=null;
    const v=g.v,k=clamp(v/26,0,1.1),t=this.t,grain=.80+.13*sin(t*41)+.07*sin(t*67),calm=1-.45*(g.vehicle?.soft||0),rub=(g.brakes||0)*clamp(.3+.7*k,0,1)*grain;   // calm: how much of the road comes through the tyres
    if(g.kick?.tug>0)this.knock(TUG,g.kick.tug);
    // the slide: a jerk as the board comes round, then a rough buzz as strong as he is fast and as far as it stands across
    if(d>d0&&d0<.6)this.knock(BITE,clamp((d-d0)/max(dt,.008)/6,0,1)*clamp(v/18,.25,1));
    const sl=pow(d,1.3)*clamp(.25+.75*k,0,1)*grain;
    // folded up in a bend that asks for too much, or on a sledge that stands almost too far across: short bites, as in the sound, five or six a second
    const sk=q>.12?q*(g.drift?1:1-d)*(sin(t*35.2)>0?1:.25):0;
    // the road: gravel, the joints between its slabs, and a rough spot now and then, where the camera is shaken as well. nothing after a jump to another place
    const W=RUN.SNOW?g.wx?.on:null,G=!W&&RUN.GRAVEL,gr=G&&s>G[0]&&s<G[1]?clamp(v/12,.3,1)*grain:0;
    if(s>s0&&s-s0<4){const j=!W&&joint(s0,s,g.u,v);if(j)this.knock(JOINT,j*clamp(.35+.65*k,0,1)*(1-.6*d)*calm);
      const n=floor(s/5.5);if(n!==floor(s0/5.5)&&s>(RUN.PLATES_TO||0)&&rough(n)>.86)this.knock(SPOT,clamp(v/20,.2,1)*(1-.6*d)*(g.vehicle?.rough??1)*calm*(W?1.3-W.snow:1))}
    return[0,1].map(i=>max(hit[i],SLIDE[i]*sl,BRAKE[i]*rub,SLIPS[i]*(g.round||0)*grain,SKIP[i]*sk,GRAVEL[i]*gr*calm,W?max(CHATTER[i]*W.ice*clamp(v/14,0,1)*(.55+.45*sin(t*59)*sin(t*7.3)),HEELS[i]*clamp(g.brakes||0,0,1)*clamp(v/12,0,1)*(1-.55*W.ice)*grain):0))}
  // the strongest since it was last told, so that no knock falls between two messages
  send(l,i){this.top=this.top.map((x,j)=>max(x,l[j]));const n=performance.now(),[a,b]=this.top.map(x=>x<.03?0:x),[c,e]=this.sent;if(n-this.at<EVERY)return;const still=!a&&!b;
    if(still&&!c&&!e||abs(a-c)<.03&&abs(b-e)<.03&&n-this.at<LAST*.5){this.top=[0,0];return}
    this.top=[0,0];this.sent=[a,b];this.at=n;const m=pad(i)?.vibrationActuator;if(!m)return;
    // a pad or a browser that cannot do it says no, and then it is quiet
    try{(still&&m.reset?m.reset():m.playEffect?.('dual-rumble',{startDelay:0,duration:LAST,strongMagnitude:a,weakMagnitude:b}))?.catch?.(()=>{})}catch(e){}}
}
