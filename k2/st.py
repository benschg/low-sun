# both pages of the start screen, every mountain and road, in summer and, where a mountain has that, in winter, on a desktop and a phone: st.py q=roads=all
# sizes=desk,phone,side (a phone on its side),tablet or any 1100x700. touch=1: with fingers. only=1,2: just these mountains. season=winter: only what lies in snow. a picture goes to (out=folder) st_<size>_<mountain>[w][_<ride>].png, w in winter
from man import *
NAMED={'desk':(1440,810),'phone':(390,844),'side':(844,390),'tablet':(820,1180)};only=[int(x) for x in args.get('only','').split(',') if x]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for n in args.get('sizes','desk,phone').split(','):
        w,hh=NAMED.get(n) or map(int,n.split('x'));touch=dict(has_touch=True,is_mobile=True) if args.get('touch') else {};g=b.new_page(viewport={'width':w,'height':hh},**touch);g.on('pageerror',lambda e:print('!',str(e)[:500]))
        # both pages of the start screen: every mountain, and every road on its model. q=roads=all also shows the roads that are still being built
        g.goto(f"http://127.0.0.1:{srv.server_port}/index.html?{args.get('q','')}");g.wait_for_selector('#s_next',state='visible',timeout=60000);g.wait_for_timeout(1500);M=g.query_selector_all('#s_side button')
        def see(t,wait):
            print(n,g.inner_text('#s_name'),t[-1]=='w' and 'in winter' or '',g.inner_text('#s_sums').split('\n'));g.wait_for_timeout(wait);g.screenshot(path=f'{args.get("out",".")}/st_{n}_{t}.png');g.click('#s_next');g.wait_for_timeout(2500)
            for k in range(g.locator('#p_list button').count()):g.locator('#p_list button').nth(k).click();g.wait_for_timeout(1500);print('  ',g.inner_text('#p_list [aria-checked=true]').split('\n'),g.inner_text('#p_note'));g.screenshot(path=f'{args.get("out",".")}/st_{n}_{t}_{k}.png')
            g.click('#p_back');g.wait_for_timeout(600)
        for i in range(len(M)):
            if only and i not in only:continue
            M[i].click();g.wait_for_timeout(1000)
            if args.get('season')!='winter':see(f'{i}',0)
            if g.is_visible('#s_when'):g.click('#s_when button:nth-child(2)');see(f'{i}w',900);g.click('#s_when button:nth-child(1)')
        g.close()
    b.close()
