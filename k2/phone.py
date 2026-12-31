# the game on a phone, with real (simulated) fingers and a simulated tilt sensor: phone.py [size=844x390] [road=kueblis] [out=/tmp/phone] [steer=buttons|slider|tilt|none] [start=1]
# presses every button, two at once, rolls a thumb from one to the other, pauses, starts over, tilts to both sides, falls, gets up, comes to the end, and says what does not do what it should. steer=none: a phone without the sensor
# start=1: from the start screen by taps, with the whole warm-up
# q="build=heavy": what else stands in the address
import sys,os,threading,tempfile,time
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','844x390').split('x'));out=A.get('out','/tmp/phone');steer=A.get('steer','buttons');first=A.get('start','')=='1';road=A.get('road','kueblis');more='&'+A['q'] if 'q' in A else ''
s=serve.server(0,os.path.join(tempfile.mkdtemp(),'t.db'));threading.Thread(target=s.serve_forever,daemon=True).start();U=f'http://localhost:{s.server_port}/';bad=[];n_=[0]
def ok(what,yes,more=''):
    n_[0]+=1
    if not yes:bad.append(f'{what} {more}');print('  WRONG:',what,more)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=3,has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (Linux; Android 14) Mobile');g=c.new_page();cdp=c.new_cdp_session(g);J=g.evaluate
    g.on('pageerror',lambda e:bad.append('! '+(e.stack or str(e))[:400]));g.on('console',lambda m:bad.append('> '+m.text[:300]) if m.type=='error' and '404' not in m.text else None)
    touch=lambda t,l:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in l]})
    mid=lambda q:J('q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}',q)
    pic=lambda k:g.screenshot(path=f'{out}_{k}.png')
    turn=lambda beta,gamma:cdp.send('DeviceOrientation.setDeviceOrientationOverride',{'alpha':0,'beta':beta,'gamma':gamma})
    G=lambda:J('({x:RIDE.glass.x,slide:RIDE.glass.slide,stand:RIDE.glass.stand,mode:RIDE.glass.mode,own:RIDE.own(),s:RIDE.g.s,v:RIDE.g.v,crash:RIDE.g.crash,tuck:RIDE.g.tuck,mine:!document.querySelector(".g_first:not([hidden])")})')
    if first:
        g.goto(U+'?'+more[1:]);g.wait_for_selector('#s_next',state='visible',timeout=20000);g.wait_for_timeout(1200);pic('start1');g.tap('#s_next');g.wait_for_timeout(1800);pic('start2');g.tap('#s_ride')
    else:g.goto(f'{U}?run={road}&warm=0{more}')
    t=time.time();g.wait_for_function('window.RIDE||window.GPUERR',timeout=50000);g.wait_for_selector('.g_first',state='visible',timeout=30000)
    if first:g.wait_for_function("!document.getElementById('start')",timeout=20000)
    g.wait_for_timeout(500);print(f'{W}x{H} {steer}: riding after {time.time()-t:.0f} s');pic('first')
    ok('the slider is what comes first',J("[...document.querySelectorAll('.g_first [data-m]')].map(b=>b.dataset.m+b.getAttribute('aria-checked')).join()")=='slidertrue,buttonsfalse,tiltfalse');ok('rides by itself until somebody taps',not G()['mine'])
    if steer!='none':turn(0,-60)
    g.tap(f'.g_first [data-m={"tilt" if steer=="none" else steer}]');g.wait_for_timeout(1500 if steer=='none' else 400);q=G();ok('the tap begins the ride',q['mine']);ok('steering',q['mode']==('slider' if steer=='none' else steer),q['mode'])
    if steer=='none':ok('says why',bool(J("document.querySelector('.g_no').textContent")))
    J('RIDE.go(560)');g.wait_for_timeout(150);q=G();ok('tucks by himself',q['own']['tuck'] and not q['own']['slide'],q['own'])
    # nothing lies over anything else, and everything is on the screen
    for l in J('''()=>{const q=['.g_l','.g_r','.g_track','.g_lean svg','.g_stand','.g_slide','.g_jab','.g_pause','#speed','#points','#clock','#map','#by'].map(s=>[s,document.querySelector(s)]).filter(([,e])=>e.offsetParent!==null||getComputedStyle(e).display!=='none').map(([s,e])=>[s,e.getBoundingClientRect()]).filter(([,r])=>r.width),o=[];q.forEach(([a,r],i)=>{if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)o.push(a+' off the screen');q.slice(i+1).forEach(([b,s])=>{if(r.left<s.right&&s.left<r.right&&r.top<s.bottom&&s.top<r.bottom)o.push(a+' over '+b)})});return o.filter(x=>!/g_track.*g_lean|g_lean.*g_track/.test(x))}'''):ok('room',False,l)
    ok('the arrow is on the map',J("()=>{const r=document.querySelector('#map').getBoundingClientRect(),m=new DOMMatrix(getComputedStyle(document.querySelector('#map .me')).transform);return Math.abs(m.e-r.width/2)<1&&m.f>0&&m.f<r.height-8}"));pic('ride')
    if steer in('slider','none'):
        # t: how far the knob is from the middle of the slider at its ends. to(p): there
        x0,y0,t=J("()=>{const r=document.querySelector('.g_track').getBoundingClientRect(),k=document.querySelector('.g_knob').offsetWidth;return[r.left+r.width/2,r.top+r.height/2,(r.width-k)/2]}");told=lambda:J("[+document.querySelector('.g_man').getAttribute('transform').match(/-?[0-9.]+/)[0],+getComputedStyle(document.querySelector('.g_lean')).opacity]");to=lambda p,dx=0,dy=0:(1,x0+dx+p*t,y0+dy)
        ok('nothing is shown while nobody steers',told()[1]==0,told());touch('touchStart',[to(0)]);g.wait_for_timeout(200);g.wait_for_function("getComputedStyle(document.querySelector('.g_lean')).opacity==='1'",timeout=2000);q=G();ok('the thumb in the middle: straight on',q['x']==0 and told()==[0,1],(q['x'],told()))
        for p in(-.25,-.5,-1,.5,1,-1.6,.75):
            touch('touchMove',[to(p)]);g.wait_for_timeout(450);q=G();w=max(-1,min(1,p));w=(abs(w)-.06)/.94*(1 if w>0 else -1);ok(f'slider at {p}',abs(q['x']-w)<.02 and abs(q['own']['steer']-w)<.04 and abs(told()[0]-42*q['x'])<.1 and told()[1]==1,(q['x'],q['own'],told()));pic(f'slider{p}')
            r=J("()=>{const r=document.querySelector('.g_lean').getBoundingClientRect(),k=document.querySelector('.g_knob').getBoundingClientRect();const o=document.querySelector('.g_jab').getBoundingClientRect();return[r.left,innerWidth-r.right,r.top,k.top-r.bottom,Math.max(o.left-r.right,o.top-r.bottom,r.top-o.bottom)]}");ok('the small rider stands above the thumb, on the screen, clear of Punch',min(r)>=0,r);J('RIDE.go(560)')
        S=mid('.g_slide');touch('touchStart',[to(.75),(2,*S)]);g.wait_for_timeout(120);q=G();ok('slider and slide at once',q['x']>.7 and q['own']['slide'],q);pic('both');touch('touchEnd',[(1,*to(.75)[1:])]);touch('touchEnd',[]);g.wait_for_timeout(350);q=G();ok('let go: straight on',q['x']==0 and told()[1]==0,(q,told()));J('RIDE.go(560)')
        # beside it: the slider comes to the thumb
        up=(20,-90);touch('touchStart',[to(0,*up)]);g.wait_for_timeout(150);q=G();ok('beside the slider: straight on',q['x']==0 and told()[1]==1,(q['x'],told()));touch('touchMove',[to(.5,*up)]);g.wait_for_timeout(250);q=G();ok('and from there to the side',abs(q['x']-.468)<.02,q['x']);pic('beside');touch('touchCancel',[]);g.wait_for_timeout(300);ok('and back home',G()['x']==0 and abs(mid('.g_track')[1]-y0)<1,mid('.g_track'));J('RIDE.go(560)')
    elif steer!='tilt':
        L,R=mid('.g_l'),mid('.g_r');touch('touchStart',[(1,*L)]);g.wait_for_timeout(120);q=G();ok('left',q['x']==-1 and q['own']['steer']<-.3,q);touch('touchMove',[(1,*R)]);g.wait_for_timeout(200);q=G();ok('the thumb rolls to the right',q['x']==1 and q['own']['steer']>.3,q);S=mid('.g_slide')
        touch('touchStart',[(1,*R),(2,*S)]);g.wait_for_timeout(120);q=G();ok('right and slide at once',q['x']==1 and q['own']['slide'],q);pic('both');T=mid('.g_stand');touch('touchMove',[(1,*R),(2,*T)]);g.wait_for_timeout(120);q=G();ok('from slide to stand',q['stand'] and not q['slide'] and not q['own']['tuck'],q);touch('touchEnd',[]);g.wait_for_timeout(120);q=G();ok('all let go',q['x']==0 and not q['stand'] and q['own']['tuck'],q)
    else:
        J('RIDE.go(560)')
        # upright phone or lying on its side (turned left, 90): the right end lower is right
        a=J('window.orientation??screen.orientation.angle');flat=(lambda d:turn(35,d)) if a==0 else (lambda d:turn(d,-55) if a==90 else turn(-d,55))
        for d,sign in((25,1),(-25,-1),(0,0)):
            flat(d);g.wait_for_timeout(250);q=G();ok(f'tilted by {d}',abs(q['x']-sign)<.25 if sign else abs(q['x'])<.05,(q['x'],'turned',a))
            if sign:ok(f'he steers, {d}',q['own']['steer']*sign>.4,q['own'])
            J('RIDE.go(560)')
        touch('touchStart',[(1,*mid('.g_stand'))]);g.wait_for_timeout(120);ok('stand',not G()['own']['tuck']);touch('touchEnd',[])
    J('RIDE.go(560)');J("()=>{window.HITS=0;const g=RIDE.g,j=g.jab;g.jab=function(x){HITS++;return j.call(this,x)}}");touch('touchStart',[(3,*mid('.g_jab'))]);g.wait_for_timeout(150);touch('touchEnd',[]);ok('one punch',J('HITS')==1,J('HITS'))
    # the pause, and starting over from it
    g.tap('.g_pause');g.wait_for_timeout(250);s0=G()['s'];g.wait_for_timeout(250);ok('the pause holds him',G()['s']==s0 and J("!document.getElementById('hold').hidden"));pic('pause')
    ok('the pause fits',J("[...document.querySelectorAll('#hold button:not([hidden])')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})"))
    g.tap('#h_go');g.wait_for_timeout(250);ok('goes on',G()['s']>s0);g.tap('.g_pause');g.wait_for_timeout(100);g.tap('#h_again');g.wait_for_timeout(1500);ok('starts over',G()['s']<J("import('./game.js').then(m=>m.START[0])")+175,G()['s'])
    # a fall, and a tap that gets him up
    J('RIDE.go(560);RIDE.g.tumble()');g.wait_for_timeout(1000);ok('he fell',G()['crash']>0);g.touchscreen.tap(W/2,H/2);g.wait_for_timeout(1200);ok('he is up again',not G()['crash'],G()['crash'])
    # the end: a late thumb does not wipe it away, a later tap begins the next ride
    J("async()=>{const W=await import('./world.js');RIDE.g.reset(W.FINISH-12,14,-.4);RIDE.g.mine=true;RIDE.g.time=700}");g.wait_for_function("document.body.classList.contains('over')",timeout=9000);g.touchscreen.tap(W/2,H/3);g.wait_for_timeout(3200);ok('the end stays',J("document.body.classList.contains('over')"));pic('end');g.touchscreen.tap(W/2,H/4);g.wait_for_timeout(1300);ok('a tap: the next ride',not J("document.body.classList.contains('over')"))
    # a phone that is too slow: every picture is held up, and it has to draw less by itself
    g.wait_for_timeout(1200);J("()=>{window.HOLD=true;const f=()=>{const t=performance.now();while(performance.now()-t<55);if(HOLD)requestAnimationFrame(f)};f()}");way=[(J('RIDE.aim'),J('RIDE.rate'),J('RIDE.level'))]
    for _ in range(45):
        g.wait_for_timeout(200);x=(J('RIDE.aim'),J('RIDE.rate'),J('RIDE.level'));way+=[x] if x!=way[-1] else []
    # who aims for 60 gets to the last rung, then goes for 30 and begins anew from the second one
    J('window.HOLD=false');g.wait_for_timeout(600);ok('too slow: it draws less, to the last rung',any(l==5 for *_,l in way),way);pic('least')
    ok('graphics card',not J('window.GPUERR'),J('window.GPUERR'));print(f'  {n_[0]-len(bad)} of {n_[0]} right');[print('  ',x) for x in bad];b.close()
sys.exit(bool(bad))
