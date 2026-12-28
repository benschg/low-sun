// The lakes beside a road: clear water that one sees through. Its flat top (mesh 'lake' of the world, laid by schiers/k2/build.mjs) is drawn after all that is solid, from the picture so far, in which the bed lies as if it were dry.
// For every dot of the water: which place of the bed one sees there, for the look is bent down into the water, however flat it comes in; how much of its light is left on the way down and up again, red goes first; what the water itself gives back of the sun, green and blue;
// and over it what it mirrors, looked for in the picture itself (mirror), or, where the picture ends, in the surroundings of the road
export const LAKE=/*wgsl*/`
@group(1) @binding(0) var dep_:texture_depth_2d; // how far off everything is: .05 / metres, 0 for the sky
@group(1) @binding(1) var col_:texture_2d<f32>;  // the picture without water
struct LO{@invariant @builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) a:vec2f,@location(2) c:vec4f,@location(3) q:vec4f,@location(4) l:vec4f};
struct FO{@location(0) c:vec4f,@location(1) v:vec4f};
// a.x: metres of water below zero, metres to the shore above. a.y: how wide the lake is. l: the light of the sky on it, and how much sun it gets
@vertex fn vsLake(@location(0) p:vec3f,@location(1) n:vec3f,@location(2) a:vec4f,@location(5) l:vec4f)->LO{var o:LO;let W=vec4f(p,1.);o.p=F.vp*W;o.w=p;o.a=a.xy;o.c=F.vpN*W;o.q=F.vpP*W;o.l=l;return o;}
fn lum3(c:vec3f)->f32{return dot(c,vec3f(.2126,.7152,.0722));}
fn deepAt(uv:vec2f)->f32{let s=vec2f(textureDimensions(dep_));return textureLoad(dep_,vec2i(clamp(uv*s,vec2f(0.),s-1.)),0);}
fn seenAt(uv:vec2f)->vec3f{return textureSampleLevel(col_,sL,uv,0.).rgb;}
// where a place shows in the picture, and how far off it is
fn onto(Q:vec3f)->vec3f{let c=F.vp*vec4f(Q,1.);let w=max(c.w,1e-3);return vec3f(c.xy/w*vec2f(.5,-.5)+.5,w);}
// what one meets who goes from P in direction R: the way is followed over the picture, where one over the distance runs evenly, down to nothing at the point all ways of this direction run to. a: whether anything was met
const MIRROR=22;
fn mirror(P:vec3f,R:vec3f,j:f32)->vec4f{let a=F.vp*vec4f(P,1.);let d=F.vp*vec4f(R,0.);if(MIRROR==0||d.w<.03){return vec4f(0.);}
 let s0=a.xy/a.w;let e=d.xy/d.w-s0;let up=e>vec2f(0.);let b=(select(vec2f(-1.),vec2f(1.),up)-s0)/select(min(e,vec2f(-1e-5)),max(e,vec2f(1e-5)),up);let k=min(1.,min(b.x,b.y));let i0=.05/a.w;let o0=s0*vec2f(.5,-.5)+.5;let o1=e*vec2f(.5,-.5);var u0=0.;
 for(var i=0;i<MIRROR;i++){let u1=k*pow((f32(i)+j)/f32(MIRROR),1.3)+.0012;if(u1>=k){break;}
  if(deepAt(o0+o1*u1)>i0*(1.-u1)*1.002){var lo=u0;var hi=u1;for(var m=0;m<5;m++){let h=(lo+hi)*.5;if(deepAt(o0+o1*h)>i0*(1.-h)*1.002){hi=h;}else{lo=h;}}
   let q=o0+o1*hi;let zr=.05/(i0*(1.-hi));let zs=.05/deepAt(q);if(zr-zs<.8+.12*zr){let r=min(q,1.-q);return vec4f(seenAt(q),smoothstep(0.,.05,min(r.x,r.y)));}}
  u0=u1;}
 if(k>=1.&&deepAt(o0+o1)<=0.){return vec4f(seenAt(o0+o1),1.);}return vec4f(0.);}
// the sun gathered by the ripples into a moving net of bright lines on the bed
fn nets(p:vec2f,t:f32)->f32{let w=vec2f(vn2(p*.9+vec2f(t*.31,4.)),vn2(p*.9+vec2f(9.,-t*.27)))*1.3;let a=1.-abs(2.*vn2(p*1.7+w+vec2f(t*.22,-t*.13))-1.);let b=1.-abs(2.*vn2(p*2.9-w*1.4+vec2f(-t*.19,t*.24)+31.)-1.);return pow(a,7.)*.9+pow(b,6.)*.55+pow(a*b,4.)*.8;}
@fragment fn fsLake(o:LO)->FO{let P=o.w;let C=F.cam.xyz;let e=P-C;let d=length(e);let V=-e/d;let L=F.sun.xyz;let E=F.sunE.rgb;let t=F.t.x;near_(F.brd.x,.5);
 // hardly any wind: long smooth stretches, and patches where it ruffles the water
 let u1=(P.xy+vec2f(.34,-.18)*t)/17.;let u2=(rot2(.7)*P.xy+vec2f(-.11,.22)*t)/5.3;let u3=(rot2(-1.1)*P.xy+vec2f(.09,.10)*t)/1.9;
 let r1=textureSampleBias(tGN,sW,u1,7,F.pF.w).rgb*2.-1.;let r2=textureSampleBias(tGN,sW,u2,7,F.pF.w).rgb*2.-1.;let r3=textureSampleBias(tGN,sW,u3,7,F.pF.w).rgb*2.-1.;
 let wnd=smoothstep(.40,.78,vn2(P.xy*.017+vec2f(t*.011,3.))*.62+vn2(P.xy*.052+vec2f(7.,-t*.017))*.38);let am=.10+.90*wnd;
 let sl=(r1.xy*.018+(r2.xy*rot2(.7))*.034+(r3.xy*rot2(-1.1))*.040)*am;var N=normalize(vec3f(-sl,1.));let lost=smoothstep(1.,50.,length(fwidth(u3))*1024.*F.cF.w);let ms=(.00006+.0016*lost)*am*am;
 N=normalize(N+V*max(.02-dot(N,V),0.));let nv=max(dot(N,V),.02);
 // the look goes on into the water, bent down: through h metres of it at this place, and then as deep as the bed lies where it gets to
 let B1=C+e*(o.p.z/max(textureLoad(dep_,vec2i(o.p.xy),0),1e-9));
 let T=refract(-V,N,.7502);let dn=max(-T.z,.3);var B=B1;var uv=o.p.xy/vec2f(textureDimensions(dep_));var h=max(P.z-B1.z,0.);var hq=clamp(-o.a.x,0.,h);
 for(var i=0;i<2;i++){let Q=P+T*(hq/dn);let s=onto(Q);let q=C+(Q-C)*(.05/max(deepAt(s.xy),1e-9)/s.z);let w=P.z-q.z;if(w<.004||any(s.xy<vec2f(0.))||any(s.xy>vec2f(1.))){break;}uv=s.xy;B=q;h=w;hq=min(w,40.);}
 // what is left of the light. K: how much each metre takes of red, green and blue
 let K=vec3f(.40,.062,.074);let sz=sqrt(1.-(1.-L.z*L.z)*.5628);let way=h/dn;let sh=shadowW(P,vec3f(0.,0.,1.),noiseT(o.p.xy),4,o.l.w);let left=exp(-K*(way+h/mix(.85,sz,o.l.w)));
 var bed=max(seenAt(uv)-fog(vec3f(0.),B),vec3f(0.))*left;
 let nt=smoothstep(70.,14.,d)*smoothstep(.04,.35,h)*smoothstep(4.,1.2,h)*o.l.w;if(nt>.01){let g=B.xy+L.xy/max(L.z,.2)*h*.6;bed*=1.+nt*(nets(g*1.15,t)*1.9-.42);}
 // what the water gives back itself: the deeper, the more, and it is green over sand and blue over the hole
 let on=o.l.rgb*1.1+E*L.z*.75*o.l.w;let body=mix(vec3f(.0040,.050,.046),vec3f(.0022,.026,.036),smoothstep(3.,11.,h))*on*(1.-exp(-(K+vec3f(.10,.05,.05))*way*1.5));
 // and what it mirrors. it is shown a little less bright than it is, as through the glass one turns before a lens to see into the water
 let film=smoothstep(.0,.05,max(P.z-B1.z,0.));let fr=(.02+.98*pow(1.-max(nv,sqrt(ms)*.6),5.))*.66*film;var R=reflect(-V,N);R=normalize(vec3f(R.xy,abs(R.z)+.004+sqrt(ms)));
 let m=mirror(P,R,noiseT(o.p.xy+7.));let mir=mix(envR(R,.0),m.rgb,m.a);let gl=min(sunSpec(N,V,L,sqrt(sqrt(ms*2.)),vec3f(.02)),vec3f(9.))*E*sh*film;
 var fo:FO;fo.c=vec4f(bed*(1.-fr)+fog(body*(1.-fr)+mir*fr+gl,P),1.);let v0=o.c.xy/o.c.w;let v1=o.q.xy/max(o.q.w,1e-3);fo.v=vec4f((v0-v1)*vec2f(.5,-.5),1.,0.);return fo;}
`;
