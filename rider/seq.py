# the shirt while he moves, on the graphics card: pictures one after the other of one ride, from close behind or beside him
# seq.py out=<file> view=back,side from=2.5 to=6 every=.1 keys=tuck|slide|steer q="&build=slim" cloth=0,1 (rows: without and with the net)   also tells how long the card needs for the points of all riders
import sys,http.server,threading,functools,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','300x340').split('x'))
KEYS={'tuck':[[0,9,dict(tuck=1)]],'stand':[],'toe':[[0,9,dict(tuck=1)],[3,4.6,dict(slide=1,side=1)]],'heel':[[0,9,dict(tuck=1)],[3,4.6,dict(slide=1,side=-1)]],'steer':[[3,3.8,dict(steer=.9)],[3.8,4.8,dict(steer=-.9)]],'rise':[[0,3,dict(tuck=1)]],'crash':[[0,9,dict(tuck=1)]]}
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
TAKE="""async([keys,view,a0,a1,every,crash,o])=>{const W=await import('./world.js'),G=await import('./game.js');const r=new G.Ride();r.traffic.clear();r.traffic.step=()=>{};r.reset(o.s-o.v*a0,o.v,0);r.mine=true;let t=0,v,k0=0;const out=[],ms=[];
 const cam=n=>{const f=v.fall?.sim,P=f?v.fall.P:v.r.P,h=(f?r.path.at(o.s).h:r.path.at(r.s).h)+{side:90,left:-90,front:0,back:180,half:40,behind:150}[n]*Math.PI/180,l=f?.4:o.look,c=[P[0]+Math.sin(h)*o.D,P[1]+Math.cos(h)*o.D,P[2]+l+.25],F=W.nrm([P[0]-c[0],P[1]-c[1],P[2]+l-c[2]]),R=W.nrm(W.cross(F,[0,0,1]));return{...v.c,c,F,R,U:W.cross(R,F),fov:o.zoom}};
 while(t<a1-1e-6){const k={steer:G.autopilot(r).steer,slide:false,tuck:false};for(const[a,b,q]of keys)if(t>=a&&t<b)Object.assign(k,q);k.slide=!!k.slide;k.tuck=!!k.tuck;if(!r.crash)r.v=o.v;if(crash&&t>a0&&!r.crash)r.fail?r.fail('hands'):0;for(let i=0;i<2;i++)r.step(1/120,{...k,hit:false});t+=1/60;v=r.view();v.cars=[];v.mate=null;GAME.frame({...v,c:cam(view)},1/60,100+t);if(t>=a0+k0*every-1e-6){k0++;await GAME.D.queue.onSubmittedWorkDone();out.push(await GAME.read(.94))}if(t>a0-.5&&GAME.stats.parts[0]>0)ms.push(GAME.stats.parts[0])}
 ms.sort((a,b)=>a-b);return{out,ms:ms[ms.length>>1],crash:!!r.crash}}"""
views=A.get('view','back').split(',');kinds=A.get('cloth','1').split(',');rows=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for c in kinds:
        g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:600]) if m.type=='error' and '404' not in m.text else None)
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run=kueblis&w={W}&h={H}&rider=own&moves=own&cloth={c}'+A.get('q',''));g.wait_for_function('window.GAME||window.GPUERR',timeout=60000)
        for n in views:
            r=g.evaluate(TAKE,[KEYS[A.get('keys','tuck')],n,float(A.get('from','2.5')),float(A.get('to','3.3')),float(A.get('every','.1')),A.get('keys')=='crash',dict(s=float(A.get('s','6484')),v=float(A.get('v','20')),zoom=float(A.get('zoom','22')),D=float(A.get('D','3.4')),look=float(A.get('look','.75')))]);print('cloth',c,n,'points on the card, ms',r['ms'],'crash',r['crash'],flush=True);rows.append([Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB') for x in r['out']])
        e=g.evaluate('window.GPUERR');print(e[:900]) if e else None;g.close()
    b.close()
I=Image.new('RGB',(max(len(r) for r in rows)*W,len(rows)*H))
for j,r in enumerate(rows):
    for i,m in enumerate(r):I.paste(m,(i*W,j*H))
I.save(A['out'],quality=92);print(I.size)
