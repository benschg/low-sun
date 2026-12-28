# does one hear people, cows and sheep? hearlife.py [run=kueblis] [what=walk,cow,sheep]: the sound of a ride past each of them, measured: how loud in all, and how loud voices and bells alone (dB), every half second. needs no loudspeaker, tells nothing about whether it sounds good
# wav=<folder>: writes what is heard as files, to be listened to
from man import *
JS="""async([what,secs])=>{const G=await import('./game.js'),{Sound}=await import('./sound.js'),h=1/60,start=(await import('./world.js')).RUN.START;let r,l;for(let n=1;n<9;n++){r=new G.Ride();r.salt=n;r.ride=n;r.reset(...start);l=r.beings.groups.find(g=>g.kind===what);if(l)break}if(!l)return null;
 for(let i=0;i<60*560&&r.s<l.at-r.v*4;i++){r.step(h,G.autopilot(r));r.events.length=0}
 const snd=new Sound();await snd.ready;snd.wake();await snd.a.resume();const a=snd.a,n=4096,all=a.createAnalyser();all.fftSize=n;snd.sum.connect(all);const own=a.createAnalyser();own.fftSize=n;const shot=snd.shot.bind(snd);let made=[];snd.shot=(k,...q)=>{const o=shot(k,...q);if(/^(shout|moo|baa|bell)/.test(k)){made.push(k);const g=a.createGain();g.gain.value=1;o.p&&0;o.s.connect(o.probe=a.createGain());o.probe.gain.value=0;o.probe.connect(own);live.push(o)}return o};const live=[];
 const D=a.createMediaStreamDestination();snd.master.connect(D);const rec=new MediaRecorder(D.stream),parts=[];rec.ondataavailable=e=>parts.push(e.data);rec.start();
 const buf=new Float32Array(n),db=x=>{x.getFloatTimeDomainData(buf);return +(10*Math.log10(buf.reduce((s,v)=>s+v*v,1e-9)/n)).toFixed(0)},out=[];let t0=a.currentTime,done=0;
 while(a.currentTime-t0<secs){await new Promise(q=>setTimeout(q,16));const t=a.currentTime-t0;let d=0;while(done<t){r.step(h,G.autopilot(r));done+=h;d+=h;for(const[w,q]of r.events.splice(0))if(/shout|moo|baa/.test(w))snd.cry(w,q)}snd.set(r,Math.max(d,.001));for(const o of live)o.probe.gain.value=o.g.value;if(t>out.length*.5)out.push([(l.at-r.s).toFixed(0)+' m',db(all),db(own)])}
 const got=new Promise(q=>rec.onstop=q);rec.stop();await got;const b=new Uint8Array(await new Blob(parts).arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return{made,out,wav:btoa(s),mode:snd.mode,v:r.v}}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal','--autoplay-policy=no-user-gesture-required','--mute-audio']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w=320&h=180');g.wait_for_function('window.GAME||window.GPUERR',timeout=90000)
    for w in args.get('what','walk,cow,sheep').split(','):
        o=g.evaluate(JS,[w,float(args.get('secs','9'))])
        if not o:print(w,'nobody');continue
        print(w,o['mode'],'played',o['made'],'\n  distance, all, voices and bells:',' | '.join(' '.join(map(str,q)) for q in o['out']))
        if 'wav' in args:os.makedirs(args['wav'],exist_ok=True);open(f"{args['wav']}/{w}.webm",'wb').write(base64.b64decode(o['wav']))
    b.close()
