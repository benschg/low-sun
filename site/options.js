// The options: a panel that opens from the start screen and from the pause (O, or a button of the pad), and what is chosen in it, kept in this browser. One more choice is one more line in ROWS
const el=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(t==='button')e.type='button';p?.append(e);return e};
const ROWS=[{key:'voices',kept:'low-sun-voices',name:'Voices',say:'What the riders, Nico and the drivers call out'}];
const now={},told=new Set();for(const r of ROWS){now[r.key]=true;try{now[r.key]=localStorage.getItem(r.kept)!=='0'}catch(e){}}
const STYLE=`#options{width:min(560px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:clamp(20px,3.4vh,34px);border:0;border-radius:12px;background:#10141cf2;color:#fff7e8;font-size:clamp(16px,2.1vh,20px);line-height:1.35;text-align:left}#options::backdrop{background:#060b1799}#options h2{margin:0 0 .7em;font-size:clamp(28px,4.6vh,46px);font-weight:700;letter-spacing:-.03em;line-height:1}
.o_row{display:flex;align-items:center;gap:20px;margin-bottom:1.6em}.o_row p{flex:1;margin:0}.o_row b{display:block;font-weight:650}.o_row p span{opacity:.8;font-size:.86em}.o_set{display:flex;flex:none;border:2px solid #ffe9c2;border-radius:8px;overflow:hidden}#options button{min-height:44px;padding:0 1.1em;border:0;background:none;color:#ffe9c2;font:inherit;font-weight:650;cursor:pointer;touch-action:manipulation}#options button[aria-checked=true],#options .o_done{background:#ffe9c2;color:#10141c}#options .o_done{border-radius:8px}#options button:focus-visible{outline:3px solid #ffcf6b;outline-offset:-3px}#options .o_done:focus-visible{outline-offset:3px}`;
let box=null,after=null,was=null;
const draw=()=>{for(const b of box.querySelectorAll('[role=radio]')){const on=now[b.dataset.key]===(b.value==='1');b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1}};
const put=(key,on)=>{if(now[key]===on)return;now[key]=on;const r=ROWS.find(r=>r.key===key);try{localStorage.setItem(r.kept,on?'1':'0')}catch(e){}if(box)draw();for(const f of told)f(key,on)};
const turn=()=>{const k=document.activeElement?.closest?.('.o_row')?.dataset.key||ROWS[0].key;put(k,!now[k]);box.querySelector(`[data-key=${k}] [aria-checked=true]`).focus()};
// while it is open nobody else hears a key
const keys=e=>{e.stopImmediatePropagation();if(e.metaKey||e.ctrlKey||e.altKey)return;if(/^Arrow(Left|Right)$|^Key[AD]$/.test(e.code)){e.preventDefault();if(!e.repeat)turn()}else if((e.code==='KeyO'||e.code==='Escape')&&!e.repeat){e.preventDefault();options.close()}else if(/^Arrow/.test(e.code))e.preventDefault()};
// at once, for the browser's own word that it is closed comes a moment later, and a key pressed meanwhile would be lost
const shut=()=>{if(!options.on)return;removeEventListener('keydown',keys,true);options.on=false;document.activeElement?.blur?.();const f=after;after=null;f?.()};
const make=()=>{document.head.append(el('style','',null,STYLE));box=el('dialog');box.id='options';box.setAttribute('aria-labelledby','o_name');el('h2','',box,'Options').id='o_name';for(const r of ROWS){const d=el('div','o_row',box),p=el('p','',d),s=el('div','o_set',d);d.dataset.key=r.key;el('b','',p,r.name);el('span','',p,r.say);s.setAttribute('role','radiogroup');s.setAttribute('aria-label',r.name);for(const[v,t]of[['1','On'],['0','Off']]){const b=el('button','',s,t);b.value=v;b.dataset.key=r.key;b.setAttribute('role','radio');b.onclick=()=>put(r.key,v==='1')}}
  el('button','o_done',box,'Done').onclick=()=>options.close();box.onclick=e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)options.close()}};
  box.onclose=shut;document.body.append(box)};
export const options={on:false,get voices(){return now.voices},
  open(then){if(this.on)return;if(!box)make();after=then;was=null;draw();this.on=true;addEventListener('keydown',keys,true);box.showModal();box.querySelector('[aria-checked=true]').focus()},
  close(){box?.close();shut()},
  // f(name,on): something was changed
  tell(f){told.add(f)},
  // a gamepad, p as pad.js reads it: left, right and the lowest button change, the right button, start and the left shoulder close. what was held when it opened does nothing
  pad(p){const q={x:Math.abs(p.x)>.55,go:p.slide,off:p.leave||p.pause||p.light},w=was;was=q;if(!w)return;if(q.off&&!w.off)this.close();else if(q.x&&!w.x||q.go&&!w.go)turn()}};
