# what the picture tools in here share: the words of the call (name=value), and the game on a port of its own. a picture of the ground or of a wall that is not there is stood in for by a plain one, and the wardrobe hands out its canvas (cv.after)
import sys,json,http.server,threading,functools,base64,numpy as np,os,re,io
from playwright.sync_api import sync_playwright
from PIL import Image
args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);ROOT=args.get('root','/home/claude/site');W,H=map(int,args.get('size','960x540').split('x'));T=args.get('t','');S=args.get('s','');out=args.get('out','/home/claude/k2/shot');run=args.get('run','kueblis')
if not os.path.exists(ROOT+'/index.html'):sys.exit(f'root= has to be the folder of the game (site), there is no index.html in {ROOT}')
flat={}
def pic(n,s,col):
    if n not in flat:b_=io.BytesIO();Image.new('RGB',s,col).save(b_,'JPEG' if n.endswith('jpg') else 'WEBP');flat[n]=b_.getvalue()
    return flat[n]
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0].lstrip('/')
        body=None
        if p=='fitting.js':t_=open(ROOT+'/fitting.js').read();a_='k.draw(3);k.end()}D.queue.submit([e.finish()])};';assert t_.count(a_)==1;c_="v.ctx.configure({device:D,format:fmt,alphaMode:'opaque'})";assert c_ in t_;body=t_.replace(a_,'k.draw(3);k.end()}D.queue.submit([e.finish()]);v.cv.after?.(D,v.ctx,fmt)};').replace(c_,"v.ctx.configure({device:D,format:fmt,alphaMode:'opaque',usage:17})").encode()
        elif not os.path.exists(ROOT+'/'+p):
            m=os.path.basename(p)
            if re.match(r'(pn|tn)_',m):body=pic(m,(2048,2048) if m[0]=='t' else (1024,1024),(128,128,255))
            elif re.match(r'c[dn]_',m):body=pic(m,(2048,2048),(128,128,255) if m[1]=='n' else (90,80,70))
            else:print('missing',p)
        if body is None:return super().do_GET()
        s.send_response(200);s.send_header('Content-Length',str(len(body)));s.send_header('Content-Type','text/javascript' if p.endswith('.js') else 'application/json' if p.endswith('json') else 'image/png');s.end_headers();s.wfile.write(body)
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
