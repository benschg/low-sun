// The start screen, two pages. The first one shows the mountains: a picture of the one that is lit fills the window, and in the list each stands with its road drawn from the side, all to one scale. The second one (plan.js) shows the lit mountain as a model with its roads, and from there one rides. How many ride and what they wear is chosen on either page.
// What mountains and roads there are stands in mountains.js. A road can be ridden when roads.js has it and does not hide it; ?roads=all also shows those that are still being built
import {remember,best,rides,tooBig} from './roads.js';import {NAMES,lightsOf,lightOf} from './lights.js';
import {MOUNTAINS,points} from './mountains.js';
import {Plan,files,half,at_} from './plan.js';
import {read,pads as plugged} from './pad.js';import {wardrobe} from './wardrobe.js';import {whole} from './touch.js';import {rooms} from './net.js';import {MOST} from './bots.js';import {options} from './options.js';import './voice.js';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),NS='http://www.w3.org/2000/svg',Q=new URLSearchParams(location.search.slice(1)+'&'+location.hash.slice(1));
// what comes after the files have arrived, and how far along it is
const LATE={'Setting the road':.84,'Preparing the picture':.9,'Warming up':.95},FILES=.8;
// M: the mountains that are shown, each with its roads R, every one followed by its short rides, the number i of the one that is chosen, and its line from the side. at: the mountain that is lit. page: 'pick' or 'plan'. mode: 'pick' while somebody chooses, 'load' afterwards
let M=[],at=0,page='pick',mode='',pick=null,plan=null,views=[],rows=[];
const show=e=>e.hidden=false,hide=e=>e.hidden=true,can=r=>rides(r.name),here=()=>M[at],road=()=>here().R[here().i];

// ---------- the first page
// a mountain from the side: metres along, metres of height. roads that begin where the one before them ends make one line, else it is the first road alone
const whole_=R=>R.filter(r=>!r.of);   // the roads without their short rides (parts.js), which stand behind them in R
const from_side=R=>{const o=[];let x=0,e=null;for(const r of R){const P=points(r);if(e){const d=Math.hypot(P[0][0]-e[0],P[0][1]-e[1]);if(d>300)break;x+=d}P.forEach((p,i)=>o.push([x+i*r.step,p[2]]));x=o.at(-1)[0];e=P.at(-1)}return o};
const list=()=>{const W=150,H=44,most=Math.max(...M.map(q=>q.S.at(-1)[0])),deep=Math.max(...M.map(q=>q.deep));rows=M.map((q,i)=>{const b=document.createElement('button'),v=document.createElementNS(NS,'svg'),t=document.createElement('span'),n=Math.ceil(q.S.length/160),d='M'+q.S.filter((_,k,a)=>k%n===0||k===a.length-1).map(([x,z])=>`${(x/most*W).toFixed(1)} ${((q.S.top-z)/deep*H).toFixed(1)}`).join('L');
    b.type='button';b.setAttribute('role','radio');v.setAttribute('viewBox',`-4 -4 ${W+8} ${H+8}`);v.setAttribute('aria-hidden','true');for(const c of['edge','all']){const p=document.createElementNS(NS,'path');p.setAttribute('class',c);p.setAttribute('d',d);v.append(p)}t.textContent=q.m.title;b.append(v,t);b.onclick=()=>{if(mode==='pick')set(i)};return b});
  for(const[one,more,f]of[['Real mountain','Real mountains',q=>q.m.real],['Imagined','Imagined',q=>!q.m.real]]){const l=rows.filter((_,i)=>f(M[i]));if(!l.length)continue;const g=document.createElement('div'),h=document.createElement('h3');h.textContent=l.length>1?more:one;g.append(h,...l);$('s_side').append(g)}};
// the next picture comes up over the last one. if it is not there yet the last one goes all the same, so that no mountain stands under the name of another, and the new one comes up out of the dark
const look=v=>{const last=to=>views.forEach(o=>o.className=o.className==='on'?to:o.className==='off'?'off':''),go=()=>{if(views[at]!==v||v.className==='on')return;const first=views.every(o=>!o.className);last('was');if(first)v.style.transition='none';v.offsetWidth;v.className='on';v.offsetWidth;v.style.transition=''};
  if(v.complete&&v.naturalWidth)go();else{last('off');v.addEventListener('load',go,{once:true})}};
// how far down it goes: along all roads if one follows on the other, else as far as the one that falls the most
const sums=()=>{const{R:all,deep}=here(),R=whole_(all),short=all.length-R.length,r=road(),t=best(r.name),most=Math.max(...R.map(r=>r.down)),up=most>Math.round(deep)&&R.length>1;$('s_sums').replaceChildren(...[R.length>1?`${R.length} roads`:'one road',...short?[short>1?`${short} short rides`:'one short ride']:[],`${up?'up to ':''}${Math.round(Math.max(deep,most)).toLocaleString('en')} m down`,...t?[`your best${all.length>1?' on '+r.title:''} ${t.toFixed(1)} s`]:[]].map(x=>{const e=document.createElement('span');e.textContent=x;return e}))};
let soon=0;const set=i=>{at=i;const{m}=here();clearTimeout(soon);if(mode==='pick')soon=setTimeout(()=>mode==='pick'&&files(here().m),250);$('s_name').textContent=m.title;$('s_say').textContent=m.say;$('s_next').textContent=here().R.length>1?'Choose a ride':'See the road';sums();look(views[i]);rows.forEach((b,j)=>{b.setAttribute('aria-checked',j===i);b.tabIndex=j===i?0:-1})};
const step=d=>{if(page==='plan')return plan.step(d);const i=clamp(at+d,0,M.length-1);if(i===at)return;const had=$('s_side').contains(document.activeElement);set(i);if(had)rows[i].focus()};
// ---------- from one page to the other. players and style go along
const kit=()=>{const p=page==='plan';(p?$('p_kit'):$('s_kit')).append($('s_crew'),$('s_bots'),$('s_style'),$('s_opts'));(p?$('p_foot'):$('s_road')).insertBefore($('s_with'),p?$('p_kit'):$('s_go'))};
const ready=()=>{$('s_net').hidden=!rooms();$('s_net').disabled=$('s_ride').disabled=$('p_keys').firstElementChild.hidden=!can(road());lamps()};   // a road that is still being built can only be looked at
const on=()=>{if(mode!=='pick'||page==='plan')return;page='plan';kit();$('s_page').inert=true;const q=here();ready();$('p_which').hidden=q.R.length<2;plan.show(q.m,q.R,q.i)};
const back=()=>{if(mode!=='pick'||page!=='plan'||asking)return;page='pick';kit();plan.back();$('s_page').inert=false;$('s_page').focus({preventScroll:true});sums()};
// ---------- in what light: the ones the chosen road has (lights.js). whoever has never chosen one gets the first of each road, and what is chosen is kept for all of them. nothing of it is fetched before the ride begins
const LAMP='low-sun-light';let lamp='';try{lamp=localStorage.getItem(LAMP)||''}catch(e){}
const lamps=()=>{const n=road().name,L=lightsOf(n),now=lightOf(n,lamp),had=$('p_light').contains(document.activeElement);$('p_light').hidden=$('p_lit').hidden=L.length<2;$('p_light').replaceChildren(Object.assign(document.createElement('span'),{textContent:'Light'}),...L.map(l=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',l===now);b.tabIndex=l===now?0:-1;b.textContent=NAMES[l];b.onclick=()=>shine(l);if(had&&l===now)queueMicrotask(()=>b.focus());return b}))};
const shine=l=>{lamp=l;try{localStorage.setItem(LAMP,l)}catch(e){}lamps()},next=d=>{const n=road().name,L=lightsOf(n);if(page==='plan'&&L.length>1)shine(L[(L.indexOf(lightOf(n,lamp))+d+L.length)%L.length])};
// ---------- how many ride, one to four, and what each of them will steer with
const CREW='low-sun-players',BOTS='low-sun-bots';let crew=1,robots=0,told='';try{crew=clamp(Math.round(+localStorage.getItem(CREW))||1,1,4);robots=clamp(Math.round(+localStorage.getItem(BOTS))||0,0,MOST-1)}catch(e){}
const people=n=>{crew=clamp(n,1,4);try{localStorage.setItem(CREW,crew)}catch(e){}$('s_crew').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-checked',i+1===crew);b.tabIndex=i+1===crew?0:-1});bots(robots);tell_()};
// how many bots ride along (bots.js): one more with each press, and after the last there are none again. what was chosen is kept, though fewer fit beside three or four players. one alone without bots rides against Nico
const bots=n=>{robots=n;try{localStorage.setItem(BOTS,n)}catch(e){}const b=$('s_bots'),k=Math.min(n,MOST-crew);b.firstElementChild.textContent=k;b.disabled=crew===MOST;b.classList.toggle('some',k>0)},more=()=>{const room=MOST-crew;if(room)bots((Math.min(robots,room)+1)%(room+1))};
const many=()=>$('s_crew').offsetParent?crew:1,with_=()=>$('s_bots').offsetParent?Math.min(robots,MOST-many()):0;   // where the choice of players is not shown, one rides alone
const tell_=()=>{const c=many(),n=Math.min(c,plugged()),left=c-n,list=(a,b)=>{const l=Array.from({length:b-a},(_,i)=>a+i+1);return(l.length>1?`Players ${l.slice(0,-1).join(', ')} and ${l.at(-1)}`:`Player ${l[0]}`)},
    t=c<2?'':!left?'Everybody has a gamepad':(n?`${list(0,n)}: gamepad. ${list(n,c)}: keyboard. `:'Everybody shares the keyboard. ')+'To add a gamepad, press any button on it';if(t!==told){told=t;$('s_with').textContent=t;$('s_with').hidden=!t}};
const ride=()=>{if(mode!=='pick'||page!=='plan'||!can(road())||asking)return;whole();start.players=many();start.bots=with_();const{name}=road();remember(name);wait();start.picked=true;pick(name)};
// the same road in a race over the network: a room is opened, and while the road loads the others can come (online.js)
let asking=false;const online=async()=>{if(mode!=='pick'||page!=='plan'||!can(road())||asking)return;whole();asking=true;const b=$('s_net'),n=$('p_note'),{name}=road();b.disabled=true;n.textContent='Opening a race';try{const p=await(await import('./online.js')).host({road:name,light:lightOf(name,lamp),players:many(),bots:with_()});start.party=p;start.players=Math.max(1,p.folk);remember(name);n.textContent='';wait();start.picked=true;pick(name)}catch(e){n.textContent=e.message||'That did not work.';b.disabled=false}asking=false};
const wait=()=>{mode='load';for(const id of['p_light','p_kit','p_go','s_with'])hide($(id));show($('p_load'));$('p_back').disabled=true;removeEventListener('keydown',keys);plan.spin=[0,0];plan.wait()};
const go=()=>page==='plan'?ride():on();
const goes=()=>page!=='plan'?$('s_next'):can(road())?$('s_ride'):$('plan');   // what Enter presses on this page
const KEYS={ArrowUp:-1,KeyW:-1,ArrowDown:1,KeyS:1},MORE={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1},TURN={KeyQ:-1,KeyE:1};
// Q and E turn the model as long as they are held
const turns=new Set(),let_go=e=>e.code?turns.delete(e.code):turns.clear();
const keys=e=>{if(e.metaKey||e.ctrlKey||e.altKey||mode!=='pick'||dress)return;if(e.code==='Enter'&&e.target.closest?.('a'))return;const d=KEYS[e.code],m=MORE[e.code],t=TURN[e.code],n=/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1];
  if((d||m)&&/^s_(style|bots|opts)$/.test(document.activeElement?.id))document.activeElement.blur();   // or the next Enter would open the wardrobe once more
  if(d){e.preventDefault();step(d)}else if(m&&document.activeElement?.closest?.('#p_light')){e.preventDefault();next(m)}else if(m){e.preventDefault();people(crew+m);if(document.activeElement?.closest?.('#s_crew'))$('s_crew').querySelectorAll('button')[crew-1].focus()}
  else if(n){if(page==='plan')plan.number(+n);else if(n<5)people(+n)}else if(t&&page==='plan'){if(!e.repeat)plan.turn(t*.03);turns.add(e.code)}else if(e.code==='Escape'){if(page==='plan'){e.preventDefault();back()}}
  else if((e.code==='Space'||e.code==='Enter')&&!e.repeat){if(['s_style','s_bots','s_opts','p_back','s_net'].includes(e.target.id))return;e.preventDefault();go()}else if(e.code==='KeyT'&&!e.repeat){e.preventDefault();style()}else if(e.code==='KeyB'&&!e.repeat){e.preventDefault();more()}else if(e.code==='KeyO'&&!e.repeat){e.preventDefault();choices()}else if(e.code==='KeyL'&&!e.repeat){e.preventDefault();next(e.shiftKey?-1:1)}};
// what the riders wear (wardrobe.js). while it is open the roads wait, and the model stands still
let dress=null;const style=()=>{if(mode!=='pick'||dress||asking)return;turns.clear();plan.spin=[0,0];$('start').classList.add('styling');plan.asleep=true;dress=wardrobe($('start'),()=>{dress=null;held=true;plan.asleep=false;$('start').classList.remove('styling');goes().focus({preventScroll:true})},start.rider)};
// the options (options.js) lie over all of it
const choices=()=>{if(mode!=='pick'||dress||asking)return;turns.clear();plan.spin=[0,0];options.open(()=>{held=true;goes().focus({preventScroll:true})})};
// a gamepad: up and down choose, left and right how many ride, the lowest button goes on, the right one back, the left one opens the wardrobe, the left shoulder changes the light, start adds a bot, and the right stick turns the model
let held=true,again=0;const pads=()=>{if(mode!=='pick')return;const p=read();if(options.on){options.pad(p);requestAnimationFrame(pads);return}
  if(dress){dress.turn(p.lx||0);const x=p.x<-.55?-1:p.x>.55?1:0,y=p.y<-.55?-1:p.y>.55?1:0,now=performance.now(),any=x||y||p.slide||p.leave||p.again||p.jab;if(any&&(!held||(x||y)&&now>again)){again=now+(held?150:380);if(p.slide||p.leave)dress.close();else if(p.again)dress.mix();else if(p.jab)dress.flip();else dress.step(x,x?0:y)}held=!!any;requestAnimationFrame(pads);return}
  tell_();plan.spin=page==='plan'?[clamp((p.lx||0)+[...turns].reduce((a,k)=>a+TURN[k],0),-1,1),p.ly||0]:[0,0];const d=p.y<-.55?-1:p.y>.55?1:0,m=d?0:p.x<-.55?-1:p.x>.55?1:0;if(!held){if(p.slide)go();else if(p.leave)back();else if(p.again)people(crew%4+1);else if(p.jab)style();else if(p.light)next(1);else if(p.pause)more();else if(d)step(d);else if(m)people(crew+m)}held=!!(d||m||p.slide||p.again||p.leave||p.jab||p.light||p.pause);requestAnimationFrame(pads)};

// name: the road that is chosen at first. asked: it is shown even if it is not finished. only: there is nothing to choose, so the pictures of the other mountains are not fetched
const open=(name,asked,only)=>{start.on=true;M=MOUNTAINS.map(m=>{const l=m.roads.filter(r=>can(r)||tooBig(r.name)||Q.get('roads')==='all'||asked&&r.name===name),R=l.filter(r=>!r.of).flatMap(r=>[r,...l.filter(q=>q.of===r.name)]);if(!R.length)return null;const S=from_side(whole_(R));S.top=S[0][1];const n=R.findIndex(r=>r.name===name);return{m,R,S,deep:S.top-S.at(-1)[1],i:n<0?Math.max(0,R.findIndex(can)):n}}).filter(Boolean);
  at=Math.max(0,M.findIndex(q=>q.R[q.i].name===name));plan=new Plan({can,told:i=>{here().i=i;ready()}});
  views=M.map((q,i)=>{const e=new Image(),n=q.m.picture;e.alt='';e.decoding='async';e.fetchPriority=i===at?'high':'low';if(!only||i===at)e.src=n.includes('/')?n:'assets/'+n;$('s_view').append(e);return e});
  list();hide($('msg'));show($('start'));set(at)};

export const start={on:false,picked:false,players:1,bots:0,party:null,seen:null,   // seen: picture and model of the mountain that is lit at first are there, or they have taken too long
  get road(){return M.length?road().name:''},get light(){return lamp},get crew(){return many()},get mates(){return with_()},get close(){return page==='plan'},   // the one that is chosen, how many ride and how many bots with them, and whether somebody is looking at it from close by, on the second page
  // lets somebody choose and answers with the name of the road that is to be ridden. an address that picks one (#pick=, on the way back from a ride) opens on its mountain
  choose(name){const q=Q.get('run'),look=!!q&&!rides(q)&&MOUNTAINS.some(m=>m.roads.some(r=>r.name===q));   // an address that wants to ride a road which is still being built gets to look at it
    if(look)name=q;open(name,look);mode='pick';addEventListener('keydown',keys);addEventListener('keyup',let_go);addEventListener('blur',let_go);$('s_next').onclick=on;$('s_ride').onclick=ride;$('s_net').onclick=online;$('p_back').onclick=back;$('s_crew').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>people(i+1));people(crew);$('s_style').onclick=style;$('s_opts').onclick=choices;$('s_bots').onclick=e=>{more();if(e.detail)e.currentTarget.blur()};pads();if(look||rides(Q.get('pick')))on();
    const all=l=>Promise.allSettled(l.flatMap(q=>Object.values(files(q.m))));start.seen=Promise.race([Promise.all([views[at].decode().catch(()=>{}),all([here()])]),new Promise(f=>setTimeout(f,8000))]);return new Promise(f=>pick=f)},
  get others(){return M.filter((_,i)=>i!==at).flatMap(q=>[at_(q.m.model.heights),half(q.m)])},   // the models of the mountains that are not lit, for when there is time for them (early in main.js). one that gets lit is fetched at once
  // the same without a choice, for an address that names the road
  only(name){open(name,true,true);mode='pick';on();wait()},
  fill(x){if(mode==='load')this.share(clamp(x,0,1)*FILES)},
  share(x){this.party?.loaded(Math.min(x,.98));if(!(x>plan.share))return;plan.share=x;$('p_load').setAttribute('aria-valuenow',Math.round(x*100))},
  tell(t){if(!t)return this.close();if(LATE[t]&&plan)this.share(LATE[t])},
  close(){if(!this.on)return;this.on=false;mode='';removeEventListener('keydown',keys);plan.end();removeEventListener('keyup',let_go);removeEventListener('blur',let_go);const e=$('start');e.classList.add('gone');setTimeout(()=>{e.remove();plan.gone();views=rows=[]},900)}};
