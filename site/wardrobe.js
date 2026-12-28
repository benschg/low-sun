// The wardrobe on the start screen: skin, shirt, trousers, shoes, helmet, stance and build for each of the four riders. Beside it stands the rider himself (fitting.js) and wears what is chosen. What there is to choose from stands in looks.js.
import {WARDROBE,looks,keep,plain,build} from './looks.js';import {BUILDS,GAINS} from './builds.js';
import {fitting} from './fitting.js';
const $=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;p?.append(e);return e};
const css=(c,k=1.45)=>`rgb(${c.map(v=>Math.round(255*Math.min(1,v*k)**(1/2.2))).join()})`,SKIN=[.330,.200,.132],skin=i=>css(WARDROBE[0].list[i].c[0].map((m,j)=>Math.min(m*SKIN[j],[.72,.60,.52][j])),1.6);
// ---------- the panel
// rider: fetches him (main.js), and says how much of him has come
export function wardrobe(host,done,rider){const E=$('div','wear',host);E.setAttribute('role','dialog');E.setAttribute('aria-label','Style');let who=0,row=1;
  const left=$('div','w_fig',E),cv=$('canvas','',left),note=$('p','',left),right=$('div','w_all',E),tabs=$('div','w_who',right);tabs.setAttribute('role','tablist');$('b','',tabs,'Player');const T=['1','2 / Nico','3','4'].map((n,i)=>{const b=$('button','',tabs,n);b.type='button';b.setAttribute('role','tab');b.onclick=()=>{who=i;show()};return b});
  const rows=WARDROBE.map((w,k)=>{const r=$('div','w_row',right),h=$('div','w_name',r),n=$('b','',h,w.name),v=$('span','',h),c=$('div','w_set',r);c.setAttribute('role','radiogroup');c.setAttribute('aria-label',w.name);const B=w.list.map((q,i)=>{const b=$('button',q.c?q.high?'w_high':'':'w_word',c,q.c?'':q.n);b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-label',q.n);b.title=q.n;if(q.c){const a=k===0?skin(i):css(q.c[0]),z=k===0?a:css(q.c[/* the high-top is of the first and the third of its colours, the low shoe of the first two */q.high?2:1]||q.c[0]);b.style.background=`linear-gradient(135deg,${a} 0 58%,${z} 58%)`}b.onclick=()=>{looks[who][k]=i;row=k;keep();show()};return b});
    // the builds: under the words what the chosen one is good at, three bars
    const says=w.key==='build'&&$('div','w_says',r),bars=says&&GAINS.map(g=>$('i','',$('span','',says,g)));if(says)says.setAttribute('role','img');
    return{r,v,B,at:()=>says?BUILDS.indexOf(build(who)):looks[who][k],tell:says&&(i=>{const q=BUILDS[i].says;bars.forEach((b,j)=>b.style.setProperty('--k',q[j]/5));says.setAttribute('aria-label',GAINS.map((g,j)=>`${g} ${q[j]} of 5`).join(', '));v.textContent=who===1?'Nico himself stays Strong':''})}});
  const end=$('div','w_end',right),act=(t,f,c='')=>{const b=$('button',c,end,t);b.type='button';b.onclick=f;return b};
  const mix=()=>{WARDROBE.forEach((w,k)=>{if(k&&w.key!=='stance')looks[who][k]=Math.random()*w.list.length|0});keep();show()},over=()=>{plain(who);keep();show()},close=()=>{clearInterval(tell);fit.close();E.remove();removeEventListener('keydown',keys,true);done()};
  cv.setAttribute('role','img');cv.setAttribute('aria-label','The rider in the clothes chosen. Drag to turn him');
  // while he is on his way it says so, then how to turn him, until somebody has
  cv.addEventListener('pointerdown',()=>note.classList.toggle('off',cv.classList.contains('on')));
  const tell=setInterval(()=>{const on=cv.classList.contains('on'),t=on?'Drag to turn':`Loading the rider, ${Math.round(100*rider.come())}%`;if(note.textContent!==t){note.textContent=t;left.classList.toggle('there',on)}},120);
  const fit=fitting(cv,rider,()=>who,()=>{clearInterval(tell);left.remove()});
  const main=act('Done',()=>close(),'w_done');act('Surprise me',mix);act('Reset',over);
  const show=()=>{T.forEach((b,i)=>b.setAttribute('aria-selected',i===who));rows.forEach((o,k)=>{const i=o.at();o.v.textContent=WARDROBE[k].list[i].c?WARDROBE[k].list[i].n:'';o.r.classList.toggle('on',k===row);o.B.forEach((b,j)=>{b.setAttribute('aria-checked',j===i);b.tabIndex=j===i?0:-1});o.tell&&o.tell(i)})};
  const step=(dx,dy)=>{if(dy){row=(row+dy+rows.length)%rows.length;rows[row].r.scrollIntoView({block:'nearest'})}if(dx){const n=rows[row].B.length;looks[who][row]=(rows[row].at()+dx+n)%n;keep()}show()},flip=()=>{who=(who+1)%T.length;show()};
  const D={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]};
  const keys=e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab')return;const d=D[e.code],stop=()=>{e.preventDefault();e.stopImmediatePropagation()};if(d){stop();step(...d);if(document.activeElement?.closest?.('.w_set'))rows[row].B[rows[row].at()].focus()}else if(e.code==='Escape'||e.code==='KeyT'){stop();close()}else if(/^Digit[1-4]$/.test(e.code)){stop();who=e.code[5]-1;show()}else if((e.code==='Enter'||e.code==='Space')&&!e.target.closest?.('.wear button')){stop();close()}else e.stopImmediatePropagation()};
  addEventListener('keydown',keys,true);show();main.focus({preventScroll:true});return{step,flip,mix,close,turn:x=>fit.turn(x)}}
