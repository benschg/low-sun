# two people behind one pickup on the page for two: python k2/towduo.py <out> [road] [metre]. both press their key; pictures while they hold on and after it
import sys,threading,os
out=sys.argv[1];road=sys.argv[2] if len(sys.argv)>2 else 'filisur';at=float(sys.argv[3]) if len(sys.argv)>3 else 8222;sys.argv=sys.argv[:1];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
from playwright.sync_api import sync_playwright
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start();bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:bad.append((e.stack or str(e))[:500]))
    g.goto(f'http://localhost:{s.server_port}/?run={road}&players=2&warm=0');g.wait_for_function('window.RIDE||window.GPUERR',timeout=45000);g.wait_for_timeout(2500)
    g.evaluate(f"()=>RIDE.race.all.forEach((q,i)=>{{q.s=q.ps={at}-i*7;q.u=i?1.6:.9;q.v=11;q.vu=0;q.crash=0;q.fall=null}})")
    look="()=>RIDE.race.all.map(g=>{const q=g.traffic.list.find(q=>q.tow);return[g.s|0,+g.v.toFixed(1),+g.u.toFixed(1),q?+(q.s-g.s).toFixed(1):null,q?+q.u.toFixed(1):null,!!g.tow,g.crash?1:0,+g.vu.toFixed(2)]})"
    KEYS=[('KeyD','KeyA','KeyE'),('ArrowRight','ArrowLeft','Enter')];both=0
    for i in range(300):
        g.wait_for_timeout(60);r=g.evaluate(look)
        for q,(R,L,E) in zip(r,KEYS):
            if q[4] is None or q[5] or q[6]:continue
            d=q[4]-q[2]-q[7]*.7
            if abs(d)>.3:k=R if d>0 else L;g.keyboard.down(k);g.wait_for_timeout(int(min(120,40+60*abs(d))));g.keyboard.up(k)
            if 3<q[3]<8:g.keyboard.press(E)
        n=sum(q[5] for q in r)
        if n==1 and both==0:both=1;print('one',r);g.wait_for_timeout(250);g.screenshot(path=out+'1.png')
        if n==2 and both<2:both=2;g.wait_for_timeout(1500);r=g.evaluate(look);print('two',r);g.screenshot(path=out+'2.png')
        if both==2 and n==0:g.wait_for_timeout(500);print('free',g.evaluate(look));g.screenshot(path=out+'3.png');break
    else:print('end',r)
    print('gpu',g.evaluate('window.GPUERR'),bad[:3]);b.close()
