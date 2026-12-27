import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/schiers/site'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for n,(w,h,r) in enumerate([(390,780,'kueblis'),(1920,1080,'kueblis')]):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('!',str(e)[:400]))
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?pick={r}');g.wait_for_selector('#s_style',state='visible',timeout=60000);g.wait_for_timeout(1500);g.screenshot(path=f'/tmp/st{n}.png');print(g.evaluate("document.getElementById('s_name').textContent+' | '+document.getElementById('s_sums').innerText"));g.close()
    b.close()
