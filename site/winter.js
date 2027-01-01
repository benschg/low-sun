// How a road looks in winter: the texts of the shaders (shaders.js, and what the road itself changes of them) with snow put into them. What lies on the road is drawn from the same rows and the same function as the ride has it (surface, lane in snow.js), so what looks like ice is ice.
// As yet a first look, to ride by: taken over from trials on both roads
import {WGSL} from './snow.js';import {WGSL as BANK} from './bank.js';
const SNOW='vec3f(.80,.815,.84)',swap=(t,a,b,all)=>{const n=typeof a==='string'?t.split(a).length-1:(t.match(new RegExp(a.source,'g'))||[]).length;if(n<1||(!all&&n>1))throw new Error(`winter: ${n} times: ${String(a).slice(0,90)}`);return typeof a==='string'?t.split(a).join(b):t.replace(a,()=>b)};
// ICE, GLS, ROU, GRO: how much of a dot is ice, how much of that is clear, how rough it is and how its scratches lean, SNK: how much of it is snow. ru_: where on the ground beside the road it lies, along it and across it, as the ground counts that: from the edge of the asphalt as if this were 3.75 from the middle
const LIB=()=>`
const SNO=${SNOW};var<private> ICE:f32=0.;var<private> ROU:f32=.14;var<private> GRO:f32=0.;var<private> SNK:f32=0.;var<private> GLS:f32=0.;var<private> ru_:vec2f=vec2f(0.,99.);
// OFF: how far the place before its clods were put on lies from where it is drawn, STR: how thick they lie there, FACE: which way the snow looks, with all that lies on it, WAY: which way the road runs
var<private> OFF:vec3f=vec3f(0.);var<private> STR:f32=0.;var<private> FACE:vec3f=vec3f(0.,0.,1.);var<private> WAY:vec2f=vec2f(0.,1.);
${WGSL}${BANK}
// the same noise along one line: j tells one line from the next
fn snoise1(x:f32,j:i32)->f32{let i=i32(floor(x));let a=x-floor(x);return mix(sh2(i,j),sh2(i+1,j),a*a*(3.-2.*a));}
// bare larches among the spruces: always the same trees, the more of them the higher it goes
fn larch(b:f32,z:f32)->bool{return fract(b*7.7)<mix(.12,.55,smoothstep(640.,1050.,z));}
fn twig(uv:vec2f)->f32{return vn2(uv*vec2f(520.,520.))*.55+vn2(uv*1450.+7.)*.45;}
// a slope reckoned along the road, across it and up, as the world has it
fn world_(g:vec3f)->vec3f{return vec3f(WAY*g.x+vec2f(WAY.y,-WAY.x)*g.y,g.z);}
// snow beside the road. P: where, G: which way the ground looks there, wd: how much wood stands there, e: how large a dot is, metres. all of it goes by the place in space, so nothing is drawn out on a slope, and it is reckoned with whole numbers, so nothing breaks into stripes far from the middle of the world
fn snowy(P:vec3f,G:vec3f,wd:f32,e:f32)->Gd{var o:Gd;let q=P+OFF;let d=past(ru_);
 // what the wind has made of it: long low drifts, all lying one way, and between them it is even
 let W=vec3f(dot(P.xy,vec2f(.27,.10)),dot(P.xy,vec2f(-.24,.65)),P.z*.55);let a=sn3(W);var g=vec3f(vec2f(.27,.10)*a.x+vec2f(-.24,.65)*a.y,a.z*.55)*.10;
 let fb=1.-smoothstep(.12,.45,e);if(fb>0.){let b=sn3(W*4.3+7.);g+=vec3f(vec2f(.27,.10)*b.x+vec2f(-.24,.65)*b.y,b.z*.55)*(.075*fb*smoothstep(.40,.75,a.w));}
 // its grain, near by
 let fc=1.-smoothstep(.02,.07,e);let on_=d<2.7;let rough=select(0.,STR*(1.-smoothstep(1.6,2.7,d)),on_);let r=select(q,vec3f(ru_*vec2f(.42,1.),q.z),on_);var fine=vec3f(0.);if(fc>0.){var g_=vec3f(0.);let c=sn3(r*11.3);fine=c.xyz*fc;g_+=c.xyz*fc*mix(.055,.17,smoothstep(-.10,.12,d)*(1.-smoothstep(1.2,2.2,d)));let fd=1.-smoothstep(.006,.022,e);if(fd>0.){let h=sn3(r*41.);g_+=h.xyz*((.15+.17*rough)*fd);let fe=1.-smoothstep(.0025,.009,e);if(fe>0.){let j=sn3(r*103.);g_+=j.xyz*((.16+.12*rough)*fe);}}if(on_){g_=world_(g_*vec3f(.42,1.,1.));}g+=g_;}
 var sh_=0.;
 // the bank: uneven all over, and clods where they were thrown
 if(d<2.7){let w=smoothstep(-.10,.12,d)*(1.-smoothstep(1.6,2.5,d));let m=STR*(1.-smoothstep(2.5,2.7,d));let c=clods(vec3f(ru_,q.z),m,w,e,fine);g+=world_(c.xyz)*.85;sh_=SHA;
  // where the blade has cut, it has left its marks: along the road, in steps a hand high and in fine lines. none where a piece has broken out
  let cut=smoothstep(.72,.42,G.z)*smoothstep(.34,.12,abs(dot(G.xy,WAY)))*smoothstep(.45,.15,m)*w;let ez=distance(F.cam.xyz,P)*F.cR.w*F.cF.w;let ca=cut*(1.-smoothstep(.05,.12,ez))*(.25+.75*smoothstep(.42,.70,snoise(vec2f(ru_.x*.55,d*3.1+17.))));if(ca>.01){let u=vec2f(ru_.x*.21,d*34.+.6*a.w);g.z+=(snoise(u+vec2f(0.,.35))-snoise(u-vec2f(0.,.35)))*.62*ca;
   let cb=cut*(1.-smoothstep(.010,.035,ez))*smoothstep(.30,.60,snoise(vec2f(ru_.x*.8,d*9.+31.)));if(cb>.01){let u=vec2f(ru_.x*.9,d*120.);g.z+=(snoise(u+vec2f(0.,.35))-snoise(u-vec2f(0.,.35)))*.70*cb;}}}
 FACE=normalize(G-(g-G*dot(g,G)));o.a=SNO*(.945+.03*(a.w-.5))*(1.-.10*wd);o.n=vec3f(0.,0.,1.-.85*sh_);o.k=1.;return o;}
fn dot_(P:vec3f,G:vec3f)->f32{let v=F.cam.xyz-P;let l=length(v);return l*F.cR.w*F.cF.w/sqrt(max(abs(dot(G,v))/max(l,.01),.10));}
// how much of the ground lies under snow: all but walls of rock and earth, and there it sticks where they are less steep, with an edge and no haze. the bank all over, and what lies at the foot of a wall behind it ends in the same torn edge: faded out over a metre across, it stood metres high on a steep wall like fog. what is quite upright farther out is no wall but the hem of this strip, where the land behind it lies half a metre lower: it was a black slit in the snow, now it is the edge of a drift
fn under_(P:vec3f,G:vec3f,wd:f32,e:f32)->f32{if(G.z>.68||(G.z<.10&&past(ru_)>3.)){return 1.;}let w=.03+.10*smoothstep(.1,1.5,e);return smoothstep(.42-w,.42+w,G.z+clamp((3.+1.3*(sn3(P*.23+9.).w-.5)+.8*(sn3(P*.83+3.).w-.5)-past(ru_))/1.2,0.,1.)+.26*(sn3(P*.45).w-.5)+.16*(sn3(P*1.7).w-.5)+.10*(sn3(P*6.1).w-.5)*(1.-smoothstep(.08,.3,e)));}
// the ground beside the road and the net of the bank (bank.js). near the camera the points of the ground under that net sink, and farther off the net comes down onto them
@vertex fn vsTerr(v:VI,@location(5) l:vec4f)->VO{var P=v.p;var n=v.n;var a=v.a;var o=vec3f(0.);let r=distance(F.cam.xyz,P);if(a.w>8.){let k=length(n);n/=k;let B=P-n*(k-1.)*.25;P.z-=a.z*smoothstep(28.,50.,r);o=B-P;a=vec4f(a.xy,a.w-5.,0.);}else if(a.w<-15.){a.w=-20.-a.w;P.z-=1.1*(1.-smoothstep(36.,47.,r));}return fin(P,n,a,o,l);}
`;
export const winter=(l,c,shade)=>{
  // the air of a cold clear day: a third of the summer's haze, and less blue, or the far mountains are pale blue instead of white with hard shade
  const HZ='let k=1.-exp(-e);var hz=';if(c.includes(HZ))c=swap(swap(c,HZ,'let k=1.-exp(-e*.35);var hz='),'vec3f(.90,1.,1.17)','vec3f(.95,1.,1.08)');
  // the camera's blue for what is far (post) is for the sky alone
  if(l==='post')c=swap(c,'mix(vec3f(.97,1.,1.06),vec3f(.79,1.,1.35),','mix(vec3f(.97,1.,1.06),mix(vec3f(.87,1.,1.20),vec3f(.79,1.,1.35),smoothstep(6e4,1.2e5,zc_)),');
  // and shade has one white balance wherever it lies. that of the summer changes between 45 and 120 m: a shaded slope of snow was bright blue from afar and grey when one came to it. b_: how blue a dot is, sunlit snow has none, shade up to .6, and twigs that streak past in front of the sky keep out of it
  c=l==='post'?swap(swap(c,';let shd=near_*',';{let b_=(c.b-c.r)/max(c.b,1e-5);near_=max(near_,smoothstep(900.,200.,zc_)*smoothstep(45.,60.,zc_)*smoothstep(.06,.26,b_)*smoothstep(.72,.58,b_));}let shd=near_*'),'let near_=','var near_='):c;
  // what flies up is snow and no earth. in the sun it is as white as the snow it lies before and glows a little against it. in the shade it has the light of the snow on the road there and a little more (SHD: what the sky gives, and what the run adds to that in the shade, LIFT), so that it is never darker than what lies behind it: a cloud darker than the snow is smoke. inside it is hardly darker than at its edge, for snow hands the light on
  // k.w says what it is (drift.js): .9 mist, flat over the road, 1.25 spray, a sheet of grains that opens as it flies, 2 crumbs, small, uneven and soft: hard and round they are confetti. 1 is the cloud of a fall
  const DU='o.l.rgb*vec3f(.88,.76,.63)';if(c.includes(DU)){const SHD=`env(vec3f(0.,0.,1.),0)*(1.+${shade.toFixed(3)}*(1.-vis))`;
    c=swap(swap(c,DU,'o.l.rgb'),'vec3f(.80,.77,.73)*(F.sunE.rgb*select(ph,(ph-.05)*.7*smoothstep(.86,.985,c),mt)*vis+env(vec3f(0.,0.,1.),0)*select(.55,0.,mt))',`select(vec3f(1.52,1.52,1.50)*F.sunE.rgb*(min(ph,.30)+.03)*vis+SNOWY*${SHD},vec3f(.80,.77,.73)*F.sunE.rgb*(ph-.05)*.7*smoothstep(.86,.985,c)*vis,mt)`);
    c=swap(c,'o.l=vec4f(al*(F.sunE.rgb*vis*select(.115,.19,k.w>2.5)+env(vec3f(0.,0.,1.),0)*.7),',`o.l=vec4f((.85+.3*h)*(vec3f(1.50,1.55,1.60)*F.sunE.rgb*vis*.115+SNOWY*${SHD}),`);c=c.split('SNOWY').join('vec3f(1.48,1.53,1.60)');
    c=swap(c,'mix(.25,1.,smoothstep(1.2,3.6,dn))','mix(.25,1.,smoothstep(select(.6,1.2,abs(k.w-1.)<.05),select(2.,3.6,abs(k.w-1.)<.05),dn))');
    c=swap(c,'lit=clamp(1.+2.1*(m-ms)+.35*dot(o.q,o.s),.42,1.7);','lit=clamp(1.+1.1*(m-ms)+.25*dot(o.q,o.s),.86,1.4);');
    c=swap(c,'let r=length(q)*(1.+.45*(fb2(q*1.7+o.k.y*91.)-.5));let a=smoothstep(.92,.74,r)*o.l.w;return vec4f(o.l.rgb*(.75+.5*fb2(q*3.+o.k.y*17.))*a,a);','let r=length(q)*(1.+1.5*(fb2(q*2.3+o.k.y*91.)-.45));let a=smoothstep(1.,.45,r)*(1.-smoothstep(.85,1.,length(o.q)))*o.l.w;return vec4f(o.l.rgb*(.86+.28*fb2(q*3.+o.k.y*17.))*a,a);');
    // mist lies flat: wide, half as high as a ball of it, whichever way it drifts
    c=swap(swap(swap(c,'let X=select(normalize(F.cR.xyz),a/max(la,1e-6),la>1e-4);','let mist=k.w>.7&&k.w<.95;let X=select(select(normalize(F.cR.xyz),a/max(la,1e-6),la>1e-4),normalize(cross(vec3f(0.,0.,1.),V)),mist);'),'let hl=select(p.w+la*.5,p.w*1.12+min(la*.5,p.w*.45),dust_);var o:PO;','let hl=select(select(p.w+min(la*.5,select(9.,p.w*1.3,k.w>1.1&&k.w<1.5)),p.w*1.12+min(la*.5,p.w*.45),dust_&&k.w<1.1),p.w*1.5,mist);let hh=p.w*select(1.,.55,mist);var o:PO;'),'Y*q.y*p.w;','Y*q.y*hh;');
    c=swap(swap(c,'o.r=hl/p.w;','o.r=hl/hh;'),' return o;}\n@fragment fn fsP',' if(k.w>1.1&&k.w<1.5){o.s=vec2f(p.w,la);}return o;}\n@fragment fn fsP');
    c=swap(c,' // a puff: soft all round,',` let near=(.05/max(textureLoad(dep,vec2i((o.h.xy/o.h.z*vec2f(.5,-.5)+.5)*F.res.xy),0),1e-6)-.05/max(o.p.z,1e-6))*(abs(normalize(F.cam.xyz-o.w).z)+.10);
 if(o.k.w>1.1){let g=vec2f(o.q.x*o.r,o.q.y)*o.s.x;let st=.007+min(o.s.y*.5,.030);let e=max(abs(o.q.x)*o.r-(o.r-1.),0.);let r2=e*e+o.q.y*o.q.y;let en=sat(1.-r2*(1.+1.6*(vn2(g/.045+o.k.y*53.)-.35)));let n=vn2(g/vec2f(st,.0055)+o.k.y*311.)*.55+vn2(g/vec2f(st*2.6,.016)+o.k.y*177.)*.45;let fi=smoothstep(1.5,.5,fw_*o.s.x/.0055);
  let th=mix(.30,.72,o.k.z);let a=pow(en,1.4)*(.20*(1.-o.k.z)+1.1*mix(1.-th*1.1,smoothstep(th-.16,th+.22,n),fi))*smoothstep(1.,.7,o.k.z)*smoothstep(0.,1.,near/.04+.15)*o.l.w;return vec4f(o.l.rgb*(.90+.35*n*fi)*a,min(a,1.));}
 if(o.k.w>.7&&o.k.w<.95){let r2=dot(o.q,o.q);let n=fb2(vec2f(o.q.x*o.r,o.q.y)*1.5+vec2f(o.k.y*61.,o.k.z*.8));let a=pow(sat(1.-r2),1.3)*(.25+1.5*smoothstep(.25,.75,n))*smoothstep(0.,1.,near/.07+.08)*o.l.w;return vec4f(o.l.rgb*(.94+.12*n)*a,min(a,1.));}
 // a puff: soft all round,`);
    // where a body slides. the threads are laid along its way and across it, not into the map: a piece of the way that leads a little elsewhere than the one before got quite other threads, and on ice the track lay there as a row of bright boxes. and snow does not get twice as bright
    c=swap(swap(swap(c,'let al=dot(o.w.xy,o.b.yz);','let al=o.w.x*.8+o.w.y*.6;'),'let ac=dot(o.w.xy,vec2f(o.b.z,-o.b.y));','let ac=o.q.y*.088+9.;'),'vec3f(2.10,2.02,1.88)','vec3f(1.58,1.53,1.47)');
    // what is scraped into the snow (tracks in drift.js), a: where it begins, b: where it ends. the number says how wide it is, to which side the ridge lies, how deep it goes and how much ice there is. MO: y: how far from the middle, metres, to the side of the ridge, and how wide it is from the middle. e: ice, and how much sun there is
    c=swap(swap(c,'@location(3) @interpolate(flat) b:vec3f};','@location(3) @interpolate(flat) b:vec3f,@location(4) e:vec2f};'),'@vertex fn vsM(',`fn sq(x:f32)->f32{return x*x;}
fn cut_(w:f32)->vec4f{let n=abs(w)-4.;let c=floor(n);let k=(n-c)*4096.;let l=k-floor(k/256.)*256.;return vec4f(c*.01,floor(k/256.)/15.,floor(l/16.)/15.,(l-floor(l/16.)*16.)/15.);}
fn band(q:vec2f,a:vec4f,b:vec4f)->MO{let d=normalize(b.xyz-a.xyz);let sd=sign(b.w);let s=normalize(vec3f(d.y,-d.x,0.))*sd;let A=cut_(a.w);let B=cut_(b.w);let k=mix(A,B,q.x);let y=select(-k.x-.03,k.x+.10,q.y>0.);let P=mix(a.xyz,b.xyz,q.x)+s*y+vec3f(0.,0.,.004);var o:MO;o.p=F.vp*vec4f(P,1.);o.p.z*=1.0006;o.q=vec2f(y,k.x);o.a=k.y;o.w=P;o.b=vec3f(2.,s.xy);let t=select(k.zw,k.wz,sd<0.);o.e=vec2f(mix(t.x,t.y,step(0.,q.y)),1.);
 let v=P-F.cam.xyz;if(dot(v,v)<900.){near_(F.brd.x,.5);o.e.y=shadowW(P,vec3f(0.,0.,1.),.5,4,1.);}return o;}
// how high the snow lies there: scraped down between the edges, on the one side what was in it, in clods
fn heap_(y0:f32,w:f32,k:f32,P:vec2f)->f32{let c=vn2(P*9.)*.6+vn2(P*27.)*.4;let y=y0+(vn2(P*4.3+3.)-.5)*.022;return k*(.034*max(c-.10,0.)*exp(-sq((y-w-.012)/.034))+.004*exp(-sq((y+w+.006)/.018))-.0065*(1.-smoothstep(-.018,.018,abs(y)-w)));}
fn scraped(o:MO,px:f32)->vec4f{let far=smoothstep(60.,16.,distance(F.cam.xyz,o.w));if(o.a*far<.004){return vec4f(1.);}let y=o.q.x;let w=o.q.y;let P=o.w.xy-64.*floor(o.w.xy/64.);let S=o.b.yz;let e=max(.006,px*.7);let T=vec2f(-S.y,S.x);
 let k=o.a*far*smoothstep(-.03,-.008,y+w);let h0=heap_(y,w,k,P);let g=vec2f(heap_(y+e,w,k,P+S*e)-h0,heap_(y,w,k,P+T*e)-h0)/e*smoothstep(.05,.012,px);let L=F.sun.xyz;let nz=1./sqrt(1.+dot(g,g));
 // how much brighter or darker the sun makes what leans to it or away from it, as far as there is sun, and what the sky no longer reaches between. the sky has to be asked from the picture of the surroundings near him: without near_ it is the one of the very start, and where that one is not made yet, as in a short ride, there was nothing to divide by in the shade, and the track glared
 near_(F.brd.x,.5);let z0=max(L.z,.08);let sun=max(L.z-g.x*dot(S,L.xy)-g.y*dot(T,L.xy),0.)*nz/z0;let Es=dot(F.sunE.rgb,vec3f(.2126,.7152,.0722))*z0/PI*o.e.y;let part=Es/max(Es+dot(env(vec3f(0.,0.,1.),0),vec3f(.2126,.7152,.0722)),1e-4);let foot=exp(-sq((y-w+.028)/.022))+.5*exp(-sq((y-w-.075)/.020));
 let lit=mix((1.-.30*foot*k)*mix(1.,nz,.5),clamp(sun,.30,2.2),part);
 // the same lines all along, as the edge drew them, and between them it is torn
 let fi=smoothstep(.030,.006,px);let co=mix(.5,vn2(vec2f(y*95.+17.,w*3.))*.6+vn2(vec2f(y*34.+5.,2.))*.4,fi);let to=vn2(P*3.1)*.6+vn2(P*11.)*.4;let ins=1.-smoothstep(-.014,.006,abs(y)-w);let rid=exp(-sq((y-w-.012)/.040))*smoothstep(.15,.45,vn2(P*9.)*.6+vn2(P*27.)*.4);let ice=smoothstep(.2,.8,o.e.x);
 let snow_=1.+k*(ins*(.10+.34*(co-.5)+.10*(to-.5))+rid*.20);let ice_=vec3f(1.)+vec3f(2.3,1.45,1.05)*k*min(1.,ins*(.10+1.3*smoothstep(.42,.80,co*.75+to*.35))+rid*.9);
 return vec4f(mix(vec3f(snow_),ice_,ice)*mix(lit,mix(1.,lit,.35),ice),1.);}
@vertex fn vsM(`);
    c=swap(swap(c,'let q=vec2f(f32((0x32u>>i)&1u),f32((0x2cu>>i)&1u)*2.-1.);let d=normalize(b.xyz-a.xyz);','let q=vec2f(f32((0x32u>>i)&1u),f32((0x2cu>>i)&1u)*2.-1.);if(abs(b.w)>3.5){return band(q,a,b);}let d=normalize(b.xyz-a.xyz);'),'@fragment fn fsM(o:MO)->@location(0) vec4f{','@fragment fn fsM(o:MO)->@location(0) vec4f{let px=length(fwidth(o.w.xy))*.7;if(o.b.x>1.5){return scraped(o,px);}')}
  if(l==='world'){
    c=swap(c,'fn alp(P:vec3f',LIB()+'fn alp(P:vec3f');
    c=swap(c,'let g=alp(P,G,o.a.w,0.,abs(o.a.y)-4.1,ga,gb);','{let p=dpdx(P);let q=dpdy(P);let a=cross(q,G);let b=cross(G,p);let w=(a*dpdx(o.a.x)+b*dpdy(o.a.x)).xy*sign(dot(p,a));WAY=w/max(length(w),1e-9);}ru_=o.a.xy;OFF=o.sd;STR=clamp(o.a.z-5.,0.,1.);let g=alp(P,G,o.a.w,0.,abs(o.a.y)-4.1,ga,gb);');
    // the ground near by
    c=swap(c,/o\.a=a;o\.n=nn;o\.k=max\(rk,wd\*\.5\);return o;}|o\.a=a;o\.n=nn;o\.k=max\(max\(rk,wd\*\.5\),hd_\);return o;}/,`let ag_=a;a=mix(mix(ag_,vec3f(lum3(ag_))*vec3f(1.05,1.,.95),.55)*.8,wn_.a,sW_);SNK=sW_;o.a=a;o.n=mix(nn,wn_.n,sW_);o.k=max(max(rk,wd*.5),sW_);return o;}`);
    // the upright hem of the strip (under_) is a small step in the slope that no snow would leave: lit as an upright face it lay there as a dark dent. so it gets the light of the even snow above it
    c=swap(c,'let G=normalize(o.n);let P=o.w;let vv=vel(o,1.,0.);let mvs','var G=normalize(o.n);let P=o.w;let hem_=G.z<.10&&past(o.a.xy)>3.;if(hem_){G=vec3f(0.,0.,1.);}let vv=vel(o,1.,0.);let mvs');c=swap(c,'let sh=shadowW(P,G,noiseT(o.p.xy),8,o.l.w)*carS(P)','let sh=shadowW(P+vec3f(0.,0.,select(0.,.6,hem_)),G,noiseT(o.p.xy),8,o.l.w)*carS(P)');
    // where all of it lies under snow, nothing of what is below has to be looked up: that is most of the ground, and it pays for the bank
    c=swap(c,'let px=max(length(ga),length(gb));\n let n0=fb2(uv*.0105+3.);','let ed_=dot_(P,G);let sW_=under_(P,G,wd0,ed_);let wn_=snowy(P,G,clamp(wd0,0.,1.),ed_);if(sW_>.995){SNK=1.;return wn_;}let px=max(length(ga),length(gb));\n let n0=fb2(uv*.0105+3.);');
    c=swap(c,'let N=alpN(G,g.n,1.1);','let N=normalize(mix(alpN(G,g.n,1.1),FACE,SNK));');c=swap(c,'N=alpN(G,g.n,1.1);soft=1.-g.k;','N=normalize(mix(alpN(G,g.n,1.1),FACE,SNK));soft=1.-g.k;');
    // snow in the shade is blue: what the sky gives is not greyed here
    c=swap(c,'let am=alb*mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.90),o.l.rgb,.45)*oc','let am=alb*mix(mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.90),o.l.rgb,.45),o.l.rgb*1.12*(1.+dot(N-G,vec3f(L.xy*.40,.55))),SNK)*oc');
    // the wrap of light round snow ends where the ground itself looks away from the sun, before the map of the shade cuts it off: that edge has the teeth of the net's rows. the bank keeps it, for the clods on its shaded side live by it
    c=swap(c,'soft_=mix(sat(nl),','soft_=mix(sat(mix(nl,mix(nl*.84+.16,nl*.74+.26,STR),SNK))*mix(1.,smoothstep(-.06,.12,dot(G,L)),SNK*smoothstep(2.,3.4,past(ru_))),');
    // and so with the snow farther off, where the strip beside the road goes over into the land behind: two shades of white there would be a stain on the slope. in the shade of a mountain as well: near by it gets what the run adds there (shade, LIFT), or it lay grey and with a sharp edge behind a blue strip
    c=swap(c,'let c=alb/PI*E*lit*sh+am;',`let by_=smoothstep(900.,250.,d);let c=alb/PI*E*lit*sh+mix(am,alb*mix(vec3f(lum3(o.l.rgb)),o.l.rgb,mix(.60,1.,by_))*mix(1.08,1.12*(1.+${shade.toFixed(3)}*(1.-vs)),by_)*(1.+dot(N-G,vec3f(L.xy*.40,.55))),SNK);`);c=swap(c,'let lit=mix(sat(nl),','let lit=mix(sat(mix(nl,nl*.84+.16,SNK))*mix(1.,smoothstep(-.06,.12,dot(G,L)),SNK*(1.-fr)),');
    // the maps of the shade are read before anything sinks: what throws a bank's shade there is the net, and the strip under it keeps out of its way
    c=swap(c,'@vertex fn vsS(v:VI)->@builtin(position) vec4f{return wideP(v.p);}','@vertex fn vsS(v:VI)->@builtin(position) vec4f{return wideP(v.p-vec3f(0.,0.,select(0.,.20,v.a.w<-15.)));}');
    // the land far off
    c=swap(c,/(?:var|let) sn=smoothstep\([^;]*;c=mix\(c,vec3f\(\.76,\.79,\.84\),sn\*\.92\);/,`let WF_=smoothstep(.45,.80,o.a.y+.22*(m2-.5)+.16*(m1-.5))*smoothstep(2600.,1700.,d);var sn=smoothstep(.36,.60,e.n.z+.14*(m1-.5)+.08*(m2-.5))*(1.-.80*max(dkw,WF_))*(1.-.35*max(dkw,WF_)*m2);c=mix(mix(c,vec3f(lum3(c))*vec3f(.92,1.,1.12)*.8,.85),SNO*(.90+.10*m2),sn*.96);SNK=mix(SNK,sn,fr);`);
    c=swap(c,/let line=[^;]*;/,'let line=-900.;');
    c=swap(c,'alb=mix(mix(low,stone,','let wo_=smoothstep(1250.,900.,P.z+300.*(r1-.5))*smoothstep(.42,.60,r2*.6+r3*.4);alb=mix(mix(low,stone,');c=swap(c,'mix(vec3f(.80,.83,.88),stone,rock*.80),sn);','mix(mix(vec3f(.80,.83,.88),stone,rock*.62),vec3f(.085,.10,.105),wo_*.8),sn);SNK=sn*(1.-rock*.62)*(1.-wo_*.8);');
    // the road
    c=swap(c,'let E=F.sunE.rgb;let lh=vec3f(L.xy/length(L.xy),0.);',`{let hw_=lane(su.x);let q_=surface(su.x,su.y,hw_,e);let sn=smoothstep(.04,.66,q_.y);let pk=TRK.z*(1.-sn);let up_=RISE.x;let dn_=RISE.y;let wd_=RISE.z;let ay_=abs(su.y);
  // the noise is that of snow.js, of whole numbers: ten thousand metres down the road that of the summer has too few digits left and draws stripes and dashes
  // trodden snow is a little greyer and bluer than the bank beside it, no more than that: a quarter darker and in the shade it would be taken for asphalt
  // tracks of runners, two together, long, a little across each other. dark in trodden snow, white scratches on ice, none in loose snow
  var tr_=0.;for(var i=0;i<11;i++){let f=f32(i);let y=su.y-(hw_-.4)*(fract(f*.381+.13)*2.-1.)-(.30+.2*fract(f*.7))*sin(su.x*(.043+.007*f)+f*2.1)-.12*sin(su.x*(.17+.03*f)+f);tr_+=stripe(abs(y)-.18,.016,e.y)*smoothstep(.25,.65,snoise1(su.x*.06+f*3.,i));}
  let wv=vec2f(max(e.x,.02),max(e.y,.02));let c1=snoise(su*vec2f(.9,1.6)+3.);let c2=mix(snoise(su*vec2f(3.1,5.3)+9.),.5,smoothstep(.12,.5,wv.x));let c3=mix(snoise(su*vec2f(9.,17.)),.5,smoothstep(.04,.16,wv.x));
  let cr_=(c1-.5)*.16+(c2-.5)*.16+(c3-.5)*.12;
  // where the wheels of the buses run the snow is pressed: smoother, a shade darker, a finger deep between two low shoulders, with the ribs of the tyres along it and near by the blocks of their tread across. they are the more faint the more has slid over them since
  let tz=TRK.x;let tk=TRK.z;let td=abs(tz)-TRK.y;let bus_=step(TRK.w,.40);let shoulder=4.*tk*(1.-tk)*sign(td)*sign(tz);let tf=1.-smoothstep(.012,.035,e.y);let tn_=1.-smoothstep(.02,.06,wv.x);
  let rib=(.5+.5*cos(td*118.))*tf;let blk=smoothstep(.42,.62,fract(su.x*11.5+abs(td)*5.+.5*step(0.,td)))*tn_*tf;let tread=bus_*pk*(.35+.65*c1)*(rib*.55+blk*.45);
  let hard=SNO*vec3f(.86,.885,.915)*(.94+cr_*(1.-.6*pk))*(1.-.26*min(tr_,1.3))*mix(1.,.72+.28*det.g,.35*(1.-.6*pk))*mix(vec3f(1.),vec3f(.83,.87,.915),pk*(.40+.60*bus_))*(1.-.20*tread);
  // loose snow is whiter and without tracks: a layer a hand high, thrown up in furrows along the road and in clods. far away one looks along the road so flat that only what changes across it is left to be seen: so the furrows are what tells it from the trodden snow there, and the edge, where it ends in a small step with a dark foot
  let far_=1.-smoothstep(.35,1.6,wv.x);let fq=vec2f(su.x*.33+.7*c1,su.y*2.6);let fw=1.-smoothstep(.10,.30,e.y);var fu=0.;var fs=0.;var cl_=0.;var lr_=vec2f(0.);
  if(sn>.02){let f0_=snoise(fq+vec2f(0.,.35)+11.);let f1_=snoise(fq+vec2f(0.,-.35)+11.);fu=((f0_+f1_)*.5-.5)*fw;fs=(f0_-f1_)*fw;let lq=su*vec2f(2.3,3.1)+5.;let lw=1.-smoothstep(.25,.9,wv.x);let l0=snoise(lq);cl_=(l0-.5)*lw;lr_=(vec2f(snoise(lq+vec2f(0.,.3))-l0,snoise(lq+vec2f(.3,0.))-l0)*1.33*lw+vec2f(fs*.8,0.))*sn;}
  let e1=(up_-dn_)*.26/(2.*wd_);let foot=(1.-smoothstep(.15,.65,sn))*smoothstep(.10,.55,max(up_,dn_));let lip=smoothstep(.55,.95,sn)*(1.-smoothstep(.35,.9,min(up_,dn_)));
  let soft=SNO*mix(vec3f(1.13,1.12,1.10),vec3f(.95),smoothstep(hw_-.42+.30*(c1-.5),hw_-.04,ay_))*(.96+fu*.30+cl_*.34+(c3-.5)*.20)*(1.+.10*lip*smoothstep(hw_-.05,hw_-.40,ay_));
  // ice: where it is thin and ends it is milky, white with frost and torn, farther in it is glass, blue grey, by how clear it is (q_.w). it is polished snow and no puddle: about three quarters as bright as the snow beside it, as on the photographs of this road. scratched along the road, and here and there a breath of snow lies on it
  let cl=clamp(q_.w+(c1-.5)*.25,0.,1.);let gr=snoise(vec2f(su.x*.35,su.y*34.))*mix(1.,0.,smoothstep(.012,.06,e.y));let gr2=snoise(vec2f(su.x*.12,su.y*9.+3.));let glass=smoothstep(.16,.44,cl)*smoothstep(-.03,.15+SPREAD,WITHIN);GLS=glass;
  // its edge is torn finer than a runner feels it: in streaks along the road, a hand's breadth to and fro
  let tear=(snoise(vec2f(su.x*2.7+su.y*4.,su.y*27.))-.5)*(1.-smoothstep(.02,.06,e.y))*.26+(snoise(vec2f(su.x*.95-su.y*2.,su.y*13.+7.))-.5)*(1.-smoothstep(.05,.14,e.y))*.34+(snoise(vec2f(su.x*7.+su.y*9.,su.y*41.-su.x))-.5)*(1.-smoothstep(.012,.04,e.y))*(1.-smoothstep(.08,.3,wv.x))*.14;ICE=select(0.,smoothstep(-.09-SPREAD,.07+SPREAD,WITHIN+tear*(1.-smoothstep(.12,.40,WITHIN))),WITHIN>-.5);
  let blown=smoothstep(.56,.84,mix(snoise(vec2f(su.x*.9+su.y*1.1,su.y*5.)+vec2f(40.,7.)),.5,smoothstep(.3,1.2,wv.x)))*(1.-.6*glass);
  // scr_: the white scratches along the road, long ones of runners and fine ones. they are what tells ice in the sun from the shade of a tree
  let ice_=mix(mix(vec3f(.450,.530,.610),vec3f(.225,.302,.378),glass),vec3f(.165,.235,.315),smoothstep(.45,.95,cl))*(.86+.28*gr2);let scr_=min(tr_,1.)*(.15+.5*c2)+smoothstep(.58,.95,gr)*(.12+.36*c1);
  ROU=mix(.30,.12,glass)+.05*gr2+.2*blown;GRO=((gr-.5)*.16+(gr2-.5)*.07)*ICE;
  var a_=mix(mix(mix(hard,soft,sn)*(1.-.14*foot),mix(ice_,SNO*vec3f(.82,.90,.97),scr_),ICE),SNO*vec3f(.95,.97,1.),ICE*blown*.6);
  // grit: grains of a centimetre or two, and from afar only a tinge. it sinks into loose snow
  let gf_=smoothstep(.035,.008,max(e.y,e.x*.5));let sp=smoothstep(.62,.86,snoise(su*vec2f(47.,53.)))*gf_+.16*(1.-gf_);a_=mix(a_,vec3f(.20,.155,.11),min(.85,q_.z*sp*1.1*(1.-.7*sn)));
  rel=mix(rel,vec2f(0.,0.),max(max(ICE,sn),pk*.6))+(lr_*.62+vec2f(-e1*.17*smoothstep(hw_-.3,hw_-.7,ay_)-shoulder*.11*bus_*(1.-sn),0.))*(1.-ICE);m.a=a_;m.p=0.;m.k=mix(mix(mix(.55,.95,pk),.15,sn),1.7*(1.-.6*blown),ICE)*(1.-.5*q_.z);}let E=F.sunE.rgb;let lh=vec3f(L.xy/length(L.xy),0.);`);
    // toward the sun ice gleams, in a wider strip than dry stone and in streaks along the road
    c=swap(c,'exp(-sq(az/.145))','exp(-sq(az/mix(.145,.46,ICE)))');c=swap(c,'exp(-V.z*12.)','exp(-V.z*mix(12.,2.6,ICE))');c=swap(c,'mix(1.,gl,mix(.12,.32,smoothstep(.022,.007,px.y)))','mix(mix(1.,gl,mix(.12,.32,smoothstep(.022,.007,px.y))),1.6*(.30+2.4*smoothstep(-.02,.045,GRO)),ICE)');c=swap(c,'sunSpec(N0,V,L,.58,vec3f(.045))','sunSpec(normalize(N0+rt*GRO),V,L,mix(.62,max(ROU,.22),ICE),vec3f(.045))');
    c=swap(c,'envR(normalize(reflect(-V,N0)+vec3f(0.,0.,.10)),.62)*envB(vec3f(.04),.62,max(dot(N0,V),.02))*ao*.45*m.k','envR(normalize(reflect(-V,N0)+rt*GRO*1.2+vec3f(0.,0.,mix(.10,.03,ICE))),mix(.62,ROU*.8,ICE))*envB(vec3f(.04),mix(.62,ROU*.8,ICE),max(dot(N0,V),.02))*ao*mix(.30,1.9,ICE)');c=swap(c,';c+=ev;',';let sl=lum3(SNO*.7*sk*ao);let el=lum3(ev);c+=ev*mix(1.,min(1.,(sl*.19+.09*max(el-sl,0.))/max(el,1e-5)),ICE)*mix(vec3f(1.),vec3f(.88,1.,1.16)*el/max(ev,vec3f(1e-5)),ICE);');
    c=swap(c,'let sk=mix(o.l.rgb,',`let sk=o.l.rgb*1.10*(1.+${shade.toFixed(3)}*(1.-o.l.w));let skO=mix(o.l.rgb,`);
    // in the shade the edges of the road are as white as its middle, and ice is lighter than in the sun: lit by the sky alone it would be a dark band, and a dark band on a road is asphalt
    c=swap(c,'mix(vec3f(1.),vec3f(1.34,1.06,.70),wm)*m.a*mix(vec3f(1.),det,.35*dark)*sk*ao;c+=am;',`m.a*mix(mix(vec3f(1.),det,.35*dark),vec3f(1.300,1.365,1.320)/(1.+${(shade*.3).toFixed(3)}*(1.-o.l.w)),ICE*GLS*dark)*sk*ao;c+=am;`);
    // a square or a side road under snow has the light of the snow beside it
    c=swap(c,'if(gls>.0){rough=.06;f0=vec3f(.06);alb*=.35;}',`am=mix(am,alb*o.l.rgb*1.12*(1.+${shade.toFixed(3)}*(1.-o.l.w)),sU);if(gls>.0){rough=.06;f0=vec3f(.06);alb*=.35;}`);
    // spruces with snow on their boughs, the leaves of the others gone
    c=swap(c,'if(o.a.z>19.5){return;}\n let ly','if(o.a.z>19.5){return;}if(o.a.z<15.5||broad(uv)||(larch(o.sd.x,o.w.z)&&twig(uv)>.40)){discard;}\n let ly');
    c=swap(c,'needles(t.rgb,uv,b,lf),fir)*.92*own;let tr=alb*',`needles(t.rgb,uv,b,lf),fir)*.92*own*vec3f(.46,.55,.62);let lx=larch(b,o.w.z)&&fir;if(lx){alb=vec3f(.150,.112,.078)*(.7+.6*b)*own;}let sT=smoothstep(.34,.60,N.z*.62+C.z*.30+.75*(vn2(o.w.xy*1.1+o.w.z*2.1)-.5)+.45*(vn2(o.w.xy*4.7+o.w.z*6.)-.5))*select(.92,.30,lx);alb=mix(alb,SNO,sT);let tr=alb*(1.-sT)*`);c=swap(c,'let alb=select(leafy(t.rgb,uv,b,lf),needles','var alb=select(leafy(t.rgb,uv,b,lf),needles');
    c=swap(c,'needles(t.rgb,o.a.xy,b,lf)*vec3f(.62,.70,.70),o.a.z>45.&&!broad(o.a.xy));','needles(t.rgb,o.a.xy,b,lf)*vec3f(.40,.47,.50),o.a.z>45.&&!broad(o.a.xy));{if(larch(b,o.w.z)&&o.a.z>45.&&!broad(o.a.xy)){alb=vec3f(.135,.105,.080)*(.7+.6*b);if(noiseT(o.p.xy+29.)>.55){discard;}}let sT=smoothstep(.15,.70,N.z*.7+C.z*.25+.9*(vn2(o.a.xy*170.+b*31.)-.5))*.62;if(!(o.a.z>45.&&!broad(o.a.xy))){alb=vec3f(.13,.115,.105)*(.7+.6*b);if(noiseT(o.p.xy+17.)>.42){discard;}}alb=mix(alb,SNO,sT);}');c=swap(c,'let alb=select(leafy(t.rgb,o.a.xy,b,lf)','var alb=select(leafy(t.rgb,o.a.xy,b,lf)');
    c=swap(c,'if(o.uv.z<19.5&&a<.08+.84*ign(o.p.xy)){','if(o.uv.z<15.5||(o.uv.z<16.5&&broad(o.uv.xy))||(o.uv.z<19.5&&a<.08+.84*ign(o.p.xy))){');
    // stones, roofs and walls: snow on what looks up
    c=swap(c,/let rg=select\(select\(\.82,\.62,ly==5\),\.7,plant\);/,'let sP=smoothstep(.38,.66,G.z*.7+N.z*.3+.25*(vn2(o.w.xy*2.7+o.w.z)-.5));alb=mix(alb,SNO,sP);let rg=select(select(.82,.62,ly==5),.7,plant);');
    // the drains of steel across the lane lie under the snow. they are part of the world of the summer: known by what they are made of, by lying flat, and by a texture that is counted in pieces of a few square decimetres and not in metres. so do the brooks, which are half a metre wide up there (their last number is 2 to 3, town.mjs): left open they were black slits in a slope of snow. only the wider streams still show their water
    c=swap(c,' var N=normalize(M3*vec3f(tn.xy*.9,max(tn.z,.25)));if(kind==8)',' {let p_=dpdx(P.xy);let q_=dpdy(P.xy);let s_=dpdx(o.a.xy);let t_=dpdy(o.a.xy);if((kind==5||(kind==11&&abs(o.a.w-547.)<.5))&&abs(fract(o.a.z)-.4)<.02&&G.z>.9&&abs(p_.x*q_.y-p_.y*q_.x)<.08*abs(s_.x*t_.y-s_.y*t_.x)){discard;}if(kind==8&&o.a.w>1.9){discard;}}let sU=max(smoothstep(.40,.60,G.z+.10*(n1-.5)),select(0.,1.,street_))*select(1.,0.,kind==8);if(sU>0.){alb=mix(alb,snowy(P,G,0.,dot_(P,G)).a,sU);rough=mix(rough,.8,sU);gls*=1.-sU;}if(kind==8){let w_=smoothstep(.30,.62,vn2(P.xy*.45+3.)*.6+vn2(P.xy*1.7)*.4);alb=mix(alb*.6,SNO*.95,w_);tn=mix(tn,vec3f(0.,0.,1.),w_);rough=mix(rough,.8,w_);}\n var N=normalize(M3*vec3f(tn.xy*.9,max(tn.z,.25)));if(sU>0.){N=normalize(mix(N,FACE,sU));}if(kind==8)');
    c=swap(c,'alb/PI*sat(nl)*mix(vec3f(1.),vec3f(lum3(E))','alb/PI*sat(mix(nl,nl*.84+.16,sU))*mix(vec3f(1.),vec3f(lum3(E))');c=swap(c,'select(0.,grey,street_)','select(0.,grey*(1.-sU),street_)');c=swap(c,'*select(1.,-gls,street_)','*select(1.,-gls,street_)*(1.-sU)');
  }
  return c};
