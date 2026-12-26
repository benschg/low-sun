// The car of those in a hurry: a compact four-door saloon made for gravel, of no real make. A scoop on the bonnet, a vent on the roof with a small lip behind it, wide arches, skirts and flaps, a splitter under the nose and a tall wing on the boot. y forward, x right, z up, wheels on z = 0.
// It stands on the wheels of the wagon (car.js), so that shade, dust and collisions are the same for both.
// what each vertex belongs to (first shader value): 10 shell, 11 wheel, 12 bumpers and skirts in the car's colour, 13 black: splitter, flaps, mirrors' feet, wing's stays, 14 other painted parts: scoop, vent, lip, wing, mirrors, 15 the exhaust
import {mix,sst,clamp,nrm} from './world.js';
import {Mesh,skin as lay,weld,bar as rod,CAR} from './car.js';
const {abs,pow,cos,sin,min,max,PI,sqrt,exp}=Math;
// a part is laid in rows of points, whichever way round: afterwards it is turned so that its outside faces out, away from its middle or along d
const out=(m,v0,i0,d)=>{const M=[0,0,0],n=m.n-v0;for(let i=v0;i<m.n;i++)for(let j=0;j<3;j++)M[j]+=m.v[i*10+j]/n;let q=0;for(let i=v0;i<m.n;i++)for(let j=0;j<3;j++)q+=m.v[i*10+3+j]*(d?d[j]:m.v[i*10+j]-M[j]);if(q>=0)return;for(let i=v0;i<m.n;i++)for(let j=3;j<6;j++)m.v[i*10+j]*=-1;for(let i=i0;i<m.i.length;i+=3){const t=m.i[i+1];m.i[i+1]=m.i[i+2];m.i[i+2]=t}};
const skin=(m,R,k,d)=>{const v=m.n,i=m.i.length;lay(m,R,k);out(m,v,i,d)},bar=(m,...a)=>{const v=m.n,i=m.i.length;rod(m,...a);out(m,v,i)};
const flare=y=>.050*(exp(-pow(abs(y-CAR.axF)/.46,4))+1.1*exp(-pow(abs(y-CAR.axR)/.48,4)));
const half=y=>.838*(1-.050*pow(abs(y)/2.2,3)),belt=y=>y>.95?mix(.905,.722,pow(sst(.75,2.55,y),.9)*1.08):.905+.050*sst(-.4,-2.1,y);
// the line along its back: bonnet, windscreen, roof, rear window, boot
export const top=y=>{const b=belt(y);if(y>1.0)return b+.052-.018*sst(1.6,2.25,y);if(y>.20)return mix(1.378,.955,(y-.20)/.80);if(y>-.78)return 1.378+.014*(1-pow((y+.24)/.50,2))-.012*sst(-.3,-.78,y);if(y>-1.56)return mix(1.366,1.008,sst(0,1,(-.78-y)/.78)*.35+(-.78-y)/.78*.65);return b+.045-.012*sst(-1.9,-2.2,y)};
function section(y){const f=flare(y),w=half(y),b=belt(y),t=top(y),h=t-b,xe=w-.060-.34*max(0,h-.05),o=z=>f*sst(.26,.36,z)*(1-sst(.62,.76,z));
  const P=[[w-.070,.215],[w-.028,.245],[w-.010,.31],[w,.40],[w+.004,.48],[w+.004,.56],[w,.63],[w-.004,.70],[w-.008,.76],[w-.018,b-.075],[w-.034,b-.022],[w-.048,b-.004]].map(([x,z],i)=>[x+o(z),i>8||z<.45?z:.45+(z-.45)*min(1,(b-.55)/.33)]);P.push([w-.060,b+min(.012,h*.2)]);
  const z0=b+min(.012,h*.2),z1=t-min(.075,h*.45);for(let i=1;i<=5;i++)P.push([mix(w-.064,xe,i/5),mix(z0,z1,i/5)]);P.push([xe-.020,mix(z1,t,.45)],[xe-.060,mix(z1,t,.76)],[xe-.14,mix(z1,t,.91)],[xe*.55,t-.004],[0,t]);return P}
const flank=(y,z)=>{const P=section(y);for(let i=1;i<P.length;i++)if(z<=P[i][1])return mix(P[i-1][0],P[i][0],clamp((z-P[i-1][1])/max(1e-6,P[i][1]-P[i-1][1]),0,1));return 0};
export function saloon(){const m=new Mesh();
  const box=(c,h,k,sl=0)=>{for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,N=[0,0,0];N[ax]=s;const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const p=c.slice();p[ax]+=s*h[ax];p[u]+=a*h[u];p[v]+=b*h[v];p[1]+=sl*(p[2]-c[2]);return m.vert(p,N,[k,0,0,1])});s>0?m.quad(...q):m.quad(...q.reverse())}};
  // ---------- the shell
  const Y=[-2.20,-2.192,-2.175,-2.14,-2.08,-2.0,-1.9,-1.78,-1.66,-1.60,-1.57,-1.54,-1.50,-1.42,-1.32,-1.2,-1.08,-.96,-.86,-.81,-.78,-.75,-.70,-.6,-.45,-.28,-.1,.05,.13,.17,.20,.23,.28,.38,.5,.64,.78,.90,.96,.99,1.01,1.04,1.09,1.18,1.28,1.38,1.5,1.62,1.74,1.86,1.96,2.04,2.10,2.15,2.18,2.196,2.20];
  const rows=Y.map(y=>{const e=clamp((abs(y)-1.94)/.262,0,1),k=1-.13*(1-sqrt(max(0,1-e*e)));const P=section(y).map(([x,z])=>[x*k,y,mix(z,.58,(1-sqrt(max(0,1-e*e)))*(y>0?.16:.05))]);return[...P.map(p=>[-p[0],p[1],p[2]]),...P.slice(0,-1).reverse()]});skin(m,rows,10);
  // nose and tail, a little rounded
  const H=(rows[0].length+1)/2;for(const[r,s]of[[rows[0],-1],[rows.at(-1),1]]){const E=r.slice(0,H).map(p=>[abs(p[0]),p[2]]),g=E.map(([x,z],j)=>{const q=[],ed=min(1,max(0,(E.length-5-j)/5),j/2);for(let c=-14;c<=14;c++){const t=c/14;q.push([t*x,r[0][1]+s*(.040*(1-t*t)*ed),z])}return q});const a=m.n;skin(m,g,10,[0,s,0]);weld(m,0,a)}
  {const i=m.vert([-.74,-2.22,.25],[0,0,-1],[13,0,0,1]);m.vert([.74,-2.22,.25],[0,0,-1],[13,0,0,1]);m.vert([.74,2.22,.25],[0,0,-1],[13,0,0,1]);m.vert([-.74,2.22,.25],[0,0,-1],[13,0,0,1]);m.quad(i,i+1,i+2,i+3)}
  // ---------- wheels: a wide rim set deep in the arch
  const prof=[[.02,.070],[.055,.072],[.075,.058],[.12,.052],[.19,.060],[.224,.074],[.236,.092],[.246,.094],[.254,.090],[.285,.104],[.308,.096],[.318,.074],[.318,-.074],[.306,-.095],[.20,-.09]];
  for(const y of[CAR.axF,CAR.axR])for(const s of[-1,1]){const n=40,R=[];for(let i=0;i<=n;i++){const a=i/n*2*PI*s;R.push(prof.map(([r,x])=>[s*(CAR.track+.030+x),y+cos(a)*r,CAR.r+sin(a)*r]))}skin(m,R,11)}
  // lips round the openings
  for(const y0 of[CAR.axF,CAR.axR])for(const s of[-1,1]){const R=[];for(let i=0;i<=28;i++){const a=mix(-.10,PI+.10,i/28);R.push([[.3668,-.022],[.3668,.008],[.372,.0145],[.384,.0125],[.398,.004],[.408,-.003]].map(([r,o])=>{const y=y0+cos(a)*r*s,z=CAR.r+sin(a)*r;return[s*(flank(y,max(z,.27))+o),y,z]}))}skin(m,R,10)}
  // ---------- bumpers, deep and in one piece with the body
  const band=(path,sec,k)=>skin(m,path.map(([x,y],i)=>{const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),nx=-d[1]/l,ny=d[0]/l;const end=i===0||i===path.length-1;return sec.map(([o,z])=>[x+nx*(end?min(o,-.02):o),y+ny*(end?min(o,-.02):o),z])}),k);
  const curve=(w,y0,y1,r,n=8)=>{const L=[[-w,y0]];for(let i=0;i<=n;i++){const a=PI-i/n*PI/2;L.push([-w+r+cos(a)*r,y1-r*.62+sin(a)*r*.62])}for(const x of[-.4,-.2,0])L.push([x,y1+.030*(1-pow(abs(x)/(w-r),2))]);return[...L,...L.slice(0,-1).reverse().map(([x,y])=>[-x,y])]};
  const front=curve(.862,1.775,2.255,.30),fsec=[[-.05,.200],[-.004,.205],[.018,.225],[.030,.29],[.034,.37],[.032,.45],[.022,.525],[.004,.560],[-.05,.572]];band(front,fsec,12);
  const rear=curve(.868,1.745,2.215,.26).map(([x,y])=>[-x,-y]),rsec=[[-.05,.235],[-.004,.240],[.016,.262],[.030,.33],[.034,.42],[.032,.50],[.018,.575],[-.002,.600],[-.05,.606]];band(rear,rsec,12);
  // the splitter: a thin black blade below the front bumper. skirts between the wheels
  band(curve(.846,1.80,2.275,.28),[[-.12,.168],[.040,.164],[.052,.171],[.040,.182],[-.02,.190],[-.06,.215]],13);
  for(const s of[-1,1]){const R=[];for(let i=0;i<=10;i++){const y=mix(-.90,.94,i/10),e=min(1,min(i,10-i)/1.5),x=flank(y,.30);R.push([[-.06,.175],[.010,.172],[.034*e,.182],[.036*e,.235],[.020*e,.285],[-.01,.305]].map(([o,z])=>[s*(x+o),y,z]))}skin(m,s>0?R:R.reverse(),12);
    // flaps behind all four wheels
    for(const y of[CAR.axF-.43,CAR.axR-.43])box([s*.775,y,.205],[.105,.006,.115],13,.10)}
  // ---------- on the bonnet: a scoop that breathes forward
  {const z=y=>top(y)-.014,R=[];for(const[y,h,w]of[[1.10,.004,.19],[1.18,.040,.235],[1.30,.068,.262],[1.44,.086,.272],[1.52,.088,.272],[1.535,.080,.264],[1.50,.070,.255],[1.42,.058,.245]])R.push([[-w,0],[-w+.006,h*.55],[-w+.022,h*.88],[-w+.055,h],[0,h*1.06],[w-.055,h],[w-.022,h*.88],[w-.006,h*.55],[w,0]].map(([x,q])=>[x,y,z(y)+q]));skin(m,R,14);const y=1.45,w=.245,i=m.vert([-w,y,z(y)],[0,1,0],[13,0,0,1]);m.vert([w,y,z(y)],[0,1,0],[13,0,0,1]);m.vert([w,y,z(y)+.066],[0,1,0],[13,0,0,1]);m.vert([-w,y,z(y)+.066],[0,1,0],[13,0,0,1]);m.quad(i,i+1,i+2,i+3)}
  // on the roof: a vent, and at its rear edge a lip that carries on past the window
  {const z=y=>top(y)-.008,R=[];for(const[y,h,w]of[[-.38,.004,.10],[-.30,.026,.118],[-.18,.046,.128],[-.08,.052,.130],[-.065,.046,.124],[-.09,.036,.116]])R.push([[-w,0],[-w+.012,h*.8],[-w+.035,h],[0,h*1.05],[w-.035,h],[w-.012,h*.8],[w,0]].map(([x,q])=>[x,y,z(y)+q]));skin(m,R,14);const i=m.vert([-.115,-.10,z(-.1)],[0,1,0],[13,0,0,1]);m.vert([.115,-.10,z(-.1)],[0,1,0],[13,0,0,1]);m.vert([.115,-.10,z(-.1)+.034],[0,1,0],[13,0,0,1]);m.vert([-.115,-.10,z(-.1)+.034],[0,1,0],[13,0,0,1]);m.quad(i,i+1,i+2,i+3)}
  {const R=[];for(let i=0;i<=16;i++){const t=i/16*2-1,x=t*.535,e=pow(abs(t),4)*.030;R.push([[-.72,.004],[-.80,.018],[-.90,.026],[-.955,.040],[-.962,.034],[-.94,.016],[-.86,.000],[-.76,-.012]].map(([y,q])=>[x,y+e*1.2,1.372+q-e]))}skin(m,R,14)}
  // ---------- the wing: a deep blade on two stays, a second one below it, and plates at its ends
  {const foil=(y,z,c,th,tilt,w,k,drop=.02)=>{const S=[],n=9;for(let i=0;i<=n;i++){const t=i/n;S.push([t,.42*th*sqrt(max(0,1-pow(1-t,2)))*(1-t*.55)])}for(let i=n-1;i>=0;i--){const t=i/n;S.push([t,-.58*th*sqrt(max(0,1-pow(1-t,2)))*(1-t*.75)])}
      const R=[];for(let i=0;i<=18;i++){const u=i/18*2-1,x=u*w,dz=-drop*pow(abs(u),3);R.push(S.map(([t,q])=>[x,y-t*c*cos(tilt)-q*sin(tilt)*-1,z+dz+t*c*sin(tilt)+q*cos(tilt)]))}skin(m,R,k)};
    foil(-1.90,1.300,.30,.052,.20,.715,14);foil(-1.95,1.150,.17,.030,.14,.50,14,.0);
    for(const s of[-1,1]){// the plates: thin, higher at the back
      const P=[[-1.865,1.225],[-1.870,1.345],[-1.93,1.372],[-2.225,1.415],[-2.245,1.40],[-2.235,1.245],[-2.20,1.215]],a=[];for(const d of[.717,.731]){const n=m.n;P.forEach(([y,z])=>m.vert([s*d,y,z],[(d>.72?1:-1)*s,0,0],[14,0,0,1]));for(let i=1;i<P.length-1;i++)m.i.push(n,n+i,n+i+1);a.push(n)}P.forEach((p,i)=>{const q=P[(i+1)%P.length],n=nrm([0,q[1]-p[1],-(q[0]-p[0])]),k=m.n;for(const[v,d]of[[p,.717],[p,.731],[q,.731],[q,.717]])m.vert([s*d,v[0],v[1]],n,[14,0,0,1]);m.quad(k,k+1,k+2,k+3)});
      // stays that lean forward from the boot
      const z0=top(-2.0)-.02,Q=[];for(let i=0;i<=6;i++){const t=i/6,z=mix(z0,1.325,t),y=mix(-1.99,-2.03,t),c=mix(.125,.070,sst(0,.8,t)),w=mix(.016,.011,t);Q.push([[c,0],[c*.6,w],[-c*.5,w],[-c,0],[-c*.5,-w],[c*.6,-w],[c,0]].map(([a,b])=>[s*.475+b,y+a,z]))}skin(m,Q,13)}}
  // ---------- mirrors, wipers, handles, the exhaust, an aerial
  for(const s of[-1,1]){const R=[],pw=(v,e)=>Math.sign(v)*pow(abs(v),e);for(let i=0;i<=8;i++){const t=max(0,(i-1)/7),k=i?sqrt(max(0,1-pow(t,2.6))):0,r=[];for(let j=0;j<=20;j++){const a=j/20*2*PI;r.push([s*.915+.088*k*pw(cos(a),.7),.615+.095*t,1.000+.054*k*pw(sin(a),.7)])}R.push(r)}skin(m,R,14);box([s*.838,.66,.960],[.036,.020,.014],13);
    for(const y of[-.14,-.93]){const x=s*(flank(y,.800)+.020);bar(m,[[x-s*.024,y-.070,.800],[x,y-.058,.800],[x,y+.058,.800],[x-s*.024,y+.070,.800]],.011,14)}
    const g=(x,y)=>[x,y,top(y)+.012-.020*pow(abs(x)/.7,3)],o=s<0?-.62:-.02;bar(m,[g(o,.985),g(o+.26,.93),g(o+.50,.875)],.0055,13,4)}
  {const R=[],y0=-2.02,y1=-2.300,a=[[.040,y0],[.046,y0-.02],[.048,y1+.01],[.046,y1],[.040,y1],[.038,y1+.02],[.036,y1+.12],[.0,y1+.13]];for(let i=0;i<=20;i++){const t=i/20*2*PI;R.push(a.map(([r,y])=>[.50+cos(t)*r,y,.222+sin(t)*r]))}skin(m,R,15)}
  bar(m,[[0,-.62,1.375],[0,-.70,1.50],[0,-.80,1.66]],.004,13,4);
  return m.done()}
