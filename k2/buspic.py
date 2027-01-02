# meeting a bus of the winter (site/rush.js) on the graphics card, frames in a row, on the Davoser. buspic.py out= at=2750,6200 dir=-1 (1: it comes from behind) view=ride,close n=6 every=6 (thirtieths of a second) from=60 (metres between the two at the first picture) yield=1 (0: he does not make room) many=1 turn=30 (from where it is looked at close)
import sys,http.server,threading,functools,base64,os,io,json,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('cell','640x360').split('x'));n=int(A.get('n','6'));cols=int(A.get('cols',n));out=A['out']
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
START="""async o=>{const W=await import('./world.js'),G=await import('./game.js'),V=await import('./vehicles.js');await V.need(o.on);const r=new G.Ride();r.vehicle=o.on;r.reset(o.at-190,11,0);r.mine=true;r.traffic.cars=Array.from({length:o.many},(_,i)=>({at:o.at,dir:o.dir,v:o.dir<0?13.9:19.4,kind:6,nr:i+1,col:[[.46,.452,.456][i%3],.013,.010]}));r.traffic.clear();let v,t=0;window.LOG=[];
 const cam=()=>{const q=v.cars?.[0];if(o.view==='ride'||!q)return v.c;const P=q.P,h=q.h+o.turn*Math.PI/180,c=[P[0]+Math.sin(h)*7,P[1]+Math.cos(h)*7,P[2]+1.9],F=W.nrm([P[0]-c[0],P[1]-c[1],P[2]+1.1-c[2]]),R=W.nrm(W.cross(F,[0,0,1]));return{...v.c,c,F,R,U:W.cross(R,F),fov:52}};
 window.STEP=k=>{for(let i=0;i<k*4;i++){const a=o.yield?G.autopilot(r):(()=>{const l=r.traffic.list;r.traffic.list=[];const a=G.autopilot(r);r.traffic.list=l;return a})();r.step(1/120,a);for(const e of r.events.splice(0))if(e[0]==='rush'||e[0]==='near')LOG.push([e[0],+(t+i/120).toFixed(1)])}t+=k/30;v=r.view();v.mate=null;const q=r.traffic.list.find(q=>!q.parked);return q?[(q.s-r.s)*(o.dir<0?1:-1),r.v*3.6,q.v*3.6,r.u-.35-q.u-.97,r.crash]:[999,r.v*3.6,0,0,0]};window.SHOW=async dt=>{GAME.frame({...v,c:cam()},dt,100+t);await GAME.D.queue.onSubmittedWorkDone()}}"""
rows=[(float(a),d,w) for a in A['at'].split(',') for d in A.get('dir','-1').split(',') for w in A.get('view','ride').split(',')];R=-(-n//cols);sheet=Image.new('RGB',(W*cols,H*R*len(rows)))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:900]) if m.type in('error','warning') and '404' not in m.text and 'unusual' not in m.text else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","heusnow")}&w={W}&h={H}&vehicle={A.get("on","davos")}');g.wait_for_function('window.GAME||window.GPUERR',timeout=120000);e=g.evaluate('window.GPUERR');print(e[:900]) if e else None;g.evaluate('Promise.all([GAME.whole,GAME.coming.all()])');g.wait_for_timeout(900)
    for j,(at,d,w) in enumerate(rows):
        g.evaluate(START,dict(on=A.get('on','davos'),at=at,dir=int(d),view=w,turn=float(A.get('turn','30')),many=int(A.get('many','1')),**{'yield':int(A.get('yield','1'))}));x=[999]*5
        for i in range(3000):
            x=g.evaluate('STEP(1)')
            if x[0]<float(A.get('from','60')):break
        g.evaluate('SHOW(1/30)');g.evaluate('SHOW(1/30)')
        for i in range(n):
            y=g.evaluate('async()=>{await SHOW(1/30);await SHOW(1/600);await SHOW(1/600);return GAME.read(.94)}');im=Image.open(io.BytesIO(base64.b64decode(y.split(',')[1]))).resize((W,H));ImageDraw.Draw(im).text((6,4),f'{at:.0f} {w} {x[0]:.0f} m, he {x[1]:.0f}, bus {x[2]:.0f} km/h, free {x[3]:.2f}{" fall" if x[4] else ""}',fill=(255,60,0));sheet.paste(im,((i%cols)*W,(j*R+i//cols)*H));x=g.evaluate(f'STEP({A.get("every","6")})')
        print(at,w,g.evaluate('JSON.stringify(LOG)'))
    b.close()
sheet.save(out,quality=88);print(out)
