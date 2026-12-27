// The way into a race over the network, and what stands on the page before and after one: the link, who is there and how far each has loaded, the names, the start, and at the end the list of all. The line itself is net.js, the race netrace.js, the ride on the screen duo.js
// One person opens a room for the road that is chosen (host), the others come in with the link (enter). Names are text from strangers: they go into the page as textContent, never as markup
import {Party} from './netrace.js';
import {rooms,fresh} from './net.js';
import {looks,build} from './looks.js';import {ROADS} from './roads.js';import {NAMES as LIGHTS} from './lights.js';
import {clean,called,rename} from './board.js';import {GLASS,awake} from './touch.js';
const KEY='low-sun-seat',CREW='low-sun-players',$=id=>document.getElementById(id),el=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';p?.append(e);return e};
// each rider's colour, in the order in which they stand in the room: the same on every screen
export const COLOURS=['#ffcf6b','#8fe3a4','#7cc4ff','#ff9fc0','#ff9a5c','#c9a6ff','#5fe0d2','#f2f2ee','#e8e05a','#ff7a7a','#9fb8ff','#c4e86b','#e6b98a','#d68fe0','#7fd0a0','#b8c4d0'];
// the seat is this tab's: a page that is loaded again finds it
const seat=()=>{let k='';try{k=sessionStorage.getItem(KEY)||''}catch(e){}if(!k){k=fresh(20);try{sessionStorage.setItem(KEY,k)}catch(e){}}return k};
// look: the six numbers of his outfit and stance, no more, or the room refuses him. build: a word of its own (builds.js). he rides by it at every computer, whether the row Build is shown there or not
const crew=n=>Array.from({length:n},(_,i)=>({name:called(i),look:looks[i].slice(0,6),build:build(i).key})),link=c=>`${location.origin}${location.pathname}?race=${c}`;
const WHY={none:'There is no such race any more.',full:'This race is full.',taken:'Try again.',elsewhere:'This race is open in another tab.',line:'The room server cannot be reached.',odd:'Something went wrong with this race.'};

const join=(code,riders,made)=>new Promise((done,fail)=>{const p=new Party({url:`${rooms()}/room/${code}`,key:seat(),riders,made});p.code=code;const t=setTimeout(()=>no('line'),9000),no=w=>{if(p.in_)return;clearTimeout(t);p.net.close();clearInterval(p.beat);fail(Object.assign(new Error(WHY[w]||WHY.odd),{why:w,room:p.room}))};
  // the clock and the line are looked after even when no picture is drawn
  let was='';p.beat=setInterval(()=>{p.net.tick(p.racing||p.busy||p.net.clock()<p.hurry);const b=[p.busy,p.net.on,p.lobby?.can,p.race?.all.map(q=>+!!q.absent).join('')].join();if(b!==was){was=b;p.lobby?.draw()}},250);p.no=no;p.changed=()=>{if(p.in_){clearTimeout(t);p.changed=()=>p.lobby.draw();p.no=w=>p.lobby.said(w);p.lobby=new Lobby(p);done(p)}}});
// opens a room. road, light: what is ridden, players: how many sit here
export const host=async({road,light,players})=>{for(let i=0;;i++){const code=fresh();try{const p=await join(code,crew(players),{road,light});history.replaceState(null,'',link(code));return p}catch(e){if(e.why!=='taken'||i>3)throw e}}};
// comes in by link. if that is not possible it says why, and leads to the start page
export const enter=code=>{let n=1;try{n=GLASS?1:Math.min(4,Math.max(1,Math.round(+localStorage.getItem(CREW))||1))}catch(e){}const msg=$('msg');msg.textContent='Looking for the race';
  // where there is no room for all who last sat here, there may be for one
  const one=n=>join(code,crew(n),null).catch(e=>e.why==='full'&&n>1?one(1):Promise.reject(e));
  // full, but somebody's line is gone: his place is free again in a moment. often it is one's own, from a page that was closed just now
  const go=k=>one(n).catch(e=>{const l=e.why==='full'&&k?e.room?.seats.filter(s=>s.lost)||[]:[];if(!l.length)throw e;msg.textContent='This race is full. A place may be free in a moment';return new Promise(f=>setTimeout(f,Math.max(1000,Math.min(...l.map(s=>s.lost))+21000-e.room.now))).then(()=>go(k-1))});
  return go(4).then(p=>{if(!ROADS.some(r=>r.name===p.room.road)){p.leave();clearInterval(p.beat);p.lobby.e.remove();throw new Error('This page does not know the road. Load it again.')}return p}).catch(e=>new Promise(()=>{msg.textContent='';const d=el('div','m_no',msg);el('p','',d,e.message);el('button','m_big',d,'To the start page').onclick=()=>location.href=location.pathname;style()}))};

let styled=false;const style=()=>{if(!styled){styled=true;document.head.append(el('style','',null,STYLE))}};
export class Lobby{
  // p: the party. duo.js sets go (what the button does once the road is there) and hears every change through more
  constructor(p){style();this.p=p;this.on=true;this.after=false;this.word='';this.held=false;const e=this.e=el('section','');e.id='meet';e.setAttribute('aria-label','Race online');const b=el('div','m_box',e);this.h=el('h2','',b,'Race online');const r=ROADS.find(r=>r.name===p.room.road);this.where=el('p','m_where',b,`${r?.title||''}${Object.hasOwn(LIGHTS,p.room.light)?', '+LIGHTS[p.room.light].toLowerCase():''}`);
    const l=this.l=el('div','m_link',b),f=el('input','',l);f.readOnly=true;f.value=link(p.code);f.setAttribute('aria-label','Link to this race');f.onfocus=()=>f.select();const c=el('button','',l,GLASS&&navigator.share?'Send link':'Copy link');c.onclick=async()=>{try{if(GLASS&&navigator.share)await navigator.share({title:'Low Sun',text:'Race me down '+(r?.title||''),url:f.value});else{await navigator.clipboard.writeText(f.value);c.textContent='Copied';setTimeout(()=>c.textContent='Copy link',1600)}}catch(x){f.focus()}};
    this.list=el('ol','',b);this.crew=el('div','m_crew',b);this.crew.setAttribute('role','radiogroup');this.crew.setAttribute('aria-label','Players here');el('span','',this.crew,'Players here');this.n=[1,2,3,4].map(n=>{const x=el('button','',this.crew,n);x.setAttribute('role','radio');x.onclick=()=>this.seats(n);return x});this.crew.hidden=GLASS;
    this.say=el('p','m_say',b);this.say.setAttribute('role','status');const g=el('div','m_go',b);this.start=el('button','m_big',g,'Start the race');this.start.onclick=()=>this.press();const out=el('button','m_out',g,'Leave');out.onclick=()=>this.leave();
    e.onkeydown=x=>{if(x.target.tagName==='INPUT'){x.stopPropagation();if(x.code==='Enter')x.target.blur()}};document.body.append(e);awake();e.addEventListener('pointerup',awake);this.draw()}
  get p_(){return this.p.you}
  // every rider in the room, in order: {no,name,seat,colour,mine}. the name is never empty
  get all(){let i=0;return(this.p.room?.seats||[]).flatMap(s=>s.riders.map(r=>({no:r.no,name:clean(r.name)||`Rider ${i+1}`,seat:s,mine:s.id===this.p.room.you,colour:COLOURS[i++%COLOURS.length]})))}
  of(no){return this.all.find(r=>r.no===no)||this.gone?.get(no)||{no,name:'Somebody',colour:'#b8c4d0'}}
  press(){const{p}=this;if(this.can)p.go()}
  // whether the next race can be started from here, now
  get can(){const{p}=this;return p.boss&&p.share>=1&&p.net.on&&!p.busy}
  leave(){this.p.leave();location.href=location.pathname+'#pick='+this.p.room.road}
  // another number of players here. once the picture is set up for some it has to be set up anew
  seats(n){const p=this.p;if(n===p.riders.length)return;const free=p.room.most-p.room.seats.reduce((a,s)=>a+s.riders.length,0);if(n-p.riders.length>free){this.said('full');return}try{localStorage.setItem(CREW,n)}catch(e){}if(p.fixed){location.reload();return}p.riders=crew(n);p.net.send('me',p.riders)}
  name(i,v){const p=this.p,n=clean(v);rename(i,n);p.riders[i].name=n;p.net.send('me',p.riders)}
  // held: it is not over with a few seconds. this page is out of the room, or its line is shut for good
  said(w){const{p}=this;this.word=WHY[w]||'';this.held=w!=='line'&&(p.net.shut||p.room.you<0);this.draw();if(w!=='line'&&!this.held){const x=this.word;setTimeout(()=>{if(this.word!==x||this.held)return;this.word='';this.draw()},4000)}}
  show(on){this.on=on;this.e.hidden=!on;if(on)this.draw()}
  draw(){const{p}=this,room=p.room;if(!room)return;const race=room.race,all=this.all;this.gone??=new Map();for(const r of all)this.gone.set(r.no,r);if(p.net.on&&(this.word===WHY.line||this.held&&room.you>=0)){this.word='';this.held=false}this.more?.();if(!this.on)return;
    const boss=all.find(r=>r.seat.id===room.boss),ready=all.filter(r=>r.seat.in>=1&&!r.seat.lost&&!r.seat.away),slow=all.filter(r=>r.seat.in<1),R=this.after&&p.race?p.race.order:null;
    this.h.textContent=R?'Result':'Race online';this.e.classList.toggle('after',!!R);
    // after a race the list shows how it ended, first everybody who was in it, then who has come since
    // whether he is there goes by the room, as the button does. deaf: the room still has him, but nothing has been heard of him here for some seconds
    const there=no=>{const s=all.find(r=>r.no===no)?.seat;return !!s&&!s.lost&&!s.away},rows=R?[...R.map(q=>({r:this.of(q.nr),q})),...all.filter(r=>!R.some(q=>q.nr===r.no)).map(r=>({r}))]:all.map(r=>({r})),typing=this.list.contains(document.activeElement)?document.activeElement.dataset.i:null;
    if(typing===null)this.list.replaceChildren(...rows.map(({r,q},i)=>{const li=el('li',r.mine?'mine':'');li.style.setProperty('--c',r.colour);el('i','',li,q?.end?q.place:'');const s=r.seat;
      if(r.mine&&!R){const k=all.filter(o=>o.mine).findIndex(o=>o.no===r.no),f=el('input','',li);f.maxLength=12;f.value=clean(p.riders[k]?.name);f.placeholder=`${r.name}: your name`;f.dataset.i=k;f.autocomplete='off';f.spellcheck=false;f.setAttribute('aria-label',`Name of player ${k+1} here`);f.onchange=()=>this.name(k,f.value);f.onblur=()=>setTimeout(()=>this.draw())}else el('b','',li,r.name);
      const t=q?.end?`${q.end[0].toFixed(1)} s${q.end[1]?`, ${q.end[1]} fall${q.end[1]>1?'s':''}`:''}`:q?!there(q.nr)?'left':q.absent?'no answer':'still on the road':!s?'left':s.lost?'lost the line':s.in<1?`loading ${Math.round(s.in*100)} %`:s.away?'away':s.id===room.boss?'starts the races':'ready';el('span','',li,t);return li}));
    this.n.forEach((b,i)=>b.setAttribute('aria-checked',i+1===p.riders.length));this.crew.hidden=GLASS||!!R;this.l.hidden=!!R&&all.length>=room.most;
    const rest=R&&p.riding?R.filter(q=>!q.end&&there(q.nr)):[],still=rest.filter(q=>!q.absent).map(q=>this.of(q.nr).name),deaf=rest.filter(q=>q.absent).map(q=>this.of(q.nr).name),names=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0];this.start.hidden=!p.boss;this.start.disabled=!this.can;this.start.textContent=race?'Next race':'Start the race';
    this.say.textContent=this.word||(!p.net.on?'The line is lost. Trying again.':p.busy&&!p.riding?'A race is on. You are in the next one.':still.length?`${names(still)} ${still.length>1?'are':'is'} still on the road`:deaf.length&&p.busy?`${names(deaf)} ${deaf.length>1?'do':'does'} not answer. The next race waits a moment`:p.share<1?'Loading the road':p.boss?slow.length?`${names(slow.map(r=>r.name))} ${slow.length>1?'are':'is'} still loading and would miss this race`:all.length<2?'Send the link to your friends':ready.length<all.length?'Whoever is away misses this race':'Everybody is ready':`${boss?.name||'Somebody'} starts the race`)}
}
const STYLE=`#meet{position:fixed;inset:0;z-index:5;display:grid;place-items:center;overflow:auto;background:#060b17b8;color:#fff7e8;pointer-events:auto}#meet[hidden],#meet [hidden]{display:none!important}.m_box{box-sizing:border-box;width:min(94vw,560px);margin:auto;padding:clamp(18px,3.4vh,34px) clamp(18px,3vw,34px);border-radius:14px;background:#0a0f1ce8}
#meet h2{margin:0;font-size:clamp(28px,5vh,46px);font-weight:700;letter-spacing:-.04em;line-height:1}.m_where{margin:.4em 0 0;font-size:clamp(15px,2vh,20px);font-weight:550;opacity:.85}.m_link{display:flex;gap:8px;margin-top:2.2vh}.m_link input{flex:1;min-width:0}#meet input{height:44px;box-sizing:border-box;padding:0 12px;border:2px solid #ffe9c266;border-radius:8px;background:#060b17;color:#fff7e8;font:inherit;font-size:16px;font-weight:550;user-select:text;-webkit-user-select:text}#meet input:focus{border-color:#ffe9c2;outline:0}
#meet button,.m_no button{min-height:44px;padding:0 1.1em;border:2px solid #ffe9c2;border-radius:8px;background:none;color:#ffe9c2;font:inherit;font-size:17px;font-weight:650;white-space:nowrap;cursor:pointer}#meet button:hover{background:#ffe9c226}#meet button.m_big,.m_no button{background:#ffe9c2;color:#10141c}#meet button.m_big:disabled{background:#ffe9c233;color:#fff7e8;border-color:#0000;cursor:default}
#meet ol{list-style:none;margin:2.2vh 0 0;padding:0;display:grid;gap:4px;max-height:46vh;overflow:auto}#meet li{display:flex;align-items:center;gap:.7em;min-height:44px;font-size:clamp(16px,2.1vh,20px);font-variant-numeric:tabular-nums}#meet li i{flex:none;display:grid;place-content:center;width:1.7em;height:1.7em;border-radius:50%;background:var(--c);color:#10141c;font-style:normal;font-weight:700;font-size:.86em}#meet li b{font-weight:650}#meet li.mine b{color:var(--c)}#meet li input{width:11.5em;height:38px}#meet li span{margin-left:auto;opacity:.85;font-size:.9em}
.m_crew{display:flex;align-items:center;margin-top:1.8vh;font-size:17px;font-weight:600}.m_crew span{margin-right:12px}#meet .m_crew button{min-width:44px;padding:0;border-radius:0;margin-left:-2px}#meet .m_crew button:nth-of-type(1){border-radius:8px 0 0 8px}#meet .m_crew button:last-child{border-radius:0 8px 8px 0}#meet .m_crew button[aria-checked=true]{background:#ffe9c2;color:#10141c}.m_say{min-height:1.4em;margin:2vh 0 1.4vh;font-size:clamp(15px,1.9vh,18px);font-weight:550;color:#ffcf85;text-wrap:balance}.m_go{display:flex;gap:10px}
#meet.after{place-items:center end;background:none;pointer-events:none}#meet.after .m_box{margin:auto 3vw auto auto;width:min(94vw,440px);pointer-events:auto}#meet.after ol{max-height:52vh}#meet.after li{min-height:34px}.m_no p{margin:0 0 1.2em;font-size:20px}
@media (max-width:900px){#meet.after{place-items:end center}#meet.after .m_box{margin:auto auto 2vh;max-height:56vh;overflow:auto}.online.solo:not(.above,.four) .d_end{align-content:start;padding:max(14px,2.4vh) 5% 0;background:linear-gradient(#060b17d9,#060b17b0 28%,#060b1700 48%)}}
`;
