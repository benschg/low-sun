# the wardrobe from the start screen, before any road is loaded: does the rider stand there? wardrobe.py <game folder or https address> <out> [keys before T, e.g. Space for page two] [size=1280x720]
import sys,threading
game,out=sys.argv[1:3];A=[a for a in sys.argv[3:] if '=' not in a];K=dict(a.split('=',1) for a in sys.argv[3:] if '=' in a);W,H=map(int,K.get('size','1280x720').split('x'));sys.argv=sys.argv[:1];web=game.startswith('http')
if not web:sys.path.insert(0,game+'/k2');import serve
from playwright.sync_api import sync_playwright
bad=[]
if not web:s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':W,'height':H})
    g.on('pageerror',lambda e:bad.append(str(e)[:200]));g.on('console',lambda m:bad.append(m.text[:200]) if m.type in('error','warning') and 'unusual' not in m.text and '404' not in m.text else None)
    g.goto(game if web else f'http://localhost:{s.server_port}/');g.wait_for_timeout(2500)
    for k in ''.join(A).split(','):
        if k:g.keyboard.press(k);g.wait_for_timeout(1500)
    g.keyboard.press('t')
    try:g.wait_for_selector('.w_fig canvas.on',timeout=90000 if web else 30000);there=True
    except Exception:there=False
    g.wait_for_timeout(1500);g.screenshot(path=out+'.png');print('rider in the wardrobe:','there' if there else 'MISSING','| page',''.join(A) or 'one','|',g.inner_text('.w_fig p')[:80] if g.query_selector('.w_fig p') else '','|',bad[:3]);b.close();sys.exit(0 if there and not bad else 1)
