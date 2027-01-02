# A script that fails once, or never answers, must not leave the page at Loading: the page is loaded anew by itself, once, and goes on to the ride (the first script in site/index.html). Nothing of the kind may happen on a slow line
#   python k2/lost.py [only=play.js,main.js] [part=0/2] [pic=...png: the page that says it]
import sys,os,re,threading,tempfile,time
from playwright.sync_api import sync_playwright
T=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(T);sys.path.insert(0,T+'/k2');import serve
serve.Server.handle_error=lambda s,r,a:None
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);K,N=map(int,A.get('part','0/1').split('/'))
s=serve.server(0,os.path.join(tempfile.mkdtemp(),'t.db'));threading.Thread(target=s.serve_forever,daemon=True).start();U=f'http://localhost:{s.server_port}/'
SAY='did not arrive';RIDE='?run=snowfid&slow'
# script, what happens to it, how often, what is to come of it
L=[(n,how,1,'ride') for n in('main.js','world.js','run-snowfid.js','play.js','hard.js','v-davos.js') for how in('fails','hangs')]+[('play.js','fails',99,'word'),('main.js','hangs',99,'word'),('run-snowfid.js','fails',99,'start'),('run-kueblis-course.js','fails',1,'chosen'),('run-kueblis-course.js','hangs',1,'chosen'),('','slow',0,'slow')]
if 'only' in A:L=[q for q in L if q[0] in A['only'].split(',')]
L=L[K::N];bad=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for n,how,times,want in L:
        c=b.new_context(viewport={'width':640,'height':360});g=c.new_page();hit=[0];seen=[0];held=[];twice=[0];t=time.time();g.on('request',lambda q,twice=twice:twice.__setitem__(0,twice[0]+(q.resource_type=='fetch' and q.url.split('?')[0].endswith('.js'))));g.on('request',lambda q,seen=seen:seen.__setitem__(0,seen[0]+(q.resource_type=='document')))
        if n:
            # the second time it is asked for may be the question whether it is there at all: only what the page loads as a script is lost
            def way(r,how=how,hit=hit,times=times,held=held):
                if r.request.resource_type!='script':return r.continue_()
                hit[0]+=1
                if hit[0]>times:return r.continue_()
                if how=='fails':r.abort('connectionreset')
                else:held.append(r)
            g.route(re.compile('/'+re.escape(n)+r'(\?.*)?$'),(lambda w:lambda r:w(r))(way))   # one parameter: with a second one it would be handed the request there
        else:
            # 5 kB/s and no packing: only then there are more than 20 s between one script and the next, so the page does ask a second time
            d=c.new_cdp_session(g);d.send('Network.enable');d.send('Network.emulateNetworkConditions',{'offline':False,'latency':300,'downloadThroughput':5e3,'uploadThroughput':30e3})
        try:g.goto(U+('?run=snowfid' if want=='start' else '' if want=='chosen' else RIDE),wait_until='commit')
        except Exception:pass
        picked=True
        if want=='chosen':   # lost while somebody is still choosing: nothing happens to him, and what he then chooses comes
            g.wait_for_selector('#s_next:visible',timeout=30000);g.wait_for_timeout(3000);picked=seen[0]==1;g.click('#s_next');g.wait_for_timeout(900);g.click('#s_crew button:nth-of-type(2)');road=g.evaluate("import('./start.js').then(m=>m.start.road)");g.click('#s_ride')
        said='';ride=False;end=time.time()+75
        while time.time()<end and not ride:
            try:ride=g.evaluate('!!window.RIDE');m=g.evaluate("(m=>m&&!m.hidden?m.textContent:'')(document.getElementById('msg'))")
            except Exception:g.wait_for_timeout(200);continue
            if SAY in m:
                said=m
                if want!='slow':break
            g.wait_for_timeout(200)
        got=f"{'rides' if ride else 'no ride'} after {time.time()-t:.0f} s, page loaded {seen[0]} times, asked a second time {twice[0]} times{', says: '+said if said else ''}"
        if want=='start':
            g.wait_for_timeout(2500)
            if 'pic' in A:g.screenshot(path=A['pic'])
        if want=='chosen':
            at=g.evaluate('location.search');picked=picked and f'run={road}' in at and 'players=2' in at;print('    ',road,'chosen, now at',at or '/',f'- {n} asked for {hit[0]} times')
        hides=g.evaluate("(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return e?.id==='msg'})()")
        ok={'chosen':ride and picked and seen[0]==2,'ride':ride and seen[0]<=2 and(how=='hangs' or not twice[0]),'word':not ride and bool(said) and seen[0]==2,'start':not ride and bool(said) and seen[0]==2 and hides,'slow':seen[0]==1 and twice[0]>0}[want]
        bad+=not ok;print('ok  ' if ok else 'BAD ',n or 'slow line',how if n else '',('every time' if times>1 else 'once') if n else '','-',got,flush=True)
        for r in held:
            try:r.abort()
            except Exception:pass
        c.close()
    b.close()
print('all right' if not bad else f'{bad} wrong');sys.exit(bool(bad))
