# reports of players on the real page, from the fault to the issue: reportpage.py <out>. needs npx wrangler; GitHub is made up here, nothing goes out
import sys,threading,time,json,subprocess,os,http.server,signal,tempfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=sys.argv[1];sys.argv=sys.argv[:1];sys.path.insert(0,R+'/k2');import serve
from playwright.sync_api import sync_playwright
got=[]
class G(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def answer(self,o):b=json.dumps(o).encode();self.send_response(200);self.send_header('content-type','application/json');self.send_header('content-length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_GET(self):self.answer({'state':'open'})
    def do_POST(self):
        b=json.loads(self.rfile.read(int(self.headers['content-length'])));got.append((self.path,b));self.answer({'number':1,'html_url':'https://github.com/benschg/low-sun/issues/1','state':'open'})
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),G);threading.Thread(target=h.serve_forever,daemon=True).start()
w=subprocess.Popen(['npx','--yes','wrangler','dev','--port','8787','--persist-to',tempfile.mkdtemp(),'--var','GITHUB_TOKEN:test','--var',f'GITHUB_API:http://127.0.0.1:{h.server_port}'],cwd=R+'/room',stdout=open(out+'wrangler.txt','w'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,start_new_session=True)
import urllib.request
def up():
    try:return urllib.request.urlopen('http://127.0.0.1:8787/',timeout=2).status==200
    except Exception:return False
T=time.time()
while not up() and time.time()-T<60:time.sleep(.5)
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start();u=f'http://localhost:{s.server_port}/';bad=0
def ok(x,t):
    global bad;bad+=not x;print('right' if x else 'WRONG',t,flush=True)
try:
  ok(up(),'the rooms run here')
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);c=b.new_context(viewport={'width':1280,'height':720});card='.sheet.report'
    def crash(g):
        try:g.goto('chrome://crash',timeout=3000)
        except Exception:pass
        try:g.close()
        except Exception:pass
    g=c.new_page();g.goto(u);g.wait_for_timeout(2500);ok(g.locator('#start').is_visible() and g.locator(card).count()==0,'nothing is asked on a first visit');g.close(run_before_unload=False)
    g=c.new_page();g.goto(u);g.wait_for_timeout(2500);ok(g.locator(card).count()==0,'nor after somebody has left');g.goto(u+'?run=kueblis');g.wait_for_function('window.RIDE',timeout=45000);g.wait_for_timeout(3000)
    k=c.new_page();k.goto(u);k.wait_for_timeout(2500);ok(k.locator(card).count()==0,'nor while another page rides');k.close();g.bring_to_front();g.wait_for_timeout(1500);crash(g)
    g=c.new_page();g.goto(u);g.wait_for_selector(card,timeout=9000);t=g.locator(card+' pre').inner_text();print(t);ok('kind: broke' in t and 'stage: riding' in t and 'road: kueblis' in t,'a page that was closed is noticed');g.screenshot(path=out+'broke.png');ok(not got,'nothing sent before Send')
    g.keyboard.press('Enter');g.wait_for_timeout(500);ok(g.locator(card).count()==0 and not got,'Enter means not now');g.reload();g.wait_for_timeout(2500);ok(g.locator(card).count()==0,'asked once only')
    g.goto(u+'?run=kueblis');g.wait_for_function('window.RIDE',timeout=45000);g.wait_for_timeout(2500);crash(g);g=c.new_page();g.goto(u);g.wait_for_selector(card,timeout=9000);g.locator(card+' .yes').click();g.wait_for_selector(card+' a',timeout=9000);g.screenshot(path=out+'sent.png');ok(len(got)==1 and got[0][1]['labels']==['player-report'],'sent, and an issue made of it');print(got and got[0][1]['title']);d=g.evaluate("async()=>(await fetch('http://localhost:8787/report',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({kind:'broke',stage:'riding',browser:navigator.userAgent})})).json()");ok(d.get('no')==1 and len(got)==2 and got[1][0].endswith('/1/comments'),'the same again is a comment');g.close()
    c.route('**/shaders.js',lambda r:(lambda a:r.fulfill(response=a,body=a.text().replace('fn ign','fn oops()->f32{return vec2f(1.);}\nfn ign',1)))(r.fetch()));g=c.new_page();g.goto(u+'?run=kueblis');g.wait_for_selector(card,timeout=45000);t=g.locator(card+' pre').inner_text();print(t[:700]);ok('kind: error' in t,'a shader that is refused');g.screenshot(path=out+'error.png')
    c.unroute('**/shaders.js');c.route('**/main.js',lambda r:r.fulfill(status=200,content_type='text/javascript',body='const a=1;const a=2'));q=c.new_page();q.goto(u);q.wait_for_selector(card,timeout=9000);t=q.locator(card+' pre').inner_text();ok('kind: error' in t and 'main.js' in t,'the game itself is broken');q.close();c.unroute('**/main.js')
    n=len(got);g.get_by_text('Do not ask again').click();g.close();ok(len(got)==n,'nothing sent by "Do not ask again"')
    g=c.new_page();g.goto(u);g.wait_for_timeout(1500);crash(g);g=c.new_page();g.goto(u);g.wait_for_timeout(3000);ok(g.locator(card).count()==0,'and not asked again');b.close()
finally:os.killpg(w.pid,signal.SIGTERM)
print('all right' if not bad else f'{bad} wrong')
