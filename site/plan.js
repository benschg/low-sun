// The second page of the start screen: the mountain as a model on the table, a cut block with its real relief and its photograph, every road down it as a rope, and the chosen road from the side below. A short ride (parts.js) is a piece of the rope of its road: it stands under that road in the list, has no number, and the view comes nearer to it. In winter there is snow on the land, and other roads lead down it. While the game loads the model is a still picture, and the rope fills from the start to the finish.
// World: metres, x east, y north, z up. A heading h looks along (sin h, cos h). What a mountain and a road consist of stands in mountains.js
import {say} from './icons.js';import {points} from './mountains.js';import {best,goal,tooBig,tagged,longer,PICTURED} from './roads.js';import {times} from './board.js';import {exact,round} from './times.js';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>a-Math.round(a/(2*Math.PI))*2*Math.PI,n0=x=>Math.round(x).toLocaleString('en');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},svg=(t,a,x)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);if(x!==undefined)e.textContent=x;return e};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],media=q=>matchMedia(q),COARSE=media('(pointer:coarse)'),CALM=media('(prefers-reduced-motion:reduce)');
const GOLD=[1,.77,.42],INK=[1,.97,.91],DARK=[.03,.05,.09],SWAY=.62,TILT=.52,LEVEL=['','easy','needs practice','hard'],COUNT=['','One','Two','Three','Four','Five','Six'],big=()=>clamp(innerHeight/1000,1,2);   // big: lines and numbers grow with a large window

// ---------- the files of a model: heights and photograph, fetched once
export const at_=n=>n.includes('/')?n:'assets/'+n;const kept=new Map(),get=async(n,signal)=>{for(let t=1;;t++)try{const r=await fetch(at_(n),{priority:'high',signal});if(!r.ok)throw new Error(`${n}: answer ${r.status}`);return await r.blob()}catch(e){if(t>1||signal?.aborted)throw e;await new Promise(f=>setTimeout(f,600))}};
// half: the photograph at half its size (k2/lite.py). it is enough as long as nobody looks closely: while a ride loads, and on a phone
export const half=m=>'lite/'+at_(m.model.photo),files=m=>{if(!kept.has(m)){const f={heights:get(m.model.heights).then(b=>heights(b,m.model)),photo:get(half(m)).catch(()=>get(m.model.photo))};for(const p of Object.values(f))p.catch(()=>kept.delete(m));kept.set(m,f)}return kept.get(m)};
// a picture whose pixels are the bytes, three to a pixel (as in main.js), undone without a canvas. two bytes make a height, and how they do stands in mountains.js
const heights=async(b,{w,h,low,step})=>{const f=new Uint8Array(await b.arrayBuffer()),V=new DataView(f.buffer),row=V.getUint32(16)*3+1,idat=[];for(let p=8;p<f.length;){const l=V.getUint32(p);if(V.getUint32(p+4)===0x49444154)idat.push(f.subarray(p+8,p+8+l));p+=l+12}
  const u=new Uint8Array(await new Response(new Blob(idat).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),n=w*h,Z=new Int32Array(n),H=new Float32Array(n),at=i=>u[i+1+(i/(row-1)|0)];for(let i=0;i<n;i++){const z=at(i)|at(n+i)<<8,x=i%w;Z[i]=(z>>1^-(z&1))+(x?Z[i-1]:0)+(i<w?0:Z[i-w]-(x?Z[i-w-1]:0));H[i]=low+Z[i]*step}return H};

// ---------- the model: one pass works out slopes, hollows and shadows once, then come land, cut edges and ropes
const V3='#version 300 es\nprecision highp float;precision highp sampler2D;',HEAD=V3+`uniform sampler2D tH;uniform vec4 box;uniform ivec2 N;
float H(vec2 p){vec2 q=clamp((p-box.xy)/box.zw*vec2(N-1),vec2(0.),vec2(N)-1.01);ivec2 i=ivec2(q);vec2 f=fract(q);return mix(mix(texelFetch(tH,i,0).r,texelFetch(tH,i+ivec2(1,0),0).r,f.x),mix(texelFetch(tH,i+ivec2(0,1),0).r,texelFetch(tH,i+1,0).r,f.x),f.y);}
`,SHADERS={
bake:[V3+`out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);u=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,HEAD+`in vec2 u;out vec4 o;uniform vec3 sun;uniform float water;uniform int far;
void main(){vec2 p=box.xy+u*box.zw;float w=water,h=max(H(p),w),e=box.z/float(N.x-1);
  vec3 n=normalize(vec3(max(H(p-vec2(e,0)),w)-max(H(p+vec2(e,0)),w),max(H(p-vec2(0,e)),w)-max(H(p+vec2(0,e)),w),2.*e));
  float a=0.;for(int k=0;k<16;k++){float t=float(k)*2.39996,r=k<8?50.:170.;a+=clamp((H(p+vec2(cos(t),sin(t))*r)-h)/r,-.2,1.2);}a=clamp(1.-a/16.*1.5,.25,1.);
  float s=1.,t=9.;for(int k=0;k<far;k++){vec3 q=vec3(p,h+2.)+sun*t;vec2 v=(q.xy-box.xy)/box.zw;if(any(lessThan(v,vec2(0.)))||any(greaterThan(v,vec2(1.))))break;s=min(s,1.+(q.z-H(q.xy))/(t*.05+3.));if(s<=0.)break;t*=1.115;}
  o=vec4(n.xy*.5+.5,a,clamp(s,0.,1.));}`],
land:[HEAD+`uniform mat4 m;uniform float base;uniform ivec2 n;out vec2 v;out float hh;
void main(){v=vec2(gl_VertexID%(n.x+1),gl_VertexID/(n.x+1))/vec2(n);vec2 p=box.xy+box.zw*v;hh=H(p);gl_Position=m*vec4(p,max(hh,base),1.);}`,V3+`uniform sampler2D tN,tP;uniform vec3 sun;uniform float water,snow;uniform int plain;in vec2 v;in float hh;out vec4 o;
float line(float d,float w){float f=(.5-abs(fract(hh/d)-.5))*d/max(fwidth(hh),1e-4);return smoothstep(w+.6,w-.4,f);}
void main(){vec4 b=texture(tN,v);vec2 e=b.xy*2.-1.;vec3 n=vec3(e,sqrt(max(.02,1.-dot(e,e)))),c;
  if(plain==1)c=mix(vec3(.50,.49,.47),vec3(.33,.40,.22),smoothstep(.62,.82,n.z));else{c=texture(tP,vec2(v.x,1.-v.y)).rgb;float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,.86);c=mix(c,vec3(.52,.51,.48)*(.45+l),.12)*1.14;}
  // snow: it lies white on meadows and alps, woods stay dark in it, and where it is too steep it slides off the rock. what is wood is told by how dark the photograph is there
  float l=dot(c,vec3(.3,.55,.15)),wood=1.-smoothstep(.18,.34,l),lies=(1.-.72*wood)*(1.-.8*(1.-smoothstep(.60,.76,n.z)))*snow;vec3 bare=mix(c,mix(c*.55,vec3(.10,.13,.13)+.5*l,wood),snow);
  vec3 sea=mix(vec3(.13,.22,.30),c,plain==1?0.:.6);float d=max(0.,dot(n,sun))*b.w;c=mix(bare,vec3(.86,.90,.96)*(.86+.28*min(l,.6)),lies);c*=mix(vec3(.50,.54,.62),vec3(.37,.43,.54),snow)*(.45+.55*b.z)*(.75+.25*n.z)+mix(vec3(1.32,1.15,.92),vec3(.80,.70,.55),snow)*d;
  bool wet=hh<=water;if(wet)c=sea*(.85+.3*d);
  float k=wet?0.:line(100.,.35)*.20+line(500.,.75)*.22;c=mix(c,mix(vec3(.04,.05,.07),vec3(.22,.29,.40),snow),k*(1.-.35*snow)*(1.-smoothstep(22.,60.,fwidth(hh))));o=vec4(pow(c,vec3(.94)),1.);}`],
side:[V3+`uniform mat4 m;layout(location=0)in vec4 a;out float k;void main(){k=a.w;gl_Position=m*vec4(a.xyz,1.);}`,V3+`in float k;out vec4 o;void main(){o=vec4(mix(vec3(.050,.062,.082),vec3(.17,.185,.205),k),1.);}`],
// a rope is as wide on the glass wherever it is
rope:[V3+`uniform mat4 m;uniform vec2 res;uniform float wide,push;layout(location=0)in vec4 a;layout(location=1)in vec4 t;out float e;
void main(){vec4 p=m*vec4(a.xyz,1.),q=m*vec4(a.xyz+t.xyz*6.,1.);vec2 d=(q.xy/q.w-p.xy/p.w)*res;float l=length(d);d=l>1e-5?d/l:vec2(1.,0.);p.xy+=vec2(-d.y,d.x)*t.w*wide/res*p.w;p.z-=push*p.w;e=t.w;gl_Position=p;}`,V3+`uniform vec4 col;uniform float wide;in float e;out vec4 o;void main(){float a=col.a*smoothstep(1.,1.-1.4/wide,abs(e));o=vec4(col.rgb*a,a);}`]};
class Model{
  constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});if(!g)throw new Error('no WebGL2');this.mine=[];this.P={};
    for(const k in SHADERS){const p=g.createProgram();SHADERS[k].forEach((t,i)=>{const s=g.createShader(i?g.FRAGMENT_SHADER:g.VERTEX_SHADER);g.shaderSource(s,t);g.compileShader(s);g.attachShader(p,s);g.deleteShader(s)});g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(`${k}: ${g.getProgramInfoLog(p)} ${g.getAttachedShaders(p).map(s=>g.getShaderInfoLog(s)).join(' ')}`);
      const u={p};for(let i=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=g.getActiveUniform(p,i).name;u[n]=g.getUniformLocation(p,n)}this.P[k]=u}}
  use(k){this.g.useProgram(this.P[k].p);return this.P[k]}
  tex(near){const g=this.g,t=g.createTexture(),f=near?g.NEAREST:g.LINEAR;this.mine.push(()=>g.deleteTexture(t));g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,f],[g.TEXTURE_MAG_FILTER,f]])g.texParameteri(g.TEXTURE_2D,k,v);return t}
  sharp(t){const g=this.g,x=g.getExtension('EXT_texture_filter_anisotropic');g.bindTexture(g.TEXTURE_2D,t);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);if(x)g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);return t}
  buf(a,k,to=this.mine){const g=this.g,b=g.createBuffer();to.push(()=>g.deleteBuffer(b));g.bindBuffer(k,b);g.bufferData(k,a,g.STATIC_DRAW)}
  vao(L,to){const g=this.g,v=g.createVertexArray();(to||this.mine).push(()=>g.deleteVertexArray(v));g.bindVertexArray(v);L.forEach((a,i)=>{this.buf(a,g.ARRAY_BUFFER,to);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,0,0)});return v}
  snow=0;hung=[];   // how much snow lies there, 0 to 1, and how to take the ropes off again
  clear(){for(const f of[...this.mine,...this.hung])f();this.mine=[];this.hung=[];this.ropes=this.tP=null}
  free(){this.clear();this.g.getExtension('WEBGL_lose_context')?.loseContext()}
  set(u){const g=this.g,b=this.box,few={box:()=>g.uniform4f(u.box,b[0],b[1],b[2]-b[0],b[3]-b[1]),N:()=>g.uniform2i(u.N,this.w_,this.h_),sun:()=>g.uniform3fv(u.sun,this.sun),water:()=>g.uniform1f(u.water,this.water),snow:()=>g.uniform1f(u.snow,this.snow),m:()=>g.uniformMatrix4fv(u.m,false,this.m)};for(const k in few)if(u[k])few[k]();return u}
  // the land. H: heights, rows from south to north
  land(q,H){this.clear();const g=this.g,small=COARSE.matches,{w,h,box}=q,az=262/57.29578,sl=30/57.29578;Object.assign(this,{box,w_:w,h_:h,water:q.water??-1e4,sun:[Math.sin(az)*Math.cos(sl),Math.cos(az)*Math.cos(sl),Math.sin(sl)]});
    const at=this.at=(x,y)=>{x=clamp((x-box[0])/(box[2]-box[0])*(w-1),0,w-1.01);y=clamp((y-box[1])/(box[3]-box[1])*(h-1),0,h-1.01);const i=x|0,j=y|0,u=x-i,v=y-j,o=j*w+i;return(H[o]*(1-u)+H[o+1]*u)*(1-v)+(H[o+w]*(1-u)+H[o+w+1]*u)*v};
    this.tH=this.tex(true);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texStorage2D(g.TEXTURE_2D,1,g.R32F,w,h);g.texSubImage2D(g.TEXTURE_2D,0,0,0,w,h,g.RED,g.FLOAT,H);
    this.tN=this.tex();g.texStorage2D(g.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,g.RGBA8,w,h);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tN,0);g.viewport(0,0,w,h);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);
    const u=this.set(this.use('bake'));g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tH);g.uniform1i(u.far,small?28:56);g.bindVertexArray(null);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.deleteFramebuffer(f);this.sharp(this.tN);
    const k=Math.min(1,(small?320:640)/Math.max(w-1,h-1)),nx=this.nx=Math.round((w-1)*k),ny=this.ny=Math.round((h-1)*k),I=new Uint32Array(nx*ny*6);for(let j=0,k=0;j<ny;j++)for(let i=0;i<nx;i++){const o=j*(nx+1)+i,p=o+nx+1;I[k++]=o;I[k++]=o+1;I[k++]=p;I[k++]=o+1;I[k++]=p+1;I[k++]=p}
    this.vLand=this.vao([]);this.buf(I,g.ELEMENT_ARRAY_BUFFER);this.nLand=I.length;
    let lo=1e9,hi=-1e9;for(let i=0;i<H.length;i++){const z=Math.max(this.water,H[i]);if(z<lo)lo=z;if(z>hi)hi=z}const foot=lo-Math.max(90,(hi-lo)*.09);Object.assign(this,{lo,hi,foot});
    // the cut edges of the block, once round
    const S=[],X=i=>mix(box[0],box[2],i/nx),Y=j=>mix(box[1],box[3],j/ny),edge=(x,y)=>S.push(x,y,Math.max(at(x,y),lo),1,x,y,foot,0);for(let i=0;i<=nx;i++)edge(X(i),box[1]);for(let j=1;j<=ny;j++)edge(box[2],Y(j));for(let i=nx-1;i>=0;i--)edge(X(i),box[3]);for(let j=ny-1;j>=0;j--)edge(box[0],Y(j));
    this.vSide=this.vao([new Float32Array(S)]);this.nSide=S.length/4;
    g.bindVertexArray(null)}
  // the roads on it, as lists of places. those of the other time of the year are taken off
  hang(L){const g=this.g,at=this.at;for(const f of this.hung)f();this.hung=[];
    this.ropes=L.map(P=>{const n=P.length-1,A=[],T=[];P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,z=Math.max(p[2],at(p[0],p[1]))+3;for(const e of[-1,1]){A.push(p[0],p[1],z,0);T.push(d[0]/l,d[1]/l,d[2]/l,e)}});return{v:this.vao([new Float32Array(A),new Float32Array(T)],this.hung),n:(n+1)*2}});g.bindVertexArray(null)}
  photo(im){const g=this.g,t=this.tex();if(this.tP)g.deleteTexture(this.tP);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,im);this.tP=this.sharp(t)}
  // where a place stands on the glass, in css pixels
  see(p){const m=this.m,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(.5+.5*(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w)*this.w,(.5-.5*(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w)*this.h,w]}
  // the eye turns round the point aim. stage: the part of the window that is free for the model
  look(yaw,pitch,dist,stage,aim){const F=[Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),-Math.sin(pitch)],R=[Math.cos(yaw),-Math.sin(yaw),0],U=cross(R,F),e=aim.map((v,i)=>v-F[i]*dist),{w,h}=this,fy=(stage[3]-stage[1])/h/Math.tan(.3),fx=fy*h/w,ox=(stage[0]+stage[2])/w-1,oy=1-(stage[1]+stage[3])/h,n=dist*.12,f=dist*4,A=(f+n)/(f-n),B=-2*f*n/(f-n),m=this.m=new Float32Array(16),d=[-dot(R,e),-dot(U,e),-dot(F,e)];
    for(let j=0;j<4;j++){const r=j<3?R[j]:d[0],u=j<3?U[j]:d[1],v=j<3?F[j]:d[2];m[j*4]=fx*r+ox*v;m[j*4+1]=fy*u+oy*v;m[j*4+2]=A*v+(j===3?B:0);m[j*4+3]=v}}
  size(){const cv=this.cv;this.w=cv.clientWidth||1;this.h=cv.clientHeight||1;const k=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(6e6/(this.w*this.h))));const w=Math.max(1,Math.round(this.w*k)),h=Math.max(1,Math.round(this.h*k));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
  // at: the chosen road, over: the one that is pointed at. dim: the chosen one waits to be filled. part: which of them are pieces of others. those lie on the rope of their road as a thin line until they are chosen
  draw(at,over,dim,part=[]){const g=this.g;g.viewport(0,0,this.cv.width,this.cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.disable(g.BLEND);
    let u=this.set(this.use('land'));g.uniform1f(u.base,this.water);g.uniform2i(u.n,this.nx,this.ny);g.uniform1i(u.tH,0);g.uniform1i(u.tN,1);g.uniform1i(u.tP,2);g.uniform1i(u.plain,this.tP?0:1);[this.tH,this.tN,this.tP||this.tN].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});g.bindVertexArray(this.vLand);g.drawElements(g.TRIANGLES,this.nLand,g.UNSIGNED_INT,0);
    this.set(this.use('side'));g.bindVertexArray(this.vSide);g.drawArrays(g.TRIANGLE_STRIP,0,this.nSide);
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);u=this.set(this.use('rope'));g.uniform2f(u.res,this.w,this.h);
    const rim=a=>mix(a,.85,this.snow),   // on snow the ropes need a darker rim
      rope=(i,wide,col,a,hid)=>{g.uniform1f(u.wide,wide*big());g.uniform4f(u.col,...col,a);g.uniform1f(u.push,hid?0:.0016);g.depthFunc(hid?g.ALWAYS:g.LEQUAL);g.bindVertexArray(this.ropes[i].v);g.drawArrays(g.TRIANGLE_STRIP,0,this.ropes[i].n)};
    // first faintly, also where the mountain hides them, then what can be seen
    this.ropes.forEach((_,i)=>{if(i===at||part[i])return;const o=i===over;rope(i,1.9,INK,.22,true);rope(i,o?5.6:4.2,DARK,rim(.5));rope(i,o?3.4:2.2,INK,o?1:.82)});rope(at,6,DARK,.22,true);if(!dim)rope(at,3,GOLD,.55,true);rope(at,7,DARK,rim(.6));rope(at,4,dim?INK:GOLD,dim?.4:1);
    if(!dim)part.forEach((p,i)=>{if(!p||i===at)return;const o=i===over,on=p-1===at;if(o)rope(i,6.4,DARK,rim(.6));rope(i,o?4.2:on?1.5:2.4,on&&!o?INK:GOLD,o?1:.95)});
    g.depthMask(true);g.bindVertexArray(null)}}
// from where the roads are best seen: for each the heading of a look at the slope it comes down, from the valley and a little from the side. they share one, unless a road comes down a side that is turned away from it
const faces=(L,at,aside)=>{const U=L.map(({P,n})=>{const a=P[0],e=P[n],k=1/(Math.hypot(e[0]-a[0],e[1]-a[1])||1);let x=0,y=0,c=0;for(let i=0;i<=n;i+=4,c++){const p=P[i];x+=(at(p[0]+120,p[1])-at(p[0]-120,p[1]))/240;y+=(at(p[0],p[1]+120)-at(p[0],p[1]-120))/240}return[(a[0]-e[0])*k,(a[1]-e[1])*k,x/c,y/c]}),
  all=Math.atan2(U.reduce((s,u)=>s+u[0]+u[2],0),U.reduce((s,u)=>s+u[1]+u[3],0));return U.map(([x,y,a,b])=>{const f=Math.atan2(x+a,y+b);return(Math.abs(wrap(f-all))>.9?f:all)+aside})};

export class Plan{
  // told: hears of another road that was chosen here. can: whether a road can be ridden
  constructor({told,can}){Object.assign(this,{told,can,box:$('plan'),on:false,my:0,over:-1,tags:[],share:0,seen:0,spin:[0,0]});const cv=$('p_model'),pts=new Map();let drag=null,pin=0;
    // the numbers lie over the model: a finger or a mouse that begins on one turns the model all the same, and chooses only if it stays where it is
    const tb=$('p_table'),no=e=>e.target.classList?.contains('p_no')?this.tags.findIndex(t=>t[0]===e.target):-1;
    tb.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,y:e.clientY,go:0,no:no(e)};tb.setPointerCapture(e.pointerId);pin=0});
    tb.addEventListener('pointermove',e=>{if(pts.size===2&&pts.has(e.pointerId)){pts.set(e.pointerId,[e.clientX,e.clientY]);const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)this.near(pin/d);pin=d;if(drag)drag.go=99;return}
      if(!drag){const i=no(e);return this.hover(i<0?this.pick(e.clientX,e.clientY):i)}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.go+=Math.abs(dx)+Math.abs(dy);if(drag.go>5)this.turn(dx*.0058,dy*.0045);drag.x=e.clientX;drag.y=e.clientY});
    const up=e=>{pts.delete(e.pointerId);pin=0;if(drag&&drag.go<=5&&e.type==='pointerup'){const i=drag.no>=0?drag.no:this.pick(e.clientX,e.clientY,e.pointerType==='touch'?26:14);if(i>=0)this.set(i)}drag=null;for(const[x,y]of pts.values())drag={x,y,go:99}};tb.addEventListener('pointerup',up);tb.addEventListener('pointercancel',up);tb.addEventListener('pointerleave',()=>this.hover(-1));
    this.box.addEventListener('wheel',e=>{if(this.asleep)return;const l=$('p_list');if(l.contains(e.target)&&l.scrollHeight>l.clientHeight+1)return;e.preventDefault();this.near(Math.exp(clamp(e.deltaY,-120,120)*.0011))},{passive:false});cv.addEventListener('webglcontextlost',()=>{if(this.model?.cv===cv){this.model=this.made=null;if(this.on)this.fail()}});
    const pr=$('p_side'),cur=e=>{if(this.busy)return;const r=pr.getBoundingClientRect();this.point=clamp((e.clientX-r.left-this.X0)/(r.width-this.X0-this.X1),0,1)};pr.addEventListener('pointermove',cur);pr.addEventListener('pointerdown',cur);pr.addEventListener('pointerleave',()=>this.point=null);
    this.sized=()=>{if(!this.on)return;this.side();this.fit()};addEventListener('resize',this.sized)}
  // ---------- opened with a mountain as it is in summer or in winter (start.js): m, its roads R, the number i of the one that is lit, its picture, and whether there is snow
  show(q){const{m}=q;this.take(q);Object.assign(this,{m,on:true,busy:false,ready:false,asleep:false,over:-1,point:null,zoom:1,yaw:0,pitch:0,tilt:TILT,still:0,sway:0,drawn:'',last:performance.now(),to:0,white:+q.snow});const my=++this.my,b=this.box;b.inert=false;
    $('p_name').textContent=m.title;$('p_by').textContent=m.real?'Maps: © swisstopo':'';$('p_note').textContent='';$('p_tags').replaceChildren();this.tags=[];$('p_dot').hidden=true;
    b.classList.remove('seen');b.hidden=false;b.offsetWidth;b.classList.add('on');b.focus({preventScroll:true});this.rows();this.side();requestAnimationFrame(t=>this.frame(t,my));this.load(m,my).catch(e=>{console.warn(e);if(my===this.my)this.fail()})}
  // the roads of that time of the year, and what the page says of them
  take({R,i,picture,snow}){Object.assign(this,{R,at:i,snow,t0:performance.now(),L:R.map(r=>{const P=points(r);return{P,n:P.length-1,step:r.step}}),home:R.map((r,i)=>r.of?R.findIndex(q=>q.name===r.of):i)});this.part=R.map((r,i)=>r.of?this.home[i]+1:0);this.no=R.map((r,i)=>r.of?0:R.slice(0,i+1).filter(q=>!q.of).length);
    const w=R.filter(r=>!r.of).length,k=R.length-w,what=snow?'sledge run':'road';$('p_count').textContent=`${COUNT[w]||w} ${what}${w>1?'s':''}${snow?'':' down'}${k?`, ${(COUNT[k]||k+'').toLowerCase()} short ${k>1?'rides':'ride'}`:''}`;$('p_pic').style.backgroundImage=`url("${at_(picture)}")`}
  // from summer to winter or back, while the mountain is looked at: the land stays where it is, snow comes or goes (frame), and the view goes on to the other roads
  cross(q){if(!this.on||this.busy)return;this.take(q);this.over=-1;this.point=null;$('p_list').scrollTop=0;this.rows();this.side();if(this.model&&this.made===this.m){this.model.hang(this.L.map(l=>l.P));this.seat();this.to=this.close(this.at)}}
  // where the roads are best seen from, and their middles
  seat(){const W=this.L.filter((_,i)=>!this.part[i]),F=faces(W,this.model.at,.42);this.faces=this.home.map(h=>F[W.indexOf(this.L[h])]);this.mids=this.L.map(({P})=>[0,1,2].map(k=>(Math.min(...P.map(p=>p[k]))+Math.max(...P.map(p=>p[k])))/2));this.mid||=this.mids[this.at];this.yaw0??=this.faces[this.at];this.fit();this.marks()}
  fail(){this.ready=false;this.box.classList.remove('seen');$('p_note').textContent=this.busy?'':'The model cannot be shown here. The roads can still be chosen and ridden.'}
  back(){this.on=false;this.my++;this.box.inert=true;this.box.classList.remove('on');const my=this.my;setTimeout(()=>{if(my===this.my)this.box.hidden=true},400)}
  async load(m,my){const f=files(m),mine=()=>my===this.my,same=this.made===m&&!!this.model?.tP,open=p=>p.then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})),photo=same||open(f.photo);if(!same)photo.catch(()=>{});
    const H=await f.heights;if(!mine())return;this.model||=new Model($('p_model'));if(!same){this.made=null;this.model.land(m.model,H);this.made=m}
    this.model.hang(this.L.map(l=>l.P));this.mid=this.yaw0=null;this.seat();this.zoom=this.close(this.at);
    if(!same){setTimeout(()=>{if(mine()&&this.made===m)this.box.classList.add('seen')},700);const im=await photo.catch(e=>console.warn(e));if(im){if(mine())this.model?.photo(im);im.close()}if(!mine())return}   // whoever has gone back meanwhile leaves the model alone: it may already belong to the next opening
    this.drawn='';this.ready=true;this.box.classList.add('seen');if(this.busy)return this.freeze();
    // now the model stands. then the photograph as sharp as it is, unless a ride begins meanwhile (wait)
    if(!same)this.fine=null;if(this.fine===m||COARSE.matches)return;this.stop=new AbortController();const im=await open(get(m.model.photo,this.stop.signal)).catch(()=>null);if(im&&mine()&&!this.busy&&this.made===m){this.model.photo(im);this.fine=m;this.drawn=''}im?.close()}
  frame(now,my){if(my!==this.my)return;requestAnimationFrame(t=>this.frame(t,my));const dt=clamp((now-this.last)/1e3,0,.05),calm=CALM.matches,m=this.model,l=this.L[this.at];this.last=now;if(this.asleep&&this.drawn)return;
    if(this.busy){const d=this.share-this.seen;if(d>1e-4){this.seen=calm||d<.001?this.share:this.seen+d*(1-Math.exp(-5*dt));this.filled(this.seen)}}
    if(this.to&&!this.busy){const d=this.to-this.zoom;this.zoom=calm||Math.abs(d)<.002?this.to:this.zoom+d*(1-Math.exp(-4*dt));if(this.zoom===this.to)this.to=0}   // nearer to a short ride, and back again
    if(this.white!==+this.snow)this.white=calm?+this.snow:clamp(this.white+(this.snow?dt:-dt)*2,0,1);   // in half a second
    {const[x,y]=this.spin;if(x||y)this.turn(x*dt*1.8,y*dt*1.1)}   // Q and E, or the right stick, as long as they are held
    if(m&&this.made===this.m){const off=wrap(this.faces[this.at]-this.yaw0);this.yaw0+=calm?off:clamp(off*(1-Math.exp(-4*dt)),-2.2*dt,2.2*dt);this.still-=dt;if(this.still<0&&!calm&&!this.busy)this.sway+=dt;
      // a picture is made only when it would be another one
      m.size();const yaw=this.yaw0+this.yaw+Math.sin(this.sway*.1)*SWAY,g=this.mids[this.at];this.mid=this.mid.map((v,i)=>v+(g[i]-v)*(calm?1:1-Math.exp(-4*dt)));const key=[yaw,this.pitch,this.zoom,this.zoom<1?this.mid.map(Math.round):0,this.dist,this.at,this.over,m.cv.width,m.w,m.h,!!m.tP,this.busy,this.white].join();if(key!==this.drawn){this.drawn=key;m.snow=this.white*this.white*(3-2*this.white);this.view(yaw);m.draw(this.at,this.over,this.busy,this.part);this.place();if(this.busy)this.trace()}}
    if(this.busy)return;
    // somebody rolls down the chosen road, or stands where the pointer is
    const k=this.point??(calm?null:Math.max(0,now-this.t0)/18e3%1.12),there=k!==null&&k<=1;$('p_cur')?.setAttribute('visibility',there?'visible':'hidden');$('p_dot').hidden=!there||!m?.m;if(there){this.dot(k*l.n);this.cursor(k*l.n)}const t=this.point!==null?this.said(k*l.n):'';if($('p_read').textContent!==t)$('p_read').textContent=t}
  spot(i){const P=this.L[this.at].P,j=Math.min(P.length-1,i|0),a=P[j],b=P[Math.min(P.length-1,j+1)],f=i-j;return a.map((v,k)=>mix(v,b[k],f))}
  dot(i){if(!this.model?.m)return;const s=this.model.see(this.spot(i));$('p_dot').style.transform=`translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px)`}
  // numbers where the roads begin, rings where they end, none of them under the writing. roads with one start have their numbers side by side above it, others that would lie on each other move apart, and a number makes room for a ring
  place(){const put=[],k=big(),[A,B]=this.stage,to=(e,x,y)=>{const o=clamp(1+Math.min((x-A)/30,(y-B)/24),0,1);e.style.cssText=`transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${o<1?`;opacity:${o.toFixed(2)};pointer-events:${o<.4?'none':'auto'}`:''}`},E=this.L.map(({P,n})=>this.model.see(P[n]));this.tags.forEach(([a,b,side],i)=>{const s=this.model.see(this.L[i].P[0]);if(this.part[i]){to(a,s[0],s[1]);to(b,E[i][0],E[i][1]);return}let x=s[0]+side*29*k,y=s[1]-21*k;for(const o of put)if(Math.abs(o[0]-x)<28*k&&Math.abs(o[1]-y)<26*k)x=o[0]+(x>=o[0]?29:-29)*k;
    for(const[j,e]of E.entries()){if(this.part[j]&&j!==this.at)continue;const u=x-e[0],v=y-e[1],d=Math.hypot(u,v)||1,m=23*k-d;if(m>0){x+=u/d*m;y+=v/d*m}}put.push([x,y]);to(a,x,y);to(b,E[i][0],E[i][1])})}
  // whoever comes nearer comes nearer to the chosen road. the veil behind the writing is there only when the land spreads that far
  view(yaw){const t=clamp((1-this.zoom)/.4,0,1),q=this.yaw+'/'+this.pitch,[a,b,c,d]=this.stage;if(this.held!==q){this.held=q;
      // whoever has turned or tilted it sees another outline: it stays in the middle between top and profile, and the eye steps back if it would no longer fit in between
      let D=this.dist,s=this.span(D,this.pitch,this.yaw);for(let k=0;s&&k<3&&s[3]-s[1]>(d-b)*1.002;k++){D*=(s[3]-s[1])/(d-b);s=this.span(D,this.pitch,this.yaw)}this.far=D;this.low=s?(b+d-s[1]-s[3])/2:this.off[1]}
    const[x,y]=[this.off[0],this.low].map(v=>v*(1-t)/this.zoom);this.model.look(yaw,this.tilt+this.pitch,this.far*this.zoom,[a+x,b+y,c+x,d+y],this.aim.map((v,i)=>mix(v,this.mid[i],t)));$('p_veil').style.opacity=clamp(t*1.6,0,1).toFixed(2)}
  // from where to where the block goes on the glass, seen from so far away, however far it sways
  span(d,pitch=0,yaw=0){const m=this.model,s=[1e9,1e9,-1e9,-1e9];for(const y of new Set(this.faces))for(const o of[-SWAY,-SWAY/2,0,SWAY/2,SWAY]){m.look(y+yaw+o,this.tilt+pitch,d,this.stage,this.aim);for(const p of this.Q){const q=m.see(p);if(q[2]<=0)return null;s[0]=Math.min(s[0],q[0]);s[1]=Math.min(s[1],q[1]-p[3]);s[2]=Math.max(s[2],q[0]);s[3]=Math.max(s[3],q[1])}}return s}
  // the free part of the window, and how far away the eye must be for the block to fit into it, however far it sways. off: from there to the middle of the free part
  fit(){const r=$('p_stage').getBoundingClientRect(),was=this.stage,tall=r.left<100;this.stage=[r.left,r.top,r.right,r.bottom];for(const[k,v]of[['x',tall?-90:r.left],['y',innerHeight-r.bottom],['t',tall?r.top:-90]])$('p_veil').style.setProperty('--'+k,v+'px');
    // the still picture of the model goes along with the window
    if(this.cold){const k=Math.min(r.width/(was[2]-was[0]),r.height/(was[3]-was[1]));this.stage=was;$('p_table').style.transform=`translate(${((r.left+r.right)/2).toFixed(1)}px,${((r.top+r.bottom)/2).toFixed(1)}px) scale(${k.toFixed(4)}) translate(${(-(was[0]+was[2])/2).toFixed(1)}px,${(-(was[1]+was[3])/2).toFixed(1)}px)`;return}
    const m=this.model;if(!m||this.made!==this.m)return;m.size();this.tilt=clamp(TILT+(r.height/r.width-.62)*.75,TILT,.9);const b=m.box,Q=this.Q=[];this.held='';this.aim=[(b[0]+b[2])/2,(b[1]+b[3])/2,mix(m.foot,m.hi,.42)];
    for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){const x=mix(b[0],b[2],i/8),y=mix(b[1],b[3],j/8);Q.push([x,y,Math.max(m.at(x,y),m.lo),0]);if(i%8===0&&j%8===0)Q.push([x,y,m.foot,0])}this.L.forEach(({P},i)=>this.part[i]||Q.push([...P[0],36*big()]));
    let s,a=1e3,z=9e4;for(let k=0;k<20;k++){const d=(a+z)/2;s=this.span(d);if(s&&s[2]-s[0]<=r.width&&s[3]-s[1]<=r.height)z=d;else a=d}s=this.span(z);this.dist=z;this.off=[(r.left+r.right-s[0]-s[2])/2,(r.top+r.bottom-s[1]-s[3])/2];this.drawn=''}
  marks(){const W=this.L.filter((_,i)=>!this.part[i]),one=(a,b)=>Math.hypot(a.P[0][0]-b.P[0][0],a.P[0][1]-b.P[0][1])<9;this.tags=this.L.map((l,i)=>{if(this.part[i])return[el('i','p_end part'),el('i','p_end part'),0];const S=W.filter(o=>one(o,l)),a=el('button','p_no',this.no[i]);a.type='button';a.tabIndex=-1;a.title=this.R[i].title;return[a,el('i','p_end'),S.indexOf(l)-(S.length-1)/2]});$('p_tags').replaceChildren(...this.tags.flatMap(t=>t.slice(0,2)));this.tint()}
  tint(){this.tags.forEach((t,i)=>t.slice(0,2).forEach(e=>{e.classList.toggle('on',i===this.at);e.classList.toggle('over',i===this.over)}));[...$('p_list').children].forEach((r,i)=>r.classList.toggle('over',i===this.over))}
  // ---------- the list. the chosen road says more about itself
  pics={};   // the small pictures, kept so that they do not flicker when the list is written anew
  rows(){times(tagged(this.R[this.at].name));const l=$('p_list'),top=l.scrollTop;l.replaceChildren(...this.R.map((r,i)=>{const on=i===this.at,b=el('button',r.of?'part':''),t=el('span','p_t'),f=el('span','p_facts'),add=(x,c,n)=>f.append(say(el('span',c),x,n)),q=best(r.name);b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;t.append(el('b','',r.title));if(on)t.append(el('span','p_say',r.say));
      add(`${r.km.toFixed(1)} km`,'','way');add(`${n0(r.down)} m down`,'','down');if(r.level)add(LEVEL[r.level]||r.level,'lv','level'+r.level);if(on){if(r.hairpins)add(`${r.hairpins} ${r.hairpins>1?'hairpins':'hairpin'}`,'more','hairpin');if(r.longest)add(`longest straight ${n0(r.longest)} m`,'more','straight');const g=goal(r.name);if(this.can(r)&&(g||r.nico))add(`Nico takes ${g&&q?exact(g):round(g||r.nico*longer(r.name))}`,'more','clock');if(this.can(r)&&q)add(`your best ${exact(q)}`,'p_best','best')}t.append(f);
      if(!this.can(r))t.append(el('span','p_best',tooBig(r.name)?'Only on a computer: too large for a phone':'Still being built'));b.append(el('i','',this.no[i]||''),t);if(PICTURED.test(r.name)){const p=this.pics[r.name]||=Object.assign(new Image(),{alt:'',src:`assets/ride_${r.name}.webp`});on?t.prepend(p):b.append(p)}b.onclick=()=>this.set(i);b.onmouseenter=()=>this.hover(i);b.onmouseleave=()=>this.hover(-1);return b}));
    // where the list is longer than its place: the chosen one stays in sight, a road together with its short rides, and a soft edge shows that it goes on
    const a=l.children[this.at],z=l.children[Math.max(this.at,this.home.lastIndexOf(this.at))],h=l.clientHeight;l.scrollTop=Math.min(Math.max(top,z.offsetTop+z.offsetHeight+(z.nextSibling?24:0)-h),Math.max(0,a.offsetTop-(a.previousSibling?24:0)));(l.onscroll=()=>{l.style.setProperty('--u',l.scrollTop>4?'22px':'0px');l.style.setProperty('--d',l.scrollHeight-l.scrollTop-l.clientHeight>4?'22px':'0px')})()}
  hover(i){if(i===this.over||this.busy)return;this.over=i;$('p_model').style.cursor=i>=0?'pointer':'';this.tint()}
  set(i){if(this.busy||i===this.at||!this.R[i])return;const had=$('p_list').contains(document.activeElement),f=this.faces;if(f&&this.made&&f[i]!==f[this.at]){this.yaw0+=this.yaw;this.yaw=0}{const z=this.close(i);this.to=z<1||this.close(this.at)<1?z:0}this.at=i;this.t0=performance.now();this.point=null;this.rows();if(had)$('p_list').children[i].focus();this.tint();this.side();this.fit();this.told(i)}
  // the road with that number, for the keys
  number(n){const i=this.no.indexOf(n);if(i>=0)this.set(i)}
  // how near the view goes to a short ride: by how much of the block it takes up
  nearer(i){const P=this.L[i].P,b=this.m.model.box,w=k=>{const v=P.map(p=>p[k]);return(Math.max(...v)-Math.min(...v))/(b[k+2]-b[k])};return clamp(Math.max(w(0),w(1))*1.7,.3,.85)}
  // and to the chosen one: not at all to a road of its own mountain, but a run in winter may be a small piece of the land that is shown
  close(i){const z=this.nearer(i);return this.part[i]||this.R[i].on&&z<.8?z:1}
  step(d){this.set(clamp(this.at+d,0,this.R.length-1))}
  turn(a,b=0){if(this.busy)return;this.yaw-=a;this.pitch=clamp(this.tilt+this.pitch+b,.12,1.42)-this.tilt;this.still=5}
  near(k){if(this.busy)return;this.to=0;this.zoom=clamp(this.zoom*k,.3,1.7);this.still=3}
  pick(x,y,reach=14){if(!this.ready||this.busy)return-1;let d=reach,k=-1;this.L.forEach(({P},i)=>{let a=null;for(let j=0;j<P.length;j+=2){const b=this.model.see(P[j]);if(a){const ux=b[0]-a[0],uy=b[1]-a[1],t=clamp(((x-a[0])*ux+(y-a[1])*uy)/(ux*ux+uy*uy||1),0,1),e=Math.hypot(x-a[0]-ux*t,y-a[1]-uy*t)+(i===this.at?0:this.part[i]?-5:-2);if(e<d){d=e;k=i}}a=b}});return k}
  // ---------- the chosen road from the side, with heights and kilometres, the steepest place and the tightest bend
  side(){const l=this.L[this.at],r=this.R[this.at],s=$('p_side'),w=s.clientWidth,h=s.clientHeight;if(!w||!h)return;const small=w<560,K=big(),X0=this.X0=small?38:50*K,X1=this.X1=small?8:16*K,T=small?20:26*K,B=small?18:22*K,{n,P}=l,Z=P.map(p=>p[2]);let lo=Math.min(...Z),hi=Math.max(...Z);lo-=(hi-lo)*.09;
    const x=i=>X0+(w-X0-X1)*i/n,y=v=>T+(h-T-B)*(1-(v-lo)/(hi-lo)),st=Math.max(1,Math.floor(n/(w/2))),G=[],word=(t,a)=>G.push(svg('text',a,t));this.xy=i=>[x(i),y(this.spot(i)[2])];this.upto=e=>{const o=[];for(let i=0;i<e;i+=st)o.push(this.xy(i));o.push(this.xy(e));return o.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')};s.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const range=hi-lo,dy=[50,100,200,250,500].find(q=>q/range*(h-T-B)>=24*K)||1000,V=[];for(let v=Math.ceil(lo/dy)*dy;v<hi;v+=dy)if(y(v)<=h-B-6)V.push(v);if(V.length<2)V.splice(0,2,Z[0],Z[n]);   // one line alone says nothing about the scale: then the heights of start and finish stand there
    for(const v of V){const yy=y(v);G.push(svg('line',{x1:X0,x2:w-X1,y1:yy,y2:yy,class:'grid'}));word(n0(v),{x:X0-8*K,y:yy+4*K,class:'ax','text-anchor':'end'})}
    const km=n*l.step/1e3,dk=[.2,.5,1,2,5].find(q=>km/q<=(small?5:10))||10;for(let k=dk;k<km-dk*.24;k+=dk)word(`${+k.toFixed(1)} km`,{x:x(k*1e3/l.step),y:h-4*K,class:'ax','text-anchor':'middle'});
    const all=this.upto(n);G.push(svg('path',{d:`M${x(0)} ${h-B}L${all}L${x(n)} ${h-B}Z`,class:'ground'}),svg('path',{d:'M'+all,class:'fly'}),svg('path',{class:'done',id:'p_done'}));
    // a word stands above the road, or below it where another one stands already. without room there it is left out
    const put=[],tell=(q,t)=>{if(!q)return;const i=clamp(q[0]/l.step,0,n),[px,py]=this.xy(i),tx=clamp(px,X0+68*K,w-X1-68*K),low=put.some(o=>Math.abs(o-tx)<(small?132:140*K)),ty=low?py+28*K:Math.max(12*K,py-16*K);if(low&&ty>h-B-4*K)return;put.push(tx);G.push(svg('line',low?{x1:px,x2:px,y1:py+4*K,y2:ty-13*K,class:'tick'}:{x1:px,x2:px,y1:py-4*K,y2:Math.max(15*K,py-12*K),class:'tick'}),svg('circle',{cx:px,cy:py,r:3.4*K,class:'pt'}));word(t,{x:tx,y:ty,class:'say','text-anchor':'middle'})};
    tell(r.steep,r.steep&&`${Math.round(r.steep[1])}% steep`);tell(r.tight,r.tight&&`bend of ${Math.round(r.tight[1])} m radius`);
    const cur=svg('g',{id:'p_cur',visibility:'hidden'});cur.append(svg('line',{y1:T-6,y2:h-B,class:'cur'}),svg('circle',{r:4.6*K,class:'me'}));s.replaceChildren(...G,cur);if(this.busy)this.filled(this.seen)}
  cursor(i){const c=$('p_cur')?.children;if(!c)return;const[a,b]=this.xy(i);c[0].setAttribute('x1',a);c[0].setAttribute('x2',a);c[1].setAttribute('cx',a);c[1].setAttribute('cy',b);c[0].style.display=this.point===null?'none':''}
  // how steep it is counts over 50 m, as in the word on the steepest place (k2/model.mjs)
  said(i){const{n,step}=this.L[this.at],a=Math.max(0,i-25/step),b=Math.min(n,i+25/step),g=Math.round((this.spot(a)[2]-this.spot(b)[2])/((b-a)*step)*100);return`${(i*step/1e3).toFixed(1)} km, ${n0(this.spot(i)[2])} m high, ${g<0?`${-g}% up`:g?`${g}% down`:'level'}`}
  // ---------- while the game loads: the model stands still and gives its graphics memory back, and the road fills on the picture that is left of it
  wait(){this.busy=true;this.stop?.abort();this.over=-1;this.point=null;this.seen=0;this.box.classList.add('load');$('p_note').textContent='';$('p_read').textContent='';this.tint();this.filled(0);if(this.ready)this.freeze()}
  freeze(){const m=this.model,a=$('p_model');if(!m||!this.ready)return;m.size();m.snow=+this.snow;this.view(this.yaw0+this.yaw+Math.sin(this.sway*.1)*SWAY);m.draw(this.at,-1,true,this.part);this.place();const c=a.cloneNode();c.width=a.width;c.height=a.height;c.style.cssText=`width:${m.w}px;height:${m.h}px`;c.getContext('2d').drawImage(a,0,0);a.replaceWith(c);
    this.trace();this.model=this.made=null;this.cold=true;m.free()}
  // where the chosen road runs on the glass, for the line that fills. until the photograph is there the model is still a live one, and this is done anew with every picture of it
  trace(){this.way=this.L[this.at].P.map(p=>this.model.see(p).slice(0,2));this.filled(this.seen)}
  filled(k){const l=this.L[this.at],i=k*l.n;$('p_done')?.setAttribute('d','M'+this.upto(i));$('p_cur')?.setAttribute('visibility','visible');this.cursor(i);const W=this.way;$('p_dot').hidden=!W;if(!W)return;const j=Math.min(l.n,i|0),b=W[Math.min(l.n,j+1)],q=W[j].map((v,c)=>mix(v,b[c],i-j)),t=q.map(v=>v.toFixed(1));$('p_way').setAttribute('points',[...W.slice(0,j+1).map(p=>p.map(v=>v.toFixed(1)).join()),t.join()].join(' '));$('p_dot').style.transform=`translate(${t[0]}px,${t[1]}px)`}
  // the game begins
  end(){this.on=false;this.my++;removeEventListener('resize',this.sized);this.model?.free();this.model=this.made=null;kept.clear()}
  // and once the start screen has faded away, the pictures of the model go too: they are as large as the window
  gone(){for(const c of this.box.querySelectorAll('canvas'))c.width=c.height=0;this.box=this.way=null}
}
