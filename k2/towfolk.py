# pickups for everybody, on the page for several people (site/tow.js), on the graphics card: python k2/towfolk.py <out> [road] [metre where the stretch begins] [metres between the riders, e.g. 0,60,120,180] [seconds between pictures] [how many]
# everybody wants one and is steered to it. the first picture is when one that waits beside the road sets out, or with abreast=1 when all have hold of one, or with stands=1 when somebody is 32 m before one that stands beside the road
import sys,threading,os
a=sys.argv[1:];abreast='abreast=1' in a;stands='stands=1' in a;a=[x for x in a if '=' not in x];out=a[0];road=a[1] if len(a)>1 else 'filisur';at=float(a[2]) if len(a)>2 else 13880;gaps=[float(x) for x in (a[3] if len(a)>3 else '0,60,120,180').split(',')];every=float(a[4]) if len(a)>4 else .35;many=int(a[5]) if len(a)>5 else 8
sys.argv=sys.argv[:1];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
from playwright.sync_api import sync_playwright
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start();bad=[]
SET="""async([at,gaps])=>{const G=await import('./game.js'),W=await import('./world.js'),R=RIDE.race,all=R.all;all.forEach((q,i)=>{q.s=q.ps=at-90-gaps[i];q.u=i%2?.8:-.8;q.v=13;q.vu=0;q.crash=0;q.fall=null;q.cam.s=q.s-3});
 const want=g=>{const a=G.autopilot(g);if(g.tow)return{...a,tuck:false,slide:false,steer:0,hit:false};if(g.crash)return a;const q=g.traffic.list.filter(q=>q.tow&&!q.gone&&(!q.wait||q.calls)&&q.s-g.s>2.8&&q.s-g.s<45&&all.filter(o=>o.tow?.q===q).length<4).sort((x,y)=>x.s-y.s)[0];if(!q)return a;const d=q.s-g.s;return{...a,steer:Math.max(-1,Math.min(1,(Math.min(q.u,W.halfAt(g.s)*.5+.1)-g.u)*.8-g.vu*.6)),tuck:d>14&&a.tuck,hit:d<7.5&&!g.asks}};
 const step=R.step.bind(R);R.step=(dt,...x)=>step(dt,...all.map(q=>q.bot?null:want(q)))}"""
LOOK="()=>({r:RIDE.race.all.map(g=>[g.s|0,+g.u.toFixed(1),+(g.v*3.6).toFixed(0),g.tow?'T'+g.tow.q.tow.nr:g.crash?'X':'-']),q:RIDE.race.traffic.list.filter(q=>q.tow).map(q=>[q.tow.nr,q.s|0,+q.u.toFixed(1),+(q.v*3.6).toFixed(0),q.wait?'stands':'rolls',+(q.edge||0).toFixed(2),q.out||0])})"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:bad.append((e.stack or str(e))[:500]))
    g.goto(f'http://localhost:{s.server_port}/?run={road}&players={len(gaps)}&warm=0');g.wait_for_function('window.RIDE||window.GPUERR',timeout=45000);g.wait_for_timeout(2500);g.evaluate(SET,[at,gaps]);n=0
    for i in range(500):
        r=g.evaluate(LOOK)
        if n or (all(x[3][0]=='T' for x in r['r']) if abreast else any(q[6] and q[4]=='stands' and 0<q[1]-x[0]<32 for q in r['q'] for x in r['r']) if stands else any(q[6] and q[4]=='rolls' for q in r['q'])):
            print(n,r);g.screenshot(path=f'{out}{n}.jpg',type='jpeg',quality=85);n+=1
            if n==many:break
            g.wait_for_timeout(int(every*1000))
        else:g.wait_for_timeout(50)
    else:print('end',r)
    print('gpu',g.evaluate('window.GPUERR'),bad[:3]);b.close()
