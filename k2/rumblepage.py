# what a gamepad is told on the real page: rumblepage.py [n=1] [run=kueblis] [out=/tmp/x]. a made-up pad for each player rides by itself: rolls, slides, runs off the road, is held. prints the shakes of each stretch. with n=2 both pads are asked, and only the first one slides
import sys,threading
args=dict(a.split('=',1) for a in sys.argv[1:]);sys.argv=sys.argv[:1];N=int(args.get('n','1'));out=args.get('out','/tmp/rumble');import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
from playwright.sync_api import sync_playwright
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start();bad=[]
PADS='''window.SAID=[];window.PADS=Array.from({length:%d},(_,i)=>({id:"Xbox",index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect(k,o){SAID.push([i,performance.now(),o.strongMagnitude,o.weakMagnitude,k]);return Promise.resolve('complete')},reset(){SAID.push([i,performance.now(),0,0,'reset']);return Promise.resolve('complete')}}}));navigator.getGamepads=()=>window.PADS;window.hold=(i,b,on)=>{PADS[i].buttons[b]={pressed:on,value:+on}}'''%N
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1280,'height':720});g.add_init_script(PADS)
    g.on('pageerror',lambda e:bad.append((e.stack or str(e))[:500]));g.on('console',lambda m:bad.append(m.text[:300]) if m.type=='error' and '404' not in m.text else None)
    g.goto(f'http://localhost:{s.server_port}/?run={args.get("run","kueblis")}'+(f'&players={N}' if N>1 else ''));g.wait_for_function('window.RIDE||window.GPUERR',timeout=120000);g.wait_for_timeout(3500)
    me='(RIDE.g||RIDE.race.all[0])'
    def part(name,ms):
        g.evaluate('SAID.length=0');g.wait_for_timeout(ms);l=g.evaluate('SAID');at=g.evaluate(f'[{me}.s|0,{me}.v.toFixed(1),{me}.slideW.toFixed(2),{me}.crash.toFixed(1)].join(" ")')
        for i in range(N):
            q=[x for x in l if x[0]==i];print(f'{name:16} pad {i+1}: {len(q):3} times  heavy at most {max([x[2] for x in q],default=0):.2f}  light at most {max([x[3] for x in q],default=0):.2f}  last {[round(v,2) for v in q[-1][2:4]] if q else "-"}   s v slide crash: {at}')
    part('nobody rides',1200) if N==1 else None
    g.evaluate('hold(0,0,true)');g.wait_for_timeout(200);g.evaluate('hold(0,0,false)');g.wait_for_timeout(1500)
    put=lambda s,v:g.evaluate(f'()=>{{for(const q of RIDE.race?RIDE.race.all:[RIDE.g]){{q.reset({s}+(q.no||0)*-8,{v},(q.no||0)?-.5:.5);q.mine=true;q.time=20}}}}')
    put(args.get('at','6510'),14);part('rolling',1200)
    put(args.get('at','6510'),18);g.evaluate('hold(0,0,true)');part('slide',1000);g.evaluate('hold(0,0,false)')
    put(args.get('at','6510'),18);g.evaluate('PADS[0].axes[0]=1');part('off the road',2500);g.screenshot(path=out+'.png');g.evaluate('PADS[0].axes[0]=0')
    g.evaluate('hold(0,9,true)');g.wait_for_timeout(150);g.evaluate('hold(0,9,false)');part('held',1000)
    print('gpu',g.evaluate('window.GPUERR'),'errors',bad);b.close()
