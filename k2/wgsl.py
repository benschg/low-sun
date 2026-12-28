# do the shaders of every course compile? python k2/wgsl.py [road ...]. those of the rider with his pictures and without: as on a big screen, on a phone (plain.js), for four players and beside the riders of the plainer levels
import http.server,threading,functools,sys,os
W_=f'_w{os.getpid()}.html'   # a page of its own for every run, so that several can go side by side
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/site'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:400]))
    open('/home/claude/site/'+W_,'w').write('<!doctype html><title>x</title>');g.goto(f'http://127.0.0.1:{srv.server_port}/{W_}')
    for run in sys.argv[1:]or['kueblis','schiers','rueti','heuberg','lapunt','filisur']:
        print(run,g.evaluate("""async run=>{const S=await import('./shaders.js'),W=await import('./world.js'),R=(await import('./run-'+run+'.js')).default;const a=await navigator.gpu.requestAdapter(),D=await a.requestDevice();const O=await import('./own.js'),P=(await import('./plain.js')).plain,F=(await import('./levels.js')).fading,of=async n=>(await fetch('assets/own/'+n)).json(),h=await of('rider.json'),low=h.P.len/12,NV=low+(await of('shoes_high.json')).pid.len,T=O.RIDER(S.RIDER,h.meta.pictures&&{...h.meta,low},NV),cut=c=>[S.COMMON+c,x=>x],own={rider:cut(T),'rider, no pictures':cut(O.RIDER(S.RIDER,null,NV)),'rider, phone':[S.COMMON+T,c=>P(c,'rider')],'rider, four':[S.COMMON+T,S.crowd],'rider, crowd':cut(F(T)),'his bones':[O.SKIN,null]};const lake=S.COMMON+(await import('./water.js')).LAKE;Object.assign(own,{lake:[lake,x=>x],'lake, phone':[lake,c=>P(c,'lake')],'lake, four':[lake,S.crowd],'world, phone':[S.COMMON+S.WORLD,c=>P(c,'world')]});const out=[];for(const[l,q]of Object.entries({world:S.COMMON+S.WORLD,...own,...(S.POST?{post:S.COMMON.split('@group(0)')[0]+S.POST+S.COMMON.slice(S.COMMON.indexOf('fn ign'),S.COMMON.indexOf('fn noiseT'))}:{})})){const[c,then]=Array.isArray(q)?q:[q,x=>x];let code=c;if(then){if(R.shaders)code=R.shaders(l.split(',')[0],code);code=then(code)}const m=D.createShaderModule({code}),i=await m.getCompilationInfo();out.push(l+' '+code.length+' '+(i.messages.filter(x=>x.type==='error').slice(0,3).map(x=>x.lineNum+': '+x.message).join(' | ')||'ok'))}return out.map(x=>'\\n   '+x).join('')}""",run))
    print(g.evaluate("async()=>Object.keys(await import('./shaders.js'))"));b.close()
os.remove('/home/claude/site/'+W_)
