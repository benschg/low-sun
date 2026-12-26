# the push in the real game: a mannequin with bones, pictures from the camera of the game and from the side. pushpic.py s=3000 v=5 n=12 step=.08 cam=game|side|rear size=480x400 out=/tmp/pp
from man2 import *
N_=int(args.get('n','10'));st=float(args.get('step','.09'));cam=args.get('cam','game');s0=float(args.get('at','3000'));v0=float(args.get('v','4'));t0=float(args.get('t0','.5'));gf=args.get('goofy','0')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') and 'unusual' not in m.text else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&cloth=0&{args.get("q","")}')
    try:g.wait_for_function('window.GAME||window.GPUERR',timeout=400000)
    except Exception as e:print('timeout',g.inner_text('#msg'))
    print('err',(g.evaluate('window.GPUERR')or'')[:900])
    g.evaluate("""async([s,v,t0,gf])=>{const G=await import('./game.js'),L=await import('./looks.js');if(gf==='1')L.looks[0][5]=1;const r=window.RD=new G.Ride();r.reset(s,v);r.mine=true;r.traffic.list.length=0;r.traffic.step=()=>{};if(r.mate)r.mate=null;r.v=v;r.moves.up=r.moves.key=1;r.tuck=0;for(let i=0;i<Math.round(t0*120);i++)r.step(1/120,{steer:G.autopilot(r).steer,tuck:true,slide:false})}""",[s0,v0,t0,gf])
    ims=[]
    for i in range(N_):
        u=g.evaluate("""async([st,cam,fov,i])=>{const G=await import('./game.js'),W=await import('./world.js'),r=RD;for(let k=0;k<(i?Math.round(st*120):0);k++)r.step(1/120,{steer:G.autopilot(r).steer,tuck:true,slide:false});const v=r.view();if(cam!=='game'){const m=v.r.m,a=(+({side:90,left:-90,rear:180,front:0,q:140}[cam]??cam))*Math.PI/180,d=cam==='rear'?2.6:2.7,o=[Math.sin(a)*d,Math.cos(a)*d,1.0],X=j=>m[j]*o[0]+m[4+j]*o[1]+m[8+j]*o[2]+m[12+j],c=[X(0),X(1),X(2)],t=[m[8]*.80+m[12],m[9]*.80+m[13],m[10]*.80+m[14]],F=W.nrm(W.sub(t,c)),R=W.nrm(W.cross(F,[0,0,1])),U=W.cross(R,F);v.c={c,R,U,F,fov:+fov}}for(let k=0;k<2;k++)GAME.frame(v,1/60,100+i*st+k/60);await GAME.D.queue.onSubmittedWorkDone();return[await GAME.read(.92),r.kick.mode+' '+(r.kick.road?'road':'air')+' '+r.kick.x.toFixed(2)+' v'+r.v.toFixed(1)]}""",[st,cam,args.get('fov','42'),i])
        ims.append(Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))));print(i,u[1],flush=True)
    c=int(args.get('cols','5'));w,h=ims[0].size;o=Image.new('RGB',(w*min(c,len(ims)),h*-(-len(ims)//c)))
    for i,m in enumerate(ims):o.paste(m,(i%c*w,i//c*h))
    o.save(args.get('out','/tmp/pp')+'.jpg',quality=90);print('err2',(g.evaluate('window.GPUERR')or'')[:600]);b.close()
