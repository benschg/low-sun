# the traffic as the rider meets it, on the graphics card: strips of one ride. carfilm.py out=/tmp/x.jpg what=pickup,camper,postbus,over [run=kueblis] [rides=3] [cells=6] [gap=.3] [size=960x540]
# what: a kind of car, down-<kind> for one that drives down, or over: a car in a hurry that overtakes. each gets a row: the moment it is nearest (over: the moment it pulls out) and the pictures before it. the ride is played by the autopilot
from man import *
JS="""async([what,rides,cells,gap])=>{const G=await import('./game.js'),{KINDS}=await import('./kinds.js');const h=1/60,start=(await import('./world.js')).RUN.START,ride=n=>{const r=new G.Ride();r.salt=n;r.ride=n;r.reset(...start);return r},down=what.startsWith('down-'),name=what.replace('down-',''),kind=KINDS.findIndex(k=>k.name===name);
 let at=0,n=0,told='';out:for(n=1;n<=rides;n++){const r=ride(n);const best=new Map();for(let i=0;i<60*560&&!r.done;i++){r.step(h,G.autopilot(r));r.events.length=0;if(r.crash)break;for(const q of r.traffic.list){const d=(q.s-r.s),b=best.get(q);if(what==='over'){if(q.past&&!b&&d>25&&d<130&&Math.abs(q.w||0)>.5){best.set(q,1);at=i;told=`${d.toFixed(0)} m ahead`;break out}}
   else if((q.wild?1:q.kind||0)===kind&&(q.dir>0)===down&&!q.parked&&d>3&&d<9){at=i;told=`${(q.v*3.6).toFixed(0)} km/h, road ${r.s.toFixed(0)} m`;break out}}}}
 if(!at)return null;const r=ride(n),N=Math.round(gap*60),last=what==='over'?at+N*(cells-2):at,first=last-N*(cells-1),out=[];
 for(let i=0;i<=last;i++){r.step(h,G.autopilot(r));if(i>=first-20)GAME.frame(r.view(),1/60,100+r.time);if(i>=first&&(i-first)%N===0){await GAME.D.queue.onSubmittedWorkDone();out.push(await GAME.read(.92))}r.events.length=0}return{told:`ride ${n}, ${told}`,out}}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}');g.wait_for_function('window.GAME||window.GPUERR',timeout=90000)
    for t in range(60):   # the first pictures may come before all is there
        try:g.evaluate("async()=>{const G=await import('./game.js'),r=new G.Ride();r.reset(300,14);GAME.frame(r.view(),1/60,100)}");break
        except Exception:g.wait_for_timeout(500)
    try:g.wait_for_function('GAME.cars?.()',timeout=30000)
    except Exception:print('the cars have no shader yet')
    rows=[]
    for w in args['what'].split(','):
        o=g.evaluate(JS,[w,int(args.get('rides','3')),int(args.get('cells','6')),float(args.get('gap','.3'))]);print(w,o and o['told'],flush=True)
        if o:rows.append([Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB') for q in o['out']])
    e=g.evaluate('window.GPUERR')
    if e:print('err',e[:2000])
    b.close()
if rows:
    n=max(map(len,rows));w,h=rows[0][0].size;S_=Image.new('RGB',(w*n,h*len(rows)))
    for j,l in enumerate(rows):
        for i,m in enumerate(l):S_.paste(m,(i*w,j*h))
    o=args.get('out','/tmp/carfilm.jpg');S_.save(o,quality=88);print(o,S_.size)
