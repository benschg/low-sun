// The air cushion: how it is shaped and painted. How one lies on it is in v-air.js, what shapes are made with in shapes.js.
// Measured by what is sold of its kind: 120 long, 70 wide, some 20 high, 2.5 kg, a skin of coated cloth blown up hard. The pattern on it is our own: a thick tube goes all the way round and is bent up in front, inside it lie narrower chambers that follow it round, in the middle a dark mat that does not slip. Below it is smooth and black, with four ribs lengthwise that keep it on its way. Two bars to hold on to stand on the tube, about a quarter of the length from the front.
// Metres: x to the right, y ahead of the middle, z over the chambers in the middle
import {Shape,frame,mix,sst,n2,noise,bent,rounded,pictures} from './shapes.js';
import {add,sub,mul,dot,nrm,cross} from './world.js';
const {sin,cos,max,min,abs,hypot,sqrt,sign,PI}=Math,DEG=PI/180;
export const UP=.20,HALF=[.35,.60];
// GRIP: how far ahead of the middle the bars are. so far that whoever lies on it with his shoulders behind them reaches forward for them: with his hands beside his waist he looked from behind like a man who stands there with his hands on his hips
const GRIP=.28;
// ---------- its outline from above, by an angle a round it, 0 to the right and a quarter on to the front: round in front, squarer behind, and a little narrower there. IN: how far its rings draw together lengthwise on their way to the middle
const IN=.45,edge=a=>{const c=cos(a),s=sin(a),n=2/(s>0?2.5:3.7),y=HALF[1]*sign(s)*abs(s)**n;return[HALF[0]*sign(c)*abs(c)**n*mix(.90,1,sst(-.60,-.05,y)),y]};
// where something lies t of the way from the edge (0) to the middle line (1)
const ring=([x,y],t)=>[x*(1-t),y*(1-IN*t)];
// the outline in even steps, from the middle of the rear round
const N=104,RIM=(()=>{const p=[],M=4000,s=[0];for(let i=0;i<=M;i++)p.push(edge(-PI/2+i/M*2*PI));for(let i=1;i<=M;i++)s.push(s[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const o=[];let k=0;for(let i=0;i<N;i++){const d=i/N*s[M];while(s[k+1]<d)k++;const t=(d-s[k])/(s[k+1]-s[k]);o.push(p[k].map((x,j)=>mix(x,p[k+1][j],t)))}return Object.assign(o,{long:s[M]})})();
// ---------- how high it is. the tube: how thick to the side and up, where its middle is. the front is bent up, below more than above. to the rear it gets lower: there his legs leave it, and they have to come down to the snow without bending, for a knee does not bend that way
const R=[.10,.108],MID=-.092,bow=y=>max(0,y-.08)/.52,over=y=>.088*bow(y)**1.7-.086*sst(-.02,-.56,y),under_=y=>.128*bow(y)**1.7+.022*sst(-.44,-.60,y);
// the chambers inside the tube: how far from the edge each begins and ends, as if it were 35 cm to the middle everywhere. a hollow where chest and belly press, and one for each leg over its rear end, where his thighs go down
const SEAMS=[.168,.258,.442],bulge=(d,a,b)=>sqrt(max(0,1-((d-(a+b)/2)/((b-a)/2))**2));
const lies=(x,y)=>.013*sst(1,.35,hypot(x/.24,(y-.02)/.46))+.048*sst(1,.30,abs(abs(x)-.130)/.15)*sst(-.20,-.50,y);
const top=(d,x,y)=>over(y)-lies(x,y)+(d<SEAMS[0]?MID+R[1]*sqrt(max(0,1-((d-R[0])/R[0])**2)):d<SEAMS[1]?-.024+.022*bulge(d,SEAMS[0],SEAMS[1]):-.024+.024*bulge(d,SEAMS[1],SEAMS[2]));
// below: four ribs, which run out before the edge
const RIB=.12,low=(d,x,y)=>under_(y)+MID-R[1]-.007*sst(.08,.14,d)*max(0,cos(((x-RIB/2)/RIB)*2*PI))*sst(-.52,-.44,y)*sst(.50,.30,y)+.0068*sst(.06,.16,d);
// the tube at an angle f: 90 on top, 0 outermost, -90 below
const tube=(P,f)=>{const d=R[0]*(1-cos(f*DEG)),t=d/HALF[0],[x,y]=ring(P,t),s=sin(f*DEG);return[x,y,MID+R[1]*s+mix(under_(y),over(y),(s+1)/2)]};
// how high the top is at a place, for whoever lies on it: looked for along the ring it is on
const ringAt=(x,y)=>{let a=0,b=1;for(let i=0;i<16;i++){const t=(a+b)/2,X=abs(x)/(1-t),Y=y/(1-IN*t),n=Y>0?2.5:3.7,w=HALF[0]*mix(.90,1,sst(-.60,-.05,Y));(X/w)**n+(abs(Y)/HALF[1])**n<1?a=t:b=t}return a};
export const high=(x,y)=>top(ringAt(x,y)*HALF[0],x,y);
// ---------- colours, one set for each rider: the tube, the chambers beside the mat, the stripes. all else is the same on each
const TONES=[{a:[.008,.235,.40],b:[.006,.085,.165],c:[.74,.76,.76]},{a:[.60,.060,.016],b:[.20,.016,.012],c:[.78,.75,.68]},{a:[.66,.47,.018],b:[.30,.17,.010],c:[.055,.058,.065]},{a:[.34,.022,.20],b:[.105,.010,.085],c:[.76,.72,.72]}];
export const TINTS=TONES.length;
const PX=1024,at=(x,y,w,h)=>[x/PX,y/PX,w/PX,h/PX];
// where on the tube the rings are and how far along it, looked up in a coarse net: that is wanted for every dot of the picture
const NET=(()=>{const W=36,H=121,d=new Float32Array(W*H),s=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=i*.01,y=j*.01-.6,t=ringAt(x,y);d[j*W+i]=t*HALF[0];const X=x/max(.02,1-t)/HALF[0],Y=y/(1-IN*t)/HALF[1];s[j*W+i]=Math.atan2(Y,X+1e-4)}return(x,y)=>{const u=min(34.99,abs(x)*100),v=min(119.99,max(0,(y+.6)*100)),i=u|0,j=v|0,a=u-i,b=v-j,g=q=>mix(mix(q[j*W+i],q[j*W+i+1],a),mix(q[j*W+W+i],q[j*W+W+i+1],a),b);return[g(d),g(s)]}})();
// coated cloth: a fine net of thicker threads, hardly to be seen, and creases across every seam, where the air pulls at it. from: how far away the seam is
const cloth=(x,y)=>{const q=n2(x*9+3,y*9),f=abs(((x*118)%1+1)%1-.5),g=abs(((y*118)%1+1)%1-.5),net=max(sst(.40,.5,f),sst(.40,.5,g));return{k:.93+.12*q-.05*net,q,net}},crease=(along,from,seed)=>(noise(along*34+seed,seed)-.5)*sst(.050,.004,from)*.0052+(noise(along*71+seed,seed+4)-.5)*sst(.022,.002,from)*.0018;
// snow that has stayed: in the grooves and behind
const WHITE=[.80,.825,.865];
const colours=T=>{const m={};
  m.top={at:at(0,0,584,1000),of:[.70,1.20],dot:(u,v)=>{const x=(u-.5)*.70,y=.60-v*1.20,[d,s]=NET(x,y),{k,q,net}=cloth(x,y),o=sign(x)||1,seam=min(...SEAMS.slice(0,2).map(a=>abs(d-a))),along=s*.42+o*3;
    // the stripes lie slanting across the tube, two in front of the bars and a broad one behind, and the tube is darker toward the seam
    const z=y+.55*(d-.1),band=max(sst(.0045,.0035,abs(z-.415)-.026),sst(.0045,.0035,abs(z-.335)-.011),sst(.0045,.0035,abs(z+.385)-.018)),onTube=d<SEAMS[0];
    let c=onTube?T.a.map((a,i)=>mix(a,T.c[i],band)):T.b,r=.50+.10*q,h=crease(along,seam,o*7+(onTube?0:20))+crease(along*1.3,d,40)*.8+.00006*net;
    // the mat: dark, soft, with small raised lozenges, glued on with a border round it
    const X=abs(x),Y=y-.02,mat=max(hypot(max(0,X-.095),max(0,abs(Y)-.345))-.050,-1),in_=sst(.0015,-.0015,mat);if(in_>0){const a=((x+y*.62)*62%1+1)%1,b=((x-y*.62)*62%1+1)%1,e=max(abs(a-.5),abs(b-.5)),up=sst(.46,.34,e),rim=sst(-.010,-.008,mat),g=.036+.016*up*(1-rim)+.010*q;c=c.map((x,i)=>mix(x,g*[1,1.02,1.10][i],in_));r=mix(r,.86,in_);h=h*(1-.7*in_)+in_*(.0012+.0011*up*(1-rim))}
    // stitches along each seam, and the strap that is sewn on under the bars, with a cross at each of its ends
    const st=sst(.0016,.0008,abs(seam-.0075))*sst(.28,.40,abs(((along*95)%1+1)%1-.5));c=c.map(x=>mix(x,.42,.55*st*(1-in_)));h+=.0005*st;
    const l=abs(y-GRIP),w=abs(abs(x)-.238-.10*(y-GRIP));if(w<.019&&l<.165){const e=sst(.019,.0175,w)*sst(.165,.1635,l),rib=abs(((abs(x)*420)%1+1)%1-.5),p=l-.140,sew=p>-.0175?max(sst(.0016,.0007,abs(w-.0145)),sst(.0016,.0007,abs(abs(p)-.0165)),sst(.0016,.0007,abs(abs(p)*.85-w))):sst(.0016,.0007,abs(w-.0150));c=c.map(x=>mix(x,(.030+.018*rib)+.34*sew,e));r=mix(r,.78,e);h=mix(h,.0016+.0003*rib-.0005*sew,e)}
    // what he brought along of the slope
    const snow=max(sst(.60,.78,n2(x*26+9,y*26)+.34*sst(.020,.002,seam)-.10)*.75*(onTube?sst(-.25,-.52,y)+.25:.8)*(1-in_),in_*.55*sst(.72,.86,n2(x*40,y*40+5))*sst(.30,.36,abs(Y)));
    const g=k*(onTube?mix(.72,1,sst(SEAMS[0],SEAMS[0]-.05,d)):1);return{c:c.map((x,i)=>mix(x*g,WHITE[i],snow)),r:mix(r,.93,snow),h:h+.0010*snow*n2(x*90,y*90)}}};
  // round the side: dark, a pale line that throws light back, scraped and a little powdered low down. it goes round it once, from the middle of the rear (v) to there again: four times there and back it was the same snow in a mirror, and one saw that. so that it closes, the last hand's breadths go over into what lies before the beginning. u: from its upper to its lower seam
  {const L=RIM.long,side=(u,l)=>{const q=n2(u*3+1,l*12),low=sst(.58,1,u+.30*(q-.5)),line=sst(.011,.007,abs(u-.335)),e=min(u,1-u)*.19,rime=low*sst(.50,.82,n2(u*11+20,l*17+3)*.7+noise(u*30,l*90)*.3)*.42,sc=low*sst(.80,.93,noise(u*60,l*5+9))*.30,ripple=(noise(l*30,u*1.2)-.5)*.0030,c=mix(.040+.014*q,.52,line);
    return[...[c,c*1.01,c*1.06].map((x,i)=>mix(mix(x,.20,sc),WHITE[i],rime)),mix(mix(.52,.28,line),.92,rime),crease(l,e,60)+ripple+.0009*rime]};
  m.side={at:at(588,0,168,1000),of:[.19,L],dot:(u,v)=>{const l=v*L,w=sst(L-.30,L,l),a=side(u,l),b=w>0?side(u,l-L):a,[x,y,z,r,h]=a.map((q,i)=>mix(q,b[i],w));return{c:[x,y,z],r,h}}}}
  m.under={at:at(760,0,260,446),of:[.70,1.20],dot:(u,v)=>{const x=u*.7,y=v*1.2,q=n2(x*14,y*9),s=sst(.70,.92,noise(x*210,y*3.1));return{c:[.030,.031,.034].map((a,i)=>mix(a+.012*q+.05*s,WHITE[i],.5*sst(.66,.84,n2(x*22+5,y*22)))),r:.34+.2*q,h:.0004*s}}};
  m.pipe={at:at(760,452,60,120),of:[.03,.10],dot:(u,v)=>{const q=noise(u*8,v*60);return{c:T.c.map(x=>x*(.72+.2*q)),r:.55,h:.0002*q}}};
  // foam round the bars, plastic that holds them, webbing
  m.foam={at:at(826,452,90,160),of:[.10,.13],dot:(u,v)=>{const q=noise(u*46,v*60),g=abs(((v*13)%1+1)%1-.5),n=sst(.36,.46,g);return{c:[.034,.035,.038].map(x=>x*(.8+.5*q)*(1-.45*n)),r:.90,h:.0006*q-.0012*n}}};
  m.hard={at:at(922,452,90,90),of:[.08,.08],dot:(u,v)=>{const q=n2(u*14,v*14);return{c:[.050,.052,.056].map(x=>x*(.86+.3*q)),r:.42+.12*q,h:.00005*q}}};
  m.web={at:at(922,548,60,160),of:[.030,.16],dot:(u,v)=>{const r=abs(((u*9)%1+1)%1-.5),w=abs(((v*50+(r>.25?.5:0))%1+1)%1-.5),e=sst(.10,.02,min(u,1-u));return{c:T.c.map((x,i)=>mix(x*.80,T.a[i],.15+.5*e)*(.74+.5*w)),r:.82,h:.0007*w+.0003*r}}};
  m.sole={at:at(826,620,60,120),of:[.03,.23],dot:(u,v)=>{const g=abs(((v*9)%1+1)%1-.5),q=noise(u*20,v*90);return{c:[.050,.046,.041].map(x=>x*(.75+.4*q)*(1-.5*sst(.34,.44,g))),r:.86,h:-.002*sst(.34,.44,g)}}};
  m.cap={at:at(760,578,60,60),of:[.05,.05],dot:(u,v)=>({c:[.30,.31,.32].map(x=>x*(.9+.15*noise(u*20,v*20))),r:.38,h:0})};
  return m};
// ---------- the bars: where the middle of each is, which way it runs to its front end, how long and how thick what the hand lies round is. they stand over the tube and rise with it a little to the front
export const BARS=[-1,1].map(s=>{const d=nrm([s*.10,1,.20]);return{c:[s*.238,GRIP,high(s*.238,GRIP)+.056],d,half:.060,r:.0150}});
// the soles of the winter boots are open along their middle, a slit of two centimetres. nobody sees it on one who sits or stands, but of one who lies on his belly the soles are what the camera has before it. so what he lies on brings a strip of rubber for each that closes it, on the bones of his feet. S: the shape it belongs to (shapes.js), mat: its material there
export const soles=(S,mat)=>{for(const[k,o]of[['l',1],['r',-1]]){S.on(p=>{const w=Math.min(1,Math.max(0,(-.115-p[1])/.026));return[['ball_'+k,w],['foot_'+k,1-w]]});S.body(()=>{const n=10,M=5;S.sheet(mat,n,M,(i,j)=>{const y=-.194+i/(n-1)*.228,e=i===0||i===n-1?.6:1,x=[-1,1,1,-1,-1][j],z=[-.0128,-.0128,-.006,-.006,-.0128][j];return[[o*(.1988+x*.0112*e),y,z],j/(M-1),i/(n-1)]});for(const i of[0,n-1]){const y=-.194+i/(n-1)*.228;S.face(mat,[[-1,-.0128],[1,-.0128],[1,-.006],[-1,-.006]].map(([x,z])=>[o*(.1988+x*.0112*.6),y,z]),q=>[q/3,.5],[0,(i?1:-1)*o,0])}})}S.on('deck')};
const built=mats=>{const S=new Shape(mats,PX);
  // the front and the tail of it give a little by themselves over every bump (v-air.js turns their bones)
  S.on(p=>{const f=sst(.12,.58,p[1]),b=sst(-.14,-.58,p[1]);return f>.002?[['deck',1-f],['wheel_fl',f]]:b>.002?[['deck',1-b],['wheel_bl',b]]:[['deck',1]]});
  const T_=[50,58,66,74,82,90],D_=[.116,.132,.148,.160,.168,.175,.186,.200,.2125,.226,.240,.251,.258,.265,.278,.296,.318,.335,.35],uv=(x,y)=>[.5+x/.70,(.60-y)/1.20],B_=[-50,-60,-70,-80,-90],E_=[.12,.14,.16,.18,.20,.22,.24,.26,.28,.30,.32,.335,.35],P=i=>RIM[i%N];
  S.body(()=>{
    S.sheet('top',T_.length+D_.length,N+1,(k,j)=>{const i=T_.length+D_.length-1-k,p=i<T_.length?tube(P(j),T_[i]):(d=>{const[x,y]=ring(P(j),d/HALF[0]);return[x,y,top(d,x,y)]})(D_[i-T_.length]);if(i<T_.length)p[2]-=lies(p[0],p[1])*sst(50,90,T_[i]);return[p,...uv(p[0],p[1])]});
    S.sheet('side',11,N+1,(i,j)=>[tube(P(j),mix(50,-50,i/10)),i/10,j/N]);
    S.sheet('under',B_.length+E_.length,N+1,(i,j)=>{const p=i<B_.length?tube(P(j),B_[i]):(d=>{const[x,y]=ring(P(j),d/HALF[0]);return[x,y,low(d,x,y)]})(E_[i-B_.length]);return[p,...uv(p[0],p[1])]})});
  // a cord is sewn into both seams
  for(const f of[50,-50]){const w=Array.from({length:N},(_,i)=>{const p=tube(P(i),f);return add(p,mul(nrm(sub(p,tube(P(i),180+f))),.0015))});S.body(()=>S.sheet('pipe',N+1,7,(i,j)=>{const k=i%N,z=nrm(sub(w[(k+1)%N],w[(k+N-1)%N])),o=sub(w[k],tube(P(k),180+f)),x=nrm(sub(o,mul(z,dot(o,z)))),y=cross(z,x),t=j%6/3*PI;return[add(w[k],add(mul(x,.0046*cos(t)),mul(y,.0046*sin(t)))),j/6,i/N]}))}
  // the bars: foam round a tube, held at both ends by a foot of hard plastic that stands on the strap
  BARS.forEach(({c,d,half,r},k)=>{const s=k?1:-1,to=t=>add(c,mul(d,t));S.lathe(frame(to(-half),d),[{mat:'foam',l:[[0,0],[r*.80,0],[r*.97,.0025],[r,.008],[r,half],[r,2*half-.008],[r*.97,2*half-.0025],[r*.80,2*half],[0,2*half]]}],{n:20});
    for(const e of[-1,1]){const a=to(e*(half-.002)),b=to(e*(half+.022)),y=b[1]+e*.022,g=[s*(.246+.012*e*.5),y,0];g[2]=high(g[0],g[1])+.004;S.tube('hard',bent([a,b,g],.018,5),t=>mix(.0118,.0135,t),{n:12});
      const q=high(g[0],g[1]),t=(high(g[0],g[1]+.03)-high(g[0],g[1]-.03))/.06,z=nrm([0,-t,1]);S.plate(frame([g[0],g[1],q-.003],z,[1,0,0]),rounded(.021,.030,.013,4),.0085,{mat:'hard',b:.003});
      for(const o of[-1,1])S.lathe(frame(add([g[0],g[1]+o*.020*1,q+.0045],[0,0,o*.020*t]),z),[{mat:'cap',l:[[0,0],[.0042,0],[.0038,.0016],[.0022,.0024],[0,.0026]]}],{n:10})}});
  // loops to carry it by: at the front and at the rear, flat webbing that stands up a little from the tube
  for(const e of[-1,1]){const f=e>0?34:30,Y=e*.60,arc=[-1,-.8,-.55,-.28,0,.28,.55,.8,1].map(t=>{const x=t*.075,i=RIM.reduce((b,p,i)=>sign(p[1])===e&&abs(p[0]-x)<abs(RIM[b][0]-x)?i:b,RIM.findIndex(p=>sign(p[1])===e)),q=tube([x,RIM[i][1]],f+12*(1-t*t)),n=nrm([0,cos(f*DEG)*e,sin(f*DEG)]);return{p:add(q,mul(n,.0012+.018*(1-t**4)*(1-t*t)**.5)),n}});
    S.body(()=>{const M=5,w=.0125,t=.0011;S.sheet('web',arc.length,M,(i,j)=>{const{p,n}=arc[i],b=nrm(cross([1,0,0],n)),[u,v]=[[-1,1],[1,1],[1,-1],[-1,-1],[-1,1]][j],k=i===0||i===arc.length-1?.96:1;return[add(add(p,mul(b,u*w*k)),mul(n,v*t)),u>0?.97:.03,i/(arc.length-1)]});for(const i of[0,arc.length-1]){const{p,n}=arc[i],b=nrm(cross([1,0,0],n));S.face('web',[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>add(add(p,mul(b,u*w*.96)),mul(n,v*t))),k=>[.5,k/3],[i?-1:1,0,0])}})}
  // where it is blown up: a screwed cap on the tube behind, to his right
  {const x=.212,y=-.430,z=high(x,y),n=nrm([.05,(high(x,y-.01)-high(x,y+.01))/.02,1]);S.lathe(frame([x,y,z-.003],n),[{mat:'hard',l:[[0,0],[.0285,0],[.0285,.0045],[.0262,.0062],[.0190,.0066]]},{mat:'cap',l:[[.0190,.0066],[.0186,.0122],[.0168,.0140],[.0060,.0143],[0,.0143]]}],{n:22});S.box('hard',add([x,y,z-.003],mul(n,.0152)),[.0150,.0030,.0022],{z:n,x:[1,.4,0]})}
  soles(S,'sole');
  return S.done()};
// tint: the colours of which rider, 0 the first one. the shape is made once, what each of them is painted with is kept
let once=null;const mats=[],kept=[],of=k=>mats[k]??=colours(TONES[k]);
export const shape=(tint=0)=>{const k=tint%TINTS;once??=built(of(0));return{...once,m:{...once.m,paint:s=>(kept[k]??={})[s]??=pictures(of(k),s)}}};
