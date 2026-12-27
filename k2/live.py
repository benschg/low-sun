# the game online: start screen, then a road by keys, like a player. live.py <address> <out>
import sys,time
from playwright.sync_api import sync_playwright
u,out=sys.argv[1:3];bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1280,'height':720})
    g.on('pageerror',lambda e:bad.append(str(e)[:200]));g.on('response',lambda r:bad.append(f'{r.status} {r.url[len(u):]}') if r.status>=400 else None)
    g.goto(u);g.wait_for_timeout(4000);g.screenshot(path=out+'1.png');g.keyboard.press('Space');g.wait_for_timeout(2500);g.screenshot(path=out+'2.png');g.keyboard.press('Space');t=time.time()
    for i in range(15):
        g.wait_for_timeout(6000)
        if g.evaluate('!!(window.RIDE||window.GPUERR)'):break
        if i%3==0:g.screenshot(path=out+'w.png')
    print('riding after %.0f s'%(time.time()-t));g.wait_for_timeout(6000);g.screenshot(path=out+'3.png')
    print('gpu',g.evaluate('window.GPUERR'),'s',g.evaluate('window.RIDE&&RIDE.g?RIDE.g.s:null'),'visits counted',g.evaluate('!!window.va'),bad[:6]);b.close()
