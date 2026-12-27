# the game online: start screen, then a road by keys, like a player. live.py <address> <out> [keys on page one, e.g. ArrowDown for the second mountain, or ""] [keys on page two, e.g. ArrowDown for the second road]
import sys,time
from playwright.sync_api import sync_playwright
u,out=sys.argv[1:3];first,second=(sys.argv[3:]+['',''])[:2];bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1280,'height':720})
    g.on('pageerror',lambda e:bad.append(str(e)[:200]));g.on('response',lambda r:bad.append(f'{r.status} {r.url[len(u):]}') if r.status>=400 else None)
    g.on('console',lambda m:print('  %.0f s'%(time.time()-T),m.text[:200],flush=True) if m.type in('error','warning') and 'unusual' not in m.text else None);T=time.time()
    g.goto(u);g.wait_for_timeout(4000);[(g.keyboard.press(k),g.wait_for_timeout(900)) for k in first.split(',') if k];g.screenshot(path=out+'1.png');g.keyboard.press('Space');g.wait_for_timeout(2500);[(g.keyboard.press(k),g.wait_for_timeout(700)) for k in second.split(',') if k];g.screenshot(path=out+'2.png');g.keyboard.press('Space');t=time.time()
    for i in range(15):
        g.wait_for_timeout(6000)
        if g.evaluate('!!(window.RIDE||window.GPUERR)'):break
        if i%3==0:g.screenshot(path=out+'w.png')
    print('riding after %.0f s'%(time.time()-t));print('marks',g.evaluate('(window.LOAD||[]).map(([a,b])=>a+" "+b.toFixed(0)).join(", ")'));print('files: count, MB, the five last to come',g.evaluate('''()=>{const l=performance.getEntriesByType('resource'),s=l.reduce((a,e)=>a+e.encodedBodySize,0);return[l.length,Math.round(s/1e6),l.sort((a,b)=>b.responseEnd-a.responseEnd).slice(0,5).map(e=>`${e.name.split('/').slice(-2).join('/')} ${(e.encodedBodySize/1e6).toFixed(1)} MB ${(e.startTime/1e3).toFixed(0)}-${(e.responseEnd/1e3).toFixed(0)} s`)]}'''))
    g.wait_for_timeout(6000);g.screenshot(path=out+'3.png')
    print('gpu',g.evaluate('window.GPUERR'),'s',g.evaluate('window.RIDE&&RIDE.g?RIDE.g.s:null'),'visits counted',g.evaluate('!!window.va'),bad[:6]);b.close()
