// Two to four people at one screen: each has a part of it, a gamepad or a share of the keyboard, and rides against the others instead of Nico. The riding itself is in race.js.
import {Race} from './race.js';
import {autopilot,Glance,START} from './game.js';
import {Sound} from './sound.js';
import {RUN,FINISH} from './world.js';
import {RoadMap} from './map.js';import {pads,one,label} from './pad.js';
import {back,ROADS} from './roads.js';import {start} from './start.js';import LINES from './lines.js';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// the keyboard, for whoever has no gamepad. one alone has all of it, two have a side each, a third the middle and a fourth the block of numbers
const LEFT={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'s',ShiftLeft:'s',KeyE:'h'},RIGHT={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'s',ShiftRight:'s',Enter:'h'},ALL={...LEFT,...RIGHT,Space:'s'},MIDDLE={KeyJ:'l',KeyL:'r',KeyI:'u',KeyK:'s',KeyO:'h'},BLOCK={Numpad4:'l',Numpad6:'r',Numpad8:'u',Numpad5:'s',Numpad2:'s',Numpad9:'h',Digit4:'l',Digit6:'r',Digit8:'u',Digit5:'s',Digit9:'h'};
const KEYS=[[LEFT,['A','D','W','S','E']],[RIGHT,['←','→','↑','↓','enter']],[MIDDLE,['J','L','I','K','O']],[BLOCK,['4','6','8','5','9']]],ONE=[ALL,['←','→','↑','space','E']];
const kbd=t=>`<kbd>${t}</kbd>`,how=(l,r,u,s,h)=>`${l}${r?' '+r:''} steer &nbsp; ${u} tuck &nbsp; ${s} slide &nbsp; ${h} punch`;
// each player's colour, on the small maps and over the riders' heads
export const TINT=['#ffcf6b','#8fe3a4','#7cc4ff','#ff9fc0'],ORD=['1st','2nd','3rd','4th'],WORD=['You win','Second','Third','Fourth'];

export async function duo({people,frame,stats,D,cv,say,Q,setSize,cut,light,bright}){
  const N=clamp(people||2,2,4),many=N>2;document.body.classList.add('two');const race=new Race(undefined,N),{all}=race,P=all.map((q,i)=>({q,i,name:`player ${i+1}`,was:null,steer:0,x:0,slide:false,tuck:false,down:new Set(),fade:1,to:0,hurry:false,word:0,snd:new Sound(many?.62:1),eyes:new Glance(),place:''}));
  // ---------- everybody's part of the screen
  const part=p=>{const e=document.createElement('section');e.className='half';e.style.setProperty('--me',many?TINT[p.i]:'#fff');e.innerHTML='<div class="d_tags"></div><div class="d_place hud"><b></b><i></i><span></span></div><div class="map hud"></div><div class="d_mph hud"><b>0</b><small>km/h</small><em class="lee">slipstream</em></div><div class="d_tip hud"></div><div class="d_veil"></div><div class="d_pop hud"><b></b><span></span></div><div class="d_end off"><b></b><span></span></div>';document.body.append(e);
    const f=s=>e.querySelector(s),others=P.filter(o=>o!==p);if(many)f('.d_place i').textContent=`Player ${p.i+1}`;Object.assign(p,{e,pl:f('.d_place b'),tm:f('.d_place span'),mph:f('.d_mph b'),lee:f('.lee'),tip:f('.d_tip'),veil:f('.d_veil'),popE:f('.d_pop'),end:f('.d_end'),map:new RoadMap(f('.map'),race.path,others.map(o=>many?TINT[o.i]:null)),
      // over the heads of the others: who that is
      tags:many?others.map(o=>{const t=document.createElement('u');t.innerHTML=`<b>${o.i+1}</b>`;t.style.setProperty('--c',TINT[o.i]);f('.d_tags').append(t);return{o,t}}):[]})};
  let split='';const area=1920*1080;let scale=+(Q.get('scale')||1);
  const fit=()=>{const w=innerWidth,h=innerHeight,q=devicePixelRatio||1,k=Math.min(q,Math.sqrt(area/(w*h))),o=Math.min(q,Math.sqrt(3.7e6/(w*h))),f=o>k*1.12?o:k;split=many?'four':w>h*1.15?'beside':'above';for(const c of['above','four'])document.body.classList.toggle(c,split===c);setSize(Math.max(320,Math.round(w*f)&~3),Math.max(180,Math.round(h*f)&~3),scale*k/f,split)};
  fit();P.forEach(part);P.forEach(p=>p.map.fit());const lit=()=>light(bright()&&Q.get('hdr')!=='0');lit();let sized=0;addEventListener('resize',()=>{clearTimeout(sized);sized=setTimeout(()=>{fit();cut()},180)});
  // three leave a quarter free: the whole road, where each of them is on it, and how far apart they are
  const board=N===3?(()=>{const l=LINES.find(l=>l.name===RUN.name),n=l.line.split(' ').map(Number),L=[];for(let i=0;i<n.length;i+=2)L.push([n[i],n[i+1]]);const R=L.slice(l.from,l.to+1),lo=[0,1].map(k=>Math.min(...R.map(p=>p[k]))),hi=[0,1].map(k=>Math.max(...R.map(p=>p[k]))),s=100/Math.max(hi[1]-lo[1],(hi[0]-lo[0])*.9),X=p=>[(p[0]-lo[0])*s,(p[1]-lo[1])*s],W=(hi[0]-lo[0])*s,H=(hi[1]-lo[1])*s,e=document.createElement('section');e.className='half d_board';
    e.innerHTML=`<svg viewBox="-6 -6 ${(W+12).toFixed(1)} ${(H+12).toFixed(1)}" aria-hidden="true"><polyline points="${R.map(p=>X(p).map(v=>v.toFixed(1)).join()).join(' ')}"/>${P.map(p=>`<circle r="3.4" fill="${TINT[p.i]}"/>`).join('')}</svg><div><b>${ROADS.find(r=>r.name===RUN.name).title}</b><ol>${P.map(()=>'<li><i></i><span></span></li>').join('')}</ol></div>`;document.body.append(e);
    const dots=[...e.querySelectorAll('circle')],rows=[...e.querySelectorAll('li')],at=way=>{const f=clamp((way-START[0])/(FINISH-START[0]),0,1)*(R.length-1),i=Math.min(R.length-2,f|0),a=X(R[i]),b=X(R[i+1]);return[a[0]+(b[0]-a[0])*(f-i),a[1]+(b[1]-a[1])*(f-i)]};
    return{set(order){const lead=order[0];order.forEach((q,i)=>{const[r,t]=rows[i].children;r.textContent=`Player ${q.no+1}`;r.style.color=TINT[q.no];t.textContent=q.done?`${q.done.t.toFixed(1)} s`:i?`−${Math.round(lead.way-q.way)} m`.replace('−0','0'):`${((FINISH-q.way)/1000).toFixed(1)} km to go`});all.forEach((q,i)=>{const[x,y]=at(q.way);dots[i].setAttribute('cx',x.toFixed(2));dots[i].setAttribute('cy',y.toFixed(2))})}}})():null;
  const draw=(dt,t)=>{const v=race.views();frame(v[0],dt,t,v)};
  // ---------- draw some places behind the loading text, and find the size at which this graphics card keeps up
  say('Warming up');LOAD.push(['Warming up',performance.now()/1e3]);const warm=+(Q.get('warm')??(many?2:4)),go=async n=>{for(let i=0;i<n;i++){race.step(1/60);draw(1/60,race.a.time)}await D.queue.onSubmittedWorkDone()},put=s=>{all.forEach((q,i)=>q.reset(s+i*6,18,i%2?.6:-.6));cut()};
  let cost=0;const measure=async()=>{let m=0;for(const s of(RUN.SURVEY||RUN.PLACES).filter((_,i)=>i%(many?3:2)===1)){put(s);await go(2);const t=performance.now();await go(many?4:5);m=Math.max(m,(performance.now()-t)/(many?4:5))}return m};
  if(warm){for(const s of RUN.PLACES){put(s);await go(2)}cost=await measure();for(let i=0;i<4&&cost>29&&scale>.5;i++){scale=Math.max(.5,scale*clamp(Math.sqrt(27/cost),.72,.94));fit();cost=await measure()}}
  let period=1/60;{const t=[];await Promise.race([(async()=>{while(t.length<16)t.push(await new Promise(requestAnimationFrame))})(),new Promise(f=>setTimeout(f,900))]);if(t.length>8)period=t.slice(1).map((x,i)=>x-t[i]).sort((x,y)=>x-y)[t.length>>2]/1000}
  let rate=+(Q.get('fps')||0)||(cost<14?60:30);
  // ---------- who steers with what
  let count=-1,paused=false,over=0,live=false,late=0;const wake=()=>P.forEach(p=>p.snd.wake());
  const share=()=>{const n=Math.min(N,pads());if(n===count)return;const less=n<count;count=n;P.forEach((p,i)=>{p.down.clear();p.was=null;p.pad=i<n?i:-1;const[keys,names]=N-n===1?ONE:KEYS[Math.max(0,i-n)];p.keys=p.pad>=0?{}:keys;p.tip.innerHTML=p.pad>=0?how(kbd('stick'),'',kbd('stick up'),kbd(label()),kbd(label(3))):how(...names.map(kbd))});if(less&&live)hold(true)};   // a gamepad that drops out holds the race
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
  // ---------- words in the middle of somebody's part
  const pop=(p,x,y='',ms=1300)=>{p.popE.firstChild.textContent=x;p.popE.lastChild.textContent=y;p.popE.classList.remove('go');p.popE.offsetWidth;p.popE.style.setProperty('--ms',ms+'ms');p.popE.classList.add('go')};
  const begin=()=>{race.reset();over=late=0;fresh=false;cut();for(const p of P){p.end.classList.add('off');p.hurry=false;p.to=0;p.fade=1;p.steer=0;p.waits='';p.tip.classList.remove('off');count=-1;pop(p,`Player ${p.i+1}`,'first one down wins',2200)}document.body.classList.remove('over')};
  const result=()=>{const order=race.order,w=order[0];order.forEach((q,i)=>{const p=P[q.no],by=Math.abs((i?q:order[1]).done?.t-w.done.t),far=q.done?`${q.done.t.toFixed(1)} s`+(by>=0?`, ${i?'behind':'ahead'} by ${by<.1?Math.max(.01,by).toFixed(2):by.toFixed(1)} s`:''):`${((FINISH-q.way)/1000).toFixed(1)} km short of the finish`;p.end.firstChild.textContent=WORD[i];p.end.lastChild.textContent=far+(q.falls?`, ${q.falls} fall${q.falls>1?'s':''}`:'');p.end.classList.remove('off')});document.body.classList.add('over')};
  const alone=q=>Object.create(q,{mate:{value:null}});   // for the ears: each part has the sound of its own rider
  // where the others are in his picture: the way there, seen from his camera. the same lens as in main.js (frame)
  const names=(p,v,V)=>{if(!p.tags.length)return;const{c,R,U,F,fov}=v.c,w=p.e.clientWidth,h=p.e.clientHeight,k=w/2/(Math.tan(fov*Math.PI/360)*.85);for(const{o,t}of p.tags){const r=V[o.i],B=r.fall?.P,H=B?[B[0],B[1],B[2]+.75]:r.head?[r.head[0],r.head[1],r.head[2]+.42]:r.r.P.map((x,i)=>x+r.r.up[i]*2.12),d=H.map((x,i)=>x-c[i]),z=dot(d,F),on=z>1.2&&z<120;t.style.opacity=on&&!race.over?clamp((120-z)/45,0,1):0;if(on)t.style.transform=`translate(${(w/2+dot(d,R)/z*k).toFixed(1)}px,${(h/2-dot(d,U)/z*k).toFixed(1)}px)`}};
  // ---------- the ride
  let last=performance.now(),lastDraw=0,ema=0,slow=0,less=0,line=0;const loop=now=>{requestAnimationFrame(loop);last=now;poll();if(now-lastDraw<(1/rate-period*.5)*1000||line>=(many?2:3))return;const real=(now-lastDraw)/1000;lastDraw=now;if(paused||document.hidden||real>.5&&!Q.has('slow'))return;
    const dt=Math.min(.1,Math.max(1,Math.round(real/period))*period),n=Math.max(1,Math.ceil(dt*120-.01));ema+=(real-ema)*.05;
    // too much for this graphics card after all: a little smaller, three times at most
    slow=real>1/rate+period*.6?slow+1:Math.max(0,slow-.12);if(slow>16&&live){slow=0;if(rate>30)rate=30;else if(less<3&&scale>.5){less++;scale=Math.max(.5,scale*.87);fit();cut()}}
    for(let i=0;i<n;i++)race.step(dt/n,...P.map(p=>input(p,dt/n)));
    for(const p of P){const q=p.q;for(const[what,x,k,r]of q.events.splice(0)){if(what==='near'){pop(p,'Close pass');if(q.near.gap<.8||x.wild)p.snd.honk(x)}else if(what==='bump')p.snd.bump(x,k,r.u<q.u?-1:1);else if(what==='push')p.snd.kick(k,q.goofy?-1:1);else if(what==='draft'){if((p.wakes=(p.wakes||0)+1)<4)pop(p,'Slipstream','pull out and pass',1300)}else if(what==='wild'){p.snd.honk(x,1);pop(p,'Watch out','car on your side',1100)}else if(what==='jab'){p.snd.jab(x,k);if(x==='down')pop(p,'Knocked down',P[r.no].name,1500)}else if(what==='lane')pop(p,'Shortcut',RUN.CUT.NAME||'',1500);else if(what==='knock'){if(!q.crash)p.snd.pebble(clamp(x*.85,.2,1))}else if(what==='finish')p.home=1;else if(what==='crash'){p.snd.crash(q.fall);p.hurry=false;const o=q.fall.from&&P[q.fall.from.no].name;pop(p,'Crashed',(q.fall.by?'into a car':q.fall.jab?`punched by ${o}`:q.fall.mate?many&&o?`into ${o}`:'into each other':'off the road')+(p.pad>=0?`\n${label()}: get up`:''),2000)}}
      if(p.home&&q.place){p.home=0;if(q.place===1)pop(p,'First down','',2600);else if(many&&!race.over)pop(p,ORD[q.place-1],'',2600)}
      if(!fresh&&q.crash&&(q.crash>(p.hurry?.8:q.gone?2.2:4.6)||q.fall?.still>.5))p.to=1;
      p.fade+=(p.to-p.fade)*(1-Math.exp(-dt*(p.to?11:4.5)));if(p.to&&p.fade>.97&&!fresh){race.up(q);cut(p.i);p.to=0;p.hurry=false}p.veil.style.opacity=p.fade<.004?0:p.fade}
    if(fresh&&P.every(p=>p.fade>.97))begin();
    // of three or four one may have gone away: two minutes after the first one is down the race is over
    if(race.winner)late+=dt;if(race.over||many&&late>120){if(!over)result();over+=dt}
    const v=race.views().map((q,i)=>P[i].eyes.turn(q,P[i].was?.lx||0,P[i].was?.ly||0,dt));frame(v[0],dt,race.a.time,v);line++;{const done=()=>{line--};D.queue.onSubmittedWorkDone().then(done,done)}
    P.forEach(p=>{p.snd.set(alone(p.q),dt,1);names(p,v[p.i],v);if(!p.q.crash&&!p.q.done)p.map.set(p.q)});
    if(++shown%4===0){const order=race.order;order.forEach((q,i)=>{const p=P[q.no],pl=ORD[i],o=order[i?0:1],d=Math.abs(q.way-o.way);if(pl!==p.place)p.pl.textContent=p.place=pl;p.tm.textContent=(q.done?q.done.t:Math.max(0,q.time)).toFixed(1)+(d>3&&!q.done?`   ${i?'−':'+'}${Math.round(d)} m`:'');p.mph.textContent=Math.round(q.v*3.6);p.lee.classList.toggle('on',!q.crash&&!q.done&&q.draft>.3);
        if(many&&q.done&&!over){const l=all.filter(o=>!o.done).map(o=>o.no+1),t=`Waiting for player${l.length>1?'s':''} ${l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]}`;if(l.length&&t!==p.waits){p.waits=p.tip.textContent=t;p.tip.classList.remove('off')}}else if(q.time>9&&!q.falls)p.tip.classList.add('off')});board?.set(order)}
    if(!$('fps').hidden)$('fps').textContent=`${(1/ema).toFixed(0)} fps, aiming for ${rate}\n${Math.round(scale*100)}% size, warm-up ${cost.toFixed(1)} ms\n${Math.round(stats.tris/1000)}k triangles a picture`};
  let shown=0;begin();share();live=true;LOAD.push(['done',performance.now()/1e3]);say('');if(start.picked)wake();window.RIDE={race,P,get scale(){return scale},get over(){return over},hold,again};
  requestAnimationFrame(t=>{last=lastDraw=t;requestAnimationFrame(loop)})}
