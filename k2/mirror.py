# how long until the rider stands in the wardrobe: mirror.py [line=5] [wait=2] [cold=1] [again=1] [people=1] [phone=1] [ride=1] [out=x.png]
# line: megabytes a second (0: as fast as this computer), 60 ms away. wait: seconds on the start screen before Style is pressed. cold=1: the browser has no program for the graphics card from before, as on a first visit: a few digits are added to the numbers in the shaders, which nobody sees but the keeper of programs
# says for each opening: seconds until he is there, until he has on what he chose, and what the page did meanwhile (longest standstill of the page in ms). needs a real graphics card
import sys,os,threading,tempfile,random
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);line=float(A.get('line','5'));wait=float(A.get('wait','2'));phone=A.get('phone')=='1';n=int(A.get('people','1'))
import gzip,re
s=serve.server(0,tempfile.mktemp('.db'));H=s.RequestHandlerClass.func if hasattr(s.RequestHandlerClass,'func') else s.RequestHandlerClass;had={}
def get(q,old=H.do_GET):   # the lists and scripts go packed, as they do online
    u=q.path.split('?')[0]
    if not re.search(r'\.(bin|js|json)$',u):return old(q)
    f=q.translate_path(q.path)
    if not os.path.isfile(f):return old(q)
    if f not in had:had[f]=gzip.compress(open(f,'rb').read(),6)
    q.send_response(200);q.send_header('Content-Type',q.guess_type(f));q.send_header('Content-Encoding','gzip');q.send_header('Content-Length',str(len(had[f])));q.end_headers();q.wfile.write(had[f])
H.do_GET=get
threading.Thread(target=s.serve_forever,daemon=True).start()
COLD="""(()=>{const f=GPUDevice.prototype.createShaderModule;GPUDevice.prototype.createShaderModule=function(d){return f.call(this,{...d,code:d.code.replace(/(\\d*\\.\\d{3,})(?!\\d)/g,m=>m+'%04d')})}})();"""%random.randint(1000,9998)
TIMES="""(()=>{window.T={pipes:0,ms:0};for(const k of['createRenderPipelineAsync','createComputePipelineAsync']){const f=GPUDevice.prototype[k];GPUDevice.prototype[k]=function(d){const t=performance.now(),p=f.call(this,d);p.then(()=>{(T.l??=[]).push([d.fragment?.entryPoint||d.compute?.entryPoint||d.vertex?.entryPoint||'?',t|0,performance.now()|0])});return p}}
 const q=GPUAdapter.prototype.requestDevice;GPUAdapter.prototype.requestDevice=function(d){(T.dev??=[]).push(performance.now()|0);return q.call(this,d)};let was=performance.now();const b=()=>{const t=performance.now();T.gap=Math.max(T.gap||0,t-was);was=t;requestAnimationFrame(b)};requestAnimationFrame(b)})();"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    c=b.new_context(viewport={'width':390,'height':844} if phone else {'width':1440,'height':810},has_touch=phone,is_mobile=phone);g=c.new_page();bad=[]
    g.on('pageerror',lambda e:bad.append(str(e)[:200]));g.on('console',lambda m:bad.append(m.text[:200]) if m.type=='error' and '404' not in m.text else None)
    g.add_init_script(TIMES+(COLD if A.get('cold')=='1' else '')+f"localStorage.setItem('low-sun-players','{n}');")
    if line:
        d=c.new_cdp_session(g);d.send('Network.enable');d.send('Network.emulateNetworkConditions',{'offline':False,'latency':60,'downloadThroughput':line*1e6,'uploadThroughput':1e6})
    g.goto(f'http://localhost:{s.server_port}/');g.wait_for_selector('#s_style',timeout=60000);g.wait_for_timeout(wait*1000)
    if A.get('ride')=='1':   # instead of that: how long from pressing Ride until one rides, to see what the wardrobe costs the ride
        g.click('#s_next');g.wait_for_timeout(600);g.evaluate("()=>{T.r=performance.now();document.querySelector('#s_ride').click()}");g.wait_for_function("(!document.getElementById('start')||document.getElementById('start').classList.contains('gone'))&&(T.e??=performance.now())",timeout=60000,polling=16);print(f"rides after {g.evaluate('T.e-T.r')/1000:.2f} s, devices {g.evaluate('T.dev.length')}");A.get('v') and print('  ',g.evaluate("()=>{const L=performance.getEntriesByType('resource').filter(r=>r.responseEnd<T.e),k=L.filter(r=>/assets/.test(r.name));return `Ride pressed at ${T.r|0}; ${L.length} files, ${(L.reduce((a,r)=>a+r.transferSize,0)/1e6).toFixed(1)} MB, scripts ${(L.filter(r=>/[.]js/.test(r.name)).reduce((a,r)=>a+r.transferSize,0)/1e6).toFixed(2)} MB, last file ${Math.max(...L.map(r=>r.responseEnd))|0}, programs ${T.l.length} until ${Math.max(...T.l.map(q=>q[2]))}, first at ${Math.min(...T.l.map(q=>q[1]))}, rides at ${T.e|0}, own ${(L.filter(r=>/own/.test(r.name)).reduce((a,r)=>a+r.transferSize,0)/1e6).toFixed(1)} MB until ${Math.max(...L.filter(r=>/own/.test(r.name)).map(r=>r.responseEnd))|0}`}"));b.close();sys.exit(0)
    for k in range(2 if A.get('again')=='1' else 1):
        g.evaluate("()=>{T.t0=performance.now();T.small=null;{const q=()=>{const l=[...document.querySelectorAll('.w_tile canvas')];if(document.querySelector('.w_fig canvas')&&l.every(c=>c.classList.contains('on')))T.small=l.length?performance.now()-T.t0:-1;else requestAnimationFrame(q)};requestAnimationFrame(q)}T.gap=0;T.at=null;T.on=null;const w=()=>{const l=[...document.querySelectorAll('.w_fig canvas')],on=l.length&&l.every(c=>c.classList.contains('on'));if(on&&!T.at)T.at=performance.now()-T.t0;if(on&&!document.querySelector('.w_fig .waits, .w_fig p.waits')){T.on??=performance.now()-T.t0;return}requestAnimationFrame(w)};document.querySelector('#s_style').click();requestAnimationFrame(w)}")
        g.wait_for_function('T.on',timeout=60000);g.wait_for_function('T.small!==null',timeout=60000);t=g.evaluate('T');print(f"{'again' if k else 'first'}: there after {t['at']/1000:.2f} s, dressed {t['on']/1000:.2f} s, all small pictures {t['small']/1000:.2f} s, longest standstill {t['gap']:.0f} ms, devices {len(t.get('dev',[]))}")
        if A.get('v'):print('  Style at',int(t['t0']),'| made for the card:',t.get('l',[]))
        g.wait_for_timeout(600)
        if A.get('out'):g.screenshot(path=A['out'])
        g.evaluate("()=>[...document.querySelectorAll('.wear button')].find(b=>/^Done/.test(b.textContent)).click()");g.wait_for_timeout(400)
    if A.get('v'):print('  files:',g.evaluate("performance.getEntriesByType('resource').filter(r=>/assets.*(own|print)/.test(r.name)).map(r=>r.name.split('/own/').pop()+' '+(r.startTime|0)+'-'+(r.responseEnd|0)+' '+(r.transferSize/1000|0)+'k').join(' | ')"))
    if bad:print('faults:',bad[:4])
    b.close()
