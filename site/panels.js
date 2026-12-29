// What lies over the game: the pause, the options and the controls. Everything in them is a button for finger, mouse and gamepad (menu.js); the old keys still work beside them, but nobody has to know one.
import {open} from './menu.js';import {volume} from './sound.js';import {GLASS} from './touch.js';import {label} from './pad.js';import {AIMS} from './ladder.js';import {signs} from './who.js';import {options as voices} from './options.js';
const $=id=>document.getElementById(id),el=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';p?.append(e);return e};
const kept=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

// ---------- the options. one more is one more line here: name, list [[value, word]], get, set, and if it is not always there, when. say: a sentence below it
// live: what the ride that is on puts in place of what is only kept for the next one, {get, set, say}, or null for what this ride does not have
export const live={};
const YES=[[true,'On'],[false,'Off']],wide=()=>!!globalThis.matchMedia?.('(dynamic-range: high)').matches;
let heard='';const ROWS=[
  {key:'sound',name:'Sound',list:[[0,'Off'],[.3,'Low'],[.6,'Medium'],[1,'Full']],get:()=>volume(),set:v=>volume(v),near:true},
  // whoever changes it hears one of them at once. heard: why there was none
  {key:'voices',name:'Voices',list:[[0,'Off'],[100,'Low'],[200,'Medium'],[400,'Full']],near:true,get:()=>voices.loud,set:async v=>{voices.loud=v;heard='';if(v)heard=await voices.sample?.()||'';else voices.quiet?.()},say:()=>heard||'What the riders, Nico and the drivers call out'},
  {key:'steer',name:'Steering',list:[['buttons','Buttons'],['tilt','Tilt']],when:()=>GLASS||document.body.classList.contains('touch'),get:()=>kept('low-sun-steer','buttons'),set:v=>keep('low-sun-steer',v)},
  {key:'aim',name:'Frames a second',list:AIMS.map(n=>[n,n?String(n):'Fixed']),get:()=>{const v=kept('low-sun-fps','');return v===''?(GLASS?undefined:0):+v},set:v=>keep('low-sun-fps',v),say:()=>'A number: effects come and go to hold it. Fixed: always the same quality'},
  {key:'fps',name:'Show frames',list:YES,get:()=>kept('low-sun-show-fps','')==='1',set:v=>keep('low-sun-show-fps',v?1:0)},
  {key:'hdr',name:'Bright sun (HDR)',list:YES,when:wide,get:()=>kept('low-sun-hdr','')!=='0',set:v=>keep('low-sun-hdr',v?1:0)},
  {key:'hud',name:'Display while riding',list:YES,get:()=>!document.body.classList.contains('clean'),set:v=>document.body.classList.toggle('clean',!v)},
  {key:'full',name:'Full screen',list:YES,when:()=>!!document.fullscreenEnabled,get:()=>!!document.fullscreenElement,set:v=>v?document.documentElement.requestFullscreen?.({navigationUI:'hide'}):document.exitFullscreen?.()}];

// a sheet in the middle of the screen. gives back its box and how it is closed
const sheet=(name,done,more={})=>{const e=el('div','sheet',document.body),b=el('div','sh_box',e);e.setAttribute('role','dialog');e.setAttribute('aria-label',name);el('h2','',b,name);const main=el('div','sh_main',b),end=el('div','sh_end',b),to=document.activeElement;let off=null;
  const close=()=>{if(!e.isConnected)return;off();e.remove();if(to?.isConnected)to.focus?.({preventScroll:true});done?.()};const ok=el('button','sh_done',end,'Done');ok.onclick=close;e.onclick=x=>{if(x.target===e)close()};return{e,main,end,close,go:()=>{off=open(e,{alone:true,scrolls:true,back:close,...more})}}};

export const options=done=>{voices.on=true;heard='';const s=sheet('Options',()=>{voices.on=false;voices.quiet?.();done?.()},{first:()=>s.main.querySelector('[aria-checked=true]')}),draws=[];
  for(const r of ROWS){if(live[r.key]===null||r.when&&!r.when())continue;const o={...r,...live[r.key]},row=el('div','sh_row',s.main),g=(el('b','',row,r.name),el('div','sh_set',row));g.dataset.key=r.key;g.setAttribute('role','radiogroup');g.setAttribute('aria-label',r.name);const say=el('p','',row);say.setAttribute('role','status');
    const B=o.list.map(([v,t])=>{const b=el('button','',g,t);b.value=v;b.setAttribute('role','radio');b.onclick=async()=>{const p=o.set(v);draw();try{await p}catch(e){}draw()};return[b,v]}),draw=()=>{let now=o.get();if(o.near)now=now?o.list.reduce((a,[v])=>v&&Math.abs(v-now)<Math.abs(a-now)?v:a,1e9):0;for(const[b,v]of B)b.setAttribute('aria-checked',v===now);say.textContent=o.say?.()||''};draw();draws.push(draw)}
  document.addEventListener('fullscreenchange',function f(){s.e.isConnected?draws.forEach(d=>d()):document.removeEventListener('fullscreenchange',f)});
  const c=el('button','',null,'Controls');c.onclick=()=>controls();s.end.append(c);s.go()};

// ---------- the controls, for whoever wants to look them up. nothing of this stands on the screen while somebody rides
const KB=[['A','D','W','S','E'],['←','→','↑','↓','enter'],['J','L','I','K','O'],['4','6','8','5','9']],ONE=['←','→','↑','space','E'];
export const controls=done=>{const s=sheet('Controls',done),k=(p,...l)=>{for(const t of l)/^(or|and)$/.test(t)?p.append(` ${t} `):el('kbd','',p,t)};
  if(GLASS){const l=el('dl','sh_say',s.main);for(const[a,b]of[['Steer','the two arrows, or tilt the phone like a steering wheel'],['Slide','brakes, and turns the board through a hairpin'],['Stand','more grip in the bends, less speed'],['Punch','when somebody rides beside you. Behind a pickup that blinks it takes hold, and lets go again'],['Tuck and push','happen by themselves']]){el('dt','',l,a);el('dd','',l,b)}}
  const t=el('table','sh_keys',s.main),h=el('tr','',t);for(const x of['',...GLASS?[]:['Keyboard'],'Gamepad'])el('th','',h,x);
  for(const[what,keys,pad]of[['Steer',['←','→'],['left stick']],['Tuck, push',['↑'],['stick up','or','left trigger']],['Slide',['space','or','↓'],[label(0),'or','right trigger']],['Punch, hold on',['E'],[label(3),'or','right shoulder']],['Look around',[],['right stick']],['Pause',['esc'],['start']],['Start over',['R'],[label(2)]]]){const r=el('tr','',t);el('th','',r,what);if(!GLASS)k(el('td','',r),...keys);k(el('td','',r),...pad)}
  if(!GLASS){el('p','sh_note',s.main,'Several at one keyboard: left, right, tuck, slide, punch');const l=el('table','sh_keys',s.main);KB.forEach((q,i)=>{const r=el('tr','',l);el('th','',r,`Player ${i+1}`);k(el('td','',r),...q)})}
  s.go()};
// one line for each player, for the time in which a road loads. pads: how many gamepads there are. they go to the first players
export const brief=(players,pads,bots)=>{if(GLASS)return[];const n=Math.min(players,pads),left=players-n;return Array.from({length:players},(_,i)=>{const[l,r,u,s,h]=left===1?ONE:KB[Math.max(0,i-n)],p=el('p');if(players>1)el('b','',p,`Player ${i+1}`);for(const[a,b]of i<n?[['stick','steer'],['up','tuck'],[label(0),'slide'],[label(3),'punch']]:[[l+' '+r,'steer'],[u,'tuck'],[s,'slide'],[h,'punch']]){const q=el('span','',p);for(const x of i<n?[a]:a.split(' '))el('kbd','',q,x);q.append(' '+b)}return p})};

// ---------- the pause. does: {go, again, leave, film}: what its buttons do. one that is not there has no button. players, names: who holds what is shown there too
let shut=null,signs_=0;export const pause=(on,does={},title='Paused')=>{const e=$('hold');shut?.();shut=null;clearInterval(signs_);e.hidden=!on;if(!on)return;const who=()=>signs($('h_who'),does.players||1,false,does.names);who();signs_=setInterval(who,80);$('h_b').textContent=title;
  for(const[k,f]of Object.entries({go:does.go,again:does.again,film:does.film,opt:()=>options(),keys:()=>controls(),leave:does.leave})){const b=$('h_'+k);b.hidden=!f;b.onclick=f||null}if(does.filming)$('h_film').textContent=does.filming;
  shut=open(e,{first:()=>$('h_go'),back:does.go,keys:x=>x.code==='KeyP'?(does.go(),true):x.code==='KeyO'&&(options(),true)})};
// for the mouse: a button that comes up when it is moved, or when a tablet is touched that several play on
export const pauser=f=>{const b=$('stop');let t=0;b.onclick=()=>{b.blur();f()};for(const n of['pointermove','pointerdown'])addEventListener(n,e=>{if(n==='pointermove'&&(e.pointerType!=='mouse'||!e.movementX&&!e.movementY))return;document.body.classList.add('hand');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('hand'),2500)})};

if(globalThis.document)document.head.append(el('style','',null,`.sheet{position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:16px;background:#060b1799;color:#fff7e8;pointer-events:auto}.sh_box{display:flex;flex-direction:column;width:min(620px,100%);max-height:calc(100dvh - 32px);padding:clamp(16px,3vh,30px) clamp(16px,3vw,32px);border-radius:14px;background:#0d1119f5;font-size:clamp(15px,2vh,20px)}.sheet h2{margin:0 0 .5em;font-size:clamp(24px,4.4vh,44px);font-weight:700;letter-spacing:-.03em;line-height:1}.sh_main{overflow:auto;min-height:0;margin:0 -8px;padding:4px 8px}
.sh_row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 16px;padding:clamp(4px,.9vh,10px) 0}.sh_row b{font-weight:600}.sh_row p{flex-basis:100%;margin:0;font-size:.84em;line-height:1.35;color:#ffcf85}.sh_row p:empty{display:none}.sh_set{display:flex;border:2px solid #ffe9c2;border-radius:8px}.sheet button{min-height:44px;padding:0 1em;border:0;background:none;color:#ffe9c2;font:inherit;font-weight:650;white-space:nowrap;cursor:pointer;touch-action:manipulation}.sh_set button{min-width:50px;border-radius:5px}.sh_set button+button{border-left:1px solid #ffe9c255}.sheet button:hover{background:#ffe9c226}.sheet .sh_set button[aria-checked=true],.sheet .sh_done{background:#ffe9c2;color:#10141c}.sh_end{display:flex;gap:10px;margin-top:clamp(10px,2vh,20px)}.sh_end button{border-radius:8px;box-shadow:inset 0 0 0 2px #ffe9c2}
.sh_keys{width:100%;border-collapse:collapse;text-align:left;line-height:1.3}.sh_keys :is(th,td){padding:.38em .8em .38em 0;font-weight:550}.sh_keys tr:first-child th{font-weight:650}.sheet kbd{display:inline-block;margin:1px 4px 1px 0;white-space:nowrap}.sh_note{margin:1.1em 0 .2em;font-weight:600}.sh_say{margin:0 0 1em;display:grid;grid-template-columns:auto 1fr;gap:.5em 1em}.sh_say dt{font-weight:650}.sh_say dd{margin:0}
@media (max-width:480px){.sheet{padding:10px}.sheet button{padding:0 .75em}.sh_box{max-height:calc(100dvh - 20px)}}@media (max-height:480px){.sheet{padding:8px}.sh_box{max-height:calc(100dvh - 16px);width:min(700px,100%)}.sheet h2{display:none}}`));
