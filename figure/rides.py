# What his bones do in whole rides, every third picture, on the graphics card: for all that must stay clear of something else on him, as the hood of the helmet. three builds, regular and goofy, the moments of k2/movepic.py, a fall, the finish
# python rides.py <out.npz> [builds]     then one file for each build, WORK/bones_<build>.npz: <build>|<goofy>|<moment>: pictures x 64 x 7, w x y z and place
import sys,os,http.server,threading,functools,json,re,numpy as np
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','site');src=open(os.path.join(HERE,'..','k2','movepic.py')).read();ns={};exec('SCENES='+re.search(r"SCENES=(\{.*?\n .*?\n.*?\)\})",src,re.S).group(1),ns);SC=ns['SCENES']
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
TAKE="""async([T,keys,o])=>{const G=await import('./game.js'),L=await import('./looks.js');L.looks[0].splice(0,o.look.length,...o.look);const log=[];let n=0;window.OWN.seen=(nr,v,Q)=>{if(!nr&&t>.9&&n++%3===0)log.push([...Q].flatMap(q=>[...q].slice(0,7)))};const r=new G.Ride();r.traffic.clear();r.traffic.step=()=>{};r.reset(6484-(o.v*T),o.v,o.u);r.mine=true;let t=0;
 while(t<T-1e-6){const k={steer:G.autopilot(r).steer,slide:false,tuck:false};for(const[a,b,q]of keys)if(t>=a&&t<b)Object.assign(k,q);k.slide=!!k.slide;k.tuck=!!k.tuck;if(k.fall&&!r.crash)r.tumble(null,{o:1,push:[2,1]});if(!r.crash)r.v=o.v;for(let i=0;i<2;i++){r.step(1/120,{...k,hit:!!k.hit&&!i});if(!r.crash)r.u=o.u}t+=1/60;const v=r.view();v.cars=[];v.mate=null;GAME.frame(v,1/60,100+t);if(Math.round(t*60)%20===0)await GAME.D.queue.onSubmittedWorkDone()}window.OWN.seen=null;return log}"""
END="""async(o)=>{const W=await import('./world.js'),G=await import('./game.js'),L=await import('./looks.js');L.looks[0].splice(0,o.look.length,...o.look);const log=[];let n=0;window.OWN.seen=(nr,v,Q)=>{if(!nr&&n++%4===0)log.push([...Q].flatMap(q=>[...q].slice(0,7)))};const g=new G.Ride(new W.Path());g.ride=2;g.reset(W.FINISH-8,10,0);g.traffic.clear();g.traffic.cars=[];const m=g.mate.r;m.s=m.ps=W.FINISH-8-25;m.v=10;m.u=0;let f=0;
 for(let k=0;k<3000&&!(g.rest&&g.rest.t>=12);k++){g.step(1/120,{steer:0});g.step(1/120,{steer:0});f++;GAME.frame(g.view(),1/60,100+f/60);if(f%20===0)await GAME.D.queue.onSubmittedWorkDone()}window.OWN.seen=null;return log}"""
out={}
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:600]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run=kueblis&w=96&h=96&lite=1');g.wait_for_function('window.GAME||window.GPUERR',timeout=60000)
    for B,bn in((1,'strong'),(0,'slim'),(2,'heavy')):
        if len(sys.argv)>2 and bn not in sys.argv[2]:continue
        for goofy in(0,1):
            lk=[2,1,0,0,0,goofy,B,0,0]
            for n in('tuck','up','right','left','tright','tleft','toeout','heelout','toe','heel','punchr','tpunchl','push'):
                T,keys,*u=SC[n];l=g.evaluate(TAKE,[T,keys,dict(look=lk,v=float(u[1] if len(u)>1 else 18),u=u[0] if u else 0)]);out[f'{bn}|{goofy}|{n}']=np.array(l,np.float32).reshape(-1,64,7)
            T,keys,*u=SC['fall'];l=g.evaluate(TAKE,[6.0,keys,dict(look=lk,v=18.,u=0)]);out[f'{bn}|{goofy}|fall']=np.array(l,np.float32).reshape(-1,64,7)
            l=g.evaluate(END,dict(look=lk));out[f'{bn}|{goofy}|finish']=np.array(l,np.float32).reshape(-1,64,7);print(bn,goofy,{k.split('|')[2]:len(v) for k,v in out.items() if k.startswith(f'{bn}|{goofy}')},flush=True)
    b.close()
np.savez_compressed(sys.argv[1],**out)
