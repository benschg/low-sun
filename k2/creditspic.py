# the page of thanks (site/credits.html) on the graphics card: python k2/creditspic.py <out> [WxH] [sections, e.g. top,sheep,cow] [how far through each, 0 to 1, e.g. .5]. one picture each, what the page complains of, and how long a picture takes
import sys,threading,os
out=sys.argv[1];W,H=map(int,(sys.argv[2] if len(sys.argv)>2 else '1440x810').split('x'));L=(sys.argv[3] if len(sys.argv)>3 else 'top,first,sheep,cow,hikers,cars,land,rock,rider,end').split(',');Q=[float(x) for x in (sys.argv[4] if len(sys.argv)>4 else '.5').split(',')]
sys.argv=sys.argv[:1];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
from playwright.sync_api import sync_playwright
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start();bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--use-angle=metal','--enable-gpu']);c=b.new_context(viewport={'width':W,'height':H},has_touch=W<700,is_mobile=W<700,device_scale_factor=2 if W<700 else 1);g=c.new_page()
    g.on('pageerror',lambda e:bad.append(str(e)[:600]));g.on('console',lambda m:bad.append(m.text[:900]) if m.type in('error','warning') else None);g.on('response',lambda r:bad.append(f'{r.status} {r.url}') if r.status>=400 else None)
    g.goto(f'http://localhost:{s.server_port}/credits.html');g.wait_for_function('window.CREDITS',timeout=30000)
    for n in L:
        for q in Q:
            g.evaluate("([n,q])=>{const r=document.getElementById(n).getBoundingClientRect(),a=r.top+scrollY;scrollTo(0,n==='top'?q*innerHeight*0:n==='end'?1e9:a-innerHeight+q*(innerWidth<=760?innerHeight*2.35:r.height+innerHeight))}",[n,q]);g.wait_for_timeout(1300);g.screenshot(path=f'{out}{n}{q:g}.jpg',type='jpeg',quality=85)
    print('ms a picture',g.evaluate("async()=>{scrollTo(0,document.getElementById('cow').offsetTop+300);await new Promise(f=>setTimeout(f,900));let n=0,t=performance.now();await new Promise(f=>{const k=()=>++n<60?requestAnimationFrame(k):f();k()});return +((performance.now()-t)/60).toFixed(1)}"),'sideways',g.evaluate('document.documentElement.scrollWidth-innerWidth'),'words',g.evaluate('document.fonts.status'),bad[:6]);b.close()
