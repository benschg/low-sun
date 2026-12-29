# the lift on the page itself, with keys and with fingers: python k2/towplay.py <out> [road] [metre] [phone]. he is put before a pickup, somebody presses the key (phone: a real tap on the button, but the steering is set from here), and pictures are taken of what the page says
import sys,threading,os
out=sys.argv[1];road=sys.argv[2] if len(sys.argv)>2 else 'filisur';at=float(sys.argv[3]) if len(sys.argv)>3 else 8222;phone='phone' in sys.argv;sys.argv=sys.argv[:1];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
from playwright.sync_api import sync_playwright
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start();u=f'http://localhost:{s.server_port}/';bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);c=b.new_context(viewport={'width':844,'height':390} if phone else {'width':1280,'height':720},has_touch=phone,is_mobile=phone,**({'device_scale_factor':3,'user_agent':'Mozilla/5.0 (Linux; Android 14) Mobile'} if phone else {}));g=c.new_page()
    g.on('pageerror',lambda e:bad.append((e.stack or str(e))[:500]));g.goto(u+f'?run={road}'+('&warm=0' if phone else ''));
    try:g.wait_for_function('window.RIDE||window.GPUERR',timeout=45000)
    except Exception:g.screenshot(path=out+'0.png');print('no ride',g.evaluate('window.GPUERR'),g.evaluate('document.body.innerText')[:300],bad);sys.exit(1)
    g.wait_for_timeout(2500)
    if phone:g.wait_for_selector('.g_first',state='visible',timeout=20000);g.tap('.g_first [data-m="buttons"]')
    else:g.keyboard.down('ArrowUp')
    g.wait_for_timeout(1200);g.evaluate(f"()=>{{const g=RIDE.g;window.SAID=[];new MutationObserver(()=>{{const t=document.getElementById('pop').innerText;if(SAID.at(-1)!==t)SAID.push(t)}}).observe(document.getElementById('pop'),{{childList:true,subtree:true,characterData:true}});g.reset({at},10,1)}}")
    look="()=>{const g=RIDE.g,q=g.traffic.list.find(q=>q.tow);return[g.s|0,+g.v.toFixed(1),+g.u.toFixed(1),q?+(q.s-g.s).toFixed(1):null,q?+q.u.toFixed(1):null,!!g.tow,g.crash?1:0,document.querySelector('.g_jab')?.textContent,+g.vu.toFixed(2)]}"
    n=0;held=0
    for i in range(340):
        g.wait_for_timeout(70);r=g.evaluate(look);near=r[3] is not None and 3<r[3]<26
        # he steers behind it, as somebody would who looks at the picture
        if phone and r[4] is not None:g.evaluate('x=>{if(!("SX" in window))Object.defineProperty(RIDE.glass,"x",{get:()=>window.SX,set(){},configurable:true});window.SX=x}',max(-1,min(1,(r[4]-r[2]-r[8]*.7)*.6)) if not r[5] else 0)
        if r[4] is not None and not r[5] and not phone:
            d=r[4]-r[2]-r[8]*.7;k='ArrowRight' if d>0 else 'ArrowLeft'
            if abs(d)>.25:g.keyboard.down(k);g.wait_for_timeout(int(min(170,60+90*abs(d))));g.keyboard.up(k)
        if near and n==0:g.screenshot(path=out+'1.png');n=1;print('near',r)
        if near and r[3]<8 and not r[5] and not held:g.touchscreen.tap(*(lambda x:(x['x']+x['width']/2,x['y']+x['height']/2))(g.locator('.g_jab').bounding_box())) if phone else g.keyboard.press('KeyE')
        if r[5] and not held:
            held=1;print('holds',r);g.wait_for_timeout(700);g.screenshot(path=out+'2.png');g.wait_for_timeout(3000);r=g.evaluate(look);g.screenshot(path=out+'3.png');print('drawn',r)
            # the same key once more: he is to be free, and to stay it
            if r[5]:
                if phone:x=g.locator('.g_jab').bounding_box();g.touchscreen.tap(x['x']+x['width']/2,x['y']+x['height']/2)
                else:g.keyboard.press('KeyE')
                l=[]
                for _ in range(8):g.wait_for_timeout(250);l.append(g.evaluate(look))
                print('let go' if not any(x[5] for x in l) else 'HE HANGS ON IT AGAIN',l[0],l[-1]);g.screenshot(path=out+'5.png')
        if held and not r[5]:g.wait_for_timeout(300);g.screenshot(path=out+'4.png');print('free',g.evaluate(look));break
    else:print('end',r)
    print(g.evaluate('SAID'),'gpu',g.evaluate('window.GPUERR'),bad[:3]);b.close()
