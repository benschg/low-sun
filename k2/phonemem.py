# how much memory of the graphics card and of the script the game takes on a phone, and what takes it: phonemem.py [size=844x390] [road=kueblis] [lite=0] [out=/tmp/mem.png]
# look=2,1,1,0,0,0,1,1,1: what he wears, the numbers of the wardrobe (looks.js). q="build=heavy": what else stands in the address. lite=0: as on a big screen, to compare. heavy=1: lets a phone onto a road that is closed for it (heavy in roads.js). A simulated phone on this computer: it tells how much is asked for, not what a real phone allows
import sys,os,threading,tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','844x390').split('x'));s=serve.server(0,os.path.join(tempfile.mkdtemp(),'t.db'));threading.Thread(target=s.serve_forever,daemon=True).start()
MEM='''{const M=window.MEM={now:0,peak:0},B={rgba16float:8,r8unorm:1,rg8unorm:2,r16float:2,depth16unorm:2,rgba32float:16},P=GPUDevice.prototype,ct=P.createTexture,cb=P.createBuffer,add=(t,n,w)=>{(M.all??=new Map).set(t,[n,w]);M.now+=n;M.peak=Math.max(M.peak,M.now);const o=t.destroy;t.destroy=()=>{if(!t.gone){t.gone=1;M.all.delete(t);M.now-=n}o.call(t)};return t};
P.createTexture=function(d){const t=ct.call(this,d);let n=0;for(let i=0;i<t.mipLevelCount;i++)n+=Math.max(1,t.width>>i)*Math.max(1,t.height>>i);return add(t,n*(B[t.format]||4)*t.depthOrArrayLayers,`${t.width}x${t.height}x${t.depthOrArrayLayers} ${t.format}`)};P.createBuffer=function(d){return add(cb.call(this,d),d.size,'buffers')}}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal','--enable-precise-memory-info','--js-flags=--expose-gc'])
    g=b.new_context(viewport={'width':W,'height':H},device_scale_factor=3,has_touch=True,is_mobile=True).new_page();J=g.evaluate;g.on('pageerror',lambda e:print('!',str(e)[:400]));g.add_init_script(MEM);'look' in A and g.add_init_script(f"localStorage.setItem('low-sun-looks','[[{A['look']}]]')")
    if A.get('heavy'):g.route('**/roads.js*',lambda r:r.fulfill(body=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/roads.js')).read().replace('heavy:true','heavy:false'),content_type='text/javascript'))
    g.goto(f"http://localhost:{s.server_port}/?run={A.get('road','kueblis')}&warm=0"+('&lite='+A['lite'] if 'lite' in A else '')+('&'+A['q'] if 'q' in A else ''));g.wait_for_function('window.RIDE||window.GPUERR',timeout=50000);g.wait_for_timeout(3500)
    print(f"{W}x{H}",'big screen' if A.get('lite')=='0' else 'phone','| graphics memory now, at most | script, MB:',J('()=>{gc();gc();return[MEM.now/1e6|0,MEM.peak/1e6|0,performance.memory.usedJSHeapSize/1e6|0]}'),'| graphics card:',J('window.GPUERR')or'no error')
    for l in J('''()=>{const o={};for(const[n,w]of MEM.all.values())(o[w]??=[0,0])[0]+=n,o[w][1]++;return Object.entries(o).sort((a,b)=>b[1][0]-a[1][0]).slice(0,14).map(([k,[n,c]])=>`${(n/1e6).toFixed(0)} MB, ${c} x ${k}`)}'''):print('  ',l)
    g.screenshot(path=A.get('out','/tmp/mem.png'));b.close()
