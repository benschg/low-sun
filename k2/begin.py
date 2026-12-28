# from the start screen into a ride by keys. begin.py <game folder> <out> <keys on page two, e.g. 2,l: the second whole road in the next light. ArrowDown goes on to the next ride, short ones too> [players] [keys on page one, e.g. ArrowDown for the second mountain]. LOOKS='[[2,1,1,0,0,0,1,1,1],...]' before it: what the riders wear, the numbers of the wardrobe (looks.js)
import sys,threading,time,os
game,out,keys=sys.argv[1:4];n=sys.argv[4] if len(sys.argv)>4 else '1';first=sys.argv[5] if len(sys.argv)>5 else '';sys.argv=sys.argv[:1];sys.path.insert(0,game+'/k2');import serve
from playwright.sync_api import sync_playwright
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start();u=f'http://localhost:{s.server_port}/';bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1280,'height':720});'LOOKS' in os.environ and g.add_init_script(f"localStorage.setItem('low-sun-looks','{os.environ['LOOKS']}')")
    g.on('pageerror',lambda e:bad.append((e.stack or str(e))[:500]));g.on('console',lambda m:bad.append(m.text[:400]) if m.type in('error','warning') and '404' not in m.text else None);g.on('response',lambda r:bad.append(f'{r.status} {r.url[len(u):]}') if r.status>=400 and 'favicon' not in r.url else None)
    g.goto(u+(f'?players={n}' if n!='1' else ''));g.wait_for_timeout(2500);[(g.keyboard.press(k),g.wait_for_timeout(900)) for k in first.split(',') if k];g.keyboard.press('Space');g.wait_for_timeout(1500)
    for k in filter(None,keys.split(',')):g.keyboard.press(k);g.wait_for_timeout(400)
    g.screenshot(path=out+'a.png');g.keyboard.press('Space');t=time.time()
    try:g.wait_for_function('window.RIDE||window.GPUERR',timeout=45000)
    except Exception as e:bad.append('no ride')
    g.wait_for_timeout(5500);g.screenshot(path=out+'b.png');print(g.evaluate("async()=>(await import('./world.js')).RUN.name"),'|',keys or 'first road',n,'after %.0f s'%(time.time()-t-5.5),'gpu',g.evaluate('window.GPUERR'),g.evaluate('window.RIDE?(RIDE.g?[RIDE.g.path&&RIDE.g.s|0]:RIDE.race.all.map(q=>q.s|0)):null'),bad[:4]);b.close()
