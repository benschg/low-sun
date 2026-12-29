// the voice recorder's page. A take is one recording that is never changed, and beside it what was done to it (take.e). render() makes the finished sound from both, for listening and for the game alike
const $=q=>document.querySelector(q),el=(tag,cls,to,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;to?.append(e);return e};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),RATE=48000,LONGEST=60,uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('');
// ---------- who says what, to begin with. all of it can be changed on the page. [name of the file, when it is said, a line to start from]
const START=[['rider','Rider',[['start','At the start','Let’s go!'],['close','A car passes very close','Whoa! That was close!'],['wild','A car comes on his side','Car! Car! Car!'],['bump','Shoulder against shoulder','Hey! Watch it!'],['jab','He hits somebody','Take that!'],['past','He overtakes','See you down there!'],['draft','In the slipstream','Right behind you…'],['fall','He begins to fall','Whoa, whoa, aaah!'],['hurt','He hits the ground','Ouh!'],['up','He gets up again','I’m okay. I’m okay.'],['finish','At the finish','Yes! What a ride!']]],
  ['nico','Nico',[['start','At the start','Try to keep up!'],['past','He overtakes you','On your left!'],['passed','You overtake him','Oh, come on!'],['bump','Shoulder against shoulder','Easy, easy!'],['hit','He is hit','Ow! Seriously?'],['fall','He falls','Nooo!'],['fork','He chooses at the fork','This way! Follow me!'],['won','He is down first','What took you so long?'],['lost','You are down first','Okay, you got me.']]],
  ['driver','Car driver',[['close','A rider passes very close','Are you crazy?!'],['hurry','He is in a hurry','Out of the way!'],['brake','He has to brake hard','Watch out!'],['crash','A rider hits his car','My car!']]]];
const fresh=()=>START.map(([id,name,l])=>({id,name,cues:l.map(([id,name,say])=>({id,name,say,takes:[]}))}));
const PLAIN={cuts:[],fi:.01,fo:.05,pitch:0,vol:0,low:80,high:20000,level:true};
// ---------- state
let S={rev:0,cast:fresh(),made:{}},disk=new Set(),who='rider',cue='start',take=null,sel=null,zoom=false;
const raws=new Map(),unsaved=new Map();   // recordings by id: Float32Array at RATE. unsaved: not on the disk yet
const W=()=>S.cast.find(w=>w.id===who),C=()=>W()?.cues.find(c=>c.id===cue),T=()=>C()?.takes.find(t=>t.id===take);
const say=(t,bad)=>{$('#state').textContent=t;$('#state').className=bad?'bad':''},hint=(t,bad)=>{$('#hint').textContent=t;$('#hint').className=bad?'bad':''};
// ---------- sound data
function wav(x){const b=new ArrayBuffer(44+x.length*2),v=new DataView(b),s=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));s(0,'RIFF');v.setUint32(4,36+x.length*2,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,RATE,true);v.setUint32(28,RATE*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,x.length*2,true);for(let i=0;i<x.length;i++)v.setInt16(44+i*2,Math.round(clamp(x[i],-1,1)*32767),true);return b}
async function decode(bytes){const b=await new OfflineAudioContext(1,1,RATE).decodeAudioData(bytes),o=b.getChannelData(0).slice();for(let c=1;c<b.numberOfChannels;c++){const q=b.getChannelData(c);for(let i=0;i<o.length;i++)o[i]+=q[i]}if(b.numberOfChannels>1)for(let i=0;i<o.length;i++)o[i]/=b.numberOfChannels;return o}
async function raw(id){if(raws.has(id))return raws.get(id);const r=await fetch(`takes/${id}.wav`);if(!r.ok)throw Error('The recording of this take is missing on the disk');const x=await decode(await r.arrayBuffer());raws.set(id,x);return x}
// what is left of the recording: [from, to] in seconds
function parts(e){let l=[[e.a,e.b]];for(const[a,b]of e.cuts)l=l.flatMap(([p,q])=>b<=p||a>=q?[[p,q]]:[[p,a],[b,q]].filter(([x,y])=>y-x>.002));return l}
const rate=e=>2**(e.pitch/12),lengthOf=e=>parts(e).reduce((s,[a,b])=>s+b-a,0)/rate(e);
// a moment of the finished sound as a place in the recording, and back
const toRaw=(e,t)=>{t*=rate(e);const l=parts(e);for(const[a,b]of l){if(t<=b-a)return a+t;t-=b-a}return l.at(-1)?.[1]??e.b},toOut=(e,x)=>{let s=0;for(const[a,b]of parts(e)){if(x<a)break;s+=Math.min(x,b)-a}return s/rate(e)};
// the loudest .3 s: this is what "the same loudness" goes by
function loud(x){const n=Math.min(x.length,Math.round(.3*RATE));if(!n)return 0;let p=0,m=0;for(let i=0;i<x.length;i++){p+=x[i]*x[i];if(i>=n)p-=x[i-n]*x[i-n];if(i>=n-1)m=Math.max(m,p)}return Math.sqrt(m/n)}
async function render(x,e){
  // the parts one after another, 4 ms over each other so that no cut clicks
  const l=parts(e).map(([a,b])=>x.subarray(Math.round(a*RATE),Math.round(b*RATE))).filter(p=>p.length),X=Math.round(.004*RATE);let n=0;const at=l.map((p,i)=>{const o=i?n-Math.min(X,p.length,l[i-1].length):0;n=o+p.length;return o});if(!n)return new Float32Array(1);
  const c=new OfflineAudioContext(1,Math.max(1,Math.ceil(n/rate(e))),RATE),b=c.createBuffer(1,n,RATE),d=b.getChannelData(0);
  l.forEach((p,i)=>{const o=at[i],in_=i?Math.min(X,p.length,l[i-1].length):0,out=i<l.length-1?Math.min(X,p.length,l[i+1].length):0;for(let j=0;j<p.length;j++)d[o+j]+=p[j]*(j<in_?j/in_:1)*(p.length-j<=out?(p.length-j)/out:1)});
  const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate(e);let last=s;const f=(type,hz)=>{const q=c.createBiquadFilter();q.type=type;q.frequency.value=hz;last.connect(q);last=q};
  if(e.low>20){f('highpass',e.low);f('highpass',e.low)}if(e.high<20000){f('lowpass',e.high);f('lowpass',e.high)}last.connect(c.destination);s.start();
  const o=(await c.startRendering()).getChannelData(0).slice();let top=0;for(const v of o)top=Math.max(top,Math.abs(v));
  const g=(e.level?Math.min(.2/(loud(o)||1),.85/(top||1),60):1)*10**(e.vol/20),fi=e.fi*RATE,fo=e.fo*RATE;
  // over .8 it bends, so that nothing goes over 1
  for(let i=0;i<o.length;i++){let v=o[i]*g;const m=Math.abs(v);if(m>.8)v=Math.sign(v)*(.8+.2*Math.tanh((m-.8)/.2));o[i]=v*(i<fi?i/fi:1)*(o.length-1-i<fo?(o.length-1-i)/fo:1)}return o}
// where the voice begins and ends: louder than the quiet of this recording by enough
function trim(x){const h=480,l=[];for(let i=0;i+h<=x.length;i+=h){let s=0;for(let j=i;j<i+h;j++)s+=x[j]*x[j];l.push(Math.sqrt(s/h))}const all=x.length/RATE;if(l.length<8)return[0,all];const o=[...l].sort((a,b)=>a-b),still=o[o.length*.1|0],top=o.at(-1),bar=Math.max(top*.05,Math.min(still*2.5,top*.4)),on=l.map((v,i)=>v>bar&&((l[i+1]??0)>bar||(l[i-1]??0)>bar)),a=on.indexOf(true),b=on.lastIndexOf(true);return a<0?[0,all]:[Math.max(0,a*.01-.05),Math.min(all,b*.01+.16)]}
// ---------- keeping: recordings first, then the list, then the finished files for the game. one after another, whatever is pressed meanwhile
const send=async(path,method,body)=>{let r;try{r=await fetch(path,{method,body})}catch{throw Error('Not saved: the recorder’s server does not answer. Is it still running?')}if(!r.ok){const j=await r.json().catch(()=>({}));throw Error(r.status===409?'Not saved: another window has changed the list. Reload this page':`Not saved: ${j.error||r.status}`)}};
const nameOf=(w,c,t)=>`${w.id}-${c.id}-${t.n}`,sign=t=>JSON.stringify([t.raw,t.e]),wanted=()=>new Map(S.cast.flatMap(w=>w.cues.flatMap(c=>c.takes.filter(t=>t.game).map(t=>[nameOf(w,c,t),t]))));
let timer=0,busy=null,dirty=false,ours=new Set();   // ours: finished files this list has written. only those are ever deleted
function save(){dirty=true;clearTimeout(timer);say('Saving…');timer=setTimeout(flush,350)}
function flush(){clearTimeout(timer);return busy||(busy=work().finally(()=>{busy=null}))}
async function putList(){const rev=S.rev+1;await send('list','PUT',JSON.stringify({...S,rev}));S.rev=rev}
async function work(){try{while(dirty){dirty=false;for(const[id,x]of[...unsaved]){await send(`takes/${id}.wav`,'PUT',wav(x));unsaved.delete(id)}await putList();if(await finish())await putList()}say('Saved')}catch(e){dirty=true;say(e.message,1)}behind()}
async function finish(all=touched){let n=0;const l=wanted();for(const[f,t]of l)if(all.has(t.id)&&(S.made[f]!==sign(t)||!disk.has(f))){const s=sign(t),x=await render(await raw(t.raw),JSON.parse(s)[1]);await send(`game/${f}.wav`,'PUT',wav(x));S.made[f]=s;disk.add(f);ours.add(f);n++}
  for(const f of[...ours])if(!wanted().has(f)){await send(`game/${f}.wav`,'DELETE');delete S.made[f];disk.delete(f);ours.delete(f);n++}return n}
const touched=new Set();   // takes changed here since the page was opened
function behind(){const l=[...wanted()].filter(([f,t])=>!disk.has(f)||S.made[f]!==sign(t)),n=dirty?0:l.length;$('#behind').hidden=!n;$('#behind span').textContent=n===1?'One finished file is missing in this copy of the game.':`${n} finished files are missing in this copy of the game.`}
// lines that are recorded and that the game does not have yet
const missing=()=>S.cast.flatMap(w=>w.cues).filter(c=>c.takes.length&&!c.takes.some(t=>t.game));
$('#allin').onclick=()=>change(()=>{for(const c of missing()){const t=c.takes.at(-1);t.game=true;touched.add(t.id)}});
$('#behind button').onclick=()=>{for(const t of wanted().values())touched.add(t.id);save()};
addEventListener('beforeunload',e=>{if(dirty||busy||tape)e.preventDefault()});
// ---------- undo: the whole list as it was before each step
const past=[],next=[];let held='';
const snap=()=>JSON.stringify(S.cast);
// tag: several small steps of one kind, such as dragging a slider, are one step
function change(f,tag=''){const b=snap();if(!(tag&&tag===held)){past.push(b);if(past.length>200)past.shift()}held=tag;next.length=0;f();const t=T();if(t)touched.add(t.id);save();draw()}
function step(from,to){if(!from.length||tape)return;stop();to.push(snap());S.cast=JSON.parse(from.pop());held='';for(const t of S.cast.flatMap(w=>w.cues.flatMap(c=>c.takes)))touched.add(t.id);if(!W())who=S.cast[0]?.id;if(!C())cue=W()?.cues[0]?.id;if(!T())take=C()?.takes.at(-1)?.id??null;sel=null;save();draw()}
$('#undo').onclick=()=>step(past,next);$('#redo').onclick=()=>step(next,past);
// ---------- listening
let A=null,playing=null,turn=0;const out=()=>{A||=new AudioContext();if(A.state==='suspended')A.resume();return A};
const buffer=(a,x)=>{const b=a.createBuffer(1,x.length,RATE);b.copyToChannel(x,0);return b};
// wheels and wind as the game mixes them at this speed (site/sound.js, load(), build() and set()), and the voice as loud as the game has it at 200 %, its first setting (site/options.js)
const beds={};async function bed(k,fade){return beds[k]||=(async()=>{const r=await fetch(`ride/${k}.mp3`);if(!r.ok)throw Error('The sounds of the ride are missing in site/assets');const x=await decode(await r.arrayBuffer()),f=Math.min(Math.floor(fade*RATE),x.length>>2),n=x.length-f,o=x.slice(0,n);let s=0;for(let i=0;i<n;i++){if(i<f){const t=i/f*Math.PI/2;o[i]=x[i]*Math.sin(t)+x[n+i]*Math.cos(t)}s+=o[i]*o[i]}const g=.12/Math.sqrt(s/n||1);for(let i=0;i<n;i++)o[i]*=g;return o})().catch(e=>{delete beds[k];throw e})}
async function ride(a,kmh,to){const k=clamp(kmh/3.6/29,0,1.2),air=k*k,F=f=>{const q=a.createBiquadFilter();q.frequency.value=f;q.Q.value=.5;return q};
  return Promise.all([['roll_a',.6,.8*k**1.5,.62+.5*k,1200+5200*k],['roll_b',.6,.62*k*k,.55+.55*k],['wind_a',1.5,.88*air,.92+.14*k,900+3200*k],['wind_b',1.5,.62*air*k,.9+.2*k]].map(async([n,x,v,r,f])=>{const b=buffer(a,await bed(n,x));return()=>{const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=r;g.gain.value=v;let l=s;if(f){const q=F(f);l.connect(q);l=q}l.connect(g).connect(to);s.start(0,Math.random()*b.duration);return s}}))}
function stop(){turn++;const p=playing;playing=null;if(p)for(const s of p.all)try{s.stop()}catch{}$('#play').textContent='Play';$('#orig').textContent='Original';paint()}
// orig: the recording as it is, between the same two edges. from: a place in the recording
async function play(orig=false,from=null){const t=T();if(!t||tape)return;stop();const my=turn,a=out(),e=structuredClone(t.e);
  try{const x=await raw(t.raw),y=orig?x.slice(Math.round(e.a*RATE),Math.round(e.b*RATE)):await render(x,e),kmh=orig?0:+$('#ride').value,mix=a.createGain();let starts=[];
    if(kmh){const c=(o)=>{const q=a.createDynamicsCompressor();for(const k in o)q[k].value=o[k];return q},half=a.createGain();half.gain.value=.5;mix.connect(c({threshold:-14,knee:10,ratio:1.8,attack:.03,release:.3})).connect(c({threshold:-5,knee:0,ratio:20,attack:.002,release:.09})).connect(half).connect(a.destination);starts=await ride(a,kmh,mix)}else mix.connect(a.destination);
    if(my!==turn)return;const s=a.createBufferSource();s.buffer=buffer(a,y.length?y:new Float32Array(1));s.loop=$('#loop').checked;const all=starts.map(f=>f()),lead=kmh?.7:0,len=s.buffer.duration;let o=from==null?0:orig?from-e.a:toOut(e,from);if(!(o>=0&&o<len-.01))o=0;
    if(kmh&&!s.loop){for(const q of all)q.stop(a.currentTime+lead+len-o+.7)}const loud=a.createGain();loud.gain.value=kmh?2:1;s.connect(loud).connect(mix);s.start(a.currentTime+lead,o);all.push(s);playing={all,t0:a.currentTime+lead-o,len,e,orig,loop:s.loop};(orig?$('#orig'):$('#play')).textContent='Stop';
    s.onended=()=>{if(my===turn&&!kmh)stop()};if(kmh&&!s.loop)all[0].onended=()=>{if(my===turn)stop()};tick()}catch(err){if(my===turn){stop();hint(err.message,1)}}}
function head(){const p=playing;if(!p)return null;let t=A.currentTime-p.t0;if(t<0)return null;if(p.loop)t%=p.len;else if(t>p.len)return null;return p.orig?p.e.a+t:toRaw(p.e,t)}
function tick(){if(!playing)return;paint();requestAnimationFrame(tick)}
// ---------- the microphone
let mic=null,tape=null,starting=false,last=0;   // tape: what is being recorded
const TAP=`registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process([i]){const x=i[0];if(x){for(let k=0;k<x.length;k++){this.b[this.n++]=x[k];if(this.n===1024){this.port.postMessage(this.b);this.b=new Float32Array(1024);this.n=0}}}return true}})`;
async function open(){if(mic)return mic;if(!navigator.mediaDevices?.getUserMedia)throw Error('This browser gives no microphone here. Open the page at http://localhost');
  const id=$('#mic').value,stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:id?{exact:id}:undefined,channelCount:1,echoCancellation:false,autoGainControl:false,noiseSuppression:$('#quiet').checked}});
  let ctx;try{ctx=new AudioContext();await ctx.resume();const u=URL.createObjectURL(new Blob([TAP],{type:'text/javascript'}));await ctx.audioWorklet.addModule(u);URL.revokeObjectURL(u);const n=new AudioWorkletNode(ctx,'tap',{numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'}),z=ctx.createGain();z.gain.value=0;ctx.createMediaStreamSource(stream).connect(n).connect(z).connect(ctx.destination);n.port.onmessage=e=>heard(e.data)}catch(e){stream.getTracks().forEach(t=>t.stop());ctx?.close();throw e}
  mic={stream,ctx};stream.getAudioTracks()[0].onended=()=>{hint('The microphone went away',1);if(tape)end();close()};$('#micoff').hidden=false;mics();return mic}
function close(){if(!mic)return;mic.stream.getTracks().forEach(t=>{t.onended=null;t.stop()});mic.ctx.close();mic=null;$('#micoff').hidden=true;level(0)}
async function mics(){const l=(await navigator.mediaDevices?.enumerateDevices?.()||[]).filter(d=>d.kind==='audioinput'&&d.deviceId&&d.deviceId!=='default'),s=$('#mic'),v=s.value||localStorage.voiceMic||'';s.replaceChildren(new Option('Standard',''),...l.filter(d=>d.label).map(d=>new Option(d.label,d.deviceId)));s.value=[...s.options].some(o=>o.value===v)?v:''}
const level=v=>{$('#meter i').style.transform=`scaleX(${v})`;$('#meter').classList.toggle('hot',v>=.98)};
function heard(x){let m=0;for(const v of x)m=Math.max(m,Math.abs(v));last=Math.max(m,last*.86);level(clamp(1+Math.log10(last+1e-6)*20/54,0,1));if(!tape)return;tape.l.push(x);tape.n+=x.length;tape.top=Math.max(tape.top,m);tape.peaks.push(m);$('#pos').textContent='';hint(`${(tape.n/tape.sr).toFixed(1)} s`);paint();if(tape.n/tape.sr>=LONGEST)end()}
const wait=ms=>new Promise(f=>setTimeout(f,ms));
async function record(){if(tape)return end();if(starting){starting=false;return}const c=C();if(!c)return;stop();starting=true;const my={who,cue};$('#rec').textContent='Cancel';hint('');
  try{const m=await open();if($('#lead').checked)for(const n of[3,2,1]){if(!starting)break;$('#count').textContent=n;$('#count').hidden=false;await wait(600)}$('#count').hidden=true;if(!starting||!mic)return;tape={...my,l:[],n:0,peaks:[],top:0,sr:m.ctx.sampleRate}}
  catch(e){hint(e.name==='NotAllowedError'?'The microphone is not allowed: allow it in the address bar, and for the browser in macOS System Settings, Privacy & Security':e.name==='NotFoundError'||e.name==='OverconstrainedError'?'This microphone was not found: choose another one':e.message,1)}
  finally{starting=false;$('#count').hidden=true;draw()}}
async function end(){const t=tape;if(!t||t.ending)return;t.ending=true;await wait(120);tape=null;draw();if(!t.n)return hint('Nothing came from the microphone',1);let x=new Float32Array(t.n),o=0;for(const p of t.l){x.set(p,o);o+=p.length}
  if(t.sr!==RATE){const c=new OfflineAudioContext(1,Math.ceil(x.length*RATE/t.sr),RATE),b=c.createBuffer(1,x.length,t.sr);b.copyToChannel(x,0);const s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start();x=(await c.startRendering()).getChannelData(0).slice()}
  add(x,t.who,t.cue);if(t.top<.003)hint('Almost nothing was heard: is this the right microphone?',1);else if(t.top>=.99)hint('Too loud, it clips: go further away or turn the microphone down',1);else{hint('');play()}}
const nextN=(w,c)=>1+Math.max(0,...c.takes.map(t=>t.n),...[...disk,...Object.keys(S.made)].filter(f=>f.startsWith(`${w.id}-${c.id}-`)).map(f=>+f.split('-')[2]));
function add(x,w=who,c=cue){const id=uid();raws.set(id,x);unsaved.set(id,x);const[a,b]=trim(x);change(()=>{who=w;cue=c;const q=C(),t={id:uid(),raw:id,n:nextN(W(),q),len:x.length/RATE,game:false,e:{...structuredClone(PLAIN),a,b}};q.takes.push(t);take=t.id;sel=null})}
// a voice by the computer (serve.py, /speak). all lines of a person in one go, for each time it is another voice, and so they share the number of the take. somebody with many lines gets only the one that is open
let making=0,maker=false;$('#speak').onclick=async()=>{const w=W(),c=C();if(!w||!c||tape||making)return;if(!maker)return hint('Not set up on this computer yet. In the terminal: sh voice/setup.sh',1);const l=w.cues.length<=5?[...w.cues]:[c];
  const r=await ask(l.length>1?`A new voice for ${w.name}, all ${l.length} lines`:`A new voice for “${c.name}”`,[['Who speaks, and how? English works best',w.voice||'A Swiss man around forty from the mountains, speaking Swiss German dialect with a strong Swiss accent. Outdoors, SHOUTING loudly at somebody who races past him.',true],['The lines as they are written, so write them as they sound: “Pass uuf!”']],'Make it');if(!r)return;
  making=1;draw();const t0=Date.now(),tick=setInterval(()=>hint(`The computer speaks… ${Math.round((Date.now()-t0)/1000)} s`),500);
  try{let f=[];for(let i=0;i<4&&!f.length;i++){const q=await fetch('speak',{method:'POST',body:JSON.stringify({voice:r[0],lines:l.map(c=>c.say),seed:Math.random()*2**31|0})}),j=await q.json().catch(()=>({}));if(!q.ok)throw Error(j.error||`the server says ${q.status}`);f=j.files}
    if(!f.length)throw Error('the lines could not be told apart, four times. Shorter lines help');const x=[];for(const b of f)x.push(await decode(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer));clearInterval(tick);
    const v=S.cast.find(q=>q.id===w.id),to=v?l.map(c=>v.cues.find(q=>q.id===c.id)):[],n=Math.max(1,...to.filter(Boolean).map(c=>nextN(v,c)));if(!to.some(Boolean))throw Error('the line is gone');
    change(()=>{v.voice=r[0];to.forEach((c,i)=>{if(!c)return;const id=uid(),[a,b]=trim(x[i]);raws.set(id,x[i]);unsaved.set(id,x[i]);const t={id:uid(),raw:id,n,len:x[i].length/RATE,game:false,made:'computer',e:{...structuredClone(PLAIN),a,b}};c.takes.push(t);if(v.id===who&&c.id===cue&&!tape){take=t.id;sel=null}})});hint('');if(!tape&&v.id===who&&T()?.n===n)play()}
  catch(e){hint('No voice: '+e.message,1)}finally{clearInterval(tick);making=0;draw()}};
$('#rec').onclick=record;$('#micoff').onclick=()=>{if(tape)end().then(close);else{starting=false;close()}};
$('#mic').onchange=()=>{localStorage.voiceMic=$('#mic').value;if(!tape)close()};$('#quiet').onchange=()=>{if(!tape)close()};
$('#bring').onclick=()=>$('#file').click();$('#file').onchange=async()=>{await bring([...$('#file').files]);$('#file').value=''};
async function bring(l){const w=who,c=cue;for(const f of l)try{const x=await decode(await f.arrayBuffer());if(x.length/RATE>300)throw 0;add(x,w,c);hint('')}catch{hint(`${f.name}: not a sound this browser can read, or longer than 5 minutes`,1)}}
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();if(!tape&&C()&&e.dataTransfer.files.length)bring([...e.dataTransfer.files])});
// ---------- the picture of the take
const cv=$('#wave'),view=()=>{const t=T();if(!t)return[0,1];if(!zoom)return[0,t.len];const m=Math.max(.05,(t.e.b-t.e.a)*.06);return[Math.max(0,t.e.a-m),Math.min(t.len,t.e.b+m)]};let grab=null;
function paint(){const w=cv.clientWidth,h=cv.clientHeight,d=devicePixelRatio||1;if(!w)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);const mid=h/2;
  if(tape){g.fillStyle='#ff5a45';const p=tape.peaks,n=Math.floor(w/3),o=Math.max(0,p.length-n);for(let i=o;i<p.length;i++){const y=Math.max(1,p[i]*mid*.95);g.fillRect((i-o)*3,mid-y,2,y*2)}return}
  const t=T();if(!t)return;const x=raws.get(t.raw),[va,vb]=grab?.view||view(),X=s=>(s-va)/(vb-va)*w;if(!x){raw(t.raw).then(paint,e=>hint(e.message,1));return}
  let top=.05;if(t.top)top=t.top;else{for(const v of x)top=Math.max(top,Math.abs(v));Object.defineProperty(t,'top',{value:top,enumerable:false})}
  const l=parts(t.e),sp=(vb-va)*RATE/w;for(let i=0;i<w;i++){const a=Math.floor(va*RATE+i*sp),b=Math.max(a+1,Math.floor(a+sp)),st=Math.max(1,(b-a)>>8);let lo=0,hi=0;for(let j=a;j<b&&j<x.length;j+=st){lo=Math.min(lo,x[j]);hi=Math.max(hi,x[j])}const s=va+(i+.5)/w*(vb-va);g.fillStyle=l.some(([p,q])=>s>=p&&s<=q)?'#fff7e8':'#4a5160';g.fillRect(i,mid-hi/top*mid*.88-.5,1,(hi-lo)/top*mid*.88+1)}
  if(sel){g.fillStyle='#ffcf6b33';g.fillRect(X(sel[0]),0,X(sel[1])-X(sel[0]),h)}
  g.fillStyle='#ffcf6b';for(const[s,k]of[[t.e.a,1],[t.e.b,-1]]){const p=X(s);g.fillRect(k>0?p-2:p,0,2,h);g.beginPath();g.roundRect(k>0?p-2:p-10,h/2-20,12,40,3);g.fill()}
  const p=head();if(p!=null){g.fillStyle='#ff5a45';g.fillRect(X(p)-1,0,2,h)}
  $('#pos').textContent=sel?`${(sel[1]-sel[0]).toFixed(2)} s chosen`:`${lengthOf(t.e).toFixed(2)} s`}
const where=e=>{const[a,b]=grab?.view||view(),r=cv.getBoundingClientRect();return clamp(a+(e.clientX-r.left)/r.width*(b-a),0,T().len)};
const edge=e=>{const t=T(),[a,b]=view(),r=cv.getBoundingClientRect(),px=s=>Math.abs(r.left+(s-a)/(b-a)*r.width-e.clientX),p=px(t.e.a),q=px(t.e.b);return Math.min(p,q)>12?null:p<q?'a':'b'};
cv.onpointerdown=e=>{if(!T()||tape||e.button)return;cv.setPointerCapture(e.pointerId);const k=edge(e);grab={k,view:view(),s:where(e),x:e.clientX,far:false,tag:'edge'+uid()}};
cv.onpointermove=e=>{const t=T();if(!t||tape)return;if(!grab){cv.style.cursor=edge(e)?'ew-resize':'text';return}if(Math.abs(e.clientX-grab.x)>3)grab.far=true;if(!grab.far)return;const s=where(e);
  if(grab.k)change(()=>{if(grab.k==='a')t.e.a=clamp(s,0,t.e.b-.03);else t.e.b=clamp(s,t.e.a+.03,t.len)},grab.tag);else{sel=[Math.min(s,grab.s),Math.max(s,grab.s)];buttons();paint()}};
cv.onpointerup=()=>{const g=grab;grab=null;if(!g)return;if(!g.far&&!g.k){sel=null;buttons();play(false,g.s)}else if(sel&&sel[1]-sel[0]<.01)sel=null;paint()};cv.onpointercancel=()=>{grab=null;paint()};
new ResizeObserver(paint).observe(cv);
// ---------- editing
const has=()=>sel&&T(),inside=(e,[a,b])=>parts(e).some(([p,q])=>a<q&&b>p);
$('#keep').onclick=()=>{if(!has())return;stop();change(()=>{const e=T().e;[e.a,e.b]=[sel[0],Math.max(sel[1],sel[0]+.03)];sel=null})};
$('#cut').onclick=()=>{if(!has())return;const t=T(),e=structuredClone(t.e);e.cuts.push([...sel]);if(!parts(e).length)return hint('Then nothing would be left',1);stop();change(()=>{t.e=e;sel=null})};
$('#back').onclick=()=>{if(!has())return;stop();change(()=>{const e=T().e,[a,b]=sel;e.cuts=e.cuts.flatMap(([p,q])=>b<=p||a>=q?[[p,q]]:[[p,a],[b,q]].filter(([x,y])=>y-x>.002));if(a<e.a)e.a=a;if(b>e.b)e.b=b;sel=null})};
$('#copy').onclick=()=>{const t=T();if(!t)return;stop();change(()=>{const c=C(),n={...structuredClone(t),id:uid(),n:nextN(W(),c),game:false};if(sel){[n.e.a,n.e.b]=[sel[0],Math.max(sel[1],sel[0]+.03)];if(!parts(n.e).length)n.e.cuts=[]}c.takes.push(n);take=n.id;sel=null})};
$('#fresh').onclick=()=>{const t=T();if(!t)return;stop();change(()=>{t.e={...structuredClone(PLAIN),a:0,b:t.len};sel=null})};
$('#del').onclick=()=>{const t=T();if(!t)return;stop();change(()=>{const c=C(),i=c.takes.indexOf(t);c.takes.splice(i,1);take=(c.takes[i]||c.takes[i-1])?.id??null;sel=null});hint('Deleted. Undo brings it back')};
$('#zoom').onclick=()=>{zoom=!zoom;$('#zoom').setAttribute('aria-pressed',zoom);$('#zoom').textContent=zoom?'Show all':'Zoom in';paint()};
$('#play').onclick=()=>playing&&!playing.orig?stop():play();$('#orig').onclick=()=>playing?.orig?stop():play(true);$('#ride').onchange=()=>{if(playing&&!playing.orig)play()};$('#loop').onchange=()=>{if(playing)play(playing.orig)};
// name, from, to, step, how it is written, how the slider stands for the value
const KNOBS=[['vol','Volume',-18,12,.5,v=>`${v>0?'+':''}${v} dB`],['pitch','Pitch and speed',-8,8,.5,v=>v?`${v>0?'+':''}${v} semitones`:'as recorded'],['fi','Fade in',0,1,.01,v=>`${v.toFixed(2)} s`],['fo','Fade out',0,1.5,.01,v=>`${v.toFixed(2)} s`],['low','Take away rumble below',20,600,10,v=>v>20?`${v} Hz`:'off'],['high','Take away hiss above',1500,20000,100,v=>v<20000?`${(v/1000).toFixed(1)} kHz`:'off']];
const knobs={};for(const[k,name,a,b,s]of KNOBS){const l=el('label','',$('#knobs'));el('span','',l,name);const o=el('output','',l),i=el('input','',l);Object.assign(i,{type:'range',min:a,max:b,step:s});i.oninput=()=>change(()=>{T().e[k]=+i.value},'knob'+k+take);i.onchange=()=>{held='';play()};i.ondblclick=()=>change(()=>{T().e[k]=PLAIN[k]});knobs[k]={i,o}}
{const l=el('label','tick',$('#knobs')),i=el('input','',l);i.type='checkbox';l.append('Same loudness as the other lines');i.onchange=()=>{change(()=>{T().e.level=i.checked});play()};knobs.level={i}}
// ---------- lines and people
function ask(title,fields,ok='Save'){const d=$('#ask');d.querySelector('h2').textContent=title;const b=d.querySelector('div');b.replaceChildren();const l=fields.map(([t,v,long])=>{if(v===undefined){el('p','',b,t);return null}const q=el('label','',b,t),i=el(long?'textarea':'input','',q);i.value=v;i.required=true;i.maxLength=long?1000:60;if(long)i.rows=6;return i}).filter(Boolean);$('#askok').textContent=ok;d.returnValue='';d.showModal();return new Promise(f=>{d.onclose=()=>f(d.returnValue==='ok'?l.map(i=>i.value.trim()||'Without a name'):null)})}
const slug=(name,taken)=>{const s=name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,24)||'line';let q=s,i=2;while(taken.includes(q))q=s+'_'+i++;return q};
async function addCue(w){const r=await ask(`New line for ${w.name}`,[['When is it said?',''],['What is said?','']]);if(!r)return;change(()=>{w=S.cast.find(q=>q.id===w.id);const c={id:slug(r[0],w.cues.map(q=>q.id)),name:r[0],say:r[1],takes:[]};w.cues.push(c);pick(w.id,c.id)})}
$('#recue').onclick=async()=>{const r=await ask('Rename',[['Who',W().name],['When',C().name]]);if(r)change(()=>{W().name=r[0];C().name=r[1]})};
$('#uncue').onclick=async()=>{const n=C().takes.length;if(n&&!await ask('Delete this line?',[[`${n===1?'Its take goes':`Its ${n} takes go`} with it. Undo brings everything back until you close the page.`]],'Delete'))return;stop();change(()=>{const w=W(),i=w.cues.indexOf(C());w.cues.splice(i,1);if(!w.cues.length)S.cast.splice(S.cast.indexOf(w),1);const v=w.cues.length?w:S.cast[0];pick(v?.id,(v?.cues[i]||v?.cues.at(-1))?.id)})};
$('#say').oninput=()=>change(()=>{C().say=$('#say').value},'say'+who+cue);$('#say').onblur=()=>held='';
function pick(w,c){if(tape||starting)return;stop();who=w;cue=c;take=C()?.takes.at(-1)?.id??null;sel=null;hint('')}
// ---------- the page
function buttons(){const t=T(),s=!!has();$('#keep').disabled=!s;$('#cut').disabled=!s||!inside(t.e,sel);$('#back').disabled=!s||(!t.e.cuts.some(([a,b])=>a<sel[1]&&b>sel[0])&&sel[0]>=t.e.a&&sel[1]<=t.e.b)}
function draw(){const n=$('#cast'),y=n.scrollTop,on=!!tape,focus=document.activeElement?.dataset?.key;n.replaceChildren();
  for(const w of S.cast){const h=el('div','who',n);el('b','',h,w.name);const a=el('button','bare',h,'Add line');a.disabled=on;a.onclick=()=>addCue(w);for(const c of w.cues){const b=el('button','cue',n);b.dataset.key=w.id+'-'+c.id;b.disabled=on;b.title=c.say;el('span','',b,c.name);const g=c.takes.filter(t=>t.game).length;if(c.takes.length)el('i',g?'in':'',b,g?`${g} in game`:`${c.takes.length} ${c.takes.length===1?'take':'takes'}`);if(w.id===who&&c.id===cue)b.setAttribute('aria-current',true);b.onclick=()=>{pick(w.id,c.id);draw()}}}
  const p=el('button','bare',n,'Add somebody');p.style.marginTop='14px';p.disabled=on;p.onclick=async()=>{const r=await ask('Who is new?',[['Name',''],['When is the first line said?',''],['What is said?','']]);if(r)change(()=>{const w={id:slug(r[0],S.cast.map(q=>q.id)),name:r[0],cues:[{id:slug(r[1],[]),name:r[1],say:r[2],takes:[]}]};S.cast.push(w);pick(w.id,w.cues[0].id)})};
  n.scrollTop=y;if(focus)n.querySelector(`[data-key="${focus}"]`)?.focus();
  const c=C(),t=T();for(const q of['#when','#say','#rec','#speak','#bring'])$(q).hidden=!c;$('#when span').textContent=c?`${W().name}: ${c.name}`:'';if(c&&$('#say').value!==c.say)$('#say').value=c.say;$('#say').disabled=on;
  $('#speak').disabled=on||starting||!!making;$('#speak').textContent=making?'Speaking…':'By computer';$('#rec').textContent=on?'Stop':starting?'Cancel':'Record';$('#rec').classList.toggle('on',on);for(const q of['#recue','#uncue','#bring','#mic','#quiet'])$(q).disabled=on;$('#undo').disabled=on||!past.length;{const n=missing().length;$('#allin').hidden=!n;$('#allin').disabled=on;$('#allin').textContent=n===1?'Put the new line in the game':`Put all ${n} new lines in the game`}$('#redo').disabled=on||!next.length;
  const l=$('#takes');l.replaceChildren();for(const q of c?.takes||[]){const d=el('div','take',l),b=el('button','',d,`Take ${q.n}, ${lengthOf(q.e).toFixed(1)} s${q.made?', computer':''}`);if(q.id===take)d.setAttribute('aria-current',true);b.disabled=on;b.onclick=()=>{take=q.id;sel=null;draw();play()};const k=el('label','',d),i=el('input','',k);i.type='checkbox';i.checked=q.game;i.disabled=on;k.append('in the game');i.onchange=()=>change(()=>{q.game=i.checked;touched.add(q.id)})}
  $('#empty').hidden=!c||c.takes.length>0||on;$('#edit').hidden=!(t||on);$('#edit').classList.toggle('on',on);for(const q of $('#edit').querySelectorAll('button,input,select'))q.disabled=on;
  if(t){for(const[k,,,,,f]of KNOBS){knobs[k].i.value=t.e[k];knobs[k].o.textContent=f(t.e[k])}knobs.level.i.checked=t.e.level;if(!on)buttons()}paint()}
addEventListener('keydown',e=>{if($('#ask').open)return;const f=e.target,typing=f.matches('input:not([type=range]):not([type=checkbox]),select');if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!typing){e.preventDefault();e.shiftKey?step(next,past):step(past,next);return}if(typing){if(e.key==='Enter'||e.key==='Escape')f.blur();return}if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(e.key==='r'||e.key==='R')record();else if(e.key===' '&&!f.matches('button,input')){e.preventDefault();if(tape)end();else playing?stop():play()}else if((e.key==='Backspace'||e.key==='Delete')&&sel){e.preventDefault();$('#cut').click()}else if(e.key==='Escape'){if(starting)starting=false;else if(playing)stop();else if(sel){sel=null;buttons();paint()}}});
// a button that was clicked does not keep the space bar for itself
addEventListener('pointerup',()=>setTimeout(()=>{const a=document.activeElement;if(a?.matches('button,input[type=range],input[type=checkbox]')&&!$('#ask').open)a.blur()}));
try{const r=await fetch('list');if(!r.ok)throw 0;const j=await r.json();if(j.list)S=j.list;S.made||={};disk=new Set(j.files);maker=!!j.maker;ours=new Set(Object.keys(S.made).filter(f=>disk.has(f)&&wanted().has(f)));$('#state').title=`Recordings: ${j.takes}\nFor the game: ${j.game}`;if(!C()){who=S.cast[0]?.id;cue=W()?.cues[0]?.id}take=C()?.takes.at(-1)?.id??null;mics();draw();behind()}
catch{say('The list of recordings could not be read. Nothing will be changed: look at the terminal, then reload',1);$('main').inert=$('#cast').inert=true}
