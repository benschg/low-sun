// How a road looks in winter: the texts of the shaders (shaders.js, and what the road itself changes of them) with snow put into them. What lies on the road is drawn from the same rows and the same function as the ride has it (surface, lane in snow.js), so what looks like ice is ice.
// As yet a first look, to ride by: taken over from trials on both roads
import {WGSL} from './snow.js';
const SNOW='vec3f(.80,.815,.84)',swap=(t,a,b,all)=>{const n=typeof a==='string'?t.split(a).length-1:(t.match(new RegExp(a.source,'g'))||[]).length;if(n<1||(!all&&n>1))throw new Error(`winter: ${n} times: ${String(a).slice(0,90)}`);return typeof a==='string'?t.split(a).join(b):t.replace(a,()=>b)};
// ICE, ROU, GRO: how much of a dot is ice, how rough that is and how its scratches lean, SNK: how much of it is snow. ru_: where on the ground beside the road it lies, along it and across it, as the ground counts that: from the edge of the asphalt as if this were 3.75 from the middle
const LIB=()=>`
const SNO=${SNOW};var<private> ICE:f32=0.;var<private> ROU:f32=.14;var<private> GRO:f32=0.;var<private> SNK:f32=0.;var<private> ru_:vec2f=vec2f(0.,99.);
${WGSL}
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
  // what flies up when somebody falls or drags his heels is snow and no earth. in the shade it has the light of the snow on the road there and a little more (SHD: what the sky gives, and what the run adds to that in the shade, LIFT), so that it is never darker than what lies behind it: a cloud darker than the snow is smoke. inside it is hardly darker than at its edge, for snow hands the light on
  // crumbs are small, uneven and soft: hard and round they are confetti
  const DU='o.l.rgb*vec3f(.88,.76,.63)';if(c.includes(DU)){const SHD=`env(vec3f(0.,0.,1.),0)*(1.+${shade.toFixed(3)}*(1.-vis))`;
    c=swap(swap(c,DU,'o.l.rgb'),'vec3f(.80,.77,.73)*(F.sunE.rgb*select(ph,(ph-.05)*.7*smoothstep(.86,.985,c),mt)*vis+env(vec3f(0.,0.,1.),0)*select(.55,0.,mt))',`select(vec3f(1.52,1.52,1.50)*F.sunE.rgb*ph*vis+SNOWY*${SHD},vec3f(.80,.77,.73)*F.sunE.rgb*(ph-.05)*.7*smoothstep(.86,.985,c)*vis,mt)`);
    c=swap(c,'o.l=vec4f(al*(F.sunE.rgb*vis*select(.115,.19,k.w>2.5)+env(vec3f(0.,0.,1.),0)*.7),',`o.l=vec4f((.85+.3*h)*(vec3f(1.50,1.55,1.60)*F.sunE.rgb*vis*.115+SNOWY*${SHD}),`);c=c.split('SNOWY').join('vec3f(1.30,1.34,1.39)');
    c=swap(c,'lit=clamp(1.+2.1*(m-ms)+.35*dot(o.q,o.s),.42,1.7);','lit=clamp(1.+1.1*(m-ms)+.25*dot(o.q,o.s),.86,1.4);');
    c=swap(c,'let r=length(q)*(1.+.45*(fb2(q*1.7+o.k.y*91.)-.5));let a=smoothstep(.92,.74,r)*o.l.w;return vec4f(o.l.rgb*(.75+.5*fb2(q*3.+o.k.y*17.))*a,a);','let r=length(q)*(1.+1.5*(fb2(q*2.3+o.k.y*91.)-.45));let a=smoothstep(1.,.45,r)*(1.-smoothstep(.85,1.,length(o.q)))*o.l.w;return vec4f(o.l.rgb*(.86+.28*fb2(q*3.+o.k.y*17.))*a,a);');
    // what runners leave that stand across (drift.js, tracks): a band as wide as they are long across the way. the number says how wide, in centimetres past 4, and behind the point how deep it is scraped, from .5 on into ice. it is combed along the way he slid, with a rim on both sides
    c=swap(swap(swap(c,'select(.031,.088,bo)','select(select(.031,.088,bo),floor(max(a.w,b.w)-4.)*.01,bd)'),'let bo=max(a.w,b.w)>1.5;','let bo=max(a.w,b.w)>1.5;let bd=max(a.w,b.w)>3.5;'),'o.b=vec3f(select(0.,1.,bo),d.xy);return o;','o.b=vec3f(select(0.,1.,bo),d.xy);if(bd){let f=fract(vec2f(a.w,b.w));o.a=mix(fract(f.x*2.),fract(f.y*2.),q.x);o.b.x=select(2.,3.,f.y>=.5);o.q.x=floor(max(a.w,b.w)-4.)*.01;}return o;');
    c=swap(c,' if(o.b.x>.5){let al=',` let px=fwidth(dot(o.w.xy,vec2f(o.b.z,-o.b.y)));
 if(o.b.x>1.5){let al=dot(o.w.xy,o.b.yz);let ac=dot(o.w.xy,vec2f(o.b.z,-o.b.y));let y=abs(o.q.y);let wd=o.q.x;let fi=smoothstep(.05,.012,px);let th=mix(.5,vn2(vec2f(ac*60.,al*1.3))*.6+vn2(vec2f(ac*150.,al*2.3))*.4,fi);let rag=(vn2(vec2f(al*7.,o.q.y*3.+o.b.y*9.))-.5)*min(.5,.03/max(wd,.01));
  let ed=1.-smoothstep(.90,1.,y+rag);let rim=smoothstep(max(0.,1.-.05/max(wd,.01)),1.,y+rag)*ed;let foot=smoothstep(max(0.,1.-.10/max(wd,.01)),max(0.,1.-.055/max(wd,.01)),y+rag)*(1.-rim)*step(.06,wd);let far=smoothstep(70.,18.,distance(F.cam.xyz,o.w));let k=o.a*far*ed;
  if(o.b.x>2.5){return vec4f(mix(vec3f(1.),vec3f(3.1,2.35,1.95),k*(.25+.75*smoothstep(.35,.75,th))),1.);}
  return vec4f(mix(vec3f(1.),vec3f(1.17,1.155,1.13)*(.86+.28*th)*(1.+.16*rim)*(1.-.13*foot),k),1.);}
 if(o.b.x>.5){let al=`)}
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
    c=swap(c,'let E=F.sunE.rgb;let lh=vec3f(L.xy/length(L.xy),0.);',`{let hw_=lane(su.x);let q_=surface(su.x,su.y,hw_,e);ICE=q_.x;let sn=q_.y;let ay_=abs(su.y);
  // the noise is that of snow.js, of whole numbers: ten thousand metres down the road that of the summer has too few digits left and draws stripes and dashes
  // trodden snow is a little greyer and bluer than the bank beside it, no more than that: a quarter darker and in the shade it would be taken for asphalt
  // tracks of runners, two together, long, a little across each other. dark in trodden snow, white scratches on ice, none in loose snow
  var tr_=0.;for(var i=0;i<11;i++){let f=f32(i);let y=su.y-(hw_-.4)*(fract(f*.381+.13)*2.-1.)-(.30+.2*fract(f*.7))*sin(su.x*(.043+.007*f)+f*2.1)-.12*sin(su.x*(.17+.03*f)+f);tr_+=stripe(abs(y)-.18,.016,e.y)*smoothstep(.25,.65,snoise(vec2f(su.x*.06+f*3.,f*7.)));}
  let wv=vec2f(max(e.x,.02),max(e.y,.02));let c1=snoise(su*vec2f(.9,1.6)+3.);let c2=mix(snoise(su*vec2f(3.1,5.3)+9.),.5,smoothstep(.12,.5,wv.x));let c3=mix(snoise(su*vec2f(9.,17.)),.5,smoothstep(.04,.16,wv.x));
  let cr_=(c1-.5)*.16+(c2-.5)*.16+(c3-.5)*.12;
  let hard=SNO*vec3f(.86,.885,.915)*(.94+cr_)*(1.-.26*min(tr_,1.3))*mix(1.,.72+.28*det.g,.35);
  // loose snow is whiter and without tracks: a layer a hand high, thrown up in furrows along the road and in clods. far away one looks along the road so flat that only what changes across it is left to be seen: so the furrows are what tells it from the trodden snow there, and the edge, where it ends in a small step with a dark foot
  let far_=1.-smoothstep(.35,1.6,wv.x);let fq=vec2f(su.x*.33+.7*c1,su.y*2.6);let fw=1.-smoothstep(.10,.30,e.y);let fu=(snoise(fq+11.)-.5)*fw;let fs=(snoise(fq+vec2f(0.,.35)+11.)-snoise(fq+vec2f(0.,-.35)+11.))*fw;
  let lq=su*vec2f(2.3,3.1)+5.;let lw=1.-smoothstep(.25,.9,wv.x);let cl_=(snoise(lq)-.5)*lw;let lr_=(vec2f(snoise(lq+vec2f(0.,.2))-snoise(lq-vec2f(0.,.2)),snoise(lq+vec2f(.2,0.))-snoise(lq-vec2f(.2,0.)))*lw+vec2f(fs*.8,0.))*sn;
  let wd_=max(.13,e.y);let up_=surface(su.x,su.y+wd_,hw_,e).y;let dn_=surface(su.x,su.y-wd_,hw_,e).y;let e1=(up_-dn_)*.26/(2.*wd_);let foot=(1.-smoothstep(.15,.65,sn))*smoothstep(.10,.55,max(up_,dn_));let lip=smoothstep(.55,.95,sn)*(1.-smoothstep(.35,.9,min(up_,dn_)));
  let soft=SNO*vec3f(1.13,1.12,1.10)*(.96+fu*.30+cl_*.34+(c3-.5)*.20)*(1.+.10*lip);
  // ice: white and dull to dark and blue, by how clear it is. scratched along the road
  let cl=clamp(q_.w+(c1-.5)*.5,0.,1.);let gr=snoise(vec2f(su.x*.35,su.y*34.))*mix(1.,0.,smoothstep(.012,.06,e.y));let gr2=snoise(vec2f(su.x*.12,su.y*9.+3.));
  let ice_=mix(vec3f(.15,.245,.325),vec3f(.045,.115,.175),cl)*(.86+.28*gr2)*(1.+.38*min(tr_,1.)*(.4+.6*snoise(vec2f(su.x*.9,su.y*3.))));
  ROU=mix(.24,.13,cl)+.05*gr2;GRO=((gr-.5)*.16+(gr2-.5)*.07)*ICE;
  let frost=smoothstep(.04,.25,ICE)*(1.-smoothstep(.35,.75,ICE));var a_=mix(mix(mix(hard,soft,sn)*(1.-.34*foot),ice_,ICE),SNO*vec3f(1.02,1.04,1.06),frost*.75);
  // grit: grains of a centimetre or two, and from afar only a tinge. it sinks into loose snow
  let gf_=smoothstep(.035,.008,max(e.y,e.x*.5));let sp=smoothstep(.62,.86,snoise(su*vec2f(47.,53.)))*gf_+.16*(1.-gf_);a_=mix(a_,vec3f(.20,.155,.11),min(.85,q_.z*sp*1.1*(1.-.7*sn)));
  rel=mix(rel,vec2f(0.,0.),max(ICE,sn))+(lr_*.62+vec2f(-e1*.55*smoothstep(hw_-.3,hw_-.7,ay_),0.))*(1.-ICE);m.a=a_;m.p=0.;m.k=mix(mix(.55,.15,sn),1.7,ICE)*(1.-.5*q_.z);}let E=F.sunE.rgb;let lh=vec3f(L.xy/length(L.xy),0.);`);
    c=swap(c,'sunSpec(N0,V,L,.58,vec3f(.045))','sunSpec(normalize(N0+rt*GRO),V,L,mix(.62,ROU,ICE),vec3f(.045))');
    c=swap(c,'envR(normalize(reflect(-V,N0)+vec3f(0.,0.,.10)),.62)*envB(vec3f(.04),.62,max(dot(N0,V),.02))*ao*.45*m.k','envR(normalize(reflect(-V,N0)+rt*GRO*1.2+vec3f(0.,0.,mix(.10,.03,ICE))),mix(.62,ROU*.8,ICE))*envB(vec3f(.04),mix(.62,ROU*.8,ICE),max(dot(N0,V),.02))*ao*mix(.30,1.9,ICE)');c=swap(c,';c+=ev;',';let sl=lum3(SNO*.7*sk*ao);let el=lum3(ev);c+=ev*mix(1.,min(1.,(sl*.12+.03*max(el-sl,0.))/max(el,1e-5)),ICE)*mix(vec3f(1.),vec3f(.88,1.,1.16)*el/max(ev,vec3f(1e-5)),ICE);');
    c=swap(c,'let sk=mix(o.l.rgb,',`let sk=o.l.rgb*1.10*(1.+${shade.toFixed(3)}*(1.-o.l.w));let skO=mix(o.l.rgb,`);
    // in the shade the edges of the road are as white as its middle, and ice keeps its colour: lit by the sky alone it would be a dark band, and a dark band on a road is asphalt
    c=swap(c,'mix(vec3f(1.),vec3f(1.34,1.06,.70),wm)*m.a*mix(vec3f(1.),det,.35*dark)*sk*ao;c+=am;',`m.a*mix(mix(vec3f(1.),det,.35*dark),vec3f(1.6,2.1,1.85)/(1.+${(shade*.9).toFixed(3)}*(1.-o.l.w)),ICE*dark)*sk*ao;c+=am;`);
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
