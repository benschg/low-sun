// The yellow post bus: a short one for the mountains, 8.4 m long, of no real make, as they drove in the eighties and nineties. y forward, x right, z up, wheels on z = 0.
// Its shell is laid as closed outlines, one above the other from the sill to the ridge of the roof, so that nose, corners, flanks and tail are one skin.
// what each vertex belongs to (first shader value): 50 shell, 51 wheel, 52 bumpers, 53 black: floor, wheel wells, wipers, mirrors, flaps, 54 bright metal: gutters, lamp rings, exhaust, 55 painted parts on the roof, 56 glass of the mirrors, 57 tail lamps, 58 wheel nuts, 59 lamps on the corners of the roof
import {mix,sst,clamp} from './world.js';
import {KINDS} from './kinds.js';
import {Mesh,skin,bar,box,sheet} from './bodywork.js';
const {abs,cos,sin,min,max,PI,sqrt,pow,hypot}=Math;
const K=KINDS[5],[REAR,FRONT,RT,TRACK]=K.wheels,OPEN=RT+.046;
// the outlines: height, half width, nose, tail, how deep and how wide the corners are rounded in front, behind, and how far the panes of the windscreen are bent back at the middle
const LEVELS=[[.30,1.122,4.09,-4.105,.24,.14,0],[.325,1.134,4.10,-4.115,.24,.14,0],[.38,1.148,4.115,-4.125,.24,.14,0],[.50,1.157,4.13,-4.135,.24,.14,0],[.75,1.162,4.14,-4.14,.24,.14,0],[1.0,1.162,4.14,-4.14,.24,.14,0],[1.22,1.159,4.136,-4.137,.24,.14,0],[1.325,1.156,4.13,-4.13,.24,.14,.1],
  [1.345,1.155,4.122,-4.129,.24,.14,1],[1.40,1.152,4.108,-4.125,.24,.14,1],[1.7,1.139,4.066,-4.108,.24,.14,1],[2.0,1.126,4.026,-4.090,.24,.14,1],[2.3,1.113,3.986,-4.070,.24,.14,1],[2.445,1.106,3.967,-4.058,.24,.14,1],[2.462,1.105,3.972,-4.056,.24,.14,.5],[2.478,1.104,3.998,-4.055,.24,.14,.1],[2.50,1.103,4.012,-4.053,.24,.14,0],[2.53,1.101,4.013,-4.050,.24,.14,0],
  [2.62,1.094,3.999,-4.038,.24,.15,0],[2.70,1.080,3.984,-4.015,.24,.17,0],[2.76,1.060,3.965,-3.985,.25,.20,0],[2.81,1.032,3.935,-3.945,.26,.23,0],[2.85,.996,3.890,-3.895,.28,.26,0],[2.88,.950,3.825,-3.835,.30,.29,0],[2.905,.885,3.73,-3.75,.32,.32,0],[2.925,.79,3.59,-3.62,.32,.32,0],[2.942,.62,3.35,-3.40,.30,.30,0],[2.955,.36,3.0,-3.05,.2,.2,0],[2.960,0,2.65,-2.7,0,0,0]];
// a row of the shell: once round, from the middle of the tail over the right side
const outline=([z,a,yf,yr,cf,cr,v])=>{const H=[],rx=min(cf*.92,a*.6),qx=min(cr,a*.6),bow=x=>.030*pow(x/1.1,2)*(1-v)+v*.052*x;
  for(const t of[0,.25,.5,.75])H.push([t*(a-qx),yr+.022*t*t]);
  for(let i=0;i<=8;i++){const u=i/8*PI/2;H.push([a-qx+sin(u)*qx,yr+.022+cr*(1-cos(u))])}
  const y0=yr+.022+cr,e=bow(a-rx),y1=yf-e-cf;for(const t of[.08,.2,.35,.5,.65,.8,.92])H.push([a,mix(y0,y1,t)]);
  for(let i=0;i<=10;i++){const u=i/10*PI/2;H.push([a-rx+cos(u)*rx,yf-e-cf+sin(u)*cf])}
  for(const t of[.8,.6,.4,.2,.02])H.push([t*(a-rx),yf-bow(t*(a-rx))]);
  const R=[...H,[0,yf],...H.slice(1).reverse().map(([x,y])=>[-x,y]),[0,yr]];return R.map(([x,y])=>[x,y,z])};
const level=z=>{let i=1;while(i<LEVELS.length-1&&LEVELS[i][0]<z||i<1)i++;const a=LEVELS[i-1],b=LEVELS[i],t=clamp((z-a[0])/(b[0]-a[0]),0,1);return a.map((q,j)=>mix(q,b[j],t))};
// how far out the flank stands, and where the nose stands
const side=z=>level(z)[1],nose=(x,z)=>{const[,a,yf,,,,v]=level(z);x=abs(x);return yf-(.030*pow(x/1.1,2)*(1-v)+v*.052*x)};
// a bar of some section bent round the nose or the tail, a little off the shell. it begins and ends inside it
const round=(m,z,end,front,sec,k)=>{let R=outline(level(z)).filter(p=>front?p[1]>end:p[1]<end);if(!front){const i=R.findIndex(p=>p[0]<0);R=[...R.slice(i),...R.slice(1,i)]}
  // the first and the last point stand exactly at the end
  const n=R.length;R=[[R[0][0],end,z],...R,[R[n-1][0],end,z]];
  skin(m,R.map(([x,y],i)=>{const a=R[max(0,i-1)],b=R[min(R.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1]],l=hypot(...d)||1;let nx=d[1]/l,ny=-d[0]/l;if(nx*x+ny*y<0){nx=-nx;ny=-ny}const shut=i===0||i===R.length-1;return sec.map(([o,h])=>[x+nx*(shut?-.02:o),y+ny*(shut?-.02:o),h])}),k)};
export function postbus(){const m=new Mesh();
  skin(m,LEVELS.map(outline),50);
  // the floor, and dark wells round the wheels, so that nobody sees through the arches into an empty hull
  // it follows the shell and leaves room for the wheels. nothing of the shell may be rolled in under it: that would show in the openings, where the shell is cut away
  {const E=[REAR-OPEN,REAR+OPEN,FRONT-OPEN,FRONT+OPEN],in_=y=>(y>E[0]&&y<E[1])||(y>E[2]&&y<E[3]),L=outline(level(.33)),P=L.slice(0,(L.length+1)/2).filter(p=>!in_(p[1])).map(p=>[max(0,p[0]-.006),p[1]]),W=P.reduce((a,p)=>max(a,p[0]),0);
    for(const[i,y]of E.entries())for(const w of i%2?[.73,W]:[W,.73])P.push([w,y+(w===W?0:i%2?-1e-4:1e-4)]);P.sort((a,b)=>a[1]-b[1]);skin(m,P.map(([x,y])=>[[-x,y,.33],[x,y,.33]]),53,[0,0,-1])}
  for(const y0 of[FRONT,REAR])for(const s of[-1,1]){const R=[];for(let i=0;i<=18;i++){const a=mix(-.16,PI+.16,i/18),c=cos(a)*(OPEN+.035),h=RT+sin(a)*(OPEN+.035);R.push([[s*1.13,y0+c,h],[s*.72,y0+c,h]])}skin(m,R,53,[0,0,-1]);
    // its inner wall is seen past the tyre
    const w=R.map(r=>r[1]);skin(m,[w,w.map(()=>[s*.72,y0,RT])],53,[s,0,0]);
    // the lip round the opening, rolled in at its edge. the opening is cut level at the top, .402 above the axle (fsCar in shaders.js), as on many a bus
    const L=[];for(let i=0;i<=44;i++){const a=mix(-.22,PI+.22,i/44);L.push([[OPEN-.004,-.030],[OPEN-.004,.006],[OPEN+.004,.014],[OPEN+.020,.014],[OPEN+.034,.006],[OPEN+.040,-.003]].map(([r,o])=>{const q=pow(pow(r,-16)+pow((.402+r-OPEN)/max(.01,sin(a)),-16),-1/16),z=RT+sin(a)*q;return[s*(side(max(z,.31))+o),y0+cos(a)*q,z]}))}skin(m,L,50,[s,0,0]);
    // flaps behind the wheels
    box(m,[s*.98,y0-.60,.30],[.13,.006,.13],53,.06)}
  for(const y of[FRONT,REAR])bar(m,[[-.86,y,RT],[-.3,y,RT-.02],[.3,y,RT-.02],[.86,y,RT]],.05,53,8);
  // ---------- wheels: the front ones bulge outward, the rear ones are dished and stand in pairs
  const tyre=[[.262,.098],[.275,.108],[.30,.113],[.36,.116],[.395,.108],[.412,.094],[.42,.074],[.42,-.074],[.412,-.094],[.36,-.112],[.262,-.10]];
  const profF=[[.004,.112],[.045,.111],[.062,.104],[.066,.070],[.082,.062],[.150,.058],[.168,.044],[.205,.020],[.222,.022],[.232,.060],[.240,.092],[.252,.104],[.262,.100]],profR=[[.004,.080],[.066,.079],[.082,.070],[.086,-.030],[.100,-.046],[.150,-.048],[.172,-.040],[.205,-.034],[.222,-.020],[.232,.050],[.240,.090],[.252,.104],[.262,.100]];
  for(const[y,p]of[[FRONT,profF],[REAR,profR]])for(const s of[-1,1]){const ring=(q,dx)=>{const R=[];for(let i=0;i<=48;i++){const a=i/48*2*PI*s;R.push(q.map(([d,x])=>[s*(TRACK+x+dx),y+cos(a)*d,RT+sin(a)*d]))}skin(m,R,51)};
    ring(p,0);ring(tyre,0);if(y===REAR)ring(tyre,-.25);
    // ten nuts
    const x0=y===FRONT?.055:-.050;for(let i=0;i<10;i++){const a=(i+.5)/10*2*PI,cy=y+cos(a)*.122,cz=RT+sin(a)*.122;bar(m,[[s*(TRACK+x0),cy,cz],[s*(TRACK+x0+.026),cy,cz]],.0135,58,6)}}
  // ---------- bumpers
  round(m,.50,3.83,true,[[-.03,.335],[.012,.332],[.034,.345],[.046,.375],[.050,.45],[.050,.55],[.044,.605],[.028,.635],[.004,.645],[-.03,.642]],52);
  round(m,.56,-3.82,false,[[-.03,.425],[.012,.422],[.036,.435],[.046,.465],[.050,.52],[.050,.60],[.044,.645],[.028,.672],[.004,.682],[-.03,.68]],52);
  // ---------- gutters over the windows, and one over each door
  for(const s of[-1,1]){bar(m,Array.from({length:14},(_,i)=>{const y=mix(-3.86,3.70,i/13);return[s*(side(2.545)+.004),y,2.545]}),.011,54,6);
    // mirrors: an arm that reaches forward from the corner over the windscreen, a big glass and a small round one below it
    const X=s*1.275,Y=4.17;bar(m,[[s*1.02,3.93,2.50],[s*1.07,4.03,2.515],[s*1.16,4.13,2.51],[s*1.245,Y,2.485],[X,Y,2.43],[X,Y,2.30],[X,Y,1.62]],.0125,53,8);bar(m,[[s*1.06,3.96,2.33],[s*1.15,4.08,2.33],[X,Y,2.32]],.009,53,6);
    const cup=(z,h,w,d)=>{const ring=(q,y)=>{const r=[],c=.042;for(let j=0;j<4;j++)for(let i=0;i<=6;i++){const a=(j+i/6)*PI/2,cx=j===0||j===3?1:-1,cz=j<2?1:-1;r.push([X+s*.012+cx*(w-c)+cos(a)*(c-q),y,z+cz*(h-c)+sin(a)*(c-q)])}r.push(r[0]);return r};
      // a flat back that rolls over into its sides, and the glass let in at the rear
      const R=[];for(let i=0;i<=6;i++){const a=i/6*PI/2;R.push(ring(.036*(1-sin(a)),Y+.020+d-.036*(1-cos(a))))}R.push(ring(0,Y+.012),ring(.006,Y+.008));skin(m,R,53);
      const mid=y=>ring(0,y).map(()=>[X+s*.012,y,z]);skin(m,[R[0],mid(Y+.020+d)],53,[0,1,0]);skin(m,[ring(.006,Y+.008),ring(.014,Y+.012)],53,[0,-1,0]);skin(m,[ring(.014,Y+.012),mid(Y+.012)],56,[0,-1,0])};
    cup(2.06,.20,.098,.070);cup(1.735,.085,.092,.060);
    // the wiper: a pivot under the windscreen, an arm in two rods and a long blade
    const g=(x,z,o)=>[x,nose(x,z)+o,z],px=s*.20;bar(m,[g(px,1.300,-.01),g(px,1.300,.040)],.024,53,10);
    bar(m,[g(px,1.300,.032),g(px+s*.20,1.40,.040),g(px+s*.40,1.475,.034)],.0085,53,6);bar(m,[g(px+s*.03,1.275,.026),g(px+s*.23,1.375,.034),g(px+s*.40,1.45,.030)],.006,53,5);
    bar(m,[g(px-s*.10,1.425,.018),g(px+s*.10,1.443,.020),g(px+s*.40,1.468,.020),g(px+s*.68,1.488,.018)],.010,53,5);
    // rings round the lamps
    for(const x of[.835,.625]){const R=[];for(let i=0;i<=32;i++){const a=i/32*2*PI;R.push([[.078,-.012],[.081,.006],[.086,.013],[.092,.010],[.096,-.006]].map(([r,o])=>{const u=s*x+cos(a)*r;return[u,nose(u,.83)+o,.83+sin(a)*r]}))}skin(m,R,54,[0,1,0])}
    // tail lamps, tall and a little proud of the metal
    {const R=[],pw=v=>Math.sign(v)*pow(abs(v),.30),yy=x=>-4.140+.022*pow(abs(x)/1.02,2);for(const[k,o]of[[1.04,.004],[1.04,-.012],[1.0,-.022],[.94,-.026],[0,-.028]]){const r=[];for(let j=0;j<=32;j++){const a=j/32*2*PI,x=s*.930+.078*k*pw(cos(a));r.push([x,yy(x)+o,1.02+.265*(k>1?1.012:k)*pw(sin(a))])}R.push(r)}skin(m,R,57,[0,-1,0])}
    // small lamps high on the corners, white in front and red behind
    for(const[y,x]of[[nose(.66,2.80)+.002,.60],[-3.936,.60]]){const L=y>0?1:-1;bar(m,[[s*x,y,2.80],[s*(x+.13),y-.012*L,2.80]],.024,59,10)}
    }
  // rubber where the leaves of the doors meet
  for(const y of[3.37,.55])box(m,[side(1.45)+.004,y,1.45],[.010,.013,1.03],53,0);
  // ---------- on the roof: a hatch, a long low box for air, an aerial
  const lid=(y0,y1,w,h,k,r)=>{const R=[],P=[[1.0,0],[.995,.55],[.975,.86],[.93,1],[.5,1.04],[0,1.05]];const ys=[[y0,0],[y0+r*.12,.5],[y0+r*.45,.86],[y0+r,1],[mix(y0,y1,.5),1.02],[y1-r,1],[y1-r*.45,.86],[y1-r*.12,.5],[y1,0]];for(const[y,q]of ys){const a=P.map(([x,z])=>[x*w,z]),n=w*(.86+.14*min(1,q)),b=[...a.map(([x,z])=>[-x*n/w,z]),...a.slice(0,-1).reverse().map(([x,z])=>[x*n/w,z])];R.push(b.map(([x,z])=>[x,y,2.925+.030*(1-pow(x/.8,2))+z*q*h]))}skin(m,R,k,[0,0,1])};
  lid(.95,1.75,.36,.052,55,.05);lid(-3.10,-.95,.50,.090,55,.26);
  bar(m,[[.55,2.75,2.93],[.55,2.70,3.05],[.55,2.60,3.30]],.004,53,5);
  // ---------- the exhaust under the tail
  bar(m,[[-.62,-3.6,.36],[-.62,-4.0,.345],[-.62,-4.17,.340]],.036,54,14);{const R=[];for(let i=0;i<=14;i++){const a=i/14*2*PI;R.push([[.030,-4.1715],[.0,-4.1715]].map(([r,y])=>[-.62+cos(a)*r,y,.340+sin(a)*r]))}skin(m,R,53,[0,-1,0])}
  return m.done()}
// letters of five by seven dots for the box over the windscreen
const FONT={K:'10001 10010 10100 11000 10100 10010 10001',U:'01010 00000 10001 10001 10001 10001 01110',B:'11110 10001 10001 11110 10001 10001 11110',L:'10000 10000 10000 10000 10000 10000 11111',I:'01110 00100 00100 00100 00100 00100 01110',S:'01111 10000 10000 01110 00001 00001 11110',P:'11110 10001 10001 11110 10000 10000 10000',A:'01110 10001 10001 11111 10001 10001 10001',N:'10001 11001 10101 10011 10001 10001 10001',Y:'10001 10001 01010 00100 00100 00100 00100'};
Object.assign(FONT,{C:'01110 10001 10000 10000 10000 10001 01110',H:'10001 10001 10001 11111 10001 10001 10001',E:'11111 10000 10000 11110 10000 10000 11111',R:'11110 10001 10001 11110 10100 10010 10001',G:'01110 10001 10000 10111 10001 10001 01110',F:'11111 10000 10000 11110 10000 10000 10000',D:'11110 10001 10001 10001 10001 10001 11110',T:'11111 00100 00100 00100 00100 00100 00100',Ü:FONT.U,Ö:'01010 00000 01110 10001 10001 10001 01110',O:'01110 10001 10001 10001 10001 10001 01110',U:'10001 10001 10001 10001 10001 10001 01110',' ':'00000 00000 00000 00000 00000 00000 00000'});
// where the buses of a road go: down to the first place, up to the second (BUS in its run file). nine letters at most
const word=w=>[...w].map(c=>{const b=FONT[c].replaceAll(' ','').split(''),n=o=>b.slice(o,o+32).reduce((s,q,i)=>s+(q==='1'?2**i:0),0);return`vec2u(${n(0)}u,${n(32)}u)`});
export const sign=([a,b]=['KÜBLIS','PANY'])=>`const PBN=vec2i(${a.length},${b.length});const PBG=array<vec2u,${a.length+b.length}>(${[...word(a),...word(b)]});`;
export const POSTBUS=/*wgsl*/`
${sign()}
// the name of the place in amber dots. p: columns and rows from the upper left. ed: how large a dot of the picture is, in the same measure
fn postbusT(two:bool,p:vec2f,ed:f32)->f32{let n=select(PBN.x,PBN.y,two);let c=floor(p.x/6.);if(c<0.||c>=f32(n)||p.y<0.||p.y>=7.){return 0.;}let q=floor(vec2f(p.x-c*6.,p.y));if(q.x>4.){return 0.;}
 let g=PBG[i32(c)+select(0,PBN.x,two)];let k=u32(q.y)*5u+u32(q.x);let on_=select((g.x>>(k&31u))&1u,(g.y>>(k&31u))&1u,k>31u);return f32(on_)*mix(1.-smoothstep(.40-ed,.40+ed,length(fract(p)-.5)),.55,smoothstep(.3,.9,ed));}
// an emblem of its own: a small post horn, coiled once, with its bell to the front
fn postbusH(p:vec2f,e:f32)->f32{let r=abs(length(p-vec2f(0.,.012))-.056)-.0095;let t=bx(p,vec2f(.0,-.044),vec2f(.125,.0085),.004);let b=max(max(abs(p.y+.044)-.010-sq(sat((p.x-.085)/.080))*.046,p.x-.165),.085-p.x);let m=bx(p,vec2f(-.130,-.044),vec2f(.007,.017),.004);return 1.-smoothstep(-e,e,min(min(r,t),min(b,m)));}
// a head lamp: clear, ribbed glass over a hollow mirror with the bulb in its middle. q: from its middle, a: how large
fn postbusL(ci:i32,r:vec3f,q:vec2f,a:f32,D0:vec3f,e:f32,on_:f32)->Look{var k=plain_(vec3f(.012),.06,1.);k.f0=vec3f(.05);let W0=vec4f(0.,0.,0.,F.carA[ci].w);let l=length(q)/a;let sl=D0.xz/max(-D0.y,.15);let near=1.-smoothstep(.002,.008,e);let p=q+sl*.05*(1.-l*l)+vec2f(sin(q.x*430.)*.0035*near,0.);
 let n2=normalize(vec3f(p.x*-7.5,1.,-p.y*7.5));let rr=reflect(D0,n2);let s2=mirror(ci,r,rr,normalize(carW(W0,F.carC[ci].w,rr)),.12);let l2=length(p);let cap=1.-smoothstep(.013-e,.013+e,l2);let rib=1.-.38*near*ln(abs(fract(q.x/.0125)-.5)-.5,.12,.10);
 k.emi=s2/max(F.sunE.g,.01)*.80*mix(vec3f(1.,.98,.94),vec3f(.35),cap)*rib*mix(.45,1.,smoothstep(1.,.82,l))+vec3f(1.,.84,.60)*(5.5*exp(-l2*l2*5200.)+.42*exp(-l2*l2*700.)+.05)*pow(sat(-D0.y),5.)*.15*on_;k.n=vec3f(q.x,0.,q.y)/a*.34;return k;}
// who sits behind a side window: backs of seats and a few travellers as dark shapes, 45 cm behind the glass, so that they pass behind the pillars as the bus goes by. xyz: colour, w: how much of the dot
fn postbusP(who:i32,r:vec3f,D0:vec3f,e:f32)->vec4f{let sx=sign(r.x);let t=.42/max(-D0.x*sx,.12);let y=r.y+D0.y*t;let z=r.z+D0.z*t;if(y>2.45||y<-3.85){return vec4f(0.);}let c=floor(y/.78);let u=y-(c+.5)*.78;let w=e*1.2+.004;
 if((sx>0.)&&(c==0.||c==1.)&&y<1.3){return vec4f(0.);} // the room by the middle door is free
 let h=h21(vec2f(c*7.+f32(who)*3.+31.,sx*5.+11.));let back=bx(vec2f(u+.17+(z-1.6)*.16,z),vec2f(0.,1.50),vec2f(.042,.375),.035);var m=1.-smoothstep(-w,w,back);var col=mix(vec3f(.050,.022,.012),vec3f(.030),step(1.80,z));
 if(h>.42){let hz=1.99+.09*fract(h*13.);let hd=min((length(vec2f((u-.004)/.088,(z-hz)/.116))-1.)*.09,bx(vec2f(u-.090,z),vec2f(0.,hz-.020),vec2f(.010,.012),.009));let nk=bx(vec2f(u+.022,z),vec2f(0.,hz-.12),vec2f(.050,.07),.02);let bd=bx(vec2f(u+.035+(z-hz+.45)*.12,z),vec2f(0.,hz-.50),vec2f(.125,.350),.115);let hp=1.-smoothstep(-w,w,min(hd,nk));let bp=1.-smoothstep(-w,w,bd);
  let cl=mix(vec3f(.030,.035,.050),vec3f(.075,.030,.022),fract(h*29.))*(.6+fract(h*41.));let hair=smoothstep(.0,.02,z-hz-.035+u*-.5)+smoothstep(.01,-.02,u);col=mix(col,cl,bp);col=mix(col,mix(vec3f(.070,.042,.028),vec3f(.026,.018,.012)*(1.+3.*step(.8,fract(h*53.))),sat(hair)),hp*smoothstep(-.135,-.10,z-hz));m=max(m,max(hp,bp));}
 return vec4f(col*.32,m*smoothstep(.10,.30,-D0.x*sx));}
fn postbusC(ci:i32,kd:i32,r:vec3f,rn:vec3f,e:f32,paint:vec3f,stp:f32,D0:vec3f,wd:f32)->Look{let yw=select(${REAR.toFixed(2)},${FRONT.toFixed(2)},r.y>0.);let ax=abs(r.x);
 // which bus it is. ci is only its place among the cars that are drawn just now and changes on the way, so the name on its front and who sits in it hang on its paint: there are two yellows in PAINTS (kinds.js), as good as the same
 let who=select(0,1,paint.r<.836);
 if(kd==51){if(wd>.262){return tyre_(ci,r,wd,e,yw,.42,.98,.09);}
  // painted steel, with eight holes for the hand which run together when it rolls, brake dust and a greasy hub
  var k=plain_(vec3f(.30,.295,.28),.42,.35);let q=vec2f(r.y-yw,r.z-.42);let an=atan2(q.y,q.x);let du=fb2(vec2f(an*3.,wd*30.)+f32(who));let ho=length(vec2f((fract(an*1.27324)-.5)*wd*.7854,wd-.190))-.0195;let hole=mix(.40*exp(-sq((wd-.190)/.02)),1.-smoothstep(-e,e,ho),still_(ci));
  k.alb=mix(k.alb,vec3f(.15,.115,.080),.25+.55*du);k.alb*=1.-.95*hole;k.coat*=1.-hole;k.occ=mix(1.,.15,hole)*mix(.55,1.,smoothstep(.0,.09,abs(r.x)-.93))*mix(1.,.6,exp(-sq((wd-.226)/.010)));if(wd<.083){k.alb=vec3f(.045,.042,.038)*(.6+.8*du);k.f0=vec3f(.12);k.rg=.45;k.alb*=1.-.6*ln(wd-.052,.003,e);}
  k.alb*=1.-.55*ln(wd-.238,.003,e);return k;}
 if(kd==58){var k=chrome_(.35);k.f0*=.6;k.alb=vec3f(.06,.045,.035);return k;}
 if(kd==53){var k=black_();k.rg=.75;k.f0=vec3f(.025);if(r.z<.95){k.rg=.95;k.f0=vec3f(.004);k.alb=vec3f(.0050,.0045,.0040);k.occ=.35;}if((abs(r.y-yw+.60)<.05)&&(r.z<.44)){k.alb=mix(vec3f(.010),DIRT*.5,.4*fb2(r.xz*14.));k.occ=.6;}if((r.z>.40)&&(ax>1.12)&&(ax<1.2)&&(wd>.6)){k=black_();}return k;}
 if(kd==54){var k=chrome_(.22+.15*vn2(r.yz*40.));if(r.y<-3.5&&r.z<.5){k.f0*=.45;k.alb=vec3f(.07,.045,.03);k.rg=.5;}else if(r.z>2.4){k.f0=vec3f(.04);k.alb=paint*.55;k.rg=.5;}return k;}
 if(kd==56){var k=chrome_(.03);k.f0=vec3f(.72);return k;}
 if(kd==59){var k=plain_(select(vec3f(.40,.012,.008),vec3f(.62,.60,.55),r.y>0.),.15,1.);k.emi=select(vec3f(1.,.04,.012)*(.02+.10*stp),vec3f(.03),r.y>0.);return k;}
 if(kd==55){var k=plain_(paint*.80,.45,.6);let d=.30*fb2(r.xy*vec2f(9.,2.))+.25*smoothstep(2.96,2.93,r.z);k.alb=mix(k.alb,DIRT,d);k.coat*=1.-d;
  if(r.y<0.){let sl=ln(fract(r.y/.05)-.5,.22,e*20.)*step(abs(abs(r.y+2.02)-.45),.30)*step(ax,.36);k.alb*=1.-.85*sl;k.occ*=1.-.7*sl;k.coat*=1.-sl;}else{let g=abs(bx(r.xy,vec2f(0.,1.35),vec2f(.29,.33),.04));k.alb*=1.-.6*ln(g,.006,e);}return k;}
 let side=smoothstep(.45,.65,abs(rn.x));let dirt=dirt_(ci,r,side,wd,yw,1.05);
 if(kd==57){ // the tail lamps: amber on top, then red, red that brakes, and white at the foot
  let v=(r.z-.755)/.53;let c=floor(v*4.);let fz=fract(v*4.);let near=1.-smoothstep(.002,.007,e);let sl=D0.xz/max(D0.y,.2);let q=vec2f(ax-.930,(fz-.5)*.1325);let q2=q+vec2f(sl.x*sign(r.x),sl.y)*.035;let g=abs(fract(q/vec2f(.0150,.0132))-.5)*2.;let rb=1.-near*.50*max(sq(g.x*g.x),sq(g.y*g.y));let bowl=mix(.35,1.,smoothstep(.085,.02,length(q2)));let l2=dot(q2,q2);
  var k=plain_(vec3f(.27,.008,.005),.10,.6);if(c>2.5){k.alb=vec3f(.46,.14,.008);}else if(c<.5){k.alb=vec3f(.44,.43,.41);}k.alb*=bowl*rb;k.f0=vec3f(.05);k.n=vec3f(sign(r.x)*q.x*2.,0.,q.y*2.6);let br=select(0.,1.,c==1.);let tl=select(0.,1.,c==2.);
  k.emi=vec3f(1.,.04,.012)*rb*((br+tl)*.014*bowl+stp*(br+.35*tl)*(.06*bowl+.55*exp(-l2/.0011)))+vec3f(1.,.30,.12)*br*stp*.7*exp(-l2/.0002);let dv=max(ln(abs(fz-.5)-.5,.028,e*7.5),1.-smoothstep(.0045-e,.0045+e,-bx(vec2f(ax,r.z),vec2f(.930,1.02),vec2f(.078,.265),.02)));k.alb=mix(k.alb,vec3f(.012),dv);k.emi*=1.-dv;return k;}
 var k=plain_(paint,.36,1.);k.alb=mix(k.alb,DIRT,dirt*.60);k.rg=mix(.36,.78,dirt);k.coat=.86*(1.-.8*dirt);
 if(kd==52){let up=select(.605,.565,r.y>0.);let st=ln(r.z-up+.018,.026,e);k.alb=mix(k.alb,vec3f(.017),st);k.rg=mix(k.rg,.65,st);k.coat*=1.-.95*st;k.n=vec3f(0.,0.,.5*(exp(-sq((r.z-up-.008)/.006))-exp(-sq((r.z-up+.044)/.006))));
  if(r.y>3.9){if(ax<.155){let pq=bx(vec2f(r.x,r.z),vec2f(0.,.455),vec2f(.140,.041),.006);if(pq<0.){k=plain_(plateC(ci,vec2f(.128-r.x,.486-r.z),e),.45,.25);}k.alb*=1.-.8*ln(pq,.004,e);}
   // fog lamps let into the bumper, and slots for air between them
   let fo=bx(vec2f(ax,r.z),vec2f(.70,.445),vec2f(.095,.048),.02);if(fo<0.){let rib=.75+.35*sin(r.x*420.)*(1.-smoothstep(.002,.008,e));k=plain_(vec3f(.34,.30,.18)*rib,.10,1.);k.emi=vec3f(.05,.048,.035)*rib;}k.alb*=1.-.9*ln(fo,.009,e);k.coat*=1.-.9*ln(fo,.009,e);
   let ai=bx(vec2f(ax,r.z),vec2f(.375,.445),vec2f(.165,.040),.02);let ap=1.-smoothstep(-e,e,ai);k.alb=mix(k.alb,vec3f(.008)+.03*ln(fract((r.z-.40)/.027)-.5,.18,e*37.),ap);k.coat*=1.-ap;k.occ*=1.-.5*ap;}
  return k;}
 // ---------- the shell
 // rain draws the dust down from the windows in streaks, and years in the sun take the shine
 {let st=smoothstep(.42,.80,fb2(vec2f(r.y*13.+r.x*7.,r.z*1.1)+f32(who)))*smoothstep(1.46,1.38,r.z)*smoothstep(.35,1.2,r.z);let big=fb2(r.yz*vec2f(.9,1.7)+f32(who)*5.);let s_=max(side,step(.5,abs(rn.y)));k.alb=mix(k.alb,vec3f(.30,.21,.08),st*.30*s_);k.alb*=mix(.86,1.06,big);k.rg+=.14*big+.12*st;k.coat*=1.-.30*st*s_-.18*big;}
 var gap=0.;var g=9.;let W=r.yz;var blk=0.;var rim=0.;let wave=vec2f(r.y*2.1+f32(who)*3.,r.z*4.7);
 if(side>.5){let rt=r.x>0.;
  // sheet metal: every panel between two posts bulges a little on its own, and none is quite flat
  let pf=fract((r.y+3.20)/1.5)-.5;k.n=vec3f(0.,.010*sin(wave.x*2.7+wave.y*.8)+.028*pf*step(r.z,1.40)*step(abs(r.y),3.8),.012*sin(wave.y*1.6-wave.x*1.9)+(r.z-.95)*.42*smoothstep(1.46,1.26,r.z))*side;
  // the windows
  let c=-2.45+1.5*clamp(round((r.y+2.45)/1.5),0.,3.);var dc=99.;if(rt){dc=select(.55,3.37,r.y>2.);}let dh=select(.62,.45,r.y>2.);
  if(!(rt&&(abs(r.y-.55)<.75))){g=bx(W,vec2f(c,1.945),vec2f(.675,.505),.10);
   // the upper panes slide: a rail, and two frames that overlap in the middle
   let fr=max(ln(r.z-2.165,.012,e),ln(r.y-c,.013,e)*step(2.165,r.z))*step(g,0.);rim=fr;}
  if(!rt){g=min(g,bx(W,vec2f(3.29,1.895),vec2f(.43,.555),.10));rim=max(rim,ln(r.y-3.30,.011,e)*step(bx(W,vec2f(3.29,1.895),vec2f(.43,.555),.10),0.));}
  g=min(g,bx(W,vec2f(-3.56,1.945),vec2f(.325,.505),.10));
  // panel gaps: luggage hatches between the axles, the engine's behind, seams over the posts
  if(r.z<1.13){var hb=9.;if(rt){hb=min(bx(W,vec2f(-.90,.725),vec2f(.70,.335),.03),bx(W,vec2f(1.52,.725),vec2f(.25,.335),.03));}else{let hc=-1.03+1.13*clamp(round((r.y+1.03)/1.13),0.,2.);hb=min(bx(W,vec2f(hc,.725),vec2f(.545,.335),.03),bx(W,vec2f(3.33,.745),vec2f(.42,.315),.03));}
   hb=min(hb,bx(W,vec2f(-3.38,.745),vec2f(.56,.335),.03));gap=ln(hb,.0036,e);k.occ*=1.-.30*exp(-sq(hb/.012));k.n.z+=.25*exp(-sq((abs(hb)-.007)/.003))*sign(hb)*(1.-smoothstep(.0015,.006,e))*sign(r.z-.7);
   // locks in the lower corners, louvres over the engine
   let hx=select(select(-1.03+1.13*clamp(round((r.y+1.03)/1.13),0.,2.),-.90,rt),-3.38,r.y<-2.5);let lk=length(vec2f(abs(abs(r.y-hx)-.38),r.z-.985))-.016;if((r.y<1.9)&&!(rt&&(r.y>-.1))){k.alb=mix(k.alb,vec3f(.03),1.-smoothstep(-e,e,lk));k.f0=mix(k.f0,vec3f(.35),1.-smoothstep(-e,e,lk+.005));}
   let lv=bx(W,vec2f(-3.38,.855),vec2f(.42,.105),.02);if(lv<0.){let s=fract((r.z-.75)/.035);let d=1.-smoothstep(.30-e*28.,.30+e*28.,s);k.alb*=1.-.88*d;k.occ*=1.-.7*d;k.coat*=1.-d;k.n.z+=.5*(s-.6);}}
  let sm=abs(fract((r.y+3.20)/1.5+.5)-.5)*1.5;gap=max(gap,ln(sm,.0022,e)*step(1.13,r.z)*step(r.z,1.40)*.75);gap=max(gap,ln(r.z-1.13,.0022,e)*.6*step(abs(r.y),3.85));
  // the thin red line under the windows, and the horn
  let cl=ln(r.z-1.245,.017,e)*step(abs(r.y),3.93);k.alb=mix(k.alb,vec3f(.46,.018,.012),cl*(1.-.4*dirt));k.coat*=1.-.45*cl;
  k.alb=mix(k.alb,vec3f(.014),postbusH(vec2f(r.y+1.05,r.z-.80)*.62,e*.62));
  // small amber lamps along the sill, a turn light behind the front wheel arch
  let am=min(bx(vec2f(abs(r.y+.1),r.z),vec2f(1.42,.354),vec2f(.045,.015),.006),bx(W,vec2f(1.74,1.17),vec2f(.050,.022),.008));let ap=1.-smoothstep(-e,e,am);k.alb=mix(k.alb,vec3f(.62,.20,.012),ap);k.rg=mix(k.rg,.15,ap);k.alb*=1.-.8*ln(am-.004,.004,e);
  // the doors: two leaves each, glass almost from top to bottom, all in black rubber
  if(rt){let u=abs(r.y-dc);let db=bx(vec2f(u,r.z),vec2f(0.,1.445),vec2f(dh,1.055),.05);if(db<.02){gap=0.;k.alb=mix(k.alb,paint*.92*(1.-.35*dirt),step(db,0.));let lf=bx(vec2f(u,r.z),vec2f(dh*.5+.004,1.505),vec2f(dh*.5-.050,.880),.045);g=lf;rim=ln(r.z-1.14,.020,e)*step(lf,0.);blk=max(ln(db,.014,e),ln(u,.014,e));k.occ*=1.-.35*exp(-sq(db/.03));k.n=k.n*.5;
     let kn=bx(vec2f(u,r.z),vec2f(dh*.5,.505),vec2f(dh*.5-.06,.055),.02);k.alb*=1.-.5*ln(kn,.003,e);}}
 }else if(rn.y>.35&&r.y>3.4){let p=vec2f(ax,r.z);
  // the windscreen: two flat panes with a post between them
  g=bx(vec2f(ax+(r.z-1.9)*.045,r.z),vec2f(.497,1.895),vec2f(.470,.525),.07);
  // the box over it, where the name of the place stands in dots of light
  let bxs=bx(p,vec2f(0.,2.640),vec2f(.66,.098),.02);if(bxs<.02){let dp_=vec2f(r.x,r.z)+D0.xz/max(-D0.y,.2)*.03;let two=who==1;let pt=.0232;let n=f32(select(PBN.x,PBN.y,two))*6.-1.;let T=postbusT(two,vec2f((n*.5*pt-dp_.x)/pt,(2.640+3.5*pt-dp_.y)/pt),e/pt);let in_=1.-smoothstep(-e,e,bxs);k.alb=mix(k.alb,vec3f(.010)+.012*T,in_);k.f0=vec3f(.04);k.rg=mix(k.rg,.08,in_);k.coat=mix(k.coat,.55,in_);k.emi=vec3f(1.,.21,.003)*T*.085*in_;blk=ln(bxs-.006,.010,e);}
  // under it a black board with the wipers, then yellow metal with the horn, then the band with the lamps
  let co=bx(p,vec2f(0.,1.295),vec2f(.985,.055),.02);let cp=1.-smoothstep(-e,e,co);k.alb=mix(k.alb,vec3f(.016),cp);k.rg=mix(k.rg,.6,cp);k.coat*=1.-.9*cp;
  k.n=vec3f(.010*sin(r.x*5.+1.),0.,.012*sin(r.x*4.+r.z*6.)+(r.z-1.08)*.45*smoothstep(.94,1.02,r.z)*smoothstep(1.28,1.18,r.z));
  gap=ln(bx(p,vec2f(0.,1.105),vec2f(.93,.105),.03),.0034,e);{let hn=postbusH(vec2f(r.x,r.z-1.105)*.95,e);k.alb=mix(k.alb,vec3f(.014),hn);}
  let bn=bx(p,vec2f(0.,.830),vec2f(1.050,.125),.045);if(bn<0.){k.alb=vec3f(.011);k.f0=vec3f(.028);k.rg=.45;k.coat=.35;k.n=vec3f(0.);gap=0.;
   let gr=bx(p,vec2f(0.,.830),vec2f(.475,.085),.02);if(gr<0.){let y=(r.z-.745)/.0283;let sl0=D0.z/max(-D0.y,.15);let v=(fract(y)-.5)*2.;let bar_=1.-smoothstep(.55-e*60.,.55+e*60.,abs(v));let fin=.6+.4*sin(r.x*800.)*(1.-smoothstep(.001,.004,e));k.alb=mix(vec3f(.006)*fin,vec3f(.040),bar_);k.occ*=mix(.3,1.,bar_);k.coat=.25*bar_;k.n=vec3f(0.,0.,clamp(v/.55,-1.,1.)*.8*bar_);}
   for(var i=0;i<2;i++){let q=vec2f(ax-select(.625,.835,i==0),r.z-.830);if(length(q)<.084){k=postbusL(ci,r,vec2f(q.x*sign(r.x),q.y),.082,D0,e,select(.35,1.,i==0));}}
   let ts=bx(p,vec2f(.985,.830),vec2f(.042,.082),.015);if(ts<0.){let fl=.80+.30*sin(r.z*520.)*(1.-smoothstep(.002,.007,e));k=plain_(vec3f(.80,.26,.016)*fl,.12,.8);k.emi=vec3f(1.,.33,.025)*.02*fl;}
   k.alb*=1.-.7*ln(ts,.004,e);}
  blk=max(blk,1.-smoothstep(.010-e,.010+e,abs(bn)));
 }else if(rn.y<-.35&&r.y<-3.4){let p=vec2f(ax,r.z);
  g=bx(vec2f(ax+(r.z-1.98)*.045,r.z),vec2f(0.,1.985),vec2f(.86,.435),.10);
  // the engine's lid with its louvres, the plate under a small hood, and dust drawn up from the road
  k.n=vec3f(r.x*.06,0.,.012*sin(r.x*4.+r.z*5.)+(r.z-1.05)*.40*smoothstep(1.56,1.36,r.z));let sm=sat(fb2(r.xz*vec2f(3.,1.5)+f32(who))*1.1-.15)*smoothstep(1.7,.6,r.z);k.alb=mix(k.alb,vec3f(.17,.13,.085),sm*.6);k.coat*=1.-.6*sm;
  let ld=bx(p,vec2f(0.,1.085),vec2f(.79,.365),.04);gap=ln(ld,.0042,e);k.occ*=1.-.3*exp(-sq(ld/.014));
  let gr=bx(p,vec2f(0.,1.225),vec2f(.66,.155),.03);if(gr<0.){let s=fract((r.z-1.07)/.0345);let mid=step(.012,abs(ax-.22))*step(.012,abs(ax-.66));let d=(1.-smoothstep(.42-e*29.,.42+e*29.,s))*mid;k.alb*=1.-.92*d;k.occ*=1.-.75*d;k.coat*=1.-d;k.n.z+=.55*(s-.6)*mid;}
  let pt=bx(p,vec2f(0.,.865),vec2f(.150,.050),.008);let rc=bx(p,vec2f(0.,.875),vec2f(.21,.085),.02);k.alb*=1.-.45*(1.-smoothstep(-.012,.003+e,rc));if(pt<0.){k=plain_(plateC(ci,vec2f(r.x+.128,.896-r.z),e),.45,.25);k.alb=mix(k.alb,DIRT,.18);gap=0.;}blk=1.-smoothstep(.005-e,.005+e,abs(pt));
  for(var i=0;i<2;i++){let hh=bx(p,vec2f(.70,1.40-.68*f32(i)),vec2f(.032,.012),.008);k.alb=mix(k.alb,vec3f(.03),1.-smoothstep(-e,e,hh));}
  let bl=bx(p,vec2f(.62,2.585),vec2f(.10,.024),.012);if(bl<0.){k=plain_(vec3f(.30,.010,.006),.12,1.);k.emi=vec3f(1.,.04,.012)*(.012+.40*stp);}blk=max(blk,ln(bl,.005,e));
 }else if(rn.z>.5){ // the roof: seams across, and the grey of many winters
  let d=.10+.35*fb2(r.xy*vec2f(2.,.9)+f32(who))+.12*fb2(r.xy*vec2f(14.,3.));k.alb=mix(k.alb,vec3f(.36,.29,.17),d*.6);k.coat*=1.-d;k.rg=mix(k.rg,.7,d);let s=abs(fract((r.y+3.20)/1.5)-.5)*1.5-.75;gap=.6*ln(s,.004,e);k.n=vec3f(0.,.02*sin(r.y*4.2),0.)+vec3f(.010*sin(r.x*9.),0.,0.);}
 // gaps thinner than a dot are faint lines
 gap*=min(1.,.0044/e+.25);k.alb*=1.-.92*gap;k.coat*=1.-gap;k.occ*=1.-.8*gap;
 // glass in black rubber
 let gl=1.-smoothstep(-e,e,g);let ru=max(1.-smoothstep(.030-e,.030+e,g),blk);k.alb=mix(k.alb,vec3f(.012),ru);k.rg=mix(k.rg,.62,ru);k.coat*=1.-ru;k.emi*=1.-ru;k.n*=1.-gl;k.n+=vec3f(0.,0.,.25*exp(-sq((g-.020)/.005))*(1.-gl)*sign(r.z-1.9))*(1.-smoothstep(.002,.008,e));
 if(gl>.01){k.gl=gl;k.emi=vec3f(0.);k.alb=mix(k.alb,vec3f(.012),gl);if(side>.5){let P=postbusP(who,r,D0,e);let m=P.w*gl;k.alb=mix(k.alb,P.xyz,m);k.gl=gl*(1.-m);k.coat=mix(k.coat,.60,m);k.rg=mix(k.rg,.3,m);
   // a pole to hold on to behind each door
   if(r.x>0.){let t=.30/max(-D0.x,.12);let yy=r.y+D0.y*t;let po=min(abs(yy-.55),abs(yy-3.05));let pm=(1.-smoothstep(.016-e,.016+e,po))*step(abs(r.y-select(.55,3.37,r.y>2.)),.6)*gl;k.alb=mix(k.alb,vec3f(.30,.17,.01),pm);k.gl*=1.-pm;k.coat=mix(k.coat,.60,pm);}}
  let fm=rim*gl;k.gl*=1.-fm;k.alb=mix(k.alb,vec3f(.026),fm);k.f0=mix(k.f0,vec3f(.06),fm);k.rg=mix(k.rg,.4,fm);k.coat*=1.-fm;}
 return k;}
`;
