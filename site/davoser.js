// The Davoser as it stands in the shops and sheds up there, the one of 110 cm: how each piece of it is shaped and painted. How one sits on it is in v-davos.js, how its cord hangs in cord.js, what shapes are made with in shapes.js.
// Measured on pictures of new ones and by what their maker says of them: 110 long, 33 wide, the seat 23 high. Ash under glossy lacquer: two runners bent up into horns, three yokes across them on struts that lean back and inward, five slats, of which only the outer two run on to the horns. Steel: a rail under each runner, up over the horn and back onto the slat, a strap at each strut, a rod from horn to horn with a dip where the cord is tied. No name on it.
// Metres: x to the right, y ahead of the middle, z over the top of the seat. Y: a place along it as a share of its length from the rear, Z: a height over the snow
import {Shape,frame,bent,mix,sst,n2,noise} from './shapes.js';
import {add,sub,mul,dot,nrm,cross} from './world.js';
import {strands} from './cord.js';
const {sin,cos,max,min,abs,hypot,sqrt,sign,floor,PI}=Math;
export const L=1.10,UP=.232,Y=y=>y*L-L/2,Z=z=>z-UP;
// ---------- the runner seen from the side. it lies flat as far as `from`, metres from its rear end, and is then bent up over `long` metres until it stands as steep as `up`, radians: laid through nine places of a real one, 2 mm off at most. WOOD: how high and wide the wood is, RAIL: the same of the steel under it. LEAN: both runners lean inward, so they run on their inner edge
const BOW={from:.8794,long:.4066,up:1.3927,p:1.0741,q:1.7102},WOOD=[.043,.030],RAIL=[.004,.026],MID=RAIL[0]+WOOD[0]/2,ROUND=WOOD[0]/2,LEAN=.087,steep=t=>BOW.up*(1-(1-t**BOW.p)**BOW.q);
// its middle: [y from the rear end, height over the snow, how steep], first along the flat, then up the bow
const way=(()=>{const o=[],N=24,fine=10;for(let i=0;i<=22;i++)o.push([mix(ROUND+RAIL[0],BOW.from,i/22),MID,0]);let y=BOW.from,z=0;for(let i=1;i<=N*fine;i++){const a=steep((i-.5)/N/fine);y+=cos(a)*BOW.long/N/fine;z+=sin(a)*BOW.long/N/fine;if(i%fine===0){const b=steep(i/N/fine);o.push([y-sin(b)*MID,z+cos(b)*MID,b])}}return o})();
// how far out it stands: it leans in a little, and the horns come in a little more. high: where on the horn one is at that height, y from the rear end
const out=z=>.1475-.0185*sst(.03,.30,z),high=z=>{let i=way.findIndex(w=>w[1]>z);const a=way[i-1],b=way[i];return mix(a[0],b[0],(z-a[1])/(b[1]-a[1]))};
// YOKES: [where the foot of its struts stands on the runner, where it lies itself]. SLATS: [to the side, where it ends ahead, how much lower its top is]: one sits in a shallow hollow
const YOKES=[[.118,.087],[.396,.362],[.672,.652]],SLATS=[[-.1225,.977,-.0025],[-.0635,.742,-.0005],[0,.738,.0025],[.0635,.743,-.0005],[.1225,.977,-.0025]],SLAT=[.042,.013],dip=x=>mix(.0025,-.0025,sst(0,.13,abs(x)));
// where the rod from horn to horn is, and how deep its dip
export const ROD=[Y(0)+high(.203),Z(.203)],KNOT=[0,ROD[0],ROD[1]-.021];
// ---------- its colours. one square picture of 1024: in each row a place in it in dots. the slats, runners, yokes and struts have a place of their own each, so no two look alike
const PX=1024,at=(x,y,w,h)=>[x/PX,y/PX,w/PX,h/PX];
// ash: late wood pale and dense, between it the early wood, a thin brown line of open pores that runs along. how the rings lie in a piece goes by how it was cut from the trunk: k: {s: how far apart they are, x, d: how far to the side and how deep the heart of the tree was, grow: how much deeper at the other end (this is what makes the long tongues), seed}. a, b: across the piece and up in it, l: along it, metres
const ASH=[.675,.425,.200],PALE=[.70,.70,.72];
const ring=(a,b,l,k)=>{const q=hypot(a-k.x+.0022*(noise(l*2.6,k.seed)-.5)+.0007*(noise(l*11,k.seed+5)-.5),b+k.d+k.grow*l+.004*noise(l*1.7,k.seed+9))/k.s,i=floor(q),f=q-i,wide=.16+.16*noise(i*.71,k.seed+2),e=f<.10?f/.10:max(0,1-(f-.10)/(wide+.25));return[e*e*(3-2*e)*(.55+.75*noise(i*3.3,l*1.9+k.seed)),i]};
const wood=(a,b,l,k)=>{const[e,i]=ring(a,b,l,k),pore=sst(.52,.86,noise(a*1900+i*7,l*34+i*13))*e;return[1.06+.12*(n2(l*1.3+k.seed,a*22)-.5)-.235*e-.15*pore,e,pore]};
// the colour of wood that is g times as bright as plain: what is dark in it is also browner. m: how much of it is not wood any more but scraped pale, or has rime on it
const ash=(g,m,more)=>({c:ASH.map((x,i)=>x*g**[1,1.28,1.75][i]*(1-m)+PALE[i]*m),...more});
// what goes round a stick, w wide and h high: u runs from the middle below up its right side, over the top and down the left one. parts: how much of u each of them gets, as the top is seen most. place: back again, where on it u is, and which of its sides: 0 below, 1 right, 2 above, 3 left
const shares=(w,h,[b,s,t])=>{const o=[0,b/2,b/2+s,b/2+s+t,b/2+2*s+t,1];return{o,place:u=>u<o[1]?[mix(0,w/2,u/o[1]),-h/2,0]:u<o[2]?[w/2,mix(-h/2,h/2,(u-o[1])/s),1]:u<o[3]?[mix(w/2,-w/2,(u-o[2])/t),h/2,2]:u<o[4]?[-w/2,mix(h/2,-h/2,(u-o[3])/s),3]:[mix(-w/2,0,(u-o[4])/(1-o[4])),-h/2,0]}};
const FLAT=shares(SLAT[0],SLAT[1],[.17,.115,.60]),RUN=shares(WOOD[1],WOOD[0],[.08,.34,.24]),BAR=shares(.035,.026,[.22,.26,.26]),POST=shares(.025,.033,[.25,.25,.25]);
const mats={};
// the slats: where most people sit the lacquer is dull and has fine scratches along it, at the edges it is worn through here and there, and round each screw the wood is a little darker
const SAWN=[{s:.0030,x:.060,d:.010,grow:.004,seed:3},{s:.0036,x:-.004,d:.006,grow:.016,seed:17},{s:.0027,x:-.090,d:.030,grow:-.003,seed:29},{s:.0038,x:.007,d:.022,grow:-.013,seed:41},{s:.0031,x:-.070,d:.012,grow:.005,seed:57}],SHADE=[1,.94,1.04,.97,1.02];
SLATS.forEach(([x,to],n)=>{const k=SAWN[n],F=FLAT,len=(to+.01)*L,screws=YOKES.map(y=>(y[1]+.01)*L);mats['slat'+n]={at:at(n*124,0,120,620),of:[.10,len],dot:(u,v)=>{const[a,b,f]=F.place(u),l=v*len,[g,e,p]=wood(a,b,l,k),top=f===2,edge=top?sst(.0135,.0195,abs(a)):f===0?0:sst(.0015,.0060,b),seat=sst(.05,.20,l)*(1-sst(.62,.80,l)),q=n2(l*9+k.seed,a*160+b*90),m=.34*edge*sst(.60,.80,q)*(.45+.55*seat),s=seat*sst(.70,.92,noise(a*2600+3,l*2.2+k.seed))*.5;let d=1;if(top)for(const y of screws)d=min(d,mix(.72,1,sst(.0040,.0115,hypot(a,l-y))));
  return ash(SHADE[n]*g*d*(f===0?.9:1)*(1+.10*s),m,{r:.235+.10*seat+.05*q+.30*m+.16*s,h:-.00010*e-.00006*p})}}});
// the runners: bent, so the rings run along their sides in calm lines. low down ice has scraped them, and there rime stays
[-1,1].forEach((o,n)=>{const k={s:.0046,x:o*.004,d:.060,grow:.002,seed:71+n*12},len=way.length;mats['runner'+n]={at:at(624+n*108,0,104,1024),of:[.13,1.33],dot:(u,v)=>{const[a,b,f]=RUN.place(u),l=v*1.33,[g,e,p]=wood(a,b+.3*a,l,k),side=f===1||f===3,low=side?1-sst(-.0190,-.0060,b+.009*(n2(l*13+k.seed,a*40)-.5)):0,q=n2(l*21+k.seed,b*130),rime=low*sst(.30,.62,q)*(1-.5*sst(1.0,1.2,l)),by=max(...YOKES.map(y=>1-sst(.015,.115,abs(l-y[0]*L-.004))),1-sst(.02,.13,abs(l-.95))),crust=f===2?sst(.50,.66,by*.55+.50*n2(l*46+k.seed,a*170)*(1-.35*abs(a)/.015)):0,s=side?sst(.80,.95,noise(b*900,l*1.6+k.seed))*(1-sst(-.004,.012,b)):0;
  return ash((n?.98:1.02)*g*(1-.18*low*(1-rime)),min(1,max(.78*rime+.22*s,.96*crust)),{r:.25+.06*q+.45*max(rime,.5*low,crust)+.2*s,h:-.00010*e-.00005*p+.00018*rime+.0007*crust})}}});
YOKES.forEach((_,n)=>{const k={s:.0041,x:.03-.03*n,d:.018+.01*n,grow:.03*(n-1),seed:101+n*9};mats['yoke'+n]={at:at(n*104,632,100,388),of:[.122,.326],dot:(u,v)=>{const[a,b,f]=BAR.place(u),l=v*.326,x=abs(l-.163),[g,e,p]=wood(a,b,l,k),q=n2(l*25+n,a*80+b*70),/* what lies on top of it, beside the slats and between them */snow=f===2?sst(.48,.62,.30+.42*n2(l*70+n*9,a*120)*(1+.4*a/.0175))*max(sst(.146,.151,x),1-sst(.004,.010,abs(x-.032)),1-sst(.004,.010,abs(x-.093))):0;return ash((.93+.03*n)*g*(1-.25*sst(.145,.163,x)*(1-snow)),max(.10*sst(.7,.9,q),.95*snow),{r:.27+.10*q+.5*snow,h:-.00010*e-.00005*p+.0006*snow})}};
  mats['strut'+n]={at:at(316+n*80,632,76,208),of:[.116,.175],dot:(u,v)=>{const[a,b]=POST.place(u),l=v*.175,[g,e,p]=wood(a,b,l,{...k,s:.0036,x:.02*(n-1),grow:-.02,seed:k.seed+40}),q=n2(l*30+n*3,a*90+b*80),low=1-sst(.012,.045,l+.02*(q-.5));return ash((1.0-.03*n)*g,.40*low*sst(.45,.7,q),{r:.27+.08*q+.35*low*q,h:-.00010*e-.00005*p})}}});
// where it is cut across: arcs of the rings, and darker, for there the lacquer sinks in
mats.end={at:at(316,848,60,60),of:[.035,.035],dot:(u,v)=>{const q=hypot(u*.035-.012,v*.035+.05)/.0034,f=q-floor(q);return ash(.66-.20*(f<.3?1-abs(f-.15)/.15:0)+.08*noise(u*50,v*50),0,{r:.42,h:0})}};
// its steel mirrors only in part (m) and is grey for the rest: what is over it up there is a nearly black sky, and steel that only mirrors looks like rubber under it
// the rail: bare and bright where it runs on the snow, with long scratches, duller up the bow, grey and a little rusty at its ends. FOOT, TIP: between which metres of its way it is worn
const FOOT=[.05,.95],TIP=1.30;
mats.rail={at:at(848,0,44,1024),of:[.060,1.58],dot:(u,v)=>{const l=v*1.58,run=sst(FOOT[0],FOOT[0]+.05,l)*(1-sst(FOOT[1],FOOT[1]+.22,l)),q=n2(u*5,l*22),s=noise(u*70,l*3),rust=(1-run)*sst(.62,.82,n2(u*6+9,l*30+4))*(.25+.75*sst(.9,TIP,l)),c=mix(mix(.40,.33,sst(.98,TIP,l)),.64,run)*(.86+.16*s+.10*q);return{c:[mix(c,.185,rust*.7),mix(c*.995,.090,rust*.7),mix(c*1.01,.045,rust*.7)],m:mix(.42,.70,run)*(1-.8*rust),r:mix(.44,.24,run)-.06*s+.10*q+.3*rust,h:.00003*s}}};
// the straps and the rod: the same steel, never worn bright
mats.iron={at:at(900,0,56,300),of:[.045,.17],dot:(u,v)=>{const q=n2(u*9,v*34),rust=sst(.66,.84,n2(u*7+3,v*22+8))*.55,c=.27*(.80+.36*q);return{c:[mix(c,.180,rust),mix(c,.085,rust),mix(c*1.03,.042,rust)],m:.42*(1-.8*rust),r:.42+.14*q+.2*rust,h:.00004*q}}};
mats.rod={at:at(964,0,56,300),of:[.031,.30],dot:(u,v)=>{const q=n2(u*6,v*40),c=.40*(.85+.25*q);return{c:[c,c*.995,c*.995],m:.5,r:.32+.10*q,h:0}}};
// a sunk screw from above: the shadow in the hole round its head, the head, a cross in it with something dark at the bottom. u goes round it, v from its middle out
mats.screw={at:at(388,848,96,40),of:[.027,.0055],dot:(u,v)=>{const a=(u+.07)*2*PI,r=v*5.5,x=abs(r*cos(a)),y=abs(r*sin(a)),hole=sst(4.15,4.5,r),slot=(1-sst(.34,.60,min(x,y)))*(1-sst(2.0,2.5,max(x,y))),c=.46*(.86+.2*noise(u*30,v*6));return{c:[mix(c,.050,max(hole,slot)),mix(c,.032,max(hole,slot)),mix(c,.018,max(hole,slot))],m:.5*(1-max(hole,slot)),r:mix(.32,.75,max(hole,slot)),h:-.0005*slot-.0004*hole}}};
// the cord: sixteen strands plaited, red with a white one among them. v goes along .11 m of it, there and back again
mats.cord={at:at(900,308,56,208),of:[.027,.11],dot:(u,v)=>{const N=14,a=u*4+v*N,b=u*4-v*N,fa=a-floor(a),fb=b-floor(b),over=(floor(a)+floor(b)&1)===0,f=over?fa:fb,h=sqrt(max(0,1-(2*f-1)**2)),w=((over?floor(a):floor(b)+2)%4+4)%4===1,s=.55+.45*h,worn=.10*noise(u*9,v*40);return{c:(w?[.56,.53,.48]:[.42,.030,.026]).map((x,i)=>x*s+worn*[.5,.35,.3][i]),r:.86,h:.0007*h}}};
// snow that has stayed on it: fine and dull, a little blue in its hollows
mats.snow={at:at(964,308,56,120),of:[.05,.08],dot:(u,v)=>{const q=n2(u*9+2,v*14+5),s=noise(u*50,v*90);return{c:[.80,.825,.865].map(x=>x*(.90+.10*q+.05*s)),r:.92,h:.0011*q+.0004*s}}};
// ---------- more than one of them on the road: each rider sits on one of another colour, as they come out of different sheds. TONES: how bright its wood is beside new ash, red, green and blue, how strong its grain, how much of the gloss is gone. the first is what the pictures above show: new ash. then dark from the steam, old and grey, reddish as beech
const TONES=[null,{k:[.45,.375,.33],grain:1.3,dull:0},{k:[.56,.66,.90],grain:1.7,dull:.75},{k:[.86,.72,.74],grain:.8,dull:.15}];
// made from the first by taking the picture apart again: every dot of wood is ASH times something plus some of PALE. so the grain has to be painted only once
const toned=([C,R],T)=>{const size=C.width,lin=Float32Array.from({length:256},(_,i)=>{const x=i/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}),back=Uint8Array.from({length:4097},(_,i)=>{const x=i/4096;return Math.round(255*(x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055))}),c=C.data.slice(),r=R.data.slice(),out_=x=>back[max(0,min(4096,x*4096|0))],D=ASH[0]*PALE[2]-ASH[2]*PALE[0],pad=max(4,size>>7);
  for(const n in mats){if(!/^(slat|runner|yoke|strut|end)/.test(n))continue;const[x0,y0,w,h]=mats[n].at.map(x=>Math.round(x*size));for(let y=max(0,y0-pad/2|0);y<min(size,y0+h+pad/2|0);y++)for(let x=max(0,x0-pad/2|0);x<min(size,x0+w+pad/2|0);x++){const o=(y*size+x)*4,a=lin[c[o]],b=lin[c[o+2]],g=max(0,(a*PALE[2]-b*PALE[0])/D),m=max(0,(ASH[0]*b-ASH[2]*a)/D),q=g*(max(.05,g+m)**(T.grain-1));
    c[o]=out_(ASH[0]*T.k[0]*q+PALE[0]*m);c[o+1]=out_(ASH[1]*T.k[1]*q+PALE[1]*m);c[o+2]=out_(ASH[2]*T.k[2]*q+PALE[2]*m);r[o+2]=min(255,mix(r[o+2],150,T.dull))}}
  return[{width:size,height:size,data:c},{width:size,height:size,data:r}]};
export const TINTS=TONES.length;
// ---------- pieces. a stick along a way: rows: {o: its middle, X: which way its width goes, N: which way its height, w, h, v: how far along its picture}. its edges are rounded by r, metres, and it is one closed body: where it ends in something flat (ends) that has the picture `cut`
const stick=(S,mat,rows,{r=.004,S_=null,cut='end',ends=[0,0]}={})=>S.body(()=>{const M=14,net=rows.map(({o,X,N,w,h})=>outline(w,h,r).map(([a,b])=>add(o,add(mul(X,a),mul(N,b)))));S.sheet(mat,rows.length,M,(i,j)=>[net[i][j],unroll(j,rows[i],r,S_),rows[i].v]);
  for(const e of[0,1])if(ends[e]){const k=e?rows.length-1:0,p=outline(1,1,.1),d=mul(cross(rows[k].X,rows[k].N),e?-1:1);S.face(cut,net[k].slice(0,M-1),i=>[p[i][0]+.5,p[i][1]+.5],d)}});
// the outline of a stick as fourteen points, from the middle below round to the right and back there, and how far round each of them is on its picture
const outline=(w,h,r)=>{const q=min(r,w*.499,h*.499),a=w/2-q,b=h/2-q,k=q*Math.SQRT1_2;return[[0,-h/2],[a,-h/2],[a+k,-b-k],[w/2,-b],[w/2,b],[a+k,b+k],[a,h/2],[-a,h/2],[-a-k,b+k],[-w/2,b],[-w/2,-b],[-a-k,-b-k],[-a,-h/2],[0,-h/2]]};
const unroll=(j,{w,h},r,S_)=>{if(!S_)return[0,.14,.18,.22,.28,.32,.36,.64,.68,.72,.78,.82,.86,1][j];const q=min(r,w*.499,h*.499),o=S_.o,x=.5-q/max(w,1e-6),z=q/max(h,1e-6),t=o[3]-o[2],s=o[2]-o[1];return[0,o[1]*2*x,o[1],o[1]+s*z,o[2]-s*z,o[2],o[2]+t*(.5-x),o[3]-t*(.5-x),o[3],o[3]+s*z,o[4]-s*z,o[4],1-(1-o[4])*2*x,1][j]};
// a flat strap of steel, w wide and t thick, along a way: side: which way its width goes, at each place of it
const strap=(S,mat,pts,side,w,t,{v=[0,1],r=.0008}={})=>{const n=pts.length,s=[0];for(let i=1;i<n;i++)s.push(s[i-1]+hypot(...sub(pts[i],pts[i-1])));stick(S,mat,pts.map((o,i)=>{const d=nrm(sub(pts[min(n-1,i+1)],pts[max(0,i-1)])),x=typeof side==='function'?side(i):side,X=nrm(sub(x,mul(d,dot(x,d))));return{o,X,N:cross(d,X),w,h:t,v:mix(...v,s[i]/s[n-1])}}),{r,cut:mat,ends:[1,1]})};
// a screw that looks in the direction z, its head as good as level with what it holds
const screw=(S,o,z,r=.0052)=>S.lathe(frame(o,z),[{mat:'iron',l:[[0,-.0012],[r,-.0012],[r,.00015]],v:[0,.05]},{mat:'screw',l:[[r,.00015],[r*.84,.00040],[r*.45,.00058],[0,.00060]],v:[r/.0055,0]}],{n:12});
// a little drift of snow: p: where it is highest, d: which way it is long, up, then how long behind p and ahead of it, wide and high. it thins out to nothing on all sides, its edge is ragged, and no two are alike
const heap=(S,p,d,up,[back,on],w,h,seed)=>S.body(()=>{const X=nrm(cross(d,up)),long=back+on,n=max(6,Math.round(long/.007)),M=9;S.sheet('snow',n+1,M,(i,j)=>{/* the last one is the first one again, and closes it below */const t=i/n,y=mix(-back,on,t),e=y<0?sst(-back,0,y):1-sst(0,on,y),x=cos(j%(M-1)/(M-2)*PI),q=noise(seed+y*130,x*1.7+4),k=i%n?sqrt(e)*(.66+.42*noise(seed+y*95,x<0?1:8)):0;return[add(add(p,mul(d,y)),add(mul(X,x*w/2*k+.0015*(noise(seed,y*160)-.5)),mul(up,(1-x*x)**1.3*h*e*(.70+.55*q)-.0006))),j/(M-1),1-abs(1-t*long/.08%2)]})});
// ---------- all of it
const built=()=>{const S=new Shape(mats,PX);S.on('deck');const top=x=>-dip(x),under=x=>top(x)-SLAT[1];
  for(const s of[-1,1]){const n=s<0?0:1,lean=LEAN*s,X=[cos(lean),0,sin(lean)],lift=RAIL[1]/2*abs(sin(lean)),up=a=>nrm([-sin(lean)*cos(a),-sin(a),cos(a)*cos(lean)]),o=(y,z)=>[s*out(z),Y(0)+y,Z(z)+lift];
    // the runner: both its ends are round, seen from the side
    const A=way[0],E=way.at(-1),turn=[0,20,40,60,76,86].map(x=>x*PI/180),rows=[...turn.slice(1).reverse().map(t=>[A[0]-ROUND*sin(t),A[1],0,WOOD[0]*cos(t)]),...way.map(w=>[...w,WOOD[0]]),...turn.slice(1).map(t=>[E[0]+cos(E[2])*ROUND*sin(t),E[1]+sin(E[2])*ROUND*sin(t),E[2],WOOD[0]*cos(t)])];let l=0;
    stick(S,'runner'+n,rows.map(([y,z,a,h],i)=>{if(i)l+=hypot(y-rows[i-1][0],z-rows[i-1][1]);return{o:o(y,z),X,N:up(a),w:WOOD[1],h,v:min(1,l/1.33)}}),{r:.0045,S_:RUN,ends:[1,1]});
    // the rail: from the upper side of the rear end round it, along below, up the bow, over the horn, down behind it and back onto the slat
    const R=ROUND+RAIL[0]/2,P=[],low=MID-RAIL[0]/2;P.push([A[0]+.030,A[1]+R],[A[0]+.012,A[1]+R]);for(const t of[0,22.5,45,67.5,90,112.5,135,157.5])P.push([A[0]-R*sin(t*PI/180),A[1]+R*cos(t*PI/180)]);for(const[y,z,a]of way)P.push([y+sin(a)*low,z-cos(a)*low]);
    for(const t of[22.5,45,67.5,90,112.5,135,157.5,180]){const a=E[2]-PI/2+t*PI/180;P.push([E[0]+R*cos(a),E[1]+R*sin(a)])}
    const D=[cos(E[2]),sin(E[2])],B=P.at(-1),seat=UP+SLAT[1]*0+RAIL[0]/2-.0005-lift+.0025,k=(B[1]-seat)/D[1],C=[B[0]-D[0]*k,seat],r=.010;const fold=bent([[0,...B],[0,...C],[0,C[0]-.106,C[1]]],r,4);for(const q of fold.slice(1))P.push([q[1],q[2]]);
    for(let i=1;i<5;i++)P.splice(-1,0,[mix(P.at(-2)[0],P.at(-1)[0],1/(6-i)),C[1]]);
    strap(S,'rail',P.map(([y,z],i)=>{const q=o(y,z);/* on the slat it lies in its middle */if(i>P.length-9)q[0]=mix(q[0],s*.1245,sst(P.length-9,P.length-5,i));return q}),i=>i>P.length-9?[1,0,0]:X,RAIL[1],RAIL[0]);
    for(const y of[.022,.084])screw(S,[s*.1245,Y(0)+C[0]-y,Z(C[1]+RAIL[0]/2)+lift],[0,0,1],.0046);screw(S,[s*out(MID),Y(0)+A[0]+.022,Z(A[1]+R+RAIL[0]/2)+lift],[0,0,1],.0042);
    // the struts stand in the runner and go up into the yoke, backward and inward. the strap at each holds it against the yoke
    YOKES.forEach(([f,t],q)=>{const a=[s*.1475,Y(f),Z(.034)],b=[s*.1305,Y(t),under(.13)-.008],d=nrm(sub(b,a)),N=nrm(cross(d,[1,0,0])),X=cross(N,d),n=9;stick(S,'strut'+q,Array.from({length:n},(_,i)=>{const t=i/(n-1);return{o:a.map((x,k)=>mix(x,b[k],t)),X,N,w:.025,h:mix(.033,.028,t),v:t}}),{r:.003,S_:POST,ends:[1,1]});
      const inner=z=>{const t=(Z(z)-a[2])/(b[2]-a[2]);return add(a.map((x,k)=>mix(x,b[k],t)),mul(X,-s*(.0125+.0014)))},roof=under(.05)+.0035-.026-.0016,w1=inner(.056),w2=inner(.101),e=[s*.058,Y(t),roof],g=[s*.030,Y(t),roof],pts=bent([w1,w2,e,g],.008,4);/* and some more places on the straight pieces, for its shade */pts.splice(1,0,w1.map((x,k)=>mix(x,w2[k],.5)));strap(S,'iron',pts,i=>nrm(cross(nrm(sub(pts[min(pts.length-1,i+1)],pts[max(0,i-1)])),nrm(cross(d,cross(d,[s,0,0]))))).map(x=>-x),.018,.0028);
      const face=mul(X,-s);screw(S,add(inner(.074),mul(face,.0014)),face,.0044)})}
  // the yokes: they stick out beyond the struts, with their corners cut. the slats are let into them a little, so they show between these
  YOKES.forEach(([,t],q)=>{const l=[-.163,-.1615,-.157,-.149,-.125,-.095,-.064,-.032,0,.032,.064,.095,.125,.149,.157,.1615,.163];stick(S,'yoke'+q,l.map(x=>{const e=sst(.149,.163,abs(x)),c=max(0,(abs(x)-.161)/.002),h=.026-.009*e-.003*c,w=.035-.004*e-.004*c;return{o:[x,Y(t),under(x)+.0035-.013+.0025*e],X:[0,-1,0],N:[0,0,1],w,h,v:(x+.163)/.326}}),{r:.003,S_:BAR,ends:[1,1]})});
  // the slats: rounded ends, round edges. the outer two get narrow on their inner side ahead and go into the horns
  SLATS.forEach(([x,to],n)=>{const a=Y(-.01),b=Y(to),far=abs(x)>.1,o=sign(x),rows=[],put=(y,w,h,dx=0)=>rows.push({o:[x+dx,y,top(x)-SLAT[1]/2],X:[1,0,0],N:[0,0,1],w,h,v:(y-a)/(b-a)}),[w,h]=SLAT,E=.015,tip=[90,72,54,36,18,0].map(t=>t*PI/180),end=(y,s)=>(s>0?tip.slice().reverse():tip).forEach(t=>put(y-s*E*(1-sin(t)),w*mix(.30,1,cos(t)**.8)*(t>1.5?.9:1),h*mix(.35,1,min(1,cos(t)*2.2))));
    end(a,-1);const y1=far?b-.050:b-E,m=Math.round((y1-a-E)/.034);for(let i=1;i<m;i++)put(mix(a+E,y1,i/m),w,h);if(far){put(y1,w,h);for(const[d,k]of[[.040,.15],[.034,.5],[.028,.85],[.020,1],[0,1]])put(b-d,mix(w,.026,k),h,o*mix(0,.0085,k))}else end(b,1);
    stick(S,'slat'+n,rows,{r:.0045,S_:FLAT,ends:[1,1]});for(const[,t]of YOKES)screw(S,[x,Y(t),top(x)],[0,0,1])});
  // the rod from horn to horn, a washer on the inner side of each, and the cord, tied round its dip
  {const[y,z]=ROD,q=[[-.128,y,z],[-.046,y,z],[-.019,y,z-.021],[.019,y,z-.021],[.046,y,z],[.128,y,z]],W=bent(q,.016,5);W.splice(1,0,[-.10,y,z],[-.07,y,z]);W.splice(-1,0,[.07,y,z],[.10,y,z]);S.tube('rod',W,.0048,{n:10});for(const s of[-1,1])S.lathe(frame([s*(out(.203)-.0152),y,z],[-s,0,0]),[{mat:'iron',l:[[0,0],[.0115,0],[.0115,.0022],[.0100,.0028],[.0048,.0028],[0,.0028]]}],{n:16})}
  strands(S,'cord',KNOT);S.on('deck');
  // snow that stays where nothing rubs it off: blown against the struts from both sides, and on the runners in the bow. what lies thinly on runners and yokes is in their pictures. none where he sits and his legs are
  const up=[0,0,1];let c=1;for(const s of[-1,1]){const on=y=>{const i=way.findIndex(w=>w[0]>y),a=way[i-1],b=way[i],t=(y-a[0])/(b[0]-a[0]),q=a.map((x,k)=>mix(x,b[k],t));return{p:[s*out(q[1]),Y(0)+q[0]-sin(q[2])*ROUND,Z(q[1]+cos(q[2])*ROUND)+RAIL[1]/2*sin(LEAN)],d:[0,cos(q[2]),sin(q[2])],up:[0,-sin(q[2]),cos(q[2])]}},
      lies=(y,l,w,h)=>{c++;const q=on(y+.008*(noise(c,5)-.5)),k=.75+.5*noise(c*3.7,s+2);heap(S,q.p,q.d,q.up,l.map(x=>x*k),w,h*(.7+.5*noise(c*1.9,7)),c*13.1)};
    for(const[f]of YOKES){const y=f*L;lies(y-.016,[.050,.012],.027,.0085);lies(y+.014,[.012,.075],.028,.0120)}lies(.935,[.075,.060],.026,.0050);lies(1.015,[.035,.045],.022,.0035);}
  return S.done()};
let once=null,wet=null;
// painting takes most of a second, so what was painted stays for half a minute: whoever rides along asks for his in those moments
const painted=s=>{if(wet?.s!==s){wet={s,l:once.m.paint(s)};const mine=wet;setTimeout(()=>{if(wet===mine)wet=null},3e4).unref?.()}return wet.l};
// tint: the wood of which rider: 0 the first one (TONES)
export const shape=(tint=0)=>{once??=built();const T=TONES[tint%TONES.length];return{...once,m:{...once.m,paint:T?s=>toned(painted(s),T):painted}}};
// what other sledges of wood are made with as well (rodel.js, gemel.js)
export {stick,strap,screw,heap,wood,ash,shares,mats as OF};
