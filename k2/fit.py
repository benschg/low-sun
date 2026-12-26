# the wardrobe's 3D rider with the mannequin: fit.py size=420x560 looks='[[...]]' out=/tmp/fit
from man import *
W,H=map(int,args.get('size','420x560').split('x'));out=args.get('out','/tmp/fit')
open(ROOT+'/_fit.html','w').write(f'''<!doctype html><body style="margin:0;background:#222"><canvas id=c style="width:{W}px;height:{H}px;display:block"></canvas><script type=module>
import {{looks}} from './looks.js';import {{fitting}} from './fitting.js';window.looks=looks;
const png=async()=>{{const pk=await(await fetch('assets/packed.json')).json(),{{size,w,parts}}=pk.rider,o=new Uint8Array(size),row=w*3+1;const f=new Uint8Array(await(await fetch('assets/rider_0.png')).arrayBuffer()),V=new DataView(f.buffer),I=[];for(let p=8;p<f.length;){{const l=V.getUint32(p);if(V.getUint32(p+4)===0x49444154)I.push(f.subarray(p+8,p+8+l));p+=l+12}}const b=new Uint8Array(await new Response(new Blob(I).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());for(let y=0;y*(row-1)<size;y++)o.set(b.subarray(y*row+1,Math.min((y+1)*row,y*row+1+size-y*(row-1))),y*(row-1));return o.buffer}};
window.run=()=>{{window.F=fitting(document.getElementById('c'),async()=>[await(await fetch('assets/rider.json')).json(),await png()],()=>0,e=>window.BAD=String(e))}};window.READY=1</script>''')
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page(viewport={'width':W,'height':H});g.on('console',lambda m:print('>',m.text[:1500]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/_fit.html');g.wait_for_function('window.READY');n=0
    for L in eval(args.get('looks','[[2,0,0,0,0,0]]')):
        g.evaluate('L=>looks[0].splice(0,6,...L)',L)
        if n==0:
            g.evaluate('run()')
            try:g.wait_for_function("window.BAD||document.getElementById('c').classList.contains('on')",timeout=240000)
            except Exception as e:print('timeout')
            print('bad',g.evaluate('window.BAD'))
            if g.evaluate('!!window.BAD'):break
        else:g.wait_for_timeout(int(args.get('wait','2500')))
        u=g.evaluate("""()=>new Promise(f=>{const c=document.getElementById('c');c.after=(D,ctx,fmt)=>{c.after=null;const t=ctx.getCurrentTexture(),w=t.width,h=t.height,r=Math.ceil(w*4/256)*256,b=D.createBuffer({size:r*h,usage:9}),e=D.createCommandEncoder();e.copyTextureToBuffer({texture:t},{buffer:b,bytesPerRow:r},[w,h]);D.queue.submit([e.finish()]);b.mapAsync(1).then(()=>{const a=new Uint8Array(b.getMappedRange()),o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d'),I=x.createImageData(w,h),s=fmt[0]==='b';for(let y=0;y<h;y++)for(let i=0;i<w;i++){const p=y*r+i*4,q=(y*w+i)*4;I.data[q]=a[p+(s?2:0)];I.data[q+1]=a[p+1];I.data[q+2]=a[p+(s?0:2)];I.data[q+3]=255}x.putImageData(I,0,0);b.unmap();f([o.toDataURL('image/png'),[w,h,fmt]])})}})""");print(u[1:]);open(f'{out}{n}.png','wb').write(base64.b64decode(u[0].split(',')[1]));n+=1
    b.close()
finally:os.remove(ROOT+'/_fit.html')
