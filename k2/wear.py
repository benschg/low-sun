from man import *
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&{args.get("q","")}')
    try:g.wait_for_function('window.GAME||window.GPUERR',timeout=400000)
    except Exception as e:print('timeout',g.inner_text('#msg'))
    print('err',(g.evaluate('window.GPUERR')or'')[:1500])
    if g.evaluate('!!window.GAME'):
        n=0
        for L in eval(args['looks']):
            u=g.evaluate("""async([L,dist,up,az,s])=>{const w=await import('./world.js'),G=await import('./game.js'),K=await import('./looks.js');K.looks[0].splice(0,6,...L);const r=new G.Ride();r.reset(s,14);for(let i=0;i<4;i++)r.step(1/60,G.autopilot(r));for(let i=0;i<5;i++){const v=r.view(),P=v.r.P,f=v.r.f,q=v.r.r,a=az*Math.PI/180,c=[0,1,2].map(j=>P[j]-f[j]*dist*Math.cos(a)+q[j]*dist*Math.sin(a)+(j===2?up:0)),t=[P[0],P[1],P[2]+.92],F=w.nrm(w.sub(t,c)),R=w.nrm(w.cross(F,[0,0,1])),U=w.cross(R,F);v.c={c,R,U,F,fov:46};GAME.frame(v,1/60,100+i/60)}await GAME.D.queue.onSubmittedWorkDone();return GAME.read(.92)}""",[L,2.45,1.15,float(args.get('az','160')),float(args.get('at','2600'))])
            open(f'/tmp/wear{n}.jpg','wb').write(base64.b64decode(u.split(',')[1]));n+=1
        print('err2',(g.evaluate('window.GPUERR')or'')[:800])
    b.close()
