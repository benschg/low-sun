// How the land of the road to Küblis is coloured: the shaders of the coast, with green meadows, spruce wood, grey limestone and snow in place of dry grass and brush, a white broken line down the middle of the road, and the houses, fences and barriers (fsTun)
// the land as it looks from the air (swisstopo, SWISSIMAGE), with the midday sun of the photographs taken out: layer 19 is the slope itself, 28 its upper part round Tratza, 29 the slope from the fork down to Schiers (4.1 m a point), 20 to 23 the valley, 24 to 27 the mountains. beside each lies which way the ground faces there and how much of the evening sun reaches it
// x and y of this world turned back to the compass, metres from the middle of these pictures (2777050, 1199500)
import {PANZER} from './run-kueblis-course.js';import {FRONT} from './fronts.js';
const T_=119*Math.PI/180,n6=v=>v.toFixed(6),AIR=`
const CT=${n6(Math.cos(T_))};const ST=${n6(Math.sin(T_))};
struct Ae{a:vec3f,n:vec3f,v:f32};
fn swiss(p:vec2f)->vec2f{return vec2f(p.x*CT-p.y*ST-934.139610,p.y*CT+p.x*ST+984.361011);}
fn turnE(g:vec2f)->vec2f{return vec2f(g.x*CT-g.y*ST,-(g.y*CT+g.x*ST));}
fn aeAt(l:i32,q:vec2f,b:vec2f,z:f32,ga:vec2f,gb:vec2f)->Ae{var o:Ae;let u=clamp((q-b)/z,vec2f(.0006),vec2f(.9994));let uv=vec2f(u.x,1.-u.y);o.a=textureSampleGrad(tProp,sW,uv,l,ga/z,gb/z).rgb;let k=textureSampleGrad(tPropN,sW,uv,l,ga/z,gb/z).rgb;let e=k.xy*2.-1.;o.n=vec3f(e.x*CT+e.y*ST,e.y*CT-e.x*ST,sqrt(max(1.-dot(e,e),.02)));o.v=k.z;return o;}
fn mixA(a:Ae,b:Ae,t:f32)->Ae{var o:Ae;o.a=mix(a.a,b.a,t);o.n=mix(a.n,b.n,t);o.v=mix(a.v,b.v,t);return o;}
fn aer(P:vec3f,gx:vec2f,gy:vec2f)->Ae{let q=swiss(P.xy);let ga=turnE(gx);let gb=turnE(gy);let i=select(vec2i(0),vec2i(1),q>vec2f(0.));let k=i.x+2*i.y;let e=abs(q+vec2f(550.,30.));let wA=smoothstep(1795.,1640.,max(e.x,e.y))*smoothstep(1500.,700.,distance(F.cam.xyz,P));let wB=smoothstep(4780.,4400.,max(abs(q.x),abs(q.y)));var o:Ae;
 if(wB<1.){o=aeAt(24+k,q,vec2f(i)*14400.-14688.,14976.,ga,gb);}if(wB>0.&&wA<1.){let b=aeAt(20+k,q,vec2f(i)*4800.-4896.,4992.,ga,gb);if(wB<1.){o=mixA(o,b,wB);}else{o=b;}}let e3=abs(q+vec2f(3850.,-3100.));let wS=smoothstep(2095.,1940.,max(e3.x,e3.y))*smoothstep(1500.,700.,distance(F.cam.xyz,P));if(wS>0.&&wA<1.){let a=aeAt(29,q,vec2f(-5950.,1000.),4200.,ga,gb);o=mixA(o,a,wS);}let e2=abs(q+vec2f(550.,-1770.));let wN=smoothstep(1795.,1640.,max(e2.x,e2.y))*smoothstep(1500.,700.,distance(F.cam.xyz,P));if(wN>0.&&wA<1.){let a=aeAt(28,q,vec2f(-2350.,-30.),3600.,ga,gb);o=mixA(o,a,wN);}if(wA>0.){let a=aeAt(19,q,vec2f(-2350.,-1830.),3600.,ga,gb);if(wA<1.){o=mixA(o,a,wA);}else{o=a;}}return o;}
// how the fields near by differ in colour: the same picture, out of focus, against the usual green
fn tint(l:i32,u:vec2f,s:f32)->vec3f{return clamp(textureSampleGrad(tProp,sW,vec2f(u.x,1.-u.y),l,vec2f(s,0.),vec2f(0.,s)).rgb/vec3f(0.0718,0.1420,0.0342),vec3f(.55),vec3f(2.1));}
fn field(p:vec2f)->vec3f{let q=swiss(p);let e=abs(q+vec2f(550.,30.));let e2=abs(q+vec2f(550.,-1770.));let north=q.y>860.;let u=(q-vec2f(-2350.,select(-1830.,-30.,north)))/3600.;let w=smoothstep(-2200.,-2320.,q.x);var c=vec3f(1.);if(w<1.){c=mix(c,tint(select(19,28,north),u,.0028),step(select(max(e.x,e.y),max(e2.x,e2.y),north),1790.));}
 if(w>0.){let s=(q-vec2f(-5950.,1000.))/4200.;c=mix(c,mix(vec3f(1.),tint(29,s,.0024),step(max(abs(s.x-.5),abs(s.y-.5)),.497)),w);}return c;}
// a scan laid down so that it never repeats: every patch of ground takes it from another place, and one runs over into the next
fn nt(uv:vec2f)->vec3f{let l=(vn2(uv*.43+3.7)*.6+vn2(uv*1.13+9.)*.4)*9.;let i=floor(l);return vec3f(i,fract(l),0.);}
fn off_(i:f32)->vec2f{return fract(sin(vec2f(i*127.1+3.1,i*311.7+1.7))*43758.5453);}
fn gdn(l:i32,uv:vec2f,ga:vec2f,gb:vec2f,k:vec3f)->vec3f{let a=gd(l,uv+off_(k.x),ga,gb);let b=gd(l,uv.yx+off_(k.x+1.),ga.yx,gb.yx);let t=smoothstep(.25,.75,k.y+.9*(lum3(b)-lum3(a))/(lum3(a)+lum3(b)+.001));return mix(a,b,t);}
fn gnn(l:i32,uv:vec2f,ga:vec2f,gb:vec2f,k:vec3f)->vec3f{let a=gn(l,uv+off_(k.x),ga,gb);let b=gn(l,uv.yx+off_(k.x+1.),ga.yx,gb.yx);return mix(a,vec3f(b.yx,b.z),smoothstep(.25,.75,k.y));}
`;
const GROUND=`
fn keep(l:vec3f,P:vec3f)->vec3f{return l;}
struct Gd{a:vec3f,n:vec3f,k:f32};
// what lies at a place. P, G: where, and which way it faces. wd: how much wood stands there, rk: how much bare rock, dr: metres from the road's edge, ga, gb: the sides of the pixel on the map
fn alp(P:vec3f,G:vec3f,wd0:f32,rk0:f32,dr:f32,ga:vec2f,gb:vec2f)->Gd{var o:Gd;let uv=P.xy;let d=distance(F.cam.xyz,P);let px=max(length(ga),length(gb));
 let n0=fb2(uv*.0105+3.);let n1=fb2(uv*.047+11.);let n2=fb2(uv*.31+5.);let n3=vn2(uv*1.7);
 // meadow: the scan without a repeat, coloured field by field as they are from the air
 let k1=nt(uv/2.9);let t=gdn(3,uv/2.9,ga/2.9,gb/2.9,k1);let sm=smoothstep(.02,.22,px);let fd=mix(vec3f(1.),field(uv),smoothstep(1.,9.,dr));
 var a=mix(t,mix(vec3f(0.0759,0.1435,0.0189),t,.35),sm)*mix(vec3f(.90,.97,.84),vec3f(1.10,1.03,1.),n0)*(.86+.28*n1)*fd;var nn=gnn(3,uv/2.9,ga/2.9,gb/2.9,k1)*vec3f(.9,.9,1.);
 let tus=vn2(uv*.9+3.)*.6+vn2(uv*2.3)*.4;a*=mix(1.,.70+.6*tus,smoothstep(.8,.1,px));
 // the floor of the wood, and seen from afar its crowns
 let wd=smoothstep(.34,.62,wd0+(n2-.5)*.45);if(wd>.01){let f=gd(1,uv/2.1,ga/2.1,gb/2.1)*vec3f(.86,.84,.80);let far=smoothstep(170.,420.,d);let cr=vn2(uv*.17)*.55+vn2(uv*.43+7.)*.45;let c=mix(vec3f(.018,.028,.013),vec3f(.048,.066,.026),cr)*(.8+.5*n0);a=mix(a,mix(f,c,far),wd);nn=mix(nn,mix(gn(1,uv/2.1,ga/2.1,gb/2.1),vec3f((vec2f(vn2(uv*.17+vec2f(.25,0.)),vn2(uv*.17+vec2f(0.,.25)))-vn2(uv*.17))*-7.,.6),far),wd);}
 // bare stone where it is steep, scree below it, and snow on the heights
 let st=1.-G.z;let rk=sat(smoothstep(.23,.40,st+(n1-.5)*.22+(n2-.5)*.10)*smoothstep(3.,12.,dr)+rk0*.0)*(1.-.75*wd*smoothstep(.55,.35,st));if(rk>.01){let ku=vec2f(max(px,1e-4),0.);let kv=ku.yx;let wx=smoothstep(-.12,.12,abs(G.x)-abs(G.y));let ua=vec2f(P.y,P.z);let ub=vec2f(P.x,P.z);let r1=mix(gd(4,ub/7.3,ku/7.3,kv/7.3),gd(4,ua/7.3,ku/7.3,kv/7.3),wx);let r2=mix(gd(2,ub/vec2f(61.,43.)+.5*n0,ku/52.,kv/52.),gd(2,ua/vec2f(61.,43.)+.5*n0,ku/52.,kv/52.),wx);let u=mix(ub,ua,step(.5,wx));let c=lum3(r1)/.17*mix(.55,1.25,sat(lum3(r2)/.30))*mix(vec3f(.215,.212,.205),vec3f(.165,.170,.178),n0);a=mix(a,c,rk);nn=mix(nn,vec3f(gn(4,u/7.3,ku/7.3,kv/7.3).xy*1.2,.7),rk);}
 a=mix(a,lum3(a)*vec3f(1.35,1.16,.72)*.9,smoothstep(980.,1400.,P.z)*(1.-rk)*(1.-wd)*.7);
 let sn=smoothstep(1760.,2060.,P.z+230.*(n1-.5)+80.*(n2-.5))*smoothstep(.40,.66,G.z+.12*(n2-.5));a=mix(a,vec3f(.78,.80,.84),sn);nn=mix(nn,vec3f(0.,0.,1.),sn*.8);
 // gravel along the asphalt, trodden into the grass
 let gv=1.-smoothstep(.04,.46,dr+(n3-.5)*.7+(n2-.5)*.5);if(gv>.01){let g=gd(5,uv/1.5,ga/1.5,gb/1.5);let l=lum3(g);let k=gv*smoothstep(.0,.13,l+gv*.16-lum3(t)*.3);a=mix(a,mix(vec3f(l),g,.4)*min(1.,.22/max(l,.01))*vec3f(1.10,1.05,.98),k);nn=mix(nn,gn(5,uv/1.5,ga/1.5,gb/1.5),k);}
 o.a=a;o.n=nn;o.k=max(rk,wd*.5);return o;}
fn alpN(G:vec3f,nn:vec3f,s:f32)->vec3f{let T=normalize(vec3f(1.,0.,0.)-G*G.x);let B=cross(G,T);return normalize(G*max(nn.z,.25)+(T*nn.x+B*nn.y)*s);}
`,TERR=`@fragment fn fsTerr(o:VO)->FO{let V=normalize(F.cam.xyz-o.w);near_(o.a.x*.025,.5);let L=F.sun.xyz;let G=normalize(o.n);let P=o.w;let vv=vel(o,1.,0.);let mvs=length(F.cam.xyz-F.camP.xyz)*F.t.z;let bl=mvs*sat(length(vv.xy)*F.res.x*F.t.z/40.);
 let px=dpdx(P.xy);let py=dpdy(P.xy);let go=F.cam.xy-F.camP.xy;let t=select(vec2f(1.,0.),go/max(length(go),1e-6),length(go)>1e-4);let n=vec2f(-t.y,t.x);let ga=t*max(max(abs(dot(px,t)),abs(dot(py,t)))*F.cF.w,bl*.22);let gb=n*max(abs(dot(px,n)),abs(dot(py,n)))*F.cF.w;
 let g=alp(P,G,o.a.w,0.,abs(o.a.y)-4.1,ga,gb);let N=alpN(G,g.n,1.1);let alb=g.a;
 let sh=shadowW(P,G,noiseT(o.p.xy),8,o.l.w)*carS(P)*looS(P);let un=under(P,G);let sr=shadowR(P,N,o.p.xy).x*bodS(P)*pressed(un);let E=F.sunE.rgb;let nl=dot(N,L);let gl_=max(dot(G,L),0.);
 // blades stand up, so a low sun lights a meadow more than flat ground, and shines through it from behind
 let soft_=mix(sat(nl),sat(nl*.6+.4)*smoothstep(-.02,.10,dot(G,L))*.62,.75*(1.-g.k));let back=pow(sat(dot(-V,L)),4.)*(1.-g.k);
 var c=alb/PI*E*(soft_+back*.35*smoothstep(-.02,.1,gl_))*sh*sr;let oc=(.55+.45*g.n.z)*mix(un,1.,.72*sh*sr)*looAO(P,G);let am=alb*mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.90),o.l.rgb,.45)*oc;c+=am;
 var fo:FO;fo.c=vec4f(fog(c,P),1.);fo.v=vec4f(vv.xy,vv.z*(1.-.5*close(P)),shr(am,c));return fo;}
`,FAR=`@fragment fn fsFar(o:VO)->FO{let V=normalize(F.cam.xyz-o.w);let L=F.sun.xyz;let E=F.sunE.rgb;let G=normalize(o.n);near_(F.brd.x,.5);let P=o.w;let d=distance(F.cam.xyz,P);let ga=dpdx(P.xy)*F.cF.w;let gb=dpdy(P.xy)*F.cF.w;let pz=max(length(dpdx(P)),length(dpdy(P)));let fr=smoothstep(110.,330.,d);
 var alb=vec3f(0.);var N=G;var soft=0.;var vs=o.l.w;var crown_=0.;
 if(fr<1.){let g=alp(P,G,o.a.y,o.a.w,o.a.x,ga,gb);alb=g.a;N=alpN(G,g.n,1.1);soft=1.-g.k;}
 let away=o.a.z>.5;if(away){// the ranges far beyond: snow, with rock where it is too steep to lie, and dark woods below it
  let q=P.xy;let r1=fb2(q*.00135+3.);let r2=fb2(q*.0047+vec2f(P.z*.003,9.));let r3=fb2(q*.013+vec2f(5.,P.z*.011));let ds=length(swiss(q));let line=mix(1560.,820.,smoothstep(13000.,24000.,ds));
  let sl=1.-G.z;let rock=smoothstep(.20,.40,sl+(r2-.5)*.34+(r3-.5)*.26);let sn=smoothstep(line-130.,line+170.,P.z+300.*(r1-.5)+130.*(r2-.5));let low=mix(vec3f(.040,.062,.030),vec3f(.115,.120,.070),smoothstep(line-900.,line-150.,P.z+300.*(r2-.5)));let stone=vec3f(.150,.148,.155)*(.7+.6*r3);
  alb=mix(mix(low,stone,rock*smoothstep(line-700.,line-200.,P.z)),mix(vec3f(.80,.83,.88),stone,rock*.80),sn);let bx=fb2(q*.0047+vec2f(P.z*.003+.12,9.))-r2;let by=fb2(q*.0047+vec2f(P.z*.003,9.12))-r2;N=normalize(G+vec3f(-bx,-by,0.)*2.6);soft=(1.-sn)*.5;vs=o.l.w;}
 if(fr>0.&&!away){let e=aer(P,ga,gb);var c=e.a;let l=lum3(c);
  // what the photograph is too coarse to show: stones on the bare slopes, tussocks on the green ones, crowns in the woods. wood is dark, rock is grey
  let dkw=smoothstep(.062,.030,l)*step(c.r,c.g*1.12);let gry=smoothstep(.55,.80,min(c.b/max(c.g,.001),c.r/max(c.g,.001)))*smoothstep(.07,.15,l);
  let fa=smoothstep(14.,3.,pz);var dt=vec3f(0.);
  if(gry>.02&&fa>0.){let wx=smoothstep(-.12,.12,abs(G.x)-abs(G.y));let u=mix(vec2f(P.x,P.z),vec2f(P.y,P.z),step(.5,wx));let pp=vec2f(pz,0.);let r1=gd(4,u/19.+off_(floor(dot(P.xy,vec2f(.011,.007)))),pp/19.,pp.yx/19.);let r2=gd(2,u/67.,pp/67.,pp.yx/67.);c=mix(c,c*clamp(lum3(r1)/.17*.55+lum3(r2)/.30*.55,.45,1.6),gry*fa*.85);dt+=vec3f(gn(4,u/19.,pp/19.,pp.yx/19.).xy,0.)*gry*fa*.9;}
  let m1=vn2(P.xy*.21)*.6+vn2(P.xy*.57+3.)*.4;let m2=vn2(P.xy*.055+7.);let fg=smoothstep(5.,1.,pz)*(1.-gry);c*=1.+(m1-.5)*mix(.34,1.25,dkw)*fg+(m2-.5)*.22*smoothstep(22.,6.,pz)*(1.-dkw);
  let bx=vn2(P.xy*.21+vec2f(.35,0.))-vn2(P.xy*.21);let by=vn2(P.xy*.21+vec2f(0.,.35))-vn2(P.xy*.21);dt+=vec3f(-bx,-by,0.)*dkw*3.2*smoothstep(6.,1.5,pz);
  let sn=smoothstep(1690.,1960.,P.z+640.*smoothstep(4200.,12000.,length(swiss(P.xy)))+230.*(fb2(P.xy*.0047+11.)-.5)+90.*(m2-.5))*smoothstep(.40,.68,e.n.z+.12*(m1-.5));c=mix(c,vec3f(.76,.79,.84),sn*.92);
  let n=normalize(normalize(e.n)+dt*.55);alb=mix(alb,c*mix(vec3f(1.02,.98,.80),vec3f(1.),max(gry,sn)),fr);N=normalize(mix(N,n,fr));soft=mix(soft,(1.-gry)*(1.-sn),fr);vs=mix(vs,e.v,smoothstep(150.,420.,d));crown_=dkw*fr;}
 var sh=vs;if(d<150.){sh=mix(shadowW(P,G,noiseT(o.p.xy),6,o.l.w),vs,smoothstep(110.,150.,d));}
 // grass and crowns stand up: the low sun strikes them even where the ground only grazes it
 let nl=dot(N,L);let lit=mix(sat(nl),sat(nl*.72+.28)*smoothstep(-.10,.10,nl)*.86,.7*soft);let am=alb*mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.92),o.l.rgb,.55)*(.50+.50*N.z)*(1.-.25*crown_);// the air is clear on such an evening: beyond nine kilometres its haze grows only slowly, or nothing would be left of the high ranges
 let c=alb/PI*E*lit*sh+am;let hz=select(d,9000.+(d-9000.)*.16,d>9000.);var fo:FO;fo.v=vel(o,1.,0.);fo.c=vec4f(fog(c,F.cam.xyz+(P-F.cam.xyz)*(hz/d)),1.);return fo;}
`,LEAF=`let r=o.a.y;let dc=distance(F.cam.xyz,o.w);let nf=smoothstep(4.,20.,dc);let gp=vn2(o.w.xy*.071+vec2f(41.,7.));let mo=vn2(o.w.xy*.47+20.);let up_=smoothstep(0.,.75,o.a.x);
 var alb=mix(vec3f(.050,.098,.020),vec3f(.110,.172,.036),fract(r*7.7)*.6+.4*b);alb=mix(alb,vec3f(.150,.190,.056),smoothstep(.45,.75,gp)*.5);alb=mix(alb,vec3f(.300,.262,.130),step(.94,r)*.7+.15*smoothstep(.6,.85,mo)*step(.55,r));alb*=mix(.42,1.18,up_);
 let bloom_=o.a.z>6.1;if(bloom_){alb=select(select(select(vec3f(.80,.79,.74),vec3f(.80,.52,.03),r>.40),vec3f(.40,.16,.52),r>.72),vec3f(.68,.10,.16),r>.90);}
 let tuft=vn2(o.w.xy*2.3+7.)*.62+vn2(o.w.xy*5.9+3.)*.38;alb*=mix(1.,mix(.62,1.28,smoothstep(.28,.70,tuft)),smoothstep(2.,10.,dc)*.8);let ff=smoothstep(12.,55.,dc);let ao=select(mix(.22+.78*up_,.72,ff*.7),1.,bloom_);
 if(!bloom_){alb*=mix(vec3f(1.),field(o.w.xy),.55);}alb*=1.+(gust(o.w.xy)-.30)*.35*smoothstep(.15,.7,o.a.x);
 `,TOWN=`
fn tp(l:i32,uv:vec2f,a:vec2f,b:vec2f)->vec3f{return textureSampleGrad(tProp,sW,uv,l,a,b).rgb;}
fn tq(l:i32,uv:vec2f,a:vec2f,b:vec2f)->vec3f{return textureSampleGrad(tPropN,sW,uv,l,a,b).rgb*2.-1.;}
// the asphalt of the side streets: the same stones as on the main road, laid in patches of different age, with sealed cracks, worn wheel tracks, and an edge that crumbles into gravel. e: metres to the edge
struct Sd{a:vec3f,n:vec3f,k:f32};
fn street(p:vec2f,e:f32,ga:vec2f,gb:vec2f)->Sd{var o:Sd;let px=max(length(ga),length(gb));let k0=nt(p/2.1);let det=gdn(0,p/2.1,ga/2.1,gb/2.1,k0)/.16;let rl=gnn(0,p/2.1,ga/2.1,gb/2.1,k0);let c1=gn(6,p/vec2f(23.,31.),ga/27.,gb/27.);let c2=gn(6,p/vec2f(5.3,7.9)+.4,ga/6.6,gb/6.6);
 let trk=exp(-sq((e-.95-.12*c1.z)/.30))*(.7+.5*c1.x)*smoothstep(-.1,.3,c1.z+.35);let age=h21(floor(p/vec2f(37.,29.)+.35*c1.xy)+4.);
 var a=vec3f(.222,.219,.210)*mix(vec3f(1.),mix(det,vec3f(1.),.3*trk),smoothstep(.5,.05,px))*(.78+.34*age)*(1.+.25*c1.x+.16*c2.z)*(1.-.30*trk);
 // repairs, darker or paler than what lies round them
 let g=p/vec2f(9.7,8.3);let id=floor(g);if(h21(id+31.)<.20){let c=(id+.35+.3*vec2f(h21(id+3.),h21(id+5.)))*vec2f(9.7,8.3);let h=vec2f(.7+1.6*h21(id+7.),.6+1.1*h21(id+9.));let d=abs(p-c+.03*c2.xy)-h;let m=max(d.x,d.y);let s=max(px*.7,.006);let v=h21(id+11.);a=mix(a,vec3f(.222,.219,.210)*det*select(.45+.35*v,1.10,v>.7),smoothstep(s,-s,m));a=mix(a,vec3f(.036,.035,.034),smoothstep(.022+s,.022,abs(m))*.7*min(1.,.03/s));}
 // cracks sealed with tar, and crazed asphalt where it is old
 let w1=vec2f(vn2(p*.23+7.),vn2(p*.23+19.))*5.+vec2f(c2.x,c2.y)*.25;let q=p+w1;let f1=abs(fract(q.x/11.3)-.5)*11.3;let f2=abs(fract((q.y*.94+q.x*.34)/14.1)-.5)*14.1;let ck=min(f1,f2);let s2=max(px*.7,.008);a=mix(a,vec3f(.030,.029,.028),smoothstep(.026+s2,.020,ck)*.85*min(1.,.05/s2)*smoothstep(.40,.55,vn2(p*.061+3.)));
 let cz=smoothstep(.30,.50,c1.z*.8+c2.z*.3)*smoothstep(.022,.007,px);if(cz>0.){let c=gn(6,p/4.2,ga/4.2,gb/4.2).y*.032+.032;a*=1.-.60*cz*(1.-smoothstep(.0015,.0045+px*.55,c));}
 // grit blown to the side, and the broken edge
 let grit=smoothstep(1.0,.05,e+.45*c2.x+.35*c1.x)*.55;a=mix(a,vec3f(.205,.200,.188)*mix(vec3f(1.),det,.6),grit);
 let t5=gd(5,p/1.5,ga/1.5,gb/1.5);let l5=max(lum3(t5),.01);let b1=gn(6,p/vec2f(7.1,6.3)+.6,ga/6.7,gb/6.7);let cut=e-.16-.20*b1.x-.14*b1.z-.08*c2.z;let g5=smoothstep(.10+px,-.16-px,cut-(l5-.25)*.5);a*=1.-.28*smoothstep(.26,.08,cut)*(1.-g5);a=mix(a,mix(t5*min(1.,.42/l5)*vec3f(.80,.74,.62),vec3f(.190,.186,.172)*(.72+1.7*l5),.7),g5);let ge=smoothstep(.05,-.10,cut)*smoothstep(.42,.62,vn2(p*1.9)*.6+vn2(p*5.7+3.)*.4);a=mix(a,vec3f(.070,.105,.026)*(.6+.8*vn2(p*9.)),ge*.8);
 o.a=a;o.n=vec3f(rl.xy*smoothstep(.06,.01,px),1.);o.k=(1.+.7*trk)*(1.-.8*g5);return o;}
// concrete: the road to Schiers from its mouth down to metre 3219, a patch at 5279, and the parking place above the fork, all read off the aerial picture. CA: a place on the straight line where it begins, and which way it lies from there; CB: a second line that ends it to one side, so many metres off that place, and how far from the first line it holds (behind the meadow the road to Schiers goes on); CO: round where both hold. in the mouth, the second, it begins at the tip of the meadow. the fourth is the corner where the lane to Rüti leaves the road to Schiers; the lane itself is concrete all the way down, and counts its metres anew, since the noise has no fine steps left at such large numbers. -1: somewhere else
const CA=array<vec4f,4>(vec4f(438.21,520.03,.809,.587),vec4f(425.8,510.14,-.7243,.6895),vec4f(591.51,996.44,-.4848,-.8746),vec4f(2202.,2132.92,-.9827,-.1854));const CB=array<vec4f,4>(vec4f(-.512,.859,1.,99.),vec4f(-.6895,-.7243,1.2,5.5),vec4f(0.,0.,99.,99.),vec4f(-.9858,-.1678,-1.71,99.));const CO=array<vec3f,4>(vec3f(454.,531.,21.),vec3f(417.,508.2,20.),vec3f(577.,970.2,42.),vec3f(2197.2,2134.6,6.));
fn conc_(p:vec2f)->f32{for(var i=0;i<4;i++){if(distance(p,CO[i].xy)<CO[i].z){let q=p-CA[i].xy;let e=dot(q,CA[i].zw);return sat(min(e,max(dot(q,CB[i].xy)+CB[i].z,e-CB[i].w))/.04+.5);}}return -1.;}
fn concAt(p:vec2f)->f32{return max(conc_(p),0.);}
// its face, washed out pale: the grain of the pour, stains where water stands, hair cracks. what grows and lies beside it
fn beton(p:vec2f,ga:vec2f,gb:vec2f,det:vec3f)->vec3f{let c1=gn(6,p/vec2f(7.3,6.1)+.3,ga/6.7,gb/6.7);let c2=gn(6,p/1.7+.7,ga/1.7,gb/1.7);let px=max(length(ga),length(gb));
 var a=vec3f(.50,.49,.458)*mix(vec3f(1.),det,.50)*(.84+.30*fb2(p*.21+3.))*(1.+.10*c1.x+.06*c2.z);a*=1.-.11*smoothstep(-.25,.65,c1.z+.35*c2.x);let cz=smoothstep(.12,.42,c1.y+.4*c1.x)*smoothstep(.022,.006,px);if(cz>0.){let c=gn(6,p.yx/5.7,ga.yx/5.7,gb.yx/5.7).y*.032+.032;a*=1.-.5*cz*(1.-smoothstep(.001,.003+px*.5,c));}return a;}
// VERv: darker, and beside the lane less yellow, where the concrete lies in the shade: there the grass that stands next to it is dark as well. SHv: how much sun reaches the place
var<private> VERv:vec3f=vec3f(1.);var<private> SHv:f32=1.;
fn verge(p:vec2f,ga:vec2f,gb:vec2f)->vec3f{let n=vn2(p*1.9)*.5+vn2(p.yx*4.3+3.)*.3+vn2(vec2f(p.x+p.y,p.x-p.y)*7.1)*.2;let l=lum3(gd(5,p/1.3,ga/1.3,gb/1.3));return VERv*mix(vec3f(.235,.195,.130)*(.5+2.2*l),gdn(3,p/2.9,ga/2.9,gb/2.9,nt(p/2.9))*vec3f(2.3,2.0,1.7),smoothstep(.22,.42,n+.4*(l-.25)));}
// on the road it is poured in lengths of five metres. dirt lies in the joints and along the middle, grass comes in from the sides
fn concRoad(q:vec2f,e:vec2f,ms:vec2f,gx:vec2f,gy:vec2f,det:vec3f)->Rd{var o:Rd;let ay=abs(q.y);let ae=ay+3.75-HWv-WDv;let z=q.x/5.;let zb=round(z);let zd=(z-zb)*5.;let n1=vn2(q*vec2f(.35,2.3)+5.);let n2=vn2(q*vec2f(2.7,6.1));
 var a=beton(q.yx,gx.yx+vec2f(0.,abs(ms.x)),gy.yx,det)*mix(.90+.20*h21(vec2f(zb-1.,7.)),.90+.20*h21(vec2f(zb,7.)),sat(.5+zd/(2.*e.x)));let tw=ay-min(HWv*.5,.95);a*=1.-.11*exp(-sq(tw/.34))*(.5+n1);
 let r=h21(vec2f(zb,3.7));a*=1.-.22*exp(-sq(zd/(.07+e.x)))*(.4+n2)*.07/(.07+e.x)*2.;a=mix(a,vec3f(.050,.047,.038),stripe(zd+.010*sin(q.y*2.3+zb),.010+.008*r,e.x)*.85);a=mix(a,vec3f(.060,.062,.034),step(.62,r)*exp(-sq(zd/(.10+.18*n2+e.x)))*smoothstep(.45,.75,vn2(vec2f(q.y*2.9,zb*7.3)))*.75);
 let mid=stripe(q.y+.05*(n1-.5),.045+.05*n1,e.y+.03)*smoothstep(2.15,1.8,HWv);a=mix(a,mix(vec3f(.165,.148,.112),vec3f(.070,.098,.030),smoothstep(.62,.82,n1)),mid*(.35+.45*n1));
 let cut=ae-3.74+.10*(n2-.5)+.14*(n1-.5);a*=1.-.30*smoothstep(-.34,-.02,cut)*n1;let g=smoothstep(-.02-e.y,.02+e.y,cut);a=mix(a,verge(q.yx,gx.yx+vec2f(0.,abs(ms.x)),gy.yx),g);o.a=a;o.k=.75*(1.-g);return o;}
// grey, in fsTun: how much of the evening sun's colour the paving loses. asphalt does by half, as the stones of the road shine grey; concrete keeps it, as on the road
// a track of gravel: pale where the wheels run, with grass coming in from its edges and along its middle
fn gravel(p:vec2f,e:f32,ga:vec2f,gb:vec2f)->Sd{var o:Sd;let k0=nt(p/.62);let t=gdn(5,p/.62,ga/.62,gb/.62,k0);let l=max(lum3(t),.01);let n1=fb2(p*.27+5.);let n2=vn2(p*1.9)*.6+vn2(p*5.3+3.)*.4;let trk=exp(-sq((e-.80)/.34));
 var a=mix(vec3f(mix(.24,l,.6)),t,.4)*min(1.,.26/l)*vec3f(1.16,1.09,.98)*(.72+.42*n1)*(1.+.22*trk);let g=max(smoothstep(.62,.05,e+.75*(n2-.5)),.75*smoothstep(.52,.72,n2+.25*n1)*smoothstep(1.05,1.4,e)*smoothstep(2.1,1.7,e));
 a=mix(a,vec3f(.066,.105,.026)*(.6+.9*vn2(p*9.)),g*.88);o.a=a;o.n=vec3f(gnn(5,p/.62,ga/.62,gb/.62,k0).xy*(1.-.5*g),1.);o.k=.35*(1.-g);return o;}
@fragment fn fsTun(o:VO)->FO{let V=normalize(F.cam.xyz-o.w);let L=F.sun.xyz;let E=F.sunE.rgb;let P=o.w;near_(F.brd.x,.5);let kind=i32(floor(o.a.z+.0005));let r=fract(o.a.z);let dc=distance(F.cam.xyz,P);
 // the rail of a barrier is one thin sheet, seen from both sides. from afar its ribs are finer than a pixel and would glitter: they flatten out
 var G=normalize(o.n);let sheet=kind==5&&r>.7;if(sheet){G=normalize(vec3f(G.xy,G.z*(1.-smoothstep(10.,45.,dc))));if(dot(G.xy,V.xy)<0.){G=vec3f(-G.xy,G.z);}}let street_=kind==9&&o.a.w>.1;let uv=select(o.a.xy,P.xy,street_);let gx=dpdx(uv)*F.cF.w;let gy=dpdy(uv)*F.cF.w;let px_=dpdx(P.xy)*F.cF.w;let py_=dpdy(P.xy)*F.cF.w;let M3=frameOf(P,G,uv);var alb=vec3f(.3);var tn=vec3f(0.,0.,1.);var rough=.8;var f0=vec3f(.04);var gls=0.;var grey=.5;let n1=fb2(P.xy*.9+P.z*.7);let n2=fb2(uv*vec2f(1.3,.5)+r*9.);
 if(kind==0){let q=uv/2.+vec2f(r*3.7,0.);alb=tp(7,q,gx/2.,gy/2.)*mix(vec3f(.62,.60,.60),vec3f(1.55,1.40,1.22),r)*(.75+.5*n2);tn=tq(7,q,gx/2.,gy/2.);}
 else if(kind==1){let lo=smoothstep(1.3,.0,uv.y+.6*(n2-.5));alb=mix(vec3f(.62,.585,.52),vec3f(.60,.52,.40),fract(r*7.1)*.7)*(.86+.22*n2);alb=mix(alb,alb*vec3f(.62,.60,.54),lo*.6);tn=vec3f(gn(5,uv/1.1,gx/1.1,gy/1.1).xy*.22,1.);}
 else if(kind==2){let q=uv/2.5;alb=tp(11,q,gx/2.5,gy/2.5)*.95;tn=tq(11,q,gx/2.5,gy/2.5);}
 else if(kind==3){let q=fract(uv/4.*vec2f(1.,-1.))*vec2f(.496)+vec2f(.002,.502);let k=i32(round(o.a.w))-1;let col=vec3f(f32(k/256),f32((k/16)%16),f32(k%16))/15.;alb=col*col*clamp(lum3(tp(9,q,gx/8.,gy/8.))/.080,.45,1.7)*(.80+.34*n1);tn=tq(9,q,gx/8.,gy/8.);tn=vec3f(tn.x,-tn.y,tn.z);rough=.62;}
 else if(kind==4){let own=uv.x>1.5;let l9=select(9,30,own);alb=tp(l9,uv,gx,gy);let k=tq(l9,uv,gx,gy);tn=vec3f(k.xy*.6,k.z);let lm=lum3(alb);gls=(1.-smoothstep(.012,.05,lm))*step(alb.r,alb.b*1.15)*step(uv.y,.36)*select(1.,0.,own);if(r>.85){alb*=.50;rough=.8;}}
 else if(kind==5){let fa=smoothstep(12.,70.,dc);alb=vec3f(.33,.345,.36)*(.75+.4*n1);f0=mix(vec3f(.42,.44,.46),vec3f(.22,.23,.24),fa);rough=mix(.46,.80,fa);}
 else if(kind==6){alb=vec3f(o.a.w)*mix(vec3f(1.),vec3f(.96,.97,.90),step(.6,r))*(.85+.25*n1);if(o.a.w<.03){alb=vec3f(.035,.05,.07);f0=vec3f(.07);rough=.18;}else if(o.a.w<.6&&o.a.w>.5){alb=vec3f(.7,.62,.45);rough=.25;}else{rough=.45;}}
 else if(kind==7){let f=vn2(uv*vec2f(2.,70.)+r*31.)*.6+vn2(uv*vec2f(70.,2.)+r*17.)*.4;alb=mix(vec3f(.12,.098,.078),vec3f(.29,.265,.235),f)*(.7+.6*r);rough=.85;}
 else if(kind==8){let t=F.t.x;let q=P.xy*select(.5,1.7,o.a.w>.5);let w=vec2f(vn2(q*vec2f(1.,1.)+vec2f(t*1.7,t*.9))-.5,vn2(q*1.3+vec2f(-t*.8,t*1.9)+9.)-.5);tn=vec3f(w*.55,1.);alb=mix(vec3f(.060,.105,.105),vec3f(.62,.66,.66),smoothstep(.62,.82,vn2(q*1.6+vec2f(t*1.1,-t))*.6+vn2(q*.31)*.45));rough=.12;
  // a stream near the road: its bed of gravel and boulders, and only a thread of water in it. o.a.w: 1 bed, 2 the middle of the water, 2.5 where it ends
  if(o.a.w>.5){let e=select(1.,o.a.w-2.,o.a.w>1.5);let a1=lum3(gd(5,P.xy/2.1,px_/2.1,py_/2.1));let a2=lum3(gd(5,P.yx/6.7+.37,px_.yx/6.7,py_.yx/6.7));let wt=1.-smoothstep(.40,.56,e+(vn2(P.xy*1.1)-.5)*.34+(vn2(P.xy*3.7)-.5)*.16);let bed=vec3f(1.24,1.19,1.09)*a1*mix(.75,1.65,sat(a2/.34))*mix(.55,1.,smoothstep(.52,.85,e))*(.8+.4*n1);alb=mix(bed,alb,wt);tn=mix(vec3f(gn(5,P.xy/2.1,px_/2.1,py_/2.1).xy,1.),tn,wt);rough=mix(.92,.12,wt);}}
 else if(kind==10){let g=gd(5,P.xy/1.7,px_/1.7,py_/1.7);alb=vec3f(lum3(g))*vec3f(1.05,.92,.80);}
 else if(kind==11){let k=i32(round(o.a.w))-1;let col=vec3f(f32(k/256),f32((k/16)%16),f32(k%16))/15.;let st=vn2(uv*3.1+r*17.+P.xy)*.5+vn2(uv*11.+P.z*3.)*.5;alb=col*col*mix(1.,.72+.5*st,select(.45,1.,r>.55))*(.90+.2*n1);rough=.8;}
 else if(street_){var s:Sd;var cc=conc_(P.xy);if(cc<0.){cc=step(.5,o.a.w);}grey=.5-.5*cc;if(o.a.w>.25&&o.a.w<.5){s=gravel(P.xy,o.a.x,px_,py_);}else{if(cc<1.){s=street(P.xy,o.a.x,px_,py_);}if(cc>0.){let b=P.xy/2.1;let d=gdn(0,b,px_/2.1,py_/2.1,nt(b))/.16;let w=max(length(px_),length(py_))*.6+.001;let g=smoothstep(.02+w,-.02-w,o.a.x-.14*vn2(P.xy*2.3)-.03);let z=dot(P.xy,vec2f(.7243,-.6895))/5.;let ca=mix(mix(beton(P.xy,px_,py_,d),vec3f(.050,.047,.038),stripe((z-round(z))*5.,.012,w)*.7),verge(P.xy,px_,py_),g);if(cc<1.){s.a=mix(s.a,ca,cc);s.k=mix(s.k,.75,cc);}else{s.a=ca;s.k=.75*(1.-g);s.n=vec3f(gnn(0,b,px_/2.1,py_/2.1,nt(b)).xy*smoothstep(.06,.01,w)*.5,1.);}}}alb=s.a;tn=s.n;gls=-s.k;rough=.8;}
 else if(kind==12){let f=front_(r,uv,o.a.w,P,gx,gy,n1,n2);alb=f.a;tn=f.n;rough=f.r;f0=vec3f(.04+f.m);gls=f.g;}
 else{alb=vec3f(.40,.39,.37)*(.75+.5*n1);}
 var N=normalize(M3*vec3f(tn.xy*.9,max(tn.z,.25)));if(kind==8){N=normalize(vec3f(tn.xy,1.));}
 let nl=dot(N,L);let sh=shadowW(P,G,noiseT(o.p.xy),6,o.l.w)*shadowR(P,G,o.p.xy).x*step(-.01,dot(G,L))*carS(P)*select(1.,bodS(P)*looS(P),street_);let nv=max(dot(N,V),.03);
 let bounce=vec3f(1.12,1.04,.84)*lum3(o.l.rgb)*(.75+.25*sat(-N.z+.4));var am=alb*mix(o.l.rgb,bounce,select(.45,.25,street_));if(kind==11||kind==12){am=mix(am,alb*lum3(o.l.rgb)*vec3f(1.04,1.,.94),.65);}if(street_){// in the shade the paving takes the same colour from the sky as the road it joins (fsRoad)
  let big=smoothstep(.55,1.,1.-min(sh,1.))*(1.-o.l.w);am=alb*mix(o.l.rgb,lum3(o.l.rgb)*mix(vec3f(1.05,.99,.95),vec3f(1.12,.965,.93),big),.45+.17*big)*(1.+.50*big);let un=under(P,G);am*=mix(un,1.,.72*sh)*looAO(P,G);}if(gls>.0){rough=.06;f0=vec3f(.06);alb*=.35;}
 let rf=envR(reflect(-V,N),rough)*envB(f0,rough,nv)*select(select(.8,.22,kind>8),select(3.2,1.6,kind==12),gls>.5)*select(1.,-gls,street_);let c=(alb/PI*sat(nl)*mix(vec3f(1.),vec3f(lum3(E))/max(E,vec3f(.001)),select(0.,grey,street_))+sunSpec(N,V,L,max(rough,.12),f0)*select(1.,-gls*.6,street_))*E*sh+am*(1.-.6*max(gls,0.))+rf;
 var fo:FO;fo.v=vel(o,1.,shr(am,c));fo.c=vec4f(fog(c,P),1.);return fo;}
`;
export const alpine=(name,s)=>{if(name!=='world')return s;const no=a=>{throw new Error('kueblis: not in the shaders: '+a)},swap=(a,b)=>{if(!s.includes(a))no(a);s=s.replace(a,()=>b)},between=(a,b,c)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0||s.indexOf(a,i+1)>=0)no(a);s=s.slice(0,i)+c+s.slice(j)};
  between('@fragment fn fsTerr(','const SW3=',TERR);between('@fragment fn fsFar(','// gulls: thirteen triangles',FAR);swap('fn frameOf(',AIR+GROUND+FRONT+'fn frameOf(');
  // grass that is green, with flowers in it, and light that comes through it
  between('let r=o.a.y;let dr=vn2(o.w.xy*.16+3.);','let N=normalize(mix(normalize(o.n),vec3f(0.,0.,1.),max(ff*.6,nf*.45)))',LEAF);between(' alb=mix(alb,mix(vec3f(lum3(alb)),alb,.4)*vec3f(1.22,1.,.68)',' let am=alb*lift(','');swap('let am=alb*lift(mix(o.l.rgb','let am=alb*keep(mix(o.l.rgb');swap('*mix(vec3f(1.),vec3f(1.38,1.10,.76),max(dim(o.l.rgb),1.-sh)*smoothstep(90.,30.,dc));',';');swap('let tr=alb*vec3f(1.0,.99,.93);','let tr=alb*vec3f(.92,1.18,.42);');
  // spruce: dark needles, a little bluer or yellower from tree to tree, and none of the broad leaves that are drawn into the other trees close by
  s=s.split('t.g>t.r*.9').join('t.g>t.r*.9&&o.a.z<15.5');s=s.split('||air(o.w)').join('||(o.a.z<15.5&&air(o.w))');
  between('fn leafy(','// right before the camera a scanned leaf','fn leafy(c:vec3f,uv:vec2f,b:f32,lf:f32)->vec3f{let a=c*mix(vec3f(.50,.92,.60),vec3f(.76,1.08,.58),fract(b*5.3))*(.85+.45*fract(b*13.7))*mix(.84,1.16,vn2(uv*34.+b*61.));return mix(c,a,lf);}\n// where the broad-leaved trees are on the sheet of the spruces: their sprays, and pictures of whole ones\nfn broad(u:vec2f)->bool{return (u.y>.7295&&u.y<.8213&&u.x>.2734)||(u.x>.7573&&u.y>.6357&&u.y<.74)||(u.x>.7866&&u.y>.5425&&u.y<.65);}\nfn needles(c:vec3f,uv:vec2f,b:f32,lf:f32)->vec3f{let a=c*mix(vec3f(.70,.92,.98),vec3f(1.00,1.04,.80),fract(b*5.3))*(.78+.40*fract(b*13.7))*mix(.80,1.2,vn2(uv*60.+b*61.));return mix(c*.8,a,lf);}\n');
  swap('let alb=leafy(t.rgb,uv,b,lf)*.92*own;let tr=alb*vec3f(.88,1.08,.50)*lf;','let fir=o.a.z>15.5&&!broad(uv);let alb=select(leafy(t.rgb,uv,b,lf),needles(t.rgb,uv,b,lf),fir)*.92*own;let tr=alb*select(vec3f(.70,1.10,.32),vec3f(.62,.86,.46),fir)*lf*select(1.,.55,fir);');
  // and how much sky a spray sees, inside the crown or on it, comes with its points
  swap('let ao=clamp(q.z*1.35,.12,1.);\n // with the sun behind it','let ao=clamp(q.z*1.35*select(1.,o.a.w,o.a.z>15.5&&broad(uv)),.12,1.);\n // with the sun behind it');
  swap('let alb=leafy(t.rgb,o.a.xy,b,lf)*.92;','let alb=select(leafy(t.rgb,o.a.xy,b,lf)*vec3f(.80,.86,.80),needles(t.rgb,o.a.xy,b,lf)*vec3f(.62,.70,.70),o.a.z>45.&&!broad(o.a.xy));');
  swap('mix(vec3f(1.),vec3f(3.30,2.95,1.95),dk)','mix(vec3f(1.),vec3f(1.7,1.65,1.4),dk)');
  // how wide the road is comes with every point of it, as the length of its heading. on the lane for one car the wheels run in two tracks and nothing is painted; the wider road has white lines along its edges and none in the middle. how long the arrow away from the road is says the rest (build.mjs): WDv, how much farther out the edge lies where a side street joins, and LNv, from 2.3 on, what is painted: nothing below 3.2, then a line at the edge of the road, from 4.2 on a broken one, and in the middle a stroke
  swap('let m=roadAt(su,e,ms,gx,gy,det,h,j);','SHv=o.l.w;let m=roadAt(su,e,ms,gx,gy,det,h,j);');swap('fn roadAt(','var<private> HWv:f32=3.75;var<private> WDv:f32=0.;var<private> LNv:f32=1.;\nfn roadAt(');swap('let hd=normalize(o.a.zw);let fw=','HWv=length(o.a.zw);let ln=length(o.n);LNv=ln;WDv=select(max(ln-1.,0.),3.*clamp(select(select(ln-4.5,ln-3.5,ln<4.2),2.9-ln,ln<3.2),0.,.4),ln>2.3);let hd=normalize(o.a.zw);let fw=');swap('near_(o.a.x*.05,noiseT(o.p.xy+17.));let L=F.sun.xyz;','near_(o.a.x*.025,noiseT(o.p.xy+17.));let L=F.sun.xyz;');
  swap('let ay=abs(q.y);let sd=sign(q.y);let gm=','let ay=abs(q.y);let ae=ay+3.75-HWv-WDv;let sd=sign(q.y);let gm=');swap('let tw=ay-1.85+.13*c1.z;','let tw=select(ay-HWv*.5,ay,HWv<2.3)+.13*c1.z;');swap('select(-1.95,1.95,h21(vec2f(id,5.3))>.5));let rs=vec2f(1.6+4.2*h21(vec2f(id,9.1)),1.05+.75*h21(vec2f(id,1.9)));','select(-.52,.52,h21(vec2f(id,5.3))>.5)*HWv);let rs=vec2f(1.6+4.2*h21(vec2f(id,9.1)),(1.05+.75*h21(vec2f(id,1.9)))*HWv/3.75);');
  swap('smoothstep(2.75,3.85,ay+.55*c2.x+.5*c1.x)','smoothstep(2.75,3.85,ae+.55*c2.x+.5*c1.x)');swap('let yl=stripe(ay-.105,.052,e.y);let wl=stripe(ay-3.38,.055,e.y);','let yl=0.;let wl=select(stripe(ae-3.46,.06,e.y)*step(2.4,HWv),max(stripe(ay-HWv+.24,.07,e.y)*step(3.2,LNv)*select(1.,sat((.25-abs(fract(q.x)-.5))/e.x+.5),LNv>4.2),stripe(q.y,.07,e.y)*step(5.,LNv)),LNv>2.3);');s=s.split('3.38').join('3.05').replace('/.4507)','/.4067)');
  between('if(ay>2.5){let b1=','let b2=gn(6,vec2f(q.y/2.1','if(ae>2.5){let b1=gn(6,vec2f(q.y/7.+sd*.2,q.x/8.3),gm.yx/vec2f(7.,8.3),gy.yx/vec2f(7.,8.3));');swap('smoothstep(3.76,4.03,ay+.10*(cut+.1));let eg=ay-3.84+cut','smoothstep(3.76,4.03,ae+.10*(cut+.1));let eg=ae-3.84+cut');
  swap('select(vec3f(.55,.54,.50),vec3f(.56,.365,.085),yl>wl)','vec3f(.56,.555,.53)');
  // what has blown onto the edge is grey grit, not sand
  swap('a=mix(a,vec3f(.262,.232,.190)*mix(vec3f(1.),det,.6),du)','a=mix(a,vec3f(.205,.200,.188)*mix(vec3f(1.),det,.6),du)');swap('vec3f(.250,.226,.190)*(.72+1.7*l5)','vec3f(.190,.186,.172)*(.72+1.7*l5)');swap('*vec3f(1.55,1.36,1.10),rim*.9)','*vec3f(1.05,1.10,.86),rim*.9)');swap('t5*min(1.,.40/l5)*vec3f(1.05,.95,.82)','t5*min(1.,.32/l5)*vec3f(.98,.97,.92)');
  // Panzerplatten: slabs of concrete in frames of steel, two side by side and two metres long, laid on the gravel road from Tratza as far as PANZER. between and beside them gravel shows, with moss and grass in it
  swap('let m=roadAt(su,e,ms,gx,gy,det,h,j);','var m=roadAt(su,e,ms,gx,gy,det,h,j);if(su.x<PLE){m=slabs(su,e,ms,gx,gy,det,j);rel*=.4;}else if(LNv>2.3){let k=max(concAt(o.w.xy),max(max(stripe(su.x-2727.5,491.5,e.x),stripe(su.x-5279.1,6.6,e.x)),stripe(su.x-11243.-.15*su.y,600.,e.x)))*(1.-stripe(su.x-F.free[2].x-.9,.9,e.x)*step(abs(su.y),HWv-.12));if(k>0.){if(su.x>10600.||abs(su.x-2727.5)<495.){VERv=mix(select(vec3f(.45),vec3f(.17,.25,.32),su.x>10600.),vec3f(1.),SHv);}let b=concRoad(su-vec2f(step(10600.,su.x)*10600.,0.),e,ms,gx,gy,det);m.a=mix(m.a,b.a,k);m.k=mix(m.k,b.k,k);m.p*=1.-k;rel*=1.-.5*k;}}');
  // beside the road the warm shade of the ground begins at the edge of the asphalt, and that lies farther out where a side street joins
  swap('let wm=smoothstep(2.9,4.0,abs(su.y))','let wm=smoothstep(2.9,4.0,abs(su.y)-WDv)');
  swap('struct Rd{a:vec3f,p:f32,k:f32};',`struct Rd{a:vec3f,p:f32,k:f32};
const PLE=${PANZER.toFixed(1)};
fn slabs(q:vec2f,e:vec2f,ms:vec2f,gx:vec2f,gy:vec2f,det:vec3f,j:f32)->Rd{var o:Rd;let sd=sign(q.y);let ay=abs(q.y);let n1=fb2(q*.83+7.);let n2=fb2(q*3.1+sd*3.);
 // which slab, and where on it. those on the left lie half a slab further on
 let x=q.x*.5+select(0.,.5,sd>0.);let id=vec2f(floor(x),sd);let r1=h21(id*1.7+3.);let r2=h21(id*2.3+11.);let r3=h21(id*3.1+29.);let W=min(HWv,1.86)*.5-.035;var d=vec2f((fract(x)-.5)*2.,ay-W-.035)+(vec2f(r2,r3)-.5)*.022;d.x+=d.y*(r1-.5)*.016;
 let s=vec2f(.982,W-.012);let body=boxOf(d,s,e);let inner=boxOf(d,s-.013,e);
 // gravel, damp and green in the joints
 let t5=gd(5,q.yx/1.5,gx.yx/1.5+vec2f(0.,abs(ms.x)/1.5),gy.yx/1.5);let l5=max(lum3(t5),.01);var a=mix(vec3f(l5),t5,.5)*min(1.,.24/l5)*vec3f(1.12,1.08,1.);let gn_=smoothstep(.40,.62,n2+.25*n1)*smoothstep(HWv+.1,W*2.,ay);a=mix(a,vec3f(.050,.078,.022)*(.6+1.4*l5/.3),gn_*.85);
 // concrete: each slab of another pour, washed out pale, darker where water stands and where wheels run, with a few cracks and broken corners
 let g=gn(6,vec2f(q.y/2.9+r1,q.x/6.3+r2),gx.yx/vec2f(2.9,6.3),gy.yx/vec2f(2.9,6.3));var c=mix(vec3f(.262,.258,.244),vec3f(.215,.208,.190),r1)*(.86+.30*r3)*mix(vec3f(1.),det,.55)*(1.+.22*g.x)*(.86+.30*n1);
 c*=1.-.22*smoothstep(.45,.75,n2)*smoothstep(.35,.7,n1);c*=1.-.20*exp(-sq((ay-W)/.30));c=mix(c,vec3f(.070,.082,.046),.55*smoothstep(.52,.80,n2+.35*r2)*smoothstep(.55,.98,max(abs(d.x)/s.x,abs(d.y)/s.y)));
 // rust that has run from the frame, two holes to lift it by, a crack across every fifth slab, the marks of tracks
 c=mix(c,vec3f(.150,.070,.032),.45*smoothstep(.55,.85,n2+.3*r3)*(1.-boxOf(d,s-.10,e+.03)));let h0=length(vec2f(abs(d.x)-.55,d.y))-.030;let ew=max(e.x,e.y);c*=1.-.80*smoothstep(ew,-ew,h0)*step(ew,.12);
 if(r2>.80){let y=d.x*.3+(r1-.5)*.9+.05*sin(d.y*9.+r1*30.)+.03*sin(d.y*23.);c*=1.-.62*stripe(d.x*.96-y,.004+.003*n2,e.x);}
 let steel=mix(vec3f(.105,.085,.070),vec3f(.175,.082,.036),smoothstep(.35,.65,n2+.2*(r1-.5)))*(.8+.5*n1);c=mix(steel,c,sat(inner/max(body,.001)));
 let br=smoothstep(.10,.0,s.x+s.y-abs(d.x)-abs(d.y)-.10*n2*step(.6,r3));a=mix(a*(1.-.45*body*0.),c,body*(1.-.9*br*step(.86,r1)));
 // where two slabs meet the joint lies in shade
 a*=1.-.55*(1.-body)*boxOf(d,s+.022,e);
 o.a=a;o.p=0.;o.k=1.15*body;return o;}`);
  // the cars are from the canton: a white plate, front and back, with GR, a small shield and five digits. no surfboard on the roof up here
  between('fn plateC(','// the bonnet a body has fallen onto',`fn plateC(ci:i32,p:vec2f,e:f32)->vec3f{let q=vec2f(p.x/.256*8.4,p.y/.062);let ce=floor(q.x);let f=vec2f((fract(q.x)-.5)*6.6+2.,q.y*7.-.5);var ink=0.;var c=vec3f(.62,.62,.60);
 if(ce>=0.&&ce<8.&&ce!=2.){let u=h21(vec2f(f32(ci)*17.+3.,ce*7.+1.));var gi=u32(u*9.99);if(ce==1.){gi=12u;}let b0=floor(f);let fr=f-b0;var g=vec4f(gly(gi,b0),gly(gi,b0+vec2f(1.,0.)),gly(gi,b0+vec2f(0.,1.)),gly(gi,b0+vec2f(1.,1.)));
  if(ce==0.){g=vec4f(glyG(b0),glyG(b0+vec2f(1.,0.)),glyG(b0+vec2f(0.,1.)),glyG(b0+vec2f(1.,1.)));}ink=smoothstep(.36,.50,mix(mix(g.x,g.y,fr.x),mix(g.z,g.w,fr.x),fr.y));}
 let s=vec2f(fract(q.x)-.5,(q.y-.5)*1.7);if(ce==2.&&max(abs(s.x),abs(s.y))<.40){let k=min(abs(s.x),abs(s.y))<.075&&max(abs(s.x),abs(s.y))<.24;c=select(vec3f(.52,.02,.02),vec3f(.62),k);}
 return mix(c,vec3f(.02),ink*smoothstep(.02,.006,e));}
fn glyG(p:vec2f)->f32{if(p.x<0.||p.x>4.||p.y<0.||p.y>6.){return 0.;}let k=u32(p.y)*5u+u32(p.x);return f32((select(0xa31e862eu,0x7u,k>31u)>>(k%32u))&1u);}
`);
  swap('o.w=W.xyz;o.p=F.vp*W;','o.w=W.xyz;o.p=F.vp*W;if(v.a.x<9.&&((v.a.x>4.5&&v.a.x<5.5)||v.p.z>1.50)){o.p=vec4f(0.,0.,-1.,1.);}');swap('v*=1.-smoothstep(1.+w,1.-w,h)*step(0.,t)*min(1.,.05/e);','if(F.carC[i].y>1.5){let t2=(1.31-p.z)/l.z;let q2=abs(p.xy+l.xy*t2-vec2f(0.,-2.05))-vec2f(.72,.15);let w2=e*5.+.02;v*=1.-smoothstep(w2,-w2,max(q2.x,q2.y))*step(0.,t2);}');
  // outside the map of the shade a plant has the sun that was worked out for it. the shaders ask for it in a place where the builder of the real roads writes a half for all of them, and trees in the shade of a mountain would shine
  if(!s.includes(',o.sd.y)'))no(',o.sd.y)');s=s.replaceAll(',o.sd.y)',',o.l.w)');
  return s+TOWN};
