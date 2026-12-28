# people on foot, cows and sheep in the real renderer, on one sheet: lifeview.py who=cow out=/tmp/x.jpg [do=stand,graze] [t=.5,1.2] [views=front34,side,...] [s=6900 in the sun, 4900 in shade] [size=960x540] [light=evening] [run=kueblis] [n=1] [u=1.2] [flip=1] [coat=2, one of cow.json's coats] [lite=1]
# who: a name out of life.js (WHO), or herd, flock, group: several of them. a view of one's own: yaw:pitch:distance:fov[:up[:along]], yaw 0 looks at its face, 90 at its right side. every view is drawn for every do and t
from man import *
WHO=['hiker_a','hiker_b','hiker_c','hiker_d','cow','sheep'];who=args.get('who','cow')
V={'front34':(32,8,4.2,36),'side':(90,4,4.6,36),'left':(-90,4,4.6,36),'rear34':(150,9,4.4,36),'front':(0,3,4.4,34),'rear':(180,4,4.4,34),'top':(40,38,4.8,38),'head':(35,4,1.9,34,.84,.38),'far':(20,3,18,36),'rider':(12,6,9,50)}
views=args.get('views','front34,side,rear34,head').split(',')
JS="""async([who,does,t,view,s,u,n,flip,coat])=>{const W_=await import('./world.js'),L=await import('./life.js'),G=await import('./game.js');const r=window.R_??=new G.Ride();r.reset(s-40,14);r.traffic.clear();r.beings.set([]);
 const many={herd:[4,5],flock:[5,9],group:[0,3]}[who],k=many?many[0]:L.WHO.indexOf(who),num=many?many[1]:n,big=k<4?1.75:k===4?1.5:.85,side=u>0?1:-1,D=Math.PI/180;const[yaw,pitch,dist,fov,up=.5,along=0]=view;
 const l=Array.from({length:num},(_,i)=>{const o=window['O_'+i]??={bell:1},a=(i*2.399),q=i?[Math.cos(a)*.55*Math.sqrt(i)*(k<4?.9:k===4?2.2:1.1),Math.sin(a)*.55*Math.sqrt(i)*(k<4?1.6:k===4?2.4:1.2)]:[0,0];const S=s+q[1],U=u+q[0],p=r.path.at(S),z=Math.abs(U)<W_.halfAt(S)?W_.crown(U):W_.profile(S,U);return{k:k<4&&many?i%4:k,o,s:S,u:U,h0:p.h+(many?i*1.7:Math.PI),g:1,P:[p.x+Math.cos(p.h)*U,p.y-Math.sin(p.h)*U,p.z+z],up:k<4?[0,0]:[-p.g*Math.cos(Math.PI),0],do:does,t:t+i*.7,way:(t+i*.7)*1.3,was:null,mix:1,scale:1,flip:!!flip,tint:(i*.37+.5)%1,coat:coat<0?(who==='flock'?+(i===3):undefined):coat,ahead:true}});
 const q=l[0],h=q.h0,f=[Math.sin(h),Math.cos(h),0],R0=[Math.cos(h),-Math.sin(h),0],a=yaw*D,b=pitch*D,d=dist*big*(many?2:1),at=[q.P[0]+f[0]*along*big,q.P[1]+f[1]*along*big,q.P[2]+up*big],dir=[0,1].map(j=>f[j]*Math.cos(a)+R0[j]*Math.sin(a)),e=[at[0]+dir[0]*Math.cos(b)*d,at[1]+dir[1]*Math.cos(b)*d,at[2]+Math.sin(b)*d];
 const F=W_.nrm(W_.sub(at,e)),R=W_.nrm(W_.cross(F,[0,0,1])),U=W_.cross(R,F);for(let i=0;i<14;i++){const o=r.view();o.cars=[];o.mate=null;o.folk=l.map(q=>({...q,h:q.h0,P:q.P.slice()}));o.c={c:e,R,U,F,fov};GAME.frame(o,1/60,100+i/60)}
 await GAME.D.queue.onSubmittedWorkDone();return GAME.read(.95)}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page()
    g.on('console',lambda m:print('>',m.text[:1800]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    L='&light='+args['light'] if 'light' in args else ''
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}{L}'+('&lite=1' if args.get('lite') else ''))
    try:g.wait_for_function('window.GAME||window.GPUERR',timeout=90000)
    except Exception as e:print('timeout',g.inner_text('#msg'))
    e=g.evaluate('window.GPUERR')
    if e:print('err',e[:3000]);sys.exit(1)
    def pic(a):
        for k in range(60):   # the first pictures may come before all is there
            try:return Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS,a).split(',')[1]))).convert('RGB')
            except Exception as e_:
                if k==59:raise
                g.wait_for_timeout(500)
    ims=[]
    for s in args.get('s','6900').split(','):
        for d in args.get('do','stand').split(','):
            for t in args.get('t','.5').split(','):
                for x in views:
                    v=V.get(x) or [float(q) for q in x.split(':')]
                    ims.append(pic([who,d,float(t),list(v),float(s),float(args.get('u','1.2')),int(args.get('n','1')),int(args.get('flip','0')),int(args.get('coat','-1'))]))
    e=g.evaluate('window.GPUERR')
    if e:print('err2',e[:3000])
    b.close()
n=min(len(ims),int(args.get('cols','2')));w,h=ims[0].size;rows=-(-len(ims)//n);S_=Image.new('RGB',(w*n,h*rows))
for i,m in enumerate(ims):S_.paste(m,(i%n*w,i//n*h))
o=args.get('out','/tmp/life.jpg');S_.save(o,quality=92);print(o,S_.size)
