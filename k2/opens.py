# does every ride open, and does one ride on it? without a script error, a refused shader or a missing file: opens.py [url=https://...] [only=schiers,rueti] [part=0/2] [lite=1] [vehicle=rodel: on which sledge in the snow]
# where no ride comes it says what the page shows and what it still waits for: now and then, once in some hundred rides and only while the computer is busy with other tests, one stays at Loading, and nobody knows why yet (2 January 2027)
# every road and short ride of roads.js, hidden ones too. url: a page online instead of this copy. part=0/2: the first of two halves, to run both side by side. run it before and after every merge: on 1 January 2027 two roads could not be opened for six hours, for only three had been tried
import sys,os,re,threading,tempfile,time
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);L=A.get('url')
if not L:import serve;s=serve.server(0,os.path.join(tempfile.mkdtemp(),'t.db'));s.handle_error=lambda *a:None;threading.Thread(target=s.serve_forever,daemon=True).start();L=f'http://localhost:{s.server_port}/'
bad_=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);c=b.new_context(viewport={'width':640,'height':360});g=c.new_page();g.goto(L)
    all_=g.evaluate("async()=>(await import('./roads.js')).ROADS.map(r=>[r.name,!!r.snow,!!r.hidden])");c.close()
    if 'only' in A:all_=[r for r in all_ if r[0] in A['only'].split(',')]
    if 'part' in A:i,n=map(int,A['part'].split('/'));all_=all_[i::n]
    for name,snow,hidden in all_:
        c=b.new_context(viewport={'width':640,'height':360});g=c.new_page();bad=[];way={};g.on('request',lambda q:way.__setitem__(q,1));g.on('requestfinished',lambda q:way.pop(q,0));g.on('requestfailed',lambda q:way.pop(q,0));g.on('pageerror',lambda e:bad.append(str(e)[:200]));g.on('response',lambda r:bad.append(f'{r.status} {r.url[-60:]}') if r.status>=400 and '/api/' not in r.url else None)
        t=time.time();g.goto(L+'?slow&run='+name+('&vehicle='+A.get('vehicle','davos') if snow else '')+('&lite='+A['lite'] if 'lite' in A else ''));at=None
        try:
            g.wait_for_function('window.RIDE||window.GPUERR',timeout=60000);w=time.time()-t;a=g.evaluate('window.RIDE?.g?.s');g.keyboard.down('ArrowUp');g.wait_for_function("a=>window.RIDE?.g?.s>a+5",arg=a or 0,timeout=25000);at=[a,g.evaluate('RIDE.g.s')]
        except Exception as e:w=time.time()-t;bad.insert(0,'no ride: '+str(e).split('\n')[0][:120]+f'. the page says {g.evaluate("document.body.innerText")[:160]!r}, {len(way)} requests open: '+', '.join(q.url.split('/')[-1][:40] for q in list(way)[:8]))
        e=g.evaluate('window.GPUERR');e and bad.append('card: '+str(e)[:200]);bad_+=bool(bad)
        print(f"{'WRONG' if bad else 'ok   '} {name}{' (hidden)' if hidden else ''}, {w:.0f} s",f'from {at[0]:.0f} to {at[1]:.0f} m' if at else '',*bad[:3],flush=True);c.close()
    b.close()
print('opens:',f'{bad_} WRONG' if bad_ else 'all right');sys.exit(bool(bad_))
