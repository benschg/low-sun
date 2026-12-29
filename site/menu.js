// The way through every menu: the start screen, the wardrobe, the pause, the options, the end of a ride, the lobby. Whatever can be clicked or tapped there can be reached with a gamepad and with the arrow keys as well: stick, cross or arrows go to the next thing in that direction, the lowest button, enter or space presses it, the right button or esc goes back. So no menu needs a key of its own.
// open() puts a menu on top of those that are open, and only the uppermost one hears anything. While one is open the ride hears neither stick nor arrows (busy)
import {read} from './pad.js';
const S=[],top=()=>{while(S.length&&!S.at(-1).roots.some(r=>r.isConnected))S.pop();return S.at(-1)},WHAT='button:not(:disabled),input:not([readonly])',FAR=.55,now=()=>performance.now();
// what is in use is framed as long as somebody chooses by keys or gamepad
const ring=on=>document.body.classList.toggle('rings',on);
const seen=e=>!!e?.isConnected&&!e.disabled&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
// a group of things of which one is chosen: going on inside of it chooses, and who comes to it from outside comes to the chosen one
const groupOf=e=>e?.closest?.('[role=radiogroup],[role=tablist]'),chosen=g=>g.querySelector('[aria-checked=true],[aria-selected=true]')||g.querySelector(WHAT);
const all=(m,pad)=>m.roots.flatMap(r=>[...r.matches(WHAT)?[r]:[],...r.querySelectorAll(WHAT)]).filter(e=>seen(e)&&!e.closest('[aria-hidden=true]')&&!(pad&&e.tagName==='INPUT'&&!e.closest('.lb')));
const here=m=>{if(seen(m.at)&&m.roots.some(r=>r.contains(m.at)))return m.at;const c=m.group?.isConnected&&chosen(m.group);return m.at=seen(c)?c:[m.first?.()].find(seen)||all(m)[0]||null};
const light=(m,e,pad)=>{if(!e)return;document.querySelectorAll('.lit').forEach(o=>o!==e&&o.classList.remove('lit'));m.at=e;m.group=groupOf(e);e.classList.add('lit');if(e.tagName!=='INPUT'||!pad)e.focus({preventScroll:true});if(m.scrolls)e.scrollIntoView({block:'nearest'});m.lit?.(e)};
// the thing in use, framed again after the page has made it anew
const frame=()=>{const m=top();if(!m||!document.body.classList.contains('rings'))return;const e=here(m);if(e&&!e.classList.contains('lit')){document.querySelectorAll('.lit').forEach(o=>o.classList.remove('lit'));e.classList.add('lit')}};
// dx, dy: one of them is -1 or 1
const go=(m,dx,dy,pad)=>{const at=here(m);if(!at)return;const g=groupOf(at),L=all(m,pad),R=e=>e.getBoundingClientRect(),a=R(at),mid=(r,x)=>x?r.left+r.width/2:r.top+r.height/2;
  if(g){const l=L.filter(e=>groupOf(e)===g),row=l.length>1&&Math.abs(mid(R(l[0]))-mid(R(l[1])))<a.height/2,to=(row?dx:dy)&&l[l.indexOf(at)+(row?dx:dy)];if(to){light(m,to,pad);to.click();frame();return}}
  let best=null,least=1e9;for(const e of L){if(e===at||g&&groupOf(e)===g)continue;const r=R(e),d=dx?dx>0?r.left-a.right:a.left-r.right:dy>0?r.top-a.bottom:a.top-r.bottom,side=dx?Math.max(r.top-a.bottom,a.top-r.bottom,0):Math.max(r.left-a.right,a.left-r.right,0);
    if(d<-Math.min(r.height,a.height)/2||(mid(r,dx)-mid(a,dx))*(dx||dy)<3||dx&&side)continue;const k=Math.max(0,d)+side*2.5+Math.abs(mid(r,!dx)-mid(a,!dx))*.05;if(k<least){least=k;best=e}}
  best||=m.over?.(at,dx,dy);if(seen(best)){const o=groupOf(best);light(m,o&&o!==g?chosen(o):best,pad)}else light(m,at,pad)};
const press=(m,pad)=>{if(m.wait&&now()-m.t<m.wait)return;const e=here(m);if(!e||m.enter?.(e))return;if(e.tagName==='INPUT')pad?e.dispatchEvent(new Event('write')):e.focus();else e.click();frame()};

// roots: the elements it consists of. first: what is in use at first. back: the way out. enter(e): something else than a click when e is pressed, if it answers true. over(e,dx,dy): where it goes on when nothing lies in that direction. keys(e): any other key. pad: {name of a button: what it does}. lit(e): e is in use now
// alone: no other key gets through to what lies below. scrolls: it may be longer than the screen. wait: ms in which nothing can be pressed yet, for a button that was still in use when it opened. shy: enter belongs to somebody else until one has gone through the menu
export const open=(roots,o={})=>{const m={roots:[roots].flat(),at:null,group:null,t:now(),fresh:true,...o};S.push(m);frame();if(!going){going=true;was=null;requestAnimationFrame(tick)}
  return()=>{const i=S.indexOf(m);if(i<0)return;S.splice(i,1);for(const r of m.roots)r.querySelectorAll('.lit').forEach(e=>e.classList.remove('lit'));if(top())top().fresh=true;else ring(false);frame()}};
export const busy=()=>!!top()||spent;

// ---------- the gamepads, all of them together: whoever has one may choose
let going=false,was=null,spent=false,held='',next=0;   // spent: the button that closed the last menu is still held, and is not to start a slide
const tick=()=>{const p=read(was),any=p.slide||p.leave||p.again||p.pause||p.jab||p.light,m=top();if(!m){spent&&=any;if(!spent){going=false;return}was=p;requestAnimationFrame(tick);return}
  const y=p.y<-FAR?-1:p.y>FAR?1:0,x=y&&Math.abs(p.y)>=Math.abs(p.x)?0:p.x<-FAR?-1:p.x>FAR?1:0,d=x?'x'+x:y?'y'+y:'',t=now(),hit=k=>was&&p[k]&&!was[k];
  if(any||d)ring(true);if(m.fresh){if(!any&&!d)m.fresh=false;held=d}
  else if(d&&(d!==held||t>next)){next=t+(d===held?140:380);held=d;go(m,x,x?0:y,true)}
  else{held=d;const k=['slide','leave','pause','again','jab','light'].find(hit);if(k){spent=true;if(k==='slide')press(m,true);else if(m.pad?.[k])m.pad[k]();else if(k==='leave'||k==='pause')m.back?.()}}
  frame();was=p;requestAnimationFrame(tick)};

// ---------- the keys
const DIR={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]},since={};let eaten='';
if(globalThis.document){
  addEventListener('keydown',e=>{const m=top(),c=e.code,stop=()=>{e.preventDefault();e.stopPropagation()};if(!e.repeat)since[c]=now();if(!m){if(e.repeat&&c===eaten)stop();return}
    if(e.metaKey||e.ctrlKey||e.altKey||c==='Tab')return;if(e.target.tagName==='INPUT'){if(m.alone&&c==='Escape'){stop();m.back?.()}return}
    const d=DIR[c];if(d){stop();if(e.repeat&&!(since[c]>m.t))return;ring(true);go(m,...d)}   // a key that was held for the ride does not go through the menu
    else if(c==='Enter'||c==='Space'){if(e.target.closest?.('a')||c==='Enter'&&m.shy&&!m.roots.some(r=>r.contains(e.target)))return;stop();eaten=c;if(!e.repeat)press(m)}
    else if(c==='Escape'&&m.back){stop();if(!e.repeat)m.back()}else{if(!e.repeat&&m.keys?.(e))stop();else if(m.alone)e.stopPropagation()}},true);
  // some browsers click on a button only when the space bar is let go
  addEventListener('keyup',e=>{if(e.code===eaten){eaten='';if(e.code==='Space')e.preventDefault()}},true);
  addEventListener('pointerdown',()=>ring(false),true);
  // whoever goes by the tab key or clicks goes on from there
  addEventListener('focusin',e=>{const m=top();if(m&&e.target.matches?.(WHAT)&&m.roots.some(r=>r.contains(e.target))&&!e.target.closest('[aria-hidden=true]')){m.at=e.target;m.group=groupOf(e.target);m.lit?.(e.target)}});
  document.head.append(Object.assign(document.createElement('style'),{textContent:'.rings .lit{outline:3px solid #ffc46b!important;outline-offset:3px}.rings :is(#p_list,#p_light,#s_crew) .lit{outline-offset:-3px!important}'}))}
