# TOTAL in site/main.js: how many bytes a ride has to wait for, for the bar while it loads. Opens the game in every light of every ride, the short ones as well, as if it began now, and asks its list of files (site/supply.js). python3 k2/total.py [ride ...] [write=1: puts the numbers into main.js] [files=1: names every file] [pages=3: how many at once]
# To be run whenever a road, a light or what is fetched first has changed. SPARED, what a phone has to wait for less, comes with it
import sys,os,re,json,http.server,threading,functools,queue
from playwright.sync_api import sync_playwright
S=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site');A=[a for a in sys.argv[1:] if '=' not in a];write='write=1' in sys.argv;names='files=1' in sys.argv;PAGES=int(next((a[6:] for a in sys.argv if a.startswith('pages=')),3))
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=S));srv.handle_error=lambda *a:None;threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/'
M=open(S+'/main.js').read();OLD=json.loads(re.search(r'TOTAL=(\{[^}]*\})',M)[1]);NEW={};less=None
todo=queue.Queue();wrong=[]
def ask(b,ride,light,more=''):
    g=b.new_page()
    try:
        g.on('pageerror',lambda e:wrong.append(f'{ride}/{light}: {str(e)[:300]}'));g.goto(f'{U}index.html?step=1&need=1&sharp=0&run={ride}&light={light}&w=640&h=360{more}');g.wait_for_function('window.GAME&&document.getElementById("msg").textContent===""||window.GPUERR',timeout=120000)
        if g.evaluate('window.GPUERR'):wrong.append(f'{ride}/{light}: '+g.evaluate('window.GPUERR')[:300])
        l=[q for q in g.evaluate('GAME.files.log') if q[1]<0]
    finally:g.close()
    if names:
        for q in sorted(l,key=lambda q:-q[2])[:40]:print(f'   {q[2]/1e3:8.0f} kB  {q[0]}')
    return sum(q[2] for q in l),len(l)
def work():
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
        while True:
            try:ride,l,more=todo.get_nowait()
            except queue.Empty:break
            try:n,k=ask(b,ride,l,more)
            except Exception as e:   # once more, for the computer may have gone to sleep in between
                try:n,k=ask(b,ride,l,more)
                except Exception as e:wrong.append(f'{ride}/{l}{more}: {str(e)[:200]}');continue
            if more:NEW['lite']=n;continue
            NEW[f'{ride}/{l}']=n;print(f'{ride}/{l}: {n/1e6:.1f} MB in {k} files (main.js says {OLD.get(f"{ride}/{l}",0)/1e6:.1f})',flush=True)
        b.close()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium');g=b.new_page();g.goto(U+'supply.js');L=g.evaluate("async()=>{const{LIGHTS}=await import('./lights.js'),{ROADS}=await import('./roads.js');return ROADS.map(r=>[r.name,Object.keys(LIGHTS[r.of||r.name]).filter(k=>k!=='first'&&(!LIGHTS[r.of||r.name][k].snow||r.snow))])}");b.close()
for ride,lights in L:
    if A and ride not in A:continue
    for l in lights:todo.put((ride,l,''))
if not A or 'kueblis' in A:todo.put(('kueblis','evening','&lite=1'))
T=[threading.Thread(target=work) for _ in range(max(1,PAGES))]
for t in T:t.start()
for t in T:t.join()
lite=NEW.pop('lite',None)
if lite and 'kueblis/evening' in NEW:less=NEW['kueblis/evening']-lite;print(f'a phone waits for {less/1e6:.2f} MB less')
if wrong:print('WRONG',*wrong,sep='\n  ')
elif write:
    ALL={f'{r}/{l}' for r,q in L for l in q};NEW={k:v for k,v in {**OLD,**NEW}.items() if k in ALL};M=open(S+'/main.js').read()
    M=re.sub(r'TOTAL=\{[^}]*\}',lambda _:'TOTAL='+json.dumps(dict(sorted(NEW.items())),separators=(',',':')),M,count=1)
    if less is not None:M=re.sub(r'SPARED=[\d.e]+',f'SPARED={less/1e6:.2f}e6',M,count=1)
    open(S+'/main.js','w').write(M);print('written')
sys.exit(bool(wrong))
