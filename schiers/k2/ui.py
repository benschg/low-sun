import http.server,threading,functools,os
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/schiers/site'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:print('!',str(e)[:400]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_selector('#s_style',state='visible',timeout=60000);g.wait_for_timeout(800);g.screenshot(path='/tmp/u0.png')
    g.keyboard.press('t');g.wait_for_timeout(300);g.screenshot(path='/tmp/u1.png')
    for i in range(8):g.keyboard.press('ArrowRight')
    g.keyboard.press('ArrowDown')
    for i in range(5):g.keyboard.press('ArrowRight')
    for i in range(3):g.keyboard.press('ArrowDown')
    g.keyboard.press('ArrowRight');g.screenshot(path='/tmp/u2.png');g.keyboard.press('2');g.wait_for_timeout(100);g.set_viewport_size({'width':390,'height':780});g.wait_for_timeout(300);g.screenshot(path='/tmp/u3.png');g.keyboard.press('Escape');print(g.evaluate("[document.querySelector('.wear'),localStorage.getItem('low-sun-looks'),document.activeElement.id]"))
    b.close()
