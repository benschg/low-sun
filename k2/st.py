# both pages of the start screen, every mountain and road, on a desktop and a phone: st.py q=roads=all
from man import *
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for n,(w,hh) in {'desk':(1440,810),'phone':(390,844)}.items():
        g=b.new_page(viewport={'width':w,'height':hh});g.on('pageerror',lambda e:print('!',str(e)[:500]))
        # both pages of the start screen: every mountain, and every road on its model. q=roads=all also shows the roads that are still being built
        g.goto(f"http://127.0.0.1:{srv.server_port}/index.html?{args.get('q','')}");g.wait_for_selector('#s_next',state='visible',timeout=60000);g.wait_for_timeout(1500);M=g.query_selector_all('#s_side button')
        for i in range(len(M)):
            M[i].click();g.wait_for_timeout(1000);print(n,g.inner_text('#s_name'),g.inner_text('#s_sums').split('\n'));g.screenshot(path=f'st_{n}_{i}.png');g.click('#s_next');g.wait_for_timeout(2500)
            for k in range(g.locator('#p_list button').count()):g.locator('#p_list button').nth(k).click();g.wait_for_timeout(1500);print('  ',g.inner_text('#p_list [aria-checked=true]').split('\n'),g.inner_text('#p_note'));g.screenshot(path=f'st_{n}_{i}_{k}.png')
            g.click('#p_back');g.wait_for_timeout(600)
        g.close()
    b.close()
