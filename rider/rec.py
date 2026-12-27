# what the bones of the rider do in OUR movements (site/moves.js), written down for the cloth (cloth.mjs): every build moves in his own way
# rec.py out=<folder> build=strong at=tuck,stand,toe,heel. writes <folder>/own_<moment>_<build>.json: for each picture q (the bones), m (his frame), v, t. moments: MOMENTS below, name or name@seconds
import sys,http.server,threading,functools,json,os
from playwright.sync_api import sync_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);B=A.get('build','strong')
# from when to when, seconds, and what is held down: [from, to, keys]. a third entry: how far beside the middle he starts
UP,T=[],[[0,99,dict(tuck=1)]];MOMENTS={'tuck':(3,4.5,T),'stand':(3,4.5,UP),'toe':(2.7,4.9,[[3,99,dict(slide=1,side=1)]],-1),'heel':(2.7,4.9,[[3,99,dict(slide=1,side=-1)]]),'right':(2.7,4.0,[[3,99,dict(steer=.9)]],-1.6),'left':(2.7,4.0,[[3,99,dict(steer=-.9)]],1.8),'rise':(2.6,4.2,[[0,3,dict(tuck=1)]]),'punch':(2.7,3.7,T+[[3,3.02,dict(hit=1,steer=.3)]])}
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
RUN="""async([from,T,keys,u,v0,s])=>{const W=await import('./world.js'),G=await import('./game.js'),r=new G.Ride();r.traffic.clear();r.traffic.step=()=>{};r.reset(s-v0*T,v0,u);r.mine=true;const log=[];let t=0;window.OWN.seen=(nr,v,Q)=>{if(!nr&&t>=from-1e-6)log.push({q:Q.map(x=>[...x].map(y=>+y.toFixed(6))),m:[...v.r.m],v:v.v,t:v.t})};
 while(t<T-1e-6){const k={steer:G.autopilot(r).steer,slide:false,tuck:false};for(const[a,b,q]of keys)if(t>=a&&t<b)Object.assign(k,q);k.slide=!!k.slide;k.tuck=!!k.tuck;r.v=v0;for(let i=0;i<2;i++){r.step(1/120,{...k,hit:!!k.hit&&!i});r.u=u}t+=1/60;const v=r.view();v.cars=[];v.mate=null;GAME.frame(v,1/60,100+t);if(Math.round(t*60)%20===0)await GAME.D.queue.onSubmittedWorkDone()}window.OWN.seen=null;return log}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run=kueblis&w=320&h=320&moves=own&rider=own&build={B}');g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);e=g.evaluate('window.GPUERR');print(e[:600]) if e else None
    for n in A.get('at','tuck,stand,toe,heel').split(','):
        f,T,k,*u=MOMENTS[n];l=g.evaluate(RUN,[f,T,k,u[0] if u else 0,float(A.get('v','18')),float(A.get('s','6484'))]);json.dump(l,open(os.path.join(A['out'],f'own_{n}_{B}.json'),'w'));print(n,B,len(l),'pictures',flush=True)
    b.close()
