// For whoever rides with his fingers, on a phone or a tablet: buttons on the glass, and steering by tilting the device like a steering wheel.
// Nobody has to hold a button to go fast: he tucks and pushes by himself. "Stand" gets him up for as long as it is held, "Slide" throws the board across, "Punch" hits. Steering is two buttons, or none at all when it is done by tilting; then "Stand" moves over to the free thumb.
// play.js reads x, slide and stand in every small step. Nothing of all this is seen while somebody uses keys, a mouse or a gamepad
import {say} from './icons.js';
const D=Math.PI/180,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const GLASS=!!globalThis.matchMedia?.('(hover:none) and (pointer:coarse)').matches;   // a device that is used with fingers and nothing else
// the whole screen, where a page may ask for it (an iPhone does not let it). only from within a tap
export const whole=()=>{if(GLASS&&!document.fullscreenElement)document.documentElement.requestFullscreen?.({navigationUI:'hide'})?.catch?.(()=>{})};
// how far the right end of the screen is lower than the left one, degrees. from the way down as the device feels it, so it makes no difference whether it is held upright or nearly flat. turned: how the picture is turned on the device
export const level=(beta,gamma,turned)=>{const b=beta*D,g=gamma*D,a=turned*D;return Math.asin(clamp(Math.cos(b)*Math.sin(g)*Math.cos(a)+Math.sin(b)*Math.sin(a),-1,1))/D};
const DEAD=1.5,FULL=22;   // up to so many degrees he rides straight on, and from so many on he steers with all he has
export const steered=deg=>Math.sign(deg)*clamp((Math.abs(deg)-DEAD)/(FULL-DEAD),0,1)**1.25;
const KEPT='low-sun-steer',el=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(t==='button')e.type='button';p?.append(e);return e},arrow=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

// the screen must not go dark on somebody who only tilts, or who waits for the start. a phone may allow it only from within a tap, so it is asked again
let lock=null,asked=false;const stay=()=>{if(!document.hidden&&(!lock||lock.released))navigator.wakeLock?.request('screen').then(l=>{lock=l},()=>{})};export const awake=()=>{if(!GLASS)return;stay();if(!asked){asked=true;document.addEventListener('visibilitychange',stay)}};
export class Glass{
  // take(k): something was pressed, k as for the keys: l, r, u or s. jab: a punch. wake: the sound may begin. pause: the button for it
  constructor({take,jab,wake,pause}){Object.assign(this,{take,wake,on:false,mode:'buttons',left:false,right:false,slide:false,stand:false,tilt:null});try{if(localStorage.getItem(KEPT)==='tilt')this.mode='tilt'}catch(e){}
    document.head.append(el('style','',null,STYLE));const G=this.e=el('div');G.id='glass';document.getElementById('card').before(G);
    this.b={};for(const[k,name,html]of[['l','Left',arrow('M15 4 7 12l8 8')],['r','Right',arrow('M9 4l8 8-8 8')],['stand','Stand'],['slide','Slide'],['jab','Punch']]){const b=this.b[k]=el('div','g_b g_'+k,G,html?'':name);b.setAttribute('role','button');b.setAttribute('aria-label',name);if(html)b.innerHTML=html;
      b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});   // or a long press brings up the magnifying glass
      b.addEventListener('pointerdown',e=>{e.preventDefault();this.pts.set(e.pointerId,k);this.read();if(k==='jab')jab();take(k==='stand'?'u':k==='l'||k==='r'?k:'s')})}
    // a thumb may roll from one arrow to the other, and from Slide to Stand, without being lifted
    this.pts=new Map();addEventListener('pointermove',e=>{const k=this.pts.get(e.pointerId);if(!k||k==='jab')return;const pair=k==='l'||k==='r'?['l','r']:['slide','stand'],[a,b]=pair.map(n=>{const r=this.b[n].getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)-r.width/2}),to=a<b-6?pair[0]:b<a-6?pair[1]:k;if(to!==k&&(k==='l'||k==='r'||Math.min(a,b)<8)){this.pts.set(e.pointerId,to);this.read()}});
    for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(this.pts.delete(e.pointerId))this.read()});
    const p=el('button','g_pause',G);p.setAttribute('aria-label','Pause');p.innerHTML=arrow('M8 5v14M16 5v14');p.onclick=pause;
    // before the first ride: how to steer. a tap on one of the two is also what a phone wants to see before it lets a page make a sound or feel how it is held
    const F=this.f=el('div','g_first',G),w=el('div','',F);el('b','',w,'Tap to ride');this.how=el('p','',w,'You tuck and push automatically. Hold Stand for grip in the bends, Slide to brake.');this.pick(w,m=>this.steer(m).then(()=>this.begin()));F.hidden=true;F.onclick=e=>{if(!e.target.closest('button'))this.steer(this.mode).then(()=>this.begin())};
    addEventListener('pointerdown',e=>{if(e.pointerType==='touch')this.show(true)},true);addEventListener('blur',()=>this.clear());this.show(GLASS);this.draw()}
  get x(){return!this.on?0:this.mode==='tilt'?steered(this.tilt||0):this.right-this.left}
  pick(at,f){const r=el('div','g_steer',at);r.setAttribute('role','radiogroup');r.setAttribute('aria-label','Steering');for(const[m,t]of[['buttons','Steer with buttons'],['tilt','Steer by tilting']]){const b=say(el('button','',r),t,m);b.dataset.m=m;b.setAttribute('role','radio');b.onclick=()=>f(m)}el('p','g_no',at)}
  read(){const h=new Set(this.pts.values());this.left=h.has('l');this.right=h.has('r');this.slide=h.has('slide');this.stand=h.has('stand');for(const k in this.b)this.b[k].classList.toggle('on',h.has(k))}
  clear(){this.pts.clear();this.read()}
  // what the button for the punch is good for at the moment, and what the one for the slide does on what he rides on. who can lie on it (seen in vehicles.js) lies so low in the picture that on a phone held sideways the speed would stand on his body: there it goes up to the clock
  names(t,slow='Slide',{tucks='Tuck',stands='Stand',seen}={}){document.body.classList.toggle('lying',!!seen?.[0]);for(const[k,x]of[['jab',t],['slide',slow],['stand',stands]]){const b=this.b[k];if(b.told===x)continue;b.told=x;b.textContent=x;b.setAttribute('aria-label',x);if(k==='slide')this.how.textContent=`You ${tucks.toLowerCase()} and push automatically. Hold ${stands} for grip in the bends, ${x} to ${x==='Slide'?'brake':'slow down'}.`}}
  // where the buttons are at the moment, for a camera that has to see past them (SHAPE in game.js), and a word that changes whenever they can have moved
  get boxes(){return this.on?Object.values(this.b).map(b=>b.getBoundingClientRect()).filter(r=>r.width).map(r=>({x:r.left,y:r.top,w:r.width,h:r.height})):[]}
  get lies(){return[innerWidth,innerHeight,this.on,this.mode,document.body.classList.contains('watching')].join()}
  show(on){if(on===this.on)return;this.on=on;document.body.classList.toggle('touch',on);if(!on)this.clear()}
  first(on){if(this.f.hidden===on)this.f.hidden=!on}
  begin(){awake();this.take('s')}
  // an iPhone asks its owner whether the page may feel how it is held, and only from within a tap, once each time the page is loaded. where there is nothing to feel it stays with the buttons, and says so
  async steer(m){this.wake();let no='';if(m==='tilt'&&!this.feels){const E=globalThis.DeviceOrientationEvent;let ok=!!E;if(E?.requestPermission)try{ok=await E.requestPermission()==='granted';if(!ok)no='The phone does not allow it. Steering with buttons.'}catch(e){ok=false}
      if(ok)ok=await new Promise(f=>{const t=setTimeout(()=>f(false),1200);addEventListener('deviceorientation',e=>{if(e.beta===null||e.gamma===null)return;this.tilt=level(e.beta,e.gamma,globalThis.orientation??screen.orientation?.angle??0);if(!this.feels){this.feels=true;clearTimeout(t);f(true)}})});
      if(!ok){m='buttons';no||='This device does not feel how it is held. Steering with buttons.'}}
    this.mode=m;this.no=no;this.clear();try{localStorage.setItem(KEPT,m)}catch(e){}this.draw()}
  draw(){document.body.classList.toggle('tilt',this.mode==='tilt');for(const b of document.querySelectorAll('.g_steer button'))b.setAttribute('aria-checked',b.dataset.m===this.mode);for(const p of document.querySelectorAll('.g_no'))p.textContent=this.no||''}
}

// ---------- how it looks. the display makes room for the thumbs: the speed goes to the middle of the lower edge, the points go up to the clock
const STYLE=`@media (max-height:480px){body{--under:108px}}#glass{--g:clamp(62px,19vmin,96px);--s:max(18px,3vw);--b:max(16px,4.5vh);position:fixed;inset:0;display:none;pointer-events:none;transition:opacity .25s}.touch #glass{display:block}.over #glass{opacity:0}.over #glass *{pointer-events:none!important}
.g_b,.g_pause{position:absolute;display:grid;place-content:center;padding:0;border:0;border-radius:50%;width:var(--g);height:var(--g);background:#060b1759;box-shadow:inset 0 0 0 2px #fff7e8a6;color:#fff7e8;font-family:inherit;font-weight:650;font-size:clamp(14px,4vmin,19px);line-height:1;letter-spacing:-.01em;pointer-events:auto;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.g_b.on{background:#ffe9c2;color:#10141c}
#glass .ic{width:1.25em;height:1.25em;stroke-width:1.9}#glass svg:not(.ic){width:calc(var(--g)*.46);height:calc(var(--g)*.46);fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.g_l{left:var(--s);bottom:var(--b)}.g_r{left:calc(var(--s) + var(--g) + 14px);bottom:var(--b)}
.g_slide{right:var(--s);bottom:var(--b);width:calc(var(--g)*1.25);height:calc(var(--g)*1.25)}.g_stand{right:calc(var(--s) + var(--g)*1.25 + 14px);bottom:var(--b)}.g_jab{right:var(--s);bottom:calc(var(--b) + var(--g)*1.25 + 10px);width:calc(var(--g)*.86);height:calc(var(--g)*.86)}
.watching .g_b{display:none}.tilt :is(.g_l,.g_r){display:none}.tilt .g_stand{right:auto;left:var(--s);width:calc(var(--g)*1.25);height:calc(var(--g)*1.25)}
#glass .g_pause{width:44px;height:44px;top:max(14px,2.4vh);right:calc(max(24px,2.4vw) + clamp(110px,17vh,210px) + 10px);cursor:pointer}#glass .g_pause svg{width:22px;height:22px}
@media (max-aspect-ratio:1/1){#glass{--b:104px}.g_stand{right:var(--s);bottom:calc(var(--b) + var(--g)*1.25 + 12px)}.g_jab{right:calc(var(--s) + var(--g) + 12px);bottom:calc(var(--b) + var(--g)*1.25 + 20px)}.tilt .g_stand{bottom:var(--b)}.tilt .g_jab{right:var(--s);bottom:calc(var(--b) + var(--g)*1.25 + 12px)}}
.g_first{position:absolute;inset:0;display:grid;place-items:start center;padding:9vh 20px 0;text-align:center;pointer-events:auto;background:linear-gradient(#060b17d9,#060b1799 50%,#060b1700 80%)}.g_first[hidden]{display:none}.g_first b{display:block;font-size:clamp(32px,9vmin,60px);font-weight:700;letter-spacing:-.04em;line-height:1}.g_first p{max-width:30em;margin:10px auto 0;font-size:clamp(15px,4vmin,20px);font-weight:500;line-height:1.35;text-wrap:balance}
.g_steer{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:18px}.g_steer button{min-height:48px;padding:0 1.2em;border:2px solid #ffe9c2;border-radius:8px;background:#060b1799;color:#ffe9c2;font:inherit;font-size:clamp(16px,4.2vmin,21px);font-weight:650;letter-spacing:-.01em;white-space:nowrap;cursor:pointer;pointer-events:auto;touch-action:manipulation}.g_steer button[aria-checked=true]{background:#ffe9c2;color:#10141c}.g_no{min-height:1.35em;color:#ffcf85}
.touch #tip{display:none}body.touch:has(#hold:not([hidden])) :is(#pop,#sl,#glass){opacity:0!important;transition:none}
.touch #speed{left:50%;transform:translateX(-50%);width:max-content;bottom:30px}.touch #mph{font-size:clamp(34px,10vmin,60px)}.touch #lee{position:absolute;left:100%;white-space:nowrap}.touch #sl{bottom:calc(38px + clamp(34px,10vmin,60px))}.touch #points{right:auto;left:max(28px,3vw);top:calc(max(20px,3vh) + var(--under,132px));bottom:auto;display:flex;flex-direction:row-reverse;align-items:baseline;justify-content:flex-end}.touch #x{margin:0 0 0 .5em}
@media (min-aspect-ratio:1/1){.touch.lying #speed{left:max(28px,3vw);transform:none;bottom:auto;top:calc(max(20px,3vh) + var(--under,132px) + 44px)}.touch.lying #mph{text-align:left;min-width:0}.touch.lying #lee{margin-left:.6em}body.touch.lying #sl{left:max(28px,3vw);right:auto;transform:none;text-align:left;bottom:auto;top:calc(max(20px,3vh) + var(--under,132px) + 52px + clamp(34px,10vmin,60px))}}
body.touch:not(.over):not(:has(#start:not([hidden]):not(.gone))) #by{left:50%;right:auto;transform:translateX(-50%);width:max-content;bottom:10px;text-align:center;font-size:11px;line-height:1.2}body.touch:not(.over):not(:has(#start:not([hidden]):not(.gone))) #by :is(b,span){display:inline}body.touch:not(.over):not(:has(#start:not([hidden]):not(.gone))) #by span::before{content:', '}`;
