// The pictures on our own rider (own.js): one sheet for shirt, trousers, skin and shoes, as two files, colour and relief. How they are laid out stands in rider/FORM.md. A figure that brings none is drawn as before, and so is every part of him that is not marked (meta.parts[].pic).
// Here is what the full rider (main.js), the wardrobe (fitting.js) and the plainer levels (levels.js) share: the text for the shaders, the places of what is printed on the cloth, and the pictures on the card.
// ---------- where things sit on him at rest, metres. a figure's file may bring its own (meta.marks), any of them
// collar: height of it, half its width at the shoulders. cross: the middle of the Swiss cross. band: how high the one round the chest lies, how far from the middle the two over the shoulders. cuff: how far below the shoulder joint the one round the sleeve lies. raglan: where its seam begins beside the neck, how far it goes out for each metre down
// print: its middle, its upper edge, how wide. sleeve: from where on cloth is sleeve: how far out, how high at least, how far along the arm. hem: where the shirt ends below, end: where the sleeve ends along the arm (for the light that comes through a single layer). stripe: front to back, the middle of the side stripe of the trousers from the middle of the leg, half its width
// shoes: the colours their picture is made of, each as [r,g,b,which] with r, g, b as in the file, 0 to 255, and which of the wardrobe's colours takes its place: 0 toe, 1 heel, 2 saddle, 3 band, -1: it stays as it is
export const MARKS={collar:[1.470,.095],cross:[0,1.250],band:[1.150,.088],cuff:.115,raglan:[.070,.53],print:[-.022,1.393,.305],sleeve:[.17,1.08,.03],hem:.835,end:.190,stripe:[-.004,.0135],shoes:[[31,74,89,0],[80,136,144,1],[184,84,43,3],[28,28,30,-1]]};
const NAMED={collar:'COLLAR',cross:'CROSS',band:'BAND',cuff:'CUFF',raglan:'RAGLAN',print:'PRINT',sleeve:'SLEEVE',hem:'HEM',end:'END',stripe:'STRIPE',shoes:'SHOES'},num=x=>{if(!Number.isFinite(x))throw new Error('pictures.js: a mark is no number');const s=String(x);return/[.e]/.test(s)?s:s+'.'};
// the marks as numbers in the shader. those that shirtAt() asks for stand in looks.js already and are exchanged there
const lin=x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4,said=(k,v)=>`const MK_${NAMED[k]}=${k==='shoes'?`array<vec4f,${v.length}>(${v.map(([r,g,b,w])=>`vec4f(${[lin(r),lin(g),lin(b),w].map(num)})`)})`:Array.isArray(v)?`vec${v.length}f(${v.map(num)})`:num(v)};`;
export const marked=(t,marks)=>{const m={...MARKS,...marks},rest=[];for(const k in NAMED){const re=new RegExp(`const MK_${NAMED[k]}=[^;]*;`);if(re.test(t))t=t.replace(re,()=>said(k,m[k]));else rest.push(said(k,m[k]))}return[t,rest.join('')+`const SHOES=${m.shoes.length};`]};
// ---------- relief
export const CARVED=/*wgsl*/`
var<private> uX:vec2f;var<private> uY:vec2f; // the way over the picture from one dot to the next
var<private> nT:vec3f=vec3f(0.,0.,1.); // the relief here: along the picture, up it, out of it
fn relief(q:vec4f)->vec3f{let xy=(q.xy*255.-128.)/127.;return vec3f(xy,sqrt(max(1.-dot(xy,xy),.04)));}
// the way the surface faces with the relief of the picture on it. how the picture lies on him is read off the dots beside this one, so it is right wherever it is turned, laid on mirrored, or the rider himself is
fn carved(N:vec3f,A:vec3f,B:vec3f,V:vec3f)->vec3f{let r1=cross(B,N);let r2=cross(N,A);let s=sign(dot(A,r1));let T=(r1*uX.x+r2*uY.x)*s;let U=(r1*uX.y+r2*uY.y)*s;let l=max(dot(T,T),dot(U,U));if(l<1e-30){return N;}let i=inverseSqrt(l);var n=normalize(T*(i*nT.x)-U*(i*nT.y)+N*nT.z);let v=dot(n,V);if(v<.02){n=normalize(n+V*(.02-v));}return n;}
`;
// ---------- what a place of him is made of, from the pictures. g: how large a dot is on the cloth, seen slantwise as well
const PICTURED=/*wgsl*/`
const GREY=.21586; // 128 as light: the plain colour of cloth and skin
// something that repeats every l metres: all of it where that is eight dots, nothing where it is three, or it turns into stripes of its own (as ribs() in shaders.js)
fn fine(l:f32,g:f32)->f32{return smoothstep(l*.27,l*.10,g);}
// the colour c on cloth that is k times as bright here as plain. darker: as it is. brighter: only as far as cloth goes, so that white does not glow and orange stays orange
fn dye(c:vec3f,k:vec3f)->vec3f{let h=max(.86/max(max(c.r,max(c.g,c.b)),.001)-1.,.06);return c*select(k,1.+h*(1.-exp(-(k-1.)/h)),k>vec3f(1.));}
fn pictured(o:VO,px:f32)->Mat{var m:Mat;m.f0=vec3f(.04);m.sheen=vec3f(0.);m.sr=.5;m.coat=0.;m.tr=vec3f(0.);let r=o.r;let ax=abs(r.x);let g=max(px,max(length(dX),length(dY)));
 let c=textureSampleGrad(tPC,sW,o.uv,uX,uY);let q=textureSampleGrad(tPN,sW,o.uv,uX,uY);let k=c.rgb/GREY;let lu=lumW(c.rgb);/* thread or metal that keeps its colour on grey cloth: seen small it has run together with the grey round it. how much of it there is says a, so the colour comes back whole */let keeps=max(vec3f(lu)+(c.rgb-lu)/max(1.-c.a,.12),vec3f(0.));nT=relief(q);m.rough=clamp(q.b,.05,1.);m.occ=q.a;
 switch(o.id){
 case 0u:{ // the shirt: number 0 is our own with the print
  let d=vec3f(ax,r.yz)-SL_S;let al=dot(d,SL_V);let sl=step(MK_SLEEVE.x,ax)*step(MK_SLEEVE.y,r.z)*step(MK_SLEEVE.z,al);let ra=atan2(d.y,dot(d,vec3f(.7542,0.,.6566)));let w=vec2f(select(r.x+r.y*.7,ra*.07,sl>.5),select(r.z,al,sl>.5));
  let no=worn(1);var a=OWN_SHIRT;if(no>0){a=shirtAt(r,w,sl,px);}
  // jersey close up: loops, and thick threads here and there
  let kn=.5*sin(w.x*3600.)*sin(w.y*3000.)*fine(.00175,g);let slub=(vn2(vec2f(w.x*120.,w.y*420.))+vn2(vec2f(w.x*420.,w.y*90.))-1.)*fine(.0060,g);
  m.alb=mix(keeps,dye(a,vec3f(lu/GREY)),c.a)*(1.+.07*slub+.08*kn);let l=lumW(a);m.f0=vec3f(.028);m.sheen=a*.030+.002;m.sr=.42;m.tr=a*mix(.36,.10,sat(l/.45));let h=select(r.z-MK_HEM,MK_END-al,sl>.5);thin_=smoothstep(.060,.0,h);hgt=.00005*slub;cot_=m.alb;
  if(no==0&&r.y>.0&&sl<.5){let mr=select(1.,-1.,F.free[1].y>.5);let uv=vec2f(.5-mr*(r.x-MK_PRINT.x)/MK_PRINT.z,(MK_PRINT.y-r.z)/MK_PRINT.z);if(all(uv>vec2f(0.))&&all(uv<vec2f(1.))){let p=textureSampleGrad(tArt,sW,uv,0,dX.xz*vec2f(mr,1.)/-MK_PRINT.z,dY.xz*vec2f(mr,1.)/-MK_PRINT.z);let cr=fb2(r.xz*vec2f(190.,170.));let old=fb2(r.xz*11.);
   let ink=p.a*mix(.62,1.,smoothstep(.16+.16*old,.36+.16*old,cr+.10))*(1.-.88*inside_);m.alb=mix(m.alb,pow(p.rgb/max(p.a,.02),vec3f(2.2))*clamp(lu/GREY,.35,1.3)*.96,ink*.95);m.tr*=1.-.8*ink;m.rough=mix(m.rough,.62,ink);m.sheen*=1.-.7*ink;ink_=ink;}}}
 case 1u:{ // trousers: denim, or canvas for those of the wardrobe that are made of it
  let wp=worn(2);var a=pantsC(0);
  if(wp==5){let v=vec2f(r.x*7.+r.y*11.,r.z*9.);a=mix(a,vec3f(.17,.135,.075),smoothstep(.50,.52,fb2(v+3.)));a=mix(a,vec3f(.050,.038,.020),smoothstep(.56,.58,fb2(v*1.3+vec2f(17.,5.))));a=mix(a,pantsC(1),smoothstep(.60,.62,fb2(v*1.7+31.)));}
  if(wp==6){let p=vec2f(ax,r.y)-legC(r.z);let e=px+.0005;a=mix(a,pantsC(1),step(0.,p.x)*smoothstep(MK_STRIPE.y+e,MK_STRIPE.y-e,abs(p.y-MK_STRIPE.x)));}
  let canvas=wp==1||wp>3;let tw=select(sin((r.x+r.y+r.z*.62)*2.*PI/.0019),sin((r.x+r.y)*2.*PI/.0016)*sin(r.z*2.*PI/.0016),canvas)*fine(.0017,g);let th=(vn2(vec2f((r.x+r.y)*900.,r.z*220.))+vn2(vec2f((r.x+r.y)*260.,r.z*900.))-1.)*fine(.0040,g);
  /* blue and black wear off where the cloth rubs. what is dyed otherwise or not at all does so much less, and would only look dirty */m.alb=mix(keeps,dye(a,vec3f(pow(lu/GREY,select(1.,.55,canvas||wp==3)))),c.a)*(1.+.14*tw)*(1.+.14*th);hgt=.00006*tw;m.sheen=select(vec3f(.004,.0045,.006),vec3f(.016,.014,.010),canvas);m.sr=.6;m.f0=vec3f(.016);}
 case 2u,14u:{ // shoes and laces. number 0: as in the picture
  m.alb=c.rgb;if(worn(3)>0){if(o.id==14u){m.alb=shoeC(5);}else{/* whichever of its colours this is, or a mixture of them when it is seen small */var s=vec3f(0.);var n=0.;for(var i=0;i<SHOES;i++){let t=MK_SHOES[i];let d=sqrt(c.rgb)-sqrt(t.rgb);let e=1./(dot(d,d)+.0004);let j=i32(t.w);var a=c.rgb;if(j>=0){a=dye(shoeC(j),vec3f(clamp(lu/lumW(t.rgb),.3,1.6)));}s+=a*e*e;n+=e*e;}m.alb=mix(c.rgb,s/n,c.a);}}m.f0=vec3f(.034);m.sheen=vec3f(.010)*smoothstep(.55,.85,m.rough);}
 case 5u:{ // skin
  m.alb=mix(c.rgb,dye(vec3f(.330,.200,.132)*skinC(0),k),c.a);m.f0=vec3f(.030);m.sheen=vec3f(.008,.006,.004);m.sr=.36;hair_=.35;}
 default:{m.alb=c.rgb;}}
 return m;}
`;
// what the shader of a full rider needs besides, in group 1: uv of each point (one of 65535, 65535 has no picture), the two pictures
export const GROUP=[5,6,7];
export const layout=(V,F)=>[{binding:5,visibility:V,buffer:{type:'read-only-storage'}},...sheets(F)],sheets=visibility=>[6,7].map(binding=>({binding,visibility,texture:{}})),laid=P=>P.map((resource,i)=>({binding:6+i,resource}));
// the text of the rider's shader (own.js) with all of this in it
export const pictured=(t,marks,shirt)=>{const put=(a,b)=>{if(!t.includes(a))throw new Error('pictures.js: not in the shader: '+a);t=t.replace(a,()=>b)};let more;[t,more]=marked(t,marks);
  put('struct VO{','@group(1) @binding(5) var<storage,read> uvs:array<u32>;@group(1) @binding(6) var tPC:texture_2d<f32>;@group(1) @binding(7) var tPN:texture_2d<f32>;\nstruct VO{');put('@location(10) oc:vec2f};','@location(10) oc:vec2f,@location(11) uv:vec2f,@location(12) @interpolate(flat) pic:u32};');
  put('o.rn=vec3f(nor[i].w,pos[i].w,0.);','o.rn=vec3f(nor[i].w,pos[i].w,0.);o.uv=unpack2x16unorm(uvs[i]);o.pic=select(1u,0u,uvs[i]==0xffffffffu);');
  put('// where the shirt ends.',more+CARVED+PICTURED.replace('OWN_SHIRT',shirt)+'// where the shirt ends.');put('var m=material(o,&N1,px*F.cF.w*.7);','uX=dpdx(o.uv)*F.cF.w;uY=dpdy(o.uv)*F.cF.w;var m:Mat;if(o.pic==1u){m=pictured(o,px*F.cF.w*.7);}else{m=material(o,&N1,px*F.cF.w*.7);}');
  put('if(o.id<2u){let q=o.r*vec3f(1.,1.,1.)*44.;','if(o.id<2u&&o.pic==0u){let q=o.r*vec3f(1.,1.,1.)*44.;');put(' N=bump(o.w,N,hgt);',' if(o.pic==1u){N=carved(N,Pa,Pb,V);}N=bump(o.w,N,hgt);');return t};
// ---------- the pictures on the card. files: [colour, relief] as blobs. most: how many dots wide at most, for a phone. the smaller steps: colours are averaged as light, and how far a colour may be dyed goes for itself. of the relief the directions are averaged, not the numbers, and what is lost of them, bumps too small to be seen, makes the place rougher
const STEP=/*wgsl*/`@group(0) @binding(0) var t:texture_2d<f32>;@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.,0.,1.);}
fn at(p:vec4f,i:i32)->vec4f{return textureLoad(t,min(vec2i(p.xy)*2+vec2i(i&1,i>>1),vec2i(textureDimensions(t))-1),0);}
@fragment fn colour(@builtin(position) p:vec4f)->@location(0) vec4f{return(at(p,0)+at(p,1)+at(p,2)+at(p,3))*.25;}
@fragment fn relief(@builtin(position) p:vec4f)->@location(0) vec4f{var n=vec3f(0.);var r=0.;var o=0.;for(var i=0;i<4;i++){let q=at(p,i);let xy=(q.xy*255.-128.)/127.;n+=vec3f(xy,sqrt(max(1.-dot(xy,xy),0.)));r+=q.z*q.z*q.z*q.z;o+=q.w;}n*=.25;let l=max(length(n),.2);n/=l;return vec4f((n.xy*127.+128.)/255.,sqrt(sqrt(min(r*.25+min(2.*(1.-l)/l,.25),1.))),o*.25);}`;
export const upload=async(D,files,most=4096)=>{const U=GPUTextureUsage,M=D.createShaderModule({code:STEP,label:'steps of the pictures'}),im=await Promise.all(files.map(f=>createImageBitmap(f,{colorSpaceConversion:'none',premultiplyAlpha:'none'}))),e=D.createCommandEncoder(),gone=[],o=im.map((b,z)=>{const format=z?'rgba8unorm':'rgba8unorm-srgb',usage=U.TEXTURE_BINDING|U.COPY_DST|U.RENDER_ATTACHMENT,w=b.width,k=w>most?1:0,l=Math.floor(Math.log2(w))+1-k,t=D.createTexture({size:[w>>k,b.height>>k],format,mipLevelCount:l,usage}),first=k?D.createTexture({size:[w,b.height],format,usage}):t,p=D.createRenderPipeline({layout:'auto',vertex:{module:M},fragment:{module:M,entryPoint:z?'relief':'colour',targets:[{format}]}});if(k)gone.push(first);
    D.queue.copyExternalImageToTexture({source:b},{texture:first,premultipliedAlpha:false},[w,b.height]);const v=(t,m)=>t.createView({baseMipLevel:m,mipLevelCount:1});for(let m=k?0:1;m<l;m++){const r=e.beginRenderPass({colorAttachments:[{view:v(t,m),loadOp:'clear',storeOp:'store'}]});r.setPipeline(p);r.setBindGroup(0,D.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:m?v(t,m-1):v(first,0)}]}));r.draw(3);r.end()}return t});
  D.queue.submit([e.finish()]);for(const b of im)b.close();for(const t of gone)t.destroy();return o.map(t=>t.createView())};
// ---------- the net. where the picture is cut a point stands there twice, once for each side of the cut. same: for each point the first that stands in the very same place and hangs on the same bones, so that no edge shows there. nothing if no two do
export const twins=(P,bi,bw,parts)=>{const n=P.length/3,o=Int32Array.from({length:n},(_,i)=>i),at=new Map(),W=new Uint32Array(bi.buffer.slice(bi.byteOffset,bi.byteOffset+n*4)),G=new Uint32Array(bw.buffer.slice(bw.byteOffset,bw.byteOffset+n*4));let any=false;for(const[k,p]of parts.entries())if(p.pic)for(let i=p.off;i<p.off+p.n;i++){const q=`${k} ${P[i*3]} ${P[i*3+1]} ${P[i*3+2]} ${W[i]} ${G[i]}`,j=at.get(q);if(j===undefined)at.set(q,i);else{o[i]=j;any=true}}return any?o:null};
// for each point the edges round it, as the shader for the normals reads them (NORM in shaders.js): from where in the list, and the list
export const round=(tri,NV,same)=>{const s=same?i=>same[i]:i=>i,c=new Uint32Array(NV+1);for(const i of tri)c[s(i)+1]++;for(let i=0;i<NV;i++)c[i+1]+=c[i];const fill=c.slice(),a=new Uint32Array(tri.length*2);for(let t=0;t<tri.length;t+=3)for(let k=0;k<3;k++){const o=fill[s(tri[t+k])]++;a[2*o]=tri[t+(k+1)%3];a[2*o+1]=tri[t+(k+2)%3]}if(!same)return[c,a];
  const C=new Uint32Array(NV+1);for(let i=0;i<NV;i++)C[i+1]=C[i]+c[same[i]+1]-c[same[i]];const A=new Uint32Array(C[NV]*2);for(let i=0;i<NV;i++)A.set(a.subarray(c[same[i]]*2,c[same[i]+1]*2),C[i]*2);return[C,A]};
// which piece of the picture each point belongs to: whoever makes the net coarser may not join two of them
export const pieces=(tri,NV)=>{const o=Int32Array.from({length:NV},(_,i)=>i),f=i=>{while(o[i]!==i)i=o[i]=o[o[i]];return i};for(let t=0;t<tri.length;t+=3){const a=f(tri[t]),b=f(tri[t+1]),c=f(tri[t+2]);o[b]=a;o[c]=a}for(let i=0;i<NV;i++)o[i]=f(i);return o};
