# several riders (mannequins) in one picture each: quad.py n=4 at=2600 t=.6 size=1600x900 out=/tmp/quad
from man import *
N=int(args.get('n','4'));split=args.get('split','four')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.on('console',lambda m:print('>',m.text[:900]) if m.type in('error','warning') and 'unusual' not in m.text else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&players={N}&{args.get("q","")}')
    try:g.wait_for_function('window.GAME||window.GPUERR',timeout=400000)
    except Exception as e:print('timeout',g.inner_text('#msg'))
    print('err',(g.evaluate('window.GPUERR')or'')[:1500])
    if g.evaluate('!!window.GAME'):
        for x in args.get('at','2600').split(','):
            r=g.evaluate('async([t,at,w,h,sp])=>{GAME.setSize(w,h,1,sp);return GAME.both(t,at)}',[float(args.get('t','.5')),float(x),W,H,split]);open(f"{args.get('out','/tmp/quad')}_{x}.jpg",'wb').write(base64.b64decode(r['url'].split(',')[1]));print(x,r['info'],g.evaluate('Math.round(GAME.stats.tris/1000)+"k "+GAME.stats.split.map(x=>x.toFixed(1))'))
        print('err2',(g.evaluate('window.GPUERR')or'')[:1200])
    b.close()
