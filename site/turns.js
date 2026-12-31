// Safari, and with it every browser on an iPhone (WebKit): there the programs for the graphics card are made one after the other in the very place that does all other work for the card too. Whoever then waits for an answer from it, as one does for a buffer that is to be filled at once (mappedAtCreation), waits for all programs asked for before. After 15 s WebKit gives up, and from then on nothing the page has on the card is valid ("Vertex module is not valid", "Range consisting of offset and length are out of bounds"). Whoever comes for the first time has some fifty programs to make, up to several seconds each.
// And no picture is drawn while a program is made: a ride that began before all were there stood still for 25 of its first 31 s. So there a ride waits for all of them (late in programs.js, made in beings.js), only one program is asked for at a time, for the whole page (the ride and the mirror of the wardrobe have a device each, but share that place), and buffers are filled without waiting. Elsewhere all stays as it is: other browsers make several programs at once
export const WEBKIT=/^Apple/.test(globalThis.navigator?.vendor||'');
// how many programs have been asked for so far, and how many of them are there
export const turns={asked:0,done:0};
let last=Promise.resolve();
export const inTurn=D=>{if(WEBKIT)for(const k of['createRenderPipelineAsync','createComputePipelineAsync']){const make=D[k].bind(D);D[k]=d=>{turns.asked++;const p=last.then(()=>make(d)),end=()=>{turns.done++};last=Promise.race([p.then(end,end),D.lost]);return p}}return D};   // a card that is lost holds up nobody
// a buffer with this in it
export const filled=(D,a,usage)=>{const n=Math.ceil(a.byteLength/4)*4,u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
  if(WEBKIT){const b=D.createBuffer({size:n,usage:usage|GPUBufferUsage.COPY_DST});let v=u;if(n!==u.length){v=new Uint8Array(n);v.set(u)}if(n)D.queue.writeBuffer(b,0,v);return b}
  const b=D.createBuffer({size:n,usage:usage|GPUBufferUsage.COPY_DST,mappedAtCreation:true});new Uint8Array(b.getMappedRange()).set(u);b.unmap();return b};
// what a shader did not like, for the message on the screen: the browser only says that the module is not valid
export const wrong=async(m,label)=>{const l=(await m.getCompilationInfo?.().catch(()=>null))?.messages.filter(q=>q.type==='error')||[];return l.length?`${label}: `+l.slice(0,3).map(q=>`${q.lineNum}:${q.linePos} ${q.message}`).join('\n'):''};
// which browser it was, in a few words
export const browser=()=>(navigator.userAgent.match(/iPhone OS [\d_]+|iPad|Android [\d.]+/)?.[0].replace(/_/g,'.')||'')+' '+(navigator.userAgent.match(/(Chrome|CriOS|Version|Firefox|FxiOS)\/[\d.]+/)?.[0]||'');
