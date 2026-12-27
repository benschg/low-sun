// Plainer shaders for phones (LITE, lite.js): the same ones with fewer looks at the shade maps, fewer steps in haze, blur and corner shade, and without what is finer than a dot of a small picture.
// Every change is a piece of text in shaders.js and what stands there instead. One that is not found any more is named in the console and left out: that place is then drawn in full. k2/ladder.py road=... shows whether all of them are found on a road.
const COMMON=[
  // four layers of noise: two, and the mean of the others
  ['noise','for(var i=0;i<4;i++){s+=a*vn2(p);p=p*2.03+17.;a*=.5;}return s;}','for(var i=0;i<2;i++){s+=a*vn2(p);p=p*2.03+17.;a*=.5;}return s+.094;}'],
  // the riders' shade: 5 looks for what is in the way and 5 for the edge, not 12 each. the steadying evens them out
  ['shade of riders, what is in the way','for(var i=0;i<12;i++){let o=R*PD[i]*min(','for(var i=0;i<5;i++){let o=R*PD[i]*min('],
  ['shade of riders, edge','for(var i=0;i<12;i++){s+=textureSampleCompareLevel(shR,sC,uv+R*PD[i]*rad,q.z-.0002);}return vec2f(s/12.,dist);}','for(var i=0;i<5;i++){s+=textureSampleCompareLevel(shR,sC,uv+R*PD[i]*rad,q.z-.0002);}return vec2f(s/5.,dist);}'],
  // the edge of all other shade is equally soft everywhere: how far off the thing is that throws it is not looked for
  ['edge, wide',/let R=rot2\(j\*6\.283\);var b=vec2f\(0\.\);\n for\(var i=0;i<4;i\+\+\)\{let p=\(R\*PD\[i\*3\]\)\*\.28;[^\n]*?\}\}return vec3f\([^\n]*?,g\);\}/,'return vec3f(.10,g);}'],
  ['edge, close',/let R=rot2\(j\*6\.283\);var b=vec2f\(0\.\);\n for\(var i=0;i<4;i\+\+\)\{let p=\(R\*PD\[i\*3\]\)\*\.07;[^\n]*?\}\}return vec3f\([^\n]*?,g\);\}/,'return vec3f(.024,g);}'],
  ['looks, close','fn shadowN(P:vec3f,N:vec3f,j:f32,n:i32,h:vec3f)->f32{','fn shadowN(P:vec3f,N:vec3f,j:f32,n_:i32,h:vec3f)->f32{const n=3;'],
  ['looks, wide','fn shadowF(P:vec3f,N:vec3f,j:f32,n:i32,far:f32,h:vec3f)->f32{','fn shadowF(P:vec3f,N:vec3f,j:f32,n_:i32,far:f32,h:vec3f)->f32{const n=3;'],
  // a car's shade: body and cabin, without the light between its wheels
  ['shade of cars',/for\(var k=0;k<4;k\+\+\)\{let s=select\(-1\.,1\.,\(k&1\)==1\);[^\n]*?,e\);\}/,'']];
const RIDER=[
  // weave, finer than a dot here
  ['weave','if(o.id<2u){let q=o.r*vec3f(1.,1.,1.)*44.;','if(false){let q=o.r*vec3f(1.,1.,1.)*44.;'],
  // one wave a place in the creases, not two
  ['creases','for(var k=0;k<2;k++){let x=r-(c+.75','for(var k=0;k<1;k++){let x=r-(c+.75'],
  ['thread of the shirt',/let slub=\(vn2\([^;]*;m\.alb\*=1\.\+\.11\*slub;/,'let slub=0.;'],
  ['scratches on the helmet',/let ss=smoothstep\(\.972,[^\n]*?m\.alb\+=vec3f\(\.05\)\*scr;/,''],
  ['underside of the shoes','if(z<-.0045){let q=vec2f(fx+y,fx-y)','if(false){let q=vec2f(fx+y,fx-y)']];
const WORLD=[
  // the road: the shade is looked up once, not at two places of the way travelled
  ['shade along the way','let n=select(1,2,ml>foot*.6);','const n=1;'],
  ['fine cracks','let n=select(1,4,abs(ms.x)>px.x*.5+.008);','const n=1;'],
  // single leaves drawn into the green right before the camera
  ['single leaves','fn near1(gx:vec2f,gy:vec2f,mo:f32,j:f32)->bool{return ','fn near1(gx:vec2f,gy:vec2f,mo:f32,j:f32)->bool{return false&&']];
const POST=[
  // steadying: the four dots beside each one, not all eight
  ['steadying','for(var x=-1;x<=1;x++){let q=clamp(p+vec2i(x,y),vec2i(0),mx);let raw=','for(var x=-1;x<=1;x++){if(x*y!=0){continue;}let q=clamp(p+vec2i(x,y),vec2i(0),mx);let raw='],
  ['steadying, mean','m1/=9.;m2/=9.;','m1/=5.;m2/=5.;'],
  ['blur, steps','clamp(i32(pl*.28)+5,6,22)','clamp(i32(pl*.18)+4,5,11)'],
  ['blur, how far','for(var y=-9;y<=9;y++){for(var x=-9;x<=9;x++){let q=textureLoad(a,','for(var y=-6;y<=6;y++){for(var x=-6;x<=6;x++){let q=textureLoad(a,'],
  ['blur, smoothing','for(var i=-4;i<=4;i++){let g=select(-1.,1.,(i&1)!=0);let u=o.uv+st*f32(i)*.30','for(var i=-2;i<=2;i++){let g=select(-1.,1.,(i&1)!=0);let u=o.uv+st*f32(i)*.60'],
  // the lens draws no coloured rims
  ['lens',/if\(max\(abs\(ca\.x\)\/e\.x,abs\(ca\.y\)\/e\.y\)>\.12\)\{[^}]*\}/,'']];
const FX=[
  ['haze','let j=noiseT(o.p.xy);const n=14;','let j=noiseT(o.p.xy);const n=7;'],
  ['corners','var s=0.;const n=14;','var s=0.;const n=7;'],
  ['corners, smoothing','let b=vec2i(floor(q+.5));let mx=vec2i(textureDimensions(aoT))-1;','let b=vec2i(floor(q));let mx=vec2i(textureDimensions(aoT))-1;'],
  ['corners, smoothing 2','for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){let t=textureLoad(aoT,','for(var y=0;y<=1;y++){for(var x=0;x<=1;x++){let t=textureLoad(aoT,']];
const OF={rider:[COMMON,RIDER],own:[COMMON],world:[COMMON,WORLD],post:[POST],dust:[COMMON,FX]};
// c: the text of a shader, l: which one it is (mod() in main.js)
export const plain=(c,l)=>{for(const list of OF[l]||[])for(const[name,a,b]of list){const d=c.replace(a,()=>b);if(d===c)console.error('plain.js: not found in '+l+': '+name);c=d}return c};
