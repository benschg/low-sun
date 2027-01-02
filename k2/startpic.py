# The picture of a mountain on the start screen, taken with the real rider: he rides down by himself as far as a place of the road, and a camera that stands where one likes looks at him.
# startpic.py run=kueblis at="s:back:side:up:fov:x:y[:nico]" ... several places are parted by commas. s: metres along the road. back, side, up: where the camera is, metres behind him, right of him and above the ground. fov: width of the picture in degrees. x, y: where his middle stands in the picture, from -1 (left, below) to 1. nico: he is in it too, so many metres ahead
# bus=25:-1.2[:-1]: one of the small buses of the winter so many metres behind him, so far right of the middle of the road, on its way down, or with -1 on its way up
# size=640x360 for looking around; the start picture itself is size=2560x1440 q=.97, saved as WebP by web=<file>
import sys,http.server,threading,functools,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT='/home/claude/site';args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,args.get('size','640x360').split('x'));out=args.get('out','/tmp/startpic')
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    # for the picture he keeps his finest body although the camera is further off than the game's: from 14 m on the game leaves out the laces, and the wheels get corners
    def do_GET(s):
        if s.path.split('?')[0]!='/main.js':return super().do_GET()
        t=open(ROOT+'/main.js',encoding='utf8').read();near='n:t.length,to:14,';assert near in t,'main.js has another list of bodies now';t=t.replace(near,'n:t.length,to:30,').encode()
        s.send_response(200);s.send_header('Content-Type','text/javascript');s.send_header('Content-Length',str(len(t)));s.end_headers();s.wfile.write(t)
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
TAKE="""async([s,back,side,up,fov,nx,ny,nico=0,lead=70])=>{const w=await import('./world.js'),G=await import('./game.js'),D=Math.PI/180,r=new G.Ride(),none=()=>{};r.traffic.clear();r.traffic.step=none;
  r.reset(Math.max(w.RUN.START[0],s-lead),14);const see=()=>{const v=r.view(),P=v.r.P,b=r.s-back,u=r.u+side,c=w.place(r.path,b,u,Math.abs(u)<=(w.RUN.HALF?.(b)??3.75)?0:w.profile(b,u));c[2]+=up;
    const T=Math.tan(fov*D/2),aim=P.map((q,i)=>q+v.r.up[i]*.72),d=aim.map((q,i)=>q-c[i]),y0=Math.atan2(d[0],d[1]),p0=Math.atan2(d[2],Math.hypot(d[0],d[1]));let y=y0-Math.atan(nx*T),p=p0-Math.atan(ny*T*9/16),F,R,U;
    for(let k=0;k<12;k++){F=[Math.sin(y)*Math.cos(p),Math.cos(y)*Math.cos(p),Math.sin(p)];R=[Math.cos(y),-Math.sin(y),0];U=w.cross(R,F);const n=d[0]*F[0]+d[1]*F[1]+d[2]*F[2],a=(d[0]*R[0]+d[1]*R[1])/n/T,e=(d[0]*U[0]+d[1]*U[1]+d[2]*U[2])/n/T*16/9;y+=Math.atan((a-nx)*T);p+=Math.atan((e-ny)*T*9/16)}
    v.c={c,R,U,F,fov};v.cars=bus.length?r.traffic.view():[];v.rush=0;if(!nico)v.mate=null;return v};
  const bus=%s,drives=()=>{if(bus.length)r.traffic.list=[{id:1,nr:1,kind:6,s:r.s-bus[0],u:bus[1],dir:bus[2]||1,v:bus[2]<0?13.9:19.4,stop:0,col:[.452,.013,.010]}]};
  let n=0;while(r.s<s&&n++<4000){r.step(1/120,G.autopilot(r));drives();if(nico&&r.mate){r.mate.r.s=r.s+nico}if(n%%2===0&&r.s>s-Math.max(4,r.v*.4))GAME.frame(see(),1/60,100+r.time)}
  const m=r.path.at(r.s);await GAME.D.queue.onSubmittedWorkDone();return{url:await GAME.read(%s),info:`s ${r.s.toFixed(0)} u ${r.u.toFixed(1)} v ${r.v.toFixed(1)} slide ${r.slideW.toFixed(2)} tuck ${(+r.tuck).toFixed(2)} bend ${(1/m.k).toFixed(0)} heading ${(m.h*57.3%%360).toFixed(0)} fall ${!!r.fall}`}}"""%('['+args.get('bus','').replace(':',',')+']',args.get('q','.9'))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={args.get("run","kueblis")}&w={W}&h={H}&{args.get("more","")}');g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);print((g.evaluate('window.GPUERR')or'')[:900])
    g.evaluate('Promise.all([GAME.whole,GAME.coming?.all()])');g.wait_for_timeout(600)   # the road ahead, and what is made for the size of the picture
    for i,a in enumerate(args['at'].split(',')):
        r=g.evaluate(TAKE,[float(x) for x in a.split(':')]);I=Image.open(io.BytesIO(base64.b64decode(r['url'].split(',')[1])));print(i,a,r['info'],flush=True)
        if args.get('web'):I.save(args['web'],quality=int(args.get('webq',86)),method=6)
        else:I.save(f'{out}_{i:03d}.png')
    b.close()
