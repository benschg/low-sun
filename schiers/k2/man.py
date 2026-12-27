import sys,json,http.server,threading,functools,base64,zlib,struct,numpy as np,os,re,io
from playwright.sync_api import sync_playwright
from PIL import Image
args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);ROOT=args.get('root','/home/claude/schiers/site');W,H=map(int,args.get('size','960x540').split('x'));T=args.get('t','');S=args.get('s','');out=args.get('out','/home/claude/schiers/k2/shot');run=args.get('run','kueblis')
R=json.load(open(ROOT+'/assets/rider.json'));size=json.load(open(ROOT+'/assets/packed.json'))['rider']['size']
raw=np.zeros(size,np.uint8);NV=R['meta']['NV'];rng=np.random.default_rng(0)
f=lambda n:np.frombuffer(raw,np.float32,R[n]['len']//4,R[n]['off'])
raw.flags.writeable=True
def setf(n,a):raw[R[n]['off']:R[n]['off']+R[n]['len']]=np.frombuffer(a.astype(np.float32).tobytes(),np.uint8)

V=np.zeros((NV,3));PID=np.zeros(NV,np.uint8);TR=[]
Pp={q['name']:q for q in R['meta']['parts']}
IDS={'shirt':0,'pants':1,'shoes':2,'gloves':3,'helmet':4,'skin':5,'arms':5,'deck':6,'wheel_fl':8,'wheel_fr':8,'wheel_bl':8,'wheel_br':8,'laces':14,'belt':12}
def grid(part,fs,seg=None):
    q=Pp[part];o=q['off'];k=0
    for f,nu,nv in fs:
        u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv));P=np.stack(f(u.ravel(),v.ravel()),1);assert k+len(P)<=q['n'],(part,k+len(P),q['n']);V[o+k:o+k+len(P)]=P
        i=np.arange(nu*nv).reshape(nv,nu);A,B,C,D=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel();TR.append(np.concatenate([np.c_[A,B,C],np.c_[A,C,D]])+o+k);k+=len(P)
    PID[o:o+q['n']]=q.get('id',IDS.get(part,13))
T2=2*np.pi
def tube(p0,p1,r0,r1,sx=1.,sy=1.):
    p0=np.array(p0,float);p1=np.array(p1,float);d=(p1-p0)/np.linalg.norm(p1-p0);a=np.cross(d,[0,1,0]);a/=np.linalg.norm(a);b=np.cross(d,a)
    return lambda u,v:[p0[i]+(p1[i]-p0[i])*v+(r0+(r1-r0)*v)*(a[i]*np.cos(T2*u)*sx+b[i]*np.sin(T2*u)*sy) for i in range(3)]
ell=lambda c,r:(lambda u,v:[c[0]+r[0]*np.sin(np.pi*v)*np.cos(T2*u),c[1]+r[1]*np.sin(np.pi*v)*np.sin(T2*u),c[2]-r[2]*np.cos(np.pi*v)])
S_=lambda f:(lambda u,v:(lambda q:[-q[0],q[1],q[2]])(f(1-u,v)))
torso=lambda u,v:[np.cos(T2*u)*(.165+.03*np.sin(v*3)-.07*np.clip(v-.85,0,1)/.15),-.015+np.sin(T2*u)*(.115-.02*np.clip(v-.85,0,1)/.15),.88+v*.585]
sl=tube([.15,-.018,1.42],[.318,-.018,1.249],.085,.075)
grid('shirt',[(torso,90,110),(sl,40,40),(S_(sl),40,40)])
lg=tube([.198,-.014,.09],[.105,-.02,.98],.075,.105)
grid('pants',[(lg,60,100),(S_(lg),60,100)])
sh=lambda u,v:[.203+.045*np.cos(T2*u)*np.sin(np.pi*np.clip(v*.96+.02,0,1))**.5,-.215+.29*v,.045+.05*np.sin(T2*u)*(.5+.5*v)]
grid('shoes',[(sh,40,50),(S_(sh),40,50)])
ar=tube([.30,-.018,1.27],[.383,-.016,1.175],.048,.042);fo=tube([.383,-.016,1.175],[.512,-.2,1.051],.042,.028)
grid('arms',[(ar,30,40),(fo,30,40),(S_(ar),30,40),(S_(fo),30,40)]);grid('gloves',[(ell([.53,-.24,1.02],[.045,.055,.05]),30,30),(S_(ell([.53,-.24,1.02],[.045,.055,.05])),30,30)])
grid('helmet',[(ell([0,-.05,1.66],[.115,.135,.135]),70,70)]);grid('skin',[(tube([0,-.02,1.44],[0,-.035,1.57],.06,.06),40,40)])
pk_=ell([.535,-.26,.99],[.035,.035,.012]);grid('puck_l',[(pk_,16,20)]);grid('puck_r',[(S_(pk_),16,20)])
b=V.astype(np.float32);setf('rest',b);setf('bind',b);raw[R['pid']['off']:R['pid']['off']+NV]=PID
t=np.zeros(R['tri']['len']//4,np.uint32);T_=np.concatenate(TR).astype(np.uint32).ravel();t[:len(T_)]=T_;raw[R['tri']['off']:R['tri']['off']+R['tri']['len']]=np.frombuffer(t.tobytes(),np.uint8)
bw_=np.zeros((NV,4),np.uint8);bw_[:,0]=255;raw[R['bw']['off']:R['bw']['off']+NV*4]=bw_.ravel()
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
        elif p=='fitting.js':t_=open(ROOT+'/fitting.js').read();a_='D.queue.submit([e.finish()]);n=(n+1)%64};';assert a_ in t_;c_="ctx.configure({device:D,format:fmt,alphaMode:'opaque'})";assert c_ in t_;body=t_.replace(a_,'D.queue.submit([e.finish()]);cv.after?.(D,ctx,fmt);n=(n+1)%64};').replace(c_,"ctx.configure({device:D,format:fmt,alphaMode:'opaque',usage:17})").encode()
        elif not os.path.exists(ROOT+'/'+p):
            m=os.path.basename(p)
            if re.match(r'(pn|tn)_',m):body=pic(m,(2048,2048) if m[0]=='t' else (1024,1024),(128,128,255))
            elif re.match(r'c[dn]_',m):body=pic(m,(2048,2048),(128,128,255) if m[1]=='n' else (90,80,70))
            elif re.match(r'(denim|canvas|arm)',m):body=pic(m,(1024,1024),(120,120,120))
            else:print('missing',p)
        if body is None:return super().do_GET()
        s.send_response(200);s.send_header('Content-Length',str(len(body)));s.send_header('Content-Type','text/javascript' if p.endswith('.js') else 'application/json' if p.endswith('json') else 'image/png');s.end_headers();s.wfile.write(body)
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
