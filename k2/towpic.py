# the rider behind a pickup (site/tow.js) on the graphics card. towpic.py [run=filisur] [zone=0] at=2,6 (seconds after he took hold, or -1: before it) view=game,left,right,half,hand size=640x400 [goofy=1] [ride=2] [steer=0] [two=1] [look=...] [on=cruise] out=/tmp/tow.jpg   on: the vehicle he rides (site/vehicles.js)
# strip=1: frames in a row instead, from the first of at, 1/step s apart (step=.1, n=8). two=1: two players side by side on the tailgate, seen by the first
from man import *
JS="""async([o,views])=>{const W=await import('./world.js'),G=await import('./game.js'),L=await import('./looks.js'),{Race}=await import('./race.js');if(o.goofy)L.looks[0][5]=1;if(o.look)L.looks[0].splice(0,o.look.length,...o.look);const V=await import('./vehicles.js'),on=V.mount(o.on);if(o.on)await V.need(o.on);let seed=7;Math.random=()=>(seed=seed*16807%2147483647)/2147483647;
 const from=W.RUN.TOW[o.zone][0];let g,step,all;const person=g=>{const a=G.autopilot(g);if(g.tow)return{...a,tuck:false,slide:false,hit:false,steer:o.steer};const q=g.traffic.list.find(q=>q.tow&&!q.gone&&!q.wait&&q.s>g.s);if(!q||q.s-g.s>45)return a;return{...a,steer:Math.max(-1,Math.min(1,(q.u+(all.length>1?(g.no?.45:-.45):0)-g.u)*.8-g.vu*.6)),tuck:q.s-g.s>14&&a.tuck,hit:q.s-g.s<7.4}};
 if(o.two){const R=new Race(undefined,2);R.reset(3);all=R.all;all.forEach((q,i)=>{q.vehicle=on;q.s=q.ps=from-330-i*2.5;q.u=i?1:-1;q.v=13;q.cam.s=q.s-3});g=all[0];step=()=>R.step(1/60,...all.map(person))}else{g=new G.Ride();g.vehicle=on;g.salt=o.ride;g.ride=o.ride;g.goal=W.RUN.NICO.DEMO;g.reset(from-330,14,0);g.mine=true;all=[g];step=()=>g.step(1/60,person(g))}
 const cam=(v,name)=>{const c0=v.c;if(name==='game')return c0;if(name.startsWith('hand')){const T=g.tow?g.tow.hand(g):v.r.P,h=g.path.at(g.s).h+({hand:-60,handr:75,handi:-10}[name])*Math.PI/180,D=.75,c=[T[0]+Math.sin(h)*D,T[1]+Math.cos(h)*D,T[2]+.28],F=W.nrm(W.sub(T,c)),R=W.nrm(W.cross(F,[0,0,1]));return{...c0,c,F,R,U:W.cross(R,F),fov:36}}const h=g.path.at(g.s).h+({left:-90,right:90,half:-140,front:-25,back:180,hand:-70}[name])*Math.PI/180,P=v.r.P,D=name==='hand'?1.5:o.D,l=name==='hand'?1.15:.95,a=name==='hand'?.45:.7,X=Math.sin(g.path.at(g.s).h)*a,Y=Math.cos(g.path.at(g.s).h)*a,T=[P[0]+X,P[1]+Y,P[2]+l],c=[T[0]+Math.sin(h)*D,T[1]+Math.cos(h)*D,P[2]+l+(name==='hand'?.5:.35)],F=W.nrm(W.sub(T,c)),R=W.nrm(W.cross(F,[0,0,1]));return{...c0,c,F,R,U:W.cross(R,F),fov:name==='hand'?40:42}};
 const out=[];let t0=null,i=0;const at=o.at,pre=[];for(let n=0;n<60*80&&i<at.length;n++){step();for(const q of all)q.events.length=0;const t=t0===null?(g.tow?(t0=n,0):null):(n-t0)/60;const v=g.view();if(all.length>1)v.mate=all[1].view();
  if(g.crash)return{out,info:'crash at '+g.s+' '+(g.fall?.by?'car':'')};
  const q=g.traffic.list.find(q=>q.tow&&q.s>g.s);if(q&&(t===null?at[i]<0&&q.s-g.s<-at[i]*10+12:t>at[i]-.35))GAME.frame(v,1/60,100+g.time);
  const due=at[i]<0?(t===null&&q&&(q.s-g.s)<-at[i]*10):t!==null&&t>=at[i];if(due){for(const w of views){for(let j=0;j<(w==='game'?1:3);j++)GAME.frame({...v,c:cam(v,w)},1/600,100+g.time);await GAME.D.queue.onSubmittedWorkDone();out.push(await GAME.read(.94))}i++}}
 return{out,info:`s ${g.s.toFixed(0)} tow ${!!g.tow}`}}"""
at=[float(x) for x in args.get('at','2').split(',')];views=args.get('view','game,left,right,hand').split(',')
if args.get('strip'):at=[at[0]+i*float(args.get('step','.1')) for i in range(int(args.get('n','8')))]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:(print('!',str(e)[:900],flush=True),b.close(),os._exit(1)));g.on('console',lambda m:print('>',m.text[:500]) if m.type=='error' else None)
    g.goto(f"http://127.0.0.1:{srv.server_port}/index.html?step=1&run={args.get('run','filisur')}&w={W}&h={H}{args.get('q','')}");g.wait_for_function('window.GAME||window.GPUERR',timeout=60000)
    for _ in range(60):   # the first pictures may come before all is there
        try:g.evaluate("async()=>{const G=await import('./game.js'),W=await import('./world.js'),r=new G.Ride();r.reset(W.RUN.TOW[0][0]-300,14);GAME.frame(r.view(),1/60,100)}");break
        except Exception:g.wait_for_timeout(500)
    try:g.wait_for_function('GAME.cars?.()',timeout=60000)
    except Exception:print('the cars have no shader yet')
    r=g.evaluate(JS,[dict(at=at,zone=int(args.get('zone','0')),goofy=args.get('goofy')=='1',ride=int(args.get('ride','2')),steer=float(args.get('steer','0')),two=args.get('two')=='1',on=args.get('on'),D=float(args.get('D','4.2')),look=[int(x) for x in args['look'].split(',')] if 'look' in args else None),views]);print(r['info']);e=g.evaluate('window.GPUERR')
    if e:print('err',e[:1500])
    b.close()
l=[Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB') for q in r['out']]
if l:
    n=len(views);w,h=l[0].size;o=Image.new('RGB',(w*n,h*((len(l)+n-1)//n)))
    for i,m in enumerate(l):o.paste(m,(i%n*w,i//n*h))
    f=args.get('out','/tmp/tow.jpg');o.save(f,quality=88);print(f,o.size)
