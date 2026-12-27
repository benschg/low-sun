// What the houses of the roads to Schiers and Rüti are made of (kind 12 of fsTun, run-kueblis-look.js; laid out by schiers/k2/fronts.mjs): drawn by the shader, so that every one can have its own colours and no picture has to be loaded.
// o.a.z is 12 + (style + chance/8)/32, o.a.w a colour of six bits each. styles below 10 cover a surface, there o.a.xy are metres. the others are one piece each (a window, a door): the part behind the point of o.a.xy goes from 0 to 1 across and up it, what stands before it is eight times its size in tenths of a metre
export const STYLE={beams:0,boards:1,logs:2,plaster:3,tin:4,wavy:5,tiles:6,solar:7,battens:8,shingles:9,shutters:10,window:11,modern:12,glazing:13,door:14,garage:15,gate:16,stable:17,frieze:18,verse:19,slits:20,railing:21,glass:22,flowers:23,logpile:24,hall:25,sign:26};
export const FRONT=`
struct Fr{a:vec3f,n:vec3f,r:f32,g:f32,m:f32};
fn f6(w:f32)->vec3f{let k=i32(round(w))-1;let c=vec3f(f32(k/4096),f32((k/64)%64),f32(k%64))/63.;return c*c;}
fn rec_(p:vec2f,a:vec2f,b:vec2f,e:f32)->f32{let q=smoothstep(a-e,a+e,p)*(1.-smoothstep(b-e,b+e,p));return q.x*q.y;}
// a sheet of glass from a to b with a frame, nx by ny panes, curtains now and then behind it. o is what was there
fn pane_(o:Fr,p:vec2f,a:vec2f,b:vec2f,nx:f32,ny:f32,fr:vec3f,wf:f32,wb:f32,e:f32,h:f32)->Fr{var q=o;let all=rec_(p,a,b,e);if(all<.001){return q;}let s=b-a;let t=(p-a)/s;let i=rec_(p,a+vec2f(wf),b-vec2f(wf),e);let c=fract(t*vec2f(nx,ny)+.5)-.5;let bar=max(stripe(c.x*s.x/nx,wb,e)*step(1.5,nx)*step(.5/nx,t.x)*step(t.x,1.-.5/nx),stripe(c.y*s.y/ny,wb*.8,e)*step(1.5,ny)*step(.5/ny,t.y)*step(t.y,1.-.5/ny));
 let gl=i*(1.-bar);var d=mix(vec3f(.020,.026,.034),vec3f(.040,.048,.058),t.y*(.4+.6*h));let fold=.75+.25*sin(p.x*95.);let side=abs(t.x-.5)*2.;
 // curtains at the sides, a half curtain, or none
 if(h>.7){d=mix(d,vec3f(.40,.385,.35)*fold,smoothstep(.50,.62,side+.10*t.y)*.85);}else if(h>.35){d=mix(d,vec3f(.42,.41,.38)*fold,smoothstep(.62,.58,t.y)*.0+smoothstep(.70,.76,t.y)*.8);}
 d*=mix(1.,.45,smoothstep(s.y-wf-.16,s.y-wf-.02,p.y-a.y));q.a=mix(q.a,mix(fr*(.92-.35*rec_(p,b-vec2f(s.x,wf+.02),b,e)*0.),d,gl),all);q.g=mix(q.g,1.,gl);q.r=mix(q.r,.5,all);q.n=mix(q.n,vec3f(0.,0.,1.),all);return q;}
fn front_(r0:f32,uv:vec2f,w:f32,P:vec3f,gx:vec2f,gy:vec2f,n1:f32,n2:f32)->Fr{let k0=r0*32.;let s=i32(floor(k0));let h=floor(fract(k0)*8.)/8.;var o:Fr;o.n=vec3f(0.,0.,1.);o.r=.85;o.g=0.;o.m=0.;let c=f6(w);
 if(s<10){let e=max(.0015,.55*max(length(gx),length(gy)));let ex=max(.0015,.55*(abs(gx.x)+abs(gy.x)));let ey=max(.0015,.55*(abs(gx.y)+abs(gy.y)));
  if(s==0||s==1||s==8||s==9){// timber: squared beams laid on each other, or boards upright; .0342 is how bright the picture of boards is
   let up=s==1||s==8;let k=select(2.,.9,s==8);let q=select(uv,uv.yx,up)/k+vec2f(h*3.7,h*5.3);let a=select(gx,gx.yx,up)/k;let b=select(gy,gy.yx,up)/k;let t=lum3(tp(7,q,a,b))/.0342;let n=tq(7,q,a,b);let st=vn2(vec2f(uv.x*2.3+h*31.,uv.y*.35))*.5+vn2(vec2f(uv.x*9.,uv.y*.8))*.5;
   o.a=c*mix(1.,t,.62)*(.72+.34*n2+.30*st);o.n=select(n,vec3f(n.y,n.x,n.z),up);
   if(s==0){let f=fract(uv.y*6.)-.5;o.a*=1.-.40*stripe((abs(f)-.5)/6.,.010,ey);}
   if(s==9){let v=uv.y/.16;let j=floor(v);let i=floor(uv.x/.09+.37*j+.5*h21(vec2f(j,3.)));let z=h21(vec2f(i,j));let fa=smoothstep(.12,.03,e);o.a=c*mix(.92,(.66+.55*z)*(1.-.45*smoothstep(.18,.0,fract(v))),fa)*(.8+.35*n2);o.n=vec3f(0.,.18*fa,1.);}}
  else if(s==2){// round logs with air between them
   let v=uv.y/.24;let f=(fract(v)-.5)*2.;let fa=smoothstep(.16,.04,ey);let g=vn2(vec2f(uv.x*1.4,floor(v)*7.))*.5+vn2(vec2f(uv.x*6.,v*9.))*.5;o.a=c*(.68+.55*g)*mix(.72,sqrt(max(1.-f*f*.92,.02))*(1.-.9*smoothstep(.80,.97,abs(f))),fa);o.n=vec3f(0.,f*.9*fa,1.);}
  else if(s==3){let lo=smoothstep(.75,.0,uv.y+.55*(n2-.5));let ru=vn2(vec2f(uv.x*1.7+h*9.,uv.y*.22));o.a=c*(.93+.10*n2)*(1.-.05*smoothstep(.55,.9,ru));o.a*=mix(1.,.88+.18*smoothstep(.30,.70,vn2(uv*vec2f(.8,1.2)+h*50.)*.7+.3*n1),step(h,.13));o.a=mix(o.a,o.a*vec3f(.60,.57,.50),lo*.7);let pl=step(.45,h)*smoothstep(ey,-ey,uv.y-(.22+.45*fract(h*4.)));o.a=mix(o.a,vec3f(.27,.265,.25)*(.85+.25*n2),pl);o.n=vec3f(gn(5,uv/1.1,gx/1.1,gy/1.1).xy*.20,1.);o.r=.9;}
  else if(s==4){// sheet metal with a standing seam every half metre
   let f=fract(uv.x/.5)-.5;let fa=smoothstep(.22,.05,ex);let z=stripe((abs(f)-.5)*.5,.014,ex);o.a=c*(.82+.26*n1)*(1.-.35*z*fa);o.n=vec3f(sign(f)*exp(-sq((abs(f)-.5)*26.))*.55*fa,0.,1.);o.r=.42;o.m=.14;}
  else if(s==5){// waves of fibre cement, with moss on it
   let fa=smoothstep(.12,.03,ex);let x=uv.x*35.5;let mo=smoothstep(.50,.80,n1*.55+.45*vn2(P.xy*2.7+h*40.));o.a=c*(.80+.28*n2)*(1.-.22*(.5-.5*cos(x))*fa);o.a=mix(o.a,o.a*vec3f(.62,.66,.44),mo*.55);let f=fract(uv.y/1.25);o.a*=1.-.35*stripe((f-.02)*1.25,.02,ey);o.n=vec3f(sin(x)*.45*fa,0.,1.);o.r=.8;}
  else if(s==6){// tiles of clay
   let v=uv.y/.34;let j=floor(v);let x=uv.x/.225+.5*(j-2.*floor(j*.5));let i=floor(x);let fx=fract(x)-.5;let fv=fract(v);let fa=smoothstep(.20,.05,e);let z=h21(vec2f(i,j)+h*17.);let mo=smoothstep(.55,.85,vn2(P.xy*1.3+h*60.)*.6+.4*n1);
   o.a=c*mix(.90,(.70+.46*z)*(1.-.50*smoothstep(.16,.0,fv))*(1.-.30*smoothstep(.34,.5,abs(fx))),fa)*(.82+.32*n1);o.a=mix(o.a,o.a*vec3f(.50,.55,.42),mo*.55);o.n=vec3f(fx*1.1*fa,-.16*fa,1.);o.r=.75;}
  else{let q=uv/vec2f(1.02,1.68);let f=(abs(fract(q)-.5)-.5)*vec2f(1.02,1.68);let g=max(stripe(f.x,.018,ex),stripe(f.y,.018,ey));let ce=fract(uv/.165);let l=max(stripe((ce.x-.5)*.165,.003,ex),stripe((ce.y-.5)*.165,.003,ey))*smoothstep(.05,.01,e);o.a=mix(vec3f(.014,.020,.040)+.03*l,vec3f(.30,.31,.32),g);o.g=1.-g;}
  return o;}
 // ---------- single pieces. p: metres from the lower left corner, S: its size
 let kx=floor(uv.x/8.);let ky=floor(uv.y/8.);let S=vec2f(kx,ky)*.1;let f=uv-8.*vec2f(kx,ky);let p=f*S;let e=clamp(.55*max(length(vec2f(gx.x,gy.x))*S.x,length(vec2f(gx.y,gy.y))*S.y),.002,.25);let wood=.80+.30*vn2(vec2f(p.x*4.+h*9.,p.y*60.))+.1*n2;let woodv=.80+.30*vn2(vec2f(p.x*60.+h*9.,p.y*4.))+.1*n2;let white=vec3f(.62,.605,.56);
 if(s==10){// two leaves, white, and a shutter on either side
  let sw=S.x*.235;let sh=rec_(p,vec2f(0.,.07),vec2f(sw,S.y),e)+rec_(p,vec2f(S.x-sw,.07),vec2f(S.x,S.y),e);let x=select(p.x,S.x-p.x,p.x>S.x*.5);let inn=rec_(vec2f(x,p.y),vec2f(.05,.13),vec2f(sw-.05,S.y-.06),e)*(1.-rec_(vec2f(x,p.y),vec2f(0.,S.y*.5-.03),vec2f(sw,S.y*.5+.04),e));let lo=(.5-.5*cos(p.y*90.))*smoothstep(.05,.012,e);
  o.a=mix(select(white*.80,c*wood*1.12,h>.35),c*wood*(1.-inn*(.20+.42*lo)),clamp(sh,0.,1.));o=pane_(o,p,vec2f(sw+.08,.11),vec2f(S.x-sw-.08,S.y-.07),2.,select(2.,3.,h>.6),white,.05,.016,e,h);o.a*=1.-.55*rec_(p,vec2f(sw-.005,.0),vec2f(sw+.03,S.y),e)-.55*rec_(p,vec2f(S.x-sw-.03,.0),vec2f(S.x-sw+.005,S.y),e);let si=rec_(p,vec2f(sw,.0),vec2f(S.x-sw,.09),e);o.a=mix(o.a,select(white*.75,c*.9,h>.5)*(.55+.45*smoothstep(.02,.06,p.y)),si);}
 else if(s==11){// the same without shutters: c is the colour of the boards round it
  o.a=c*wood;o=pane_(o,p,vec2f(.08,.09),S-vec2f(.08,.07),2.,select(2.,3.,S.y>1.25),white,.05,.016,e,h);o.a*=1.-.4*rec_(p,vec2f(.08,S.y-.09),vec2f(S.x-.08,S.y-.05),e);}
 else if(s==12){// a newer window: a thin frame, now and then with its blind half down
  o.a=c;o=pane_(o,p,vec2f(.02,.05),S-vec2f(.02),max(1.,round(S.x/1.05)),1.,c,.055,.035,e,fract(h*3.));let b=select(0.,select(.32,.72,h>.8),h>.55)*S.y;let bl=rec_(p,vec2f(.05,S.y-b),S-vec2f(.05,.02),e)*step(.01,b);o.a=mix(o.a,vec3f(.46,.45,.42)*(.80+.2*cos(p.y*110.)*smoothstep(.04,.01,e)),bl);o.g*=1.-bl;let si=rec_(p,vec2f(0.),vec2f(S.x,.05),e);o.a=mix(o.a,vec3f(.42,.42,.41),si);}
 else if(s==13){o.a=c;o=pane_(o,p,vec2f(.02),S-vec2f(.02),max(1.,round(S.x/1.0)),1.,c,.07,.045,e,h*.6);}
 else if(s==14){// a door of wood with a small light
  let fr=rec_(p,vec2f(.09,0.),S-vec2f(.09,.09),e);o.a=mix(vec3f(.38,.37,.34),c*woodv,fr);let u=(p.x-.09)/(S.x-.18);o.a*=1.-.35*fr*(stripe((fract(u*5.)-.5)*(S.x-.18)/5.,.006,e))*step(h,.6);let pn=rec_(p,vec2f(.22,.25),vec2f(S.x-.22,S.y*.45),e)-rec_(p,vec2f(.25,.28),vec2f(S.x-.25,S.y*.45-.03),e);o.a*=1.-.4*pn*step(.6,h);o=pane_(o,p,vec2f(.27,S.y*.58),vec2f(S.x-.27,S.y-.28),1.,1.,c*.8,.03,.01,e,.2);o.a=mix(o.a,vec3f(.35,.33,.28),rec_(p,vec2f(.15,S.y*.46),vec2f(.19,S.y*.50),e));}
 else if(s==15){// a door for cars, of panels
  let fr=rec_(p,vec2f(.10,0.),S-vec2f(.10,.12),e);let q=p.y/((S.y-.12)/4.);let j=stripe((fract(q+.5)-.5)*(S.y-.12)/4.,.012,e);let ri=(.5+.5*cos(p.x*select(0.,42.,h>.5)))*smoothstep(.09,.03,e)*.18;o.a=mix(vec3f(.40,.39,.37),c*(.92+.12*n2)*(1.-.55*j)*(1.-ri)*(1.-.35*smoothstep(S.y-.45,S.y-.12,p.y)),fr);o.a*=1.-.5*rec_(p,vec2f(.0),vec2f(S.x,.05),e);o.r=.55;}
 else if(s==16){// a gate of upright boards in two halves, with a brace across each
  let u=fract(p.x/.17);let id=floor(p.x/.17);let hf=select(p.x,S.x-p.x,p.x>S.x*.5)/(S.x*.5);o.a=c*woodv*(.80+.36*h21(vec2f(id,h*9.)))*(1.-.55*stripe((u-.5)*.17,.0,e)*0.)*(1.-.6*stripe((abs(u-.5)-.5)*.17,.008,e));let br=max(max(stripe(p.y-S.y*.16,.07,e),stripe(p.y-S.y*.84,.07,e)),stripe((p.y-S.y*(.16+.68*hf))*.72,.06,e));o.a=mix(o.a,c*wood*1.18,br*.8);o.a*=1.-.85*stripe(p.x-S.x*.5,.014,e);o.a*=1.-.7*stripe(p.y-S.y,.05,e);}
 else if(s==17){// the small window of a stable, set in concrete
  o.a=vec3f(.36,.35,.32)*(.85+.3*n2);o=pane_(o,p,vec2f(.08),S-vec2f(.08),3.,2.,c,.035,.012,e,0.);o.g*=.4;}
 else if(s==18){// a band cut by the carpenter: little cubes, a zigzag below them, and a painted line
  let fa=smoothstep(.10,.025,e);let u=fract(p.x/.16);let t=p.y/S.y;let cu=step(.5,u)*step(.62,t)*step(t,.90);let zz=stripe((t-.34-.13*(abs(u-.5)*4.-1.))*S.y,.014,e);let li=stripe((t-.08)*S.y,.012,e)+stripe((t-.97)*S.y,.012,e);o.a=c*wood*mix(.95,1.-.75*cu,fa);o.a=mix(o.a,select(vec3f(.46,.42,.33),vec3f(.40,.09,.05),h>.5),clamp(zz*fa+li,0.,1.)*.75);}
 else if(s==19){// a verse: letters nobody can read from the road
  o.a=c*wood;let rows=max(1.,round(S.y/.26));let v=p.y/S.y*rows;let j=floor(v);let y=(fract(v)-.5)*S.y/rows;let x=p.x/.085;let i=floor(x);let z=h21(vec2f(i,j+h*50.));let gap=step(.17,h21(vec2f(floor(i/1.),j*3.+h*31.)));let edge=step(.35,p.x)*step(p.x,S.x-.35-.8*h21(vec2f(j,h)));let u=(fract(x)-.5)*.085;let ta=select(.045,.075,z>.72);let on=step(abs(y+select(0.,.012,z>.72)),ta);var g=stripe(u+.022,.0075,e)+stripe(u-.018,.0075,e)*step(.25,z);g+=stripe(y-.04*sign(z-.5),.007,e)*step(abs(u),.026);let fa=smoothstep(.06,.012,e);o.a=mix(o.a,select(vec3f(.60,.57,.48),vec3f(.030,.026,.024),h>.62),clamp(mix(.32,clamp(g,0.,1.),fa)*on*gap*edge,0.,1.));}
 else if(s==20){// slits between the boards that let air to the hay
  let u=(fract(p.x/.24)-.5)*.24;o.a=c*woodv*(.85+.3*h21(vec2f(floor(p.x/.24),h*7.)));let en=rec_(p,vec2f(-1.,.12),vec2f(S.x+1.,S.y-.12),e);o.a=mix(o.a,vec3f(.006),stripe(u,.030,e)*en);}
 else if(s==21){// a railing of sawn boards: a cut between two of them, a shape in every one
  let bw=select(.15,.19,h>.5);let u=(fract(p.x/bw)-.5)*bw;let z=(p.y-S.y*.5)/S.y;let rail=stripe(p.y-S.y+.05,.05,e)+stripe(p.y-.06,.05,e);var hole=stripe(abs(u)-bw*.5,select(.012,.010+.030*smoothstep(.30,.0,abs(abs(z)-.16)),h>.25),e);hole=max(hole,smoothstep(e,-e,abs(u)*1.4+abs(p.y-S.y*.55)-.05)*step(.5,h));o.a=mix(c*woodv,vec3f(.010,.009,.008),hole*(1.-clamp(rail,0.,1.)));o.a=mix(o.a,c*wood*1.15,clamp(rail,0.,1.));}
 else if(s==22){o.a=vec3f(.10,.125,.13);o.g=.55;let po=stripe((fract(p.x/1.15)-.5)*1.15,.022,e)+stripe(p.y-S.y+.025,.025,e);o.a=mix(o.a,c,clamp(po,0.,1.));o.g*=1.-clamp(po,0.,1.);}
 else if(s==23){// boxes with geraniums
  let t=p.y/S.y;let q=p/.055;let z=h21(floor(q)+h*40.);let z2=h21(floor(q)*1.7+5.);let fa=smoothstep(.09,.03,e);let leaf=vec3f(.045,.085,.020)*(.6+.8*z);let red=select(vec3f(.52,.030,.035),vec3f(.60,.16,.24),z2>.6);let fl=step(.52+.25*abs(t-.62),z);o.a=mix(mix(leaf,red,.42),mix(leaf,red,fl),fa);o.a=mix(vec3f(.13,.07,.04)*wood,o.a,smoothstep(.22,.30,t+.10*(vn2(vec2f(p.x*9.,h*9.))-.5)));}
 else if(s==24){// split wood, stacked under the eaves
  let q=p/.13+vec2f(.5*floor(p.y/.13)-floor(.5*floor(p.y/.13))*1.,0.);let i=floor(q);let g=fract(q)-.5-.16*(vec2f(h21(i),h21(i+7.))-.5);let d=length(g*vec2f(1.,1.1+.5*h21(i+3.)));let z=h21(i+11.);let fa=smoothstep(.10,.03,e);o.a=mix(vec3f(.30,.21,.12)*.62,mix(vec3f(.36,.26,.155)*(.6+.7*z)*(1.-.35*smoothstep(.2,.42,d)),vec3f(.012,.010,.008),smoothstep(.40,.47,d)),fa);}
 else if(s==25){// a wide door that slides: boards or sheet with a rail above it
  let q=(fract(p.x/1.1)-.5)*1.1;o.a=c*(.86+.2*n2)*(1.-.22*(.5+.5*cos(p.x*31.))*smoothstep(.12,.03,e))*(1.-.35*stripe(abs(q)-.55,.02,e));o.a=mix(o.a,vec3f(.30,.31,.32),stripe(p.y-S.y+.06,.06,e));o.a*=1.-.6*stripe(p.x-S.x*.5,.018,e);o.r=.6;}
 else{// a sign: a coloured board with a lighter band and dark writing
  let b=rec_(p,vec2f(.03),S-vec2f(.03),e);let t=p.y/S.y;let z=h21(vec2f(floor(p.x/.06),floor(t*4.)));let tx=step(.35,fract(t*4.))*step(.3,z)*step(.12,p.x)*step(p.x,S.x-.12)*step(t,.72);o.a=mix(vec3f(.30),mix(c,vec3f(.02),tx*smoothstep(.05,.015,e)*.8+tx*.1),b);o.r=.5;}
 return o;}
`;
