# is what lies on the roads in winter the same for the ride and for the picture? surface() and lane() of site/snow.js at 1000 places of each road, once in JavaScript and once on the graphics card (WGSL there), read back and compared. and the clods on the bank beside them: clods() of site/bank.js, from which the net has its shape and the picture its shading. to be run whenever one of the two is changed
# snow.py [run=heusnow,preda] [n=1000]
import sys,os,http.server,threading,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a)
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
TEST="""async([run,n])=>{const S=await import('./snow.js'),{SNOW_AT}=await import('./season.js'),R=(await import(`./run-${run}.js`)).default,T=R.TABLE,D=await(await navigator.gpu.requestAdapter()).requestDevice(),BU=GPUBufferUsage;let bad='';D.addEventListener('uncapturederror',e=>bad+=e.error.message+' ');
 let dice=4711;const some=()=>(dice=dice*16807%2147483647)/2147483647,[a,b]=[R.START[0],R.STOP],P=new Float32Array(n*2);for(let i=0;i<n;i++){const s=Math.fround(a+some()*(b-a));P[i*2]=s;P[i*2+1]=(some()*2-1)*(R.HALF(s)+.1)}
 const buf=(d,u)=>{const q=D.createBuffer({size:d.byteLength,usage:u|BU.COPY_DST});D.queue.writeBuffer(q,0,d);return q},out=D.createBuffer({size:n*32,usage:BU.STORAGE|BU.COPY_SRC}),back=D.createBuffer({size:n*32,usage:BU.MAP_READ|BU.COPY_DST}),
 m=D.createShaderModule({code:S.WGSL+`@group(0) @binding(0) var<storage,read> P:array<vec2f>;@group(0) @binding(1) var<storage,read_write> O:array<vec4f>;@compute @workgroup_size(1) fn main(@builtin(global_invocation_id) g:vec3u){let p=P[g.x];let w=lane(p.x);O[g.x*2u]=surface(p.x,p.y,w,vec2f(0.));O[g.x*2u+1u]=vec4f(w,PRESSED,0.,0.);}`}),p=D.createComputePipeline({layout:'auto',compute:{module:m}}),
 e=D.createCommandEncoder(),k=e.beginComputePass();k.setPipeline(p);k.setBindGroup(0,D.createBindGroup({layout:p.getBindGroupLayout(0),entries:[[0,buf(P,BU.STORAGE)],[1,out],[SNOW_AT,buf(T.data,BU.STORAGE)]].map(([binding,buffer])=>({binding,resource:{buffer}}))}));k.dispatchWorkgroups(n);k.end();e.copyBufferToBuffer(out,0,back,0,n*32);D.queue.submit([e.finish()]);await back.mapAsync(GPUMapMode.READ);
 const O=new Float32Array(back.getMappedRange()),far=[0,0,0,0,0,0],at=[0,0,0,0,0,0],seen=[0,0,0,0];for(let i=0;i<n;i++){const s=P[i*2],u=P[i*2+1],w=R.HALF(s),q=S.surface(T.rows,T.from,s,u,w),l=[q.ice,q.snow,q.grit,q.clear,w,q.pack],g=[...O.subarray(i*8,i*8+6)];l.forEach((x,j)=>{const d=Math.abs(x-g[j]);if(!(d<=far[j])){far[j]=d;at[j]=[s,u]}if(j<4&&x>.5)seen[j]++})}return{far,at,seen,bad}}"""
# the clods: at places as far from the middle of the world as the roads go, as thick as anywhere
CLODS="""async n=>{const S=await import('./bank.js'),D=await(await navigator.gpu.requestAdapter()).requestDevice(),BU=GPUBufferUsage;let bad='';D.addEventListener('uncapturederror',e=>bad+=e.error.message+' ');let dice=815;const some=()=>(dice=dice*16807%2147483647)/2147483647,P=new Float32Array(n*4);for(let i=0;i<n;i++)P.set([(some()*2-1)*6000,(some()*2-1)*6000,some()*2000,some()],i*4);
 const q=D.createBuffer({size:n*16,usage:BU.STORAGE|BU.COPY_DST}),out=D.createBuffer({size:n*4,usage:BU.STORAGE|BU.COPY_SRC}),back=D.createBuffer({size:n*4,usage:BU.MAP_READ|BU.COPY_DST});D.queue.writeBuffer(q,0,P);
 const m=D.createShaderModule({code:S.WGSL+`@group(0) @binding(0) var<storage,read> P:array<vec4f>;@group(0) @binding(1) var<storage,read_write> O:array<f32>;@compute @workgroup_size(1) fn main(@builtin(global_invocation_id) g:vec3u){let p=P[g.x];O[g.x]=clods(p.xyz,p.w,1.,0.,vec3f(0.)).w;}`}),p=D.createComputePipeline({layout:'auto',compute:{module:m}}),
 e=D.createCommandEncoder(),k=e.beginComputePass();k.setPipeline(p);k.setBindGroup(0,D.createBindGroup({layout:p.getBindGroupLayout(0),entries:[q,out].map((buffer,binding)=>({binding,resource:{buffer}}))}));k.dispatchWorkgroups(n);k.end();e.copyBufferToBuffer(out,0,back,0,n*4);D.queue.submit([e.finish()]);await back.mapAsync(GPUMapMode.READ);
 const O=new Float32Array(back.getMappedRange());let far=0,most=0;for(let i=0;i<n;i++){const h=S.clods(P[i*4],P[i*4+1],P[i*4+2],P[i*4+3],1);far=Math.max(far,Math.abs(h-O[i]));most=Math.max(most,h)}return{far,most,bad}}"""
wrong=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.goto(f'http://127.0.0.1:{srv.server_port}/credits.html')
    for r in A.get('run','heusnow,preda').split(','):
        n=int(A.get('n','1000'));o=g.evaluate(TEST,[r,n]);ok=not o['bad'] and max(o['far'])<.01;wrong+=not ok
        print('ok   ' if ok else 'WRONG',r,n,'places. at most off:',', '.join(f'{k} {v:.5f}' for k,v in zip(['ice','snow','grit','clear','width','pack'],o['far'])),'| more than half ice, snow, grit, clear at',o['seen'],o['bad'],'' if ok else o['at'])
    n=int(A.get('n','1000'));o=g.evaluate(CLODS,n);ok=not o['bad'] and o['far']<.005;wrong+=not ok;print('ok   ' if ok else 'WRONG','clods',n,f"places. at most off: {o['far']*1000:.2f} mm, the highest stands out {o['most']*100:.0f} cm",o['bad'])
    b.close()
sys.exit(wrong)
