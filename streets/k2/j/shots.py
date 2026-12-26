import sys,json,http.server,threading,functools,base64,zlib,struct,numpy as np,os,re,io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT='/home/claude/site';args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,args.get('size','960x540').split('x'));T=args.get('t','');S=args.get('s','');out=args.get('out','/home/claude/k2/shot');run=args.get('run','kueblis')
REAL=os.path.exists(ROOT+'/assets/rider_0.png')   # the mannequin stands in only where the rider's own files are missing
R=json.load(open(ROOT+'/assets/rider.json'));size=json.load(open(ROOT+'/assets/packed.json'))['rider']['size']
raw=np.zeros(size,np.uint8);NV=R['meta']['NV'];rng=np.random.default_rng(0)
f=lambda n:np.frombuffer(raw,np.float32,R[n]['len']//4,R[n]['off'])
raw.flags.writeable=True
def setf(n,a):raw[R[n]['off']:R[n]['off']+R[n]['len']]=np.frombuffer(a.astype(np.float32).tobytes(),np.uint8)
b=(rng.random((NV,3))-.5)*np.array([.4,.2,1.6])+[0,0,.9]
setf('rest',b);setf('bind',b)
q=np.zeros((R['boneQ']['len']//16,4));q[:,0]=1;setf('boneQ',q)
w=4096;rows=-(-size//(w*3));buf=np.zeros(rows*w*3,np.uint8);buf[:size]=raw
def png(d,h):
    r=np.zeros((h,w*3+1),np.uint8);r[:,1:]=d.reshape(h,w*3);z=zlib.compress(r.tobytes(),1);c=lambda t,x:struct.pack('>I',len(x))+t+x+struct.pack('>I',zlib.crc32(t+x));return b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+c(b'IDAT',z)+c(b'IEND',b'')
rp=png(buf,rows);pk=json.load(open(ROOT+'/assets/packed.json'));pk['rider']={'size':size,'w':w,'parts':[[rows,0]]};pk=json.dumps(pk)
flat={};
def pic(n,s,col):
    if n not in flat:b_=io.BytesIO();Image.new('RGB',s,col).save(b_,'JPEG' if n.endswith('jpg') else 'WEBP');flat[n]=b_.getvalue()
    return flat[n]
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0].lstrip('/')
        body=None
        if REAL and p in('assets/rider_0.png','assets/packed.json'):pass
        elif p=='assets/rider_0.png':body=rp
        elif p=='assets/packed.json':body=pk.encode()
        elif not os.path.exists(ROOT+'/'+p):
            m=os.path.basename(p)
            if re.match(r'(pn|tn)_',m):body=pic(m,(2048,2048) if m[0]=='t' else (1024,1024),(128,128,255))
            elif re.match(r'c[dn]_',m):body=pic(m,(2048,2048),(128,128,255) if m[1]=='n' else (90,80,70))
            elif re.match(r'(denim|canvas|arm)',m):body=pic(m,(1024,1024),(120,120,120))
            else:print('missing',p)
        if body is None:return super().do_GET()
        s.send_response(200);s.send_header('Content-Length',str(len(body)));s.end_headers();s.wfile.write(body)
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()

import time,glob
JOBS='/home/claude/streets/out/jobs/'
CAM="""async([s,u=.4,up=1.65,yaw=0,pitch=-3,fov=62,n=5,lane=0])=>{const w=await import('./world.js'),G=await import('./game.js'),LL=await import('./lane.js');const r=new G.Ride();r.reset(lane?s-0:s,14);if(!lane)for(let i=0;i<4;i++)r.step(1/60,G.autopilot(r));const D=Math.PI/180,path=lane?LL.laneOf(r.path):r.path,p=path.at(s),h=p.h+yaw*D,pi=pitch*D,c=[p.x+Math.cos(p.h)*u,p.y-Math.sin(p.h)*u,p.z+up],F=[Math.sin(h)*Math.cos(pi),Math.cos(h)*Math.cos(pi),Math.sin(pi)],R=[Math.cos(h),-Math.sin(h),0],U=w.cross(R,F);for(let i=0;i<n;i++){const v=r.view();v.c={c,R,U,F,fov};GAME.frame(v,1/60,100+i/60)}await GAME.D.queue.onSubmittedWorkDone();return GAME.read(.92)}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal','--disable-background-networking','--disable-component-update','--no-first-run'])
    g=None
    def fresh():
        global g
        if g:g.close()
        t=time.time();g=b.new_page();g.on('console',lambda m:print('>',m.text[:600],flush=True) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900],flush=True))
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&{args.get("q","")}')
        try:g.wait_for_function('window.GAME||window.GPUERR',timeout=60000)
        except Exception as e:print('timeout',g.inner_text('#msg'),flush=True)
        print('loaded in %.0f s'%(time.time()-t),(g.evaluate('window.GPUERR')or'')[:1500],flush=True)
    fresh()
    for x in args.get('c','').split(','):
        if not x:continue
        n,c=x.split('=',1) if '=' in x else x.split('@',1)
        t=time.time();u=g.evaluate(CAM,[float(v) for v in c.split(':')]);open(out+n+'.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(n,'%.1f s'%(time.time()-t),flush=True)
    if args.get('js'):
        r=g.evaluate(open(args['js']).read(),json.loads(args.get('arg','null')))
        for k,v in(r or{}).items():
            if isinstance(v,str) and v.startswith('data:'):open(out+k+'.jpg','wb').write(base64.b64decode(v.split(',')[1]))
            else:print(k,json.dumps(v)[:3000],flush=True)
    b.close()
