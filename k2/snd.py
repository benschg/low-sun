import http.server,threading,functools,io,wave,numpy as np
from playwright.sync_api import sync_playwright
ROOT='/home/claude/site';b=io.BytesIO();w=wave.open(b,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(48000);w.writeframes((np.random.default_rng(1).normal(0,.1,48000)*np.exp(-np.arange(48000)/9000)*32767).astype('<i2').tobytes());w.close();WAV=b.getvalue()
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0]
        if p=='/t.html':d=b'<!doctype html><title>t</title>';t='text/html'
        elif p.endswith('.mp3') and __import__('os').path.exists(ROOT+p):d=open(ROOT+p,'rb').read();t='audio/mpeg'
        elif p.endswith('.mp3'):d=WAV;t='audio/wav'
        else:return super().do_GET()
        s.send_response(200);s.send_header('Content-Type',t);s.send_header('Content-Length',str(len(d)));s.end_headers();s.wfile.write(d)
http.server.ThreadingHTTPServer.request_queue_size=128;v=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT));threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    B=p.chromium.launch(channel='chromium',args=['--autoplay-policy=no-user-gesture-required']);g=B.new_page();g.on('pageerror',lambda e:print('!',e));g.goto(f'http://127.0.0.1:{v.server_port}/t.html')
    print(g.evaluate("""async()=>{const W=await import('./world.js'),run=(await import('./run-kueblis.js')).default;W.use(run);const G=await import('./game.js');G.begin(run);const{Sound}=await import('./sound.js'),{Race}=await import('./race.js');
      const out=[];const snd=new Sound();await snd.ready;snd.wake();snd.heard=[];out.push('mode '+snd.mode+' '+snd.a.state);
      // solo: Nico is punched down, then the player falls by himself
      const r=new G.Ride();r.ride=2;r.goal=run.NICO.DEMO;r.reset(...run.START);for(let i=0;i<900;i++)r.step(1/60,G.autopilot(r));r.events.length=0;const m=r.mate;r.s=m.r.s-.3;r.u=Math.min(2.4,m.r.u+1.1)>m.r.u?Math.min(2.4,m.r.u+1.1):0;m.r.sway={t:0,k:1,o:1};r.view();
      const go=async(n,f)=>{for(let i=0;i<n;i++){r.step(1/60,{...G.autopilot(r),hit:f&&i===0});for(const[e,x,k]of r.events.splice(0)){if(e==='jab')snd.jab(x,k);if(e==='crash')snd.crash(r.fall);out.push(e+' '+(typeof x==='string'?x:'')+' '+i)}r.view();snd.set(r,1/60,1);await new Promise(q=>setTimeout(q,16))}};
      await go(150,true);out.push('Nico down '+!!m.r.crash+' '+snd.heard.map(h=>h.name+':'+(h.vol).toFixed(2)).join(' '));snd.heard=[];r.tumble();await go(150);out.push('own fall '+snd.heard.map(h=>h.name+':'+h.vol.toFixed(2)).join(' '));r.getUp();await go(40);out.push('broke '+JSON.stringify(snd.broke.map(x=>!!x)));{const car={s:r.s+100,u:-1.5,v:23,dir:-1,wild:1};r.traffic.list.push(car);r.crash=0;r.fall=null;snd.honk(car,1);const o=[];for(let i=0;i<180;i++){car.s-=23/60;r.s+=16/60;if(i===155){snd.horns=0;snd.honk(car)}snd.set(r,1/60,1);await new Promise(q=>setTimeout(q,16));if(i%20===0||i>150&&i%8===0)o.push((car.s-r.s).toFixed(0)+'m '+snd.honks.map(h=>h.g.value.toFixed(2)+'x'+h.r.value.toFixed(2)+' pan'+h.p.value.toFixed(1)).join('+'))}out.push('horn '+o.join(' | '));const w={s:r.s+3,u:-1.5,v:13,dir:-1};snd.horns=0;snd.honk(w);out.push('wagon '+snd.honks.length+' missing '+['horn_a','horn_b','horn_c','horn_d','horn_e','bone_a','bone_b','bone_c','snap_a','snap_b','snap_c','snap_d'].filter(k=>!snd.rec[k]))}
snd.kick(.16,1);snd.kick(.1,-1);await new Promise(f=>setTimeout(f,300));out.push('kick ok');
return out.join('\\n')}"""));B.close()
