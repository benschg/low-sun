# A rider thrown off his board, on the graphics card: the full one beside the plainer levels, in the pose the game's own fall gives him (site/body.js).
# falls.py out=/tmp/x build=strong s=2150 t=.4,1.2,3.5 D=5,14 levels=0,1,2 [h=1.6] [fov=.. by D] [rec=<file>] [size=640x480]
# t: seconds after he has let go. D: how far off the camera is, one row of pictures for each. rec: writes his bones of the whole fall, for the cloth (cloth.mjs)
import sys,http.server,threading,functools,base64,io,os,json
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','640x480').split('x'));out=A.get('out','/tmp/fall')
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
GO="""async([s,build,times,Ds,levels,h,wide,rec,side])=>{const w=await import('./world.js'),G=await import('./game.js'),{Riders}=GAME.riders?await import('./levels.js'):{},R=GAME.riders,r=new G.Ride();r.traffic.clear();r.traffic.step=()=>{};r.reset(s-30,17);const O=window.OWN,me=R.add({build}),log=[],urls=[],info=[];let Q=null;O.seen=(nr,v,q)=>{if(!nr){Q=q.map(x=>[...x]);log.push({q:Q,m:[...v.r.m],v:v.v,t:v.t})}};
  const show=(v,l)=>{v.part=l?0:1;me.level=l;me.m=v.r.m;me.s=v.r.s;me.speed=v.v;me.fallen=v.fall?Math.min(1,(r.crash||0)/.3):0;me.upright=1-(r.tuck||0);if(Q)me.bones=Q;me.now=l;me.mix=1;me.was=null;return v};
  const see=(D)=>{const v=r.view();v.cars=[];v.mate=null;v.rush=0;const P=r.fall?.P||v.r.P,hd=r.path.at(r.s).h+side*Math.PI/180,a=[P[0],P[1],P[2]+(r.fall?.P?.05:.75)],c=[a[0]+Math.sin(hd)*D,a[1]+Math.cos(hd)*D,P[2]+h+D*.04],F=w.nrm(w.sub(a,c)),X=w.nrm(w.cross(F,[0,0,1]));v.c={c,F,R:X,U:w.cross(X,F),fov:2*Math.atan(wide/D)*180/Math.PI};return v};
  let k=0;while(r.s<s){const i=G.autopilot(r);i.slide=false;r.step(1/120,i);if(++k%2===0)GAME.frame(show(see(5),1),1/60,100+r.time)}log.length=0;r.tumble();const t0=r.time;let j=0;const end=Math.max(...times,rec?4.6:0);while(r.time-t0<end+.02){r.step(1/120,{});if(++k%2)continue;const near=j<times.length&&r.time-t0>=times[j];GAME.frame(show(see(5),1),1/60,100+r.time);if(k%16===0)await GAME.D.queue.onSubmittedWorkDone();
    if(near){for(const D of Ds)for(const l of levels){for(let q=0;q<3;q++){GAME.frame(show(see(D),l),1/600,100+r.time)}await GAME.D.queue.onSubmittedWorkDone();urls.push(await GAME.read(.94))}const N=log.at(-1);info.push(`t ${(r.time-t0).toFixed(2)} v ${r.v.toFixed(1)} hips ${N.q[1].slice(4).map(x=>x.toFixed(2))}`);j++}}
  return{urls,info,log:rec?log:null}}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.add_init_script('window.OWN=window.OWN||{}');g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:900]) if m.type in('error','warning') and '404' not in m.text and 'instance count' not in m.text else None);B=A.get('build','strong')
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","kueblis")}&light={A.get("light","evening")}&w={W}&h={H}&rider=own&crowd=1&build={B}&{A.get("more","blur=0")}');g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);print((g.evaluate('window.GPUERR')or'')[:2500])
    T=[float(x) for x in A.get('t','.4,1.2,3.5').split(',')];Ds=[float(x) for x in A.get('D','5').split(',')];Ls=[int(x) for x in A.get('levels','0,1,2').split(',')]
    r=g.evaluate(GO,[float(A.get('s','2150')),B,T,Ds,Ls,float(A.get('h','1.2')),float(A.get('wide','1.15')),bool(A.get('rec')),float(A.get('side','120'))]);print(*r['info'],sep='\n')
    if A.get('rec'):json.dump(r['log'],open(A['rec'],'w'))
    S=Image.new('RGB',(W*len(Ls)*len(Ds),H*len(T)))
    for i,u in enumerate(r['urls']):
        I=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])));n=len(Ls)*len(Ds);S.paste(I,(i%n*W,i//n*H))
    S.save(out+'.jpg',quality=92);b.close()
