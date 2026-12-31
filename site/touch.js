// For whoever rides with his fingers, on a phone or a tablet: buttons on the glass, and steering by a slider or by tilting the device like a steering wheel.
// Nobody has to hold a button to go fast: he tucks and pushes by himself. "Stand" gets him up for as long as it is held, "Slide" throws the board across, "Punch" hits. Steering is two buttons, or a slider that says how far he leans, or nothing at all when it is done by tilting; then "Stand" moves over to the free thumb.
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
// the slider: how far the thumb is from its middle, -1 to 1, is how much he steers: half way is half. close to the middle he rides straight on, or no thumb would find it
const STILL=.06;export const slid=p=>Math.sign(p)*clamp((Math.abs(p)-STILL)/(1-STILL),0,1);
// who has not chosen yet steers with the first one
export const MODES=['slider','buttons','tilt'];const KEPT='low-sun-steer',el=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(t==='button')e.type='button';p?.append(e);return e},arrow=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

// the screen must not go dark on somebody who only tilts, or who waits for the start. a phone may allow it only from within a tap, so it is asked again
let lock=null,asked=false;const stay=()=>{if(!document.hidden&&(!lock||lock.released))navigator.wakeLock?.request('screen').then(l=>{lock=l},()=>{})};export const awake=()=>{if(!GLASS)return;stay();if(!asked){asked=true;document.addEventListener('visibilitychange',stay)}};
export class Glass{
  // take(k): something was pressed, k as for the keys: l, r, u or s. jab: a punch. wake: the sound may begin. pause: the button for it
  constructor({take,jab,wake,pause}){Object.assign(this,{take,wake,on:false,mode:MODES[0],left:false,right:false,slide:false,stand:false,tilt:null});this.hand=null;this.slid=0;try{const m=localStorage.getItem(KEPT);if(MODES.includes(m))this.mode=m}catch(e){}
    document.head.append(el('style','',null,STYLE));const G=this.e=el('div');G.id='glass';document.getElementById('card').before(G);
    this.slider(G);this.b={};for(const[k,name,html]of[['l','Left',arrow('M15 4 7 12l8 8')],['r','Right',arrow('M9 4l8 8-8 8')],['stand','Stand'],['slide','Slide'],['jab','Punch']]){const b=this.b[k]=el('div','g_b g_'+k,G,html?'':name);b.setAttribute('role','button');b.setAttribute('aria-label',name);if(html)b.innerHTML=html;
      b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});   // or a long press brings up the magnifying glass
      b.addEventListener('pointerdown',e=>{e.preventDefault();this.pts.set(e.pointerId,k);this.read();if(k==='jab')jab();take(k==='stand'?'u':k==='l'||k==='r'?k:'s')})}
    // a thumb may roll from one arrow to the other, and from Slide to Stand, without being lifted
    this.pts=new Map();addEventListener('pointermove',e=>{const k=this.pts.get(e.pointerId);if(!k||k==='jab')return;const pair=k==='l'||k==='r'?['l','r']:['slide','stand'],[a,b]=pair.map(n=>{const r=this.b[n].getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)-r.width/2}),to=a<b-6?pair[0]:b<a-6?pair[1]:k;if(to!==k&&(k==='l'||k==='r'||Math.min(a,b)<8)){this.pts.set(e.pointerId,to);this.read()}});
    for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(this.pts.delete(e.pointerId))this.read()});
    const p=el('button','g_pause',G);p.setAttribute('aria-label','Pause');p.innerHTML=arrow('M8 5v14M16 5v14');p.onclick=pause;
    // before the first ride: how to steer. a tap on one of the two is also what a phone wants to see before it lets a page make a sound or feel how it is held
    const F=this.f=el('div','g_first',G),w=el('div','',F);el('b','',w,'Tap to ride');this.how=el('p','',w,'You tuck and push automatically. Hold Stand for grip in the bends, Slide to brake.');this.pick(w,m=>this.steer(m).then(()=>this.begin()));F.hidden=true;F.onclick=e=>{if(!e.target.closest('button'))this.steer(this.mode).then(()=>this.begin())};
    addEventListener('pointerdown',e=>{if(e.pointerType==='touch')this.show(true)},true);addEventListener('blur',()=>this.clear());this.show(GLASS);this.draw()}
  get x(){return!this.on?0:this.mode==='tilt'?steered(this.tilt||0):this.mode==='slider'?this.slid:this.right-this.left}
  // the thumb itself is smooth, so he may follow it sooner than a button
  get fine(){return this.on&&this.mode==='slider'}
  // the whole corner at the left takes the thumb, so nobody has to look for the slider. on it he leans at once as far as it was touched, beside it the slider comes to the thumb, with its middle under it. let go: straight on
  slider(G){const z=this.zone=el('div','g_zone',G),t=this.track=el('div','g_track',z);t.setAttribute('role','slider');for(const[k,v]of[['label','How far you lean'],['valuemin',-100],['valuemax',100]])t.setAttribute('aria-'+k,v);
    t.innerHTML=`<i class="g_fill"></i>${[-1,-.5,0,.5,1].map(x=>`<i class="g_tick" style="--x:${x}"></i>`).join('')}<i class="g_knob"></i>`;const q=s=>t.querySelector(s);
    z.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
    z.addEventListener('pointerdown',e=>{e.preventDefault();if(this.hand)return;t.style.translate='';t.classList.remove('back');const r=t.getBoundingClientRect(),k=q('.g_knob').offsetWidth,h={id:e.pointerId,mid:r.left+r.width/2,way:(r.width-k)/2};
      if(e.clientX<r.left-8||e.clientX>r.right+8||e.clientY<r.top-14||e.clientY>r.bottom+14){const m=clamp(e.clientX,r.width/2+8,Math.max(r.width/2+8,z.offsetWidth-r.width/2)),y=clamp(e.clientY,innerHeight-z.offsetHeight+r.height/2+8,innerHeight-r.height/2-8);t.style.translate=`${m-h.mid}px ${y-r.top-r.height/2}px`;h.mid=e.clientX}
      this.hand=h;t.classList.add('on');this.slide_(e.clientX);this.take('l')});
    addEventListener('pointermove',e=>{if(this.hand?.id===e.pointerId)this.slide_(e.clientX)});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(this.hand?.id===e.pointerId)this.free()});this.slide_()}
  slide_(at){const h=this.hand,p=h?clamp((at-h.mid)/h.way,-1,1):0,x=this.slid=slid(p),t=this.track;t.style.setProperty('--p',p.toFixed(3));t.style.setProperty('--a',Math.abs(x).toFixed(3));t.classList.toggle('left',x<0);t.classList.toggle('full',Math.abs(x)===1);
    t.setAttribute('aria-valuenow',Math.round(x*100));t.setAttribute('aria-valuetext',x?x<0?'left':'right':'straight on')}
  free(){if(!this.hand)return;this.hand=null;this.track.classList.remove('on');this.track.classList.add('back');this.track.style.translate='';this.slide_()}
  pick(at,f){const r=el('div','g_steer',at);r.setAttribute('role','radiogroup');r.setAttribute('aria-label','Steering');for(const[m,t]of[['slider','Steer with a slider'],['buttons','Steer with buttons'],['tilt','Steer by tilting']]){const b=say(el('button','',r),t,m);b.dataset.m=m;b.setAttribute('role','radio');b.onclick=()=>f(m)}el('p','g_no',at)}
  read(){const h=new Set(this.pts.values());this.left=h.has('l');this.right=h.has('r');this.slide=h.has('slide');this.stand=h.has('stand');for(const k in this.b)this.b[k].classList.toggle('on',h.has(k))}
  clear(){this.free();this.pts.clear();this.read()}
  // what the button for the punch is good for at the moment, and what the one for the slide does on what he rides on
  names(t,slow='Slide'){for(const[k,x]of[['jab',t],['slide',slow]]){const b=this.b[k];if(b.told===x)continue;b.told=x;b.textContent=x;b.setAttribute('aria-label',x);if(k==='slide')this.how.textContent=`You tuck and push automatically. Hold Stand for grip in the bends, ${x} to ${x==='Slide'?'brake':'slow down'}.`}}
  show(on){if(on===this.on)return;this.on=on;document.body.classList.toggle('touch',on);if(!on)this.clear()}
  first(on){if(this.f.hidden===on)this.f.hidden=!on}
  begin(){awake();this.take('s')}
  // an iPhone asks its owner whether the page may feel how it is held, and only from within a tap, once each time the page is loaded. where there is nothing to feel he steers with the slider, and it says so
  async steer(m){this.wake();let no='';if(m==='tilt'&&!this.feels){const E=globalThis.DeviceOrientationEvent;let ok=!!E;if(E?.requestPermission)try{ok=await E.requestPermission()==='granted';if(!ok)no='The phone does not allow it. Steering with the slider.'}catch(e){ok=false}
      if(ok)ok=await new Promise(f=>{const t=setTimeout(()=>f(false),1200);addEventListener('deviceorientation',e=>{if(e.beta===null||e.gamma===null)return;this.tilt=level(e.beta,e.gamma,globalThis.orientation??screen.orientation?.angle??0);if(!this.feels){this.feels=true;clearTimeout(t);f(true)}})});
      if(!ok){m='slider';no||='This device does not feel how it is held. Steering with the slider.'}}
    this.mode=m;this.no=no;this.clear();try{localStorage.setItem(KEPT,m)}catch(e){}this.draw()}
  draw(){for(const m of['tilt','slider'])document.body.classList.toggle(m,this.mode===m);for(const b of document.querySelectorAll('.g_steer button'))b.setAttribute('aria-checked',b.dataset.m===this.mode);for(const p of document.querySelectorAll('.g_no'))p.textContent=this.no||''}
}

// ---------- how it looks. the display makes room for the thumbs: the speed goes to the middle of the lower edge, the points go up to the clock
const STYLE=`@media (max-height:480px){body{--under:108px}}#glass{--g:clamp(62px,19vmin,96px);--s:max(18px,3vw);--b:max(16px,4.5vh);position:fixed;inset:0;display:none;pointer-events:none;transition:opacity .25s}.touch #glass{display:block}.over #glass{opacity:0}.over #glass *{pointer-events:none!important}
.g_b,.g_pause{position:absolute;display:grid;place-content:center;padding:0;border:0;border-radius:50%;width:var(--g);height:var(--g);background:#060b1759;box-shadow:inset 0 0 0 2px #fff7e8a6;color:#fff7e8;font-family:inherit;font-weight:650;font-size:clamp(14px,4vmin,19px);line-height:1;letter-spacing:-.01em;pointer-events:auto;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.g_b.on{background:#ffe9c2;color:#10141c}
#glass .ic{width:1.25em;height:1.25em;stroke-width:1.9}#glass svg:not(.ic){width:calc(var(--g)*.46);height:calc(var(--g)*.46);fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.g_l{left:var(--s);bottom:var(--b)}.g_r{left:calc(var(--s) + var(--g) + 14px);bottom:var(--b)}
.g_slide{right:var(--s);bottom:var(--b);width:calc(var(--g)*1.25);height:calc(var(--g)*1.25)}.g_stand{right:calc(var(--s) + var(--g)*1.25 + 14px);bottom:var(--b)}.g_jab{right:var(--s);bottom:calc(var(--b) + var(--g)*1.25 + 10px);width:calc(var(--g)*.86);height:calc(var(--g)*.86)}
.watching :is(.g_b,.g_zone){display:none}:is(.tilt,.slider) :is(.g_l,.g_r){display:none}
.g_zone{display:none;position:absolute;left:0;bottom:0;width:44%;height:66%;pointer-events:auto;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.slider .g_zone{display:block}
.g_track{--hot:color-mix(in oklab,#ffe9c2,#ff7a1f calc(min(1,var(--a,0)*1.2)*100%));--k:calc(var(--g)*.82);--w:clamp(196px,29vw,270px);--go:calc((var(--w) - var(--k))/2*var(--p,0));position:absolute;left:var(--s);bottom:calc(var(--b) + 4px);width:var(--w);height:var(--k);border-radius:99px;background:#060b1759;box-shadow:inset 0 0 0 2px #fff7e88c;color:#fff7e8}.g_track.back{transition:translate .2s}.g_track i{position:absolute;pointer-events:none}
/* the further he leans, the warmer it gets: a band from the middle to the thumb, and light round the knob, which is larger under a thumb so that some of it is seen. all the way: a ring */
.g_knob{left:calc(50% - var(--k)/2 + var(--go));top:0;width:var(--k);height:var(--k);border-radius:50%;background:#060b1780;box-shadow:inset 0 0 0 3px #ffe9c2;transition:scale .12s}.on .g_knob{scale:1.16;background:radial-gradient(circle,#fff7e8 25%,var(--hot) 72%);box-shadow:0 0 calc(6px + 26px*var(--a,0)) calc(8px*var(--a,0)) color-mix(in srgb,var(--hot) 70%,#0000)}
.g_track.on.full .g_knob{box-shadow:0 0 0 4px #060b1799,0 0 0 8px var(--hot),0 0 34px 12px #ff7a1fb3}.g_track.on{background:#060b178c;box-shadow:inset 0 0 0 2px var(--hot)}
.g_fill{left:calc(50% + min(0px,var(--go)) - var(--l,0px));top:5px;bottom:5px;width:calc(max(var(--go),-1*var(--go)) + var(--k)/2 - 5px);opacity:0;border-radius:0 99px 99px 0;background:linear-gradient(90deg,color-mix(in srgb,var(--hot) 22%,#0000),var(--hot))}.g_track.left{--l:calc(var(--k)/2 - 5px)}.left .g_fill{border-radius:99px 0 0 99px;background:linear-gradient(270deg,color-mix(in srgb,var(--hot) 22%,#0000),var(--hot))}.on .g_fill{opacity:min(1,var(--a,0)*4)}
.g_tick{left:calc(50% - 1px + (var(--w) - var(--k))/2*var(--x));top:calc(50% - 6px);width:2px;height:12px;background:#fff7e899}.back .g_knob{transition:left .14s,scale .14s}
.tilt .g_stand{right:auto;left:var(--s);width:calc(var(--g)*1.25);height:calc(var(--g)*1.25)}
#glass .g_pause{width:44px;height:44px;top:max(14px,2.4vh);right:calc(max(24px,2.4vw) + clamp(110px,17vh,210px) + 10px);cursor:pointer}#glass .g_pause svg{width:22px;height:22px}
/* upright there is not room for three beside each other: the button for the pause goes into the corner, the map under it, and what is written about the way stays clear of both */
@media (max-aspect-ratio:1/1){.touch{--map:clamp(96px,16vh,220px);--under:calc(40px + 9vh)}#glass .g_pause{right:max(20px,2.4vw)}.touch :is(#map,.map){top:calc(max(14px,2.4vh) + 52px);right:max(20px,2.4vw);width:clamp(84px,26vw,200px);height:var(--map)}.touch :is(#pop,.d_pop){top:calc(max(14px,2.4vh) + 66px + var(--map))}.touch .togo p{font-size:clamp(12px,3.95vw,24px)}.touch .togo .t_road{max-width:50vw}}
@media (max-aspect-ratio:1/1){#glass{--b:104px}.g_stand{right:var(--s);bottom:calc(var(--b) + var(--g)*1.25 + 12px)}.g_jab{right:calc(var(--s) + var(--g) + 12px);bottom:calc(var(--b) + var(--g)*1.25 + 20px)}.tilt .g_stand{bottom:var(--b)}.tilt .g_jab{right:var(--s);bottom:calc(var(--b) + var(--g)*1.25 + 12px)}}
.g_first{position:absolute;inset:0;display:grid;place-items:start center;padding:9vh 20px 0;text-align:center;pointer-events:auto;background:linear-gradient(#060b17d9,#060b1799 50%,#060b1700 80%)}.g_first[hidden]{display:none}.g_first b{display:block;font-size:clamp(32px,9vmin,60px);font-weight:700;letter-spacing:-.04em;line-height:1}.g_first p{max-width:30em;margin:10px auto 0;font-size:clamp(15px,4vmin,20px);font-weight:500;line-height:1.35;text-wrap:balance}
.g_steer{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:18px}.g_steer button{min-height:48px;padding:0 1.2em;border:2px solid #ffe9c2;border-radius:8px;background:#060b1799;color:#ffe9c2;font:inherit;font-size:clamp(16px,4.2vmin,21px);font-weight:650;letter-spacing:-.01em;white-space:nowrap;cursor:pointer;pointer-events:auto;touch-action:manipulation}.g_steer button[aria-checked=true]{background:#ffe9c2;color:#10141c}.g_no{min-height:1.35em;color:#ffcf85}
.touch #tip{display:none}body.touch:has(#hold:not([hidden])) :is(#pop,#sl,#glass){opacity:0!important;transition:none}
.touch #speed{left:50%;transform:translateX(-50%);width:max-content;bottom:30px}.touch #mph{font-size:clamp(34px,10vmin,60px)}.touch #lee{position:absolute;left:100%;white-space:nowrap}.touch #sl{bottom:calc(38px + clamp(34px,10vmin,60px))}.touch #points{right:auto;left:max(28px,3vw);top:calc(max(20px,3vh) + var(--under,132px));bottom:auto;display:flex;flex-direction:row-reverse;align-items:baseline;justify-content:flex-end}.touch #x{margin:0 0 0 .5em}
body.touch:not(.over):not(:has(#start:not([hidden]):not(.gone))) #by{left:50%;right:auto;transform:translateX(-50%);width:max-content;bottom:10px;text-align:center;font-size:11px;line-height:1.2}body.touch:not(.over):not(:has(#start:not([hidden]):not(.gone))) #by :is(b,span){display:inline}body.touch:not(.over):not(:has(#start:not([hidden]):not(.gone))) #by span::before{content:', '}`;
