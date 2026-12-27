# The host of a race over the network on the real page: the QR code, bots, only watching, then riding himself. python k2/hostpage.py [phone] . phone: a sharp upright screen as on Android. Needs the room server (npx wrangler dev, in room/) and k2/serve.py. AT: where the page is. OUT: where the pictures go
import sys,os,re
from playwright.sync_api import sync_playwright
O=os.environ.get('OUT','.');U=os.environ.get('AT','http://localhost:8011');PH='phone' in sys.argv;bad=[];n=O+('/p_' if PH else '/d_')
def disk(r):   # AT: the program comes from there, the pictures from here
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site',r.request.url.split('?')[0].split('/',3)[3]);r.fulfill(path=f) if os.path.isfile(f) else r.continue_()
with sync_playwright() as p:
    br=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);c=br.new_context(**(dict(viewport={'width':412,'height':915},device_scale_factor=3,has_touch=True,is_mobile=True) if PH else dict(viewport={'width':1280,'height':720})))
    if 'AT' in os.environ:c.route(re.compile(r'/assets[^/]*/'),disk)
    g=c.new_page();g.on('pageerror',lambda e:bad.append(str(e)));g.on('console',lambda m:m.type=='error' and '404' not in m.text and bad.append(m.text[:300]))
    pic=lambda k:g.screenshot(path=n+k+'.png');J="JSON.stringify(RIDE.race.all.map(q=>[q.nr,Math.round(q.way),q.falls,q.end?1:0]))"
    g.goto(U);g.wait_for_selector('#s_next',timeout=60000);g.click('#s_next');g.click('#s_net');g.wait_for_selector('#meet',timeout=15000)
    press=lambda row,t:g.locator(row).get_by_text(t,exact=True).click()
    try:
        g.wait_for_function('window.RIDE&&RIDE.party.share>=1',timeout=90000);pic('0')
        if g.locator('.m_qr').count():
            g.click('.m_qr');pic('qr');g.click('.m_qr');press('[aria-label="Bots"]','3');press('[aria-label="Players here"]','Watch');g.wait_for_timeout(500);pic('1')
        g.click('.m_big');g.wait_for_function('RIDE.race.T>8',timeout=20000);pic('2');print('size',g.evaluate('RIDE.scale'),g.evaluate(J),'watching',g.evaluate('RIDE.race.watching'))
        if g.evaluate('!!RIDE.race.watching'):
            who="document.querySelector('.d_watch b').textContent";a=g.evaluate(who);g.click('.d_watch button:last-child');g.wait_for_timeout(700);pic('3');print('from',a,'to',g.evaluate(who));g.wait_for_function('RIDE.race.T>16');pic('4')
            g.evaluate("(async()=>{const W=await import('./world.js');RIDE.race.here.forEach((q,i)=>{if(q.crash)RIDE.race.up(q);q.s=q.ps=W.FINISH-60-90*i})})()");g.wait_for_function('RIDE.over>1',timeout=45000);pic('5');print('end',g.evaluate(J))
            if not PH:press('[aria-label="Bots"]','2')
            g.wait_for_timeout(300);g.click('.m_big');g.wait_for_function('RIDE.party.n===2&&RIDE.race.T>3',timeout=20000);pic('6');print('second',g.evaluate(J))
            g.reload();g.wait_for_function("window.RIDE&&RIDE.party.share>=1",timeout=90000);g.wait_for_timeout(1500);print('loaded again:',g.inner_text('.m_say'),g.evaluate('JSON.stringify(RIDE.party.riders.map(r=>r.name))'));press('[aria-label="Players here"]','1');g.wait_for_timeout(400)
            g.wait_for_function("!document.querySelector('.m_big').disabled",timeout=15000);g.click('.m_big');g.wait_for_function('RIDE.party.at>5',timeout=20000);pic('7');print('rides himself',g.evaluate(J),'watching',g.evaluate('RIDE.race.watching'))
    except Exception as e:pic('x');print(str(e)[:300])
    print('errors',bad[:4],g.evaluate('window.GPUERR'));br.close()
