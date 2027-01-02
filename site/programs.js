// How the ride is drawn: what the programs on the graphics card are given (layouts), their texts, and the programs themselves (programs). To make them is the longest work before a ride, some sixty and up to two seconds each, for whoever comes for the first time or after a change to one of them. After that the browser keeps them.
// So they are asked for as early as can be: a few at a time while somebody is still choosing a road (early in main.js), else while the files of the road are on their way. What has been asked for once is there for everybody who asks for the same: it goes by the texts, not by the names of the roads (Made)
import {COMMON,NORM,WORLD,POST,FX,crowd} from './shaders.js';import {LAKE} from './water.js';import {plain} from './plain.js';import {LITE} from './lite.js';import {inTurn,wrong,WEBKIT} from './turns.js';
import {layout as sheeted} from './pictures.js';import * as OWN from './own.js';import {PS,MS} from './fx.js';import {FLOATS} from './loose.js';import {sign as goes} from './postbus.js';import {ridden} from './skibus.js';import {drawnAs} from './scene.js';import {Beings,met} from './beings.js';import {SNOW_AT} from './season.js';
export const hdrF='rgba16float';
// what has been made on a card: shaders by their text, programs by all that is said of them. one that fails is forgotten, so that whoever needs it gets to hear why
class Made{
  constructor(D){this.D=D;this.clear();this.no=new WeakMap();this.n=0}
  clear(){this.texts=new Map();this.l=new Map()}
  id(o){let i=this.no.get(o);if(!i)this.no.set(o,i=++this.n);return i}
  shader(code,label){let m=this.texts.get(code);if(!m)this.texts.set(code,m=this.D.createShaderModule({code,label}));return m}
  // kind: 'Render' or 'Compute', d: its description, layout: the layouts it is given, where they are ours
  get(kind,{layouts,...d}){const k=kind+layouts?.map(l=>this.id(l))+JSON.stringify(d,(_,v)=>v instanceof GPUShaderModule?this.id(v):v);let p=this.l.get(k);
    if(!p){p=this.D[`create${kind}PipelineAsync`]({layout:layouts?this.D.createPipelineLayout({bindGroupLayouts:layouts}):'auto',...d});p=p.catch(async e=>{const m=d.vertex?.module||d.compute.module;throw new Error(`${e.message} (${[d.vertex?.entryPoint,d.fragment?.entryPoint].filter(Boolean).join(', ')||'compute'})\n${await wrong(m,m.label||'shader')}`.trim())});this.l.set(k,p);p.catch(()=>this.l.get(k)===p&&this.l.delete(k))}return p}}
// the card itself, opened once: by whoever makes a ride ready while somebody is still choosing, or by the ride. if it is lost before that, it is opened anew
let open=null;export const card=()=>open??=(async()=>{
  if(!navigator.gpu)throw new Error('This needs a browser with WebGPU, such as a current Chrome.');
  const ad=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});if(!ad)throw new Error('No graphics adapter found.');
  const ts=ad.features.has('timestamp-query'),r11=ad.features.has('rg11b10ufloat-renderable'),D=await ad.requestDevice({requiredFeatures:[...(ts?['timestamp-query']:[]),...(r11?['rg11b10ufloat-renderable']:[])],requiredLimits:{maxStorageBuffersPerShaderStage:Math.min(10,ad.limits.maxStorageBuffersPerShaderStage),maxTextureArrayLayers:Math.min(1024,ad.limits.maxTextureArrayLayers)}});
  inTurn(D);D.lost.then(()=>open=null);return{ad,D,ts,glowF:r11?'rg11b10ufloat':hdrF,made:new Made(D)}})().catch(e=>{open=null;throw e});
// what the programs are given. pics: whether the rider has pictures on him, levels: levels.js, if there are riders of the plainer kind, snow: whether the road is one in winter
const layouts=(D,pics,levels,snow)=>{const V=GPUShaderStage.VERTEX,FR=GPUShaderStage.FRAGMENT,VF=V|FR,tx=(b,o={})=>({binding:b,visibility:VF,texture:o}),lay=(...l)=>D.createBindGroupLayout({entries:l.flat()}),arr={viewDimension:'2d-array'},dep={sampleType:'depth'},folk=levels?levels.Riders.layout(VF):[],beings=levels?[]:Beings.entries(VF),
    num={binding:0,visibility:VF,buffer:{}},smp=(b,o={})=>({binding:b,visibility:VF,sampler:o}),four=[num,smp(1),smp(2),smp(3,{type:'comparison'})],air=[...four,tx(4),tx(5,arr)],bgl=lay(air,tx(6,dep),tx(7,dep),tx(10),tx(11,dep),[8,9,12,13,15,16,17,18,19].map(i=>tx(i,arr)),folk,beings,snow?[{binding:SNOW_AT,visibility:FR,buffer:{type:'read-only-storage'}}]:[]);
  return{bgl,
    // the passes that only read depth and haze need less of it
    fgl:lay(air,tx(6,dep),tx(7,dep),tx(11,dep)),
    // the water of the lakes (water.js) needs the waves besides
    wgl:lay(air,tx(7,dep),tx(9,arr),tx(11,dep)),
    // and so do the riders of the plainer levels. a device need not offer more than sixteen textures at once
    // the same goes for a full one with pictures on him: he gets the numbers without the pictures of the world, and his own in group 1
    rgl:pics?lay(air,tx(6,dep),tx(7,dep),tx(10),tx(11,dep),tx(17,arr),folk):bgl,cgl:levels&&lay(air,tx(6,dep),tx(7,dep),tx(11,dep),folk),
    // people on foot and animals: without the pictures of the world, with their own (beings.js)
    hgl:levels?null:lay(air,tx(6,dep),tx(7,dep),tx(11,dep),beings),
    sbgl:lay(num),lgl:lay(num,smp(2),tx(18,arr)),rbgl:lay([0,1,2,3,4].map(b=>({binding:b,visibility:V,buffer:{type:'read-only-storage'}})),pics?sheeted(V,FR):[]),
    dgl:lay({binding:0,visibility:FR,texture:dep},[1,2,3].map(binding=>({binding,visibility:FR,texture:{}}))),pbgl:lay(num,smp(1),tx(2),tx(3),tx(4),tx(5,dep),tx(6))}};
// those that take longest are asked for first, then the last of them is done soonest
const LONG=['fsCar','fs','fsTun','fsTerr','fsFar','fsTree','fsRock','fsRoad','fsFall','fsMisc','fsProp','fsLeaf','fsP','fsCone','fsW','fsLake','fsGull','comp'],place=q=>{const i=LONG.indexOf(q.d.fragment?.entryPoint);return i<0?LONG.length:i};
// all of them for one road. c: the card, run: the run file, W: its world.json, M: what his file says of the rider. many: more than two are drawn in full, party: a race over the network, fmt: the format of the canvas, bright: whether it can go brighter than white, lab: cost.js, Q: the address
// nothing is made yet by this. all: what there is to make, in what order, for whoever does it bit by bit. begin: asks for it. ready: when it is there
export const programs=(c,{run,W,M,many,party,fmt,bright,levels,lab,Q})=>{
  const{D,made,glowF}=c,L=(c.lay??=[])[+!!run.SNOW]??=layouts(D,!!M.pictures,levels,run.SNOW),{bgl,fgl,wgl,rgl,sbgl,lgl,rbgl,dgl,pbgl}=L;
  // ---------- the texts
  const tried=(change,c)=>{try{return change(c)}catch(e){console.error(e.message);window.GPUERR=(window.GPUERR||'')+e.message+'\n';return c}},dress=(c,l,less)=>{if(run.shaders)c=tried(c=>run.shaders(l,c),c);if(run.RUSH)c=tried(c=>ridden(l,c),c);if(less)c=plain(c,l);return l==='world'&&lab?tried(c=>lab.world(lab.common(c)),c):c},code=(c,l,less=LITE&&!many)=>{c=(many?crowd:c=>c)(dress(c,l,less)).replace('const GLOOM=.084;',`const GLOOM=${(run.GLOOM||.084).toFixed(3)};`).replace('const ENV=20.;',`const ENV=${(run.ENV||20).toFixed(1)};`).replace(goes(),goes(run.BUS));return levels?l==='world'||l==='rider'?levels.shaded(c):c:l==='world'||l==='beings'?met(c):c},text=(c,l,less)=>made.shader(code(c,l,less),l),twins_=new Map(),
    // each shader, and how to get its plainer twin (plain.js). on a phone there is only the plainer one
    mod=(c,l)=>{const m=text(c,l,LITE&&(!many||party));let q;if(!LITE&&!many)twins_.set(m,()=>q??=text(c,l,true));return m};
  const rocks=W.stacks||[],sea=rocks.length?WORLD.replace(/const NSTK=0;.*\/\/STACKS/,()=>`const NSTK=${rocks.length};const STK=array<vec4f,${rocks.length}>(${rocks.map(k=>`vec4f(${k.map(x=>x.toFixed(1))})`)});const STKB=vec4f(${[0,1].map(i=>Math.min(...rocks.map(k=>k[i]))-360).concat([0,1].map(i=>Math.max(...rocks.map(k=>k[i]))+120)).map(x=>x.toFixed(1))});`):WORLD;
  const rM=mod(COMMON+(levels?levels.fading(M.shader()):M.shader()),'rider'),wM=mod(COMMON+sea.replace('const DEEP=false;',`const DEEP=${!!run.SHADE};`),'world'),pM=mod(COMMON.split('@group(0)')[0]+POST+COMMON.slice(COMMON.indexOf('fn ign'),COMMON.indexOf('fn noiseT')),'post'),fM=mod(COMMON+FX,'dust');
  // ---------- what is asked for, and when it is there
  // P: how things are drawn, X: what is done with the whole picture afterwards, C: how he is moved
  const P={},X={},C={},wants=[],jobs=[];
  // on a phone the ride does not wait for how cars, stones, gulls, wires, dust and marks are drawn: these are made one after the other while it rides already, and each is left out until it is there. not in Safari (turns.js)
  const wait=[],late=f=>LITE&&!WEBKIT?wait.push(f):f(),rest=async()=>{for(const f of wait.splice(0)){f();await ready().catch(e=>console.error(e.message));await new Promise(r=>setTimeout(r,60))}};
  // every way of drawing is kept with what it was made from. where effects come and go with the speed (play.js, ladder.js) all of them are made a second time from the plainer shaders, while the ride goes on, and then exchanged between two pictures
  const drawn=[];let coarse=false,asked=false,both=null;const pipe=async({kind,d,set})=>{if(kind==='Compute')return set(await made.get(kind,d));const q={d,set,full:await made.get(kind,d)};if(coarse)q.plain=await made.get(kind,twinOf(d));drawn.push(q);set(coarse?q.plain:q.full)},
    twinOf=d=>{const m=q=>q&&twins_.has(q.module)?{...q,module:twins_.get(q.module)()}:q;return{...d,vertex:m(d.vertex),fragment:m(d.fragment)}},
    second=async()=>{for(let l;(l=drawn.filter(r=>!r.plain)).length;)await Promise.all(l.slice(0,3).map(async r=>{r.plain=await made.get('Render',twinOf(r.d))}))},
    // again: called when others have taken the place of those that were there
    coarser=async(on,again)=>{if(LITE||many)return;asked=on;if(on)await(both??=second().finally(()=>both=null));if(asked!==on||coarse===on)return;coarse=on;for(const q of drawn)if(q.plain)q.set(on?q.plain:q.full);again()};
  const begin=()=>{for(const q of wants.splice(0).sort((a,b)=>place(a)-place(b))){const p=pipe(q);p.catch(()=>{});jobs.push(p)}},ready=()=>{begin();return Promise.all(jobs.splice(0))},all=()=>{const l=wants.splice(0).sort((a,b)=>place(a)-place(b));for(const f of wait.splice(0))f();return[...l,...wants.splice(0)]};
  // ---------- the programs
  const at=(l,o,f)=>({shaderLocation:l,offset:o,format:f}),base=[at(0,0,'float32x3'),at(1,12,'float32x3'),at(2,24,'float32x4')],vb=[{arrayStride:48,attributes:[...base,at(5,40,'float16x4')]}],ib=[{arrayStride:40,attributes:base},{arrayStride:28,stepMode:'instance',attributes:[at(3,0,'float32x4'),at(4,16,'unorm8x4'),at(5,20,'float16x4')]}],lvb=[ib[0],{arrayStride:FLOATS*4,stepMode:'instance',attributes:[0,1,2,3,4].map(i=>at(3+i,i*16,'float32x4'))}];
  const list={topology:'triangle-list'},ds=(c='greater',w=true)=>({format:'depth32float',depthCompare:c,depthWriteEnabled:w}),sh={format:'depth32float',depthCompare:'less',depthWriteEnabled:true,depthBias:1,depthBiasSlopeScale:1.5},tg=[{format:hdrF},{format:hdrF}],pipe_=(d,set)=>wants.push({kind:'Render',d,set});
  const mkP=(set,layouts,m,vs,fs,vbs,d,targets=tg)=>pipe_({layouts,vertex:{module:m,entryPoint:vs,buffers:vbs},...(fs?{fragment:{module:m,entryPoint:fs,targets}}:{}),primitive:list,depthStencil:d},set);
  mkP(p=>P.rider=p,[rgl,rbgl],rM,'vs','fs',[],ds());mkP(p=>P.riderS=p,[sbgl,rbgl],rM,'vsS',null,[],sh);mkP(p=>P.sky=p,[bgl],wM,'vsSky','fsSky',[],ds('equal',false));
  // the same for what has gaps in it (GAPS in shaders.js). few ride on something with spokes, so it is made when it is first asked for, and nothing until it is there
  const gaps=()=>{if(P.riderG===undefined){P.riderG=null;pipe_({layouts:[rgl,rbgl],vertex:{module:rM,entryPoint:'vs',constants:{GAPS:1}},fragment:{module:rM,entryPoint:'fs',constants:{GAPS:1},targets:tg},primitive:list,depthStencil:ds()},p=>P.riderG=p);begin()}return P.riderG};
  // and for their veil: it lies over what is behind it, so thinly that this keeps its own way of moving and its distance (the second picture, and how far off it is)
  const veil=()=>{if(P.riderV===undefined){P.riderV=null;const one=(srcFactor,dstFactor)=>({srcFactor,dstFactor,operation:'add'});pipe_({layouts:[rgl,rbgl],vertex:{module:rM,entryPoint:'vs',constants:{GAPS:1}},fragment:{module:rM,entryPoint:'fs',constants:{GAPS:1},targets:[{format:hdrF,blend:{color:one('src-alpha','one-minus-src-alpha'),alpha:one('zero','one')}},{format:hdrF,writeMask:0}]},primitive:list,depthStencil:ds('greater',false)},p=>P.riderV=p);begin()}return P.riderV};
  // dust, marks, wires, haze and the shade in corners: they read how far off things are
  const f4=(l,o)=>at(l,o,'float32x4'),one=(srcFactor,dstFactor)=>({srcFactor,dstFactor,operation:'add'}),
    mkF=(set,vs,fs,stride,attributes,color,alpha,flat_)=>pipe_({layouts:[fgl,dgl],vertex:{module:fM,entryPoint:vs,buffers:[{arrayStride:stride,stepMode:'instance',attributes}]},fragment:{module:fM,entryPoint:fs,targets:[{format:hdrF,blend:{color,alpha}}]},primitive:list,...(flat_?{}:{depthStencil:ds('greater',false)})},set),
    full=(set,fs,blend,format=hdrF)=>pipe_({layouts:[fgl,dgl],vertex:{module:fM,entryPoint:'vsV'},fragment:{module:fM,entryPoint:fs,targets:[{format,...(blend?{blend}:{})}]},primitive:list,...(blend?{depthStencil:ds('always',false)}:{})},set);
  late(()=>mkF(p=>P.dust=p,'vsP','fsP',PS*4,[f4(0,0),f4(1,16),f4(2,32)],one('one','one-minus-src-alpha'),one('zero','one')));late(()=>mkF(p=>P.wide=p,'vsP','fsP',PS*4,[f4(0,0),f4(1,16),f4(2,32)],one('one','one-minus-src-alpha'),one('one','one-minus-src-alpha'),true));late(()=>pipe_({layouts:[fgl,dgl],vertex:{module:fM,entryPoint:'vsW',buffers:[{arrayStride:40,attributes:base}]},fragment:{module:fM,entryPoint:'fsW',targets:[{format:hdrF,blend:{color:one('dst','zero'),alpha:one('zero','one')}}]},primitive:list,depthStencil:ds('always',false)},p=>P.wires=p));late(()=>mkF(p=>P.marks=p,'vsM','fsM',MS*4,[f4(0,0),f4(1,16)],one('dst','zero'),one('zero','one')));
  full(p=>P.haze=p,'fsV');full(p=>P.hazeUp=p,'fsU',{color:one('one','one'),alpha:one('zero','one')});full(p=>P.ao=p,'fsA',null,'rg16float');full(p=>P.aoUp=p,'fsB',{color:one('dst','zero'),alpha:one('zero','one')});late(()=>full(p=>P.wideUp=p,'fsD',{color:one('one','one-minus-src-alpha'),alpha:one('zero','one')}));
  // how things are drawn: all of a kind the same way, wherever they stand. equip asks for what is missing, outfit hands it out once it is there
  const kinds={},kind=(k,make)=>{if(!kinds[k])make(kinds[k]={});return kinds[k]},equip=world=>{for(const w of world){const i=!!w.inst,cut=w.fs==='fsTree';
      w.K=[kind((i?'I':'')+w.fs,q=>{mkP(p=>q.p=p,[bgl],wM,i?'vsI':run.VS?.[w.fs]||'vs',w.fs,i?ib:vb,cut?ds('equal',false):ds());if(cut)mkP(p=>q.pz=p,[bgl],wM,'vsI','fsTreeZ',ib,ds(),tg.map(t=>({...t,writeMask:0})))}),
        kind(w.leaf?'shade of leaves':i?'shade of copies':'shade',q=>{if(w.leaf){const mk=(set,vs)=>mkP(set,[lgl],wM,vs,'fsLS',ib,sh,[]);mk(p=>q.ps=p,'vsLS');mk(p=>q.pn=p,'vsLN')}
          else{mkP(p=>q.ps=p,[sbgl],wM,i?'vsIS':'vsS',null,i?ib:vb,sh);mkP(p=>q.pn=p,[sbgl],wM,i?'vsIN':'vsN',null,i?ib:vb,sh)}})]}},outfit=world=>{for(const w of world)Object.assign(w,...w.K)};
  equip(drawnAs(W));if(W.mesh.lake)mkP(p=>P.lake=p,[wgl,dgl],mod(COMMON+LAKE,'lake'),'vsLake','fsLake',vb,ds('greater',false));
  late(()=>mkP(p=>P.car=p,[bgl],wM,'vsCar','fsCar',[ib[0]],ds()));late(()=>mkP(p=>P.loose=p,[bgl],wM,'vsLoose','fsRock',lvb,ds()));late(()=>mkP(p=>P.cone=p,[bgl],wM,'vsLoose','fsCone',lvb,ds()));
  late(()=>mkP(p=>P.gull=p,[bgl],wM,'vsGull','fsGull',[{arrayStride:32,stepMode:'instance',attributes:[at(3,0,'float32x4'),at(4,16,'float32x4')]}],ds()));
  for(const[k,c,l]of[['skin',OWN.SKIN,'skin'],['normals',NORM,'normals']])wants.push({kind:'Compute',d:{compute:{module:mod(c,l)}},set:p=>C[k]=p});
  const pp=(k,f,vs='vs',as=k,constants={},more={})=>pipe_({layouts:[pbgl],vertex:{module:pM,entryPoint:vs},fragment:{module:pM,entryPoint:k,constants,targets:[{format:f}]},primitive:list,...more},p=>X[as]=p);
  for(const k of['taa','tile','near','blur','blur2','still'])pp(k,hdrF);if(!LITE||Q.get('out')||Q.get('scale'))pp('low',hdrF),pp('taa',hdrF,'vs','fell',{FALLS:1}),pp('both',hdrF,'vs','both',{},{depthStencil:ds('always')});pp('down',glowF);pp('up',glowF);pp('comp',fmt,'vsC');if(bright)pp('comp',hdrF,'vsC','compH');pp('adapt',hdrF);
  return{...L,P,X,C,code,ds,sh,tg,jobs,gaps,veil,equip,outfit,coarser,begin,ready,rest,all}};
