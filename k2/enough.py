# Does a ride show everything while its world is still coming in? Two pages ride the same way: one has the whole world, the other only the pieces that are needed as far as it has got (site/arrivals.js). Their pictures have to be the same, every so many metres.
# python3 k2/enough.py [ride ...] [light=...] [step=50] [at=metre: only there] [keep=folder: pictures of the places that differ]. without a name: all rides. On the graphics card, about 60 to 90 s for a long road
# hold=1: as on a phone (both pages with lite=1), where of a long road only the stretch round him is held: at every place the second page has nothing but what has to be there just then, and has let go of everything else, what he saw a moment ago too. way=back: from the finish up, so that everything comes a second time
# A little noise is always left: the card draws the same triangles in another order. What counts is how many dots differ by more than 24 of 255
import sys,os,io,base64,http.server,threading,functools,time
from playwright.sync_api import sync_playwright
from PIL import Image;import numpy as np
S=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site');A=[a for a in sys.argv[1:] if '=' not in a];opt=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);step=float(opt.get('step',50));HOLD='hold' in opt;keep=opt.get('keep')
if keep:os.makedirs(keep,exist_ok=True)
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=S));srv.handle_error=lambda *a:None;threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/'
JS="""async([s,need])=>{const G=window.G??=await import('./game.js'),c=GAME.coming;if(need>1){const l=c.W.pieces.map((_,i)=>c.far(i,[s])<=50?c.ask(i,-1):c.state[i]>1&&!c.stays[i]&&c.go(i));await Promise.all(l);const S=await c.scene;while(c.state.some((q,i)=>!q&&S.in[i]))await new Promise(f=>setTimeout(f,5))}else if(need)await c.over(G.START[0],s);const r=window.R??=new G.Ride();r.reset(s,14);for(let i=0;i<2;i++)r.step(1/60,G.autopilot(r));for(let i=0;i<4;i++)GAME.frame(r.view(),1/60,100+i/60);await GAME.D.queue.onSubmittedWorkDone();return[await GAME.read(.9),c.state.filter(x=>x>1).length,GAME.GPUERR||window.GPUERR||'']}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.goto(U+'supply.js');L=g.evaluate("async()=>{const{ROADS}=await import('./roads.js'),W=await import('./world.js'),o=[];for(const r of ROADS){const run=(await import(`./run-${r.name}.js`)).default;W.use(run);o.push([r.name,run.START[0],Math.min(W.FINISH+20,(run.STOP||1e9))])}return o}");g.close();bad=0
    for road,a,z in L:
        if A and road not in A:continue
        t=time.time();P=[]
        for need in(0,1):
            g=b.new_page();g.on('pageerror',lambda e:(print('!',str(e)[:900],flush=True),os._exit(1)));P.append(g)
            g.goto(f"{U}index.html?step=1&run={road}&w=960&h=540{'&need=1' if need else ''}{'&light='+opt['light'] if 'light' in opt else ''}{'&lite=1' if HOLD else ''}")
        for g in P:g.wait_for_function('window.GAME&&document.readyState==="complete"||window.GPUERR',timeout=90000);g.wait_for_function('GAME.whole.then(()=>true)',timeout=60000)
        time.sleep(.4);n=P[0].evaluate('GAME.coming.state.length');first=P[1].evaluate('GAME.coming.state.filter(x=>x>1).length');worst=(0,0);out=[];k=most=0;places=[float(opt['at'])] if 'at' in opt else list(np.arange(a,z,step))
        for s in places[::-1] if opt.get('way')=='back' else places:
            s=float(s)
            (u,_,e),(v,have,f)=[g.evaluate(JS,[s,q*2 if HOLD else q]) for q,g in enumerate(P)]
            if e or f:print('!',(e or f)[:600]);os._exit(1)
            x,y=[np.asarray(Image.open(io.BytesIO(base64.b64decode(i.split(',')[1]))).convert('RGB'),np.int16) for i in(u,v)];d=(np.abs(x-y).max(2)>24).mean()*100;k+=1;most=max(most,have);worst=max(worst,(d,s))
            if d>.02:
                out.append((round(s),round(float(d),3)))
                if keep:Image.fromarray(np.concatenate([x,y,np.clip(np.abs(x-y)*6,0,255)],0).astype(np.uint8)).save(f'{keep}/{road}-{s:.0f}.jpg')
        bad+=len(out);print(f'{road}: {k} places, it began with {first} of {n} pieces and had {have} at the end, {most} at the most. differ: {out or "none"}, at most {float(worst[0]):.3f} % of the dots at {worst[1]:.0f} m. {time.time()-t:.0f} s',flush=True)
        for g in P:g.close()
    b.close()
print('everything is there' if not bad else f'{bad} PLACES DIFFER')
