# people on foot, cows and sheep as the rider meets them, on the graphics card: strips of one ride. lifefilm.py out=/tmp/x.jpg what=walk,cow,sheep,back [run=kueblis] [rides=4] [cells=6] [gap=.35] [after=1] [size=960x540] [lite=1]
# what: walk: somebody on foot is passed, cow or sheep: a herd, road-cow or road-sheep: one that stands on the road. after: how many pictures once past. movie=<folder>: every picture of the strip as a file as well, at 30 a second, for a film. the ride is played by the autopilot
from man import *
JS="""async([what,rides,cells,gap,after,movie])=>{const G=await import('./game.js');const h=1/60,start=(await import('./world.js')).RUN.START,ride=n=>{const r=new G.Ride();r.salt=n;r.ride=n;r.reset(...start);return r},on=what.startsWith('road-'),kind=what.replace('road-','');
 let at=0,n=0,told='';out:for(n=1;n<=rides;n++){const r=ride(n),l=r.beings.groups.filter(g=>g.kind===kind&&(!on||g.on));if(!l.length)continue;for(let i=0;i<60*560&&!r.done;i++){r.step(h,G.autopilot(r));r.events.length=0;const g=l.find(g=>g.list.some(q=>q.s>r.s&&q.s-r.s<2));if(g){at=i;told=`${g.list.length} of them, ${g.on?'on the road':g.kind==='walk'?g.dir<0?'going up':'going down':'beside it'}, road ${r.s.toFixed(0)} m, ${(r.v*3.6).toFixed(0)} km/h`;break out}}}
 if(!at)return null;const r=ride(n),N=Math.round(gap*60),last=at+N*after,first=last-N*(cells-1),out=[],all=[];
 for(let i=0;i<=last;i++){r.step(h,G.autopilot(r));if(i>=first-20)GAME.frame(r.view(),1/60,100+r.time);if(i>=first){const c=(i-first)%N===0;if(c||movie&&(i-first)%2===0){await GAME.D.queue.onSubmittedWorkDone();const p=await GAME.read(.9);if(c)out.push(p);if(movie)all.push(p)}}r.events.length=0}return{told:`ride ${n}, ${told}`,out,all}}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}'+('&lite=1' if args.get('lite') else '')+('&light='+args['light'] if 'light' in args else ''));g.wait_for_function('window.GAME||window.GPUERR',timeout=90000)
    for t in range(60):   # the first pictures may come before all is there
        try:g.evaluate("async()=>{const G=await import('./game.js'),r=new G.Ride();r.reset(300,14);GAME.frame(r.view(),1/60,100)}");break
        except Exception:g.wait_for_timeout(500)
    g.wait_for_function('GAME.beings?.here',timeout=30000)
    rows=[]
    for w in args['what'].split(','):
        o=g.evaluate(JS,[w,int(args.get('rides','4')),int(args.get('cells','6')),float(args.get('gap','.35')),int(args.get('after','1')),1 if 'movie' in args else 0]);print(w,o and o['told'],flush=True)
        if o and 'movie' in args:
            os.makedirs(args['movie'],exist_ok=True)
            for i,q in enumerate(o['all']):open(f"{args['movie']}/{w}_{i:04d}.jpg",'wb').write(base64.b64decode(q.split(',')[1]))
        if o:rows.append([Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB') for q in o['out']])
    e=g.evaluate('window.GPUERR')
    if e:print('err',e[:2000])
    b.close()
if rows:
    n=max(map(len,rows));w,h=rows[0][0].size;S_=Image.new('RGB',(w*n,h*len(rows)))
    for j,l in enumerate(rows):
        for i,m in enumerate(l):S_.paste(m,(i*w,j*h))
    o=args.get('out','/tmp/lifefilm.jpg');S_.save(o,quality=88);print(o,S_.size)
