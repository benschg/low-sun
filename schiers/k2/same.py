# is the rider in the wardrobe bent and dressed exactly as in the game? both get the same made-up numbers for every array, and their points are compared
import sys;sys.argv=[sys.argv[0]]
from man import *
import man
rng=np.random.default_rng(5);NB=R['meta']['NB'];NF=R['meta']['NF']
def put(n,a):raw[R[n]['off']:R[n]['off']+R[n]['len']]=np.frombuffer(a.tobytes(),np.uint8)
def sh(n):return R[n]['shape']
raw.flags.writeable=True
for n in('basisP','basisL','basisW','frame'):put(n,rng.integers(-120,120,sh(n)).astype(np.int8))
for n,k in(('coefP',2e-4),('coefL',1e-3),('coefW',2e-4),('meanL',.3),('meanW',.004)):put(n,(rng.normal(size=sh(n))*k).astype(np.float32))
bi_=rng.integers(0,NB,sh('bi'));put('bi',bi_.astype(np.uint8))
w=rng.random(sh('bw'));w=w/w.sum(1,keepdims=True);W8=np.floor(w*255).astype(int);W8[:,0]+=255-W8.sum(1);put('bw',W8.astype(np.uint8))
q=np.c_[np.ones(NF*NB),rng.normal(size=(NF*NB,3))*.06];q/=np.linalg.norm(q,axis=1,keepdims=True);put('boneQ',q.reshape(sh('boneQ')).astype(np.float32));put('boneT',(rng.normal(size=sh('boneT'))*.03).astype(np.float32))
rows=-(-size//(4096*3));buf=np.zeros(rows*4096*3,np.uint8);buf[:size]=raw;man.rp=png(buf,rows)
old=man.Hd.do_GET
def get(s):
    p=s.path.split('?')[0].lstrip('/')
    if p in('main.js','fitting.js'):
        t=open(ROOT+'/'+p).read();a={'main.js':"const pos=[0,1].map(()=>D.createBuffer({size:NV*16,usage:ST})),",'fitting.js':"pos=store(NV),nor=store(NV)"}[p];assert a in t
        t=t.replace(a,"const pos=window.POS=[0,1].map(()=>D.createBuffer({size:NV*16,usage:ST|4})),window_=0," if p=='main.js' else "pos=window.POS=D.createBuffer({size:NV*16,usage:ST|4}),nor=store(NV)");t=t.replace("nor=D.createBuffer({size:NV*16,usage:ST}),prt=","nor=window.NOR=D.createBuffer({size:NV*16,usage:ST|4}),prt=") if p=='main.js' else t.replace("nor=store(NV)","nor=window.NOR=D.createBuffer({size:NV*16,usage:ST|4})").replace("D=await ad.requestDevice(","D=window.DD=await ad.requestDevice(").replace("pose(1.95+.55*sin(t*.55),m)","pose(1.95,m)")
        b=t.encode();s.send_response(200);s.send_header('Content-Length',str(len(b)));s.send_header('Content-Type','text/javascript');s.end_headers();s.wfile.write(b);return
    return old(s)
man.Hd.do_GET=get
RD="""async(D,B)=>{const b=D.createBuffer({size:B.size,usage:9}),e=D.createCommandEncoder();e.copyBufferToBuffer(B,0,b,0,B.size);D.queue.submit([e.finish()]);await b.mapAsync(1);const u=new Uint8Array(b.getMappedRange());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}"""
arr=lambda x:np.frombuffer(base64.b64decode(x),np.float32).reshape(-1,4)
html=open('/home/claude/schiers/k2/fit.py').read();html=html[html.index("f'''")+4:html.index("''')")];html=eval("f'''"+html+"'''",{'W':64,'H':64})
open(ROOT+'/_fit.html','w').write(html)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:300]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/_fit.html');g.wait_for_function('window.READY');g.evaluate('run()');g.wait_for_function("window.BAD||document.getElementById('c').classList.contains('on')",timeout=240000);print('bad',g.evaluate('window.BAD'))
    A,An=[arr(g.evaluate(f'()=>({RD})(DD,{n})')) for n in('POS','NOR')];g.close()
    g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run=kueblis&w=64&h=64&cloth=0');g.wait_for_function('window.GAME||window.GPUERR',timeout=400000);print('err',str(g.evaluate('window.GPUERR'))[:1500]);print('msg',g.inner_text('#msg')[:600])
    g.evaluate("""async()=>{const G=await import('./game.js');const r=new G.Ride();r.reset(300,5);r.step(1/60,G.autopilot(r));for(let i=0;i<3;i++){const v=r.view();v.cur=[{clip:2,t:1.95,w:1}];v.lean=0;v.life=null;v.v=5;v.c={c:[v.r.P[0]-3,v.r.P[1],v.r.P[2]+1],R:[0,-1,0],U:[0,0,1],F:[1,0,0],fov:46};GAME.frame(v,1/60,100+i/60)}await GAME.D.queue.onSubmittedWorkDone()}""")
    B0,B1,Bn=[arr(g.evaluate(f'()=>({RD})(GAME.D,{n})')) for n in('POS[0]','POS[1]','NOR')];print('err2',g.evaluate('window.GPUERR'))
    for C in(B0,B1):d=np.abs(A[:,:3]-C[:,:3]);print('points: max %.6f mean %.7f m'%(d.max(),d.mean()),'spread of points',np.ptp(A[:,:3],0),'4th',np.abs(A[:,3]-C[:,3]).max())
    np.savez('/tmp/same.npz',A=A,B=B0,bi=bi_,W=W8)
    e=np.abs(A[:,:3]-B0[:,:3]).max(1);
    for b_ in range(NB):
        m=(bi_==b_)&(W8>40);m=m.any(1);print(R['meta']['bones'][b_],'%.4f'%np.median(e[m]),end='; ')
    print();print('without any difference:',(e<1e-5).mean(),'under 1 mm:',(e<1e-3).mean())
    d=np.abs(An-Bn);print('normals: max %.5f mean %.6f'%(np.nanmax(d),np.nanmean(d)))
    b.close()
finally:os.remove(ROOT+'/_fit.html')
