# The real page in a race over the network, on this computer (ASK='?rooms=home': through the rooms online): python k2/onlinepage.py [bots] [riders at each] [players here] [seconds]. Needs the room server (npx wrangler dev, in room/) and k2/serve.py. PORT: where the page is (8011). OUT: where the pictures go. ROAD: which road, short rides too (kueblis)
import sys,os,time,subprocess,re
from playwright.sync_api import sync_playwright
bots,each,here,secs=[int(x) for x in(sys.argv[1:]+['3','1','1','20'][len(sys.argv)-1:])];O=os.environ.get('OUT','.');PORT=os.environ.get('PORT','8011');ROAD=os.environ.get('ROAD','kueblis');W,H=[int(x) for x in os.environ.get('SIZE','1280x720').split('x')];b=None
with sync_playwright() as p:
    br=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);c=br.new_context(viewport={'width':W,'height':H},has_touch=bool(os.environ.get('TOUCH')),is_mobile=bool(os.environ.get('TOUCH')));c.add_init_script(f"localStorage.setItem('low-sun-players','{here}');localStorage.setItem('low-sun-names','[\"Me\",\"Two\",\"Three\",\"Four\"]');localStorage.setItem('low-sun-road','\"{ROAD}\"')")
    g=c.new_page();bad=[];g.on('pageerror',lambda e:bad.append(str(e)));g.on('response',lambda r:r.status>399 and bad.append(f'{r.status} {r.url}'));g.on('console',lambda m:m.type in('error','warning') and bad.append(m.text[:300]))
    t0=time.time();g.goto(f'http://localhost:{PORT}/'+os.environ.get('ASK',''));g.wait_for_selector('#s_next',timeout=60000);g.click('#s_next');g.click('#s_net');g.wait_for_selector('#meet',timeout=15000);code=re.search('race=([A-Z0-9]{6})',g.url)[1];print('room',code,f'{time.time()-t0:.1f} s')
    if bots:b=subprocess.Popen(['node','k2/bots.mjs',code,str(bots),str(each)]+([re.search("HOME='([^']+)",open('site/net.js').read())[1]] if 'rooms=home' in os.environ.get('ASK','') else ['ws://localhost:8787'])+[ROAD],stdout=open(O+'/bots.txt','w'),stderr=subprocess.STDOUT)
    try:
        time.sleep(2);g.screenshot(path=O+'/lobby1.png');g.wait_for_function('window.RIDE&&RIDE.party.share>=1',timeout=120000);print(f'loaded {time.time()-t0:.1f} s');time.sleep(.5);g.screenshot(path=O+'/lobby2.png');g.click('.m_big');g.wait_for_function('RIDE.party.at>-1.9',timeout=15000);g.screenshot(path=O+'/count.png')
        g.evaluate("window.auto=(await_=>{})");g.evaluate("""async()=>{const G=await import('./game.js');for(const p of RIDE.P){const f=()=>{const a=G.autopilot(p.q);p.steer=a.steer;p.x=a.steer;p.slide=a.slide;p.tuck=a.tuck};window['drive'+p.i]=f}const o=RIDE.race.step.bind(RIDE.race);RIDE.race.step=(h,...i)=>o(h,...RIDE.P.map((p,k)=>{const a=G.autopilot(p.q);return{...i[k],steer:a.steer,x:a.steer,slide:a.slide,tuck:a.tuck}}))}""")
        for t in[2,6,12,20,35,60]:
            if t>secs:break
            g.wait_for_function(f'RIDE.race.T>{t}',timeout=60000);g.screenshot(path=f'{O}/ride{t}.png')
        g.keyboard.press('f');time.sleep(1);print(g.evaluate("document.getElementById('fps').textContent"));print(g.evaluate("JSON.stringify({s:RIDE.race.all.map(q=>[q.nr,Math.round(q.way),q.falls]),T:RIDE.race.T,at:RIDE.party.at,driving:RIDE.race.driving,cars:RIDE.race.traffic.list.length,gpu:GAME.stats.gpu})"))
        # the end: everybody is put right before the line
        if os.environ.get('END'):
            g.evaluate("(async()=>{const W=await import('./world.js');for(const q of RIDE.race.here){if(q.crash)RIDE.race.up(q);q.s=W.FINISH-60;q.ps=q.s}})()");time.sleep(9);g.screenshot(path=O+'/end1.png');g.wait_for_function('RIDE.over>1',timeout=30000);time.sleep(1);g.screenshot(path=O+'/end2.png');g.click('.m_big');g.wait_for_function('RIDE.party.n===2&&RIDE.race.T>3',timeout=20000);g.screenshot(path=O+'/next.png');print('second race',g.evaluate('RIDE.race.all.map(q=>q.nr+" "+Math.round(q.way)).join()'))
        # somebody else opens the link
        if os.environ.get('SECOND'):
            c2=br.new_context(viewport={'width':W,'height':H});h=c2.new_page();h.on('pageerror',lambda e:bad.append('2: '+str(e)));h.goto(g.url);h.wait_for_function("document.querySelector('#meet')||document.querySelector('.m_no')",timeout=20000);time.sleep(1);h.screenshot(path=O+'/late1.png');h.wait_for_function('window.RIDE&&RIDE.party.share>=1',timeout=90000);h.screenshot(path=O+'/late2.png')
    finally:
        if b:b.terminate()
        print('errors',bad[:6],g.evaluate('window.GPUERR'));br.close()
