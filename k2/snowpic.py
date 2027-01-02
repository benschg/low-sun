# riding on snow and ice on the graphics card, frames in a row from the camera of the game, without buses. snowpic.py out= run=heusnow rows=<metre>:<km/h>:<mode>[:<u>],... n=6 every=6 cell=512x288. mode: hold (speed and place are held), auto (he rides by himself), right, left (the key is held from that metre on)
import sys,http.server,threading,functools,base64,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('cell','512x288').split('x'));n=int(A.get('n','6'))
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
START="""async o=>{const W=await import('./world.js'),G=await import('./game.js'),V=await import('./vehicles.js');await V.need(o.on);const r=new G.Ride();r.vehicle=o.on;r.traffic.step=()=>{};r.reset(o.s-o.v*(o.mode==='hold'?1.2:.8),o.v,o.u);r.traffic.clear();r.mine=true;let v,t=0;
 window.STEP=k=>{for(let i=0;i<k*4;i++){const a=G.autopilot(r);if(o.mode==='right'||o.mode==='left'){a.steer=r.s<o.s-2?0:o.mode==='right'?1:-1;a.slide=false;a.tuck=false}if(o.mode==='hold'){a.slide=false;a.tuck=o.v>9}r.step(1/120,a);r.events.length=0;if(o.mode==='hold'){r.v=o.v;r.u=o.u;r.vu=0}}t+=k/30;v=r.view();v.mate=null;const q=r.wx.on;return[r.s,r.v*3.6,r.u,q.ice,q.snow,r.crash,W.halfAt(r.s)]};window.SHOW=async dt=>{GAME.frame(v,dt,100+t);await GAME.D.queue.onSubmittedWorkDone()}}"""
rows=[r.split(':') for r in A['rows'].split(',')];sheet=Image.new('RGB',(W*n,H*len(rows)))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","heusnow")}&w={W}&h={H}&vehicle={A.get("on","davos")}'+A.get('q',''));g.wait_for_function('window.GAME||window.GPUERR',timeout=120000);e=g.evaluate('window.GPUERR');print(e[:900]) if e else None;g.evaluate('Promise.all([GAME.whole,GAME.coming.all()])');g.wait_for_timeout(900)
    for j,q in enumerate(rows):
        s,v,m=float(q[0]),float(q[1])/3.6,q[2];g.evaluate(START,dict(on=A.get('on','davos'),s=s,v=v,mode=m,u=float(q[3]) if len(q)>3 else 0));x=[0]*7
        while x[0]<s and x[5]<1:x=g.evaluate('STEP(1)')
        g.evaluate('SHOW(1/30)');g.evaluate('SHOW(1/30)')
        for i in range(n):
            y=g.evaluate('async()=>{await SHOW(1/30);await SHOW(1/600);await SHOW(1/600);return GAME.read(.94)}');im=Image.open(io.BytesIO(base64.b64decode(y.split(',')[1]))).resize((W,H));ImageDraw.Draw(im).text((6,4),f'{x[0]:.0f} m {x[1]:.0f} km/h u {x[2]:.2f} of {x[6]:.2f} ice {x[3]:.1f} snow {x[4]:.1f}{" FALL" if x[5] else ""} {m}',fill=(255,60,0));sheet.paste(im,(i*W,j*H))
            for _ in range(int(A.get('every','6'))):x=g.evaluate('STEP(1)')
    b.close()
sheet.save(A['out'],quality=88);print(A['out'])
