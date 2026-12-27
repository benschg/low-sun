# how long the pieces are in which the second world of a fork is made while the first is ridden (prepare in main.js), the longest first, each with the place in the source where it ends. pieces.py n=12 out=/tmp/pieces.json. a copy of the world of Kueblis stands in for the second one, as in swap.py
# next: one step of a generator, others: what runs in one go outside of them. gap: the longest time between two pictures meanwhile, with nothing else to do
import sys;sys.argv+=['root=/home/claude/fork/site'] if not any(a.startswith('root=') for a in sys.argv) else []
from man2 import *
n_=int(args.get('n','14'));_g=Hd.do_GET
def marked(p,t):return re.sub(r'\byield(?=[;}])',lambda m:f"yield void(globalThis.AT_='{p}:{m.start()}')",t)
def g4(s):
    p=s.path.split('?')[0].lstrip('/')
    if p in('main.js','see.js','land.js','game.js','unpack.js','world.js') or p=='run-schiers.js':
        if p=='run-schiers.js':t="import k from './run-kueblis.js';export default{...k,name:'schiers'};"
        else:
            t=marked(p,open(ROOT+'/'+p).read())
            if p=='main.js':
                a='do r=g.next();while(!r.done&&performance.now()-t<BIT)';assert t.count(a)==1;t=t.replace(a,"do{const t0=performance.now(),from=globalThis.AT_;r=g.next();const d=performance.now()-t0;if(globalThis.PIECES)PIECES.push([d,'next',from,r.done?'end':globalThis.AT_])}while(!r.done&&performance.now()-t<BIT)")
                i=t.index('const prepare=async');j=t.index('\n',i);L=t[i:j]
                for f in('equip(o.world)','outfit(o.world)'):
                    if f in L:L=L.replace(f,f"TIMED('{f}',()=>{f})")
                t=t[:i]+L+t[j:]
                t="const TIMED=(n,f)=>{const t=performance.now(),r=f();globalThis.PIECES?.push([performance.now()-t,n,'','']);return r};{const J=JSON.parse;JSON.parse=(...a)=>TIMED('JSON '+(a[0].length/1e6).toFixed(1)+' MB',()=>J(...a))}\n"+t
        b_=t.encode();s.send_response(200);s.send_header('Content-Length',str(len(b_)));s.send_header('Content-Type','text/javascript');s.end_headers();s.wfile.write(b_);return
    return _g(s)
Hd.do_GET=g4
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':900,'height':600})
    g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') and 'unusual' not in m.text and '404' not in m.text else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run=kueblis&w={W}&h={H}&cloth=0');g.wait_for_function('window.GAME||window.GPUERR',timeout=400000);print('err',g.evaluate('window.GPUERR'))
    r=g.evaluate('''async()=>{const run=(await import('./run-schiers.js')).default,G=await import('./game.js');window.PIECES=[];let on=true,last=performance.now(),t0=last,gaps=[],tasks=[];const f=()=>{const n=performance.now();gaps.push([n-last,PIECES.length,n-t0]);last=n;if(on)requestAnimationFrame(f)};requestAnimationFrame(f);
      const o=new PerformanceObserver(l=>{for(const e of l.getEntries())tasks.push(e.duration)});try{o.observe({entryTypes:['longtask']})}catch(e){}const t=performance.now();await GAME.prepare(run,()=>G.paces());const took=performance.now()-t;await new Promise(f=>setTimeout(f,300));on=false;return{took,pieces:PIECES,gaps:gaps.sort((a,b)=>b[0]-a[0]).slice(0,12),tasks:tasks.sort((a,b)=>b-a).slice(0,12)}}''')
    src={}
    def where(x):
        if not x or ':' not in x:return x or ''
        f,o=x.split(':');t=src.setdefault(f,open(ROOT+'/'+f).read());o=int(o);return f'{f}:{t.count(chr(10),0,o)+1} ...{t[max(0,o-70):o+5]!r}'
    P=r['pieces'];print(f"took {r['took']/1000:.1f} s, {len(P)} pieces, {sum(x[0] for x in P):.0f} ms in all, over 3 ms: {sum(x[0]>3 for x in P)}, over 8 ms: {sum(x[0]>8 for x in P)}");print('longest between two pictures, ms:',' '.join(f'{x[0]:.0f} (at {x[2]/1000:.2f} s, after piece {x[1]})' for x in r['gaps']));print('long tasks, ms:',' '.join(f'{x:.0f}' for x in r['tasks']))
    for d,k,a,e in sorted(P,key=lambda x:-x[0])[:n_]:print(f'{d:7.1f} ms  {k}  from {where(a)}\n                 to {where(e)}' if k=='next' else f'{d:7.1f} ms  {k}')
    print('err2',g.evaluate('window.GPUERR'));b.close()
