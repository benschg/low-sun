import sys
sys.path.insert(0,'/home/claude/k2')
from man import *
import time,glob
JOBS='/home/claude/streets/out/jobs/'
CAM="""async([s,u=.4,up=1.65,yaw=0,pitch=-3,fov=62,n=5,lane=0])=>{const w=await import('./world.js'),G=await import('./game.js'),LL=await import('./lane.js');const r=new G.Ride();r.reset(lane?s-0:s,14);if(!lane)for(let i=0;i<4;i++)r.step(1/60,G.autopilot(r));const D=Math.PI/180,path=lane?LL.laneOf(r.path):r.path,p=path.at(s),h=p.h+yaw*D,pi=pitch*D,c=[p.x+Math.cos(p.h)*u,p.y-Math.sin(p.h)*u,p.z+up],F=[Math.sin(h)*Math.cos(pi),Math.cos(h)*Math.cos(pi),Math.sin(pi)],R=[Math.cos(h),-Math.sin(h),0],U=w.cross(R,F);for(let i=0;i<n;i++){const v=r.view();v.c={c,R,U,F,fov};GAME.frame(v,1/60,100+i/60)}await GAME.D.queue.onSubmittedWorkDone();return GAME.read(.92)}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal','--disable-background-networking','--disable-component-update','--no-first-run'])
    g=None
    def fresh():
        global g
        if g:g.close()
        t=time.time();g=b.new_page();g.on('console',lambda m:print('>',m.text[:600],flush=True) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900],flush=True))
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&{args.get("q","")}')
        try:g.wait_for_function('window.GAME||window.GPUERR',timeout=60000)
        except Exception as e:print('timeout',g.inner_text('#msg'),flush=True)
        print('loaded in %.0f s'%(time.time()-t),(g.evaluate('window.GPUERR')or'')[:1500],flush=True)
    fresh()
    for x in args.get('c','').split(','):
        if not x:continue
        n,c=x.split('=',1) if '=' in x else x.split('@',1)
        t=time.time();u=g.evaluate(CAM,[float(v) for v in c.split(':')]);open(out+n+'.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(n,'%.1f s'%(time.time()-t),flush=True)
    if args.get('js'):
        r=g.evaluate(open(args['js']).read(),json.loads(args.get('arg','null')))
        for k,v in(r or{}).items():
            if isinstance(v,str) and v.startswith('data:'):open(out+k+'.jpg','wb').write(base64.b64decode(v.split(',')[1]))
            else:print(k,json.dumps(v)[:3000],flush=True)
    b.close()
