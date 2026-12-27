# do the shaders of every course compile?
import http.server,threading,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/schiers/site'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:400]))
    open('/home/claude/schiers/site/_w.html','w').write('<!doctype html><title>x</title>');g.goto(f'http://127.0.0.1:{srv.server_port}/_w.html')
    for run in['coast','forest','canyon','kueblis']:
        print(run,g.evaluate("""async run=>{const S=await import('./shaders.js'),W=await import('./world.js'),R=(await import('./run-'+run+'.js')).default;const a=await navigator.gpu.requestAdapter(),D=await a.requestDevice();const out=[];for(const[l,c]of Object.entries({world:S.COMMON+S.WORLD,rider:S.COMMON+S.RIDER,...(S.POST?{post:S.COMMON.split('@group(0)')[0]+S.POST+S.COMMON.slice(S.COMMON.indexOf('fn ign'),S.COMMON.indexOf('fn noiseT'))}:{})})){let code=c;if(R.shaders)code=R.shaders(l,code);const m=D.createShaderModule({code:S.crowd(code)}),i=await m.getCompilationInfo();out.push(l+' '+code.length+' '+(i.messages.filter(x=>x.type==='error').slice(0,3).map(x=>x.lineNum+': '+x.message).join(' | ')||'ok'))}return out.join('; ')}""",run))
    print(g.evaluate("async()=>Object.keys(await import('./shaders.js'))"));b.close()
import os;os.remove('/home/claude/schiers/site/_w.html')
