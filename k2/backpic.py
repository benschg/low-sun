# What stands behind him in the wardrobe in winter (VIEW in site/fitting.js): the bank across the road and the mountains beyond it, taken with the game itself, without anybody in it.
# the one in the game: backpic.py at=6531.5:1 size=2800x3920 width=1400 web=site/assets/own/winter/view.webp, then lite.py
# at="s:side" ... several parted by commas. s: metres along the road, side: 1 looks to the right of it, -1 to the left. run=heusnow D=6 (metres from the camera to the foot of the bank) up=1.3 (how high the camera stands over that foot) fov=50 (from side to side) size=600x840 out=/tmp/backpic
# the camera looks level and is tilted as the road falls, so that the bank lies level in the picture. D, up and fov stand in fitting.js as well, and so does how much of the height web= keeps: high=.33 low=.52, metres over and under the horizon at a distance of one
import sys,math,http.server,threading,functools,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','600x840').split('x'));out=A.get('out','/tmp/backpic')
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
# the rider is beside the camera, out of sight, for the fine net of the bank lies only round him
TAKE="""async([s,side,D,up,fov])=>{const w=await import('./world.js'),G=await import('./game.js'),r=new G.Ride();r.traffic.clear();r.traffic.step=()=>{};r.reset(s-14,8);r.mine=true;const m=r.path.at(s),h=m.h+side*Math.PI/2,half=w.RUN.HALF(s),foot=w.place(r.path,s,side*half,0),F=[Math.sin(h),Math.cos(h),0],a=w.place(r.path,s-3,side*half,0),b=w.place(r.path,s+3,side*half,0),l=-side*Math.hypot(...b.map((x,i)=>x-a[i])),R=b.map((x,i)=>(x-a[i])/l),U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];
  const c=[foot[0]-F[0]*D,foot[1]-F[1]*D,foot[2]+up];for(let i=0;i<40;i++){const v=r.view();v.c={...v.c,c,F,R,U,fov};v.cars=[];v.mate=null;v.rush=0;GAME.frame(v,i<20?1/60:1/2000,100+i/600);if(i%8===0)await new Promise(f=>setTimeout(f,60))}
  await GAME.D.queue.onSubmittedWorkDone();return[await GAME.read(.98),half]}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","heusnow")}&w={W}&h={H}&{A.get("more","")}');g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);print((g.evaluate('window.GPUERR')or'')[:900])
    g.evaluate('Promise.all([GAME.whole,GAME.coming?.all()])');g.wait_for_timeout(600)
    for i,a in enumerate(A['at'].split(',')):
        s,side=map(float,a.split(':'));url,half=g.evaluate(TAKE,[s,side,float(A.get("D","6")),float(A.get("up","1.3")),float(A.get('fov','50'))]);I=Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB');print(i,a,'half the lane %.2f m'%half,flush=True)
        if A.get('web'):
            one=I.width/2/math.tan(math.radians(float(A.get('fov','50'))/2));k=int(A.get('width','1400'))/I.width;I=I.crop((0,round(I.height/2-float(A.get('high','.33'))*one),I.width,round(I.height/2+float(A.get('low','.52'))*one)));I=I.resize((round(I.width*k),round(I.height*k)),Image.LANCZOS);I.save(A['web'],quality=int(A.get('webq','84')),method=6);print(I.size,os.path.getsize(A['web']))
        else:I.save(f'{out}_{i:03d}.png')
    b.close()
