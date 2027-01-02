// The Rodel as it is hired at Preda, the one of 107 cm: how each piece of it is shaped and painted. How one rides it is in v-rodel.js, how its reins hang in reins.js, what shapes are made with in shapes.js, and the wood and the small things of steel it shares with the Davoser (davoser.js).
// Measured on pictures of new ones and by what their maker says of them: 107 long, 42 wide, the seat 26 high and 57 long, the runners 36 apart and splayed by 10 degrees. Two runners of ash, bent up early and in one long curve until they stand upright, two yokes on struts that lean forward, a round rail of beech on each side from behind the seat to the horn, and between them a seat woven of belts. Nothing joins the horns: each can be pressed inward and lifted by itself, and that is how it is steered. Steel: a flat rail under each runner that runs on its inner edge. No name on it.
// Metres: x to the right, y ahead of the middle, z over the top of the rails. Y: a place along it, metres from the rear, Z: a height over the snow
import {Shape,frame,mix,sst,n2,noise,pictures} from './shapes.js';
import {add,sub,mul,dot,nrm,cross} from './world.js';
import {stick,strap,heap,wood,ash,shares,OF} from './davoser.js';
import {strands} from './reins.js';
const {sin,cos,tan,max,min,abs,hypot,sqrt,PI}=Math,DEG=PI/180;
export const L=1.07,UP=.26,Y=y=>y-L/2,Z=z=>z-UP;
// ---------- the runner seen from the side: flat as far as `from`, then bent up over `long` metres until it stands as steep as `up`, radians: laid through eight places of a real one, .6 mm off on average. WOOD: how high it is where it lies and at the tip of the horn, and how wide, STEEL: how thick and wide, PAD: the black strip between the two. LEAN: how far the runners are splayed
const BOW={from:.4456,long:.8125,up:1.5313,p:2.8476,q:1.6704},WOOD=[.048,.036,.030],STEEL=[.003,.030],PAD=.0035,LEAN=10*DEG,MID=STEEL[0]+PAD+WOOD[0]/2,steep=t=>BOW.up*(1-(1-t**BOW.p)**BOW.q);
// its underside: [y from the rear, height, how steep, metres along it], first the flat and then the bow
const way=(()=>{const o=[],N=30,fine=10;for(let i=0;i<=16;i++)o.push([mix(.004,BOW.from,i/16),0,0]);let y=BOW.from,z=0;for(let i=1;i<=N*fine;i++){const a=steep((i-.5)/N/fine);y+=cos(a)*BOW.long/N/fine;z+=sin(a)*BOW.long/N/fine;if(i%fine===0)o.push([y,z,steep(i/N/fine)])}let l=0;return o.map(([y,z,a],i)=>{if(i)l+=hypot(y-o[i-1][0],z-o[i-1][1]);return[y,z,a,l]})})(),ALL=way.at(-1)[3];
const high=l=>mix(WOOD[0],WOOD[1],sst(.62,1,l/ALL)),out=z=>.186-tan(LEAN)*z;
// where the middle of its wood is at a place of that way
const core=([y,z,a,l])=>{const d=STEEL[0]+PAD+high(l)/2;return[y-sin(a)*d,z+cos(a)*d]},horn=h=>{let i=way.findIndex(w=>core(w)[1]>h);const a=core(way[i-1]),b=core(way[i]);return mix(a[0],b[0],(h-a[1])/(b[1]-a[1]))};
// YOKES: where they lie, metres from the rear. RAIL: how thick the round rails are, and where their middle is at the rear end and at the horn: they come together toward the front and go a little down. BELTS: from where to where the seat is woven, STEP: how far from one belt to the next, across and along
export const YOKES=[.155,.700];const RAIL=.0165,ENDS=[[.168,.004,.2435],[out(.229)-WOOD[2]/2-RAIL-.001,1.058,.226]],rail=(s,y)=>{const[a,b]=ENDS,t=(y-a[1])/(b[1]-a[1]);return[s*mix(a[0],b[0],t),Y(y),Z(mix(a[2],b[2],t))]},BELTS=[.178,.680],STEP=[.0435,.0502/1.1];
const along=s=>nrm(sub(rail(s,1),rail(s,0)));
// what the reins are sewn round, and where the horns end, for reins.js and for falls
export const KNOT=Y(.965),TIP=(([y,z,,])=>[out(z),Y(y)-.018,Z(z)])(way.at(-1));
// ---------- its colours. one square picture of 1024: in each row a place in it in dots
const PX=1024,at=(x,y,w,h)=>[x/PX,y/PX,w/PX,h/PX],mats={};
const RUN=shares(WOOD[2],WOOD[0],[.10,.34,.22]),BAR=shares(.042,.034,[.22,.26,.26]),POST=shares(.026,.040,[.25,.25,.25]);
// the runners: the rings run along their sides in long calm lines. rime low down, where snow is thrown against them, and a crust on top beside the struts
[-1,1].forEach((o,n)=>{const k={s:.0050,x:o*.006,d:.052,grow:.003,seed:171+n*14};mats['runner'+n]={at:at(n*108,0,104,1024),of:[.15,1.28],dot:(u,v)=>{const[a,b,f]=RUN.place(u),l=v*1.28,[g,e,p]=wood(a,b+.25*a,l,k),side=f===1||f===3,low=side?1-sst(-.021,-.007,b+.010*(n2(l*13+k.seed,a*40)-.5)):0,q=n2(l*21+k.seed,b*130),rime=low*sst(.32,.64,q)*(1-.6*sst(.85,1.05,l)),by=max(...YOKES.map(y=>1-sst(.02,.12,abs(l-y)))),crust=f===2?sst(.52,.68,by*.55+.50*n2(l*46+k.seed,a*170)*(1-.35*abs(a)/.015)):0,s=side?sst(.82,.95,noise(b*900,l*1.6+k.seed))*(1-sst(-.004,.012,b)):0;
  return ash((n?1.03:.99)*g*(1-.15*low*(1-rime)),min(1,max(.74*rime+.18*s,.96*crust)),{r:.25+.06*q+.45*max(rime,.5*low,crust)+.2*s,h:-.00010*e-.00005*p+.00018*rime+.0007*crust})}}});
// the rails: beech, turned round, paler and more even than ash, with short fine flecks and the gloss of many gloves behind the seat
[-1,1].forEach((o,n)=>mats['rail'+n]={at:at(216+n*60,0,56,900),of:[.104,1.06],dot:(u,v)=>{const a=u*2*PI,l=v*1.06,x=cos(a)*RAIL,z=sin(a)*RAIL,g=noise((x+.03*o)*260+.6*noise(l*4,o+3),z*40+l*1.1+n*9),f=sst(.70,.86,noise(a*16,l*150+n*31))*.5,w=sst(.93,1,abs(sin(a*.5+l*1.7)));return ash(1.10+.10*(g-.5)-.10*f-.02*w,.05,{r:.22+.07*g+.05*f,h:-.00005*f})}});
YOKES.forEach((_,n)=>{const k={s:.0044,x:.02-.03*n,d:.020+.01*n,grow:.03*(n-.5),seed:201+n*9};mats['yoke'+n]={at:at(336+n*104,650,100,374),of:[.152,.38],dot:(u,v)=>{const[a,b,f]=BAR.place(u),l=v*.38,x=abs(l-.19),[g,e,p]=wood(a,b,l,k),q=n2(l*25+n,a*80+b*70),snow=f===2?sst(.50,.64,.30+.42*n2(l*70+n*9,a*120))*sst(.150,.160,x):0;return ash((.95+.04*n)*g*(1-.2*sst(.15,.175,x)*(1-snow)),max(.08*sst(.7,.9,q),.95*snow),{r:.27+.10*q+.5*snow,h:-.00010*e-.00005*p+.0006*snow})}};
  mats['strut'+n]={at:at(548+n*84,650,80,212),of:[.132,.19],dot:(u,v)=>{const[a,b]=POST.place(u),l=v*.19,[g,e,p]=wood(a,b,l,{...k,s:.0038,x:.02*(n-.5),grow:-.02,seed:k.seed+40}),q=n2(l*30+n*3,a*90+b*80),low=1-sst(.012,.050,l+.02*(q-.5));return ash((1.01-.03*n)*g,.40*low*sst(.45,.7,q),{r:.27+.08*q+.35*low*q,h:-.00010*e-.00005*p})}}});
// webbing: fine ribs that run along the belt, its two edges woven tighter, a little faded and rubbed where one sits. c: its colour, x: across it, 0 in the middle and 1 at the edge, l: along it, metres
const web=(c,x,l,seed,rub=0)=>{const rib=.5+.5*sin(x*26),twill=.5+.5*sin(l*2*PI/.0052+x*9),edge=sst(.84,.92,abs(x)),q=n2(l*30+seed,x*3+seed),k=(.80+.16*rib*(1-edge)+.10*twill*(1-edge))*(1-.16*edge)*(.93+.14*q);return{c:c.map(y=>mix(y*k,(y*.6+.07)*k,rub*(.25+.4*q))),r:.80-.10*rub,h:.00022*rib*(1-edge)+.00012*twill*(1-edge)}};
// COATS: the colours of the two kinds of belts, those that run along it and those that go across and round the rails. each rider has another Rodel under him. light, 0 to 1
const COATS=[[[.43,.030,.024],[.030,.031,.034]],[[.012,.270,.300],[.030,.031,.034]],[[.60,.270,.020],[.020,.050,.135]],[[.115,.260,.040],[.52,.47,.36]]];
export const TINTS=COATS.length;
// the seat: seen from above, x across and y along. SEAT: how wide its picture is, metres. each belt goes over one and under the next, sinks at its ends and is darker there
const SEAT=.34,ACROSS_=5;
const belts=([A,B])=>({seat:{at:at(344,0,360,540),of:[SEAT,BELTS[1]-BELTS[0]],dot:(u,v)=>{const x=(u-.5)*SEAT,y=v*(BELTS[1]-BELTS[0]),i=x/STEP[0]+ACROSS_/2,j=y/STEP[1],I=Math.floor(i),J=Math.floor(j),a=(i-I-.5)*2,b=(j-J-.5)*2,sit=sst(.30,.05,hypot(x*1.1,(y-.17)*.8)),in_=I>=0&&I<ACROSS_,top=in_&&(I+J)%2===0;
    // in the gap between two belts one looks through to the dark under it
    const gap=max(sst(.95,.985,abs(b))*(in_?1:.6),in_?sst(.95,.985,abs(a)):0)*(in_?sst(.80,.93,max(min(abs(a),abs(b)),.5*(abs(a)+abs(b)))):.5),q=top?web(A,a,y,I*7+3,sit):web(B,b,x,J*5+1,sit),run=top?abs(b):in_?abs(a):0,dips=sst(.62,1.02,run),snow=sst(.66,.80,n2(x*60+5,y*60))*sst(.05,.0,y)*.8;
    const c=q.c.map(z=>z*(1-.42*dips)*(1-.72*gap));return{c:c.map((z,i)=>mix(z,[.80,.825,.865][i],snow)),r:q.r+.1*snow,h:q.h+.0012*(1-dips)*(in_?1:.6)-.0014*gap+.0004*snow,o:1-.5*gap}}},
  // round the rails only the belts that go across are seen, one beside the other
  round:{at:at(716,0,96,540),of:[.116,BELTS[1]-BELTS[0]],dot:(u,v)=>{const y=v*(BELTS[1]-BELTS[0]),j=y/STEP[1],J=Math.floor(j),b=(j-J-.5)*2,q=web(B,b,u*.116,J*5+1,.25),gap=sst(.95,.99,abs(b));return{c:q.c.map(z=>z*(1-.6*gap)),r:q.r,h:q.h-.0010*gap}}},
  // where the long ones go round a yoke, and the reins: dark webbing with a line of the bright colour down its middle
  band:{at:at(820,310,56,230),of:[.090,.10],dot:(u,v)=>{const q=web(A,u<.5?u*4-1:3-u*4,v*.10,4),n=n2(v*9,u*6);return{...q,c:q.c.map(z=>z*(.60+.14*n))}}},
  rein:{at:at(884,310,56,230),of:[.046,.11],dot:(u,v)=>{const x=u<.5?u*4-1:3-u*4,q=web([.034,.035,.038],x,v*.11,2,.2),l=sst(.34,.26,abs(x)),w=web(A,x,v*.11,6);return{...q,c:q.c.map((z,i)=>mix(z,w.c[i]*.9+.02,l))}}}});
Object.assign(mats,belts(COATS[0]),{
  end:{...OF.end,at:at(548,872,60,60)},iron:{...OF.iron,at:at(820,0,56,300)},snow:{...OF.snow,at:at(620,872,60,120)},
  // bare steel, bright where it runs on the snow, with long scratches, and a dark strip over it that keeps the wet from the wood
  steel:{at:at(952,0,64,1024),of:[.066,1.02],dot:(u,v)=>{const l=v*1.02,run=sst(.02,.08,l)*(1-sst(.62,.90,l)),q=n2(u*5,l*22),s=noise(u*70,l*3),rust=(1-run)*sst(.66,.84,n2(u*6+9,l*30+4))*.6,c=mix(.38,.64,run)*(.86+.16*s+.10*q);return{c:[mix(c,.185,rust*.7),mix(c*.995,.090,rust*.7),mix(c*1.01,.045,rust*.7)],m:mix(.45,.70,run)*(1-.8*rust),r:mix(.42,.24,run)-.06*s+.10*q+.3*rust,h:.00003*s}}},
  black:{at:at(884,0,56,300),of:[.06,.30],dot:(u,v)=>{const q=n2(u*9,v*60);return{c:[.022,.022,.023].map(x=>x*(.7+.7*q)),r:.58+.16*q,h:.00006*q}}},
  // round heads of bolts, bright zinc, a little dull in the hollow round them
  bolt:{at:at(716,560,96,60),of:[.05,.014],dot:(u,v)=>{const q=noise(u*26,v*7),e=sst(.86,1,v);return{c:[.62,.63,.64].map(x=>x*(.84+.2*q)*(1-.55*e)),m:.80-.3*e,r:.20+.10*q+.2*e,h:0}}}});
// another one beside it on the road has other belts: only these are painted anew, and laid into a copy of the picture
const coated=(l,i,size)=>{const own=belts(COATS[i]),o=pictures(own,size),pad=max(4,size>>7)/2|0;return l.map((p,n)=>{const d=p.data.slice();for(const k in own){const[x,y,w,h]=own[k].at.map(z=>Math.round(z*size));for(let r=max(0,y-pad);r<min(size,y+h+pad);r++){const a=(r*size+max(0,x-pad))*4,b=(r*size+min(size,x+w+pad))*4;d.set(o[n].data.subarray(a,b),a)}}return{width:size,height:size,data:d}})};
// ---------- pieces. the head of a bolt, round, looking in the direction z
const bolt=(S,o,z,r=.0088)=>S.lathe(frame(o,z),[{mat:'bolt',l:[[0,-.001],[r*1.10,-.001],[r*1.10,.0006],[r*.98,.0016],[r*.78,.0032],[r*.45,.0044],[0,.0048]],v:[1,0]}],{n:16});
const built=()=>{const S=new Shape(mats,PX),drop=STEEL[1]/2*sin(LEAN);S.on('deck');
  for(const s of[-1,1]){const n=s<0?0:1,X=[cos(LEAN),0,s*sin(LEAN)],up=a=>nrm([-s*sin(LEAN)*cos(a),-sin(a),cos(a)*cos(LEAN)]),o=(y,z)=>[s*out(z),Y(y),Z(z*cos(LEAN))+drop];
    // the runner: cut off behind with its upper corner taken away, and at the tip of the horn with round corners
    const H=way.map(w=>high(w[3])),first=core(way[0]),E=way.at(-1),e=core(E),rows=[[-.0035,.62,-.20],[-.0020,.84,-.09],[0,.96,-.02]].map(([y,k,q])=>[first[0]+y,first[1]+q*WOOD[0],0,WOOD[0]*k,0]);way.forEach((w,i)=>rows.push([...core(w),w[2],H[i],w[3]]));for(const[d,k]of[[.006,.985],[.0105,.94],[.0135,.84],[.0155,.68]])rows.push([e[0]+cos(E[2])*d,e[1]+sin(E[2])*d,E[2],WOOD[1]*k,ALL+d]);
    stick(S,'runner'+n,rows.map(([y,z,a,h,l])=>({o:o(y,z),X,N:up(a),w:WOOD[2]*(l>ALL?mix(1,.86,(l-ALL)/.0155):1),h,v:min(1,l/1.28)})),{r:.005,S_:RUN,ends:[1,1]});
    // under it the black strip and the steel, up the bow as far as snow ever comes
    const under=(d,to)=>{const l=way.filter(w=>w[3]<to);return l.map(([y,z,a])=>o(y-sin(a)*d,z+cos(a)*d))};strap(S,'black',under(STEEL[0]+PAD/2,1.03),X,.0285,PAD);strap(S,'steel',under(STEEL[0]/2,.99),X,STEEL[1],STEEL[0],{r:.0011});
    for(const l of[.945]){const w=way.reduce((a,b)=>abs(b[3]-l)<abs(a[3]-l)?b:a);bolt(S,o(w[0]+sin(w[2])*.0004,w[1]-cos(w[2])*.0004),up(w[2]).map(x=>-x),.0045)}
    // its struts: in a shoe on the runner, up and a little forward into the yoke, in line with the runner. a bolt through each, and one through the runner under it
    YOKES.forEach((y,q)=>{const top=rail(s,y),a=[s*out(.056),Y(y-.030),Z(.053)],b=[top[0]+s*.002,Y(y),top[2]-RAIL-.030],d=nrm(sub(b,a)),N=nrm(cross(d,[1,0,0])),W=cross(N,d),m=8;stick(S,'strut'+q,Array.from({length:m},(_,i)=>{const t=i/(m-1);return{o:a.map((x,k)=>mix(x,b[k],t)),X:W,N,w:.026,h:mix(.041,.036,t),v:t}}),{r:.0035,S_:POST,ends:[1,1]});
      stick(S,'black',[-.001,.0005,.0045,.006].map((t,i)=>({o:add(a,mul(d,t+.0015)),X:W,N,w:.0325-(i%3?0:.002),h:.0475-(i%3?0:.002),v:i/3})),{r:.004,cut:'black',ends:[1,1]});
      const face=mul(W,s*sign_(W[0])),on=t=>a.map((x,k)=>mix(x,b[k],t));for(const f of[1,-1]){bolt(S,add(on(.19),mul(face,f*.0130)),mul(face,f));bolt(S,add(o(y-.036,MID+.001),mul(X,f*s*WOOD[2]/2)),mul(X,f*s))}});
    // the rail: round, its ends a little rounder, on the inner side of the horn and held there by a strap of leather with a bolt
    const R=[];for(let i=0;i<=26;i++)R.push(rail(s,mix(ENDS[0][1],ENDS[1][1],i/26)));const len=hypot(...sub(R.at(-1),R[0]));S.tube('rail'+n,R,t=>RAIL*(1-.34*(1-sst(0,.012,t*len))-.34*(1-sst(0,.012,len-t*len))),{n:18});
    {const z=.2275,y=horn(z),c=[s*(out(z)-RAIL-.0006),Y(y),Z(z)+drop],hw=WOOD[2]/2+RAIL+.0022,hl=high(.9*ALL)/2+.0024,l=[],A=[1,0,0],B=[0,1,0];for(let i=0;i<=40;i++){const a=i/40*2*PI*1.03+PI*.9,x=cos(a),b=sin(a),k=1/(abs(x)**3.4+abs(b)**3.4)**(1/3.4);l.push(add(c,add(mul(A,s*x*k*hw),mul(B,b*k*hl))).map((v,j)=>j===2?v+(i/40-.5)*.0015:v))}strap(S,'black',l,[0,0,1],.030,.0022);bolt(S,add(c,[s*(hw+.0008),0,0]),[s,0,0],.0066)}
    // a bolt through the rail into each yoke, before and behind the seat
    for(const y of[YOKES[0]-.004,YOKES[1]+.004]){const p=rail(s,y);bolt(S,add(p,[0,0,RAIL-.0012]),[0,0,1],.0078)}
    // the belts round it
    const a=BELTS[0],b=BELTS[1],sl=[];for(let i=0;i<=22;i++)sl.push(rail(s,mix(a,b,i/22)));S.tube('round',sl,()=>RAIL+.0026,{n:18,u:[0,1]})}
  // the yokes under the rails, their ends cut square
  YOKES.forEach((y,q)=>{const r=rail(1,y),w=r[0]+.026,z=r[2]-RAIL+.0035-.017;stick(S,'yoke'+q,[-1,-.985,-.94,-.7,-.45,-.2,0,.2,.45,.7,.94,.985,1].map(t=>({o:[t*w,Y(y),z],X:[0,-1,0],N:[0,0,1],w:.042-(abs(t)===1?.005:0),h:.034-(abs(t)===1?.005:0),v:.5+t*w/.38})),{r:.0035,S_:BAR,ends:[1,1]});
    // the long belts come out from under the last one across, go over it, round it and back under it. flat as they are they lie as low as the seat does at their inner edge, or that would come through
    const top=z+.017,f=q?1:-1,end=q?BELTS[1]:BELTS[0];for(let i=0;i<ACROSS_;i++){const x=(i+.5-ACROSS_/2)*STEP[0],p=(dy,zz)=>[x,Y(y)+f*dy,zz],e=abs(Y(end)-Y(y)),k=max(0,abs(x)-STEP[0]/2),l=[p(-e-.030,sag(k,end-f*.030)-.0062),p(-e-.012,sag(k,end-f*.012)-.0058),p(-e+.001,sag(k,end)-.0050),p(-.012,top+.0030),p(.010,top+.0028),p(.0195,top+.0005),p(.0236,top-.006),p(.0240,top-.020),p(.0232,top-.030),p(.0180,top-.0362),p(.006,top-.0370),p(-.016,top-.0372)];strap(S,'band',l,[1,0,0],STEP[0]*.955,.0026,{r:.0012})}});
  // the seat between the rails: one cloth, a little hollow, and lower where it comes to the yokes
  S.body(()=>{const N=31,M=17,x=(j,y)=>(j/(M-1)*2-1)*rail(1,y)[0],top=(i,j)=>{const y=mix(BELTS[0],BELTS[1],i/(N-1)),X=x(j,y);return[[X,Y(y),sag(X,y)],.5+X/SEAT,i/(N-1)]};S.sheet('seat',N,2*M-1,(i,j)=>{if(j<M)return top(i,j);const[p,u,v]=top(i,2*M-2-j),e=i===0||i===N-1||j===2*M-2?0:.0030;return[[p[0],p[1],p[2]-e],u,v]})});
  strands(S,'rein',s=>({o:rail(s,KNOT+L/2),d:along(s),r:RAIL}));S.on('deck');
  // snow that stays where nothing rubs it off: against the struts from both sides, and on the runners in the bow
  let c=40;for(const s of[-1,1]){const on=y=>{const w=way.reduce((a,b)=>abs(b[0]-y)<abs(a[0]-y)?b:a),q=core(w),h=high(w[3])/2;return{p:add(o_(s,q[0],q[1],drop),mul([-s*sin(LEAN)*cos(w[2]),-sin(w[2]),cos(w[2])*cos(LEAN)],h-.0004)),d:[0,cos(w[2]),sin(w[2])],up:nrm([-s*sin(LEAN),-sin(w[2]),cos(w[2])])}},lies=(y,l,w,h)=>{c++;const q=on(y),k=.75+.5*noise(c*3.7,s+2);q.p[1]+=y-(q.p[1]+L/2);heap(S,q.p,q.d,q.up,l.map(x=>x*k),w,h*(.7+.5*noise(c*1.9,7)),c*13.1)};
    for(const y of YOKES){lies(y-.056,[.050,.012],.026,.0085);lies(y-.006,[.010,.075],.027,.0115)}lies(.90,[.06,.05],.024,.0045)}
  return S.done()};
const sign_=x=>x<0?-1:1,o_=(s,y,z,drop)=>[s*out(z),Y(y),Z(z*cos(LEAN))+drop];
// how high the seat is at a place of it: as high as the top of the rails at its edges, hollow between them, more so at its two ends, where the long belts go down to the yokes
function sag(x,y){const r=rail(1,y),t=min(1,abs(x/r[0])),e=1-sst(0,.085,min(y-BELTS[0],BELTS[1]-y));return r[2]+RAIL+.0026-(.0125+.0095*e)*(1-t**2.6)}
let once=null,wet=null;
// painting takes most of a second, so what was painted stays for half a minute: whoever rides along asks for his in those moments
const painted=s=>{if(wet?.s!==s){wet={s,l:once.m.paint(s)};const mine=wet;setTimeout(()=>{if(wet===mine)wet=null},3e4).unref?.()}return wet.l};
// tint: whose it is, 0 the first rider's (COATS)
export const shape=(tint=0)=>{once??=built();const i=tint%TINTS;return{...once,m:{...once.m,paint:i?s=>coated(painted(s),i,s):painted}}};
