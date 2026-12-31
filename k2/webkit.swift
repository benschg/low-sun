// The game in WebKit, the engine of Safari and of every browser on an iPhone, for the tests in Chromium say nothing about it. Build: swiftc -O k2/webkit.swift -o /tmp/webkit. Then: webkit <address> <at most so many seconds> <picture.png> <width> <height> [three digits] [script]
// It prints what the shader compiler says, how long each program takes, what makes the page wait for the card (BLOCKED) and how it ends. The digits change every shader a little, so that all are made anew as for somebody who comes for the first time: without them they come from the cache of the system and nothing is tested. Script: runs in the page after 5 s. &touch=1 in the address makes it look like a phone, &break=1 breaks a shader on purpose. It goes on for 24 s after the start of a ride, and does so behind other windows too
// The server must bear many connections at once (k2/serve.py does)
import Cocoa
import WebKit
// wk <address> <seconds> <out.png> <w> <h>: opens a page in WebKit, prints console, errors, shader messages
let a=CommandLine.arguments
class H:NSObject,WKScriptMessageHandler,WKNavigationDelegate{
  func userContentController(_ c:WKUserContentController,didReceive m:WKScriptMessage){print(m.body);fflush(stdout)}
  func webView(_ w:WKWebView,didFail n:WKNavigation!,withError e:Error){print("FAIL",e)}
  func webView(_ w:WKWebView,didFailProvisionalNavigation n:WKNavigation!,withError e:Error){print("FAIL",e)}
  func webViewWebContentProcessDidTerminate(_ w:WKWebView){print("WEB PROCESS DIED")}
}
let js="""
if(location.search.includes('touch=1')){const mm=window.matchMedia.bind(window);window.matchMedia=q=>{const m=mm(q);if(/coarse|hover: ?none/.test(q))return{matches:!/fine/.test(q),media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}};return m};for(const[k,v]of[['width',393],['height',852],['availWidth',393],['availHeight',852]])Object.defineProperty(screen,k,{get:()=>v});Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5})}
(()=>{const T=performance.now(),P=(...x)=>webkit.messageHandlers.log.postMessage(((performance.now()-T)/1e3).toFixed(1)+' '+x.map(v=>v&&v.message?v.message+' @ '+(v.stack||'').slice(0,700):typeof v==='object'?JSON.stringify(v):String(v)).join(' ').slice(0,3000));
for(const k of['error','warn'])console[k]=(...x)=>P(k,...x);
const st=Uint8Array.prototype.set;Uint8Array.prototype.set=function(a,b){try{return st.call(this,a,b)}catch(e){P('set failed: room',this.length,'wanted',a.length,'at',b||0,new Error('x').stack.slice(0,500));throw e}};addEventListener('error',e=>P('pageerror',e.message,e.filename,e.lineno));addEventListener('unhandledrejection',e=>P('rejection',e.reason));
if(!navigator.gpu){P('NO WEBGPU');return}
P('gpu there',navigator.userAgent);
const D=GPUDevice.prototype,o=D.createShaderModule;D.createShaderModule=function(d){const m=o.call(this,d);m.getCompilationInfo().then(i=>{const L=d.code.split('\\n');P('module',d.label||'?',d.code.length,'messages',i.messages.length);for(const q of i.messages.slice(0,12))P('  ',q.type,q.lineNum+':'+q.linePos,q.message,'|',(L[q.lineNum-1]||'').slice(Math.max(0,q.linePos-120),q.linePos+160))},e=>P('info failed',e));return m};
const M={tex:0,buf:0,nt:0,nb:0,big:0},bpp={rgba8unorm:4,'rgba8unorm-srgb':4,rgba16float:8,rg11b10ufloat:4,depth32float:4,rg16float:4,r8unorm:1,rg8unorm:2,bgra8unorm:4,r32float:4,r16float:2};window.MEM=M;
const ct=D.createTexture;D.createTexture=function(d){const z=d.size,w=z.width??z[0],h=z.height??z[1]??1,l=z.depthOrArrayLayers??z[2]??1;let b=0;for(let i=0;i<(d.mipLevelCount||1);i++)b+=Math.max(1,w>>i)*Math.max(1,h>>i)*l*(bpp[d.format]||4);M.tex+=b;M.nt++;if(b>30e6)P('texture',w,h,l,d.format,(b/1e6).toFixed(0)+' MB, sum '+(M.tex/1e6).toFixed(0));return ct.call(this,d)};
const cb=D.createBuffer;D.createBuffer=function(d){M.buf+=d.size;M.nb++;const b=cb.call(this,d);if(d.mappedAtCreation){const g=b.getMappedRange.bind(b);b.getMappedRange=(...x)=>{const r=g(...x);if(r.byteLength<d.size)P('EMPTY BUFFER',d.size,'got',r.byteLength,JSON.stringify(M));return r}}if(d.size>30e6)P('buffer',(d.size/1e6).toFixed(0)+' MB, sum '+(M.buf/1e6).toFixed(0));return b};
const rd=GPUAdapter.prototype.requestDevice;GPUAdapter.prototype.requestDevice=async function(d){const v=await rd.call(this,d);P('device, maxBufferSize',v.limits.maxBufferSize);v.lost.then(i=>P('DEVICE LOST',i.reason,i.message,JSON.stringify(M)));v.addEventListener('uncapturederror',e=>P('UNCAPTURED',e.error.constructor.name,e.error.message,JSON.stringify(M)));return v};
for(const n of['createBuffer','createTexture','createShaderModule','createBindGroup','createRenderPipelineAsync','createComputePipelineAsync','createRenderPipeline']){const f=D[n];D[n]=function(d){const t=performance.now(),r=f.call(this,d),e=performance.now()-t;if(e>400)P('BLOCKED',n,(e/1e3).toFixed(1)+' s',d.label||d.size||'');return r}}
{const q=GPUBuffer.prototype,f=q.getMappedRange;q.getMappedRange=function(...x){const t=performance.now(),r=f.apply(this,x),e=performance.now()-t;if(e>400)P('BLOCKED getMappedRange',(e/1e3).toFixed(1)+' s, got',r.byteLength);return r}}
let np=0,open=0,t0=0;if(location.search.includes('break=1')){const f=D.createShaderModule;D.createShaderModule=function(d){return f.call(this,d.label==='post'?{...d,code:d.code+'\\nfn oops()->f32{return vec2f(1.);}'}:d)}}
const bust=BUST;if(bust){const f=D.createShaderModule;D.createShaderModule=function(d){return f.call(this,{...d,code:d.code.replace(/([^\\w.])(\\d*\\.\\d{2,3})(?=[^\\w.])/g,(m,a,b)=>a+b+'00'+bust)})}}
for(const n of['createRenderPipelineAsync','createComputePipelineAsync']){const f=D[n];D[n]=function(d){np++;open++;t0=t0||performance.now();const p=f.call(this,d),t=performance.now(),e=(d.vertex||d.compute).entryPoint+'+'+(d.fragment?d.fragment.entryPoint:'');p.finally(()=>{open--;const x=performance.now()-t;if(x>1500||!open)P('pipeline',e,'after',(x/1e3).toFixed(1)+' s, open',open,'of',np)}).catch(()=>{});return p}}
for(const n of['createRenderPipelineAsync','createComputePipelineAsync']){const f=D[n];D[n]=function(d){const p=f.call(this,d);p.catch(e=>P(n,'REJECTED',(d.vertex||d.compute).entryPoint,d.fragment&&d.fragment.entryPoint,e.message));return p}}
})()
"""
let src=js.replacingOccurrences(of:"BUST",with:a.count>6 ? "'"+a[6]+"'" : "''")
let app=NSApplication.shared;app.setActivationPolicy(.accessory)
let c=WKWebViewConfiguration(),h=H();c.userContentController.add(h,name:"log")
c.userContentController.addUserScript(WKUserScript(source:src,injectionTime:.atDocumentStart,forMainFrameOnly:false))
c.websiteDataStore = .nonPersistent()
let f=NSRect(x:40,y:40,width:Double(a[4])!,height:Double(a[5])!)
let w=WKWebView(frame:f,configuration:c);w.navigationDelegate=h;w.perform(NSSelectorFromString("_setWindowOcclusionDetectionEnabled:"),with:nil)
let win=NSWindow(contentRect:f,styleMask:[.titled],backing:.buffered,defer:false);win.title="Low Sun WebKit test";win.contentView=w;win.orderFrontRegardless()
w.load(URLRequest(url:URL(string:a[1])!))
func finish(){
  w.evaluateJavaScript("JSON.stringify({err:window.GPUERR,ride:!!window.RIDE,s:window.RIDE&&RIDE.g?RIDE.g.s:null,msg:document.querySelector('#msg')?.innerText})"){r,e in print("STATE",r ?? "",e ?? "")
    w.takeSnapshot(with:nil){i,e in if let i=i,let t=i.tiffRepresentation,let b=NSBitmapImageRep(data:t),let p=b.representation(using:.png,properties:[:]){try? p.write(to:URL(fileURLWithPath:a[3]))}else{print("no picture",e ?? "")};exit(0)}}}
if a.count>7{DispatchQueue.main.asyncAfter(deadline:.now()+5){w.evaluateJavaScript(a[7]){_,e in if let e=e{print("SCRIPT",e)}}}}
let end=Date().addingTimeInterval(Double(a[2])!);var done=false
Timer.scheduledTimer(withTimeInterval:1,repeats:true){_ in if done{return}
  if Date()>end{done=true;finish();return}
  w.evaluateJavaScript("!!(window.GPUERR||window.RIDE||document.querySelector('#msg.bad:not([hidden])'))"){r,_ in if (r as? Bool)==true && !done{done=true;DispatchQueue.main.asyncAfter(deadline:.now()+24){finish()}}}}
app.run()
