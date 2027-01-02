// The way through every menu: the start screen, the wardrobe, the pause, the options, the end of a ride, the lobby. Whatever can be clicked or tapped there can be reached with a gamepad and with the arrow keys as well: stick, cross or arrows go to the next thing in that direction, the lowest button, enter or space presses it, the right button or esc goes back. So no menu needs a key of its own.
// open() puts a menu on top of those that are open, and only the uppermost one hears anything. While one is open the ride hears neither stick nor arrows (busy)
import {read,one,pads} from './pad.js';
const S=[],top=()=>{while(S.length&&!S.at(-1).roots.some(r=>r.isConnected))S.pop();return S.at(-1)},WHAT='button:not(:disabled),input:not([readonly])',FAR=.55,now=()=>performance.now();
// what is in use is framed as long as somebody chooses by keys or gamepad
const ring=on=>document.body.classList.toggle('rings',on);
const seen=e=>!!e?.isConnected&&!e.disabled&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
// a group of things of which one is chosen: going on inside of it chooses, and who comes to it from outside comes to the chosen one
const groupOf=e=>e?.closest?.('[role=radiogroup],[role=tablist]'),chosen=g=>g.querySelector('[aria-checked=true],[aria-selected=true]')||g.querySelector(WHAT);
const all=(m,pad)=>m.roots.flatMap(r=>[...r.matches(WHAT)?[r]:[],...r.querySelectorAll(WHAT)]).filter(e=>seen(e)&&!e.closest('[aria-hidden=true]')&&!(pad&&e.tagName==='INPUT'&&!e.closest('.lb')));
const here=m=>{if(seen(m.at)&&m.roots.some(r=>r.contains(m.at)))return m.at;const c=m.group?.isConnected&&chosen(m.group);return m.at=seen(c)?c:[m.first?.()].find(seen)||all(m)[0]||null};
// nothing is framed any more but e: on the whole page, or in the part of the one whose hand it is
const dark=(m,e)=>(m.hand?m.roots:[document]).forEach(r=>r.querySelectorAll('.lit').forEach(o=>o!==e&&o.classList.remove('lit')));
const light=(m,e,pad)=>{if(!e)return;dark(m,e);m.at=e;m.group=groupOf(e);e.classList.add('lit');if(!m.hand&&(e.tagName!=='INPUT'||!pad))e.focus({preventScroll:true});if(m.scrolls)e.scrollIntoView({block:'nearest'});m.lit?.(e)};
// the thing in use, framed again after the page has made it anew
const frame=()=>{const t=top();if(!t||!document.body.classList.contains('rings'))return;for(const m of t.hands||[t]){const e=here(m);if(e&&!e.classList.contains('lit')){dark(m,e);e.classList.add('lit')}}};
// dx, dy: one of them is -1 or 1. whoever comes from above or below to things marked data-first begins with the first of them
const go=(m,dx,dy,pad)=>{const at=here(m);if(!at)return;const g=groupOf(at),L=all(m,pad),R=e=>e.getBoundingClientRect(),a=R(at),mid=(r,x)=>x?r.left+r.width/2:r.top+r.height/2;
  if(g){const l=L.filter(e=>groupOf(e)===g),row=l.length>1&&Math.abs(mid(R(l[0]))-mid(R(l[1])))<a.height/2,to=(row?dx:dy)&&l[l.indexOf(at)+(row?dx:dy)];if(to){light(m,to,pad);to.click();frame();return}}
  let best=null,least=1e9;for(const e of L){if(e===at||g&&groupOf(e)===g)continue;const r=R(e),q=dy&&groupOf(e)?R(groupOf(e)):r,d=dx?dx>0?r.left-a.right:a.left-r.right:dy>0?r.top-a.bottom:a.top-r.bottom,side=dx?Math.max(r.top-a.bottom,a.top-r.bottom,0):Math.max(q.left-a.right,a.left-q.right,0);   // up and down a group counts as wide as it is, not only where its buttons are
    
    if(d<-Math.min(r.height,a.height)/2||(mid(r,dx)-mid(a,dx))*(dx||dy)<3||dx&&side)continue;const k=Math.max(0,d)+side*2.5+Math.abs(mid(r,!dx)-mid(a,!dx))*.05;if(k<least){least=k;best=e}}
  best||=m.over?.(at,dx,dy);if(dy&&best)best=best.closest('[data-first]')?.querySelector(WHAT)||best;if(seen(best)){const o=groupOf(best);light(m,o&&o!==g?chosen(o):best,pad)}else light(m,at,pad)};
const press=(m,pad)=>{if(m.wait&&now()-m.t<m.wait)return;const e=here(m);if(!e||m.enter?.(e))return;if(e.tagName==='INPUT')pad?e.dispatchEvent(new Event('write')):e.focus();else e.click();frame()};

// roots: the elements it consists of. first: what is in use at first. back: the way out. enter(e): something else than a click when e is pressed, if it answers true. over(e,dx,dy): where it goes on when nothing lies in that direction. keys(e): any other key. pad: {name of a button: what it does}. lit(e): e is in use now
// alone: no other key gets through to what lies below. scrolls: it may be longer than the screen. wait: ms in which nothing can be pressed yet, for a button that was still in use when it opened. shy: enter belongs to somebody else until one has gone through the menu
// hands: several who choose at the same time, each in a part of the page and with a gamepad or a share of the keyboard as on the road (who.js): for each a menu of its own, {roots,first,back,pad}
export const open=(roots,o={})=>{const m={roots:[roots].flat(),at:null,group:null,t:now(),fresh:true,...o};m.hands=o.hands?.map(h=>({at:null,group:null,t:now(),fresh:true,hand:true,...h}));S.push(m);frame();if(!going){going=true;was=null;requestAnimationFrame(tick)}
  return()=>{const i=S.indexOf(m);if(i<0)return;S.splice(i,1);for(const r of m.roots)r.querySelectorAll('.lit').forEach(e=>e.classList.remove('lit'));if(top())top().fresh=true;else ring(false);frame()}};
export const busy=()=>!!top()||spent;

// ---------- the gamepads, all of them together: whoever has one may choose
let going=false,was=null,spent=false;   // spent: the button that closed the last menu is still held, and is not to start a slide
// what the gamepad p does in the menu m, and what it did one picture ago
const STILL=['slide','leave','again','pause','jab','light'],step=(m,p,was)=>{const any=STILL.some(k=>p[k]),y=p.y<-FAR?-1:p.y>FAR?1:0,x=y&&Math.abs(p.y)>=Math.abs(p.x)?0:p.x<-FAR?-1:p.x>FAR?1:0,d=x?'x'+x:y?'y'+y:'',t=now(),hit=k=>was&&p[k]&&!was[k];
  if(any||d)ring(true);if(m.fresh){if(!any&&!d)m.fresh=false;m.held=d}
  else if(d&&(d!==m.held||t>m.next)){m.next=t+(d===m.held?140:380);m.held=d;go(m,x,x?0:y,true)}
  else{m.held=d;const k=['slide','leave','pause','again',...m.pad?.on?['on']:[],'jab','light'].find(hit);if(k){spent=true;if(k==='slide')press(m,true);else if(m.pad?.[k])m.pad[k]();else if(k==='leave'||k==='pause')m.back?.()}}};
// which player the gamepad i, or the share k of the keyboard belongs to
const share=(m,k)=>{const n=m.hands.length,p=Math.min(n,pads());return n-p<2?m.hands[p<n?p:0]:m.hands[p+k]};
const tick=()=>{const p=read(was),m=top();if(!m){spent&&=STILL.some(k=>p[k]);if(!spent){going=false;return}was=p;requestAnimationFrame(tick);return}
  if(m.hands)m.hands.forEach((h,i)=>{const q=one(i,h.was);if(q&&top()===m)step(h,q,h.was);h.was=q});else step(m,p,was);
  frame();was=p;requestAnimationFrame(tick)};

// ---------- the keys
const DIR={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]},since={};
// the shares of the keyboard, for several at once, as on the road: which share, then where to, or nothing to press
const KEYS={KeyA:[0,-1,0],KeyD:[0,1,0],KeyW:[0,0,-1],KeyS:[0,0,1],KeyE:[0],Space:[0],ArrowLeft:[1,-1,0],ArrowRight:[1,1,0],ArrowUp:[1,0,-1],ArrowDown:[1,0,1],Enter:[1],KeyJ:[2,-1,0],KeyL:[2,1,0],KeyI:[2,0,-1],KeyK:[2,0,1],KeyO:[2]};for(const[n,...q]of[[4,-1,0],[6,1,0],[8,0,-1],[5,0,1],[9]])KEYS['Digit'+n]=KEYS['Numpad'+n]=[3,...q];let eaten='';
if(globalThis.document){
  addEventListener('keydown',e=>{const m=top(),c=e.code,stop=()=>{e.preventDefault();e.stopPropagation()};if(!e.repeat)since[c]=now();if(!m){if(e.repeat&&c===eaten)stop();return}
    if(e.metaKey||e.ctrlKey||e.altKey||c==='Tab')return;if(e.target.tagName==='INPUT'){if(m.alone&&c==='Escape'){stop();m.back?.()}return}
    const q=m.hands&&KEYS[c],h=q&&share(m,q[0]);if(q){stop();if(!h||e.repeat&&(q.length<2||!(since[c]>m.t)))return;ring(true);if(q.length>1)go(h,q[1],q[2]);else{eaten=c;press(h)}return}
    const d=DIR[c];if(d){stop();if(e.repeat&&!(since[c]>m.t))return;ring(true);go(m,...d)}   // a key that was held for the ride does not go through the menu
    else if(c==='Enter'||c==='Space'){if(e.target.closest?.('a')||c==='Enter'&&m.shy&&!m.roots.some(r=>r.contains(e.target)))return;stop();eaten=c;if(!e.repeat)press(m)}
    else if(c==='Escape'&&m.back){stop();if(!e.repeat)m.back()}else{if(!e.repeat&&m.keys?.(e))stop();else if(m.alone)e.stopPropagation()}},true);
  // some browsers click on a button only when the space bar is let go
  addEventListener('keyup',e=>{if(e.code===eaten){eaten='';if(e.code==='Space')e.preventDefault()}},true);
  addEventListener('pointerdown',()=>ring(false),true);
  // whoever goes by the tab key or clicks goes on from there
  addEventListener('focusin',e=>{const m=top();const h=m?.hands?.find(h=>h.roots.some(r=>r.contains(e.target)))||m;if(h&&e.target.matches?.(WHAT)&&h.roots.some(r=>r.contains(e.target))&&!e.target.closest('[aria-hidden=true]')){h.at=e.target;h.group=groupOf(e.target);h.lit?.(e.target)}});
  // a name has been written: on from there is what the menu begins with, not the same field once more
  addEventListener('focusout',e=>{const m=top();if(m&&e.target.tagName==='INPUT'&&m.at===e.target)m.at=m.group=null});
  document.head.append(Object.assign(document.createElement('style'),{textContent:'.rings .lit{outline:3px solid var(--c,#ffc46b)!important;outline-offset:3px}.rings :is(#p_list,#p_light,#s_crew,#s_when) .lit{outline-offset:-3px!important}'}))}
