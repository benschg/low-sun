# what TOTAL in site/main.js should say for a road and its lights: opens the game and adds up the pictures and packed files that it fetches until the road stands. python3 total.py lapunt [light ...], half a minute a light. without a light: all three of site/lights.js
# a light counts what lies in its own folder and its sky, the road counts everything else. says what main.js has now beside it
import sys,os,re,json,http.server,threading,functools
from playwright.sync_api import sync_playwright
S=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site');road=sys.argv[1];LIGHTS=sys.argv[2:] or['morning','evening','low'];OLD=json.loads(re.search(r'TOTAL=(\{[^}]*\})',open(S+'/main.js').read())[1]);got=[]
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):got.append(s.path.split('?')[0].lstrip('/'));super().do_GET()
http.server.ThreadingHTTPServer.request_queue_size=128
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=S));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for l in LIGHTS:
        g=b.new_page();got.clear();g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={road}&w=640&h=360&light={l}');g.wait_for_function('window.GAME||window.GPUERR',timeout=300000)
        come=g.evaluate('window.COME||0');F={f:os.path.getsize(S+'/'+f) for f in set(got) if os.path.isfile(S+'/'+f) and not f.endswith(('.js','.html','.css','.svg','.ico'))};lit={f:n for f,n in F.items() if f'/{l}/' in f or re.search(r'sky',f)};base=sum(F.values())-sum(lit.values())
        print(f'{road}: {base} (main.js {OLD.get(road)}), {road}/{l}: {sum(lit.values())} (main.js {OLD.get(road+"/"+l)})',len(F),'files',[f for f in F if 'model_' in f or 'start_' in f][:6],flush=True);g.close()
    b.close()
