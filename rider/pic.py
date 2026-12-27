# Pictures of the rider in the game itself, on the graphics card: he rides alone down a road and is looked at from the camera of the game or from one that goes along with him.
# pic.py out=/tmp/x who=own|today run=kueblis light=evening size=1280x720 at="s:how:cam[:lead]" ... several are parted by commas
# s: metres along the road. how: tuck, up (standing) or slide (he slides over the last 12 m). cam: game, or side/back/front/half with distance_height_width, as half_2.2_1.0_30 (width in degrees). look=.95: how high it looks
# after the lead a fifth entry stops at that picture of the recording. a sixth is look= for this place alone
# rec=<file>: writes what his bones did over the last seconds before each picture, for the cloth (rider/cloth.mjs). cloth=<file>,<file>: puts the cloth worked out from that on him, one file for each place, light_of=<file>,<file>: the soft shade from rider/light.mjs
import sys,http.server,threading,functools,base64,io,os,json
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','1280x720').split('x'));out=A.get('out','/tmp/pic')
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0]
        if p.startswith('/worn_') and A.get('cloth'):
            i,w=p[6:].split('.');f=A['cloth'].split(',')[int(i)] if w=='bin' else A['light_of'].split(',')[int(i)];b=open(f,'rb').read();k='application/octet-stream'
        elif p=='/main.js':b=open(ROOT+'/main.js',encoding='utf8').read().replace('n:tri.length,to:2.8}','n:tri.length,to:30}').encode();k='text/javascript'
        else:return super().do_GET()
        s.send_response(200);s.send_header('Content-Type',k);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
TAKE="""async([s,how,cam,lead,back,look,rec,worn,stop])=>{const w=await import('./world.js'),G=await import('./game.js'),r=new G.Ride();r.traffic.clear();r.traffic.step=()=>{};r.reset(Math.max(w.RUN.START[0],s-lead),+(back||17));
  const O=window.OWN,log=[];if(O){O.now=null;if(worn!==null){const g=async f=>new Float32Array(await(await fetch(f)).arrayBuffer()),c=await g(`/worn_${worn}.bin`),L=await g(`/worn_${worn}.light`);O.light=L;O.now=()=>{const n=O.ncl*3,k=Math.min(O.k||0,c.length/n-1);return c.subarray(k*n,k*n+n)}}}if(O)O.seen=rec?(nr,v,Q)=>{if(!nr)v.t!==log.at(-1)?.t&&log.push({q:Q.map(x=>[...x]),m:[...v.r.m],v:v.v,t:v.t})}:null;
  const see=()=>{const v=r.view();v.cars=[];v.mate=null;v.birds=v.birds;if(cam!=='game'){v.rush=0;const[n,D,h,f]=cam.split('_'),hd=r.path.at(r.s).h+({back:180,side:90,left:-90,front:0,half:130,halfl:-130,fore:45,forel:-45}[n]??+n)*Math.PI/180,P=v.r.P,a=[P[0],P[1],P[2]+look],c=[a[0]+Math.sin(hd)*D,a[1]+Math.cos(hd)*D,P[2]+ +h],F=w.nrm(w.sub(a,c)),R=w.nrm(w.cross(F,[0,0,1]));v.c={c,F,R,U:w.cross(R,F),fov:+f}}return v};
  let n=0,k=0,t0=null;while(r.s<s&&n++<6000&&!(stop>=0&&k>stop)){const i=G.autopilot(r);i.slide=how==='slide'&&s-r.s<12;i.tuck=how==='tuck';if(r.v>19)i.tuck=how==='tuck',r.v=19;r.step(1/120,i);if(n%2===0){const near=s-r.s<r.v*(rec||worn!==null?4:1.2);if(near||(O&&O.wants)){O&&(O.k=k++);if(near){GAME.frame(see(),1/60,100+r.time);if(n%20===0)await GAME.D.queue.onSubmittedWorkDone()}}}}
  await GAME.D.queue.onSubmittedWorkDone();return{url:await GAME.read(.94),log:rec?log:null,info:`s ${r.s.toFixed(1)} v ${r.v.toFixed(1)} tuck ${(+r.tuck).toFixed(2)} fall ${!!r.fall} frames ${k}`}}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.add_init_script('window.OWN=window.OWN||{}');g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:900]) if m.type in('error','warning') and '404' not in m.text else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","kueblis")}&light={A.get("light","evening")}&w={W}&h={H}&rider={A.get("who","today")}&{A.get("more","")}');g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);print((g.evaluate('window.GPUERR')or'')[:1500])
    for i,a in enumerate(A['at'].split(',')):
        q=a.split(':');r=g.evaluate(TAKE,[float(q[0]),q[1],q[2],float(q[3] if len(q)>3 else A.get('lead','60')),A.get('v'),float(q[5] if len(q)>5 else A.get('look','.95')),bool(A.get('rec')),i if A.get('cloth') else None,int(q[4]) if len(q)>4 and q[4] else -1]);I=Image.open(io.BytesIO(base64.b64decode(r['url'].split(',')[1])));print(i,a,r['info'],flush=True);I.save(f'{out}_{i}.png')
        if A.get('rec'):json.dump(r['log'],open(f'{A["rec"]}_{i}.json','w'))
    b.close()
