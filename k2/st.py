import sys,json,http.server,threading,functools,base64,zlib,struct,numpy as np,os,re,io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT='/home/claude/site';args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,args.get('size','960x540').split('x'));T=args.get('t','');S=args.get('s','');out=args.get('out','/home/claude/k/shot');run=args.get('run','kueblis')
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
        if p=='assets/rider_0.png':body=rp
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
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for n,(w,hh) in {'desk':(1440,810),'phone':(390,844)}.items():
        g=b.new_page(viewport={'width':w,'height':hh});g.on('pageerror',lambda e:print('!',str(e)[:500]))
        # both pages of the start screen: every mountain, and every road on its model. q=roads=all also shows the roads that are still being built
        g.goto(f"http://127.0.0.1:{srv.server_port}/index.html?{args.get('q','')}");g.wait_for_selector('#s_next',state='visible',timeout=60000);g.wait_for_timeout(1500);M=g.query_selector_all('#s_side button')
        for i in range(len(M)):
            M[i].click();g.wait_for_timeout(1000);print(n,g.inner_text('#s_name'),g.inner_text('#s_sums').split('\n'));g.screenshot(path=f'st_{n}_{i}.png');g.click('#s_next');g.wait_for_timeout(2500)
            for k in range(g.locator('#p_list button').count()):g.locator('#p_list button').nth(k).click();g.wait_for_timeout(1500);print('  ',g.inner_text('#p_list [aria-checked=true]').split('\n'),g.inner_text('#p_note'));g.screenshot(path=f'st_{n}_{i}_{k}.png')
            g.click('#p_back');g.wait_for_timeout(600)
        g.close()
    b.close()
