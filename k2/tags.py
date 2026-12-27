# do the numbers stand over the right heads? one picture, and the places worked out as duo.js does it
from man import *
from PIL import ImageDraw
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:500]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&players=4');g.wait_for_function('window.GAME||window.GPUERR',timeout=400000)
    r=g.evaluate("""async([at,w,h])=>{GAME.setSize(w,h,1,'four');const{Race}=await import('./race.js'),R=new Race(undefined,4),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];R.reset(5);R.all.forEach((q,i)=>q.reset(at+i*5,16,i%2?.6:-.6));const n=12,ms=[];let V;for(let i=0;i<n;i++){R.step(1/120);R.step(1/120);if(i>=n-5){V=R.views();await GAME.D.queue.onSubmittedWorkDone();const t=performance.now();GAME.frame(V[0],1/60,100+R.a.time,V);ms.push(performance.now()-t)}}await GAME.D.queue.onSubmittedWorkDone();
      const T=[];V.forEach((v,k)=>{const{c,R:R_,U,F,fov}=v.c,W=w/2,H=h/2,f=W/2/(Math.tan(fov*Math.PI/360)*.85);V.forEach((o,i)=>{if(i===k)return;const Q=o.head?[o.head[0],o.head[1],o.head[2]+.42]:o.r.P.map((x,j)=>x+o.r.up[j]*2.12),d=Q.map((x,j)=>x-c[j]),z=dot(d,F);if(z>1)T.push([k,i+1,k%2*W+W/2+dot(d,R_)/z*f,(k>>1)*H+H/2-dot(d,U)/z*f])})});return[await GAME.read(.93),T,ms]}""",[float(args.get('at','2600')),W,H])
    im=Image.open(io.BytesIO(base64.b64decode(r[0].split(',')[1]))).convert('RGB');d=ImageDraw.Draw(im)
    for k,i,x,y in r[1]:d.line([(x-8,y),(x+8,y)],fill=(255,0,0),width=2);d.line([(x,y-8),(x,y+8)],fill=(255,0,0),width=2);d.text((x+6,y-14),str(i),fill=(255,0,0))
    im.save('/tmp/tags.png');print('script ms a frame of four pictures',[round(x,1) for x in r[2]],g.evaluate('GAME.stats.split.map(x=>x.toFixed(1))'));b.close()
