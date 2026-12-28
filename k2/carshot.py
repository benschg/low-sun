# shot.py with three cars on the road
from man import *
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&{args.get("q","")}')
    try:g.wait_for_function('window.GAME||window.GPUERR',timeout=400000)
    except Exception as e:print('timeout',g.inner_text('#msg'))
    print('err',(g.evaluate('window.GPUERR')or'')[:1500])
    if g.evaluate('!!window.GAME'):
        for s in [x for x in S.split(',') if x]:
            # stands at a place of the road; a free camera if asked: s:u:up:yaw:pitch:fov
            v=[float(x) for x in s.split(':')]
            u=g.evaluate("""async([s,u=.4,up=1.65,yaw=0,pitch=-3,fov=62])=>{const w=await import('./world.js'),G=await import('./game.js');const r=new G.Ride();r.reset(s,14);for(let i=0;i<4;i++)r.step(1/60,G.autopilot(r));const D=Math.PI/180,p=r.path.at(s),h=p.h+yaw*D,pi=pitch*D,c=[p.x+Math.cos(p.h)*u,p.y-Math.sin(p.h)*u,p.z+up],F=[Math.sin(h)*Math.cos(pi),Math.cos(h)*Math.cos(pi),Math.sin(pi)],R=[Math.cos(h),-Math.sin(h),0],U=w.cross(R,F);const CARS_=(()=>{const mk=(ds,uu,dir,col,wild)=>{const q=r.path.at(s+ds);return{id:ds,s:s+ds,P:w.place(r.path,s+ds,uu,0),h:q.h+(dir<0?Math.PI:0)+(wild?-.1:0),g:q.g*dir,col,stop:0,v:18,wild}};return[mk(7.5,.9,-1,[.018,.050,.23],1),mk(15,-1.8,-1,[.36,.37,.38],1),mk(9,-2.0,-1,[.34,.045,.028],0)]})();for(let i=0;i<6;i++){const v=r.view();v.cars=CARS_;v.c={c,R,U,F,fov};GAME.frame(v,1/60,100+i/60)}await GAME.D.queue.onSubmittedWorkDone();console.warn('TRIS '+Math.round((GAME.stats?.tris||0)/1000)+'k');return GAME.read(.92)}""",v)
            open(f'{out}_s{int(v[0])}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        for t in [x for x in T.split(',') if x]:
            r=g.evaluate('t=>GAME.shot(t,8)',float(t));open(f'{out}_t{t}.jpg','wb').write(base64.b64decode(r['url'].split(',')[1]));print(t,r['info'])
        for x in [x for x in args.get('two','').split(',') if x]:
            t,at=(x.split('@')+['0'])[:2];r=g.evaluate('async([t,at,w,h,sp])=>{GAME.setSize(w,h,1,sp);return GAME.both(t,at)}',[float(t),float(at),W,H,args.get('split','beside')]);open(f'{out}_two{t}_{at}.jpg','wb').write(base64.b64decode(r['url'].split(',')[1]));print(x,r['info'])
        print('err2',(g.evaluate('window.GPUERR')or'')[:800])
    b.close()
