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
            
        if body is None:return super().do_GET()
        s.send_response(200);s.send_header('Content-Length',str(len(body)));s.end_headers();s.wfile.write(body)
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page(viewport={'width':960,'height':540});g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.add_init_script('''window.PADS=[0,1].map(i=>({id:"Xbox",index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>window.PADS;''')
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?run=kueblis&two=1&warm=0&slow=1&scale=.5&off=1')
    g.wait_for_function('window.RIDE||window.GPUERR',timeout=400000);print('err',g.evaluate('window.GPUERR'))
    B='i=>{const b=PADS[i[0]].buttons[i[1]];b.pressed=i[2];b.value=+i[2]}'
    st=lambda l:print(l,g.evaluate('''()=>RIDE.race.both.map(q=>[q.s.toFixed(1),q.u.toFixed(2),q.v.toFixed(1),q.crash.toFixed(2),q.falls||0,q.tuck.toFixed(2),q.slideW.toFixed(2)].join(" ")).join(" | ")+" over "+RIDE.over.toFixed(1)+" hold "+!document.getElementById("hold").hidden+" "+[...document.querySelectorAll(".d_end:not(.off)")].map(e=>e.innerText)'''))
    import time
    def pic(n):
        u=g.evaluate('GAME.read()');open(n,'wb').write(base64.b64decode(u.split(',')[1]))
    def until(js,l,t=90):
        try:g.wait_for_function(js,timeout=t*1000)
        except Exception as e:print('TIMEOUT',l)
        st(l)
    until('RIDE.P[0].fade<.1','opened')
    pic('/tmp/play0.jpg')
    g.evaluate('()=>{PADS[0].axes=[0,0,.62,-.1]}');until('Math.abs(RIDE.P[0].eyes.a)>.9','look round',120);g.evaluate('()=>{window.T0=RIDE.race.a.time}');until('RIDE.race.a.time>T0+.12','a little later',60);print(g.evaluate('RIDE.P.map(p=>[p.eyes.a.toFixed(2),p.eyes.b.toFixed(2)])'));pic('/tmp/play1.jpg')
    g.evaluate('()=>{PADS[0].axes=[0,0,0,0];const{a,b}=RIDE.race;b.s=a.s+9;b.u=a.u;b.v=a.v=16;window.T0=a.time}');until('RIDE.race.a.time>T0+1.2','behind',240);print(g.evaluate('[RIDE.race.a.draft,RIDE.race.b.draft,...[...document.querySelectorAll(".lee")].map(e=>e.className)]'));pic('/tmp/play2.jpg')
    print('err',g.evaluate('window.GPUERR'));b.close()
