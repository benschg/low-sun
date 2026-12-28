// How the land of the two roads over the Albula pass is coloured: the shaders of the road to Küblis with pictures from the air of its own, and an alp of pale grass, dark heath and scrub in place of one green, as on the road from the Heuberge. No lane of concrete and no gravel
// look: PICS: the squares from the air beside the road, [layer, how far its left and its lower edge lie from the middle of the world to the east and north, side], metres. those under 3000 m are finer and lie over the others. 20 to 23 are the land round the middle, 9.6 km wide, 24 to 27 the mountains, 29 the boards beside the road
// SNOW: how much higher the snow begins than on the road to Küblis, metres. GREY: the loose blocks are of limestone. WOOD: how much more of the sky's light than calculated trees get where a mountain keeps the sun off them; the grass and the ground below them get two thirds of that. beside a road that is pale in the shade spruces would be black without it. CUT: the road is cut into rock, so what stands steeper than fifty degrees is bare right from its edge on
import {alpine as base} from './run-kueblis-look.js';
const f1=v=>v.toFixed(1),T_=119*Math.PI/180,n6=v=>v.toFixed(6);
export const look=({name,PICS,SNOW=520,GREY=false,WOOD=0,CUT=false})=>{
const wide=PICS.filter(p=>p[3]>3000),fine=PICS.filter(p=>p[3]<=3000),mid=([,x,y,s])=>`vec2f(${f1(x+s/2)},${f1(y+s/2)})`,at=([l,x,y,s])=>`aeAt(${l},q,vec2f(${f1(x)},${f1(y)}),${f1(s)},ga,gb)`;
const AER=`fn aer(P:vec3f,gx:vec2f,gy:vec2f)->Ae{let q=swiss(P.xy);let ga=turnE(gx);let gb=turnE(gy);let i=select(vec2i(0),vec2i(1),q>vec2f(0.));let k=i.x+2*i.y;let d=distance(F.cam.xyz,P);let nr=smoothstep(1500.,700.,d);let nf=smoothstep(2700.,1800.,d);let wB=smoothstep(4780.,4400.,max(abs(q.x),abs(q.y)));var o:Ae;
 if(wB<1.){o=aeAt(24+k,q,vec2f(i)*14400.-14688.,14976.,ga,gb);}if(wB>0.){let b=aeAt(20+k,q,vec2f(i)*4800.-4896.,4992.,ga,gb);if(wB<1.){o=mixA(o,b,wB);}else{o=b;}}
 if(nr>0.){${wide.map(p=>`{let e=abs(q-${mid(p)});let w=smoothstep(${f1(p[3]/2-5)},${f1(p[3]/2-160)},max(e.x,e.y))*nr;if(w>0.){o=mixA(o,${at(p)},w);}}`).join('')}}
 if(nf>0.){${fine.map(p=>`{let e=abs(q-${mid(p)});let w=smoothstep(${f1(p[3]/2-5)},${f1(p[3]/2-160)},max(e.x,e.y))*nf;if(w>0.){o=mixA(o,${at(p)},w);}}`).join('')}}return o;}
`,FIELD=`// how the ground near by differs in colour, against a usual green: the same picture, a little out of focus. heath and scrub are far darker than any meadow. what is grey there is a roof or a road, and does not colour the grass beside it
fn tint(l:i32,u:vec2f,s:f32)->vec3f{let c=textureSampleGrad(tProp,sW,vec2f(u.x,1.-u.y),l,vec2f(s,0.),vec2f(0.,s)).rgb;return mix(clamp(c/vec3f(0.0718,0.1420,0.0342),vec3f(.34,.30,.34),vec3f(2.1)),vec3f(1.),smoothstep(.66,.86,c.b/max(c.g,.001))*smoothstep(.05,.09,c.g));}
fn field(p:vec2f)->vec3f{let q=swiss(p);var b=vec2f(9.,9.);var l=0;var u=vec2f(.5);${wide.map(p=>`{let e=(q-vec2f(${f1(p[1])},${f1(p[2])}))/${f1(p[3])};let m=max(abs(e.x-.5),abs(e.y-.5));if(m<b.x){b.x=m;l=${p[0]};u=e;}}`).join('')}return mix(vec3f(1.),tint(l,u,.0016),step(b.x,.497));}
`;
return(name_,src)=>{let s=base(name_,src);if(name_!=='world')return s;const no=a=>{throw new Error(name+': not in the shaders: '+a)},swap=(a,b)=>{if(!s.includes(a))no(a);s=s.replace(a,()=>b)},between=(a,b,c)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0||s.indexOf(a,i+1)>=0)no(a);s=s.slice(0,i)+c+s.slice(j)};
  between('const CT=','struct Ae{',`const CT=${n6(Math.cos(T_))};const ST=${n6(Math.sin(T_))};\n`);between('fn swiss(','fn turnE(','fn swiss(p:vec2f)->vec2f{return vec2f(p.x*CT-p.y*ST,p.y*CT+p.x*ST);}\n');between('fn aer(','// how the fields near by',AER);between('fn tint(','// a scan laid down',FIELD);
  // the pictures from the air know best how brown the heights are, so the rule adds only a little to them. crops of moss and heath are rougher than a meadow
  swap('smoothstep(980.,1400.,P.z)*(1.-rk)*(1.-wd)*.7','smoothstep(980.,1400.,P.z)*(1.-rk)*(1.-wd)*.25');
  swap('let tus=vn2(uv*.9+3.)*.6+vn2(uv*2.3)*.4;a*=mix(1.,.70+.6*tus,smoothstep(.8,.1,px));','let tus=vn2(uv*.9+3.)*.6+vn2(uv*2.3)*.4;let hea=smoothstep(.72,.45,lum3(fd));a*=mix(1.,mix(.70+.6*tus,.45+1.1*tus,hea),smoothstep(.8,.1,px));a=mix(a,a*mix(vec3f(.86,.98,.80),vec3f(1.35,.98,.95),smoothstep(.35,.7,vn2(uv*.6+31.))),hea*.8);');
  swap('// gravel along the asphalt, trodden into the grass','a=mix(a,vec3f(lum3(a))*vec3f(.98,1.05,.60),.24*smoothstep(700.,1150.,P.z)*(1.-wd)*(1.-rk)*(1.-sn));\n // gravel along the asphalt, trodden into the grass');
  swap('alb=mix(alb,c*mix(vec3f(1.02,.98,.80),vec3f(1.),max(gry,sn)),fr);','alb=mix(alb,c*mix(vec3f(.95,1.02,.82),vec3f(1.),max(gry,sn)),fr);');
  // it is summer, and the pass itself lies at 2300 m: only the highest slopes round about keep their snow
  swap('smoothstep(1760.,2060.,P.z+',`smoothstep(${f1(1760+SNOW)},${f1(2060+SNOW)},P.z+`);swap('smoothstep(1690.,1960.,P.z+640.*smoothstep(4200.,12000.,length(swiss(P.xy)))',`smoothstep(${f1(1690+SNOW)},${f1(1960+SNOW)},P.z+240.*smoothstep(4200.,12000.,length(swiss(P.xy)))`);swap('mix(1560.,820.,smoothstep(13000.,24000.,ds))','mix(2060.,1700.,smoothstep(13000.,24000.,ds))');
  // the floor of the wood beside the road lies in full sun: needles of a dull brown, with moss and low green between them, and nothing that comes back every two metres
  swap('let f=gd(1,uv/2.1,ga/2.1,gb/2.1)*vec3f(.86,.84,.80);','let f0=gdn(1,uv/2.1,ga/2.1,gb/2.1,nt(uv/2.1));let l0=lum3(f0);let mos=smoothstep(.40,.66,vn2(uv*.31+4.)*.55+vn2(uv*1.3+9.)*.45);let f=mix(mix(vec3f(l0),f0,.52)*vec3f(.90,.83,.70),vec3f(.058,.086,.024)*(.45+6.*l0),mos*.70);');
  // between the trees one sees the floor of the wood, and not what the picture shows there: their crowns. in the shade the sky colours the land less blue
  swap('var c=e.a;let l=lum3(c);','var c=e.a;let wf=smoothstep(.25,.6,o.a.y)*smoothstep(2600.,1700.,d);c=mix(c,vec3f(.030,.034,.017)*(.55+.9*vn2(P.xy*.13))+.12*lum3(c)*vec3f(1.05,1.,.7),wf*.85);let l=lum3(c);');
  swap('*vec3f(1.04,1.,.92),o.l.rgb,.55)','*vec3f(1.04,1.,.92),o.l.rgb,.34)');
  // tufts take on the colour of the ground they stand in, or they would be dark spots on a pale pasture
  swap('if(!bloom_){alb*=mix(vec3f(1.),field(o.w.xy),.55);}','if(!bloom_){let hi=smoothstep(700.,1150.,o.w.z);alb*=mix(vec3f(1.),field(o.w.xy),.55+.35*hi)*mix(1.,mix(1.55,1.02,up_),hi);alb=mix(alb,vec3f(lum3(alb))*vec3f(.98,1.05,.60),.24*hi);}');
  // nothing here is paved with concrete. the paving beside the road: 1 asphalt, 2 gravel (alp.mjs), one runs over into the other
  between('fn conc_(','fn concAt(','fn conc_(p:vec2f)->f32{return -1.;}\n');swap('stripe((z-round(z))*5.,.012,w)*.7)','0.)');swap('select(9,30,own)','select(9,29,own)');
  swap('var cc=conc_(P.xy);if(cc<0.){cc=step(.5,o.a.w);}grey=.5-.5*cc;if(o.a.w>.25&&o.a.w<.5){','let cc=step(2.,o.a.w);let gk=smoothstep(.36,.64,1.-abs(o.a.w-2.)+(vn2(P.xy*1.3)-.5)*.45+(vn2(P.xy*5.1)-.5)*.2);grey=.5-.5*cc*(1.-gk);if(gk>=1.){');
  swap('alb=s.a;tn=s.n;gls=-s.k;rough=.8;','if(gk>0.&&gk<1.){let g2=gravel(P.xy,o.a.x,px_,py_);s.a=mix(s.a,g2.a,gk);s.n=mix(s.n,g2.n,gk);s.k=mix(s.k,g2.k,gk);}alb=s.a;tn=s.n;gls=-s.k;rough=.8;');
  // the blocks beside the road are of pale grey stone
  if(GREY)swap('let rg=select(select(.82,.62,ly==5)','if(ly<4){alb=mix(vec3f(lum3(alb))*vec3f(1.03,1.,.94),alb,.12)*1.18;}let rg=select(select(.82,.62,ly==5)');
  if(CUT)swap('*smoothstep(3.,12.,dr)+rk0*.0)','*max(smoothstep(3.,12.,dr),smoothstep(.31,.43,st+(n2-.5)*.10)*smoothstep(.2,1.1,dr))+rk0*.0)');
  // the faces above it are tens of metres high: the scan laid down so that it does not come back row by row, and dark streaks where water runs down
  if(CUT){swap('gd(4,ub/7.3,ku/7.3,kv/7.3)','gdn(4,ub/7.3,ku/7.3,kv/7.3,nt(ub/7.3))');swap('gd(4,ua/7.3,ku/7.3,kv/7.3)','gdn(4,ua/7.3,ku/7.3,kv/7.3,nt(ua/7.3))');swap('nn=mix(nn,vec3f(gn(4,u/7.3,ku/7.3,kv/7.3).xy','nn=mix(nn,vec3f(gnn(4,u/7.3,ku/7.3,kv/7.3,nt(u/7.3)).xy');
    swap('a=mix(a,c,rk);nn=','let wet=smoothstep(.50,.78,vn2(vec2f(u.x*.42,u.y*.035)+7.)*.65+vn2(vec2f(u.x*1.9,u.y*.11))*.35)*smoothstep(.45,.75,st);let big=vn2(u*vec2f(.07,.10)+3.);a=mix(a,c*mix(vec3f(1.),vec3f(.50,.51,.55),wet)*mix(vec3f(.86,.87,.90),vec3f(1.14,1.10,1.02),big),rk);nn=');}
  if(WOOD){const w=(k,v)=>`(1.+${(WOOD*k).toFixed(3)}*(1.-${v}))`;swap('*mix(ao,max(ao,.45),dk);','*mix(ao,max(ao,.45),dk)*'+w(1,'o.sd.y')+';');swap(',.35,1.3),.5)*ao;let back=',',.35,1.3),.5)*ao*'+w(1,'o.l.w')+';let back=');swap('let am=alb*keep(','let am='+w(.67,'o.sd.y')+'*alb*keep(');swap('let am=alb*mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.90),o.l.rgb,.45)*oc;','let am=alb*mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.90),o.l.rgb,.45)*oc*'+w(.67,'o.l.w')+';')}
  // a lake: no white water, but green and still, with the sky in it
  swap('*.6+vn2(q*.31)*.45));rough=.12;','*.6+vn2(q*.31)*.45));rough=.12;if(o.a.w>.2&&o.a.w<.5){tn=vec3f(w*.05,1.);alb=mix(vec3f(.008,.045,.041),vec3f(.017,.080,.070),vn2(P.xy*.021+3.));rough=.07;}');
  // rock that hangs over the road (schiers/k2/rail.mjs, kind 13): the same stone as in the slopes, laid along the face
  swap('else if(kind==12){let f=front_','else if(kind==13){let r1=gd(4,uv/7.3,gx/7.3,gy/7.3);let r2=gd(2,uv/vec2f(61.,43.),gx/52.,gy/52.);alb=lum3(r1)/.17*mix(.55,1.25,sat(lum3(r2)/.30))*mix(vec3f(.215,.212,.205),vec3f(.165,.170,.178),n1);tn=vec3f(gn(4,uv/7.3,gx/7.3,gy/7.3).xy*1.2,.7);rough=.95;}\n else if(kind==12){let f=front_');
  between('if(su.x<PLE){m=slabs(','let E=F.sunE.rgb;let lh=','');
  // lacquer on parked cars: even, and it shines
  swap('alb=col*col*mix(1.,.72+.5*st,select(.45,1.,r>.55))*(.90+.2*n1);rough=.8;}','alb=col*col*mix(1.,.72+.5*st,select(.45,1.,r>.55))*(.90+.2*n1);rough=.8;if(r>.96){alb=col*col;rough=.24;}}');swap('select(select(.8,.22,kind>8),select(3.2,1.6,kind==12),gls>.5)','select(select(select(.8,.22,kind>8),1.5,kind==11&&r>.96),select(3.2,1.6,kind==12),gls>.5)');
  return s}};
