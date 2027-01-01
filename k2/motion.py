# what a still cannot show: the clothes in motion, on the graphics card. frames in a row, 30 a second, of the rider held at one speed in one posture, and how far his cloth moves meanwhile: the same ride once with wind and once without (?wind=0), so that his own movement is taken off
# motion.py out=<folder> at=stand,tuck,toe,heel v=20,50,80 (km/h) n=30 [view=ride,back,side,left,half,front] [size=1280x720] [D=3.4 high=.8 zoom=36] [look=2,0,0,0,0,0,1,0,0] [q=&light=evening] [run=kueblis s=6484] [vehicle=davos]
# out/<posture>_<speed>_<view>_<frame>.jpg, with wind (without view: numbers only). ride: the camera of the game. printed: how far from where it lies without wind, the way of a point between its two farthest places (typical, and what 5 % of them pass), centimetres, and how often a second it goes out and back
import sys,http.server,threading,functools,base64,os,json
import numpy as np
from playwright.sync_api import sync_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','1280x720').split('x'));views=[v for v in A.get('view','').split(',') if v];n=int(A.get('n','30'));OUT=A.get('out','/tmp/motion');os.makedirs(OUT,exist_ok=True)
KEYS={'tuck':[[0,99,dict(tuck=1)]],'stand':[],'toe':[[2,99,dict(slide=1,side=1)]],'heel':[[2,99,dict(slide=1,side=-1)]]}
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
# where the card keeps the points of him and of each piece: the seventh buffer of whatever moves them (SKIN in own.js)
HOOK="""(()=>{let x=7;Math.random=()=>(x=x*16807%2147483647)/2147483647;const p=GPUDevice.prototype,cb=p.createBuffer,cg=p.createBindGroup,k=GPUComputePassEncoder.prototype,sb=k.setBindGroup;let t=0;window.MOVED=[];p.createBuffer=function(d){return cb.call(this,d.usage&GPUBufferUsage.STORAGE&&!d.mappedAtCreation?{...d,usage:d.usage|GPUBufferUsage.COPY_SRC}:d)};
p.createBindGroup=function(d){const g=cg.call(this,d);if(d.entries?.length===8&&d.entries.every(e=>e.resource?.buffer))MOVED.push({g,rest:d.entries[1].resource.buffer,pos:d.entries[6].resource.buffer,used:0});return g};k.setBindGroup=function(i,g,...r){const m=MOVED.find(q=>q.g===g);if(m)m.used=++t;return sb.call(this,i,g,...r)};
window.POINTS=async()=>{const D=GAME.D,by=new Map(),out=[];for(const m of MOVED)if(m.used>t-60&&!(by.get(m.rest)?.used>m.used))by.set(m.rest,m);for(const m of by.values()){const n=m.pos.size,b=D.createBuffer({size:n,usage:9}),e=D.createCommandEncoder();e.copyBufferToBuffer(m.pos,0,b,0,n);D.queue.submit([e.finish()]);await b.mapAsync(1);const u=new Uint8Array(b.getMappedRange());let s='';for(let i=0;i<n;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));b.destroy();out.push(btoa(s))}return out}})()"""
START="""async([keys,o])=>{const W=await import('./world.js'),G=await import('./game.js'),r=new G.Ride();if(o.on){await(await import('./vehicles.js')).need(o.on);r.vehicle=o.on}r.traffic.clear();r.traffic.step=()=>{};r.reset(o.s-o.v*3.4,o.v,0);r.mine=true;let t=0,v;
 const cam=name=>{if(name==='ride')return v.c;const h=r.path.at(r.s).h+{side:90,left:-90,front:0,back:180,half:215}[name]*Math.PI/180,P=v.r.P,c=[P[0]+Math.sin(h)*o.D,P[1]+Math.cos(h)*o.D,P[2]+o.high+.25],F=W.nrm([P[0]-c[0],P[1]-c[1],P[2]+o.high-c[2]]),R=W.nrm(W.cross(F,[0,0,1]));return{...v.c,c,F,R,U:W.cross(R,F),fov:o.zoom}};
 window.STEP=()=>{const k={steer:G.autopilot(r).steer,slide:false,tuck:false};for(const[a,b,q]of keys)if(t>=a&&t<b)Object.assign(k,q);k.slide=!!k.slide;k.tuck=!!k.tuck;for(let q=0;q<4;q++){r.v=o.v;r.step(1/120,k);r.u=0}r.v=o.v;t+=1/30;v=r.view();v.cars=[];v.mate=null};window.SHOW=async(name,dt)=>{GAME.frame({...v,c:cam(name)},dt,100+t);await GAME.D.queue.onSubmittedWorkDone()};while(t<3.4){STEP();if(t>2.9)await SHOW('back',1/30)}}"""
def ride(p,wind):
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.add_init_script(HOOK);'look' in A and g.add_init_script(f"localStorage.setItem('low-sun-looks','[[{A['look']}]]')");g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","kueblis")}&w={W}&h={H}&wind={wind}'+A.get('q',''));g.wait_for_function('window.GAME||window.GPUERR',timeout=90000);e=g.evaluate('window.GPUERR');print(e[:900]) if e else None;g.wait_for_timeout(6000 if 'look' in A else 1000);o={}
    for a in A.get('at','stand,tuck,toe,heel').split(','):
        for v in A.get('v','80').split(','):
            g.evaluate(START,[KEYS[a],dict(v=float(v)/3.6,s=float(A.get('s','6484')),D=float(A.get('D','3.4')),high=float(A.get('high','.8')),zoom=float(A.get('zoom','36')),on=A.get('vehicle',''))])
            for i in range(n):
                g.evaluate('STEP()');wants=views if wind else []
                for w in wants:x=g.evaluate('async w=>{await SHOW(w,1/30);await SHOW(w,1/600);return GAME.read(.94)}',w);open(f'{OUT}/{a}_{v}_{w}_{i:03d}.jpg','wb').write(base64.b64decode(x.split(',')[1]))
                if not wants:g.evaluate("SHOW('back',1/30)")
                for q in g.evaluate('POINTS()'):f=np.frombuffer(base64.b64decode(q),'f4').reshape(-1,4)[:,:3];o.setdefault((a,v,len(f)),[]).append(f)
    b.close();return o
# his own figure and the pieces: the places of their points at rest say what is hem and what is sleeve
def rest(x):
    h=json.load(open(f'{ROOT}/assets/own/{x}.json'));b=open(f'{ROOT}/assets/own/{x}.bin','rb').read();of=lambda k,t:np.frombuffer(b,t,h[k]['len']//int(t[1]),h[k]['off']);return x,of('P','f4').reshape(-1,3),of('pid','u1')
def places(P,pid):
    x,y,z=P.T;x=abs(x);s=pid==0;t=pid==1;far=x[s].max() if s.any() else 0;low=z[t].min() if t.any() else 0
    return{'back':s&(y>.03)&(x<.13)&(z>1.05)&(z<1.2),'shirt hem, behind':s&(y>.03)&(x<.13)&(z<.91),'shirt hem, sides':s&(z<.91)&(x>.13),'sleeve end':s&(x>far-.06),'shoulders':s&(z>1.36)&(x<.2),'leg end, behind':t&(z<low+.045)&(y>.02),'calf':t&(y>.02)&(z>.15)&(z<.33),'knee':t&(z>.48)&(z<.54)&(low<.3),'thigh':t&(z>.62)&(z<.75)}
with sync_playwright() as p:on,off=ride(p,1),ride(p,0)
R=[rest(x) for x in['rider',*sorted(f'{d}/{n[:-5]}' for d in('tops','legs','winter') for n in os.listdir(f'{ROOT}/assets/own/{d}') if n.endswith('.json') and n!='kit.json')]];worn={k[2] for k in on};top,legs=[any(q[0].startswith(d) and len(q[1]) in worn for q in R) for d in(('tops','winter/coat','winter/shell'),('legs','winter/pants'))]
for k in on:
    r=R[0] if k[2]>6e4 else next((q for q in R[1:] if len(q[1])==k[2]),None)
    if not r or r is R[0] and top and legs:continue
    name,P,pid=r;m=len(P);D=np.stack(on[k])[:,:m]-np.stack(off[k])[:,:m];d=np.linalg.norm(D,axis=2);print(f'{k[0]} {k[1]} km/h, {name}')
    for w,q in places(P,pid).items():
        if not q.any() or name=='rider' and(w[0] in'bs' and top or w[0] in'lckt' and legs):continue
        E=D[:,q];s=np.linalg.norm(E.max(0)-E.min(0),axis=1);e=d[:,q][:,np.argsort(-s)[:200]];e=e-e.mean(0);print(f'   {w:18s} off {d[:,q].mean()*100:4.1f}   way {np.median(s)*100:4.1f}, {np.percentile(s,95)*100:4.1f} cm   {((e[1:]>0)&(e[:-1]<=0)).sum(0).mean()/(n-1)*30:3.1f} a second')
