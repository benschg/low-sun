// What lies on the heights of the Albula pass, for the shaders of its two roads (run-albula-look.js): broken stone where the picture from the air is grey, snow that the summer has left, the bed of the lakes and their wet rim, and the blocks beside the road
// HEIGHTS: what alp (run-kueblis-look.js) needs for it. box: where the picture shows the bed of a lake and not its water, as [left, lower, right, upper], metres from the middle of the pictures
export const HEIGHTS=(PICS,box)=>{const f1=v=>v.toFixed(1),by=[...PICS].map((p,i)=>[p,i]).sort((a,b)=>b[0][3]-a[0][3]||a[1]-b[1]).map(q=>q[0]);return`
// metres of water over this place, below zero, or how far the shore is, up to .4 (build.mjs)
var<private> WTv:f32=.4;
// the finest picture from the air that shows a place: which one, how far across and up it lies there, and its side in metres
fn finest(q:vec2f)->vec4f{var o=vec4f(-1.);var e:vec2f;
${by.map(([l,x,y,s])=>` e=(q-vec2f(${f1(x)},${f1(y)}))/${f1(s)};if(all(abs(e-.5)<vec2f(.4965))){o=vec4f(${l}.,e,${f1(s)});}`).join('\n')}
 return o;}
fn photo(p:vec2f,s:f32)->vec3f{let k=finest(swiss(p));if(k.x<0.){return vec3f(-1.);}let g=s/k.w;return textureSampleGrad(tProp,sW,vec2f(k.y,1.-k.z),i32(k.x),vec2f(g,0.),vec2f(0.,g)).rgb;}
// the same, as sharp across the view as it is there, however flat one looks at the ground
fn photoA(p:vec2f,ga:vec2f,gb:vec2f)->vec3f{let k=finest(swiss(p));if(k.x<0.){return vec3f(-1.);}return textureSampleGrad(tProp,sW,vec2f(k.y,1.-k.z),i32(k.x),turnE(ga)/k.w,turnE(gb)/k.w).rgb;}
// the grass of the heights from a distance (albula/k2/pasture.py): hummocks, steps of the cattle, single stones, as light and dark against what lies around them. a picture from the air has a dot for every metre or two and looks smeared where one sees it at a flat angle
fn pasture(uv:vec2f,ga:vec2f,gb:vec2f)->vec3f{let s=min(length(ga),length(gb));let w=smoothstep(.09,.30,s);let k=nt(uv/61.+7.);var o=vec3f(0.);if(w<1.){o=gdn(8,uv/102.4+.37,ga/102.4,gb/102.4,k)*(1.-w);}if(w>0.){o+=gdn(8,uv/204.8,ga/204.8,gb/204.8,k)*w;}return clamp(o/.18,vec3f(.3),vec3f(2.4));}
// where a mountain keeps the sun off, the picture from the air is blue. the stone there is as grey as anywhere
fn grey_(c:vec3f)->vec3f{return mix(c,vec3f(lum3(c))*vec3f(1.03,1.,.95),.85*smoothstep(.96,1.12,c.b/max(c.r,.001)));}
// ground broken into stones, each with a flat top. xy: how it leans, z: how far its edge is, w: which one
fn rubble(p:vec2f)->vec4f{let i=floor(p);let f=p-i;var b=9.;var r0=vec2f(0.);var c0=vec2f(0.);
 for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){let g=vec2f(f32(x),f32(y));let c=i+g;let r=g+.12+.76*vec2f(h21(c+.37),h21(c+5.71))-f;let d=dot(r,r);if(d<b){b=d;r0=r;c0=c;}}}
 var e=9.;for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){let c=c0+vec2f(f32(x),f32(y));let r=c-i+.12+.76*vec2f(h21(c+.37),h21(c+5.71))-f;let q=r-r0;let l=dot(q,q);if(l>1e-5){e=min(e,dot(r+r0,q)*.5/sqrt(l));}}}
 return vec4f(h21(c0+11.3)-.5,h21(c0+23.9)-.5,e,h21(c0+41.7));}
// a field of broken stones seen from above (albula/k2/scree.py), its square of eight metres laid down so that it does not come back, and where it is finer the same at a third of the size. a: against its own mean, n: its relief
fn scree(uv:vec2f,ga:vec2f,gb:vec2f,fine:f32)->Gd{var o:Gd;let k=nt(uv/9.+3.);var c=gdn(7,uv/8.,ga/8.,gb/8.,k);var n=gnn(8,uv/8.,ga/8.,gb/8.,k);if(fine>.02){let k2=nt(uv/3.1+17.);let c2=gdn(7,uv/2.7,ga/2.7,gb/2.7,k2);let t=smoothstep(.25,.75,fine+(lum3(c2)-lum3(c))*1.6);c=mix(c,c2,t);n=mix(n,gnn(8,uv/2.7,ga/2.7,gb/2.7,k2),t);}o.a=c/.150;o.n=n;return o;}
// the same on a slope far off: stones as large as one can still tell apart. s: metres a dot of the picture covers
fn screeFar(uv:vec2f,ga:vec2f,gb:vec2f,s:f32)->Gd{var o:Gd;let w=smoothstep(.10,.45,s);let k=nt(uv/9.+3.);let k2=nt(uv/29.+5.);o.a=mix(gdn(7,uv/8.,ga/8.,gb/8.,k),gdn(7,uv/27.,ga/27.,gb/27.,k2),w)/.150;o.n=mix(gnn(8,uv/8.,ga/8.,gb/8.,k),gnn(8,uv/27.,ga/27.,gb/27.,k2),w);return o;}
// how far the ground moves from one dot of the picture to the next. close to the camera the plain difference is made of steps of half a millimetre, seven kilometres from the middle of the world, and the scans would be cut up into little squares
fn steps_(P:vec3f,G:vec3f)->mat2x3f{let a=dpdx(P);let b=dpdy(P);let e=P-F.cam.xyz;let t=dot(e,F.cF.xyz);if(t>16.){return mat2x3f(a,b);}let D=e/max(t,.05);let X=F.cR.xyz*2.*F.res.z;let Y=F.cU.xyz*-2.*F.res.w;let k0=dot(D,G);let k=select(min(k0,-.04),max(k0,.04),k0>0.);return mat2x3f(t*(X-D*dot(X,G)/k),t*(Y-D*dot(Y,G)/k));}
// ribs and gullies that run down a wall. q: along it and up, metres. 0 to 1
fn ribs(q:vec2f)->f32{let a=vn2(vec2f(q.x/67.,q.y/230.)+3.);let b=vn2(vec2f(q.x/24.+a*1.6,q.y/95.)+9.);let c=vn2(vec2f(q.x/9.+b*1.2,q.y/34.)+17.);return .48*(1.-2.*abs(a-.5))+.32*(1.-2.*abs(b-.5))+.20*c;}
// old snow. q: how much of it lies there, one half at its edge. x: whether there is any, y: how much dust it shows
fn firn(q0:f32,n2:f32,n3:f32,px:f32)->vec2f{let q=q0+((n2-.5)*.24+(n3-.5)*.13)*smoothstep(.12,.3,q0);let w=clamp(px*.10,.015,.12);return vec2f(smoothstep(.5-w,.5+w,q),smoothstep(.80,.50,q));}
// the bed of a lake whose picture shows only water: pale sand and stones along its shore, brown mud farther out. dp: metres of water over it
fn bedOf(uv:vec2f,dp:f32,px:f32)->vec3f{let m=vn2(uv*.23+5.)*.6+vn2(uv*.71+17.)*.4;return mix(vec3f(.225,.198,.138),vec3f(.082,.084,.050),smoothstep(.35,2.4,dp+(m-.5)*1.8))*(.82+.36*vn2(uv*1.7));}
fn bedShown(uv:vec2f)->f32{${box?`let q=swiss(uv);return step(${f1(box[0])},q.x)*step(q.x,${f1(box[2])})*step(${f1(box[1])},q.y)*step(q.y,${f1(box[3])});`:'return 0.;'}}
`};
// what comes into alp itself, after everything else that lies on the ground there. hd_: how hard it is, so that no light comes through it as through grass
export const LAID=`
 var hd_=0.;
 if(WTv>0.){let gk=smoothstep(8.,26.,d)*smoothstep(1.2,5.,dr)*(1.-wd)*(1.-rk)*mix(.45,1.,smoothstep(850.,1200.,P.z));if(gk>.02){a*=mix(vec3f(1.),pasture(uv,ga,gb),gk*1.3);}}
 if(P.z>1120.&&WTv>0.){let pc=photoA(uv,ga,gb);if(pc.x>=0.){let up_=smoothstep(1120.,1290.,P.z)*(1.-wd);let p0=photo(uv,7.);
  // tracks, tussocks and single stones on the pasture as the picture shows them, for that far off no scan has anything of its own
  a*=mix(1.,clamp(lum3(pc)/max(lum3(p0),.004),.55,1.8),.8*up_*(1.-rk)*smoothstep(3.,14.,d));
  let gy_=smoothstep(.60,.80,min(pc.b,pc.r*1.04)/max(pc.g,.001))*smoothstep(.030,.075,pc.g);let s0=gy_*up_*smoothstep(1.2,3.6,dr)*(1.-rk)*smoothstep(.62,.72,G.z);
  if(s0>.08){let s=scree(uv,ga,gb,smoothstep(.42,.62,vn2(uv*.071+3.)*.7+n1*.3));let sl=lum3(s.a);let sy=smoothstep(.40,.60,s0+(sl-1.)*.30+(n2-.5)*.34)*smoothstep(.08,.24,s0);let b=grey_(mix(p0,pc,smoothstep(.10,.45,px)));
   a=mix(a,clamp(mix(vec3f(lum3(b)),b,.5)*1.12,vec3f(.085),vec3f(.40))*mix(vec3f(sl),s.a,.6),sy);nn=mix(nn,s.n*vec3f(1.15,1.15,1.),sy);hd_=sy;}}}
 // snow that the summer has left: grey with dust along its edge, hollowed by the sun, and the ground beside it wet
 let sq=max(-wd0,0.);if(sq>.15){let sf=firn(sq,n2,n3,px);a*=mix(1.,.60,smoothstep(.20,.46,sq+(n3-.5)*.12)*(1.-sf.x));if(sf.x>0.){let c0=vn2(uv*1.7)*.62+vn2(uv*4.1+9.)*.38;let e=vec2f(.09,0.);let cx=vn2((uv+e)*1.7)*.62+vn2((uv+e)*4.1+9.)*.38;let cy=vn2((uv+e.yx)*1.7)*.62+vn2((uv+e.yx)*4.1+9.)*.38;let near_s=smoothstep(.35,.06,px);
  let du=sat(sf.y*(.35+.8*n3)+.50*smoothstep(.54,.26,c0)*mix(.30,1.,near_s)+.55*smoothstep(.50,.80,vn2(uv*vec2f(.21,.55)+n1*2.)*.7+vn2(uv*1.3+5.)*.3)*(.5+.5*n2));a=mix(a,mix(vec3f(.61,.635,.675),vec3f(.335,.305,.255),du*.62)*(.86+.12*vn2(uv*23.)+.10*vn2(uv*71.))*mix(1.,.80+.36*c0,.4+.6*near_s),sf.x);nn=mix(nn,vec3f((vec2f(c0)-vec2f(cx,cy))*2.2*near_s,1.),sf.x);hd_=max(hd_,sf.x);}}
 // the shore, dark where the water reaches it, and the bed below it
 if(WTv<.39){let dp=-WTv;let b=smoothstep(-.10,.015,dp+(n3-.5)*.09);a*=mix(1.,.56,smoothstep(-.33,-.06,dp+(n3-.5)*.15)*(1.-b));if(b>0.){let sw=bedShown(uv);var c=bedOf(uv,dp,px);if(sw>.5){c=max(photo(uv,max(px,.25)),vec3f(.012));}
  let peb=smoothstep(1.7,.15,dp+(n2-.5)*1.3);let g=gdn(5,uv/1.9,ga/1.9,gb/1.9,nt(uv/1.9));c*=mix(1.,clamp(lum3(g)/.20,.42,1.75),.16+.74*peb);let s=rubble(uv/.62+(n2-.5)*.6);let so=smoothstep(.10,.17,s.z)*step(.80-.25*peb,s.w)*smoothstep(.3,.08,px);c=mix(c,vec3f(.17,.165,.145)*(.6+.9*fract(s.w*9.7)),so*.85);
  a=mix(a,c,b);nn=mix(nn,mix(vec3f(0.,0.,1.),gnn(5,uv/1.9,ga/1.9,gb/1.9,nt(uv/1.9)),.25+.6*peb)+vec3f(s.xy*so,0.),b);hd_=max(hd_,b);}}
`;
// the blocks (schiers/k2/blocks.mjs). a.x: 1 on a broken edge, a.y: how high up on it, 0 where the ground is. sd: a number of its own, of which stone it is, 0 granite, 1 limestone, and half its length in metres
export const FALL=`// a scan laid on a stone from three sides, in metres and not in sizes of the stone. xyz: its relief, w: light and dark
fn three(l:i32,q:vec3f,w:vec3f,gx:vec3f,gy:vec3f)->vec4f{var h=vec3f(0.);var t=0.;
 if(w.x>.06){t+=w.x*lum3(gd(l,q.yz,gx.yz,gy.yz));let k=gn(l,q.yz,gx.yz,gy.yz);h+=w.x*vec3f(0.,k.x,k.y);}
 if(w.y>.06){t+=w.y*lum3(gd(l,q.xz,gx.xz,gy.xz));let k=gn(l,q.xz,gx.xz,gy.xz);h+=w.y*vec3f(k.x,0.,k.y);}
 if(w.z>.06){t+=w.z*lum3(gd(l,q.xy,gx.xy,gy.xy));let k=gn(l,q.xy,gx.xy,gy.xy);h+=w.z*vec3f(k.x,k.y,0.);}return vec4f(h,t);}
@fragment fn fsFall(o:VO)->FO{let P=o.w;let V=normalize(F.cam.xyz-P);let L=F.sun.xyz;let E=F.sunE.rgb;let G=normalize(o.n);near_(F.brd.x,.5);let r=o.sd.x;let lime=select(0.,.76,o.sd.y>.501)+.22*fract(r*5.3);let q=P+vec3f(r*31.,r*57.,r*23.);let st_=steps_(P,G);let gx=st_[0]*F.cF.w;let gy=st_[1]*F.cF.w;let px=max(length(gx),length(gy));
 var w=pow(abs(G),vec3f(5.));w/=w.x+w.y+w.z;var N=G;var lu=1.;let f=smoothstep(.42,.07,px);
 if(f>0.){let a=three(4,q/1.9,w,gx/1.9,gy/1.9);let b=three(2,q/.9+.31,w,gx/.9,gy/.9);lu=mix(1.,clamp(a.w/.165,.42,1.75)*mix(1.,clamp(b.w/.115,.55,1.55),.45),f);let h=a.xyz*.85+b.xyz*.55;N=normalize(G+(h-G*dot(h,G))*.85*f);}
 // where on the stone: along its face
 let u=select(select(q.xy,q.xz,w.y>max(w.x,w.z)),q.yz,w.x>max(w.y,w.z));let far=smoothstep(.5,.12,px);let l1=mix(.5,vn2(u*2.1)*.55+vn2(u*6.3+4.)*.45,far);let l2=mix(.5,vn2(u*.9+9.)*.55+vn2(u*4.3+21.)*.45,far);let up=sat(N.z*.7+.4);
 var alb=mix(vec3f(.205,.202,.193),vec3f(.258,.253,.238),lime)*(.74+.50*fract(r*7.31))*mix(vec3f(1.02,1.,.93),vec3f(.97,1.,1.02),fract(r*3.7))*lu;
 // granite grows yellow-green and black lichen, limestone only black, and rust runs down it
 alb=mix(alb,vec3f(.190,.215,.060)*(.65+.5*lu),smoothstep(.56,.68,l1)*(.30+.55*up)*(1.-lime)*(1.-.8*o.a.x));alb=mix(alb,vec3f(.058,.059,.058)*(.6+.6*lu),smoothstep(.55,.75,l2)*.62*(1.-.7*o.a.x));alb=mix(alb,alb*vec3f(1.13,.97,.76),smoothstep(.55,.78,vn2(u*vec2f(1.3,.35)+40.))*.5);
 alb*=1.+.26*o.a.x*far;
 // below the last trees it is darker, and moss lies on it
 let low_=smoothstep(1410.,1190.,P.z);if(low_>0.){alb*=mix(1.,.74,low_);let mo=smoothstep(.40,.60,sat(N.z)*.40+vn2(u*1.9+60.)*.34+vn2(u*7.3+11.)*.18-.05)*low_;alb=mix(alb,vec3f(.040,.058,.016)*(.55+.9*vn2(u*17.)),mo*.86);}
 // at its foot earth clings to it and little light comes in
 let low=smoothstep(.42,-.04,o.a.y);alb=mix(alb,vec3f(.105,.088,.064)*(.6+.5*lu),low*.5);let ao=mix(1.,.36,low*mix(1.,.35,sat(G.z)));
 let nl=dot(N,L);let sh=shadowW(P,G,noiseT(o.p.xy),6,o.l.w)*shadowR(P,G,o.p.xy).x*carS(P)*step(-.04,dot(G,L));let nv=max(dot(N,V),.03);
 let dir=clamp(lum3(env(N,0))/max(up0(),1e-5),.38,1.05);let am=alb*mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.92),o.l.rgb,.42)*facing(N.z)*dir*ao*SHADY;
 var c=(alb/PI*sat(nl)*mix(1.,ao,.35)+sunSpec(N,V,L,.86,vec3f(.035)))*E*sh+am;c+=envR(reflect(-V,N),.86)*envB(vec3f(.035),.86,nv)*sat(lum3(o.l.rgb)/up0())*ao*.6;
 var fo:FO;fo.v=vel(o,1.-.62*close(P),shr(am,c)*.8);fo.c=vec4f(fog(c,P),1.);return fo;}
`;
// a block leans with the slope it lies on (schiers/k2/blocks.mjs): the two bytes that bend a tree elsewhere say which way and how far. for inst and for the normals in vsI
export const LEAN=[['fn inst(v:VI,i:IN)->vec3f{',`fn tilted(i:IN,v:vec3f)->vec3f{let by=floor(i.i1.z*255.+.5);let az=(by-128.*step(127.5,by))*.0490874;let t=max(i.i1.w-.50196,0.)*1.577;let d=vec2f(cos(az),sin(az));let a=dot(v.xy,d);let c=cos(t);let s=sin(t);return vec3f(v.xy+d*(a*c+v.z*s-a),v.z*c-a*s);}
fn inst(v:VI,i:IN)->vec3f{if(v.a.w<-6.5){return i.i0.xyz+tilted(i,turn(i,v.p*sc(i.i0.w)));}`],[' var N=turn(i,v.n);\n',' var N=turn(i,v.n);if(v.a.w<-6.5){N=tilted(i,N);}\n']];
// running water beside the road: a stony bed under half a metre of it, green where it is deeper, and white only where it breaks. in place of the milk with white spots it is elsewhere
export const BROOK=['alb=mix(vec3f(.060,.105,.105),vec3f(.62,.66,.66),smoothstep(.62,.82,vn2(q*1.6+vec2f(t*1.1,-t))*.6+vn2(q*.31)*.45));rough=.12;',`let dq=.12+.62*smoothstep(.25,.75,vn2(P.xy*.19+3.)*.6+vn2(P.xy*.53)*.4);let bx=nt(P.xy/2.4);let bg=gdn(7,P.xy/2.4,px_/2.4,py_/2.4,bx)/.15;alb=vec3f(.215,.195,.150)*mix(vec3f(lum3(bg)),bg,.5)*(.72+.55*vn2(P.xy*.41+8.))*exp(-vec3f(1.05,.27,.38)*dq*1.7)+vec3f(.002,.008,.007)*(1.-exp(-dq*2.));
  let fo=smoothstep(.60,.80,vn2(P.xy*2.9+vec2f(t*3.1,-t*2.3))*.55+vn2(P.xy*7.1+vec2f(-t*4.,t*3.))*.45)*smoothstep(.50,.72,vn2(P.xy*.27+11.)*.72+vn2(P.xy*.9+vec2f(t*.5,-t*.3))*.28);alb=mix(alb,vec3f(.52,.56,.56),fo*.8);rough=mix(.10,.55,fo);tn=vec3f(w*.10+(vec2f(vn2(P.xy*2.3+vec2f(t*1.9,t*.9)),vn2(P.xy*2.9+vec2f(-t*1.1,t*2.1)+9.))-.5)*.26,1.);`];
// noise that also holds far from the middle of the world. the one of the coast counts in steps too wide there: at the pass, seven kilometres out, only one or two values are left of it
export const HASH=['fn h21(p:vec2f)->f32{var q=fract(p*vec2f(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}','fn h21(p:vec2f)->f32{var q=fract(vec3f(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}'];
