// The start screen, two pages. The first one shows the mountains: a picture of the one that is lit fills the window, and in the list each stands with its road drawn from the side, all to one scale. The second one (plan.js) shows the lit mountain as a model with its roads, and from there one rides. How many ride and what they wear is chosen on either page, and on a mountain that has roads in both, summer or winter as well.
// What mountains and roads there are stands in mountains.js. A road can be ridden when roads.js has it and does not hide it; ?roads=all also shows those that are still being built
import {remember,best,rides,asks,tooBig,snowy} from './roads.js';import {winter} from './season.js';import {NAMES,lightsOf,lightOf} from './lights.js';
import {MOUNTAINS,TRIED,points} from './mountains.js';
import {Plan,files,half,at_} from './plan.js';
import {read,pads as plugged} from './pad.js';import {wardrobe} from './wardrobe.js';import {before} from './howto.js';import {shut} from './fitting.js';import {whole,awake} from './touch.js';import {rooms} from './net.js';import {MOST} from './bots.js';import {open as menu} from './menu.js';import {options,brief} from './panels.js';import './voice.js';import {exact} from './times.js';import {say} from './icons.js';import {signs,here as here_} from './who.js';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),NS='http://www.w3.org/2000/svg',Q=new URLSearchParams(location.search.slice(1)+'&'+location.hash.slice(1));
// what comes after the files have arrived, and how far along it is
const LATE={'Setting the road':.84,'Preparing the picture':.9,'Warming up':.95},FILES=.8;
// M: the mountains that are shown, each with its line from the side and with what it is in summer (A) and in winter (B), where it is that: its roads R, every one followed by its short rides, the number i of the one that is chosen, what is said of it, its picture, and v, where that fills the window. at: the mountain that is lit. cold: whether it is winter wherever that can be. page: 'pick' or 'plan'. mode: 'pick' while somebody chooses, 'load' afterwards
let M=[],at=0,cold=false,page='pick',mode='',pick=null,plan=null,views=[],rows=[];
const show=e=>e.hidden=false,hide=e=>e.hidden=true,can=r=>rides(r.name)||r.tried&&!tooBig(r.name),face=q=>(cold?q.B:q.A)||q.A||q.B,here=()=>face(M[at]),road=()=>here().R[here().i];

// ---------- the first page
// a mountain from the side: metres along, metres of height. roads that begin where the one before them ends make one line, else it is the first road alone
const whole_=R=>R.filter(r=>!r.of);   // the roads without their short rides (parts.js), which stand behind them in R
const from_side=R=>{const o=[];let x=0,e=null;for(const r of R){const P=points(r);if(e){const d=Math.hypot(P[0][0]-e[0],P[0][1]-e[1]);if(d>300)break;x+=d}P.forEach((p,i)=>o.push([x+i*r.step,p[2]]));x=o.at(-1)[0];e=P.at(-1)}return o};
const list=()=>{const W=150,H=44,most=Math.max(...M.map(q=>q.S.at(-1)[0])),deep=Math.max(...M.map(q=>q.deep));rows=M.map((q,i)=>{const b=document.createElement('button'),v=document.createElementNS(NS,'svg'),t=document.createElement('span'),n=Math.ceil(q.S.length/160),d='M'+q.S.filter((_,k,a)=>k%n===0||k===a.length-1).map(([x,z])=>`${(x/most*W).toFixed(1)} ${((q.S.top-z)/deep*H).toFixed(1)}`).join('L');
    b.type='button';b.setAttribute('role','radio');v.setAttribute('viewBox',`-4 -4 ${W+8} ${H+8}`);v.setAttribute('aria-hidden','true');for(const c of['edge','all']){const p=document.createElementNS(NS,'path');p.setAttribute('class',c);p.setAttribute('d',d);v.append(p)}t.textContent=q.m.title;const small=new Image();small.alt='';small.src=at_(face(q).picture);b.append(small,v,t);   // the picture that fills the window when it is lit, once more as a small one
    b.onclick=()=>{if(mode==='pick')set(i)};return b});
  for(const[one,more,f]of[['Real mountain','Real mountains',q=>q.m.real],['Imagined','Imagined',q=>!q.m.real]]){const l=rows.filter((_,i)=>f(M[i]));if(!l.length)continue;const g=document.createElement('div'),h=document.createElement('h3');h.textContent=l.length>1?more:one;g.append(h,...l);$('s_side').append(g)}};
// the next picture comes up over the last one. if it is not there yet the last one goes all the same, so that no mountain stands under the name of another, and the new one comes up out of the dark. same: it is the same mountain at another time of the year, and that one stays until the new picture is there. each is fetched when it is wanted
const look=(v,same)=>{const last=to=>views.forEach(o=>o.className=o.className==='on'?to:o.className==='off'?'off':''),go=()=>{if(here().v!==v||v.className==='on')return;const first=views.every(o=>!o.className);last('was');if(first)v.style.transition='none';v.offsetWidth;v.className='on';v.offsetWidth;v.style.transition=''};
  if(!v.src)v.src=at_(here().picture);if(v.complete&&v.naturalWidth)go();else{if(!same)last('off');v.addEventListener('load',go,{once:true})}};
// how far down it goes: along all roads if one follows on the other, else as far as the one that falls the most
const sums=()=>{const{R:all,deep}=here(),R=whole_(all),short=all.length-R.length,r=road(),t=best(r.name),most=Math.max(...R.map(r=>r.down)),up=most>Math.round(deep)&&R.length>1;$('s_sums').replaceChildren(...[[R.length>1?`${R.length} ${called()}s`:`one ${called()}`,'way'],...short?[[short>1?`${short} short rides`:'one short ride','clock']]:[],[`${up?'up to ':''}${Math.round(Math.max(deep,most)).toLocaleString('en')} m down`,'down'],...t?[[`your best${all.length>1?' on '+r.title:''} ${exact(t)}`,'best']]:[]].map(([x,n])=>say(document.createElement('span'),x,n)))};
let soon=0,lit=null;const set=i=>{at=i;const q=here(),same=lit?.m===q.m;lit=q;clearTimeout(soon);if(mode==='pick')soon=setTimeout(()=>mode==='pick'&&files(here().m),250);$('s_name').textContent=q.m.title;$('s_say').textContent=q.say;say($('s_next'),q.R.length>1?'Choose a ride':'See the road','way');winter(q.snow);when();sums();look(q.v,same);rows.forEach((b,j)=>{b.setAttribute('aria-checked',j===i);b.tabIndex=j===i?0:-1})};
// ---------- summer or winter. what was said last holds for every mountain that has both, and is kept. with it goes everything that hangs on it: picture, model, roads, lights, and what one rides on, for that asks season.js. so nobody comes onto snow with a board or onto asphalt with a sledge
const WHEN='low-sun-season',called=()=>here().snow?'sledge run':'road',both=()=>!!M[at].A&&!!M[at].B,keepWhen=()=>{if(both())try{localStorage.setItem(WHEN,cold?'winter':'summer')}catch(e){}};
const when=()=>{$('s_when').hidden=mode==='load'||!both();[...$('s_when').children].forEach((b,i)=>{const on=!!i===cold;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1})};
const season=w=>{if(mode!=='pick'||asking||w===cold||!both())return;cold=w;keepWhen();M.forEach((q,i)=>{const e=rows[i].querySelector('img'),n=at_(face(q).picture);if(e.getAttribute('src')!==n)e.src=n});set(at);if(page==='plan'){ready();plan.cross(here())}
  // an address that picks a road (#pick=) is to pick the one that is chosen now, if somebody loads the page again
  const h=new URLSearchParams(location.hash.slice(1));if(h.has('pick'))try{h.set('pick',road().name);history.replaceState(null,'','#'+h)}catch(e){}};
// whoever points at the other one is about to press it: then its picture is on its way already
const ahead=()=>{const q=M[at],o=cold?q.A:q.B;if(mode==='pick'&&o&&!o.v.src)o.v.src=at_(o.picture)};
// ---------- from one page to the other. players, season and style go along
const kit=()=>{const p=page==='plan';(p?$('p_kit'):$('s_kit')).append($('s_crew'),$('s_bots'),$('s_style'));(p?$('p_foot'):$('s_road')).insertBefore($('s_with'),p?$('p_kit'):$('s_go'));p?$('p_head').append($('s_when')):$('s_road').prepend($('s_when'))};
const ready=()=>{$('s_net').hidden=!rooms();$('s_net').disabled=$('s_ride').disabled=!can(road());lamps()};   // a road that is still being built can only be looked at
const on=()=>{if(mode!=='pick'||page==='plan')return;page='plan';kit();$('s_page').inert=true;ready();plan.show(here());ways()};
const back=()=>{if(mode!=='pick'||page!=='plan'||asking)return;page='pick';kit();plan.back();$('s_page').inert=false;$('s_page').focus({preventScroll:true});sums();ways()};
// ---------- in what light: the ones the chosen road has (lights.js). whoever has never chosen one gets the first of each road, and what is chosen is kept for all of them. nothing of it is fetched before the ride begins
const LAMP='low-sun-light';let lamp='';try{lamp=localStorage.getItem(LAMP)||''}catch(e){}
const lamps=()=>{const n=road().name,L=lightsOf(n),now=lightOf(n,lamp),had=$('p_light').contains(document.activeElement);$('p_light').hidden=L.length<2;$('p_light').replaceChildren(Object.assign(document.createElement('span'),{textContent:'Light',className:'p_word'}),...L.map(l=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',l===now);b.tabIndex=l===now?0:-1;say(b,NAMES[l],l);b.onclick=()=>shine(l);if(had&&l===now)queueMicrotask(()=>b.focus());return b}))};
const shine=l=>{lamp=l;try{localStorage.setItem(LAMP,l)}catch(e){}lamps()},next=d=>{const n=road().name,L=lightsOf(n);if(page==='plan'&&L.length>1)shine(L[(L.indexOf(lightOf(n,lamp))+d+L.length)%L.length])};
// ---------- how many ride, one to four, and what each of them will steer with
const CREW='low-sun-players',BOTS='low-sun-bots';let crew=1,robots=0;try{crew=clamp(Math.round(+localStorage.getItem(CREW))||1,1,4);robots=clamp(Math.round(+localStorage.getItem(BOTS))||0,0,MOST-1)}catch(e){}
const people=n=>{crew=clamp(n,1,4);try{localStorage.setItem(CREW,crew)}catch(e){}$('s_crew').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-checked',i+1===crew);b.tabIndex=i+1===crew?0:-1});bots(robots);tell_()};
// how many bots ride along (bots.js): one more with each press, and after the last there are none again. what was chosen is kept, though fewer fit beside three or four players. one alone without bots rides against Nico
const bots=n=>{robots=n;try{localStorage.setItem(BOTS,n)}catch(e){}const b=$('s_bots'),k=Math.min(n,MOST-crew);b.querySelector('b').textContent=k;b.setAttribute('aria-label',`Bots: ${k}`);b.disabled=crew===MOST;b.classList.toggle('some',k>0)},more=()=>{const room=MOST-crew;if(room)bots((Math.min(robots,room)+1)%(room+1))};
const many=()=>$('s_crew').offsetParent?crew:1,with_=()=>$('s_bots').offsetParent?Math.min(robots,MOST-many()):0;   // where the choice of players is not shown, one rides alone
const tell_=()=>{here_.players=many();here_.choosing=!!$('s_crew').offsetParent;signs($('s_with'),many(),here_.choosing)};   // who holds what (who.js)
const ride=()=>{if(mode!=='pick'||page!=='plan'||!can(road())||asking)return;whole();start.players=many();start.bots=with_();const{name}=road();remember(name);keepWhen();wait();start.picked=true;pick(name)};
// the same road in a race over the network: a room is opened, and while the road loads the others can come (online.js)
let asking=false;const online=async()=>{if(mode!=='pick'||page!=='plan'||!can(road())||asking)return;whole();asking=true;const b=$('s_net'),n=$('p_note'),{name}=road();b.disabled=true;n.textContent='Opening a race';try{const p=await(await import('./online.js')).host({road:name,light:lightOf(name,lamp),players:many(),bots:with_()});start.party=p;start.players=Math.max(1,p.folk);remember(name);keepWhen();n.textContent='';wait();start.picked=true;pick(name)}catch(e){n.textContent=e.message||'That did not work.';b.disabled=false}asking=false};
const wait=()=>{mode='load';awake();shut();   // the mirror of the wardrobe gives back what it had on the card
  for(const id of['p_light','p_kit','p_go','s_with','s_when'])hide($(id));show($('p_load'));$('p_back').disabled=true;removeEventListener('keydown',keys);out?.();plan.spin=[0,0];plan.wait();
  // while the road loads: what each of them rides with. on the road itself nothing of it is shown
  const h=$('p_how');h.replaceChildren(...before(road().name,start.players),...brief(start.players,plugged(),0,road().snow));show(h)};
const go=()=>page==='plan'?ride():on();
// stick and arrows (menu.js). they begin in the list, where up and down choose at once and the lowest button or enter goes on; from there one gets to every other button of the page
let out=null;const chosen=()=>page==='plan'?$('p_list').querySelector('[aria-checked=true]'):rows[at],
  ways=()=>{out?.();out=menu([$('s_opt'),page==='plan'?$('plan'):$('s_page')],{first:chosen,back,enter:e=>e.closest('#s_side,#p_list')&&(go(),true),over:(e,dx)=>{const list=e.closest('#s_side,#p_list');if(!dx)return null;if(!list)return dx>0||page==='plan'?chosen():null;return page==='plan'?['p_light','s_crew','s_bots','s_ride'].map(i=>$(i)).find(e=>e.offsetParent):$('s_next')},
    pad:{again:()=>people(crew%4+1),jab:style,light:()=>next(1),pause:options}})};
// the keys beside those of menu.js: a figure for a road, T style, B bots, L light, O options, and nobody has to know them
const TURN={KeyQ:-1,KeyE:1};
// Q and E turn the model as long as they are held
const turns=new Set(),let_go=e=>e.code?turns.delete(e.code):turns.clear();
const keys=e=>{if(e.metaKey||e.ctrlKey||e.altKey||mode!=='pick'||dress)return;const t=TURN[e.code],n=/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1];
  if(n){if(page==='plan')plan.number(+n);else if(n<5)people(+n)}else if(t&&page==='plan'){if(!e.repeat)plan.turn(t*.03);turns.add(e.code)}else if(e.code==='KeyT'&&!e.repeat){e.preventDefault();style()}else if(e.code==='KeyB'&&!e.repeat){e.preventDefault();more()}else if(e.code==='KeyO'&&!e.repeat){e.preventDefault();options()}else if(e.code==='KeyL'&&!e.repeat){e.preventDefault();next(e.shiftKey?-1:1)}};
// what the riders wear (wardrobe.js). while it is open the roads wait, and the model stands still
let dress=null;const style=()=>{if(mode!=='pick'||dress||asking)return;turns.clear();plan.spin=[0,0];$('start').classList.add('styling');plan.asleep=true;dress=wardrobe($('start'),()=>{dress=null;plan.asleep=false;/* another vehicle has times of its own */if(page==='plan')plan.rows();else sums();$('start').classList.remove('styling')},start.rider,many())};
// a gamepad: the right stick turns the model, or the rider in the wardrobe. everything else is in menu.js
const pads=()=>{if(mode!=='pick')return;const p=read();
  if(dress){dress.turn();requestAnimationFrame(pads);return}
  tell_();plan.spin=page==='plan'?[clamp((p.lx||0)+[...turns].reduce((a,k)=>a+TURN[k],0),-1,1),p.ly||0]:[0,0];requestAnimationFrame(pads)};

// name: the road that is chosen at first. asked: it is shown even if it is not finished. only: there is nothing to choose, so the pictures of the other mountains are not fetched
// what is only tried out (TRIED) stands on no mountain: whoever asks for it sees it as a piece of the road in whose world it lies
// an address that names a road brings its season with it. else it is the one that was chosen last, and for who never chose, that of the road he rode last
const open=(name,asked,only)=>{start.on=true;const T=asked&&TRIED.find(r=>r.name===name);M=MOUNTAINS.map(m=>{const l=m.roads.filter(r=>can(r)||tooBig(r.name)||Q.get('roads')==='all'||asked&&r.name===name).concat(T&&m.roads.some(r=>r.name===T.on)?[{...T,tried:true}]:[]),
    of=snow=>{const k=l.filter(r=>!r.snow===!snow),R=k.filter(r=>!r.of).flatMap(r=>[r,...k.filter(q=>q.of===r.name)]);if(!R.length)return null;const S=from_side(whole_(R));S.top=S[0][1];const n=R.findIndex(r=>r.name===name),{say,picture}=snow&&m.winter||m;return{m,R,S,snow,say,picture,deep:S.top-S.at(-1)[1],i:n<0?Math.max(0,R.findIndex(can)):n}},A=of(false),B=of(true),q=A||B;return q&&{m,A,B,S:q.S,deep:q.deep}}).filter(Boolean);
  const has=q=>[q.A,q.B].find(f=>f?.R[f.i].name===name);at=Math.max(0,M.findIndex(has));let said='';try{said=localStorage.getItem(WHEN)}catch(e){}cold=asked||rides(Q.get('pick'))||!said?snowy(name):said==='winter';plan=new Plan({can,told:i=>{here().i=i;ready()}});
  views=M.flatMap((q,i)=>[q.A,q.B].filter(Boolean).map(f=>{const e=f.v=new Image();e.alt='';e.decoding='async';e.fetchPriority=i===at?'high':'low';if(f===face(q)&&(!only||i===at))e.src=at_(f.picture);$('s_view').append(e);return e}));
  list();hide($('msg'));show($('start'));set(at)};

export const start={on:false,picked:false,players:1,bots:0,party:null,seen:null,   // seen: picture and model of the mountain that is lit at first are there, or they have taken too long
  get road(){return M.length?road().name:''},get light(){return lamp},get crew(){return many()},get mates(){return with_()},get planning(){return page==='plan'},get dressing(){return!!dress},get waits(){return mode==='load'},   // the one that is chosen, how many ride and how many bots with them, whether somebody is looking at it from close by, on the second page, and whether the wardrobe is open
  // lets somebody choose and answers with the name of the road that is to be ridden. an address that picks one (#pick=, on the way back from a ride) opens on its mountain
  choose(name){const q=Q.get('run'),look=!!q&&!asks(q)&&[...MOUNTAINS.flatMap(m=>m.roads),...TRIED].some(r=>r.name===q);   // an address that wants to ride a road which is still being built, or is too large for this device, gets to look at it
    if(look)name=q;open(name,look);mode='pick';addEventListener('keydown',keys);addEventListener('keyup',let_go);addEventListener('blur',let_go);$('s_next').onclick=on;$('s_ride').onclick=ride;$('s_net').onclick=online;$('p_back').onclick=back;$('s_crew').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>people(i+1));people(crew);$('s_style').onclick=style;[...$('s_when').children].forEach((b,i)=>b.onclick=()=>season(!!i));for(const n of['pointerenter','focusin'])$('s_when').addEventListener(n,ahead);$('s_opt').onclick=()=>options();ways();$('s_bots').onclick=e=>{more();if(e.detail)e.currentTarget.blur()};pads();if(look||rides(Q.get('pick')))on();
    const all=l=>Promise.allSettled(l.flatMap(q=>Object.values(files(q.m))));start.seen=Promise.race([Promise.all([here().v.decode().catch(()=>{}),all([here()])]),new Promise(f=>setTimeout(f,8000))]);return new Promise(f=>pick=f)},
  get others(){return M.filter((_,i)=>i!==at).flatMap(q=>[at_(q.m.model.heights),half(q.m)])},   // the models of the mountains that are not lit, for when there is time for them (early in main.js). one that gets lit is fetched at once
  // the same without a choice, for an address that names the road
  only(name){open(name,true,true);mode='pick';on();wait()},
  fill(x){if(mode==='load')this.share(clamp(x,0,1)*FILES)},
  share(x){this.party?.loaded(Math.min(x,.98));if(!(x>plan.share))return;plan.share=x;$('p_load').setAttribute('aria-valuenow',Math.round(x*100))},
  tell(t){if(!t)return this.close();if(LATE[t]&&plan)this.share(LATE[t])},
  // how many programs for the card there are, of how many: where they are made one by one that takes long the first time (turns.js)
  count(n,of){if(!this.on||mode!=='load'||!of)return;this.share(.9+.05*n/of);$('p_note').textContent=n<of?`Getting the graphics ready, ${n} of ${of}. It takes this long only the first time`:''},
  close(){if(!this.on)return;this.on=false;mode='';removeEventListener('keydown',keys);out?.();plan.end();removeEventListener('keyup',let_go);removeEventListener('blur',let_go);const e=$('start');e.classList.add('gone');setTimeout(()=>{e.remove();plan.gone();views=rows=[]},900)}};
