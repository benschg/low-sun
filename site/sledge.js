// The sound of a ride in winter: a wooden sledge with steel under its runners, on trodden snow, on ice and in loose snow. It takes the place of everything on the asphalt in sound.js (RUN.SOUND, set in snow.js) and keeps what is the same: wind, cloth, knuckles, metal, the mixer, the volume, the falls.
// On board a sledge is dark: most of it lies between 250 and 500 Hz, and it is lumpy, with single hard knocks. So nothing here is one loop that gets louder. Three things make it: what the runners sound like (loops, one reader for each runner), how rough the ground is, which goes by the metre and not by the second (bumps, chatter), and single grains and knocks, each at another moment.
// Where the recordings come from: assets/sounds.txt, how they were made: life/snow/make.py
import {FILES as SUMMER,BLOWS} from './sound.js';import {RUN,clamp,mix,sst} from './world.js';import {rough} from './game.js';
const {abs,min,max,sin,cos,pow,sqrt,exp,hypot,sign,random,floor}=Math,DEG=Math.PI/180;
// ---------- the files: what of the summer is heard in winter too, and what only the winter needs. that is fetched on a road in snow and nowhere else
const loop=(k,x,o)=>[k,{f:k+'.mp3',loop:1,x,rms:.12,mono:1,...o}],shot=k=>[k,{f:k+'.mp3',peak:.8,hit:1,mono:1}],list=(k,s)=>[...s].map(q=>k+'_'+q);
const GRAINS=list('grain','abcde'),TICKS=list('tick','abc'),ASH=list('ash','abc'),CREAKS=list('creak','abc'),SNOW=list('snow','ab'),HARD=list('snow','cd'),STEPS=list('step','abc'),RAVEN=['raven','raven_b'];
const FILES={...Object.fromEntries(['wind_a','wind_b','cloth','car_a','car_b','wood','post','rock','helm_a','helm_b','fall_b','fall_c',...list('limb','abcd'),...list('dirt','abc'),...list('bone','abc'),...list('snap','abcd')].map(k=>[k,{...SUMMER[k],mono:!/wind|cloth/.test(k)}])),
  ...Object.fromEntries([loop('snow',.5,{need:1}),loop('ice',.5),loop('deep',.6),loop('scrape',.5),loop('tear',.5),loop('crunch',.3),loop('van',.5),...[...GRAINS,...TICKS,...ASH,...CREAKS,...SNOW,...HARD,...STEPS,...RAVEN,'brush','van_a','van_b'].map(shot)])};
// what strikes what: in the snow a body falls soft, and what clacks is the wood of the sledge
const TABLE={trunk:{...BLOWS.trunk,road:SNOW,earth:SNOW},head:{...BLOWS.head,road:HARD,earth:HARD},limb:{...BLOWS.limb,earth:HARD},board:{...BLOWS.board,road:ASH,earth:ASH,wood:ASH,car:ASH,post:ASH},first:{...BLOWS.first,edge:SNOW,rock:['rock']}},
// what is no wood and has no steel under it (rings in vehicles.js) neither clacks nor creaks nor clicks on ice: a cushion thuds
  SOFT={...TABLE,board:{...TABLE.board,road:SNOW,earth:SNOW,wood:SNOW,car:SNOW,post:SNOW,rock:SNOW}},DULLER=new Map([[ASH,[HARD,.8,700]],[TICKS,[GRAINS,.6,1800]]]);
// ---------- how rough the ground is, along METRES of it, read as fast as he rides. bumps: the snow, swells of a metre or two, smaller ones in them, and now and then a hard clod. chatter: a runner on ice, which sticks and slips every hand's breadth or two, for a while and then not. both have 1 as their mean. made with dice of their own, so that every ride has the same. long enough that nobody hears it come round: 140 m were heard, at an even speed. made once, for everybody who listens
const METRES=510,STEPS_=200,HZ=24000,KNOWN=v=>max(.0005,v*STEPS_/HZ);
const ground=(ice,dice)=>{const n=METRES*STEPS_,o=new Float32Array(n),wave=(m,a)=>{const c=max(4,METRES/m|0),l=Float32Array.from({length:c},()=>dice()*2-1);for(let i=0;i<n;i++){const f=i/n*c,j=f|0,t=f-j,s=t*t*(3-2*t);o[i]+=a*(l[j]+(l[(j+1)%c]-l[j])*s)}};
  if(ice){wave(3.1,6);wave(.9,5)}else{wave(2.3,7);wave(.8,8);wave(.24,7)}for(let i=0;i<n;i++)o[i]=pow(10,o[i]/20);   // in dB, for that is how it is heard
  for(let x=.2;x<METRES-1.5;x+=ice?.16+.42*dice():.25-1.15*Math.log(1-.97*dice())){const a=ice?.8+2.4*dice()*dice():.4+7*pow(dice(),6),l=(ice?.045:.10+.10*dice())*STEPS_,b=x*STEPS_|0,k=ice?o[b]:1;for(let i=0;i<l*4&&b+i<n;i++)o[b+i]+=a*k*min(1,i/(ice?2:5))*exp(-i/l)}
  let m=0;for(const q of o)m+=q/n;for(let i=0;i<n;i++)o[i]/=m;return o},grounds={},laid=ice=>grounds[ice]??=(()=>{let d=ice?77:41;const dice=()=>(d=d*16807%2147483647)/2147483647,b=new AudioBuffer({numberOfChannels:2,length:METRES*STEPS_,sampleRate:HZ});for(const c of[0,1])b.copyToChannel(ground(ice,dice),c);return b})();
// ---------- how loud and how bright. ROAR: at this speed all of it is there, m/s: 80 km/h
const ROAR=22.2,NONE={ice:0,snow:0,grit:0},SIDE=.34,LONG=.8,STILL=.042,TOP=k=>1-.46*sst(.48,1.1,k);   // SIDE: how far apart the two runners are heard. STILL: a breath of wind that is always there, for with nothing at all it is as if the sound had failed. LONG: how far their front is before their rear, m: every bump is heard twice. TOP: from 45 km/h on it grows less and less, for above the ride there has to be room for what happens (the limiter in sound.js would else be at work all the time, and everything would drown)
// from here to there a drift grows, then it is lost (drift.js: it runs out at 12 degrees, can be held up to some 40, and goes round by itself from 57 on)
const TORN=[6*DEG,40*DEG],LOSES=[36*DEG,56*DEG],across_=x=>pow(clamp((x-TORN[0])/(TORN[1]-TORN[0]),0,1),.42);   // it starts steeply, for the ride goes on beside it: with a third of it at 12 degrees nothing was to be told from riding straight, so it is half
const dev=()=>{let u=0;for(let i=0;i<4;i++)u+=random();return(u-2)*1.73};   // about as the bell curve
export const sledge=Sound=>class extends Sound{
  get files(){return FILES}
  get table(){return this.dull?SOFT:TABLE}
  build(){super.build();const a=this.a,R=this.rec,{G,F,line}=this,pan=(p,to)=>{const q=a.createStereoPanner();q.pan.value=p;q.connect(to);return q};
    // one reader of a loop: its place, how loud, how fast. the same loop can be read twice, at two places of it, and does not come round at the same time then
    const read=(k,to,...via)=>{const r=R[k];if(!r)return null;const s=a.createBufferSource(),g=G(0);s.buffer=r.b;s.loop=true;s.start(0,random()*r.len);line(s,...via,g,to);return{s,g:g.gain,r:s.playbackRate}};this.read=read;
    // what goes by the metre: it makes the two runners louder and softer, each by its own bumps, and by as much as the second number says
    const rides=(ice,to,much)=>{const s=a.createBufferSource(),g=G(much),p=a.createChannelSplitter(2);s.buffer=laid(ice);s.loop=true;s.playbackRate.value=0;s.start(0,random()*(METRES*STEPS_/HZ));line(s,g,p);to.forEach((q,c)=>p.connect(q.gain,c));return{r:s.playbackRate,g:g.gain}},both=(k,to,rest,p)=>{const g=[G(rest),G(rest)],r=g.map((q,i)=>{q.connect(pan(i?p:-p,to));return read(k,q)});return[...r,g]};
    // everything the sledge does goes through one word, for that is what comes back from a wall or a viaduct close by
    this.own=G(1);this.own.connect(this.bed);{const w=a.createDelay(.1),v=a.createDelay(.1);w.delayTime.value=.019;v.delayTime.value=.043;this.stone=G(0);line(this.own,this.stone);line(this.stone,w,F('lowpass',2600,.5),pan(-.5,this.sum));line(this.stone,v,F('lowpass',1700,.5),G(.8),pan(.5,this.sum))}
    let g;this.snowF=F('lowpass',2000,.5);this.snowF.connect(this.own);[this.snowL,this.snowR,g]=both('snow',this.snowF,.1,SIDE);this.even=g.map(q=>q.gain);this.lumps=rides(false,g,.9);
    this.iceF=F('highpass',900,.6);this.sing=F('peaking',2100,3.5);this.sing.gain.value=7;this.iceT=F('highshelf',5200,.6);this.iceT.gain.value=-5;line(this.iceF,this.sing,this.iceT,this.own);[this.iceL,this.iceR,g]=both('ice',this.iceF,.25,SIDE*1.3);this.chat=rides(true,g,.75);
    this.deepF=F('lowpass',900,.5);this.deep=read('deep',this.own,this.deepF);this.sprayF=F('highpass',3000,.6);this.spray=read('crunch',this.own,this.sprayF);   // spray: what the runners throw up of it
    // his heels
    this.heelP=pan(0,this.own);this.heel=read('crunch',this.heelP,F('highpass',170,.6));
    // the drift: runners torn sideways, over snow and over ice. close to its end they catch and let go, faster and faster (bites, as many a second as it is read fast)
    this.tornP=pan(0,this.own);this.tornM=G(1);this.tornM.connect(this.tornP);this.tornF=F('lowpass',1500,.6);line(this.tornF,this.tornM);this.torn=read('tear',this.tornF);this.scrF=F('bandpass',2200,.45);line(this.scrF,this.tornM);this.scr=read('scrape',this.scrF);
    {const n=HZ*4,b=a.createBuffer(1,n,HZ),o=b.getChannelData(0);let d=99;const dice=()=>(d=d*16807%2147483647)/2147483647;for(let i=0;i<40;i++){const x=(i+.35*dice())/40*n|0,h=.55+.45*dice();for(let j=0;j<n/40&&x+j<n;j++)o[x+j]-=h*min(1,j/60)*exp(-j/(n/40)*2.6)}const s=a.createBufferSource();s.buffer=b;s.loop=true;s.start();this.biteG=G(0);line(s,this.biteG);this.biteG.connect(this.tornM.gain);this.bite=s.playbackRate}
    // the other rider, and what lies in the snow after a fall
    this.hisR=read('snow',this.hisP,F('highpass',150,.6));this.hisS=read('tear',this.hisP,F('lowpass',3200,.6));this.dragB=read('crunch',this.dragF);this.dragA=read('deep',this.dragF);
    // snow swallows what comes back from the other side of the valley
    this.echo.disconnect();this.valley=G(.22);for(const[d,v,f]of[[.38,.075,1100],[.91,.045,700]]){const w=a.createDelay(1.5);w.delayTime.value=d;line(this.echo,w,F('lowpass',f,.5),G(v),this.valley)}this.valley.connect(this.sum);
    this.single=F('lowpass',5200,.4);this.single.connect(this.own);this.front=F('lowpass',7500,.4);line(this.front,this.sum);this.front.connect(this.stone);this.buses=new Map();this.q={...NONE};this.i=this.d=this.slowly=this.churn=0;this.creaked=this.burst=-9;this.load=0;this.ravenIn=25+40*random();this.was=0;this.on=true}
  // one of several recordings, never the same twice running
  one(l){l=l.filter(k=>this.rec[k]);if(!l.length)return'';const k='one'+l[0];this.turn[k]=((this.turn[k]??(random()*l.length|0))+1+(random()*(l.length-1)|0))%l.length;return l[this.turn[k]]}
  // a single sound of the sledge. low: as dull as that, Hz
  put(l,vol,{rate=1,p=0,wait=0,low=0,to=this.single}={}){if(this.dull){if(l===CREAKS)return;const d=DULLER.get(l);if(d){l=d[0];vol*=d[1];low=min(low||d[2],d[2])}}const k=this.one(l);if(!k||vol<.004)return;if(low){const f=this.F('lowpass',low,.5);f.connect(to);to=f}this.shot(k,to,vol,rate*=.94+.12*random(),p,0,wait);(this.lives??=[]).push(this.a.currentTime+wait+this.rec[k].len/rate)}
  // how many of them may be heard at once. a grain more or less nobody misses, and a phone does
  free(t){return(this.lives=(this.lives||[]).filter(e=>e>t)).length<8}
  // a bump under the runners: their front, then their rear, softer. v: how fast he is, so how soon
  knock(vol,v,p=0,low=1100,to=this.single){const w=min(.22,LONG/max(2,v));for(const[k,t]of[[1,0],[.62,w]]){this.put(HARD,vol*k*1.25,{p,low:420,rate:.9,wait:t,to});this.put(ASH,vol*k*.8,{p,low:low*(t?.8:1),rate:t?.93:1,wait:t,to})}}
  // something happens: for a moment the ride steps back, so that it is heard at speed as well. x: how far, 0 to 1
  room(x){if(x<=(this.give||0))return;this.give=x;this.bed.gain.setTargetAtTime(this.most(x),this.a.currentTime,.012)}
  most(give){return 1-.60*give}
  creak(vol,to){const t=this.a.currentTime;if(t-this.creaked<1.5)return;this.creaked=t;this.put(CREAKS,vol,{p:.3*(random()-.5),low:3200,to})}
  // ---------- what happens
  hear(what,x,k,g){const a=this.a;if(!a||!this.on)return;const t=a.currentTime,v=g?.v||0,f=clamp(v/14,.22,1.3),to=this.front;
    if(what==='bank'){const h=clamp((x-1)/3.2,.15,1),p=.6*k;this.room(.35+.65*h);this.put(HARD,(.9*h+.15)*f,{p,low:mix(1500,5000,h),to});this.put(ASH,.85*h*f,{p:p*.6,low:1700,wait:.012,to});if(h>.5)this.put(SNOW,.8*h*f,{p,low:2600,to});this.creak(.3*h,to)}                 // struck the bank, and is thrown back
    else if(what==='drift'){this.room(.45);this.put(STEPS,.95*f,{p:-.25*x,rate:1.15,low:5000,to});this.creak(.34,to)}                       // the rear breaks out
    // the runners hold again, all at once. most catches of a ride come with .2 to .4, so it is there that they have to differ
    else if(what==='caught'){const h=clamp(((k??.4)-.15)/.35,.15,1);this.room(.4+.5*h);this.put(SNOW,(.60+.75*h)*f,{p:.2*x,rate:1.12,low:mix(700,2200,h),to});this.knock((.35+.75*h)*f,v,.15*x,1300,to);if(h>.4)this.creak(.4,to)}
    else if(what==='spun'){this.room(.5);this.put(STEPS,1.0*f,{p:-.4*x,rate:.9,to});this.knock(.6*f,v,-.3*x,1500,to)}                         // he is across and goes on round
    else if(what==='tipped'){this.room(1);this.tipped=t;this.put(ASH,1.5*f,{p:.35*x,low:3200,to});this.put(ASH,1.0*f,{p:.35*x,low:2400,wait:.09,rate:.86,to});this.put(HARD,1.1*f,{p:.35*x,wait:.05,to});this.creak(.45,to)}}
  // he gets going: both heels go into the snow, not quite together, dig, and pull back
  kick(c=.16){const a=this.a;if(!a)return;if(!this.on)return this.syn?.thud(.3);for(const s of[-1,1]){const w=s<0?0:.03+.03*random();this.put(STEPS,.5,{p:.45*s,wait:w,rate:1.12,low:2600,to:this.sum});this.put(GRAINS,.5,{p:.5*s,wait:w+c*.5,rate:.85,to:this.sum})}}
  // whatever strikes the board in summer strikes wood here, and at the end of a ride it is a boot in the snow
  pebble(v=1){if(!this.a)return;if(!this.on)return this.syn?.thud(v);if(this.vs>2)this.knock(.7*v,this.vs);else this.put(STEPS,.8*v,{low:3500,to:this.sum})}
  stone(){} birds(){} cone(){}
  // the ride makes way at once, as it does in summer for the bones, for here nothing breaks. the body and the wood strike the snow the harder the faster he came
  crash(f){super.crash(f);if(!this.a||!this.on)return;this.rises=1;this.dip=1;const h=clamp(hypot(...(f.v||[6]))/15,.25,1.15);this.put(['snow_c'],1.3*h,{low:1800+3600*h,wait:.015,p:.2*(random()-.5),to:this.front});if(this.a.currentTime-(this.tipped??-9)>.3){this.put(ASH,1.5*h,{low:3000,p:.2*(random()-.5),to:this.front});this.put(ASH,1.0*h,{low:2200,wait:.08+.06*random(),rate:.9,to:this.front})}}
  // in the snow the road is as soft as everything beside it, and nothing breaks unless he meets metal or rock
  blow(b){const first=b.what==='first'&&b.on==='edge';super.blow(first?{...b,k:max(b.k,.6),vol:2.4*b.vol}:/^(road|earth)$/.test(b.on)?{...b,on:'earth',vol:min(1.3,1.5*b.vol)}:b)}
  breaks(k,f,blows,t){if(f?.fall&&!f.fall.by&&!f.fall.rock)return;super.breaks(k,f,blows,t)}
  drags(q,c,S){const h=clamp(q.v/13,0,1.2),l=q.v>.4?pow(h,.8):0,m=max(q.road,q.earth),s=max(c.road,c.earth);S(this.dragB?.g,.90*(m*l+1.1*s),s>.08?.012:.04);S(this.dragA?.g,.68*m*l,.06);S(this.dragB?.r,.70+.35*h,.08);S(this.dragA?.r,.8+.3*h,.1);S(this.dragF.frequency,700+3600*h,.05);S(this.dragP?.pan,q.pan||0,.08)}
  // ---------- the buses. one hears them late, for the snow takes the high parts first and most of the rest: from afar a hum, near by the diesel, the tyres and what they throw. heard from where they really are, and through the slope if the road winds between the two
  bus(g,q,t,dt,v,low,S){const P=g.path||this.path;let b=this.buses.get(q);const p=P.at(g.s),o=P.at(q.s),dx=o.x+cos(o.h)*q.u-p.x-cos(p.h)*g.u,dy=o.y-sin(o.h)*q.u-p.y+sin(p.h)*g.u,D=hypot(dx,dy,o.z-p.z,1.1);if(!b){if(D>230)return;const w=this.F('lowpass',400,.5),n=this.a.createStereoPanner();this.line(w,n,this.sum);b={f:w.frequency,p:n.pan,n,e:this.read('van',w,this.F('lowshelf',160,.7)),y:this.read('crunch',w),D,hid:1};this.buses.set(q,b)}
    if(!(b.look-t>0)){b.look=t+.15;const m=[.25,.5,.75].map(f=>{const c=P.at(g.s+(q.s-g.s)*f),x=c.x-p.x,y=c.y-p.y,l=dx*dx+dy*dy||1,k=clamp((x*dx+y*dy)/l,0,1);return hypot(x-k*dx,y-k*dy)});b.goal=sst(4,16,max(...m))}b.hid+=(b.goal-b.hid)*min(1,dt*4);b.seen=t;
    const c=dt>0?clamp((b.D-D)/dt,-60,60):0;b.c=(b.c??c)+(c-(b.c??c))*min(1,dt*8);b.D=D;const dop=343/(343-b.c)*low,near=1/(1+pow(D/clamp(1.05*b.c,24,48),1.35)),close=1/(1+pow(D/6,1.8)),up=q.dir<0?1.15:.85,w=q.v/14;
    S(b.f,300+7000*pow(near,1.35)*(1-.7*b.hid),.06);S(b.e?.g,(1.9*near*up*(.7+.4*w)+.3*close)*(1-.45*b.hid),.06);S(b.e?.r,(1.25+.55*w+(q.gives?-.2:0))*dop,.08);S(b.y?.g,(1.0*near+1.5*close)*pow(w,.8)*(1-.6*b.hid)*(q.gives&&q.v>1?1.6:1),.05);S(b.y?.r,(.7+.35*w)*dop,.06);S(b.p,clamp((dx*cos(p.h)-dy*sin(p.h))/(2.2+D*.55),-.85,.85),.05);return close}
  honk(q,warn=0){const a=this.a;if(!a)return;if(!this.on)return this.syn?.horn(q.u<0?-1:1,warn?1.4:.8);const t=a.currentTime;if(!warn&&this.horns&&t-this.horns<3)return;this.horns=t;const n=warn?'van_a':'van_b';if(!this.rec[n])return;q.tone??=.94+.12*random();
    this.honks=(this.honks||[]).filter(h=>t<h.end);const f=this.F('lowpass',900,.5);f.connect(this.sum);const h=this.shot(n,f,0,q.tone,0);h.g.value=0;h.s.connect(this.echo);this.honks.push(Object.assign(h,{q,f:f.frequency,tone:q.tone,warn,far:85,end:t+this.rec[n].len/.8,k:warn?2.6:1.5}));if(warn)this.warned=t+this.rec[n].len+.1}
  // it warns him 5.5 seconds ahead, and those are 145 metres when he is slow and 230 when he is fast, with twice the noise of his own about him. so how far it carries goes by the seconds, and how loud it is by his speed, but never so loud that a bus beside him would deafen him
  tones(g,t,v,low,S){for(const h of this.honks||[])if(h.f){const q=h.q,D=hypot(q.s-g.s,1.2),near=(v-q.v*(q.dir||0))*(q.s>g.s?1:-1);h.far=clamp(4.6*near,85,190);h.k=min((h.warn?2.6:1.5)*(1+1.1*sst(12,27,v)),2.4*(1+pow(D/h.far,1.5)));S(h.f,1100+6500/(1+pow(D/h.far/.8,1.6)),.05)}super.tones(g,t,v,low,S)}
  bells(){}
  // wood on trodden snow at a steady pace, for the voices in the options
  steady(v){const t=this.a.currentTime,k=v/ROAR;this.runs_({ice:0,snow:0,grit:0},v,k,1,1,0,(p,x,s=.05)=>p?.setTargetAtTime(x,t,s));this.windA?.g.setTargetAtTime(.5*k*k,t,.05)}
  // ---------- the runners. i, d: ice and loose snow, already as they are to be heard. A: how loud a sledge is at that speed. it is there at walking pace and does not get out of hand at eighty
  runs_({ice:i,snow:d,grit},v,k,low,on,torn,S){const n=this.dull||0,A=on*pow(k,.72)*sst(.25,1.6,v)*(1-.55*torn*torn)*TOP(k),fade=.045,s=sqrt(1-i),R=KNOWN(v*low);S(this.lumps.r,R,.05);S(this.chat.r,R,.05);
    // on snow: the faster the brighter, but the dark part stays on top. deep snow takes the hardness out of it
    const fast=sst(.35,.95,k),w=.72*A*s*(1-mix(.42,.88,fast)*d);for(const[l,r]of[[this.snowL,.985],[this.snowR,1.02]]){S(l?.g,w,fade);S(l?.r,low*r*(.72+.42*k),.1)}S(this.snowF.frequency,mix(900+3900*k,700+1500*k,d)*(1-.30*n),.06);{const e=clamp(.08+.18*k+.45*d+.18*n,0,.8);for(const q of this.even)S(q,e,.1);S(this.lumps.g,.9-e,.1)}   // e: how much of it does not go by the bumps: more the faster, and in loose snow, which is even
    // on ice: the dark part is gone at once. it sings, a little higher the faster he is and never quite on one tone. without steel it does not sing and hardly chatters: cloth brushes over it, softly, with the hum of the air inside
    const t=this.a.currentTime,q=.42*A*sqrt(i)*(1+.40*n);for(const[l,r]of[[this.iceL,.98],[this.iceR,1.025]]){S(l?.g,q,fade);S(l?.r,low*r*(.78+.34*k),.1)}S(this.iceF.frequency,(700+900*k)*(1+.3*n),.1);S(this.sing.gain,7*(1-n),.2);S(this.iceT.gain,-5-3*n,.2);S(this.chat.g,.75*(1-.75*n),.2);S(this.sing.frequency,(1700+900*k)*(1+.07*sin(t*1.9)+.05*sin(t*5.3+1)),.08);
    // loose snow: soft and deep, in slow swells that grow with speed, and over it the hiss of what flies up, with nothing hard between the two
    const heave=1+mix(.14,.30,fast)*(sin(t*3.7)+.7*sin(t*6.1+2)+.5*sin(t*1.3))/1.5;S(this.deep?.g,mix(.80,.84,fast)*A*d*s*heave+.12*n*A*i*heave,fade);S(this.deep?.r,low*(.70+.22*k),.1);S(this.deepF.frequency,mix(720,460,fast),.1);S(this.spray?.g,.62*A*d*s*fast*(2-heave),.06);S(this.spray?.r,low*(.95+.2*k),.1);return A}
  // what is close beside the road and gives the sound back: 1 under a viaduct (ECHO in the run file), less between houses
  walls(g){const e=RUN.ECHO,s=g.s;let m=0;if(e)for(const[a,b,k=1]of e)m=max(m,k*sst(a-5,a+1,s)*(1-sst(b-1,b+5,s)));const P=g.path;if(RUN.WALLS?.near&&P){const p=P.at(s);if(RUN.WALLS.near(p.x,p.y))m=max(m,.3)}return m}
  // ---------- once for every picture
  set(g,dt,slow=1){const a=this.a;if(!a||!this.on)return super.set(g,dt,slow);
    const t=a.currentTime,v=this.vs=g.crash?mix(this.vs??g.v,g.v,1-exp(-dt/.16)):g.v,on=g.crash?0:1,low=.55+.45*slow,k=clamp(v/ROAR*sqrt(slow),0,1.25),S=(p,x,s=.06)=>p?.setTargetAtTime(x,t,s),wave=(...f)=>f.reduce((s,q,i)=>s+sin(t*q+i*2.1),0)/f.length;if(g.path)this.path=g.path;this.dull=1-(g.vehicle?.rings??1);
    // what he is on. he rides out of one thing into another within an arm's length, and wx.on comes a little late: so the middle of the way is gone through quickly, and it is heard as a change. where patches follow each other so fast that it would only flutter, some of it stays back and they become one rough thing
    const W=g.wx?.on||this.q;this.q=W;const i0=sst(.14,.86,W.ice),d0=sst(.06,.75,W.snow);this.churn=this.churn*exp(-dt/.9)+abs(i0-this.i);this.slowly+=(i0-this.slowly)*(1-exp(-dt/.45));const steady=.5*sst(2.2,5.5,this.churn),was=this.i;this.i=i0;this.d+=(d0-this.d)*(1-exp(-dt/.05));const i=mix(i0,this.slowly,steady),d=this.d*(1-i);
    if(on&&v>3&&was>=.5&&i0<.5&&t-this.burst>.4){this.burst=t;this.put(STEPS,.42*pow(k,.6)*(1-.6*steady),{rate:1.25,low:1500+2500*k})}   // out of the ice into the snow: it takes hold
    // how he stands to his way (drift.js). as long as nobody tells, by how deep his slide is, which was 16 degrees at most
    const turned=g.drift??(g.slideW||0)*(g.moves?.clip?-1:1)*1.1,x=abs(turned),across=on*across_(min(x,Math.PI-x)),T=across*pow(clamp(v/ROAR,0,1.2),.75),lost=on*max(sst(...LOSES,x)*(1-.6*sst(110*DEG,150*DEG,x)),sst(.04,.35,g.tilt||0))*sst(2,6,v);
    const A=this.runs_({ice:i,snow:d,grit:W.grit},v,k,low,on,across,S);
    // the drift: a wide tearing that gets louder and higher the farther he stands across. on ice it is a scraping, thinner. when it is about to be lost the runners bite, a deep judder comes into it, faster and faster, and the wood rattles
    const side=clamp(-sin(turned)*.55,-.6,.6),brake=on*clamp(g.brakes??(this.vb!==undefined&&dt>0?(this.vb-v)/dt/4:0),0,1);this.vb=v;
    // one heel steers: it goes into the snow as far as he leans (v-davos.js), on that side. both: he brakes. on the others he steers with less of it in the snow or with none (foot in vehicles.js). and a front runner that digs in (digs.js) is heard as his heels are
    const lean=g.feel?.bank?.x??g.lean??0,one=on*.55*(g.vehicle?.foot??1)*sst(.05,.30,abs(lean))*(1-brake)*(1-across),H=max(brake,one,on*1.2*sst(.03,.45,g.dig||0))*pow(clamp(v/14,0,1.3),.6)*sst(.2,1.5,v),hp=(1-brake)*sign(lean)*.55;
    S(this.torn?.g,1.65*T*mix(1.05,.12+.88*TOP(k),across)*(1-.5*i)*(1+.15*wave(4.3,7.9)),.04);S(this.torn?.r,low*(.74+.30*across+.12*k),.06);S(this.tornF.frequency,1300+7600*pow(across,1.5)*(.6+.4*k)-1500*lost,.06);S(this.tornP.pan,T>.02?side:hp,.08);
    S(this.scr?.g,i*(1.65*T*mix(1,.75,across)*(1-.55*this.dull)+.85*H*(1-across)*(1-.4*this.dull))+.18*W.grit*A,.04);S(this.scr?.r,low*(mix(1.18,.82,across)+.2*k),.06);S(this.scrF.frequency,mix(3100,1700,across)+900*k,.08);
    S(this.biteG.gain,.85*lost,.06);S(this.bite,1.0+1.25*lost,.1);if(lost>.12&&(this.rattle=(this.rattle||0)-dt)<0){this.rattle=mix(.22,.075,lost)*(.6+.8*random());this.put(ASH,(.12+.42*lost)*(.6+.7*random()),{low:900+1100*lost,rate:1.12,p:side*.5})}
    S(this.heel?.g,1.15*H*(1-i),.045);S(this.heel?.r,low*(.82+.34*clamp(v/18,0,1.2)),.08);S(this.heelP.pan,hp,.06);
    // along the bank: soft, on that side, with what is heard of his body in a fall
    const along=on?(g.along||0):0;if(on&&!this.blown){S(this.dragB?.g,.8*abs(along)*pow(clamp(v/14,0,1.3),.8),along?.05:.10);S(this.dragB?.r,low*(.66+.3*k),.1);S(this.dragF.frequency,1100+2300*k,.1);if(along)S(this.dragP.pan,.75*along,.05)}
    // grains and knocks: so many to a metre, most of them hardly to be heard and a few hard. on ice they are clicks
    if(on&&v>1){const n=(1.5+.36*v)*(1-.35*d);if(random()<n*dt&&this.free(t)){const ice=random()<i,h=exp(.95*dev());this.put(ice?TICKS:GRAINS,min(1.1,(ice?.10:.19)*h)*(1-.5*d)*pow(k,.55)*TOP(k)*(1-.6*across),{p:(random()<.5?-1:1)*SIDE*1.4,wait:random()*dt,rate:ice?.8+.3*random():.75+.4*random(),low:d>.3?mix(3000,900,d):0})}
      if(random()<v*dt/9*(1-.75*d)*(1-.5*i)&&this.free(t))this.knock(min(1.1,.21*exp(.85*dev()))*pow(k,.55)*TOP(k),v,.4*(random()-.5));
      // the places where the picture shakes as well (rough in game.js)
      const s0=this.s0??g.s,m=floor(g.s/5.5);if(g.s>s0&&g.s-s0<4&&m!==floor(s0/5.5)&&rough(m)>.86)this.knock(.62*pow(k,.6)*(1-.6*d)*TOP(k),v)}this.s0=g.s;
    // the wood gives when the load on it changes: going into a bend, coming out of it, the heels going down
    {const l=2.2*lean+brake*.8+across*.6;this.load+=(l-this.load)*(1-exp(-dt/.35));if(on&&v>2.5&&abs(l-this.load)>.42)this.creak(.13+.12*random())}
    // wind, less than on a board: he sits low. and his jacket in it
    {const lee=on?g.draft||0:0,g1=1+.45*wave(.61,1.13,2.7),g2=1+(.45+.5*lee)*wave(.47,1.71,3.3),w=v/25*sqrt(slow),air=w*w*(1-.62*lee);S(this.windA.g,.80*air*TOP(k)*g1+STILL*g1*g2,.12);S(this.windB.g,.50*air*w*TOP(k)*g2,.12);S(this.windF.frequency,800+2400*w,.2);S(this.windA.r,low*(.90+.14*w),.3);S(this.windB.r,low*(.88+.2*w),.3);S(this.cloth?.g,.62*air*w*clamp(g1*g2-.35,0,1.6),.05);S(this.cloth?.r,low*(.8+.35*w),.2)}
    // the other rider: his runners, his slides
    {const m=g.mate,e=m?m.gap:99,r=m?.r,h=m&&abs(e)<45?1/(1+(e/6)**2):0,q=clamp((r?.v||0)/ROAR,0,1.2),z=r&&!r.crash?across_(abs(r.drift??(r.slideW||0)*1.1)):0;S(this.hisR?.g,.62*h*pow(q,.8)*(r?.crash?0:1),.08);S(this.hisR?.r,low*(.78+.4*q),.1);S(this.hisS?.g,.95*h*z*pow(q,.7)+.35*h*(r?.brakes||0)*q,.05);S(this.hisS?.r,.8+.25*q,.05);if(r)S(this.hisP.pan,clamp((r.u-g.u)/(2.5+abs(e)*.35),-.8,.8),.06)}
    const hits=this.falling(g,t,dt,S);this.breaks(0,on?null:g,hits[0],t);this.breaks(1,g.mate?.r.fall?{cam:{at:g.cam?.at||g.root().P},fall:g.mate.r.fall,off:g.mate.gap}:null,hits[1],t);
    // up again: he knocks the snow off himself
    if(on&&this.rises){this.rises=0;if(v<12){this.put(['brush'],.40,{to:this.sum,wait:.1});this.put(STEPS,.5,{to:this.sum,low:3000})}}
    let near=0;for(const q of(g.traffic?.list||[]).filter(q=>!q.parked).sort((x,y)=>abs(x.s-g.s)-abs(y.s-g.s)).slice(0,3))near=max(near,this.bus(g,q,t,dt,v,low,S)||0);for(const[q,b]of this.buses)if(b.seen!==t){for(const l of[b.e,b.y])if(l){S(l.g,0,.2);l.s.stop(t+1.2)}setTimeout(()=>b.n.disconnect(),1500);this.buses.delete(q)}
    this.tones(g,t,v,low,S);
    // stone close by gives it back at once. in the open there is nothing, and that is what snow sounds like
    if(!(this.wallAt>t)){this.wallAt=t+.1;this.wall=this.walls(g)}S(this.stone.gain,.55*(this.wall||0),.07);S(this.valley.gain,.22+.5*(this.wall||0),.2);
    // hardly a bird: now and then a raven, far off, when he is slow enough to hear it
    if((this.ravenIn-=dt*(v<1.5?2.5:1))<0){this.ravenIn=45+80*random();if(k<.45&&!near&&this.rec.raven){const p=1.4*random()-.7,n=1+(random()<.5);for(let j=0;j<n;j++){const h=this.shot(RAVEN[(j+(random()*2|0))%2],this.sum,.10+.05*random(),.94+.08*random(),p,0,j*.7);h.s.connect(this.echo)}}}
    this.dip=(on?0:this.dip||0)*exp(-dt/.2);this.give=(this.give||0)*exp(-dt/.30);const warned=t<(this.warned||0);S(this.bed.gain,(1-.30*near)*(1-.5*this.dip)*this.most(this.give)*(warned?.62:1),on?warned?.03:this.give>.2?.03:.09:.03)}
};
