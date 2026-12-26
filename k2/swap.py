# from one road to the other between two pictures: made in pieces, then nothing may be seen of the change. root=/home/claude/fork/site other=copy|schiers at=2150
from man2 import *
other=args.get('other','copy');at=float(args.get('at','2150'))
_g=Hd.do_GET
def g2(s):
    p=s.path.split('?')[0].lstrip('/')
    if other=='copy' and p=='run-schiers.js':
        b_=b"import k from './run-kueblis.js';export default{...k,name:'schiers'};";s.send_response(200);s.send_header('Content-Length',str(len(b_)));s.send_header('Content-Type','text/javascript');s.end_headers();s.wfile.write(b_);return
    return _g(s)
Hd.do_GET=g2
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page(viewport={'width':900,'height':600});g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') and 'unusual' not in m.text and '404' not in m.text else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run=kueblis&w={W}&h={H}&cloth=0&players={args.get("n","2")}')
    try:g.wait_for_function('window.GAME||window.GPUERR',timeout=400000)
    except Exception as e:print('timeout',g.inner_text('#msg'))
    print('err',(g.evaluate('window.GPUERR')or'')[:900])
    r=g.evaluate("""async([at,w,h,n])=>{const{Race}=await import('./race.js'),W=await import('./world.js'),now=()=>performance.now();GAME.setSize(w,h,1,n>2?'four':'beside');const R=new Race(undefined,n);R.reset(5);R.all.forEach((q,i)=>q.reset(at-i*6,16,i%2?.6:-.6));R.step(1/120);let t=100;
      const look=async k=>{const ms=[];for(let i=0;i<k;i++){t+=1/60;const V=R.views(),a=now();GAME.frame(V[0],1/60,t,V);ms.push(now()-a)}await GAME.D.queue.onSubmittedWorkDone();return[await GAME.read(.95),ms.map(x=>x.toFixed(1)).join(' ')]};
      const A=await look(14),A2=await look(6);const run=(await import('./run-schiers.js')).default;let long=0,n_=0,last=now();const obs=new PerformanceObserver(l=>{for(const e of l.getEntries())long=Math.max(long,e.duration)});try{obs.observe({entryTypes:['longtask']})}catch(e){}
      const t0=now();await GAME.prepare(run);const took=now()-t0,lt=long;const same=W.RUN.name;const g0=now();const ok=GAME.go('schiers');const sw=now()-g0;const B=await look(1),B2=await look(6);return{A:A[0],A2:A2[0],B:B[0],B2:B2[0],info:{took,longest_task:lt,ridden_during:same,after:W.RUN.name,ok,switch_ms:sw,frames:[A[1],A2[1],B[1],B2[1]]}}}""",[at,W,H,int(args.get('n','2'))])
    print(json.dumps(r['info'],indent=0));print('the road was changed' if r['info']['after']=='schiers' and r['info']['ridden_during']=='kueblis' else 'THE ROAD WAS NOT CHANGED');I={k:np.asarray(Image.open(io.BytesIO(base64.b64decode(r[k].split(',')[1]))).convert('RGB')).astype(int) for k in('A','A2','B','B2')}
    d=lambda a,b:(abs(I[a]-I[b]).mean().round(3),abs(I[a]-I[b]).max());print('without change',d('A','A2'),'first picture after it',d('A2','B'),'a few later',d('A2','B2'));Image.fromarray(np.vstack([I['A2'],I['B2']]).astype(np.uint8)).save(args.get('out','/tmp/swap')+'.png');print('err2',(g.evaluate('window.GPUERR')or'')[:900]);b.close()
