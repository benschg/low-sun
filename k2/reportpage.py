# reports of players on the real page, from the fault to the database (its test part, which this empties): vercel env run -- python k2/reportpage.py <out>
import sys,threading,json,subprocess,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=sys.argv[1];sys.argv=sys.argv[:1];sys.path.insert(0,R+'/k2');import serve
from playwright.sync_api import sync_playwright
import urllib.request,urllib.error
w=subprocess.Popen(['node',R+'/k2/reporttest.mjs'],stdout=subprocess.PIPE,text=True);D=f'http://127.0.0.1:{w.stdout.readline().strip()}'
def rows():return json.loads(urllib.request.urlopen(D+'/rows',timeout=20).read())
def pass_on(r):   # what the page sends goes to the real function, as at Vercel
    q=r.request;a=urllib.request.Request(D+'/api/report',q.post_data.encode(),{'content-type':'application/json','origin':q.headers.get('origin','')},method='POST')
    try:n=urllib.request.urlopen(a,timeout=20).status
    except urllib.error.HTTPError as e:n=e.code
    r.fulfill(status=n)
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start();u=f'http://localhost:{s.server_port}/';bad=0
def ok(x,t):
    global bad;bad+=not x;print('right' if x else 'WRONG',t,flush=True)
try:
  ok(rows()==[],'the test database is there and empty')
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);c=b.new_context(viewport={'width':1280,'height':720});card='.sheet.report';c.route('**/api/report',pass_on)
    def crash(g):
        try:g.goto('chrome://crash',timeout=3000)
        except Exception:pass
        try:g.close()
        except Exception:pass
    g=c.new_page();g.goto(u);g.wait_for_timeout(2500);ok(g.locator('#start').is_visible() and g.locator(card).count()==0,'nothing is asked on a first visit');g.close(run_before_unload=False)
    g=c.new_page();g.goto(u);g.wait_for_timeout(2500);ok(g.locator(card).count()==0,'nor after somebody has left');g.goto(u+'?run=kueblis');g.wait_for_function('window.RIDE',timeout=45000);g.wait_for_timeout(3000)
    k=c.new_page();k.goto(u);k.wait_for_timeout(2500);ok(k.locator(card).count()==0,'nor while another page rides');k.close();g.bring_to_front();g.wait_for_timeout(1500);crash(g)
    g=c.new_page();g.goto(u);g.wait_for_selector(card,timeout=9000);t=g.locator(card+' pre').inner_text();print(t);ok('kind: broke' in t and 'stage: riding' in t and 'road: kueblis' in t,'a page that was closed is noticed');g.screenshot(path=out+'broke.png');ok(rows()==[],'nothing sent before Send')
    g.keyboard.press('Enter');g.wait_for_timeout(500);ok(g.locator(card).count()==0 and rows()==[],'Enter means not now');g.reload();g.wait_for_timeout(2500);ok(g.locator(card).count()==0,'asked once only')
    g.goto(u+'?run=kueblis');g.wait_for_function('window.RIDE',timeout=45000);g.wait_for_timeout(2500);crash(g);g=c.new_page();g.goto(u);g.wait_for_selector(card,timeout=9000);g.locator(card+' .yes').click();g.get_by_text('It has arrived').wait_for(timeout=15000);g.screenshot(path=out+'sent.png');l=rows();ok(len(l)==1 and l[0]['n']==1 and l[0]['samples'][0]['road']=='kueblis','sent, and written down');print(l and l[0]['title']);n=g.evaluate("async()=>(await fetch('/api/report',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:'broke',stage:'riding',browser:navigator.userAgent})})).status");l=rows();ok(n==201 and len(l)==1 and l[0]['n']==2,'the same again counts up');g.close()
    c.route('**/shaders.js',lambda r:(lambda a:r.fulfill(response=a,body=a.text().replace('fn ign','fn oops()->f32{return vec2f(1.);}\nfn ign',1)))(r.fetch()));g=c.new_page();g.goto(u+'?run=kueblis');g.wait_for_selector(card,timeout=45000);t=g.locator(card+' pre').inner_text();print(t[:700]);ok('kind: error' in t,'a shader that is refused');g.screenshot(path=out+'error.png')
    c.unroute('**/shaders.js');c.route('**/main.js',lambda r:r.fulfill(status=200,content_type='text/javascript',body='const a=1;const a=2'));q=c.new_page();q.goto(u);q.wait_for_selector(card,timeout=9000);t=q.locator(card+' pre').inner_text();ok('kind: error' in t and 'main.js' in t,'the game itself is broken');q.close();c.unroute('**/main.js')
    n=rows();g.get_by_text('Do not ask again').click();g.close();ok(rows()==n,'nothing sent by "Do not ask again"')
    g=c.new_page();g.goto(u);g.wait_for_timeout(1500);crash(g);g=c.new_page();g.goto(u);g.wait_for_timeout(3000);ok(g.locator(card).count()==0,'and not asked again');b.close()
finally:w.terminate()
print('all right' if not bad else f'{bad} wrong')
