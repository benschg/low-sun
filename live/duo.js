// Two people at one screen: each has half of it, a gamepad or a share of the keyboard, and rides against the other one instead of Nico. The riding itself is in race.js.
import {Race} from './race.js';
import {autopilot,Glance} from './game.js';
import {Sound} from './sound.js';
import {RUN} from './world.js';
import {RoadMap} from './map.js';import {pads,one,label} from './pad.js';
import {back} from './roads.js';import {start} from './start.js';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// the keyboard, for whoever has no gamepad. with one gamepad the first player has it, and all of the keys belong to the second
const LEFT={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'s',ShiftLeft:'s',KeyE:'h'},RIGHT={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'s',ShiftRight:'s',Enter:'h'},ALL={...LEFT,...RIGHT,Space:'s'};
const kbd=t=>`<kbd>${t}</kbd>`;

export async function duo({frame,stats,D,cv,say,Q,setSize,cut,light,bright}){
  document.body.classList.add('two');const race=new Race(),{a,b}=race,P=[a,b].map((q,i)=>({q,i,was:null,steer:0,x:0,slide:false,tuck:false,down:new Set(),fade:1,to:0,hurry:false,word:0,snd:new Sound(),eyes:new Glance(),place:''}));
  // ---------- the two halves
  const half=p=>{const e=document.createElement('section');e.className='half';e.innerHTML='<div class="d_place hud"><b></b><span></span></div><div class="map hud"></div><div class="d_mph hud"><b>0</b><small>km/h</small><em class="lee">slipstream</em></div><div class="d_tip hud"></div><div class="d_veil"></div><div class="d_pop hud"><b></b><span></span></div><div class="d_end off"><b></b><span></span></div>';document.body.append(e);
    const f=s=>e.querySelector(s);Object.assign(p,{e,pl:f('.d_place b'),tm:f('.d_place span'),mph:f('.d_mph b'),lee:f('.lee'),tip:f('.d_tip'),veil:f('.d_veil'),popE:f('.d_pop'),end:f('.d_end'),map:new RoadMap(f('.map'),race.path)})};
  let split='';const area=1920*1080;let scale=+(Q.get('scale')||1);
  const fit=()=>{const w=innerWidth,h=innerHeight,q=devicePixelRatio||1,k=Math.min(q,Math.sqrt(area/(w*h))),o=Math.min(q,Math.sqrt(3.7e6/(w*h))),f=o>k*1.12?o:k;split=w>h*1.15?'beside':'above';document.body.classList.toggle('above',split==='above');setSize(Math.max(320,Math.round(w*f)&~3),Math.max(180,Math.round(h*f)&~3),scale*k/f,split)};
  fit();P.forEach(half);P.forEach(p=>p.map.fit());const lit=()=>light(bright()&&Q.get('hdr')!=='0');lit();let sized=0;addEventListener('resize',()=>{clearTimeout(sized);sized=setTimeout(()=>{fit();cut()},180)});
  const draw=(dt,t)=>{const v=race.views();frame(v[0],dt,t,v)};
  // ---------- draw some places behind the loading text, and find the size at which this graphics card keeps up
  say('Warming up');LOAD.push(['Warming up',performance.now()/1e3]);const warm=+(Q.get('warm')??4),go=async n=>{for(let i=0;i<n;i++){race.step(1/60);draw(1/60,a.time)}await D.queue.onSubmittedWorkDone()},put=s=>{a.reset(s,18,-.6);b.reset(s+6,18,.6);cut()};
  let cost=0;const measure=async()=>{let m=0;for(const s of(RUN.SURVEY||RUN.PLACES).filter((_,i)=>i%2===1)){put(s);await go(2);const t=performance.now();await go(5);m=Math.max(m,(performance.now()-t)/5)}return m};
  if(warm){for(const s of RUN.PLACES){put(s);await go(2)}cost=await measure();for(let i=0;i<4&&cost>29&&scale>.5;i++){scale=Math.max(.5,scale*clamp(Math.sqrt(27/cost),.72,.94));fit();cost=await measure()}}
  let period=1/60;{const t=[];await Promise.race([(async()=>{while(t.length<16)t.push(await new Promise(requestAnimationFrame))})(),new Promise(f=>setTimeout(f,900))]);if(t.length>8)period=t.slice(1).map((x,i)=>x-t[i]).sort((x,y)=>x-y)[t.length>>2]/1000}
  let rate=+(Q.get('fps')||0)||(cost<14?60:30);
  // ---------- who steers with what
  let count=-1,paused=false,over=0,live=false;const wake=()=>P.forEach(p=>p.snd.wake());
  const share=()=>{const n=Math.min(2,pads());if(n===count)return;const less=n<count;count=n;for(const p of P){p.down.clear();p.was=null;p.pad=p.i<n?p.i:-1;p.keys=p.pad>=0?{}:n===1?ALL:p.i?RIGHT:LEFT;p.tip.innerHTML=p.pad>=0?`${kbd('stick')} steer &nbsp; up: tuck &nbsp; ${kbd(label())} slide &nbsp; ${kbd(label(3))} punch`:n===1?`${kbd('←')} ${kbd('→')} steer &nbsp; ${kbd('↑')} tuck &nbsp; ${kbd('space')} slide &nbsp; ${kbd('E')} punch`:p.i?`${kbd('←')} ${kbd('→')} steer &nbsp; ${kbd('↑')} tuck &nbsp; ${kbd('↓')} slide &nbsp; ${kbd('enter')} punch`:`${kbd('A')} ${kbd('D')} steer &nbsp; ${kbd('W')} tuck &nbsp; ${kbd('S')} slide &nbsp; ${kbd('E')} punch`}if(less&&live)hold(true)};   // a gamepad that drops out holds the race
  const hold=on=>{paused=on;$('hold').hidden=!on;P.forEach(p=>p.snd.rest(on))},leave=()=>back(RUN.name),again=()=>{if(paused)hold(false);for(const p of P)p.to=1;fresh=true};let fresh=false;
  for(const e of document.querySelectorAll('.leave'))e.onclick=leave;
  // the slide button also ends a fall sooner, lets a pause go on, and starts the next race
  const press=(p,k)=>{wake();if(paused){if(k==='s')hold(false);return}if(over>1.2){if(k==='s')again();return}if(k==='h'){p.jab=true;return}if(p.q.crash>.35&&(k==='s'||k==='u'))p.hurry=true};
  addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(paused&&!e.repeat&&!/^(KeyR|KeyN|KeyM|KeyH|KeyF|Enter)$/.test(e.code)){e.preventDefault();hold(false);return}for(const p of P){const k=p.keys?.[e.code];if(k){e.preventDefault();p.down.add(e.code);if(!e.repeat)press(p,k);if(k==='h'&&!paused&&!over)return}}if(e.repeat)return;
    if(e.code==='KeyP'||e.code==='Escape')hold(true);else if(e.code==='Space'){e.preventDefault();wake();if(paused)hold(false);else if(over>1.2)again()}else if(e.code==='KeyR'){if(paused||over)again()}else if(e.code==='KeyN'){if(paused||over)leave()}else if(e.code==='KeyM')P.forEach(p=>{p.snd.wake();p.snd.mute()});else if(e.code==='KeyH')document.body.classList.toggle('clean');else if(e.code==='KeyF')$('fps').hidden=!$('fps').hidden;else if(e.code==='Enter')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})});
  addEventListener('keyup',e=>P.forEach(p=>p.down.delete(e.code)));addEventListener('blur',()=>P.forEach(p=>p.down.clear()));document.addEventListener('visibilitychange',()=>P.forEach(p=>p.snd.leave(document.hidden)));
  const poll=()=>{share();for(const p of P){if(p.pad<0){const on=k=>[...p.down].some(c=>p.keys[c]===k);p.x=(on('r')?1:0)-(on('l')?1:0);p.slide=on('s');p.tuck=on('u');continue}
      const o=one(p.pad,p.was),w=p.was;if(!o)continue;p.was=o;p.x=o.x;p.slide=o.slide;p.tuck=o.tuck;const hit=k=>w&&o[k]&&!w[k];if(hit('pause')){wake();hold(!paused)}else if(hit('again')){if(paused||over)again()}else if(hit('leave')){if(paused||over)leave()}else if(hit('slide'))press(p,'s');else if(hit('tuck'))press(p,'u');if(hit('jab')&&!paused)press(p,'h')}};
  const input=(p,dt)=>{p.steer+=(p.x-p.steer)*(1-Math.exp(-dt*(p.x?9:14)));const h=!!p.jab;p.jab=false;return{steer:p.steer,slide:p.slide,tuck:p.tuck,hit:h}};
  // ---------- words in the middle of a half
  const pop=(p,x,y='',ms=1300)=>{p.popE.firstChild.textContent=x;p.popE.lastChild.textContent=y;p.popE.classList.remove('go');p.popE.offsetWidth;p.popE.style.setProperty('--ms',ms+'ms');p.popE.classList.add('go')};
  const begin=()=>{race.reset();over=0;fresh=false;cut();for(const p of P){p.end.classList.add('off');p.hurry=false;p.to=0;p.fade=1;p.steer=0;p.led=undefined;p.tip.classList.remove('off');pop(p,`Player ${p.i+1}`,'first one down wins',2200)}document.body.classList.remove('over')};
  const result=()=>{const w=race.winner,l=w.mate.r,by=Math.abs(l.done.t-w.done.t);for(const p of P){const won=p.q===w;p.end.firstChild.textContent=won?'You win':'Second';p.end.lastChild.textContent=`${p.q.done.t.toFixed(1)} s, ${won?'ahead':'behind'} by ${by<.1?by.toFixed(2):by.toFixed(1)} s`+(p.q.falls?`, ${p.q.falls} fall${p.q.falls>1?'s':''}`:'');p.end.classList.remove('off')}document.body.classList.add('over')};
  const alone=q=>Object.create(q,{mate:{value:null}});   // for the ears: each half has the sound of its own rider
  // ---------- the ride
  let last=performance.now(),lastDraw=0,ema=0,slow=0,less=0,line=0;const loop=now=>{requestAnimationFrame(loop);last=now;poll();if(now-lastDraw<(1/rate-period*.5)*1000||line>=3)return;const real=(now-lastDraw)/1000;lastDraw=now;if(paused||document.hidden||real>.5&&!Q.has('slow'))return;
    const dt=Math.min(.1,Math.max(1,Math.round(real/period))*period),n=Math.max(1,Math.ceil(dt*120-.01));ema+=(real-ema)*.05;
    // too much for this graphics card after all: a little smaller, three times at most
    slow=real>1/rate+period*.6?slow+1:Math.max(0,slow-.12);if(slow>16&&live){slow=0;if(rate>30)rate=30;else if(less<3&&scale>.5){less++;scale=Math.max(.5,scale*.87);fit();cut()}}
    for(let i=0;i<n;i++)race.step(dt/n,input(P[0],dt/n),input(P[1],dt/n));
    for(const p of P){const q=p.q,o=q.mate.r;for(const[what,x,k]of q.events.splice(0)){if(what==='near'){pop(p,'Close pass');if(q.near.gap<.8||x.wild)p.snd.honk(x)}else if(what==='bump')p.snd.bump(x,k,o.u<q.u?-1:1);else if(what==='push')p.snd.pebble(.3);else if(what==='draft'){if((p.wakes=(p.wakes||0)+1)<4)pop(p,'Slipstream','pull out and pass',1300)}else if(what==='wild'){p.snd.honk(x,1);pop(p,'Watch out','car on your side',1100)}else if(what==='jab'){p.snd.jab(x,k);if(x==='down')pop(p,'Knocked down',`player ${2-p.i}`,1500)}else if(what==='lane')pop(p,'Shortcut',RUN.CUT.NAME||'',1500);else if(what==='knock'){if(!q.crash)p.snd.pebble(clamp(x*.85,.2,1))}else if(what==='finish'){if(!o.done)pop(p,'First down','',2600)}else if(what==='crash'){p.snd.crash(q.fall);p.hurry=false;pop(p,'Crashed',(q.fall.by?'into a car':q.fall.jab?`punched by player ${2-p.i}`:q.fall.mate?'into each other':'off the road')+(p.pad>=0?`\n${label()}: get up`:''),2000)}}
      if(!fresh&&q.crash&&(q.crash>(p.hurry?.8:q.gone?2.2:4.6)||q.fall?.still>.5))p.to=1;
      p.fade+=(p.to-p.fade)*(1-Math.exp(-dt*(p.to?11:4.5)));if(p.to&&p.fade>.97&&!fresh){race.up(q);cut(p.i);p.to=0;p.hurry=false}p.veil.style.opacity=p.fade<.004?0:p.fade}
    if(fresh&&P.every(p=>p.fade>.97))begin();
    if(race.over){if(!over)result();over+=dt}
    const v=race.views().map((q,i)=>P[i].eyes.turn(q,P[i].was?.lx||0,P[i].was?.ly||0,dt));frame(v[0],dt,a.time,v);line++;{const done=()=>{line--};D.queue.onSubmittedWorkDone().then(done,done)}
    P.forEach(p=>{p.snd.set(alone(p.q),dt,1);if(!p.q.crash&&!p.q.done)p.map.set(p.q)});
    if(++shown%4===0)for(const p of P){const q=p.q,o=q.mate.r,first=q.done&&o.done?race.winner===q:q.done?!o.done:!o.done&&q.way>=o.way,pl=first?'1st':'2nd';if(pl!==p.place)p.pl.textContent=p.place=pl;const d=Math.abs(q.way-o.way);p.tm.textContent=(q.done?q.done.t:Math.max(0,q.time)).toFixed(1)+(d>3&&!q.done?`   ${first?'+':'−'}${Math.round(d)} m`:'');p.mph.textContent=Math.round(q.v*3.6);p.lee.classList.toggle('on',!q.crash&&!q.done&&q.draft>.3);if(q.time>9&&!q.falls)p.tip.classList.add('off')}
    if(!$('fps').hidden)$('fps').textContent=`${(1/ema).toFixed(0)} fps, aiming for ${rate}\n${Math.round(scale*100)}% size, warm-up ${cost.toFixed(1)} ms\n${Math.round(stats.tris/1000)}k triangles a half`};
  let shown=0;begin();share();live=true;LOAD.push(['done',performance.now()/1e3]);say('');if(start.picked)wake();window.RIDE={race,P,get scale(){return scale},get over(){return over},hold,again};
  requestAnimationFrame(t=>{last=lastDraw=t;requestAnimationFrame(loop)})}
