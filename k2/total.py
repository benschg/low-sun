# TOTAL in site/main.js: how many bytes a ride has to wait for, for the bar while it loads. Opens the game in every light of every road and asks its list of files (site/supply.js). python3 k2/total.py [road ...] [write=1: puts the numbers into main.js] [files=1: names every file]
# To be run whenever a road, a light or what is fetched first has changed. SPARED, what a phone has to wait for less, comes with it
import sys,os,re,json,http.server,threading,functools
from playwright.sync_api import sync_playwright
S=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site');A=[a for a in sys.argv[1:] if '=' not in a];write='write=1' in sys.argv;names='files=1' in sys.argv
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=S));srv.handle_error=lambda *a:None;threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/'
M=open(S+'/main.js').read();OLD=json.loads(re.search(r'TOTAL=(\{[^}]*\})',M)[1]);NEW=dict(OLD)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.goto(U+'supply.js');L=g.evaluate("async()=>{const{LIGHTS}=await import('./lights.js'),{ROADS}=await import('./roads.js');return ROADS.filter(r=>!r.of).map(r=>[r.name,Object.keys(LIGHTS[r.name]).filter(k=>k!=='first')])}");g.close()
    def ask(road,light,more=''):
        g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:300],flush=True));g.goto(f'{U}index.html?step=1&sharp=0&run={road}&light={light}&w=640&h=360{more}');g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);l=g.evaluate('GAME.files.log');g.close();l=[q for q in l if q[1]<0]
        if names:
            for q in sorted(l,key=lambda q:-q[2])[:40]:print(f'   {q[2]/1e3:8.0f} kB  {q[0]}')
        return sum(q[2] for q in l),len(l)
    for road,lights in L:
        if A and road not in A:continue
        for l in lights:
            n,k=ask(road,l);NEW[f'{road}/{l}']=n;print(f'{road}/{l}: {n/1e6:.1f} MB in {k} files (main.js says {OLD.get(f"{road}/{l}",0)/1e6:.1f})',flush=True)
    n,_=ask('kueblis','evening');less=n-ask('kueblis','evening','&lite=1')[0];print(f'a phone waits for {less/1e6:.2f} MB less')
    b.close()
if write:
    M=re.sub(r'TOTAL=\{[^}]*\}',lambda _:'TOTAL='+json.dumps({k:v for k,v in sorted(NEW.items()) if '/' in k},separators=(',',':')),M,count=1);M=re.sub(r'SPARED=[\d.e]+',f'SPARED={less/1e6:.2f}e6',M,count=1);open(S+'/main.js','w').write(M);print('written')
