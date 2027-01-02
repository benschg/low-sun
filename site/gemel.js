// The Velogemel of Grindelwald, a bicycle for the snow: how each piece of it is shaped and painted. How one rides it is in v-gemel.js, what shapes are made with in shapes.js and bar.js, and the wood and the small things of steel it shares with the Davoser (davoser.js).
// There are no measures of it to be had, so these are read off photographs of people on it: 1.46 m long, the saddle at .67 m, the bar at .93 m and .54 m wide. Two boards of ash on edge with steel under them, one behind the other, each with an opening cut in it. The rear one carries a post with the saddle, and two beams go from there to the head. The front one carries the fork, a second post close before that of the head, and both are held together by two hinges. A bar of maple through its top, and a batten under the lower beam for the feet. No name on it.
// Metres: x to the right, y ahead of the middle, z over the snow. at() makes places of them as they are at rest, seen from the deck (its bone)
import {Shape,frame,mix,sst,n2,noise,pictures} from './shapes.js';
import {add,sub,mul,nrm,cross} from './world.js';
import {stick,strap,screw,heap,wood,ash,shares,OF} from './davoser.js';
import {through,rod} from './bar.js';
const {sin,cos,max,min,abs,hypot,round,PI}=Math,DEG=PI/180;
export const UP=.30,at=(x,y,z)=>[x,y,z-UP];
// ---------- the line the fork turns about: it leans back by 21 degrees and meets the snow ahead of the middle of its runner's steel, so that it runs straight by itself. ax(t): a place on it, t metres up from the snow. ahead: so far in front of it
const LEAN=21*DEG,AY=-sin(LEAN),AZ=cos(LEAN);export const ax=(t,x=0,ahead=0)=>at(x,.577+AY*t+AZ*ahead,AZ*t-AY*ahead),STEER={o:ax(.50),d:[0,AY,AZ]};
// FORK, HEAD: where the two posts are, before and behind that line. BAR: where the bar goes through the fork, how far it reaches to a side, how far its ends are bent back and up
const FORK=.026,HEAD=-.031,TOP=.986,BAR={half:.272,back:.040,up:.012};
export const bar=(x,s=1)=>{const o=ax(TOP,0,FORK),t=sst(.03,BAR.half,abs(x));return[s*abs(x),o[1]-BAR.back*t*abs(x)/BAR.half,o[2]+BAR.up*t]};
// the two beams, from the post of the saddle to the head, and that post itself: [y, z] of their middles at both ends. REST: the batten for his feet: where its middle is, how far to a side it reaches, how it is tilted
const UPPER=[[-.478,.612],[.290,.618]],LOWER=[[-.446,.225],[.426,.268]],POST=[[-.440,.048],[-.372,.594]],STAY=[[.012,.264],[-.096,.598]],on=([a,b],y)=>mix(a[1],b[1],(y-a[0])/(b[0]-a[0]));
export const REST={y:.322,z:.233,x:.172,a:18*DEG},SEAT={from:-.474,to:-.196,z:.672};
// ---------- the two boards on edge, seen from the side: what goes round them, and the openings. WIDE: how thick they are, EDGE: how far their edges are rounded, STEEL: how thick and wide the steel under them is
const WIDE=.030,EDGE=.0035,STEEL=[.0035,.024],low=STEEL[0]+EDGE;
const oval=(y,z,a,b,turn=0,n=22)=>Array.from({length:n},(_,i)=>{const t=i/n*2*PI,p=a*cos(t),q=b*sin(t);return[y+p*cos(turn)-q*sin(turn),z+p*sin(turn)+q*cos(turn)]}),soft=(P,k=5)=>through(P.map(([y,z])=>[0,y,z]),k).map(p=>[p[1],p[2]]);
const REAR={out:[...soft([[-.622,.016],[-.600,low+.001],[-.560,low]],3),...[-.50,-.44,-.38,-.32,-.26,-.20,-.14].map(y=>[y,low]),...[-80,-65,-50,-35,-20,-5,10,25,40,55,70,84].map(a=>[-.062+.104*cos(a*DEG),low+.104+.104*sin(a*DEG)]),...soft([[-.075,low+.208],[-.150,.199],[-.235,.160],[-.330,.131],[-.440,.118],[-.520,.082],[-.590,.040],[-.622,.0215]])],holes:[oval(-.108,.110,.080,.054,10*DEG)]};
const FRONT={out:[...soft([[.304,.022],[.322,low+.0015],[.357,low]],3),...[.412,.462,.512,.562,.612].map(y=>[y,low]),...soft([[.657,low+.0015],[.707,low+.010],[.762,low+.032],[.812,low+.066],[.844,low+.100]],4),...soft([[.848,low+.109],[.841,low+.113],[.802,low+.103],[.752,.100],[.692,.101],[.632,.116],[.577,.133],[.522,.139],[.472,.124],[.412,.086],[.352,.050],[.304,.0285]])],holes:[oval(.674,.060,.062,.022,10*DEG),oval(.430,.048,.034,.017,14*DEG,16)]};
// a place on the underside of a board and how steep it is there, for its steel
const keel=(B,y)=>{let z=9;const l=B.out;for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];if((a[0]-y)*(b[0]-y)<=0&&a[0]!==b[0])z=min(z,mix(a[1],b[1],(y-a[0])/(b[0]-a[0])))}return z};
// ---------- its colours. one square picture of 1024: in each row a place in it in dots
const PX=1024,dots=(x,y,w,h)=>[x/PX,y/PX,w/PX,h/PX],mats={};
const shaded=(g,m,q,e,p,more=0)=>ash(g,min(1,m),{r:.25+.07*q+.45*m+more,h:-.00010*e-.00006*p+.0004*m});
// the boards: the rings run along them in long tongues, as where a board is cut beside the heart of the tree. rime low down and where snow is thrown against them
const sawn=(key,at_,[w,h],[y0,z0],k)=>mats[key]={at:at_,of:[w,h],dot:(u,v)=>{const l=u*w,z=(1-v)*h,[g,e,p]=wood(z-h/2,.004,l,k),q=n2(l*21+k.seed,z*60),by=1-sst(.014,.046,z+.022*(n2(l*13+k.seed,z*30)-.5)),rime=by*sst(.34,.66,q),s=sst(.84,.95,noise(z*900,l*1.6+k.seed))*.14;return shaded((1-.13*by*(1-rime))*g,.72*rime+s,q,e,p)}};
const RBOX=[-.63,0,.70,.235],FBOX=[.292,0,.57,.150];
sawn('rear',dots(0,0,560,188),[.70,.235],RBOX,{s:.0052,x:.03,d:.012,grow:.020,seed:311});sawn('front',dots(0,196,456,120),[.57,.150],FBOX,{s:.0047,x:-.05,d:.014,grow:-.016,seed:337});
// what one sees of a board from above and from before: its edge, rubbed pale on the corners, and a crust of snow in places
mats.edge={at:dots(0,324,560,26),of:[1.5,.036],dot:(u,v)=>{const l=u*1.5,b=(v-.5)*.036,[g,e,p]=wood(b,.05,l,{s:.0040,x:.004,d:.02,grow:.004,seed:353}),q=n2(l*30,v*3+7),crust=sst(.60,.74,n2(l*26+3,v*4))*.85;return shaded(.96*g,max(.10*q,crust),q,e,p)}};
// what is round a stick, and how the wood of it lies. P: shares (davoser.js), len: metres. more(l,a,b,f): what else there is at a place of it: how much darker, and how much of it is snow or scraped
const beam=(key,at_,P,[wide,len],k,more=()=>[1,0])=>mats[key]={at:at_,of:[wide,len],dot:(u,v)=>{const[a,b,f]=P.place(u),l=v*len,[g,e,p]=wood(a,b+.2*a,l,k),q=n2(l*25+k.seed,a*80+b*70),[d,m,c]=more(l,a,b,f,q),o=shaded(d*g*(f===0?.92:1),max(.08*sst(.72,.9,q),m),q,e,p);return c?{...o,c:o.c.map((x,i)=>mix(x,c[i]*(.80+.35*q)*(.7+.3*g),c[3])),r:mix(o.r,.30,c[3])}:o}};
const TALL=shares(.040,.044,[.22,.28,.22]),FLAT=shares(.034,.050,[.17,.33,.17]),THIN=shares(.030,.036,[.22,.28,.22]),SLAT=shares(.048,.018,[.36,.14,.36]);
// snow on top of a thing that lies, and thrown against the foot of one that stands
const lying=(seed,from,to)=>(l,a,b,f,q)=>[1,f===2?sst(.56,.68,.30+.42*n2(l*60+seed,a*120))*sst(from,from+.04,l)*(1-sst(to-.04,to,l))*.95:0],foot=(h,seed)=>(l,a,b,f,q)=>[1,(1-sst(h*.3,h,l+.05*(q-.5)))*sst(.42,.66,q)*.75];
beam('upper',dots(676,0,104,760),FLAT,[.168,.74],{s:.0042,x:.02,d:.030,grow:.006,seed:367},lying(5,.30,.66));beam('lower',dots(788,0,96,840),FLAT,[.168,.82],{s:.0046,x:-.015,d:.024,grow:-.010,seed:373},lying(9,.05,.66));
beam('back',dots(892,0,104,600),TALL,[.168,.60],{s:.0044,x:.01,d:.028,grow:.014,seed:383},foot(.16,3));beam('stay',dots(208,388,84,400),THIN,[.132,.40],{s:.0038,x:-.01,d:.020,grow:-.02,seed:389},foot(.08,7));
beam('head',dots(208,796,88,228),TALL,[.168,.46],{s:.0041,x:.02,d:.022,grow:.01,seed:397});beam('rest',dots(88,632,96,250),SLAT,[.132,.36],{s:.0036,x:.006,d:.016,grow:.03,seed:401},(l,a,b,f,q)=>{const x=abs(l-.18),w=sst(.05,.07,x)*(1-sst(.150,.165,x));return[1-.22*w*(f===2?q:0),f===2?w*sst(.50,.70,n2(l*70,a*200))*.8:0]});
// the bar: turned maple, pale and even, and glossy and a little darker where the hands are
mats.bar={at:dots(0,632,80,392),of:[.10,.56],dot:(u,v)=>{const a=u*2*PI,l=abs(v-.5)*.56,g=noise(cos(a)*5+.6*noise(v*9,3),sin(a)*3+v*2.2),f=sst(.72,.88,noise(a*16,v*84))*.5,w=sst(.135,.160,l)*(1-sst(.262,.270,l));return ash((1.14+.10*(g-.5)-.08*f)*(1-.13*w),.05,{r:mix(.30,.20,w)+.07*g,h:-.00005*f})}};
// COATS: each of them has two rings of colour on the fork and one round the edge of its saddle: whoever hires them out sees from afar whose it is, and so does one who rides behind it. light, 0 to 1
const COATS=[[.46,.032,.024],[.020,.130,.330],[.72,.44,.030],[.035,.210,.070]];
export const TINTS=COATS.length;
const own=c=>{const o={};{const keep=mats.fork;beam('fork',dots(568,0,100,1024),TALL,[.168,1.0],{s:.0043,x:-.01,d:.026,grow:.008,seed:409},(l,a,b,f,q)=>{const r=max(...[[.700,.742],[.752,.764]].map(([a,b])=>sst(a-.0008,a+.0008,l)*(1-sst(b-.0008,b+.0008,l)))),[d,m]=foot(.17,11)(l,a,b,f,q);return[d,m,[...c,r*(1-.55*sst(.74,.80,q))]]});o.fork=mats.fork;mats.fork=keep}
  // the saddle: maple again, its hollow shining from many trousers, scratched along, with a rim in the colour
  const[L,W]=[SEAT.to-SEAT.from,.21];o.saddle={at:dots(0,388,200,236),of:[W,L],dot:(u,v)=>{const x=(u-.5)*W,y=(1-v)*L,[g,e,p]=wood(x,.012+.3*abs(x),y,{s:.0060,x:.012,d:.05,grow:.05,seed:419}),s=sst(.11,.03,hypot(x*1.15,y-.115)),q=n2(x*90,y*60),l=sst(.76,.92,noise(x*2400,y*3))*.5,t=ash((1.10-.06*s)*mix(1,g,.6),.05+.10*l,{r:.30-.12*s+.07*q+.1*l,h:-.00006*e}),rim=sst(.0095,.0080,(half(y+SEAT.from)-abs(x))*1)*(1-.6*sst(.66,.76,q));return{...t,c:t.c.map((z,i)=>mix(z,c[i]*(.85+.3*q),rim))}}};
  o.coat={at:dots(420,504,120,60),of:[.30,.026],dot:(u,v)=>{const q=n2(u*40,v*6),w=sst(.78,.86,n2(u*26+4,v*3))*.6;return{c:ash(1.1,0,{}).c.map((z,i)=>mix(c[i]*(.85+.3*q),z,w)),r:.32+.1*q}}};return o};
Object.assign(mats,own(COATS[0]),{
  end:{...OF.end,at:dots(892,608,60,60)},iron:{...OF.iron,at:dots(892,676,56,300)},snow:{...OF.snow,at:dots(352,388,60,120)},screw:{...OF.screw,at:dots(420,456,96,40)},
  // the steel it runs on: bright where it lies on the snow, with long scratches, dull and a little rusty up the nose and at the tail
  steel:{at:dots(300,388,44,636),of:[.055,.66],dot:(u,v)=>{const run=sst(.03,.12,v)*(1-sst(.66,.84,v)),q=n2(u*5,v*15),s=noise(u*70,v*2),rust=(1-run)*sst(.64,.84,n2(u*6+9,v*20+4))*.7,c=mix(.38,.64,run)*(.86+.16*s+.10*q);return{c:[mix(c,.185,rust*.7),mix(c*.995,.090,rust*.7),mix(c*1.01,.045,rust*.7)],m:mix(.45,.70,run)*(1-.8*rust),r:mix(.42,.24,run)-.06*s+.10*q+.3*rust,h:.00003*s}}},
  bolt:{at:dots(420,388,96,60),of:[.05,.014],dot:(u,v)=>{const q=noise(u*26,v*7),e=sst(.86,1,v);return{c:[.50,.50,.50].map(x=>x*(.84+.2*q)*(1-.55*e)),m:.72-.3*e,r:.26+.10*q+.2*e,h:0}}}});
// another one beside it on the road has other colours: only what has them is painted anew, and laid into a copy of the picture
const coated=(l,i,size)=>{const mine=own(COATS[i]),o=pictures(mine,size),pad=max(4,size>>7)/2|0;return l.map((p,n)=>{const d=p.data.slice();for(const k in mine){const[x,y,w,h]=mine[k].at.map(z=>round(z*size));for(let r=max(0,y-pad);r<min(size,y+h+pad);r++){const a=(r*size+max(0,x-pad))*4,b=(r*size+min(size,x+w+pad))*4;d.set(o[n].data.subarray(a,b),a)}}return{width:size,height:size,data:d}})};
// how wide the saddle is at a place of it, half of that: broad behind, where he sits, and narrow between the thighs
function half(y){const t=(y-SEAT.from)/(SEAT.to-SEAT.from),e=min(1,max(0,t)*7),f=min(1,max(0,1-t)*9);return mix(.096,.040,sst(.18,.86,t))*Math.sqrt(max(0,1-(1-e)**2))*Math.sqrt(max(0,1-(1-f)**2))}
// ---------- pieces. a board on edge: its two sides are cut into upright strips between what goes round it and its openings, for that every corner anywhere on it gets one above and below it. then the rounded band round each of these lines
const board=(S,mat,{out,holes},[y0,z0,w,h])=>S.body(()=>{const grid=x=>round(x*2e3)/2e3,loops=[out,...holes].map(l=>{const q=l.map(([y,z])=>[grid(y),z]);return q.filter((p,i)=>{const b=q[(i+q.length-1)%q.length];return p[0]!==b[0]||abs(p[1]-b[1])>1e-5})}),ys=[...new Set(loops.flat().map(p=>p[0]))].sort((a,b)=>a-b);
  const fine=loops.map(l=>l.flatMap((a,i)=>{const b=l[(i+1)%l.length],m=ys.filter(y=>(y-a[0])*(y-b[0])<0);if(b[0]<a[0])m.reverse();return[a,...m.map(y=>[y,mix(a[1],b[1],(y-a[0])/(b[0]-a[0]))])]})),uv=([y,z])=>[(y-y0)/w,1-(z-z0)/h],all=new Map(ys.map(y=>[y,fine.flat().filter(p=>p[0]===y).sort((p,q)=>p[1]-q[1])])),lines=fine.flatMap(l=>l.map((a,i)=>[a,l[(i+1)%l.length]])).filter(([a,b])=>a[0]!==b[0]).map(([a,b])=>a[0]<b[0]?[a,b]:[b,a]);
  for(const s of[-1,1]){const pts=new Map(),id=p=>{const k=p[0]+'_'+p[1].toFixed(6);if(!pts.has(k))pts.set(k,S.p([s*WIDE/2,...at(0,...p).slice(1)],mat,...uv(p)));return pts.get(k)},tri=(a,b,c)=>{if(a!==b&&b!==c&&c!==a)S.T.push(...(s>0?[a,b,c]:[a,c,b]))};
    for(let i=0;i<ys.length-1;i++){const l=lines.filter(([a,b])=>a[0]===ys[i]&&b[0]===ys[i+1]).sort((p,q)=>p[0][1]+p[1][1]-q[0][1]-q[1][1]);for(let j=0;j+1<l.length;j+=2){const[A,B]=[0,1].map(k=>all.get(ys[i+k]).filter(p=>p[1]>=l[j][k][1]-1e-9&&p[1]<=l[j+1][k][1]+1e-9).map(id).filter((q,i,o)=>!i||q!==o[i-1]));let a=0,b=0;while(a<A.length-1||b<B.length-1){const up=b>=B.length-1||a<A.length-1&&S.P[A[a+1]*3+2]<S.P[B[b+1]*3+2];if(up){tri(A[a],B[b],A[a+1]);a++}else{tri(A[a],B[b],B[b+1]);b++}}}}}
  fine.forEach((l,k)=>{const n=l.length,A=l.reduce((s,p,i)=>{const q=l[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0)<0?-1:1,o=(k?-1:1)*A,N=l.map((p,i)=>{const a=l[(i+n-1)%n],b=l[(i+1)%n],e=nrm([p[0]-a[0],p[1]-a[1],0]),f=nrm([b[0]-p[0],b[1]-p[1],0]),m=nrm([(e[1]+f[1])*o,-(e[0]+f[0])*o,0]),c=max(.6,m[0]*e[1]*o-m[1]*e[0]*o);return[m[0]/c,m[1]/c]}),s=[0];for(let i=0;i<n;i++)s.push(s[i]+hypot(l[(i+1)%n][0]-l[i][0],l[(i+1)%n][1]-l[i][1]));
    const R=[[0,0],[.60,.12],[.90,.42],[1,1]],row=[...R.map(([d,x])=>[d,WIDE/2-x*EDGE]),...R.slice().reverse().map(([d,x])=>[d,-WIDE/2+x*EDGE])],from=S.T.length;S.sheet('edge',row.length,n+1,(j,i)=>{const p=l[i%n],m=N[i%n],[d,x]=row[j];return[[x,...at(0,p[0]+m[0]*d*EDGE,p[1]+m[1]*d*EDGE).slice(1)],s[i]/1.5%1,j/(row.length-1)]});if(o<0)for(let t=from;t<S.T.length;t+=3)[S.T[t+1],S.T[t+2]]=[S.T[t+2],S.T[t+1]]})});
// a straight stick from a to b (places), w wide and h high at both ends. side: which way its width goes
const straight=(S,mat,a,b,[w0,h0],[w1,h1],P,len,{X=[1,0,0],v0=0,n=8,r=.0045}={})=>{const d=nrm(sub(b,a)),N=nrm(cross(d,X)),W=cross(N,d),l=hypot(...sub(b,a)),R=[[0,.006],[.0015,.0028],[.0045,0]],ts=[...R.map(q=>[q[0]/l,q[1]]),...Array.from({length:n},(_,i)=>[(i+1)/(n+1),0]),...R.map(q=>[1-q[0]/l,q[1]]).reverse()];
  stick(S,mat,ts.map(([t,c])=>({o:a.map((x,k)=>mix(x,b[k],t)),X:W,N,w:mix(w0,w1,t)-c,h:mix(h0,h1,t)-c,v:v0+t*l/len})),{r,S_:P,ends:[1,1]})};
const bolt=(S,o,z,r=.0080)=>S.lathe(frame(o,z),[{mat:'bolt',l:[[0,-.001],[r*1.25,-.001],[r*1.25,.0006],[r,.0016],[r*.80,.0034],[r*.45,.0046],[0,.0050]],v:[1,0]}],{n:16});
// a band of steel round a post: c: the middle of it there, A, B: to its two sides, with half of how far it goes round, w: how high it is
const band=(S,c,A,a,B,b,w)=>{const l=[];for(let i=0;i<=32;i++){const t=i/32*2*PI*1.02+PI*.52,x=cos(t),y=sin(t),k=1/(abs(x)**5+abs(y)**5)**.2;l.push(add(c,add(mul(A,x*k*a),mul(B,y*k*b))))}strap(S,'iron',l,nrm(cross(A,B)),w,.0022)};
// ---------- all of it. what belongs to the frame hangs on the deck, what turns with the bar on wheel_fr
const built=()=>{const S=new Shape(mats,PX),X=[1,0,0],UPR=[0,AY,AZ],FWD=[0,AZ,-AY],P=(y,z)=>at(0,y,z);
  const steel=(B,a,b,n)=>{const l=[];for(let i=0;i<=n;i++){const y=mix(a,b,i/n),z=keel(B,y),d=(keel(B,y+.004)-keel(B,y-.004))/.008,N=nrm([0,d,-1]);l.push(add(P(y,z),mul(N,EDGE+STEEL[0]/2-.0002)))}strap(S,'steel',l,X,STEEL[1],STEEL[0],{r:.0012});return l};
  S.on('deck');board(S,'rear',REAR,RBOX);steel(REAR,-.604,-.030,26);
  straight(S,'back',P(...POST[0]),P(...POST[1]),[.046,.056],[.036,.046],TALL,.60);
  straight(S,'upper',P(...UPPER[0]),P(...UPPER[1]),[.034,.048],[.034,.046],FLAT,.74,{n:12});straight(S,'lower',P(...LOWER[0]),P(...LOWER[1]),[.034,.042],[.034,.042],FLAT,.82,{n:12});
  straight(S,'stay',P(...STAY[0]),P(...STAY[1]),[.029,.036],[.029,.034],THIN,.40);
  straight(S,'head',ax(.262,0,HEAD),ax(.706,0,HEAD),[.038,.036],[.038,.036],TALL,.46);
  // the batten for the feet, under the lower beam, with a piece of strap over its middle
  {const y=REST.y,z=REST.z,N=[0,-sin(REST.a),cos(REST.a)],l=[-1,-.990,-.965,-.8,-.55,-.3,0,.3,.55,.8,.965,.990,1];stick(S,'rest',l.map(t=>({o:at(t*REST.x,y,z),X:[0,-cos(REST.a),-sin(REST.a)],N,w:.048-(abs(t)===1?.007:abs(t)===.990?.0025:0),h:.018-(abs(t)===1?.006:abs(t)===.990?.002:0),v:.5+t*REST.x/.36})),{r:.0045,S_:SLAT,ends:[1,1]});
    for(const s of[-1,1]){screw(S,add(at(s*.030,y,z),mul(N,.009)),N,.0046)}}
  // bolts through the joints, from both sides
  for(const s of[-1,1]){const b=(y,z,w,r)=>bolt(S,at(s*(w/2-.0004),y,z),[s,0,0],r);b(mix(POST[0][0],POST[1][0],.085),.094,.0452);b(mix(POST[0][0],POST[1][0],.03),.066,.0458,.0055);b(mix(POST[0][0],POST[1][0],.325),on(LOWER,-.418),.0428);b(-.085,low+.196,WIDE,.0060);b(.008,on(LOWER,.008)+.004,.034,.0062);b(-.090,on(UPPER,-.090)-.004,.034,.0062);b(-.376,.604,.0362,.0070)}
  // the saddle on two battens
  for(const y of[-.418,-.268])S.box('end',at(0,y,SEAT.z-.0305),[.030,.016,.0055],{b:.0015});
  {const out=[],n=34;for(let i=0;i<=n;i++){const t=.5-.5*cos(i/n*PI),y=mix(SEAT.from,SEAT.to,t);out.push([half(y),y])}out[0][0]=0;out[n][0]=0;const back=y=>sst(-.380,SEAT.from,y),front=y=>sst(-.260,SEAT.to,y);
    S.deck(out,(x,y)=>{const w=max(.03,half(y)),e=min(1,abs(x)/w);return SEAT.z-UP-.006+.011*e*e*(1-front(y))+.016*back(y)**2-.004*front(y)-.006*front(y)*e*e},(x,y)=>{const w=max(.03,half(y));return .024-.008*min(1,abs(x)/w)**3},{mat:'saddle',side:'coat',under:'end',nx:14,e:.005})}
  for(const s of[-1,1])for(const y of[-.418,-.268])screw(S,at(s*.020,y,SEAT.z-.0060+.016*sst(-.380,SEAT.from,y)**2+.0006),[0,0,1],.0042);
  // the half of each hinge that the head carries: a band round it, and a barrel on the line the fork turns about. HINGES: how far up that line
  const HINGES=[.300,.662];for(const t of HINGES){band(S,ax(t,0,HEAD),X,.0205,FWD,.0195,.024);rod(S,'iron',ax(t-.012),ax(t+.012),.0088,16)}
  // ---------- what turns
  S.on('wheel_fr');board(S,'front',FRONT,FBOX);steel(FRONT,.312,.834,26);
  straight(S,'fork',ax(.046,0,FORK+.002),ax(TOP+.036,0,FORK),[.046,.050],[.036,.040],TALL,1.0,{n:14});
  for(const t of HINGES){band(S,ax(t,0,FORK),X,mix(.0245,.0205,sst(.2,.8,t)),FWD,mix(.0265,.0215,sst(.2,.8,t)),.024);rod(S,'iron',ax(t+.0125),ax(t+.030),.0088,16);rod(S,'iron',ax(t-.030),ax(t-.0125),.0088,16);bolt(S,ax(t+.030),UPR,.0062);bolt(S,ax(t-.030),UPR.map(x=>-x),.0062)}
  for(const s of[-1,1]){const p=ax(.108,0,FORK);bolt(S,[s*.0222,p[1],p[2]],[s,0,0]);const q=ax(.076,0,FORK);bolt(S,[s*.0226,q[1],q[2]],[s,0,0],.0055)}
  // the bar: thickest in the fork, a little hollow in the grips, with a knob at each end
  {const W=[],n=44;for(let i=0;i<=n;i++){const x=mix(-BAR.half,BAR.half,i/n);W.push(bar(x,x<0?-1:1))}S.tube('bar',W,t=>{const x=abs(t-.5)*2*BAR.half;return mix(.0185,.0158,sst(.03,.15,x))+.0030*sst(.258,.268,x)-.004*sst(.269,.272,x)},{n:20})}
  {const c=ax(TOP,0,FORK);for(const s of[-1,1])bolt(S,add(c,mul(FWD,s*.0195)),FWD.map(x=>x*s),.0055)}
  // snow that stays where nothing rubs it off: before and behind the post and the fork on their boards, and in the two openings
  let c=70;const lies=(p,d,l,w,h)=>{c++;const k=.75+.5*noise(c*3.7,2);heap(S,p,nrm(d),nrm(cross(X,nrm(d))),l.map(x=>x*k),w,h*(.7+.5*noise(c*1.9,7)),c*13.1)},top=(B,y)=>{let z=-9;const l=B.out;for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];if((a[0]-y)*(b[0]-y)<=0&&a[0]!==b[0])z=max(z,mix(a[1],b[1],(y-a[0])/(b[0]-a[0])))}return z+EDGE},on_=(B,y,l,w,h)=>lies(P(y,top(B,y)-.0006),[0,.02,top(B,y+.01)-top(B,y-.01)],l,w,h);
  on_(FRONT,.497,[.050,.022],.027,.012);on_(FRONT,.627,[.018,.060],.027,.014);lies(P(.670,.038),[0,1,.10],[.040,.040],.026,.008);S.on('deck');on_(REAR,-.492,[.060,.016],.028,.013);on_(REAR,-.380,[.014,.075],.028,.013);lies(P(-.105,.110-.056),[0,1,.06],[.050,.050],.026,.010);
  return S.done()};
let once=null,wet=null;
// painting takes most of a second, so what was painted stays for half a minute: whoever rides along asks for his in those moments
const painted=s=>{if(wet?.s!==s){wet={s,l:once.m.paint(s)};const mine=wet;setTimeout(()=>{if(wet===mine)wet=null},3e4).unref?.()}return wet.l};
// tint: whose it is, 0 the first rider's (COATS)
export const shape=(tint=0)=>{once??=built();const i=tint%TINTS;return{...once,m:{...once.m,paint:i?s=>coated(painted(s),i,s):painted}}};
