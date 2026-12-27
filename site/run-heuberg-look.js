// How the land of the road from the Fideriser Heuberge is coloured: the shaders of the road to Küblis, turned to this world, with its own pictures from the air, and with what only this road has: a lane of nearly white concrete down from the start, a stretch of gravel in the wood, and an alp of pale grass, dark heath, fen and alder in place of one green
// layers of its own: 19 the upper half of the road from the air, 28 the lower half (each 3.6 km wide), 20 to 23 the land round them, 24 to 27 the mountains, 29 the boards beside the road, 30 and 31 the open bowl of the first two kilometres (1.9 km wide)
import {alpine as base} from './run-kueblis-look.js';
export const TURN=63,CONC=[58,2166],GRAVEL=[3140,3417];   // metres of the road
const T_=TURN*Math.PI/180,n6=v=>v.toFixed(6);
const AER=`fn aer(P:vec3f,gx:vec2f,gy:vec2f)->Ae{let q=swiss(P.xy);let ga=turnE(gx);let gb=turnE(gy);let i=select(vec2i(0),vec2i(1),q>vec2f(0.));let k=i.x+2*i.y;let nr=smoothstep(1500.,700.,distance(F.cam.xyz,P));let e=abs(q-vec2f(0.,-1850.));let wA=smoothstep(1795.,1640.,max(e.x,e.y))*nr;let e2=abs(q-vec2f(0.,1550.));let wN=smoothstep(1795.,1640.,max(e2.x,e2.y))*nr;let wB=smoothstep(4780.,4400.,max(abs(q.x),abs(q.y)));var o:Ae;
 if(wB<1.){o=aeAt(24+k,q,vec2f(i)*14400.-14688.,14976.,ga,gb);}if(wB>0.&&max(wA,wN)<1.){let b=aeAt(20+k,q,vec2f(i)*4800.-4896.,4992.,ga,gb);if(wB<1.){o=mixA(o,b,wB);}else{o=b;}}
 if(wN>0.&&wA<1.){let a=aeAt(28,q,vec2f(-1800.,-250.),3600.,ga,gb);o=mixA(o,a,wN);}if(wA>0.){let a=aeAt(19,q,vec2f(-1800.,-3650.),3600.,ga,gb);if(wA<1.){o=mixA(o,a,wA);}else{o=a;}}
 // the bowl round the start lies open: there the pictures are twice as fine, and serve farther out
 let nf=smoothstep(2700.,1800.,distance(F.cam.xyz,P));if(nf>0.){let s1=abs(q-vec2f(450.,-1600.));let w1=smoothstep(945.,790.,max(s1.x,s1.y))*nf;if(w1>0.){o=mixA(o,aeAt(31,q,vec2f(-500.,-2550.),1900.,ga,gb),w1);}let s0=abs(q-vec2f(-350.,-3400.));let w0=smoothstep(945.,790.,max(s0.x,s0.y))*nf;if(w0>0.){o=mixA(o,aeAt(30,q,vec2f(-1300.,-4350.),1900.,ga,gb),w0);}}return o;}
`,FIELD=`// how the ground near by differs in colour, against a usual green: the same picture, a little out of focus. heath and scrub are far darker than any meadow
// what is grey there is a roof or a road, and does not colour the grass beside it
fn tint(l:i32,u:vec2f,s:f32)->vec3f{let c=textureSampleGrad(tProp,sW,vec2f(u.x,1.-u.y),l,vec2f(s,0.),vec2f(0.,s)).rgb;return mix(clamp(c/vec3f(0.0718,0.1420,0.0342),vec3f(.34,.30,.34),vec3f(2.1)),vec3f(1.),smoothstep(.66,.86,c.b/max(c.g,.001))*smoothstep(.05,.09,c.g));}
fn field(p:vec2f)->vec3f{let q=swiss(p);let u=q-vec2f(-1800.,select(-3650.,-250.,q.y>-150.));let w=u/3600.;return mix(vec3f(1.),tint(select(19,28,q.y>-150.),w,.0016),step(max(abs(w.x-.5),abs(w.y-.5)),.497));}
`,CONCRETE=`
// the lane down from the start: concrete, washed nearly white, poured in lengths of six metres, with a fine grey seam where the two halves of it meet. beside it half a metre of gravel. what is drawn out by speed is so here as well: e is half of what a dot covers
fn pale(q:vec2f,e:vec2f,ms:vec2f,gx:vec2f,gy:vec2f,det:vec3f)->Rd{var o:Rd;let ay=abs(q.y);let ae=ay+3.75-HWv-WDv;let z=q.x/6.;let zb=round(z);let zd=(z-zb)*6.;let n1=vn2(q*vec2f(.31,2.1)+5.);let n2=vn2(q*vec2f(2.7,6.1));let n3=fb2(q.yx*vec2f(.9,.13)+3.);
 let gX=gx.yx+vec2f(0.,abs(ms.x));var a=beton(q.yx,gX,gy.yx,mix(vec3f(1.),det,.7))*vec3f(1.05,1.065,1.10)*mix(.87+.22*h21(vec2f(zb-1.,7.)),.87+.22*h21(vec2f(zb,7.)),sat(.5+zd/(2.*e.x)));
 // here and there half a length was poured again, and is greyer still
 let zi=q.x/6.-.5;let hs=select(11.,17.,q.y>0.);a*=1.-.20*mix(step(.90,h21(vec2f(floor(zi),hs))),step(.90,h21(vec2f(floor(zi)+1.,hs))),sat(.5+(fract(zi)-1.)*3./e.x))*smoothstep(-e.y,e.y,ay-.02);
 // two greyer tracks where the wheels run, the seam, the joints with their dirt, and stains that run across where water has flowed over it. toward the edges earth is washed onto it
 let tw=ay-min(HWv*.5,.86);a*=mix(1.02,.84,exp(-sq(tw/.31))*(.35+.75*n1));a*=1.-.27*smoothstep(.5,.80,n3)*(.4+n2);a=mix(a,vec3f(.155,.138,.105)*(.7+.6*n2),smoothstep(-.75,.05,ae-3.62+.5*(n1-.5))*smoothstep(.30,.75,n2*.55+n1*.45)*.50);
 // where somebody has braked: two black lines a car's width apart, and now and then a single thin one
 for(var i=0;i<2;i++){let ln=select(31.,19.,i==1);let zc=q.x/ln+f32(i)*.37;let id=floor(zc);let f=(zc-id)*ln;let h1=h21(vec2f(id,21.+f32(i)));let h2=h21(vec2f(id,43.+f32(i)));let L=6.+h1*(ln-9.);let y=q.y-(h2-.5)*1.3-.05*sin(q.x*.31+h1*6.)-(h1-.5)*.02*f;let on=step(.42,h21(vec2f(id,5.+f32(i))))*smoothstep(1.,3.5,f)*smoothstep(L,L-4.,f);let w=select(abs(abs(y)-.74),abs(y),i==1);a*=1.-on*stripe(w,select(.075,.022,i==1),e.y+.008)*(.24+.34*n2);}let r=h21(vec2f(zb,3.7));
 a=mix(a,vec3f(.255,.250,.235),stripe(q.y+.03*(n1-.5),.022+.03*n1,e.y+.01)*(.45+.4*n1));a*=1.-.16*exp(-sq(zd/(.06+e.x)))*(.4+n2)*.06/(.06+e.x)*2.;a=mix(a,vec3f(.095,.09,.078),stripe(zd+.008*sin(q.y*2.3+zb),.011+.009*r,e.x)*.9);
 let cr=fract(z+.37+.2*r)*6.-3.+.16*sin(q.y*2.1+r*9.)+.05*sin(q.y*7.);a=mix(a,vec3f(.17,.165,.15),step(.72,h21(vec2f(floor(z+.37+.2*r),5.1)))*stripe(cr,.004,e.x)*.75);
 // its edge, broken a little here and there, and the gravel it lies in
 let cut=ae-3.62+.05*(n2-.5)+.09*(n1-.5);let g=smoothstep(-.018-e.y,.018+e.y,cut);if(g>0.){let t5=gdn(5,q.yx/1.1,gX/1.1,gy.yx/1.1,nt(q.yx/1.1));let l5=max(lum3(t5),.01);var v=mix(vec3f(l5),t5,.35)*min(1.,.36/l5)*vec3f(1.13,1.10,1.03)*(.80+.4*n1);v=mix(v,vec3f(.080,.105,.034)*(.6+.9*l5/.3),smoothstep(.56,.74,n2*.5+n1*.35+.22*smoothstep(.18,.6,cut))*.75);a=mix(a*(1.-.25*smoothstep(-.10,.0,cut)*n1),v,g);}
 o.a=a;o.p=0.;o.k=.55*(1.-g);return o;}
// gravel, rolled hard: two pale tracks, loose stones between and beside them, puddles that have dried
fn stony(q:vec2f,e:vec2f,ms:vec2f,gx:vec2f,gy:vec2f,det:vec3f)->Rd{var o:Rd;let ay=abs(q.y);let ae=ay+3.75-HWv-WDv;let gX=gx.yx+vec2f(0.,abs(ms.x));let p=q.yx;let n1=fb2(p*vec2f(1.1,.17)+5.);let n2=vn2(p*1.9)*.6+vn2(p*5.3+3.)*.4;let k0=nt(p/.8);let t=gdn(5,p/.8,gX/.8,gy.yx/.8,k0);let l=max(lum3(t),.01);let tw=exp(-sq((ay-.84-.1*(n1-.5))/.34));
 var a=mix(vec3f(mix(.27,l,mix(.75,.35,tw))),t,.3)*min(1.,.34/l)*vec3f(1.18,1.13,1.02)*(.76+.42*n1)*(1.+.26*tw);a*=mix(vec3f(1.),det,.4);a=mix(a,a*vec3f(.66,.62,.56),smoothstep(.62,.80,fb2(p*vec2f(.8,.45)+17.))*.6);
 let g=smoothstep(-.10-e.y,.16+e.y,ae-3.72+.42*(n2-.5));a=mix(a,mix(a*.8,vec3f(.066,.100,.028)*(.6+.9*vn2(p*9.)),.35+.5*smoothstep(.35,.7,n2)),g);o.a=a;o.p=0.;o.k=.30*(1.-g);return o;}
`;
export const alpine=(name,src)=>{let s=base(name,src);if(name!=='world')return s;const no=a=>{throw new Error('heuberg: not in the shaders: '+a)},swap=(a,b)=>{if(!s.includes(a))no(a);s=s.replace(a,()=>b)},between=(a,b,c)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0||s.indexOf(a,i+1)>=0)no(a);s=s.slice(0,i)+c+s.slice(j)};
  // turned by 63 degrees, and round the point 2775000 / 1196250
  between('const CT=','struct Ae{',`const CT=${n6(Math.cos(T_))};const ST=${n6(Math.sin(T_))};\n`);between('fn swiss(','fn turnE(','fn swiss(p:vec2f)->vec2f{return vec2f(p.x*CT-p.y*ST,p.y*CT+p.x*ST);}\n');between('fn aer(','// how the fields near by',AER);between('fn tint(','// a scan laid down',FIELD);
  // the pictures from the air know best how brown the heights are, so the rule adds only a little to them. crops of moss and heath are rougher than a meadow
  swap('smoothstep(980.,1400.,P.z)*(1.-rk)*(1.-wd)*.7','smoothstep(980.,1400.,P.z)*(1.-rk)*(1.-wd)*.25');
  swap('let tus=vn2(uv*.9+3.)*.6+vn2(uv*2.3)*.4;a*=mix(1.,.70+.6*tus,smoothstep(.8,.1,px));','let tus=vn2(uv*.9+3.)*.6+vn2(uv*2.3)*.4;let hea=smoothstep(.72,.45,lum3(fd));a*=mix(1.,mix(.70+.6*tus,.45+1.1*tus,hea),smoothstep(.8,.1,px));a=mix(a,a*mix(vec3f(.86,.98,.80),vec3f(1.35,.98,.95),smoothstep(.35,.7,vn2(uv*.6+31.))),hea*.8);');
  // and up there the green is duller than in the valley
  swap('// gravel along the asphalt, trodden into the grass','a=mix(a,vec3f(lum3(a))*vec3f(.98,1.05,.60),.24*smoothstep(700.,1150.,P.z)*(1.-wd)*(1.-rk)*(1.-sn));\n // gravel along the asphalt, trodden into the grass');
  // it is summer: the meadows on the slopes are greener than the late pictures from the air
  swap('alb=mix(alb,c*mix(vec3f(1.02,.98,.80),vec3f(1.),max(gry,sn)),fr);','alb=mix(alb,c*mix(vec3f(.87,1.03,.80),vec3f(1.),max(gry,sn)),fr);');
  // the floor of the wood on the steep banks beside the road lies in full sun: needles and leaves of a dull brown, with moss and low green between them, and nothing that comes back every two metres
  swap('let f=gd(1,uv/2.1,ga/2.1,gb/2.1)*vec3f(.86,.84,.80);','let f0=gdn(1,uv/2.1,ga/2.1,gb/2.1,nt(uv/2.1));let l0=lum3(f0);let mos=smoothstep(.40,.66,vn2(uv*.31+4.)*.55+vn2(uv*1.3+9.)*.45);let f=mix(mix(vec3f(l0),f0,.52)*vec3f(.90,.83,.70),vec3f(.058,.086,.024)*(.45+6.*l0),mos*.70);');
  // between the trees across the gorge one sees the floor of the wood, and not what the picture shows there: their crowns. in the shade the sky colours the land less blue
  swap('var c=e.a;let l=lum3(c);','var c=e.a;let wf=smoothstep(.25,.6,o.a.y)*smoothstep(2600.,1700.,d);c=mix(c,vec3f(.030,.034,.017)*(.55+.9*vn2(P.xy*.13))+.12*lum3(c)*vec3f(1.05,1.,.7),wf*.85);let l=lum3(c);');
  swap('*vec3f(1.04,1.,.92),o.l.rgb,.55)','*vec3f(1.04,1.,.92),o.l.rgb,.34)');
  // tufts take on the colour of the ground they stand in, or they would be dark spots on a pale pasture
  swap('if(!bloom_){alb*=mix(vec3f(1.),field(o.w.xy),.55);}','if(!bloom_){let hi=smoothstep(700.,1150.,o.w.z);alb*=mix(vec3f(1.),field(o.w.xy),.55+.35*hi)*mix(1.,mix(1.55,1.02,up_),hi);alb=mix(alb,vec3f(lum3(alb))*vec3f(.98,1.05,.60),.24*hi);}');
  // no place of the other two roads is paved with concrete here
  between('fn conc_(','fn concAt(','fn conc_(p:vec2f)->f32{return -1.;}\n');swap('stripe((z-round(z))*5.,.012,w)*.7)','0.)');swap('beton(P.xy,px_,py_,d)','beton(P.xy,px_,py_,d)*vec3f(1.13,1.15,1.20)');swap('select(9,30,own)','select(9,29,own)');
  // the paving beside the road: 1 asphalt, 2 gravel, 3 concrete (alp.mjs). one runs over into the other
  swap('var cc=conc_(P.xy);if(cc<0.){cc=step(.5,o.a.w);}grey=.5-.5*cc;if(o.a.w>.25&&o.a.w<.5){','let cc=step(2.,o.a.w);let gk=smoothstep(.36,.64,1.-abs(o.a.w-2.)+(vn2(P.xy*1.3)-.5)*.45+(vn2(P.xy*5.1)-.5)*.2);grey=.5-.5*cc*(1.-gk);if(gk>=1.){');
  swap('alb=s.a;tn=s.n;gls=-s.k;rough=.8;','if(gk>0.&&gk<1.){let g2=gravel(P.xy,o.a.x,px_,py_);s.a=mix(s.a,g2.a,gk);s.n=mix(s.n,g2.n,gk);s.k=mix(s.k,g2.k,gk);}alb=s.a;tn=s.n;gls=-s.k;rough=.8;');
  between('if(su.x<PLE){m=slabs(','let E=F.sunE.rgb;let lh=',`let kc=stripe(su.x-${((CONC[0]+CONC[1])/2).toFixed(1)},${((CONC[1]-CONC[0])/2).toFixed(1)},e.x);let kg=stripe(su.x-${((GRAVEL[0]+GRAVEL[1])/2).toFixed(1)},${((GRAVEL[1]-GRAVEL[0])/2).toFixed(1)},e.x+.3);if(kc>0.){let b=pale(su,e,ms,gx,gy,det);m.a=mix(m.a,b.a,kc);m.k=mix(m.k,b.k,kc);m.p*=1.-kc;rel*=1.-.55*kc;}if(kg>0.){let b=stony(su,e,ms,gx,gy,det);m.a=mix(m.a,b.a,kg);m.k=mix(m.k,b.k,kg);m.p*=1.-kg;rel*=1.+.4*kg;}
 // below the concrete the asphalt was laid in two halves: a dark seam along the middle. the newest, from 12700 on, is still black
 if(su.x>${CONC[1].toFixed(1)}&&kg<1.&&HWv<2.4){m.a=mix(m.a,m.a*.42,stripe(su.y+.05*(vn2(vec2f(su.x*.21,3.))-.5),.018,e.y+.004)*.75*smoothstep(.30,.55,vn2(vec2f(su.x*.043,8.))));}m.a*=mix(1.,.78,smoothstep(12690.,12712.,su.x)*(1.-m.p));let E=F.sunE.rgb;let lh=`.replace('let E=F.sunE.rgb;let lh=',''));
  s=s.replace('struct Rd{a:vec3f,p:f32,k:f32};',()=>'struct Rd{a:vec3f,p:f32,k:f32};'+CONCRETE);
  // lacquer on parked cars: even, and it shines
  swap('alb=col*col*mix(1.,.72+.5*st,select(.45,1.,r>.55))*(.90+.2*n1);rough=.8;}','alb=col*col*mix(1.,.72+.5*st,select(.45,1.,r>.55))*(.90+.2*n1);rough=.8;if(r>.96){alb=col*col;rough=.24;}}');swap('select(select(.8,.22,kind>8),3.2,gls>.5)','select(select(select(.8,.22,kind>8),1.5,kind==11&&r>.96),3.2,gls>.5)');
  // outside the map of the shade a plant has the sun that was worked out for it. the shaders ask for it in a place where the builder of the real roads writes a half for all of them, and trees in the shade of a mountain would shine
  if(!s.includes(',o.sd.y)'))no(',o.sd.y)');s=s.replaceAll(',o.sd.y)',',o.l.w)');
  // beside the concrete the gravel is broader than beside asphalt
  swap('fn alp(P:vec3f','var<private> GVw:f32=0.;\nfn alp(P:vec3f');swap('let gv=1.-smoothstep(.04,.46,dr+(n3-.5)*.7+(n2-.5)*.5);','let gv=1.-smoothstep(.04,.46,dr-GVw+(n3-.5)*.7+(n2-.5)*.5);');swap('let g=alp(P,G,o.a.w,0.,abs(o.a.y)-4.1,ga,gb);',`GVw=.16*step(o.a.x,${CONC[1].toFixed(1)});let g=alp(P,G,o.a.w,0.,abs(o.a.y)-4.1,ga,gb);`);
  return s};
