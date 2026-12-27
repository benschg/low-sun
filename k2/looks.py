# the clothes of the wardrobe on whoever stands in it, on the graphics card: one sheet with a picture for each. it is the real page, opened with T
# looks.py out=/tmp/looks.png q="rider=own&moves=own" row=1 size=300x460 cols=5 turn=0,180 [scale=2] [zoom=x,y,w,h] [run=...]     row: 0 skin, 1 shirt, 2 trousers, 3 shoes, 4 helmet: every one of that row. or looks="[[2,0,0,0,0],[...]]"
# turn: from which sides, degrees. 0: as the page shows him first. base=[...]: what he wears besides. zoom: only this part of his picture, in hundredths
import sys,os,io,json,threading,http.server,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');W,H=map(int,A.get('size','300x460').split('x'));base=json.loads(A.get('base','[2,0,0,0,0]'));turns=[float(x) for x in A.get('turn','0').split(',')];cut=[float(x)/100 for x in A['zoom'].split(',')] if 'zoom' in A else None
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start();bad=[];pics=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1280,'height':800},device_scale_factor=float(A.get('scale','1')),reduced_motion='reduce');g.on('pageerror',lambda e:bad.append(str(e)[:900]));g.on('console',lambda m:bad.append(m.text[:900]) if m.type in('error','warning') and '404' not in m.text else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?{A.get("q","")}');g.wait_for_timeout(2000);g.keyboard.press('t')
    try:g.wait_for_selector('.w_fig canvas.on',timeout=40000)
    except Exception:print('no rider in the wardrobe',bad[:3]);b.close();sys.exit(1)
    names=g.evaluate("async()=>(await import('./looks.js')).WARDROBE.map(w=>w.list.map(x=>x.n||x.name||x[0]||''))");g.evaluate("""([w,h])=>{const c=document.querySelector('.w_fig canvas');document.body.append(c);c.style.cssText=`position:fixed;left:0;top:0;width:${w}px;height:${h}px;max-width:none;max-height:none;z-index:2147483647;border-radius:0;opacity:1`}""",[W,H])
    k=int(A['row']) if 'row' in A else None;sets=json.loads(A['looks']) if 'looks' in A else [[*base[:k],i,*base[k+1:]] for i in range(len(names[k]))];now=0
    for t in turns:
        if t!=now:
            x=W/2;d=((t-now+180)%360-180)*3.14159/180/.0125;g.mouse.move(x,H/2);g.mouse.down();g.mouse.move(x-d,H/2,steps=6);[(g.mouse.move(x-d+k%2*.5,H/2),g.wait_for_timeout(40)) for k in range(12)];g.mouse.up();now=t
        for L in sets:
            g.evaluate("async L=>{const m=await import('./looks.js');m.looks[0].splice(0,L.length,...L)}",L);g.wait_for_timeout(int(A.get('wait','450')));m=Image.open(io.BytesIO(g.screenshot(clip=dict(x=0,y=0,width=W,height=H)))).convert('RGB')
            if cut:w,h=m.size;m=m.crop((int(cut[0]*w),int(cut[1]*h),int((cut[0]+cut[2])*w),int((cut[1]+cut[3])*h)))
            ImageDraw.Draw(m).text((6,4),' '.join(map(str,L[:5])),fill='yellow');pics.append(m)
    b.close()
C=int(A.get('cols',str(len(sets))));w,h=pics[0].size;o=Image.new('RGB',(C*w,-(-len(pics)//C)*h))
for i,m in enumerate(pics):o.paste(m,(i%C*w,i//C*h))
o.save(A.get('out','/tmp/looks.png'));print(o.size,'|',bad[:3]);sys.exit(1 if bad else 0)
