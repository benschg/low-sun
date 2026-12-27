import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/schiers/site'));threading.Thread(target=srv.serve_forever,daemon=True).start()
PADS='''window.PADS=Array.from({length:%d},(_,i)=>({id:"Xbox",index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>window.PADS;'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for n,(w,h,k,pads) in enumerate([(1440,810,1,0),(1440,810,4,2),(390,780,1,0),(1024,768,3,0)]):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('!',str(e)[:400]));g.add_init_script(PADS%pads)
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?pick=kueblis');g.wait_for_selector('#s_ride',state='visible',timeout=60000);g.wait_for_timeout(700)
        for _ in range(k-1):g.keyboard.press('ArrowRight')
        g.wait_for_timeout(700);g.screenshot(path=f'/tmp/st{n}.png');print(g.evaluate("[document.querySelector('#s_crew [aria-checked=true]').textContent,document.getElementById('s_with').innerText,document.getElementById('s_name').innerText]"))
        if n==1:g.keyboard.press('t');g.wait_for_timeout(300);g.screenshot(path='/tmp/st_w.png');g.keyboard.press('4');g.wait_for_timeout(80);print(g.evaluate("[...document.querySelectorAll('.w_who button')].map(b=>b.textContent+b.getAttribute('aria-selected')).join()+' '+[...document.querySelectorAll('.w_name span')].map(b=>b.textContent).join()"))
        g.close()
    b.close()
