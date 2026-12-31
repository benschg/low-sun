// How a road looks in winter: the texts of the shaders (shaders.js, and what the road itself changes of them) with snow put into them. What lies on the road is drawn from the same rows and the same function as the ride has it (surface, lane in snow.js), so what looks like ice is ice.
// As yet a first look, to ride by: taken over from trials on both roads
import {WGSL} from './snow.js';
const SNOW='vec3f(.80,.815,.84)',swap=(t,a,b,all)=>{const n=typeof a==='string'?t.split(a).length-1:(t.match(new RegExp(a.source,'g'))||[]).length;if(n<1||(!all&&n>1))throw new Error(`winter: ${n} times: ${String(a).slice(0,90)}`);return typeof a==='string'?t.split(a).join(b):t.replace(a,()=>b)};
// ICE, GLS, ROU, GRO: how much of a dot is ice, how much of that is clear, how rough it is and how its scratches lean, SNK: how much of it is snow. ru_: where on the ground beside the road it lies, along it and across it, as the ground counts that: from the edge of the asphalt as if this were 3.75 from the middle
const LIB=()=>`
const SNO=${SNOW};var<private> ICE:f32=0.;var<private> ROU:f32=.14;var<private> GRO:f32=0.;var<private> SNK:f32=0.;var<private> GLS:f32=0.;var<private> ru_:vec2f=vec2f(0.,99.);
${WGSL}
// the same noise along one line: j tells one line from the next
fn snoise1(x:f32,j:i32)->f32{let i=i32(floor(x));let a=x-floor(x);return mix(sh2(i,j),sh2(i+1,j),a*a*(3.-2.*a));}
// bare larches among the spruces: always the same trees, the more of them the higher it goes
fn larch(b:f32,z:f32)->bool{return fract(b*7.7)<mix(.12,.55,smoothstep(640.,1050.,z));}
fn twig(uv:vec2f)->f32{return vn2(uv*vec2f(520.,520.))*.55+vn2(uv*1450.+7.)*.45;}
// height of the snow's face, for its shading near by: drifts, crust and crumbs. x height, yz slope
fn drf(p:vec2f,px:f32)->vec3f{let a=vn2d(p*vec2f(.42,.63)+3.);let b=vn2d(p*vec2f(1.7,2.6)+9.);let c=vn2d(p*8.3);let d=vn2d(p*27.);let fb=smoothstep(.45,.10,px);let fc=smoothstep(.10,.02,px);let fd=smoothstep(.030,.006,px);
 return vec3f(a.x*.55+b.x*.25*fb+c.x*.12*fc+d.x*.08*fd,a.yz*vec2f(.42,.63)*.42+b.yz*vec2f(1.7,2.6)*.11*fb+c.yz*8.3*.014*fc+d.yz*27.*.0045*fd);}
`;
export const winter=(l,c,shade)=>{
  // the air of a cold clear day: a third of the summer's haze, and less blue, or the far mountains are pale blue instead of white with hard shade
  const HZ='let k=1.-exp(-e);var hz=';if(c.includes(HZ))c=swap(swap(c,HZ,'let k=1.-exp(-e*.35);var hz='),'vec3f(.90,1.,1.17)','vec3f(.95,1.,1.08)');
  // the camera's blue for what is far (post) is for the sky alone
  if(l==='post')c=swap(c,'mix(vec3f(.97,1.,1.06),vec3f(.79,1.,1.35),','mix(vec3f(.97,1.,1.06),mix(vec3f(.87,1.,1.20),vec3f(.79,1.,1.35),smoothstep(6e4,1.2e5,zc_)),');
  // what flies up when somebody falls or drags his heels is snow and no earth
  const DU='o.l.rgb*vec3f(.88,.76,.63)';if(c.includes(DU))c=swap(swap(c,DU,'o.l.rgb*vec3f(1.04,1.08,1.13)'),'select(mix(vec3f(.16,.115,.078),vec3f(.34,.29,.235),h*h),mix(vec3f(.37,.285,.135),vec3f(.17,.165,.070),h),k.w>2.5)','vec3f(1.5,1.55,1.62)*(.8+.3*h)');
  if(l==='world'){
    c=swap(c,'fn alp(P:vec3f',LIB()+'fn alp(P:vec3f');
    c=swap(c,'let g=alp(P,G,o.a.w,0.,abs(o.a.y)-4.1,ga,gb);','ru_=o.a.xy;let g=alp(P,G,o.a.w,0.,abs(o.a.y)-4.1,ga,gb);');
    // the ground near by
    c=swap(c,/o\.a=a;o\.n=nn;o\.k=max\(rk,wd\*\.5\);return o;}|o\.a=a;o\.n=nn;o\.k=max\(max\(rk,wd\*\.5\),hd_\);return o;}/,`let dv=drf(uv,px);let ag_=a;let ng_=nn;var sW=smoothstep(.34,.56,G.z+.16*(n2-.5))*(1.-.35*smoothstep(.45,.75,wd0+(n2-.5)*.5)*smoothstep(.35,.62,n3*.5+n2*.5));
 sW=max(sW,1.-smoothstep(2.2,3.4,past(ru_)));a=mix(mix(ag_,vec3f(lum3(ag_))*vec3f(1.05,1.,.95),.55)*.8,SNO*(.90+.12*dv.x),sW);nn=mix(ng_,vec3f(-dv.yz,1.),sW);SNK=sW;o.a=a;o.n=nn;o.k=max(max(rk,wd*.5),sW);return o;}`);
    // snow in the shade is blue: what the sky gives is not greyed here
    c=swap(c,'let am=alb*mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.90),o.l.rgb,.45)*oc','let am=alb*mix(mix(vec3f(lum3(o.l.rgb))*vec3f(1.04,1.,.90),o.l.rgb,.45),o.l.rgb*1.12,SNK)*oc');
    c=swap(c,'soft_=mix(sat(nl),','soft_=mix(sat(mix(nl,nl*.88+.12,SNK)),');
    // the land far off
    c=swap(c,/(?:var|let) sn=smoothstep\([^;]*;c=mix\(c,vec3f\(\.76,\.79,\.84\),sn\*\.92\);/,`let WF_=smoothstep(.25,.6,o.a.y)*smoothstep(2600.,1700.,d);var sn=smoothstep(.36,.60,e.n.z+.14*(m1-.5)+.08*(m2-.5))*(1.-.80*max(dkw,WF_))*(1.-.35*max(dkw,WF_)*m2);c=mix(mix(c,vec3f(lum3(c))*vec3f(.92,1.,1.12)*.8,.85),SNO*(.90+.10*m2),sn*.96);`);
    c=swap(c,/let line=[^;]*;/,'let line=-900.;');
    c=swap(c,'alb=mix(mix(low,stone,','let wo_=smoothstep(1250.,900.,P.z+300.*(r1-.5))*smoothstep(.42,.60,r2*.6+r3*.4);alb=mix(mix(low,stone,');c=swap(c,'mix(vec3f(.80,.83,.88),stone,rock*.80),sn);','mix(mix(vec3f(.80,.83,.88),stone,rock*.62),vec3f(.085,.10,.105),wo_*.8),sn);');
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
  let soft=SNO*vec3f(1.13,1.12,1.10)*(.96+fu*.30+cl_*.34+(c3-.5)*.20)*(1.+.10*lip);
  // ice: where it is thin and ends it is milky, white with frost and torn, farther in it is glass, blue grey and dark, by how clear it is (q_.w). scratched along the road, and here and there a breath of snow lies on it
  let cl=clamp(q_.w+(c1-.5)*.25,0.,1.);let gr=snoise(vec2f(su.x*.35,su.y*34.))*mix(1.,0.,smoothstep(.012,.06,e.y));let gr2=snoise(vec2f(su.x*.12,su.y*9.+3.));let glass=smoothstep(.16,.44,cl)*smoothstep(-.03,.15+SPREAD,WITHIN);GLS=glass;
  // its edge is torn finer than a runner feels it: in streaks along the road, a hand's breadth to and fro
  let tear=(snoise(vec2f(su.x*2.7+su.y*4.,su.y*27.))-.5)*(1.-smoothstep(.02,.06,e.y))*.20+(snoise(vec2f(su.x*7.+su.y*9.,su.y*41.-su.x))-.5)*(1.-smoothstep(.012,.04,e.y))*(1.-smoothstep(.08,.3,wv.x))*.14;ICE=select(0.,smoothstep(-.05-SPREAD,.05+SPREAD,WITHIN+tear*(1.-smoothstep(.12,.40,WITHIN))),WITHIN>-.5);
  let blown=smoothstep(.56,.84,mix(snoise(vec2f(su.x*.9+su.y*1.1,su.y*5.)+vec2f(40.,7.)),.5,smoothstep(.3,1.2,wv.x)))*(1.-.6*glass);
  // scr_: the white scratches along the road, long ones of runners and fine ones. they are what tells ice in the sun from the shade of a tree
  let ice_=mix(mix(vec3f(.42,.505,.59),vec3f(.11,.208,.30),glass),vec3f(.05,.127,.20),smoothstep(.45,.95,cl))*(.80+.40*gr2);let scr_=min(tr_,1.)*(.15+.5*c2)+smoothstep(.58,.95,gr)*(.12+.36*c1);
  ROU=mix(.30,.12,glass)+.05*gr2+.2*blown;GRO=((gr-.5)*.16+(gr2-.5)*.07)*ICE;
  var a_=mix(mix(mix(hard,soft,sn)*(1.-.34*foot),mix(ice_,SNO*vec3f(.82,.90,.97),scr_),ICE),SNO*vec3f(.95,.97,1.),ICE*blown*.6);
  // grit: grains of a centimetre or two, and from afar only a tinge. it sinks into loose snow
  let gf_=smoothstep(.035,.008,max(e.y,e.x*.5));let sp=smoothstep(.62,.86,snoise(su*vec2f(47.,53.)))*gf_+.16*(1.-gf_);a_=mix(a_,vec3f(.20,.155,.11),min(.85,q_.z*sp*1.1*(1.-.7*sn)));
  rel=mix(rel,vec2f(0.,0.),max(max(ICE,sn),pk*.6))+(lr_*.62+vec2f(-e1*.55*smoothstep(hw_-.3,hw_-.7,ay_)-shoulder*.34*bus_*(1.-sn),0.))*(1.-ICE);m.a=a_;m.p=0.;m.k=mix(mix(mix(.55,.95,pk),.15,sn),1.7*(1.-.6*blown),ICE)*(1.-.5*q_.z);}let E=F.sunE.rgb;let lh=vec3f(L.xy/length(L.xy),0.);`);
    c=swap(c,'sunSpec(N0,V,L,.58,vec3f(.045))','sunSpec(normalize(N0+rt*GRO),V,L,mix(.62,ROU,ICE),vec3f(.045))');
    c=swap(c,'envR(normalize(reflect(-V,N0)+vec3f(0.,0.,.10)),.62)*envB(vec3f(.04),.62,max(dot(N0,V),.02))*ao*.45*m.k','envR(normalize(reflect(-V,N0)+rt*GRO*1.2+vec3f(0.,0.,mix(.10,.03,ICE))),mix(.62,ROU*.8,ICE))*envB(vec3f(.04),mix(.62,ROU*.8,ICE),max(dot(N0,V),.02))*ao*mix(.30,1.9,ICE)');c=swap(c,';c+=ev;',';let sl=lum3(SNO*.7*sk*ao);let el=lum3(ev);c+=ev*mix(1.,min(1.,(sl*.19+.09*max(el-sl,0.))/max(el,1e-5)),ICE)*mix(vec3f(1.),vec3f(.88,1.,1.16)*el/max(ev,vec3f(1e-5)),ICE);');
    c=swap(c,'let sk=mix(o.l.rgb,',`let sk=o.l.rgb*1.10*(1.+${shade.toFixed(3)}*(1.-o.l.w));let skO=mix(o.l.rgb,`);
    // in the shade the edges of the road are as white as its middle, and ice keeps its colour: lit by the sky alone it would be a dark band, and a dark band on a road is asphalt
    c=swap(c,'mix(vec3f(1.),vec3f(1.34,1.06,.70),wm)*m.a*mix(vec3f(1.),det,.35*dark)*sk*ao;c+=am;',`m.a*mix(mix(vec3f(1.),det,.35*dark),vec3f(1.65,2.,1.85)/(1.+${(shade*.9).toFixed(3)}*(1.-o.l.w)),ICE*GLS*dark)*sk*ao;c+=am;`);
    // a square or a side road under snow has the light of the snow beside it
    c=swap(c,'if(gls>.0){rough=.06;f0=vec3f(.06);alb*=.35;}',`am=mix(am,alb*o.l.rgb*1.12*(1.+${shade.toFixed(3)}*(1.-o.l.w)),sU);if(gls>.0){rough=.06;f0=vec3f(.06);alb*=.35;}`);
    // spruces with snow on their boughs, the leaves of the others gone
    c=swap(c,'if(o.a.z>19.5){return;}\n let ly','if(o.a.z>19.5){return;}if(o.a.z<15.5||broad(uv)||(larch(o.sd.x,o.w.z)&&twig(uv)>.40)){discard;}\n let ly');
    c=swap(c,'needles(t.rgb,uv,b,lf),fir)*.92*own;let tr=alb*',`needles(t.rgb,uv,b,lf),fir)*.92*own*vec3f(.46,.55,.62);let lx=larch(b,o.w.z)&&fir;if(lx){alb=vec3f(.150,.112,.078)*(.7+.6*b)*own;}let sT=smoothstep(.34,.60,N.z*.62+C.z*.30+.75*(vn2(o.w.xy*1.1+o.w.z*2.1)-.5)+.45*(vn2(o.w.xy*4.7+o.w.z*6.)-.5))*select(.92,.30,lx);alb=mix(alb,SNO,sT);let tr=alb*(1.-sT)*`);c=swap(c,'let alb=select(leafy(t.rgb,uv,b,lf),needles','var alb=select(leafy(t.rgb,uv,b,lf),needles');
    c=swap(c,'needles(t.rgb,o.a.xy,b,lf)*vec3f(.62,.70,.70),o.a.z>45.&&!broad(o.a.xy));','needles(t.rgb,o.a.xy,b,lf)*vec3f(.40,.47,.50),o.a.z>45.&&!broad(o.a.xy));{if(larch(b,o.w.z)&&o.a.z>45.&&!broad(o.a.xy)){alb=vec3f(.135,.105,.080)*(.7+.6*b);if(noiseT(o.p.xy+29.)>.55){discard;}}let sT=smoothstep(.15,.70,N.z*.7+C.z*.25+.9*(vn2(o.a.xy*170.+b*31.)-.5))*.62;if(!(o.a.z>45.&&!broad(o.a.xy))){alb=vec3f(.13,.115,.105)*(.7+.6*b);if(noiseT(o.p.xy+17.)>.42){discard;}}alb=mix(alb,SNO,sT);}');c=swap(c,'let alb=select(leafy(t.rgb,o.a.xy,b,lf)','var alb=select(leafy(t.rgb,o.a.xy,b,lf)');
    c=swap(c,'if(o.uv.z<19.5&&a<.08+.84*ign(o.p.xy)){','if(o.uv.z<15.5||(o.uv.z<16.5&&broad(o.uv.xy))||(o.uv.z<19.5&&a<.08+.84*ign(o.p.xy))){');
    // stones, roofs and walls: snow on what looks up
    c=swap(c,/let rg=select\(select\(\.82,\.62,ly==5\),\.7,plant\);/,'let sP=smoothstep(.38,.66,G.z*.7+N.z*.3+.25*(vn2(o.w.xy*2.7+o.w.z)-.5));alb=mix(alb,SNO,sP);let rg=select(select(.82,.62,ly==5),.7,plant);');
    // the drains of steel across the lane lie under the snow. they are part of the world of the summer: known by what they are made of, by lying flat, and by a texture that is counted in pieces of a few square decimetres and not in metres
    c=swap(c,' var N=normalize(M3*vec3f(tn.xy*.9,max(tn.z,.25)));if(kind==8)',' {let p_=dpdx(P.xy);let q_=dpdy(P.xy);let s_=dpdx(o.a.xy);let t_=dpdy(o.a.xy);if((kind==5||(kind==11&&abs(o.a.w-547.)<.5))&&abs(fract(o.a.z)-.4)<.02&&G.z>.9&&abs(p_.x*q_.y-p_.y*q_.x)<.08*abs(s_.x*t_.y-s_.y*t_.x)){discard;}}let sU=smoothstep(.40,.60,G.z+.10*(n1-.5))*select(1.,0.,kind==8);if(sU>0.){alb=mix(alb,SNO*(.92+.12*n1),sU);tn=mix(tn,vec3f((vec2f(n1,n2)-.5)*.3,1.),sU);rough=mix(rough,.8,sU);gls*=1.-sU;}if(kind==8){let w_=smoothstep(.30,.62,vn2(P.xy*.45+3.)*.6+vn2(P.xy*1.7)*.4);alb=mix(alb*.6,SNO*.95,w_);tn=mix(tn,vec3f(0.,0.,1.),w_);rough=mix(rough,.8,w_);}\n var N=normalize(M3*vec3f(tn.xy*.9,max(tn.z,.25)));if(kind==8)');
  }
  return c};
