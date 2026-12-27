# the map in the corner of the picture (map.js) with this road, in the browser and without the rest of the game: .venv/bin/python map.py out.png [road] [height of the panel]   in ../play, see mix.mjs. prints how large the canvas is on which it draws the whole road, how long that takes, and shows it at some places
import sys,re,threading,functools,http.server,os
from playwright.sync_api import sync_playwright
PLAY=os.path.dirname(os.path.abspath(__file__))+'/../../site';out=sys.argv[1];road=sys.argv[2] if len(sys.argv)>2 else 'heuberg';high=int(sys.argv[3]) if len(sys.argv)>3 else 265
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path!='/map.html':return super().do_GET()
        css=''.join(re.findall(r'<style>(.*?)</style>',open(PLAY+'/index.html',encoding='utf8').read(),re.S));b=('<!DOCTYPE html><meta charset=utf8><style>'+css+' body{background:#6b7a86!important}.box{position:absolute!important;top:10px!important;width:210px!important;height:%dpx!important;opacity:1!important;visibility:visible!important}</style><body></body>'%high).encode();s.send_response(200);s.send_header('Content-Type','text/html');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=PLAY));threading.Thread(target=S.serve_forever,daemon=True).start()
JS='''async road=>{const W=await import('/world.js'),run=(await import(`/run-${road}.js`)).default;W.use(run);const G=await import('/game.js');G.begin(run);const{RoadMap}=await import('/map.js'),at=run.PLACES.filter((_,i)=>i%Math.ceil(run.PLACES.length/7)===0).concat(W.FINISH-60).slice(0,8),o=[];
 for(const[i,s]of at.entries()){const e=document.createElement('div');e.className='map hud box';e.style.left=10+i*220+'px';document.body.append(e);const g=new G.Ride();g.reset(s,18,0);const t=performance.now(),m=new RoadMap(e,g.path);m.set(g);const c=m.road,p=c.getContext('2d').getImageData(Math.floor((m.P[s>>1][0]-m.x0)*c.width/m.w),Math.floor((m.y1-m.P[s>>1][1])*c.height/m.h),1,1).data;o.push({s,canvas:c.width+' x '+c.height,megabytes:Math.round(c.width*c.height*4/1e6),ms:Math.round(performance.now()-t),road:p[3]===255&&p[0]>200});}return o}'''
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1780,'height':high+20},device_scale_factor=2);g.on('pageerror',lambda e:print('error',e));g.on('console',lambda m:print('console',m.text) if m.type=='error' else None);g.goto('http://127.0.0.1:%d/map.html'%S.server_address[1])
    for q in g.evaluate(JS,road):print(road,q)
    g.screenshot(path=out);b.close()
