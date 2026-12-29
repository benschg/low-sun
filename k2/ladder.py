# effects that come and go with the speed, in the real page: ladder.py [phone=1] [road=kueblis] [out=/tmp/ladder]
# holds every picture up and sees the rungs go down, lets go and sees them come back, takes a picture on the first and the last rung, chooses 30, 60, 120 and off in the pause, and says what does not do what it should
import sys,os,threading,tempfile,time
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);phone=A.get('phone')=='1';out=A.get('out','/tmp/ladder');road=A.get('road','kueblis')
s=serve.server(0,os.path.join(tempfile.mkdtemp(),'t.db'));threading.Thread(target=s.serve_forever,daemon=True).start();bad=[]
def ok(what,yes,more=''):
    print('  right' if yes else '  WRONG',what,more)
    if not yes:bad.append(what)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    c=b.new_context(**(dict(viewport={'width':844,'height':390},device_scale_factor=3,has_touch=True,is_mobile=True) if phone else dict(viewport={'width':1280,'height':720})));g=c.new_page();J=g.evaluate
    g.on('pageerror',lambda e:bad.append('! '+str(e)[:300]));g.on('console',lambda m:bad.append('> '+m.text[:300]) if m.type=='error' and '404' not in m.text else None)
    g.goto(f'http://localhost:{s.server_port}/?run={road}&warm=0&aim=60');g.wait_for_function('window.RIDE||window.GPUERR',timeout=60000);g.wait_for_timeout(4000)
    L=lambda:J('RIDE.level');last=5 if phone else 6
    J("()=>{window.HOLD=0;const f=()=>{const t=performance.now();while(performance.now()-t<HOLD);requestAnimationFrame(f)};f()}")
    J('RIDE.wish(60)');J('RIDE.rung(0)');g.wait_for_timeout(1200);J('window.HOLD=24;0');t=time.time();seen=[0]
    while time.time()-t<22:
        l,r=J('[RIDE.level,RIDE.rate]')
        if r!=60:break
        if l!=seen[-1]:seen.append(l)
        g.wait_for_timeout(60)
    ok('too slow for 60: one rung after the other, to the last',seen==list(range(last+1)),seen);ok('then 30, with more in the picture again',J('RIDE.rate')==30 and L()<last,(J('RIDE.rate'),L()))
    J('window.HOLD=0;0');J('RIDE.wish(30)');J(f'RIDE.rung({last})');g.wait_for_timeout(1500);g.screenshot(path=out+'_last.png');t=time.time();seen=[last]
    while time.time()-t<20:
        if L()!=seen[-1]:seen.append(L())
        g.wait_for_timeout(100)
    ok('room to spare: up again, one at a time',len(seen)>2 and seen==list(range(last,seen[-1]-1,-1)),seen)
    J('RIDE.rung(2)');g.wait_for_timeout(2500);g.screenshot(path=out+'_mid.png')
    J('RIDE.wish(0)');g.wait_for_timeout(1500);l=L();J('window.HOLD=40;0');g.wait_for_timeout(3500);ok('off: nothing changes',L()==l==(1 if phone else 0),L());J('window.HOLD=0;0');g.wait_for_timeout(1500);g.screenshot(path=out+'_off.png')
    g.keyboard.press('p');g.wait_for_timeout(300);g.screenshot(path=out+'_pause.png')
    g.click('#h_opt')
    for n in(30,60,120,0):
        g.click(f'.sheet [data-key=aim] button[value="{n}"]');q=J('[RIDE.aim,RIDE.rate,localStorage.getItem("low-sun-fps"),document.querySelector(".sheet [data-key=aim] [aria-checked=true]").value]');ok(f'chosen: {n or "off"}',q[0]==n and q[2]==str(n)==q[3] and (q[1]==n or n in(0,120)),q)
    m=lambda:J("(e=>e.hidden?'':e.textContent)(document.getElementById('rate'))");ok('no counter until it is asked for',m()=='',m());g.click('.sheet [data-key=fps] button:nth-child(1)');g.wait_for_timeout(900);g.screenshot(path=out+'_show.png')
    ok('the counter',' fps' in m() and J('localStorage.getItem("low-sun-show-fps")')=='1',m())
    ok('the pause goes on',J("!document.getElementById('hold').hidden"));g.click('.sh_done');g.keyboard.press('q');ok('Q: the next one',J('RIDE.aim')==30 and J("!document.getElementById('hold').hidden"))
    phone and g.click('#h_go')
    if not phone:g.keyboard.press('r')
    g.wait_for_timeout(3000);ok('it counts while one rides',5<float(m().split()[0])<=125,m());g.screenshot(path=out+'_count.png')
    ok('graphics card',not J('window.GPUERR'),J('window.GPUERR'));[print('  ',x) for x in bad];b.close()
sys.exit(bool(bad))
