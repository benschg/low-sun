# one picture for comparing two versions: ab.py root=/tmp/bak8 out=/tmp/ab_old.png mode=two|one
from man import *
SEED="(()=>{let s=12345;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})()"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page();g.add_init_script(SEED);g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:300]) if m.type=='error' and '404' not in m.text else None)
    two=args.get('mode','two')=='two'
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}&{"two=1&" if two else ""}');g.wait_for_function('window.GAME||window.GPUERR',timeout=400000);print('err',g.evaluate('window.GPUERR'))
    g.evaluate(SEED)
    r=g.evaluate("async([w,h])=>{GAME.setSize(w,h,1,'beside');return GAME.both(.5,2600)}",[W,H]) if two else g.evaluate("GAME.shot(3,8)")
    im=Image.open(io.BytesIO(base64.b64decode(r['url'].split(',')[1]))).convert('RGB');im.save(out);print(r['info']);b.close()
