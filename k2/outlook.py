# what of a world is seen from which stretch of its roads: tells the game what has to be there before a ride begins, and in which order the rest is fetched (schiers/k2/split.mjs). Needs a graphics card. python3 k2/outlook.py <road> <folder> [near=300]
# near: whatever lies nearer than so many metres counts as seen, for it throws shade, and somebody may fall there
import sys,os,json,subprocess,http.server,threading
from playwright.sync_api import sync_playwright
K=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(K);road,out=sys.argv[1:3];A=dict(a.split('=',1) for a in sys.argv[3:]);os.makedirs(out,exist_ok=True)
print(subprocess.run(['node',K+'/outlook.mjs',road,out]+[k+'='+v for k,v in A.items()],capture_output=True,text=True,check=True).stdout.strip(),flush=True)
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def translate_path(s,p):p=p.split('?')[0];return out+p[4:] if p.startswith('/job/') else ROOT+p
    def do_POST(s):
        n=int(s.headers['Content-Length']);name,at=s.path.split('?');f=open(out+'/'+os.path.basename(name),'wb' if at=='0' else 'ab')
        while n:b=s.rfile.read(min(n,1<<22));f.write(b);n-=len(b)
        f.close();s.send_response(200);s.send_header('Content-Length','0');s.end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Hd);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:600],flush=True));g.on('console',lambda m:print('>',m.text[:600],flush=True) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/site/see.js');r=g.evaluate('async q=>(await import("/k2/outlook.js")).look(q)',{'near':float(A.get('near',300)),'size':int(A.get('size',2560))});b.close()
json.dump(r,open(out+'/seen.json','w'));print(f"{r['N']} pieces, {r['seconds']:.0f} s ({r['eyes']:.0f} for the eyes, the rest for the suns), {r['triangles']/1e6:.1f} million triangles from each place",r['bad'][:600])
