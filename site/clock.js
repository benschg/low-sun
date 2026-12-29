// Times as minutes and seconds, and how far it still is to the finish: kilometres along the road, metres of height, and the road from the side with everybody on it.
import {FINISH} from './world.js';
import {START} from './game.js';
const two=n=>String(n).padStart(2,'0');
// while one rides, and with a tenth where times are compared
export const clock=t=>{const s=Math.max(0,Math.floor(t+1e-6));return`${Math.floor(s/60)}:${two(s%60)}`};
export {exact} from './times.js';
const far=m=>m>=995?`${(m/1000).toFixed(1)} km`:`${Math.max(0,Math.round(m/10)*10)} m`;
const N=60,W=100,H=24;
export class ToGo{
  // box: where it stands. slim: only the two numbers, where there is no room for the road
  constructor(box,slim=false){this.box=box;box.classList.add('togo');const d='<svg class="t_h" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path class="t_g"/><path class="t_l"/></svg>';
    box.innerHTML=(slim?'':`<div class="t_road">${d}${d.replace('t_h','t_h t_done').replace('<path class="t_g"/>','')}</div>`)+'<p><b></b> to go <b></b> down</p>';this.road=box.querySelector('.t_road');[this.km,this.down]=box.querySelectorAll('b');this.dots=[]}
  // the road from the side, anew whenever another one is ridden, as after a fork
  lay(path){this.path=path;this.end=FINISH;const a=this.from=START[0],l=this.long=Math.max(1,FINISH-a),Z=Array.from({length:N+1},(_,i)=>path.at(a+l*i/N).z);this.foot=Z[N];if(!this.road)return;
    const lo=Math.min(...Z),hi=Math.max(...Z),y=z=>2+(H-5)*(1-(z-lo)/Math.max(1,hi-lo));this.y=s=>y(path.at(s).z)/H*100;const L=Z.map((z,i)=>`${(i/N*W).toFixed(1)} ${y(z).toFixed(1)}`).join('L');
    for(const p of this.road.querySelectorAll('.t_l'))p.setAttribute('d','M'+L);this.road.querySelector('.t_g').setAttribute('d',`M0 ${H}L${L}L${W} ${H}Z`)}
  // way: metres of the road he has behind him. others: [{way,c}], c: a colour
  set(path,way,others=[]){path=path.main||path;if(path!==this.path||FINISH!==this.end)this.lay(path);const put=(e,t)=>{if(e.textContent!==t)e.textContent=t};put(this.km,far(FINISH-way));put(this.down,`${Math.max(0,Math.round(path.at(Math.min(way,FINISH)).z-this.foot))} m`);if(!this.road)return;
    const X=s=>Math.min(1,Math.max(0,(s-this.from)/this.long))*100,l=[...others,{way,me:true}];while(this.dots.length<l.length)this.dots.push(this.road.appendChild(document.createElement('i')));
    this.dots.forEach((e,i)=>{const q=l[i];e.hidden=!q;if(!q)return;const s=Math.min(FINISH,Math.max(this.from,q.way));e.className=q.me?'me':'';e.style.background=q.c||'';e.style.left=X(s).toFixed(1)+'%';e.style.top=this.y(s).toFixed(1)+'%'});this.road.querySelector('.t_done').style.clipPath=`inset(-6px ${(100-X(way)).toFixed(1)}% -6px 0)`}
}
if(globalThis.document)document.head.append(Object.assign(document.createElement('style'),{textContent:`.togo{font-variant-numeric:tabular-nums}.togo p{margin:0;white-space:nowrap;font-size:clamp(14px,2.1vh,24px);font-weight:550;letter-spacing:0;line-height:1.25}.togo p b{font-weight:700}.togo p b~b{margin-left:.35em}.t_road{position:relative;width:clamp(136px,25vh,300px);height:clamp(22px,5vh,58px);margin:clamp(6px,1.1vh,12px) 0 clamp(5px,.8vh,9px)}.t_h{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.t_g{fill:#0b142859}.t_l{fill:none;stroke:#fff7e8;stroke-width:2.5;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}.t_done .t_l{stroke:#ffc46b;stroke-width:3.5}.t_road i{position:absolute;width:9px;height:9px;margin:-4.5px;border-radius:50%;background:#8fe3a4;box-shadow:0 0 0 1.5px #0b1428b0}.t_road i[hidden]{display:none}.t_road i.me{width:12px;height:12px;margin:-6px;background:var(--me,#fff)}`}));
