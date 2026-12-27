// Plays the ride on screen: keys, even frame pacing, the small display, starting over.
import {Ride,Glance,autopilot,START,timeWorth,goalFor,goalOf} from './game.js';
import {Sound} from './sound.js';
import {clip} from './clip.js';import {LITE} from './lite.js';import {Ladder,AIMS} from './ladder.js';
import {FINISH,RUN} from './world.js';
import {RoadMap} from './map.js';import {read,spoken,strikes} from './pad.js';
import {Glass} from './touch.js';
import {ROADS,keyOf,back} from './roads.js';import {start} from './start.js';import {Fork} from './fork.js';import {ended as listed,closed} from './board.js';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},num=x=>Math.round(x).toLocaleString('en');

export async function play(kit){if(kit.people>1||kit.party)return(await import('./duo.js')).duo(kit);const{frame,stats,D,cv,say,Q,setSize,cut,ts,light,bright,lab,size,prepare,go,ease,coarser,parts:fx}=kit;
  // ---------- picture size: fills the window. about as many pixels as 1080p are drawn, and on a screen that has more of them the steadying pass builds the picture up to out pixels, from many slightly shifted ones
  // how many pictures a second somebody wants: 30, 60 or 120, chosen in the pause or with Q, and kept. then effects go and come back with the speed, one rung of this ladder at a time (ladder.js). 0, off: nothing changes while one rides, as measured at the start. a computer begins with that, a phone with 60 or 30, whichever the first pictures speak for
  // k: how many dots are drawn. e: how near things beside the road get plainer. up: whether the picture is built up to the screen's own dots. less: the plainer shaders (plain.js), which a phone has always. corners: shade in corners. blur: what streaks past. cost: about how long a picture takes, the first rung as 1
  const RUNGS=LITE?[{k:1.05e6,e:.8,cost:1.3},{k:.72e6,e:.6,cost:1},{k:.58e6,e:.5,cost:.85},{k:.45e6,e:.42,corners:0,cost:.7},{k:.36e6,e:.36,corners:0,cost:.6},{k:.3e6,e:.3,corners:0,blur:0,cost:.5}]
    :[{k:1,e:1,up:1,cost:1},{k:1,e:.7,up:0,cost:.87},{k:1,e:.6,up:0,less:1,cost:.62},{k:.78,e:.55,up:0,less:1,cost:.56},{k:.6,e:.5,up:0,less:1,corners:0,cost:.5},{k:.45,e:.42,up:0,less:1,corners:0,cost:.44},{k:.33,e:.34,up:0,less:1,corners:0,blur:0,cost:.37}];
  const AIM='low-sun-fps',FIRST=LITE?1:0,ladder=new Ladder(RUNGS.length,FIRST);let aim=null;try{const v=localStorage.getItem(AIM)??'';if(v!==''&&AIMS.includes(+v))aim=+v}catch(e){}if(Q.has('aim')&&AIMS.includes(+Q.get('aim')))aim=+Q.get('aim');
  const force=+(Q.get('fps')||0);let scale=+(Q.get('scale')||1),full_=1920*1080,area=LITE?RUNGS[FIRST].k:full_,out=+(Q.get('out')||(LITE?0:5.4))*1e6,most=out;
  // the picture as a rung says. only a new size costs a moment, so nothing else asks for one
  const rung=at=>{const q=RUNGS[at],a=LITE?q.k:full_*q.k,o=q.up||LITE?most:0;ladder.at=at;fx.corners=q.corners!==0;fx.blur=q.blur!==0;coarser(!!q.less);ease(q.e);if(a!==area||o!==out||scale!==1){area=a;out=o;scale=1;fit();cut()}};
  let filming=null;const fit=()=>{if(filming){setSize(1920,1080,scale);return}const w=innerWidth,h=innerHeight,q=devicePixelRatio||1,k=Math.min(q,Math.sqrt(area/(w*h))),o=Math.min(q,Math.sqrt(out/(w*h))),f=o>k*1.12?o:k;setSize(Math.max(320,Math.round(w*f)&~1),Math.max(180,Math.round(h*f)&~1),scale*k/f)};
  // HDR: the sun and its glints brighter than white, on screens that can show it. X turns it off and on, and the choice is kept
  let hdr=Q.get('hdr')!=='0';try{if(localStorage.getItem('low-sun-hdr')==='0')hdr=false}catch(e){}const lit=()=>{$('hx').hidden=!bright();return light(hdr&&!filming)};matchMedia('(dynamic-range: high)').addEventListener?.('change',lit);
  lit();fit();let sized=0;addEventListener('resize',()=>{clearTimeout(sized);sized=setTimeout(()=>{fit();cut()},180)});
  const g=new Ride(),snd=new Sound(),map=new RoadMap($('map'),g.path),fork=RUN.FORK?new Fork({prepare,go}):null;g.reset(...START);
  // ---------- draw every kind of place once behind the loading text, so nothing stalls later, and time it
  // how often the screen is refreshed, before anything heavy runs
  let period=1/60;{const t=[];await Promise.race([(async()=>{while(t.length<26)t.push(await new Promise(requestAnimationFrame))})(),new Promise(f=>setTimeout(f,1500))]);if(t.length>12)period=t.slice(1).map((x,i)=>x-t[i]).sort((a,b)=>a-b)[t.length>>2]/1000}
  say('Warming up');LOAD.push(['Warming up',performance.now()/1e3]);let cost=0;
  const warm=+(Q.get('warm')??(LITE?1:6));for(const s of LITE?RUN.PLACES.filter((_,i)=>i%4===0):RUN.PLACES){g.ride=RUN.TWICE?.includes(s)?2:1;g.reset(s,21);for(let k=0;k<warm;k++){g.step(1/60,autopilot(g));frame(g.view(),1/60,g.time)}await D.queue.onSubmittedWorkDone()}
  // then time each place with nothing in the way: the slowest one decides how many pictures a second to promise
  const time=async s0=>{s0?g.reset(s0,21):g.reset(...START);cut();const go=async n=>{for(let k=0;k<n;k++){g.step(1/60,autopilot(g));frame(g.view(),1/60,g.time)}await D.queue.onSubmittedWorkDone()};await go(warm?LITE?2:4:1);const t0=performance.now(),n=warm?LITE?5:9:1;await go(n);return(performance.now()-t0)/n};
  // other programs and a chip that has not sped up yet only ever make a place look slower than it is, so the slowest one is timed again until it stops getting faster, and its best time counts
  // once all of them have been timed, only the slowest one is timed again at another size
  let hard=null;const survey=async()=>{if(hard!==null)return Math.min(await time(hard),await time(hard));if(warm)await time(0);const q=warm?RUN.SURVEY||[0,...RUN.PLACES.filter((_,i)=>i%2)]:[0],t=[];for(const s of q)t.push(await time(s));
    for(let k=0;warm&&k<5;k++){const m=Math.max(...t),i=t.indexOf(m);t[i]=Math.min(m,await time(q[i]));if(t[i]>m*.97)break}hard=q[t.indexOf(Math.max(...t))];return Math.max(...t)};
  cost=LITE?await time(RUN.PLACES[1]):await survey();
  // how the page starts when nothing is regulated: full size at an even 30, or 60 where every place allows it, and at 40 on a 120 Hz screen once a whole ride has shown that there is room
  const plainly={scale,cost,out};aim??=LITE?(cost<10?60:30):0;
  if(warm&&!LITE&&!aim&&!Q.get('scale')){const full=cost,to=async(ms,low)=>{let k=1,c=full;for(let i=0;i<3&&c>ms*1.04&&k>low;i++){k=i?Math.max(low,k*.94):clamp(Math.sqrt(Math.max(.1,(ms/full-.39)/.61)),low,1);scale=k;fit();c=await survey()}return{scale:k,cost:c}};   // about .39 of the time does not depend on the size
    // too much for this card: first fewer pixels on the screen, only then fewer that are drawn
    if(full>27.5){for(const o of[4.5e6,3.7e6,0])if(cost>27.5&&out>o){out=o;fit();cost=await survey()}if(cost>27.5){let w=await to(28,.8);if(w.cost>33)w=await to(28,.6);({scale,cost}=w)}Object.assign(plainly,{scale,cost,out});fit()}}
  // ---------- keys, gamepad, touch
  const down=new Set(),K={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',Space:'s',ArrowDown:'s',KeyS:'s',ShiftLeft:'s',ShiftRight:'s'};let mine=false,steer=0,paused=false,rides=0,downs=0;   // rides: how often the person has already come to the end of one, down or in the gravel. downs: how often down
  // hurry: a fall is over at .9 s. the jump keys ask for that from the moment the fall can be seen, a steering key only later, since most of those are still an answer to the bend
  let hurry=false,jabs=false,shown_=false;const take=(again,k)=>{snd.wake();const early=glass.on&&ended<2;   // a thumb that was still riding when the line came does not wipe the end away
    if(!again&&g.crash>(k==='s'||k==='u'?.35:.8))hurry=true;if(!again&&ended&&!early&&panel.shown&&k!=='l'&&k!=='r')restart();if(!mine){mine=true;$('tip').classList.add('off');$('clock').classList.remove('off');if(g.s>START[0]+85||g.ride!==road)restart();else g.ease()}};
  const SIZES={1:[.7,30],2:[.85,30],3:[1,30],4:[.85,40],5:[.7,40]};   // for timing on another machine: with the F display open, 1 to 5 fix the drawing size and the pace, 6 turns building up to the screen's own pixels off and on
  // P or Escape holds the game, and any key goes on: a riding key rides at once, the others only let go
  // ---------- N, whenever nobody is riding: back to the start screen. whoever has just beaten Nico finds the next road picked there
  const LIST=ROADS.filter(r=>!r.hidden),NEXT=LIST[LIST.findIndex(r=>r.name===RUN.name)+1||LIST.length]?.name,leave=()=>back(ended&&won&&NEXT||RUN.name);for(const e of document.querySelectorAll('.leave'))e.onclick=leave;
  const hold=on=>{paused=on;ladder.rest();shows();$('hold').hidden=!on;snd.rest(on)};
  addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=K[e.code];if(e.code==='KeyN'&&!e.repeat&&!filming&&!prep&&(paused||!mine||ended&&panel.shown)){leave();return}if(paused){if(e.repeat||e.code==='Tab'||H.contains(document.activeElement)&&/^(Enter|Space)$/.test(e.code))return;if(e.code==='KeyQ'){wish(AIMS[(AIMS.indexOf(aim)+1)%AIMS.length]);return}hold(false);if(k){e.preventDefault();down.add(k);take(true,k)}else if(e.code==='KeyR')restart();return}if(k){e.preventDefault();glass.show(false);down.add(k);take(e.repeat,k);return}if(e.repeat)return;
    if(e.code==='KeyE'){jabs=mine}else if(e.code==='KeyR'){restart();snd.wake()}else if(e.code==='KeyH')document.body.classList.toggle('clean');else if(e.code==='KeyF'){tested=false;$('fps').hidden=!$('fps').hidden}else if(e.code==='KeyM'){snd.wake();snd.mute()}else if(e.code==='KeyP'||e.code==='Escape'){if(live&&!testing&&!prep)hold(true)}else if(e.code==='KeyO'){mine=false;snd.wake()}else if(e.code==='KeyT')test();else if(!$('fps').hidden&&SIZES[e.key]&&!filming&&!testing&&!prep){aim=0;rung(FIRST);[scale,rate]=SIZES[e.key];best=rate;tries=9;slow=-1e9;fit();cut()}else if(!$('fps').hidden&&e.key==='6'&&!filming&&!testing&&!prep){out=out?0:5.4e6;fit();cut()}else if(e.code==='KeyQ'&&!filming&&!testing&&!prep){wish(AIMS[(AIMS.indexOf(aim)+1)%AIMS.length]);pop(aim?`${aim} frames a second`:'Fixed quality',aim?`effects come and go to hold it${rate<aim?`\n${rate} is what works here`:''}`:'nothing changes while you ride')}else if(e.code==='KeyK'&&lab)costs();else if(e.code==='KeyC')film();else if(e.code==='KeyX'&&bright()&&!filming){hdr=!hdr;try{localStorage.setItem('low-sun-hdr',hdr?'1':'0')}catch(x){}pop(lit()?'HDR on':'HDR off',hdr?'the sun is brighter than white':'')}else if(e.code==='Enter')ended?restart():document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})});
  addEventListener('keyup',e=>{const k=K[e.code];if(k)down.delete(k)});addEventListener('blur',()=>down.clear());document.addEventListener('visibilitychange',()=>snd.leave(document.hidden));
  // fingers: the buttons on the glass, and tilting (touch.js). a tap anywhere else goes on, gets him up again or starts the next ride
  const glass=new Glass({take:k=>take(false,k),jab:()=>{if(mine&&!paused)jabs=true},wake:()=>snd.wake(),pause:()=>{if(live&&!testing&&!prep&&!filming)hold(true)},go:()=>hold(false),again:()=>{hold(false);restart()},leave});
  cv.addEventListener('pointerdown',e=>{if(paused)hold(false);if(e.pointerType==='mouse')snd.wake();else take(false,'s')});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&glass.on&&mine&&live&&!ended&&!filming)hold(true)});   // somebody calls
  // gamepad, read once per screen refresh whoever is riding. what was already held at the start is no press
  const eyes=new Glance();let was=null,px=0;const poll=()=>{const p=read(was),hit=k=>!!was&&p[k]&&!was[k],fist=hit('jab'),go=hit('slide')?'s':hit('tuck')?'u':hit('turn')?(p.x<0?'l':'r'):'',stop=hit('pause'),over=hit('again'),off=hit('leave');
    if(fist&&mine&&!paused)jabs=true;was=p;px=p.x;for(const[k,on]of[['ps',p.slide],['pu',p.tuck],['px',p.turn]])down[on?'add':'delete'](k);if(!go&&!stop&&!over&&!off)return;glass.show(false);
    if(off){if(!filming&&!prep&&(paused||!mine||ended&&panel.shown))leave();return}
    if(paused){if(stop||over||go==='s'){hold(false);if(over)restart();else if(go)take(true,go)}return}   // a stick that is only brushed does not end the pause
    if(stop){if(live&&!testing&&!prep)hold(true)}else if(over){restart();snd.wake()}else if(go)take(false,go)};
  const input=dt=>{let x=(down.has('r')?1:0)-(down.has('l')?1:0),sl=down.has('s')||down.has('ps')||glass.slide,up=down.has('u')||down.has('pu')||glass.on&&!glass.stand;x=clamp(x+px+glass.x,-1,1);
    steer+=(x-steer)*(1-Math.exp(-dt*(x?9:14)));const h=jabs;jabs=false;return{steer,slide:sl,tuck:up,hit:h}};
  // the first bend of the very first ride: it steers by itself and keys only nudge it, but sliding and tucking already answer, as far as the bend allows
  const guide=a=>{const q=autopilot(g),need=g.v*g.v*Math.abs(g.path.at(g.s+3).k),slide=a.slide||q.slide;return{...q,steer:clamp(q.steer+a.steer*.3,-1,1),slide,tuck:!slide&&(q.tuck||a.tuck&&need<5.8&&q.free),hit:a.hit}};
  // ---------- start over: a white-out into the sun, then the top of the road again
  let fade=0,fadeTo=0,lastNear=-9,slid=false,tucked=false,whole=true;const bends=(RUN.BENDS||[]).map(b=>({...b,new:true}));const veil=$('veil');let anew=false;const restart=()=>{fadeTo=1;anew=true};   // anew: from the top. otherwise a fall ends with him back on his board, where he came off
  // what a new ride clears away
  let seenAt=0;const past=x=>seenAt<=x&&g.s>x;   // seenAt: the place in the last picture. a picture takes several small steps, so g.ps would miss most crossings
  const showBest=()=>{$('clock').lastChild.textContent=top.t?`best ${top.t.toFixed(1)}`:''};   // the best time on the road that is ridden
  const fresh=()=>{closed();g.falls=0;ended=0;seenAt=g.s;word=null;queue=null;stays=0;popE.style.opacity=TRACE;panel.shown=false;panel.e.classList.add('off');document.body.classList.remove('over');whole=true;showBest();$('clock').classList.toggle('off',!mine);if(mine&&rides)pop(next?'Next ride':'Same ride','',1300);next=false};
  let told_=0,toldAt=-1e9;   // how often he has been told that he can push
  let next=false;   // Nico was beaten, so another ride comes
  // the words in the middle. their layer is there all the time, at least a trace of it, and only its opacity changes with the pictures: an animation that ends, or a layer that comes and goes over an HDR canvas, cost one picture of 65 ms each time
  let told=['',-1e9],word=null,stays=0;let queue=null;const popE=$('pop'),TRACE=.006,silent=Q.has('nopop'),show=now=>{if(queue&&now>=queue[4]){const q=queue;queue=null;pop(...q)}if(!word)return;const k=(now-word.at)/word.ms;if(k>=1){told=['end of '+told[0],now];word=null;popE.style.opacity=TRACE;return}
      const p=1-Math.pow(1-Math.max(0,k),1.7),a=Math.min(1,p/.12),b=Math.max(0,(p-.7)/.3);popE.style.opacity=clamp(a*(1-b),TRACE,.996);popE.style.transform=`translateY(${(14*(1-a)-12*b).toFixed(2)}px) scale(${(.9+.1*a).toFixed(4)})`},
    // firm: such a text stays its full time, and an ordinary one that comes meanwhile is refused
    pop=(a,b,ms=1300,firm)=>{const n=performance.now();if(!firm&&n<stays)return false;
    // a word that counts can be read before the next one takes its place. firm: 1 waits its turn, 1.5 is a warning and waits half as long, 2 comes at once
    const due=firm&&firm<2&&word?.firm?word.at+(firm>1?450:900):0;if(due>n){queue=[a,b,ms,2,due];return true}if(firm)queue=null;stays=firm?n+ms*.9:0;told=[a,n];if(silent)return true;const[x,y]=popE.children;x.textContent=spoken(a);y.textContent=spoken(b);word={at:n,ms,firm};show(n);return true};
  // ---------- the end of a ride: the world slows down while he rolls on into the sun, and the time and the points stand over it until a key starts the next one
  // what is kept in the browser: t the best time, p the most points, r the road the person is on, g the time Nico rides there, l how often he has won there, s the number the cars come from, d how far down somebody got who has never come to the end. where that is not allowed it lasts until the page is closed, and a page that is steered from outside (window.HANDS) neither reads nor writes any of it
  let BEST=keyOf(RUN.name);   // every run has its own. the number belongs to the rules of riding: times ridden by other rules can't be compared, so they get another number, and what other rules kept (they use 'low-sun-best') is neither read nor written
  const kept=()=>{try{return window.HANDS?{}:JSON.parse(localStorage.getItem(BEST))||{}}catch(e){return{}}},keep=()=>{try{if(!window.HANDS)localStorage.setItem(BEST,JSON.stringify(top))}catch(e){}};let top=kept();
  if(top.d&&top.t===undefined)map.mark(START[0]+top.d);
  // road: the ride the person is on, the same one until Nico is beaten there. it is kept too, with the number its cars come from
  let road=top.r||(top.t?2:1),salt=Q.has('slow')?0:top.s??=Math.random()*1e5|0;if(top.t)downs=1;
  // his time belongs to the road: found when the road comes up, kept until he is beaten there
  const meet=()=>{top.g=goalFor(road>1?top.t:undefined);top.l=0;top.r=road};if(!(top.r===road&&top.g))meet();const begin=()=>{fork?.reset(salt+road*7);asked=0;g.ride=mine||demos<2?road:demos;g.salt=salt;g.goal=mine?goalOf(top.g,top.l):undefined;g.reset(...START);if(mine)g.ease()};
  let own=null;   // what the person's own keys ask for right now
  // the road forks (fork.js): whoever of the two gets there first chooses, the other one has to follow. each way has its own best time, and a time of its own for Nico
  let asked=0;const arms=()=>{const o=fork.ready&&fork.other,A=o&&fork.of(o);map.lay(g.path,o?{path:fork.line(o),a:A.AT,b:A.AT+260}:null);if(top.d&&top.t===undefined)map.mark(START[0]+top.d)},
    change=(path,F)=>{const m=g.mate;g.over(path,F);m.r.over(path,F);const was=g.traffic.cars;g.plan();const cars=g.traffic.cars;g.traffic.cars=was;g.traffic.over(path,cars,F);m.r.rocks=g.rocks;m.r.cones=g.cones},
    ask=()=>{const q=fork.soon;if(!q||asked&&(!fork.first||q===asked)||fork.of(RUN).AT-q.way>190)return;if(!asked)arms();asked=q;const o=fork.of(fork.other),h=fork.of(RUN);if(mine)q===g?pop('The road forks',`${h.NAME}: ${h.SAY}\n${o.NAME}: ${o.SAY}`,4200,1):pop('The road forks','Nico is first and chooses the way',3000,1)},
    chosen=r=>{if(BEST!==keyOf(r.name)){BEST=keyOf(r.name);top=kept();top.s??=salt;road=top.r||(top.t?2:1);if(!(top.r===road&&top.g))meet();if(mine)g.goal=goalOf(top.g,top.l);showBest()}arms();asked=0;
      // whoever was past the fork on the other road is set back to it, and the picture opens out of white there
      const m=g.mate,back=fork.sent.includes(g);if(fork.sent.includes(m.r)){m.since=9;m.by=m.o=0;m.past=[]}if(back){fade=1;fadeTo=0;hurry=false;cut()}
      if(mine)pop(`To ${fork.of(r).NAME}`,fork.by===g?'your choice, Nico has to follow':`Nico chose: ${fork.of(r).SAY}`+(back?'\nyou are back at the fork':''),3000,1)};
  let ended=0,won=false;const panel={e:$('end'),shown:false};   // ended: seconds since the line
  // whether he was beaten and by how much, then the time, the points and one thing to tell others: the closest pass, or the top speed if no car came close
  const finish=()=>{const t=g.done.t,m=g.mate,first=!m||m.gap<0,lead=m?Math.abs(m.gap)/Math.max(first?m.r.v:g.v,8):0,sum=Math.round(g.slides)+g.passes+timeWorth(t)+(m&&first?500:0)+(RUN.extra?.(g)||[0])[0],rec=mine&&whole,oldT=top.t,oldP=top.p,newT=rec&&!(oldT<=t),newP=rec&&!(oldP>=sum),cm=Math.max(1,Math.round(g.close*100));ended=1e-6;won=!!m&&first;g.score=sum;
    if(rec){if(newT)top.t=t;if(newP)top.p=sum;delete top.d;if(first){road++;next=true;meet()}else top.l++;keep();map.mark(0)}
    const put=(k,v,w,best)=>{$(k).textContent=v;$(k+'_').textContent=w;$(k+'_').classList.toggle('new',!!best)};$('e_who').textContent=!m?t.toFixed(1)+' s':first?'You beat Nico':'Nico wins';$('e_by').textContent=!m?'':`by ${lead<.1?Math.max(.01,lead).toFixed(2):lead.toFixed(1)} s`;
    put('e_t',`${t.toFixed(1)} s`,!rec||oldT===undefined?'time':newT?'your best time':`time, best ${oldT.toFixed(1)}`,newT&&oldT!==undefined);put('e_a',num(sum),!rec||oldP===undefined?'points':newP?'points, your most':`points, most ${num(oldP)}`,newP&&oldP!==undefined);
    if(cm<=60)put('e_b',`${cm} cm`,'closest pass');else put('e_b',`${Math.round(g.top*3.6)} km/h`,'top speed');$('e_do').textContent=first&&rec?'next ride':'same ride again';$('e_go').style.visibility=mine?'':'hidden';if(rec)listed(RUN.name,[{no:0,time:t,falls:g.falls,before:$('e_go')}])};
  // ---------- film a clip: C starts the ride over and records the live picture and sound at 1920 x 1080. C again, or the end of the road, stops it
  const saver=window.claude?.use?.('downloads');let dl=null;saver?.then?.(d=>dl=d,()=>{});const card=$('card');let prep=false,rolled=0;
  const filmed=()=>{filming=null;lit();if(!force)rate=best=pick();ladder.rest();cv.style.objectFit='';fit();cut()};
  const offer=(b,ext,sec)=>{window.CLIP=b;$('cardt').textContent=`Clip ready: ${sec.toFixed(0)} seconds, ${Math.round(b.size/1e6)} MB`;const btn=$('save');btn.textContent='Save';btn.disabled=false;card.hidden=false;
    btn.onclick=async()=>{const filename=`low-sun-${new Date().toISOString().slice(0,16).replace(/[-:T]/g,'')}.${ext}`;if(dl){btn.disabled=true;try{await dl.save({filename,data:b});card.hidden=true}catch(e){btn.disabled=false;btn.textContent=e?.code==='declined'?'Save':'Try again'}}else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);card.hidden=true}}};
  const film=async()=>{
    if(filming){filming.stop();return}if(testing||prep)return;snd.wake();
    filming={stop(){}};prep=true;lit();if(!force)rate=best=fits();fit();cv.style.objectFit='contain';g.reset(...START);cut();fade=fadeTo=0;lastNear=-9;fresh();
    card.hidden=false;$('cardt').textContent='Getting ready to film';$('save').disabled=true;$('save').textContent='Save';
    const au=snd.stream();let rec=null,old=null;try{rec=await clip(cv,1920,1080,au)}catch(e){}
    if(!rec){old=await recorder(au);if(!old){filmed();prep=false;$('cardt').textContent='This browser can\'t film';return}}
    // the frames just before the opening are drawn but not kept: the first one of the clip is already steady, and the encoder is up to speed
    const lead=rec?+(Q.get('lead')||24):8;g.reset(...START,lead/30);cut();for(let i=0;i<lead;i++){for(let k=0;k<2;k++)g.step(1/60,autopilot(g));if(i===lead-1)rec?.roll();frame(g.view(),1/30,g.time);rec?.grab(1/30);await D.queue.onSubmittedWorkDone()}g.events.length=0;
    if(rec)filming={grab:dt=>rec.grab(dt),async stop(){const sec=rec.seconds;filmed();$('cardt').textContent='Putting the clip together';$('save').disabled=true;card.hidden=false;try{offer(await rec.stop(),rec.ext,sec)}catch(e){$('cardt').textContent=`The clip did not work: ${e?.message||e}`}}};
    else{filming=old;old.start()}
    rolled=last=lastDraw=performance.now();prep=false;$('cardt').textContent='Filming. C stops it'};
  // for browsers without an encoder that pages can use: the recorder they do have
  const recorder=async au=>{if(typeof MediaRecorder==='undefined'||!cv.captureStream)return null;
    const type=['video/mp4;codecs=avc1.640033,mp4a.40.2','video/mp4;codecs=avc1.640033,opus','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),parts=[],opt={mimeType:type,videoBitsPerSecond:42e6,audioBitsPerSecond:192e3},st=cv.captureStream(60);if(au)for(const t of au.getAudioTracks())st.addTrack(t);
    // a new picture size and a starting encoder both stall for a moment: let that happen on a recording that is thrown away
    try{const dry=new MediaRecorder(st,opt);dry.start();for(let i=0;i<16;i++){frame(g.view(),1/60,g.time);await D.queue.onSubmittedWorkDone();await new Promise(requestAnimationFrame)}dry.stop()}catch(e){}
    const m=new MediaRecorder(st,opt);let t0=0;m.onstart=()=>{t0=performance.now()};m.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};m.onstop=()=>{filmed();for(const t of st.getVideoTracks())t.stop();offer(new Blob(parts,{type:type.split(';')[0]}),type.includes('mp4')?'mp4':'webm',(performance.now()-t0)/1000)};return{start:()=>m.start(1000),stop:()=>m.stop()}};
  $('shut').onclick=()=>{card.hidden=true};
  // ---------- speed test: times the same seven places at several picture sizes, as fast as the graphics card can go
  let testing=false;const test=async()=>{if(testing)return;testing=true;const box=$('fps');box.hidden=false;const places=RUN.TEST||RUN.PLACES,sizes=[.6,.75,.85,1],rows=[];const show=t=>box.textContent=['Speed test, 1920 x 1080 window, ms a frame',`drawn at  ${places.map(p=>(p+' m').padStart(6)).join('')}   worst  even rate`,...rows,t||''].join('\n');show('running');
    for(const k of sizes){setSize(1920,1080,k);cut();const ms=[];for(const s of places){g.reset(s,21);const go=async n=>{for(let i=0;i<n;i++){g.step(1/60,autopilot(g));frame(g.view(),1/60,g.time)}await D.queue.onSubmittedWorkDone()};await go(5);const t0=performance.now();await go(24);ms.push((performance.now()-t0)/24);show(`running ${Math.round(1920*k)} x ${Math.round(1080*k)}`)}
      const w=Math.max(...ms);rows.push(`${(Math.round(1920*k)+'x'+Math.round(1080*k)).padEnd(10)}${ms.map(x=>x.toFixed(1).padStart(6)).join('')}  ${w.toFixed(1).padStart(5)}   ${w<15.8?60:w<32?30:'under 30'}   ${stats.parts.map(x=>x.toFixed(1)).join(' ')}`)}
    show('done. columns at the end: rider, rider shadow, scene, steadying, blur, final');window.SPEED=rows;fit();g.reset(...START);cut();last=lastDraw=performance.now();testing=false;tested=true};
  // what each part costs, only when the page was opened with #cost
  const costs=async()=>{if(testing)return;testing=true;const box=$('fps');box.hidden=false;await lab.run({g,frame,stats,D,setSize,cut,autopilot,show:t=>box.textContent=t});fit();g.reset(...START);cut();last=lastDraw=performance.now();testing=false;tested=true};
  let tested=false,wakes=0;
  // ---------- pacing: every picture is shown for the same number of screen refreshes. 60 a second when the slowest place allows it, else 40 on a 120 Hz screen, else 30
  let slideAt=-1e9,last=0,times=[],rate=force||60,best=0,slow=0,tries=0,shown=0,ema=0,lastDraw=0;const seen=[];let log=[],work=0,parts='';const RIDES=window.RIDES=[];   // log: place on the road, time since the last picture, how much of it was this script
  const rates=()=>filming?[60,30]:period<.0105?[60,40,30]:[60,30],fits=()=>rates().find(r=>cost<(r===60?filming?12.5:15.4:r===40?18.5:1e9));   // what the warm-up measures wavers by a few milliseconds from one loading to the next. close calls go to 30, or the ride would feel different each time
  // the pace that is asked for, as far as the screen shows so many. halved: not even the lowest rung was enough for it
  let halved=0;const pick=()=>filming||!aim?fits():halved||Math.min(aim,Math.max(30,Math.round(1/period)));
  // somebody has chosen, or the ride begins: the first rung that should be quick enough for it. from there on the ladder feels its way
  const settle=()=>{halved=0;if(!aim){rung(FIRST);({scale,cost,out}=plainly);if(LITE)scale=1;fit();cut()}else{const c=1e3/Math.min(aim,Math.round(1/period)),i=RUNGS.findIndex((q,i)=>i>=FIRST&&cost*q.cost/RUNGS[FIRST].cost<c*.9);ladder.to(i<0?RUNGS.length-1:i);rung(ladder.at)}if(!force)rate=best=pick();slow=tries=0},
    wish=n=>{aim=n;try{localStorage.setItem(AIM,n)}catch(e){}settle();shows()};
  // the same choice in the pause
  const H=document.createElement('div');H.className='h_aim';H.setAttribute('role','radiogroup');H.setAttribute('aria-label','Frames a second');H.append(Object.assign(document.createElement('p'),{innerHTML:'Frames a second<span class="kb"> &nbsp;<kbd>Q</kbd></span>'}));for(const n of AIMS){const b=document.createElement('button');b.type='button';b.textContent=n||'Off';b.value=n;b.setAttribute('role','radio');b.onclick=()=>{wish(n);b.blur()};H.append(b)}
  // how many there really are, small in the corner, for whoever wants to see it: a button in the pause. F shows everything there is to know
  const SHOW='low-sun-show-fps',meter=document.createElement('div');meter.id='rate';document.body.append(meter);let showing=Q.get('showfps')==='1';try{showing||=localStorage.getItem(SHOW)==='1'}catch(e){}
  const tell=H.appendChild(document.createElement('button'));tell.type='button';tell.className='h_show';tell.textContent='Show FPS';tell.onclick=()=>{showing=!showing;try{localStorage.setItem(SHOW,showing?1:0)}catch(e){}tell.blur();shows();metered()};
  const metered=()=>{meter.hidden=!showing||!$('fps').hidden;if(meter.hidden)return;let n=0,s=0;for(let i=seen.length;i-->0&&s<1;n++)s+=seen[i];const f=s?n/s:0;meter.textContent=`${f.toFixed(0)} fps`+(aim?` of ${rate}, effects ${RUNGS.length-ladder.at}/${RUNGS.length}`:'');meter.classList.toggle('low',f<rate*.9)};
  const says=H.appendChild(document.createElement('p'));$('hold').append(H);
  const shows=()=>{for(const b of H.querySelectorAll('[role=radio]'))b.setAttribute('aria-checked',+b.value===aim);tell.setAttribute('aria-pressed',showing);says.textContent=!aim?'Fixed quality':rate<aim?`Effects come and go. ${rate} is what works here`:'Effects come and go to hold it'};
  // after a ride from top to bottom at 30: 19 of 20 pictures done by the graphics card in 20 ms, and the script quick enough, is room for 40
  let load=[],risen=false;const rise=()=>{const l=load;load=[];if(force||aim||filming||risen||rate!==30||period>=.0105||l.length<700)return;l.sort((a,b)=>a-b);if(l[0]>0&&l[Math.floor(l.length*.95)]<20){risen=true;rate=best=40;slow=0;tries=9}}
  const pace=now=>{const d=(now-last)/1000;last=now;if(d>0&&d<.1){times.push(d);if(times.length>40)times.shift();if(times.length>12){const a=[...times].sort((x,y)=>x-y);period=a[a.length>>2];if(!best&&!force&&times.length>20){if(aim)settle();else best=rate=fits();shows()}}}return d};
  // the first second and a half is drawn behind the loading text, at the real pace, so that the graphics card is up to speed. then the ride opens out of white
  let live=Q.has('slow'),born=0,demos=1;const open=()=>{LOAD.push(['done',performance.now()/1e3]);live=true;fork?.load();begin();g.events.length=0;cut();fresh();lastNear=-9;slow=0;seen.length=0;fade=1;fadeTo=0;say('');if(!mine)$('tip').classList.remove('off');if(start.picked)snd.wake()};g.reset(...START);cut();if(live)open();
  // at most three pictures are under way at once, which only acts when the graphics card is really jammed. two cost a frame a second on the M1 Pro and cured no long picture. RIDE.line=0 takes the limit away
  let line=0;let LINE=+(Q.get('line')??3)||99;
  const loop=now=>{requestAnimationFrame(loop);pace(now);poll();if(now-lastDraw<(1/rate-period*.5)*1000||line>=LINE)return;   // by the clock, not by counting refreshes: the browser leaves some out while the graphics card is busy
    const real=(now-lastDraw)/1000;lastDraw=now;show(now);glass.first(live&&!mine);if(!live&&(born+=Math.min(real,.5))>1.5)open();if(real>.25&&!Q.has('slow')||paused||testing||prep||document.hidden){return}
    const dt=filming&&now-rolled<1200?1/rate:Math.min(1,Math.max(1,Math.round(real/period))*period);ema+=(real-ema)*.05;if(live){log.push([g.s,real*1e3,work,parts,stats.gpu,stats.parts,now-told[1]<250?told[0]:'']);load.push(stats.gpu)}const begun=performance.now();seen.push(real);if(seen.length>120)seen.shift();
    if(!force&&best&&(filming||!aim)){const l=rates();if(rate>30){slow=real>1/rate+period*.6?slow+1:Math.max(0,slow-.12);if(slow>14){rate=l[Math.min(l.length-1,l.indexOf(rate)+1)]||30;slow=0}}}
    // effects go or come back, one rung. not in a clip, which is always drawn alike, nor behind the loading text
    if(aim&&best&&live&&!filming&&!force){const d=ladder.tick(real,rate,period);if(d==='rate'){if(rate>30){halved=rate>60?60:30;rate=best=halved;ladder.to(FIRST);rung(ladder.at)}}else if(d)rung(ladder.at)}
    const calm=ended?1-(RUN.CALM??.76)*sst(0,.35,ended)*(1-sst(.7,1.9,ended)):1,n=Math.max(1,Math.ceil(dt*120-.01)),h=dt/n*calm;if(ended)ended+=dt;for(let i=0;i<n;i++){const a=mine?input(h):null;own=a;if(a&&rides&&g.guided&&(a.slide||Math.abs(a.steer)>.3))g.mine=true;g.own=!!a;g.step(h,!a?autopilot(g):g.guided?guide(a):a);const r=fork?.step([g,g.mate.r],change);if(r)chosen(r)}if(fork)ask();   // who has ridden before is in charge as soon as they steer
    for(const[what,q,pts]of g.events.splice(0)){if(RUN.say?.(what,q,{g,snd,pop,mine,live},pts))continue;if(what==='fork'){fade=1;fadeTo=0;hurry=false;cut();pop('The road forks','Nico chooses the way\nyou are back at the fork',3000,1)}else if(what==='near'){const two=g.time-lastNear<.5;lastNear=g.time;pop(`+${g.near.pts}`,two?'Between them':'Close pass');if(g.near.gap<.8||q.wild)snd.honk(q)}else if(what==='mate'){if(mine)pop(`+${pts}`,'Past Nico',1300,1)}else if(what==='finish'){finish();if(mine){rides++;downs++}}else if(what==='clear'){if(mine)pop(`+${pts}`,q==='works'?'Through the roadworks':'Past the rocks')}else if(what==='stone'){if(live)snd.stone(q,g)}else if(what==='birds'){if(live)snd.birds()}else if(what==='cone'){if(live)snd.cone()}else if(what==='bump'){if(live)snd.bump(q,pts,g.mate.r.u<g.u?-1:1)}else if(what==='push'){if(live)snd.kick(pts,g.goofy?-1:1)}else if(what==='draft'){if(mine&&!g.done&&(wakes=(wakes||0)+1)<4)pop('Slipstream','less wind behind Nico: pull out and pass',1500,1)}else if(what==='wild'){if(live)snd.honk(q,1);if(mine)pop('Watch out','car on your side',1100,1)}else if(what==='jab'){if(live)snd.jab(q,pts);shown_=true;if(mine&&q==='down')pop('Nico down','',1500,1)}else if(what==='lane'){if(mine)pop('Shortcut',RUN.CUT.NAME||'',1500,1)}else if(what==='knock'){if(live&&!g.crash)snd.pebble(clamp(q*.85,.2,1))}else{if(!live)continue;snd.crash(g.fall);hurry=false;const far=Math.min(g.s,FINISH)-START[0];if(mine&&whole&&top.t===undefined&&!(top.d>=far)){top.d=far;keep();map.mark(START[0]+far)}
        // what he fell over. until the first ride to the end, a fall off the road says what to do about it
        const why=mine&&!downs&&{fast:'too fast for the bend, hold space sooner',cut:'too tight on the inside'}[g.why]||(g.fall.by?'into a car':g.fall.rock?'into a rock':g.fall.mate?'into Nico':'off the road');
        pop('Crashed',why+(mine&&rides<4?glass.on?'\ntap: get up':'\nspace: get up, R: start over':''),mine&&rides<4?2600:1900,2);if(mine)rides++}}
    // a fall is watched until the body lies still, or until it has gone far down the bank. a key held all the while shortens it, one pressed during the fall ends it
    if(g.crash>(hurry?.8:mine&&down.size?2.4:g.gone?2.2:4.6)||g.fall?.still>.5)fadeTo=fadeTo||1;
    if(mine&&!downs&&!slid&&!g.crash){if(own.slide&&g.slideW>.5&&!g.guided)slid=true;else if(past(RUN.TIPS[1]))pop('Hold space','to slide through the bend')}
    if(mine&&!downs&&!tucked&&!g.crash){if(glass.on?glass.stand:own.tuck&&g.tuck>.6&&!g.guided)tucked=true;else if(past(RUN.TIPS[0]))glass.on?pop('Hold Stand','to keep your grip in the bends'):pop('Hold up','to tuck and go faster')}
    // slow: how to get going again
    // the first time Nico is within reach: what one can do about him
    if(mine&&!shown_&&!g.crash&&!ended&&!g.guided&&g.time>4&&g.foe&&Math.abs(g.mate.gap)<3&&Math.abs(g.mate.r.u-g.u)<2.6){shown_=true;pop(glass.on?'Press Punch':`Press ${strikes()}`,'to punch Nico',1800,1)}
    if(mine&&told_<2&&!g.crash&&!ended&&g.time>2&&g.v<7.5&&!g.guided&&!own.tuck&&!own.slide&&now-toldAt>9e3){told_++;toldAt=now;pop(glass.on?'Let go of Stand':'Hold up','to push with your foot',1700,1)}
    // both hairpins, for whoever has not come down yet, until they are round them, and is too fast for them
    if(mine&&!downs)for(const b of bends){if(g.crash){if(g.s>b.at&&g.s<b.end)b.new=true}else if(g.s>b.end){if(seenAt<=b.end&&!fadeTo)b.new=false}else if(b.new&&past(b.at)&&g.v>b.v)pop('Sharp bend','hold space early to slow down',1700,1)}
    seenAt=g.s;
    if(ended){if(!panel.shown&&ended>.35){panel.shown=true;panel.e.classList.remove('off');document.body.classList.add('over')}
      if(filming?.grab||filming?.stop&&!prep){if(ended>11)filming.stop()}else if(!mine&&ended>12)fadeTo=1}
    fade+=(fadeTo-fade)*(1-Math.exp(-dt*(fadeTo?g.crash||ended?11:5:rides?4.5:2.6)));if(fadeTo&&fade>.97&&!anew&&mine&&g.crash&&!ended&&!filming){g.getUp();cut();fadeTo=0;hurry=false}else if(fadeTo&&fade>.97){anew=false;demos++;begin();cut();fadeTo=0;lastNear=-9;fresh();RIDES.push(log);log=[];rise();if(rate<best&&tries<3){rate=best;tries++;slow=0}}veil.style.opacity=fade<.004?0:fade;
    let view=g.view();if(mine&&!g.done)view=eyes.turn(view,was?.lx||0,was?.ly||0,dt);view.slow=calm;const ridden=performance.now()-begun;frame(view,dt,g.time);line++;{const done=()=>{line--};D.queue.onSubmittedWorkDone().then(done,done)}filming?.grab?.(dt);snd.set(g.heard,dt,calm);if(!g.crash&&!ended)map.set(g);work=performance.now()-begun;const sp=stats.split;parts=work>30&&sp?` (ride ${ridden.toFixed(0)}, body ${sp[0].toFixed(0)}, shadows ${sp[1].toFixed(0)}, picture ${sp[2].toFixed(0)}, sending ${sp[3].toFixed(0)}, sound ${(work-ridden-sp[0]-sp[1]-sp[2]-sp[3]).toFixed(0)})`:'';
    if(++shown%3===0&&mine&&!g.crash&&!ended)$('clock').firstChild.textContent=Math.max(0,g.time).toFixed(1);
    if(shown%3===0)RUN.hud?.(g,{mine,ended,map,snd,slow:calm});
    if(shown%15===0)metered();
    if(shown%6===0){$('lee').classList.toggle('on',mine&&!ended&&!g.crash&&g.draft>.3);$('mph').textContent=Math.round(g.heard.v*3.6);$('pts').textContent=num(g.score);{const n=g.crash||ended?0:g.chain,x=$('x');x.textContent=n>1?`x${n}`:'';x.style.opacity=n>1?clamp((4.5-(g.time-g.chainT))/1.2,.25,1):0}
      // while he slides it counts up. what it came to stays for a second and a bit after the board is straight again
      const on=g.slideRun>0,run=on?[g.slideRun,g.runPts]:g.lastRun;if(on)slideAt=now;$('sl').style.opacity=run&&run[0]>3&&now-slideAt<1300?1:0;$('sl').classList.toggle('sum',!on);if(run)$('slm').textContent=`${run[0].toFixed(0)} m`+(run[1]>=10?`  +${num(run[1])}`:'');
      if(!$('fps').hidden&&!tested){const a=[...seen].sort((x,y)=>x-y);$('fps').textContent=`${(1/ema).toFixed(0)} fps, aiming for ${rate} on a ${(1/period).toFixed(0)} Hz screen\ndrawn ${size().slice(0,2).join(' x ')}, shown ${size().slice(2).join(' x ')}${light(hdr&&!filming)?', HDR':''}\n${aim?`effects: rung ${ladder.at+1} of ${RUNGS.length}, ${aim} asked for`:'effects fixed'}\nslowest 1 in 20: ${(a[Math.floor(a.length*.95)]*1000).toFixed(1)} ms\ngraphics card: ${stats.gpu.toFixed(1)} ms\n${stats.parts.map(x=>x.toFixed(1)).join(' ')}\n${Math.round(stats.tris/1000)}k triangles, ${Math.round(scale*100)}% size\nwarm-up ${cost.toFixed(1)} ms\nloading: ${LOAD.map(([t,s],i)=>LOAD[i+1]?`${t} ${(LOAD[i+1][1]-s).toFixed(1)} s`:'').filter(Boolean).join(', ')}, in all ${LOAD.at(-1)[1].toFixed(1)} s\nlongest waits: ${[...log].sort((x,y)=>y[1]-x[1]).slice(0,4).map(x=>`${x[1].toFixed(0)} ms at ${x[0].toFixed(0)} m, script ${x[2].toFixed(0)}${x[3]||''}${x[6]?`, just after "${x[6]}"`:''}`).join('\n  ')}`}}};
  window.RIDE={g,glass,get level(){return ladder.at},get aim(){return aim},wish,rung(n){ladder.to(n);rung(ladder.at)},own:()=>own,fork,snd,stats,get line(){return LINE},set line(n){LINE=n||99},get log(){return log},get rate(){return rate},get seen(){return seen},
    // where a ride costs what: for each 100 m the usual time of the graphics card and of its six steps (rider, shade maps, scene, steadying, blur, final), in ms. n: which ride, the last one if left out
    where(n=RIDES.length-1){const l=RIDES[n]||log,mid=a=>a.sort((x,y)=>x-y)[a.length>>1]||0,o={};for(const q of l)if(q[4])(o[Math.floor(q[0]/100)]??=[]).push(q);return Object.entries(o).map(([k,a])=>`${k*100} m  ${mid(a.map(q=>q[4])).toFixed(1)}  =  ${a[0][5].map((_,i)=>mid(a.map(q=>q[5][i])).toFixed(1)).join('  ')}`).join('\n')},get cost(){return cost},set scale(v){scale=v;fit();cut()},go(s){g.reset(s,21);cut();fresh();whole=false},set mine(v){mine=v}};
  requestAnimationFrame(t=>{last=lastDraw=t;requestAnimationFrame(loop)});
}
