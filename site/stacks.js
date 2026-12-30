// The pictures the world is drawn with, in stacks: trees, ground, cars and stones, land from the air, sky. A stack is made at once as large as it will be, and first gets small copies of its pictures, which come on a few sheets (k2/first.py): with them the ride can begin.
// The sharp ones follow while somebody rides, one after the other, and each takes the place of its copy between two frames. Once all of them are in, the stack is the same as if it had been waited for.
import {ROADS} from './roads.js';import {LIGHTS} from './lights.js';
// GL: the kinds of ground
export const GL=['worn_asphalt','dry_ground_rocks','cliff_side','withered_grass','rock_face_03','rocks_ground_02','asphalt_01'],seq=(p,n,t='jpg')=>Array.from({length:n},(_,i)=>`${p}_${i}.${t}`);
// where a file of a road lies: what belongs to one road in a folder of its own, and what belongs to one light of it in a folder of its name inside that. WITH: the road whose pictures it shares. without a road, as long as none is chosen: in assets/
export const litIn=(run,light)=>light&&(LIGHTS[run?.name]||LIGHTS[run?.of])?.[light];
export const dirOf=(n,run,light)=>{if(litIn(run,light)){if(/^(light|probes)[-._]/.test(n))return`${run.dir}${light}/`;if(/^far_/.test(n))return dirOf('pn'+n.slice(3),run,light)+light+'/'}
  if(run?.own?.test(n))return run.dir;const w=run&&ROADS.find(r=>r.name===run.WITH);return w?.own.test(n)?`assets-${w.name}/`:'assets/'};
// the stacks of a road. PJ: assets/props.json, which knows how many there are. srgb: colours. sun: the third colour of these is how much sun gets there, and a light can have its own word on that, a grey picture (far_*) for some of them
export const stacks=(run,PJ,light)=>{const nS=run.sheets||PJ._sheets,nC=PJ._big.length,nP=run.LAYERS||PJ._layers.length,L=litIn(run,light)||{},S=run.SCREE;return{
  ta:{names:seq('ta',nS,'webp'),srgb:1},tn:{names:seq('tn',nS)},
  gd:{names:[...GL,...S?['blockfield','pasture']:[]].map(n=>n+'_d.jpg'),srgb:1},gn:{names:[...GL.map(n=>n+'_n.jpg'),'waves.png',S?'blockfield_n.jpg':'shore.png']},
  cd:{names:seq('cd',nC),srgb:1},cn:{names:seq('cn',nC)},pd:{names:seq('pd',nP),srgb:1},pn:{names:seq('pn',nP),far:L.far},
  sky:{names:[L.sky||'sky.jpg'],turn:L.turn||0}}};
// how urgent each sharp picture is (supply.js): what lies before one's feet, then the sky, the trees and the land from the air, and last what is small or rare. the first nineteen of pd and pn are bark and stones, the others the land
const RANK={gd:10,gn:11,sky:12,ta:20,pd:30,tn:40,pn:50,cd:70,cn:80},AIR=19,rankOf=(k,z)=>RANK[k]+z*.1+(/^p/.test(k)&&z<AIR?32:0);
const RAW={colorSpaceConversion:'none',premultiplyAlpha:'none'},LAY=`@group(0) @binding(0) var t:texture_2d<f32>;@group(0) @binding(1) var s:sampler;struct O{@builtin(position) p:vec4f,@location(0) u:vec2f};@vertex fn vs(@builtin(vertex_index) i:u32)->O{var o:O;let q=vec2f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.);o.p=vec4f(q,0.,1.);o.u=q*vec2f(.5,-.5)+.5;return o;}@fragment fn fs(o:O)->@location(0) vec4f{return textureSampleLevel(t,s,o.u,0.);}`;
export class Stacks{
  // D: the graphics card. file: (path, rank) fetches one as a blob. path: where a picture lies. less: how many times smaller everything is than its picture, 2 on a phone. rest: what to wait for between two strips of a picture, nothing as long as nobody rides
  constructor({D,file,path,less=1,rest}){Object.assign(this,{D,file,path,less,rest});this.module=D.createShaderModule({code:LAY,label:'pictures'});this.s=D.createSampler({magFilter:'linear',minFilter:'linear'});this.P={};this.G={};this.row=Promise.resolve();this.left=0;this.come=0;this.held=null}
  static rank=rankOf;
  // one picture for itself, with its smaller steps, its colours multiplied by how solid they are
  async single(blob){const D=this.D,U=GPUTextureUsage,b=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'premultiply'}),n=Math.floor(Math.log2(b.width))+1,t=D.createTexture({size:[b.width,b.height],format:'rgba8unorm',mipLevelCount:n,usage:U.TEXTURE_BINDING|U.COPY_DST|U.RENDER_ATTACHMENT}),at=m=>t.createView({baseMipLevel:m,mipLevelCount:1}),e=D.createCommandEncoder();
    D.queue.copyExternalImageToTexture({source:b},{texture:t,premultipliedAlpha:true},[b.width,b.height]);for(let i=1;i<n;i++)this.paint(e,'rgba8unorm',at(i-1),at(i));D.queue.submit([e.finish()]);b.close();return t}
  // paints one picture over another, smaller or larger. mask: which of its colours
  paint(e,format,from,to,mask=15){const D=this.D,p=this.P[format+mask]??=D.createRenderPipeline({layout:'auto',vertex:{module:this.module},fragment:{module:this.module,targets:[{format,writeMask:mask}]},primitive:{topology:'triangle-list'}}),r=e.beginRenderPass({colorAttachments:[{view:to,loadOp:mask<15?'load':'clear',storeOp:'store'}]});
    r.setPipeline(p);r.setBindGroup(0,D.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:from},{binding:1,resource:this.s}]}));r.draw(3);r.end()}
  make(q,W,H){const U=GPUTextureUsage;q.w=Math.round(W/this.less);q.h=Math.round(H/this.less);q.format=q.srgb?'rgba8unorm-srgb':'rgba8unorm';q.steps=Math.floor(Math.log2(q.w))+1;q.t=this.D.createTexture({size:[q.w,q.h,q.names.length],format:q.format,mipLevelCount:q.steps,usage:U.TEXTURE_BINDING|U.COPY_DST|U.RENDER_ATTACHMENT});q.at=(z,m)=>q.t.createView({dimension:'2d',baseMipLevel:m,mipLevelCount:1,baseArrayLayer:z,arrayLayerCount:1})}
  // a stack with the small copies in it, those of a sheet of first.js. without one it waits for the sharp pictures
  async begin(k,q,sheet){q.k=k;q.names.forEach(()=>this.left++);if(!sheet){await Promise.all(this.sharp(q));return q.t}
    const[name,[W,H,w,h,cols]]=sheet,b=await createImageBitmap(await this.file('first/'+name,-1),RAW);this.make(q,W,H);const m=Math.round(Math.log2(q.w/w)),e=this.D.createCommandEncoder();
    q.names.forEach((_,z)=>{for(const[a,o,n]of turned(q,w))this.D.queue.copyExternalImageToTexture({source:b,origin:[z%cols*w+a,(z/cols|0)*h]},{texture:q.t,mipLevel:m,origin:[o,0,z]},[n,h]);
      for(let i=m;i--;)this.paint(e,q.format,q.at(z,i+1),q.at(z,i));for(let i=m+1;i<q.steps;i++)this.paint(e,q.format,q.at(z,i-1),q.at(z,i))});this.D.queue.submit([e.finish()]);b.close();return q.t}
  // the sharp pictures of a stack, each a promise that it is in its place. one that can't be had stays small
  sharp(q){return q.sharp??=q.names.map((n,z)=>{const r=rankOf(q.k,z),far=q.far&&z>=q.far[0]&&z<=q.far[1],files=[n,...far?[`far_${z}.jpg`]:[]].map(n=>this.file(this.path(n),q.t?r:-1));for(const f of files)f.catch(()=>{});
    return Promise.all(files).then(l=>this.row=this.row.catch(()=>{}).then(()=>this.lay(q,z,l))).catch(e=>{console.warn(e.message);if(!q.t)throw e}).finally(()=>{this.come++;if(!--this.left)for(const f in this.G){this.G[f].destroy();delete this.G[f]}})})}
  // lays one of them in: first beside the stack, in strips, for a whole one at once takes longer than a picture of the ride. then all of it goes in in one go, together with its smaller steps
  async lay(q,z,[blob,grey]){const D=this.D,U=GPUTextureUsage,b=await createImageBitmap(blob,RAW),{width:w,height:h}=b,n=Math.max(1,Math.floor(2**19/w)),f=`${q.format} ${w} ${h}`;if(!q.t)this.make(q,w,h);
    const g=this.G[f]??=D.createTexture({size:[w,h],format:q.format,usage:U.TEXTURE_BINDING|U.COPY_DST|U.COPY_SRC|U.RENDER_ATTACHMENT});
    for(let y=0;y<h;y+=n){while(this.held)await this.held;const w_=this.rest();if(w_)await w_;for(const[a,o,l]of turned(q,w))D.queue.copyExternalImageToTexture({source:b,origin:[a,y]},{texture:g,origin:[o,y]},[l,Math.min(n,h-y)])}b.close();
    const c=grey&&await createImageBitmap(grey,RAW),w_=this.rest();if(w_)await w_;const e=D.createCommandEncoder();let s;
    if(c){s=D.createTexture({size:[c.width,c.height],format:q.format,usage:U.TEXTURE_BINDING|U.COPY_DST|U.RENDER_ATTACHMENT});D.queue.copyExternalImageToTexture({source:c},{texture:s},[c.width,c.height]);this.paint(e,q.format,s.createView(),g.createView(),4);c.close()}
    if(w===q.w)e.copyTextureToTexture({texture:g},{texture:q.t,origin:[0,0,z]},[w,h]);else this.paint(e,q.format,g.createView(),q.at(z,0));for(let i=1;i<q.steps;i++)this.paint(e,q.format,q.at(z,i-1),q.at(z,i));D.queue.submit([e.finish()]);s?.destroy()}
}
// a picture that goes all the way round, like the sky, can be turned: where each piece of it comes from and goes to, and how wide it is
const turned=(q,w)=>{const x=Math.round((q.turn||0)/360*w);return x?[[0,x,w-x],[w-x,0,x]]:[[0,0,w]]};
