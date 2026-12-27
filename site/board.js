// The best times of every road, with names: where they are kept, the place reached and the name at the end of a ride, and the line on the start screen.
// A line of the list: {road,name,time,falls,players,date}, time in seconds, date as 2026-12-27, players: how many rode. That is all that is stored. A name has one line on each road, its best
// top(road) answers with the lines of a road, the best first, add(line) puts one in. Behind them are three places, asked in this order: 1. the database of the page online (a claude.ai artifact), 2. the server of k2/serve.py, 3. what this browser keeps.
// Nobody ever waits for them. A new line goes into this browser at once, stays there until one of the first two places has it, and goes along next time if none could take it. known(road) is what can be shown right now. A place that fails changes nothing but that the lines of others are missing
// Names are text from strangers: they go into the page as textContent, never as markup
import {RUN} from './world.js';import {ROADS} from './roads.js';import {MOUNTAINS} from './mountains.js';import {read as pad,one,label,quiet} from './pad.js';
const LONG=12,TEN=10,FIVE=5,KEEP=100,MINE='low-sun-board',NOW='low-sun-board-now',NAMES='low-sun-names';   // MINE: the lines that no other place has yet. NOW: those of the ride that has just ended, while their names can still change. NAMES: what each player was called last
// where the browser keeps nothing it lasts until the page is closed
const mem={},read=k=>{try{const v=localStorage.getItem(k);if(v!==null)return JSON.parse(v)}catch(e){}return mem[k]},list=k=>{const v=read(k);return Array.isArray(v)?v:[]},write=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

// what somebody is called, player i at this computer
export const called=i=>clean(list(NAMES)[i]),rename=(i,n)=>{const l=list(NAMES).slice(0,4);while(l.length<i)l.push('');l[i]=n;write(NAMES,l)};
// ---------- lines: what is one, and in which order they stand
export const clean=n=>typeof n==='string'?[...n.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').replace(/\s+/gu,' ').trim()].slice(0,LONG).join('').trim():'';
// nobody is faster than half of Nico's fastest ride. for a road that is not being ridden there is only the time of his first ride (mountains.js), and .4 of that is a little less on every road. a road that nobody knows here keeps its lines
const least=road=>{if(RUN?.name===road&&RUN.NICO)return RUN.NICO.FASTEST/2;return MOUNTAINS.flatMap(m=>m.roads).find(r=>r.name===road)?.nico*.4||10};
const whole=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,key=n=>n.toLowerCase();
// a line as it should be, or null for what is none
export const fit=l=>{if(!l||typeof l!=='object')return null;const{road,time,falls=0,players=1,date}=l,name=clean(l.name);return name&&typeof road==='string'&&typeof time==='number'&&time>=least(road)&&time<=36e3&&whole(falls,0,999)&&whole(players,1,4)&&typeof date==='string'&&/^\d{4}-\d\d-\d\d$/.test(date)&&!isNaN(Date.parse(date))?{road,name,time:Math.round(time*1e3)/1e3,falls,players,date}:null};
// one line for each name. whoever was there first stays in front of the same time
export const rank=lines=>{const o=new Map();for(const l of lines){const b=o.get(key(l.name));if(!b||l.time<b.time)o.set(key(l.name),l)}return[...o.values()].sort((a,b)=>a.time-b.time||(a.date<b.date?-1:a.date>b.date?1:0)).slice(0,KEEP)};
const fits=l=>(Array.isArray(l)?l:[]).map(fit).filter(Boolean),tidy=lines=>[...new Set(lines.map(l=>l.road))].flatMap(r=>rank(lines.filter(l=>l.road===r))),covers=(l,x)=>l.road===x.road&&key(l.name)===key(x.name)&&l.time<=x.time;

// ---------- the places. read(road): its lines. send(lines): answers with those that are safely there
// online every account has one document, board/<its id>, {lines:[...]}, and reads those of all others (HANDOFF.md says which rules that takes). a document is written as a whole, so what it holds is read before. a line counts as safe only when a later look finds it: another window of the same account may have written in between
const BOARD='board',soon=(ms,p)=>{let t;return Promise.race([p,new Promise((_,f)=>{t=setTimeout(()=>f(new Error('no answer')),ms)})]).finally(()=>clearTimeout(t))};
let sky;const cloud=()=>sky??=(async()=>{const use=globalThis.claude?.use;if(!use)return null;const[db,user]=await Promise.all([use('db'),use('user')]);if(!db)return null;const id=await user?.id?.();
  return{async read(road){const s=await soon(1e4,db.collection(BOARD).get());return s.docs.flatMap(d=>fits(d.data()?.lines)).filter(l=>l.road===road)},
    async send(lines){if(!id)return[];const d=db.doc(`${BOARD}/${id}`),s=await soon(1e4,d.get());if(s.metadata?.fromCache)return[];const had=s.exists?fits(s.data()?.lines):[],safe=lines.filter(x=>had.some(l=>covers(l,x)));if(safe.length<lines.length)await soon(2e4,d.set({lines:tidy([...had,...lines])}));return safe}}})().catch(()=>null);cloud();   // asked for at once, for the answer can take a minute
// the server is only on this computer. one that has no list of times (python3 -m http.server) says so once and is left alone
let gone=false;const ask=async(what,line)=>{const r=await fetch(new URL('board/'+what,location.href),{cache:'no-store',signal:AbortSignal.timeout(2500),...line?{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify(line)}:{}});if([404,405,501].includes(r.status))gone=true;if(!r.ok)throw Object.assign(new Error(`answer ${r.status}`),{refused:r.status===400});return fits((await r.json()).lines)};
const HOME={read:road=>ask('top?road='+encodeURIComponent(road)),async send(lines){const safe=[];for(const l of lines)try{await ask('add',l);safe.push(l)}catch(e){if(!e.refused)break}return safe}};
const place=async()=>await cloud()||(!gone&&/^(localhost|127\.0\.0\.1)$/.test(globalThis.location?.hostname)?HOME:null);

const far=new Map(),mine=()=>fits(list(MINE));   // far: what the place last said about a road
export const known=road=>rank([...far.get(road)||[],...mine().filter(l=>l.road===road)]);
// what waits in this browser goes along, one batch after the other
let busy=Promise.resolve();const carry=p=>busy=busy.then(async()=>{const l=mine();if(!l.length)return;const safe=await p.send(l);if(!safe.length)return;for(const x of safe)far.set(x.road,rank([...far.get(x.road)||[],x]));write(MINE,mine().filter(x=>!safe.some(y=>covers(y,x))))}).catch(()=>{});
export const top=async road=>{try{const p=await place();if(p){await carry(p);far.set(road,await p.read(road))}}catch(e){}return known(road)};
export const add=async(...lines)=>{const l=fits(lines);if(!l.length)return;write(MINE,tidy([...mine(),...l]));try{const p=await place();if(p)await carry(p)}catch(e){}};
// a page that was left at the end of a ride has left its lines here
{const l=list(NOW);if(l.length){write(NOW,[]);write(MINE,tidy([...mine(),...fits(l)]))}}

// ---------- words
const title=road=>ROADS.find(r=>r.name===road)?.title||road,nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')},day=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',...d.slice(0,4)===today().slice(0,4)?{}:{year:'numeric'}});

// ---------- the end of a ride. everybody who came down has a box: the place, the best five, and the name, which can be changed as long as the box is there. only then does the line go to its place
// W: the boxes. one of them: {no: which player, time, falls, name, line, on: 'keys' or 'pad' while the name is being written}
let W=[],road='',since=0,mute=false,padded=false;const now=()=>performance.now(),open=()=>W.find(w=>w.on==='keys'),busy_=()=>W.some(w=>w.on),ready=w=>w.can&&!w.on&&now()-since>600&&!w.box.closest('.off');
const lineOf=w=>({road,name:w.name,time:Math.round(w.time*1e3)/1e3,falls:w.falls||0,players:w.players,date:w.date}),hold=()=>write(NOW,W.map(lineOf));
// who: one entry for each of them, players: how many rode. before or into: the element the box stands before or in. keys: what steers him, as in duo.js, and pad: his gamepad. alone he has all of them
export const ended=(name,who,players=1)=>{if(window.HANDS)return;closed_();road=name;since=now();const names=list(NAMES),date=today();
  W=who.filter(w=>fit({road,name:'x',time:w.time,falls:w.falls,date})).map(w=>{const k=w.keys?Object.keys(w.keys).filter(c=>w.keys[c]==='h'):['KeyE'],box=el('div','lb'),at=el('p','lb_at'),ol=el('ol'),p=el('p','lb_name'),press=el('kbd'),what=el('span','lb_what'),field=el('input'),letters=el('span','lb_pad'),how=el('span','lb_how');
    field.maxLength=LONG;field.autocomplete='off';field.spellcheck=false;field.setAttribute('autocapitalize','words');field.setAttribute('enterkeyhint','done');field.setAttribute('aria-label','Name');p.append(press,what,field,letters,how);box.append(at,ol,p);w.into?w.into.append(box):w.before.before(box);
    const o={players,...w,name:clean(names[w.no])||`Player ${w.no+1}`,date,k,box,at,ol,p,press,what,field,letters,how,was:null,text:''};field.value=o.name;field.onfocus=()=>{if(o.on!=='keys')start(o,'keys')};field.oninput=()=>{o.name=clean(field.value)||o.old;draw()};field.onblur=()=>{if(o.on==='keys'&&document.activeElement!==field)done(o)};return o});
  if(!W.length)return;hold();draw();requestAnimationFrame(tick);const mine=W;top(road).then(()=>{if(W===mine)draw()})};
const draw=()=>{const L=known(road);for(const w of W)w.line=lineOf(w);for(const w of W){const others=W.filter(o=>o!==w).map(o=>o.line),l=rank([...L,...others,w.line]),i=l.indexOf(w.line),k=i<0?l.findIndex(x=>key(x.name)===key(w.name)):i;w.can=rank([...L,...others]).filter(x=>x.time<=w.line.time).length<TEN;
    w.at.textContent=i<0?`${w.name} stays ${nth(k+1)} on ${title(road)}`:i?`${nth(i+1)} best time on ${title(road)}`:`Best time on ${title(road)}`;w.at.classList.toggle('new',i>=0&&i<TEN);
    w.ol.replaceChildren(...[...l.slice(0,FIVE).keys(),...i>=FIVE?[i]:[]].map(j=>{const x=l[j],e=el('li',j===i?'new':'');e.append(el('i','',j+1),el('b','',x.name),el('span','',`${x.time.toFixed(1)} s`),el('em','',day(x.date)));return e}));
    // which button it takes: his own punch, that has nothing to do here. on a finger's screen the field is enough
    const p=padded=document.body.classList.contains('pad'),his=w.pad>=0||w.pad===undefined&&p;w.p.hidden=!w.can;w.p.classList.toggle('on',!!w.on);w.p.classList.toggle('waits',!w.on&&!his&&!!open());w.field.hidden=w.on==='pad';w.letters.hidden=w.on!=='pad';w.press.textContent=w.on==='pad'?label(0):w.on?'enter':his?label(3):w.k[0].replace(/^(Key|Digit|Numpad)/,'').replace('Enter','enter');w.what.textContent=w.on?'done':'name';
    w.how.textContent=w.on==='pad'?'stick ↕ letter, → next, ← back':'';if(w.on==='pad')w.letters.replaceChildren(el('span','',[...w.text].slice(0,-1).join('')),el('u','',[...w.text].at(-1)))}};
const start=(w,on)=>{const o=open();if(o&&o!==w)done(o);w.old=w.name;w.on=on;hush();if(on==='keys'){w.field.focus({preventScroll:true});w.field.select()}else{w.text=/^Player \d$/.test(w.name)?'A':w.name;w.name=clean(w.text);w.dir=''}draw()};
const done=(w,back)=>{const n=back?'':clean(w.on==='pad'?w.text:w.field.value);w.on=null;w.name=n||w.old;w.field.value=w.name;w.field.blur();if(n)rename(w.no,n);hold();draw()};
// while somebody writes, the game hears no gamepad, and hears them again only when nothing is held any more
const hush=()=>{mute=true;quiet(true)};
// a new ride, or the page is left: names are settled, and the lines go to their place
const closed_=()=>{for(const w of W)if(w.on)done(w);const l=W.map(lineOf);for(const w of W)w.box.remove();W=[];if(l.length){write(NOW,[]);add(...l)}};
export const closed=()=>{closed_();top(RUN.name)};   // and what others have done meanwhile is there by the next finish

// ---------- letters by stick: up and down change the last one, right goes on to the next, left takes it away
const WHEEL=[...'abcdefghijklmnopqrstuvwxyzäöüéèç0123456789-. '],cased=(t,c)=>!t.length||/[ .-]/.test(t.at(-1))?c.toUpperCase():c;
const letter=(w,p)=>{const d=Math.abs(p.y)>.55&&Math.abs(p.y)>=Math.abs(p.x)?p.y<0?'up':'down':p.x>.55?'on':p.x<-.55?'off':'',t=now();if(!d){w.dir='';return}if(d!==w.dir){w.dir=d;w.n=0}else if(t<w.next)return;w.next=t+(w.n++?d==='on'||d==='off'?170:w.n>9?45:95:340);
  const l=[...w.text],c=l.pop();if(d==='on'){if(l.length>=LONG-1)return;l.push(c);l.push(cased(l,'a'))}else if(d==='off'){if(!l.length)return}else{const i=WHEEL.indexOf(c.toLowerCase()),n=WHEEL.length;l.push(cased(l,WHEEL[(Math.max(0,i)+(i<0?0:d==='up'?1:n-1))%n]))}w.text=l.join('');w.name=clean(w.text)||w.old;draw()};
const tick=()=>{let held=false;if(W.length&&padded!==document.body.classList.contains('pad'))draw();for(const w of W){if(w.pad<0)continue;const p=w.pad===undefined?pad(w.was,true):one(w.pad,w.was,true),q=w.was;w.was=p;if(!p)continue;const hit=k=>q&&p[k]&&!q[k];held||=p.slide||p.tuck||p.again||p.leave||p.pause||p.jab||p.turn;
    if(w.on==='pad'){if(hit('slide')||hit('pause')||hit('jab'))done(w);else if(hit('leave'))done(w,true);else letter(w,p)}else if(hit('jab')&&ready(w))start(w,'pad')}
  if(mute&&!busy_()&&!held){mute=false;quiet(false)}if(W.length||mute)requestAnimationFrame(tick)};

// ---------- how it looks, and where the words stand at the end of a ride. the rider waits there and shows his face, so they keep to one side of the picture and only that side is dark: at the left, or where a part is taller than wide (two side by side, a phone) at the bottom. these rules stand after those of index.html and take the place of some of them
const STYLE=`.lb{font-variant-numeric:tabular-nums}.lb p,.lb ol{margin:0;padding:0}.lb .new{color:#ffc46b}.lb_at{font-weight:650;letter-spacing:-.01em}.lb ol{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;column-gap:.9em;list-style:none;font-weight:500;line-height:1.45}.lb li{display:contents}.lb.lb li>*{margin:0;font:inherit;letter-spacing:0;white-space:pre;text-align:right}.lb.lb li>b{overflow:hidden;text-overflow:ellipsis;font-weight:600;text-align:left}.lb li>i,.lb li>em{opacity:.8}
.lb_name{display:flex;flex-wrap:wrap;align-items:center;gap:.35em .5em;font-weight:550;white-space:nowrap;pointer-events:auto}.lb_name[hidden],.lb_name [hidden]{display:none!important}.lb.lb .lb_name>*{margin:0;font-size:inherit;letter-spacing:0}.lb.lb .lb_name>:is(input,.lb_pad){box-sizing:border-box;flex:1 1 7em;min-width:0;max-width:9.6em;height:1.75em;padding:0 .45em;border:1.5px solid #fff7e85c;border-radius:6px;background:#060b1766;color:#fff7e8;font:inherit;font-weight:600;line-height:1.55;text-align:left;white-space:pre;overflow:hidden;outline:0;user-select:text;-webkit-user-select:text}.lb.lb .lb_name.on>:is(input,.lb_pad){border-color:#ffc46b}.lb_name input::selection{background:#ffc46b;color:#10141c}.lb.lb .lb_pad>*{font:inherit;margin:0}.lb_pad u{display:inline-block;min-width:.55em;text-decoration:none;color:#ffc46b;box-shadow:inset 0 -2px #ffc46b}.lb .lb_how{flex-basis:100%;font-weight:500}.lb_how:empty{display:none}.lb_name.waits>:is(kbd,.lb_what){opacity:.35}
/* alone: a column at the left */
#end{background:linear-gradient(90deg,#060b17d9,#060b17b0 26%,#060b1700 50%)}#e_who{font-size:clamp(34px,min(12.5vh,6vw),146px)}#end .lb{width:clamp(250px,25vw,560px);margin-top:2.6vh;font-size:clamp(14px,1.9vh,27px)}#end .lb_at{font-size:clamp(16px,2.3vh,33px)}.lb.lb ol{margin:.7vh 0 1.2vh}
@media (max-height:480px){#end{padding-top:14px}#e_who{font-size:34px}#e_by{margin-top:3px;font-size:17px}#e_sums{margin-top:8px}#e_sums b{font-size:20px}#e_sums span{font-size:13px}#e_go,#end .lb{margin-top:8px}#end .lb{font-size:13px}}
/* several: a column at the left of each part */
.half .d_end{place-content:start;justify-items:start;text-align:left;padding:max(14px,2.4vh) 0 0 max(16px,1.6vw);background:linear-gradient(90deg,#060b17d9,#060b17b0 28%,#060b1700 54%)}.d_end .lb{width:clamp(196px,22.5vw,560px);margin-top:1.8vh;font-size:clamp(12px,1.75vh,25px)}.d_end>span{max-width:24vw;text-wrap:balance}.d_end .lb ol{column-gap:.65em}.above .d_end :is(.lb,span){width:auto;max-width:44vw}.d_end .lb_at{font-size:clamp(14px,2vh,29px)}.two.over .half .map{opacity:0!important}.two.over #d_go{bottom:max(12px,2.4vh)}
/* two side by side: along the bottom, the list beside the words */
.two:not(.above,.four) .d_end{grid-template:'word list' auto 'far list' auto 'at list' auto 'name list' auto/minmax(0,1fr) minmax(0,1.12fr);align-content:end;column-gap:4%;padding:0 5% max(11vh,74px);background:linear-gradient(0deg,#060b17d9,#060b17b0 28%,#060b1700 48%)}.two:not(.above,.four) .d_end .lb{display:contents}.two:not(.above,.four) .d_end>b{grid-area:word;font-size:clamp(34px,min(9vh,6vw),110px)}.two:not(.above,.four) .d_end>span{grid-area:far;max-width:none;margin-top:.8vh;font-size:clamp(14px,2.1vh,30px)}.two:not(.above,.four) .lb_at{grid-area:at;margin-top:1.4vh}.two:not(.above,.four) .lb_name{grid-area:name;align-self:start;margin-top:1.2vh}.two:not(.above,.four) .lb ol{grid-area:list;align-self:end;width:100%;margin:0}.two:not(.above,.four) .d_end :is(ol,.lb_name){font-size:clamp(13px,1.85vh,27px)}
/* a phone held upright: along the bottom, and at the top while its keyboard lies over the bottom */
@media (max-aspect-ratio:1/1){#end{display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:calc(max(22px,3.4vh) + var(--by)*3.9 + 1.4vh);background:linear-gradient(0deg,#060b17e6,#060b17b8 40%,#060b1700 60%)}#e_who{font-size:clamp(34px,min(6vh,11vw),110px)}#e_by{margin-top:.4vh;font-size:clamp(18px,2.4vh,38px)}#e_sums{align-self:flex-start;margin-top:1vh}#e_sums b{font-size:clamp(19px,2.6vh,40px);white-space:nowrap}#e_go{margin-top:1.4vh}#end .lb{width:min(100%,620px);margin-top:1.4vh}}
@media (max-aspect-ratio:1/1) and (pointer:coarse){#end:has(.lb_name.on){justify-content:flex-start;background:linear-gradient(#060b17e6,#060b17b8 46%,#060b1700 66%)}}
/* several on an upright screen: at the very bottom, in one row, who made it, and above that what to press. on a phone the date goes, so that the names have room */
@media (max-aspect-ratio:1/1){body.two.over #by{--by:clamp(11px,1.3vh,18px);left:0;right:0;bottom:max(8px,1vh);text-align:center;white-space:nowrap}.two.over #by :is(b,span){display:inline}.two.over #by span::before{content:', '}.two.over #d_go{bottom:calc(max(8px,1vh) + clamp(11px,1.3vh,18px)*1.3 + .7vh)}.above .half .d_end>b{font-size:clamp(28px,min(8vh,12vw),120px)}.four .half .d_end>b{font-size:clamp(24px,min(5.4vh,8.2vw),84px)}.half .d_end>span{max-width:none;margin-top:.8vh}.d_end .lb{margin-top:1.2vh}.half .d_end{grid-template-columns:minmax(0,1fr);padding-right:12px}.four .d_end .lb{width:auto;justify-self:stretch}}
@media (max-aspect-ratio:1/1) and (max-width:700px){.d_end .lb li>em{display:none}.d_end .lb ol{grid-template-columns:auto minmax(0,1fr) auto}.above .d_end .lb{width:56vw;max-width:none}.above .d_end>span{max-width:62vw}.above .half .d_end{background:linear-gradient(90deg,#060b17e0,#060b17c0 45%,#060b1700 78%)}.four .half .d_end{background:linear-gradient(#060b17cc,#060b17b8 68%,#060b1700 88%)}.d_board{flex-direction:column;gap:2.4vh;padding-bottom:9vh}.d_board svg{height:auto;flex:0 1 44%;min-height:0;max-width:84%}.d_board ol{margin-top:1.2vh;gap:.8vh}.d_board li{font-size:14px;white-space:nowrap}}
/* the tips, long gone, still caught the fingers at the top of the picture */
.over #tip{pointer-events:none}@media (pointer:coarse){#e_go kbd,.lb.lb .lb_name>:is(kbd,.lb_what){display:none}.lb.lb .lb_name>input{font-size:16px}}
/* the start screen */
#lb_line{position:absolute;left:clamp(50px,5vh,100px);right:16px;top:-1.5em;height:1.4em;margin:0;display:flex;flex-wrap:wrap;overflow:hidden;gap:0 1.3em;font-size:clamp(12px,1.6vh,28px);font-weight:500;line-height:1.4;font-variant-numeric:tabular-nums;text-shadow:0 0 4px #060b17,0 0 12px #060b17;pointer-events:none;transition:opacity .15s}#lb_line[hidden]{display:none}#p_read:not(:empty)~#lb_line{opacity:0}#lb_line>*{white-space:pre;opacity:.84}#lb_line i{font-style:normal;opacity:.75}#lb_line b{font-weight:600}#lb_line u{text-decoration:none}@media (max-width:600px){#lb_line{left:0;right:0;column-gap:.8em;font-size:12px}#lb_line u{display:none}}`;
// ---------- keys and fingers come here before they reach the game, and go no further while somebody writes
if(globalThis.document){
  addEventListener('keydown',e=>{if(!W.length)return;const w=open(),o=!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!w&&W.find(w=>!(w.pad>=0)&&w.k.includes(e.code)&&ready(w));if(o){e.preventDefault();e.stopPropagation();o.by=e.code;start(o,'keys');return}if(!busy_())return;e.stopPropagation();
    if(!w||e.isComposing)return;if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();if(!e.repeat)done(w)}else if(e.key==='Escape'){e.preventDefault();done(w,true)}else if(e.repeat&&e.code===w.by)e.preventDefault()},true);
  addEventListener('pointerdown',e=>{const w=open();if(!w||w.box.contains(e.target))return;e.preventDefault();e.stopPropagation();done(w)},true);
  addEventListener('pagehide',closed_);
  document.head.append(el('style','',STYLE))}

// ---------- the start screen: one line over the profile of the chosen road, as many of the best ten as there is room for
let shown='';export const times=road=>{const at=document.getElementById('p_prof');if(!at)return;let e=document.getElementById('lb_line');if(!e){e=el('p');e.id='lb_line';at.append(e)}shown=road;
  const put=l=>{e.hidden=!l.length;const best=el('span','','best');best.append(el('u','',' times'));e.replaceChildren(best,...l.slice(0,TEN).map((x,i)=>{const s=el('span');s.append(el('i','',i+1),' ',el('b','',x.name),` ${x.time.toFixed(1)}`);return s}))};put(known(road));top(road).then(l=>{if(shown===road&&e.isConnected)put(l)})};
