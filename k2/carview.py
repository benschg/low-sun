# one kind of car from all sides in the real renderer, on one sheet: carview.py kind=pickup out=/tmp/x.jpg [col=.3,.04,.02] [views=front,side,...] [size=960x540] [s=6900 in the sun, 4900 in shade] [light=evening] [stop=1] [v=0] [run=kueblis]
# a view of one's own: views=yaw:pitch:distance:fov[:up[:along]], yaw 0 looks at its nose, 90 at its right side, up and along: which place of the car is looked at. v: how far it moves in one picture, m, so .2 is 12 m/s (then spokes blur)
from man import *
KIND=['wagon','rally','pickup','camper','mini','postbus','skibus'].index(args.get('kind','pickup'));COL=[float(x) for x in args.get('col','').split(',') if x]
V={'front34':(32,8,7.5,38),'side':(-90,3,8.6,38),'rear34':(150,9,7.5,38),'front':(0,4,8,32),'rear':(180,4,8,32),'top':(40,38,8.5,38),'left34':(-40,5,6.5,40),'eye':(8,3,14,40),'wheel':(62,4,3.2,40),'nose':(18,6,3.8,42),'right':(90,14,6,44),'tail':(162,8,3.8,42)}
views=args.get('views','front34,side,rear34,front,rear,top').split(',')
JS="""async([kind,col,view,s,stop,v,w])=>{const W_=await import('./world.js'),G=await import('./game.js'),{PAINTS,KINDS}=await import('./kinds.js');const[yaw,pitch,dist,fov,up=KINDS[kind].roof*.46,along=0]=view,D=Math.PI/180,r=window.R_??=new G.Ride();r.reset(s-60,14);r.traffic.clear();
 const name=KINDS[kind].name,big=Math.max(KINDS[kind].long/2.3,KINDS[kind].roof/1.7);col=col.length?col:PAINTS[name]?.[0]||(kind==1?[.008,.045,.34]:[.40,.40,.38]);const u=-(W_.halfAt(s)*.5),p=r.path.at(s),h=p.h+Math.PI,car=k=>({id:7,s:s-k,P:W_.place(r.path,s-k,u,W_.crown(u)),h:r.path.at(s-k).h+Math.PI,g:-r.path.at(s-k).g,col,stop,v:v*60,kind,wild:kind==1?1:0});
 const f=[Math.sin(h),Math.cos(h),p.g],R0=[Math.cos(h),-Math.sin(h),0],a=yaw*D,b=pitch*D,at=k=>{const P=car(k).P;return[P[0]+f[0]*along,P[1]+f[1]*along,P[2]+f[2]*along+up]};
 let st;for(let i=0;i<14;i++){const c=car(i*v),q=at(i*v),dir=[0,1].map(j=>f[j]*Math.cos(a)+R0[j]*Math.sin(a)),e=[q[0]+dir[0]*Math.cos(b)*dist*big,q[1]+dir[1]*Math.cos(b)*dist*big,q[2]+Math.sin(b)*dist*big],F=W_.nrm(W_.sub(q,e)),R=W_.nrm(W_.cross(F,[0,0,1])),U=W_.cross(R,F),o=r.view();o.r={...o.r,s};o.cars=[c];o.mate=null;o.c={c:e,R,U,F,fov};GAME.frame(o,1/60,100+i/60)}
 await GAME.D.queue.onSubmittedWorkDone();return GAME.read(.95)}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page()
    g.on('console',lambda m:print('>',m.text[:1500]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    L='&light='+args['light'] if 'light' in args else ''
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}{L}')
    try:g.wait_for_function('window.GAME||window.GPUERR',timeout=90000)
    except Exception as e:print('timeout',g.inner_text('#msg'))
    e=g.evaluate('window.GPUERR')
    if e:print('err',e[:3000]);sys.exit(1)
    def pic_(x,at):
        v=V.get(x) or [float(q) for q in x.split(':')]
        for t in range(60):   # cars get their shader after the ride has begun, and the first pictures may come before all is there
            try:return Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS,[KIND,COL,list(v),at,int(args.get('stop','0')),float(args.get('v','0')),W]).split(',')[1]))).convert('RGB')
            except Exception as e_:
                if t==59:raise
                g.wait_for_timeout(500)
    PL=[float(q) for q in args.get('s','6900').split(',')]
    pic_(views[0],PL[0])
    try:g.wait_for_function('GAME.cars?.()',timeout=30000)
    except Exception:print('the cars have no shader yet')
    ims=[pic_(x,at) for at in PL for x in views]
    e=g.evaluate('window.GPUERR')
    if e:print('err2',e[:3000])
    b.close()
n=min(len(ims),int(args.get('cols','2')));w,h=ims[0].size;rows=-(-len(ims)//n);S_=Image.new('RGB',(w*n,h*rows))
for i,m in enumerate(ims):S_.paste(m,(i%n*w,i//n*h))
o=args.get('out','/tmp/car.jpg');S_.save(o,quality=92);print(o,S_.size)
