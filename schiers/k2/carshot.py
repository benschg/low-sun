import sys,json,http.server,threading,functools,base64,zlib,struct,numpy as np,os,re,io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT='/home/claude/schiers/site';args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,args.get('size','960x540').split('x'));T=args.get('t','');S=args.get('s','');out=args.get('out','/home/claude/schiers/k2/shot');run=args.get('run','kueblis')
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
flat={};FAKE=not os.path.exists(ROOT+'/assets/rider_0.png')   # the mannequin only stands in where the real rider's files are missing
def pic(n,s,col):
    if n not in flat:b_=io.BytesIO();Image.new('RGB',s,col).save(b_,'JPEG' if n.endswith('jpg') else 'WEBP');flat[n]=b_.getvalue()
    return flat[n]
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0].lstrip('/')
        body=None
        if FAKE and p=='assets/rider_0.png':body=rp
        elif FAKE and p=='assets/packed.json':body=pk.encode()
        elif not os.path.exists(ROOT+'/'+p):
            m=os.path.basename(p)
            if re.match(r'(pn|tn)_',m):body=pic(m,(2048,2048) if m[0]=='t' else (1024,1024),(128,128,255))
            elif re.match(r'c[dn]_',m):body=pic(m,(2048,2048),(128,128,255) if m[1]=='n' else (90,80,70))
            elif re.match(r'(denim|canvas|arm)',m):body=pic(m,(1024,1024),(120,120,120))
            else:print('missing',p)
        if body is None:return super().do_GET()
        s.send_response(200);s.send_header('Content-Length',str(len(body)));s.end_headers();s.wfile.write(body)
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&{args.get("q","")}')
    try:g.wait_for_function('window.GAME||window.GPUERR',timeout=400000)
    except Exception as e:print('timeout',g.inner_text('#msg'))
    print('err',(g.evaluate('window.GPUERR')or'')[:1500])
    if g.evaluate('!!window.GAME'):
        for s in [x for x in S.split(',') if x]:
            # stands at a place of the road; a free camera if asked: s:u:up:yaw:pitch:fov
            v=[float(x) for x in s.split(':')]
            u=g.evaluate("""async([s,u=.4,up=1.65,yaw=0,pitch=-3,fov=62])=>{const w=await import('./world.js'),G=await import('./game.js');const r=new G.Ride();r.reset(s,14);for(let i=0;i<4;i++)r.step(1/60,G.autopilot(r));const D=Math.PI/180,p=r.path.at(s),h=p.h+yaw*D,pi=pitch*D,c=[p.x+Math.cos(p.h)*u,p.y-Math.sin(p.h)*u,p.z+up],F=[Math.sin(h)*Math.cos(pi),Math.cos(h)*Math.cos(pi),Math.sin(pi)],R=[Math.cos(h),-Math.sin(h),0],U=w.cross(R,F);const CARS_=(()=>{const mk=(ds,uu,dir,col,wild)=>{const q=r.path.at(s+ds);return{id:ds,s:s+ds,P:w.place(r.path,s+ds,uu,0),h:q.h+(dir<0?Math.PI:0)+(wild?-.1:0),g:q.g*dir,col,stop:0,v:18,wild}};return[mk(7.5,.9,-1,[.018,.050,.23],1),mk(15,-1.8,-1,[.36,.37,.38],1),mk(9,-2.0,-1,[.34,.045,.028],0)]})();for(let i=0;i<6;i++){const v=r.view();v.cars=CARS_;v.c={c,R,U,F,fov};GAME.frame(v,1/60,100+i/60)}await GAME.D.queue.onSubmittedWorkDone();console.warn('TRIS '+Math.round((GAME.stats?.tris||0)/1000)+'k');return GAME.read(.92)}""",v)
            open(f'{out}_s{int(v[0])}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        for t in [x for x in T.split(',') if x]:
            r=g.evaluate('t=>GAME.shot(t,8)',float(t));open(f'{out}_t{t}.jpg','wb').write(base64.b64decode(r['url'].split(',')[1]));print(t,r['info'])
        for x in [x for x in args.get('two','').split(',') if x]:
            t,at=(x.split('@')+['0'])[:2];r=g.evaluate('async([t,at,w,h,sp])=>{GAME.setSize(w,h,1,sp);return GAME.both(t,at)}',[float(t),float(at),W,H,args.get('split','beside')]);open(f'{out}_two{t}_{at}.jpg','wb').write(base64.b64decode(r['url'].split(',')[1]));print(x,r['info'])
        print('err2',(g.evaluate('window.GPUERR')or'')[:800])
    b.close()
