// The page of thanks (credits.html): whoever scrolls it rides down the Albula pass, from the pass to Filisur and from morning to low sun. Behind the words lies the mountain of the start screen with its real heights and its photograph; the sheep, cows and hikers of the game come walking in, as far as one scrolls and never sliding over the ground. For the cars the camera goes down to the road itself, from one to the next and up again: a film that the game has drawn from the same camera (k2/creditsfilm.py).
// Drawn with WebGL 2, so that it can be read without WebGPU. Without either the words stand on a plain sky.
// The mountain: metres, x east, y north, z up. The meadow before it (the stage): metres, x to the right, y away, z up, a camera of its own
import {MOUNTAINS,points} from './mountains.js';
const {min,max,abs,sin,cos,sqrt,PI,floor,hypot,exp}=Math,$=q=>document.querySelector(q),clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const view=(c,t)=>{const F=nrm(sub(t,c)),R=nrm(cross(F,[0,0,1])),U=cross(R,F);return[R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,-dot(R,c),-dot(U,c),dot(F,c),1]};
const lens=(fx,fy,n,f)=>[fx,0,0,0,0,fy,0,0,0,0,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0];
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,SMALL=min(screen.width,screen.height)<700;
// ---------- sounds: one at a time, and whoever makes it on the meadow can be touched as well
for(const b of document.querySelectorAll('.play')){b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg><span class="b" aria-hidden="true"><i></i><i></i><i></i></span>';const t=b.nextElementSibling;b.setAttribute('aria-label','Play '+(t.querySelector('a,b')||t).textContent)}
const au=new Audio();let who=null;const hush=()=>{who?.classList.remove('on');who=null};au.onended=au.onerror=hush;
const play=b=>{const was=who;hush();au.pause();if(was===b)return;who=b;b.classList.add('on');const n=b.dataset.s;au.src='assets/'+(n.includes('.')?n:n+'.mp3');au.play().catch(()=>{if(who===b)hush()})};
addEventListener('click',e=>{const b=e.target.closest?.('.play');if(b)play(b)});
// ---------- where in the page one is
const S=Object.fromEntries([...document.querySelectorAll('section')].map(e=>[e.id,{e,a:0,h:1}]));let vh=innerHeight,vw=innerWidth,long=1;
const lay=()=>{vh=innerHeight;vw=innerWidth;for(const s of Object.values(S)){const r=s.e.getBoundingClientRect();s.a=r.top+scrollY;s.h=r.height}{const c=S.cars;c.film=c.e.querySelector('.p').getBoundingClientRect().top+scrollY-c.a-vh*.65}long=max(1,document.documentElement.scrollHeight-vh)};
// 0: its upper edge comes in from below, 1: its lower edge has left above
const past=(n,y)=>(y+vh-S[n].a)/(S[n].h+vh);
// on a narrow screen the words cover the whole width: there everybody comes, stays and goes in the empty stretch before them. The same course, only told by that stretch
const NARROW=()=>vw<=760,act=(n,y)=>NARROW()?(y+vh-S[n].a)/(vh*2.35):past(n,y);
new ResizeObserver(lay).observe(document.body);addEventListener('resize',lay);lay();
// ---------- the road
const M=MOUNTAINS.find(m=>m.name==='albula'),ROAD=points(M.roads.find(r=>r.name==='filisur')),N=ROAD.length,[X0,Y0,X1,Y1]=M.model.box,alt=$('#alt'),say=n=>Math.round(n).toLocaleString('en');
const soft=(L,w)=>{const Q=[L[0].map(()=>0)];for(const p of L)Q.push(p.map((v,k)=>v+Q.at(-1)[k]));return L.map((_,i)=>{const a=max(0,i-w),b=min(L.length,i+w+1);return Q[b].map((v,k)=>(v-Q[a][k])/(b-a))})};
const at=(L,f)=>{const x=clamp(f)*(L.length-1),i=min(L.length-2,floor(x));return lerp(L[i],L[i+1],x-i)};
// how far down the road the flight is: evenly, but while the film of the cars runs the flight waits at the place from which the film goes down (k2/creditsfilm.py, AT)
const FILMED=.7764,way=y=>{const a=S.cars.a-vh*.25,b=a+S.cars.film;return y<a?clamp(y/a)*FILMED:y<b?FILMED:mix(FILMED,1,clamp((y-b)/max(1,long-b)))};
// how far the rider is: ahead of where the flight waits, for he rides on while the film runs. RIDE: where he is in its first and last pictures (k2/creditsfilm.py)
const RIDE=[.77727,.79601],rode=y=>{const a=S.cars.a-vh*.25,b=a+S.cars.film;if(y<a)return clamp(y/a)*RIDE[0];if(y>=b)return mix(RIDE[1],1,clamp((y-b)/max(1,long-b)));
 if(!fm||CALM||!had)return mix(...RIDE,(y-a)/(b-a));const d=fm.down.length-1,n=fm.stops.length,u=fm.up.length-1,all=fm.rise-n*(fm.stops[0][1]-fm.stops[0][0])+u;return mix(...RIDE,clamp((seen<=d?seen:max(d,all-(fm.n-1-seen)))/all))};
const shots=document.querySelectorAll('#shots img');
// ---------- the film: one take, from where the mountain's camera waits down to the road, from car to car, and up to the same place. scrolling moves it: high up picture by picture; at the cars it runs by itself from stop to stop, and each stop goes round for as long as one stays
// fm: where the stops lie in it, and where its camera was in the first and last pictures, so that the mountain is seen from just there while the one melts into the other. head: the picture it should be at. seen: the one that is on the screen
const film=$('#film video'),kinds=[...document.querySelectorAll('#kinds li')],HIGH=1.7,EACH=.8,UP=1.5,LOW=.65;S.cars.e.classList.add('go');let fm=null,asked=0,head=0,seen=0,shown=0,still=CALM,at_=-1,had=false;   // had: it has shown something once. while it looks for a place it says it has nothing, but the last picture stays

const fetchFilm=()=>{if(asked++)return;const n='assets/credits_road'+(vw<vh?'_tall':'');fetch(n+'.json').then(r=>r.json()).then(j=>{fm=j;film.src=n+'.mp4';film.preload='auto';film.load();kick()}).catch(()=>{});film.onloadeddata=film.onseeked=()=>kick(20);
 if(film.requestVideoFrameCallback){const f=(_,m)=>{seen=m.mediaTime*fm.fps;film.requestVideoFrameCallback(f)};film.requestVideoFrameCallback(f)}};
// what of it belongs to this place of the page: [from, to, stop or -1, picture by picture]
const part=y=>{const N=fm.stops.length,u=(y-S.cars.a+vh*.25)/S.cars.film*(HIGH+EACH*N+UP),l=fm.n-1,k=floor((u-HIGH)/EACH);if(u<HIGH){const t=clamp(u/HIGH)*fm.stops[0][0]*LOW;return[t,t,-1,1]}if(k<N)return[fm.stops[k][0],fm.stops[k][1]-1,k,0];const t=mix(fm.rise+38,l,clamp((u-HIGH-EACH*N)/UP));return[t,t,-1,1]};
// how much lies between two of its pictures, the stops left out
const between=(a,b)=>{let d=b-a;for(const[p,q]of fm.stops)d-=max(0,min(b,q)-max(a,p));return d};
const go=f=>{if(!film.seeking&&abs(film.currentTime*fm.fps-f-.5)>.6)film.currentTime=(f+.5)/fm.fps};
const melt=f=>sst(3,32,f)*(1-sst(fm.n-33,fm.n-4,f));
const reel=(y,dt)=>{const shown_=shown;const a=S.cars.a-vh*.25,b=a+S.cars.film,on=y>a&&y<b;if(y>S.cow.a-vh&&y<b+vh*2)fetchFilm();const ready=had||=!!fm&&film.readyState>1;let k=-1;shown=0;
 if(fm){const[p,q,stop,by]=part(y);k=stop;
  if(ready){if(CALM){if(k>=0)go(head=floor((p+q)/2));shown=on?sst(a+vh*(HIGH-.5),a+vh*HIGH,y)*(1-sst(b-vh*UP,b-vh*(UP-.5),y)):0}
   else{const away=head<p?between(head,p):head>q?-between(q,head):0,fps=fm.fps;let play=0;
    if(abs(away)>14*fps||!melt(head)&&!melt(p)&&abs(head-p)>90)head=p;
    else if(away>0&&by&&head>=(p<fm.stops[0][0]?0:fm.rise+38))head=min(p,head+dt*fps*clamp(away/14,1,3));
    else if(head<p){const l=fm.stops.find(([s,e])=>head>=s&&head<e-1);if(l&&head<l[0]+3&&away>20)head=l[1];else play=l?4:clamp(away/fps/1.5,1.15,4)}
    else if(head>q){const l=fm.stops.find(([s,e])=>head>s&&head<=e);head=l&&head>l[1]-4?l[0]:max(q,head-dt*fps*(l?9:clamp(-away/fps/.8,1.6,4)))}
    else if(!by){if(head>=q)head=p;else play=1}
    if(play&&!still&&on){if(film.paused){go(head);if(!film.seeking)film.play().catch(()=>{still=true})}else if(!film.seeking){const t=film.currentTime*fps;if(abs(t-head)<12)head=t;else film.currentTime=(head+.5)/fps}if(film.playbackRate!==play)film.playbackRate=play;if(!by&&head>=q-.2&&head<q+2&&k>=0)film.currentTime=((head=p)+.5)/fps}
    else{if(!film.paused)film.pause();if(play)head+=dt*fps*play;go(head)}
    if((!film.requestVideoFrameCallback||shown_<.02)&&!film.seeking)seen=film.currentTime*fps;shown=on?melt(seen):0;
    k=on?fm.stops.findIndex(([s,e])=>head>s-13&&head<e+9):-1}}}
 if(!on){k=-1;if(!film.paused)film.pause()}if(k!==at_){at_=k;kinds.forEach((e,i)=>{e.classList.toggle('on',i===k);e.inert=i!==k})}film.style.opacity=shown.toFixed(3);film.parentNode.style.visibility=shown>0?'visible':'hidden'};
// where the film's camera was, for the mountain under it. null: the flight of the page itself
const from=y=>{if(!fm||CALM||y<S.cars.a-vh*.25||y>S.cars.a-vh*.25+S.cars.film)return null;const down=seen<fm.n/2,L=down?fm.down:fm.up,n=L.length,f=clamp(down?seen:seen-fm.n+n,0,n-1),i=min(n-2,floor(f));return lerp(L[i],L[i+1],f-i)};
// the rider's dot over the film: from high up it stands where he rides, and near the road he himself takes its place. Under it the mountain leaves its own away (draw), the two look alike
const spot=$('#film').appendChild(document.createElement('i'));spot.style.background=`radial-gradient(closest-side,${Array.from({length:24},(_,i)=>{const r=i/23,a=1-sst(.28,.34,r),g=exp(-r*r*5)*.75*(1-sst(.7,1,r));return`rgb(255 ${mix(168,247,a)|0} ${mix(56,224,a)|0}/${max(a,g).toFixed(3)}) ${(r*100).toFixed(1)}%`})})`;
const mark=y=>{const o=shown>0&&stage&&from(y);let k=0;if(o){const W=film.clientWidth,H=film.clientHeight,A=W/H,FA=fm.size[0]/fm.size[1],kx=o[6]*(A>FA?1:FA/A),c=o.slice(0,3),F=o.slice(3,6),R=nrm(cross(F,[0,0,1])),U=cross(R,F),me=o.slice(7),D=hypot(...sub(me,c));me[2]+=.9;k=1-sst(14,40,kx*1.7/D*W/2);
 if(k){const d=sub(lerp(me,stage.spot(rode(y)),sst(300,1500,D)),c),z=dot(d,F);spot.style.transform=`translate(${(dot(d,R)/z*kx*.5+.5)*W}px,${(.5-dot(d,U)/z*kx*A*.5)*H}px)`}}spot.style.opacity=k.toFixed(3)};
const words=(y,dt=0)=>{reel(y,dt);mark(y);const p=rode(y);alt.textContent=say(at(ROAD,p)[2]);const q=clamp((y-S.rider.a)/max(1,S.rider.h-vh));shots[0].style.transform=`scale(${1.12-.12*q})`;shots[1].style.transform=`scale(${1.16-.1*q})`;const c=sst(.34,.62,q)*100;shots[1].style.clipPath=`polygon(0 0,${c*1.3}% 0,${c*1.3-30}% 100%,0 100%)`};
// ---------- pictures and numbers
const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u+': '+r.status);return r},pic=async u=>createImageBitmap(await(await get(u)).blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
// heights stand in a picture whose pixels are bytes, three to a pixel (mountains.js says how), undone as in plan.js
const heights=async({w,h,low,step,heights:n})=>{const f=new Uint8Array(await(await get('assets/'+n)).arrayBuffer()),V=new DataView(f.buffer),row=V.getUint32(16)*3+1,part=[];for(let p=8;p<f.length;){const l=V.getUint32(p);if(V.getUint32(p+4)===0x49444154)part.push(f.subarray(p+8,p+8+l));p+=l+12}
  const u=new Uint8Array(await new Response(new Blob(part).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),n_=w*h,Z=new Int32Array(n_),H=new Float32Array(n_),b=i=>u[i+1+(i/(row-1)|0)];for(let i=0;i<n_;i++){const z=b(i)|b(n_+i)<<8,x=i%w;Z[i]=(z>>1^-(z&1))+(x?Z[i-1]:0)+(i<w?0:Z[i-w]-(x?Z[i-w-1]:0));H[i]=low+Z[i]*step}return H};
// ---------- the light, from morning to low sun, by how far one is down. sun: how high, and where from as a turn away from the way one looks
const LIGHT=[{p:0,top:[.10,.27,.60],low:[.56,.72,.88],sun:[1.0,.93,.80],pow:3.0,up:36,turn:2.05},{p:.45,top:[.10,.27,.58],low:[.66,.74,.80],sun:[1,.90,.72],pow:3.0,up:29,turn:1.5},{p:.78,top:[.12,.22,.46],low:[.92,.66,.42],sun:[1,.72,.42],pow:2.9,up:14,turn:.75},{p:1,top:[.14,.14,.32],low:[1.0,.46,.20],sun:[1,.50,.20],pow:2.7,up:5.5,turn:.24}];
const light=p=>{let i=0;while(i<LIGHT.length-2&&LIGHT[i+1].p<p)i++;const a=LIGHT[i],b=LIGHT[i+1],t=sst(a.p,b.p,p),o={};for(const k of['top','low','sun'])o[k]=lerp(a[k],b[k],t);for(const k of['pow','up','turn'])o[k]=mix(a[k],b[k],t);return o};
// near the film the mountain has the light of the film: the sun of that morning, from east-south-east (lights.js, FIL), but higher, or the valley would lie in the shade here
const DAY={top:[.09,.20,.44],low:[.23,.42,.68],sun:[1,.95,.74],pow:1.6,up:40,turn:0},toDay=(L,k,head)=>{if(k<=0)return L;const o={},t=(112*PI/180-head)%(2*PI);DAY.turn=t>PI?t-2*PI:t<-PI?t+2*PI:t;for(const n of['top','low','sun'])o[n]=lerp(L[n],DAY[n],k);for(const n of['pow','up','turn'])o[n]=mix(L[n],DAY[n],k);return o};
const OUT=`vec3 film(vec3 c){c*=.82;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 sky(vec3 d,vec3 L){float h=max(d.z,0.);vec3 c=mix(low,top,1.-exp(-h*3.6));float s=max(dot(d,L),0.);return c+sunC*(pow(s,6.)*.22+pow(s,60.)*.5+smoothstep(.99955,.9998,s)*9.*step(0.,d.z+.02));}`;
const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n',LIT='uniform vec3 top,low,sunC,sun,cam;'+OUT;
const NORM=`vec3 bump(vec3 G,vec3 P,vec2 uv,vec2 m){vec3 e1=dFdx(P),e2=dFdy(P);vec2 u1=dFdx(uv),u2=dFdy(uv);vec3 a=cross(e2,G),b=cross(G,e1),T=a*u1.x+b*u2.x,B=-(a*u1.y+b*u2.y);float i=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-14));return normalize(T*i*m.x+B*i*m.y+G*sqrt(max(1.-dot(m,m),.05)));}`;
const SHADE=`uniform mat4 vpS;uniform sampler2DShadow tS;float shade(vec3 P,vec3 G){vec4 q=vpS*vec4(P+G*.025,1.);vec3 u=q.xyz*.5+.5;if(abs(q.x)>.98||abs(q.y)>.98)return 1.;float s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(tS,vec3(u.xy+vec2(x,y)*.0011,u.z-.0012));return s/9.;}`;
const hill='float hill(vec2 p){return -p.y*p.y*step(0.,p.y)/46.-p.x*p.x/150.+.05*sin(p.x*.7+p.y*.4)*smoothstep(-.9,1.5,p.y);}';
const BONES=`uniform vec4 bn[120];uniform mat4 mo;layout(location=0)in vec3 p;layout(location=1)in vec4 n;layout(location=2)in vec2 uv;layout(location=3)in uvec4 b;layout(location=4)in vec4 w;
vec3 put(vec4 q){vec3 o=vec3(0.);for(int k=0;k<4;k++){int i=int(b[k])*3;o+=w[k]*vec3(dot(bn[i],q),dot(bn[i+1],q),dot(bn[i+2],q));}return o;}`;
const SRC={
sky:[`out vec2 v;void main(){v=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(v,1.,1.);}`,LIT+`in vec2 v;out vec4 o;uniform mat3 ray;void main(){vec3 d=normalize(ray*vec3(v,1.));o=vec4(film(sky(d,sun)),1.);}`],
land:[`layout(location=0)in vec2 g;uniform sampler2D tH;uniform mat4 vp;uniform vec4 box;uniform vec2 zz;out vec2 v;out vec3 P;void main(){v=g;float h=texture(tH,g).r*1000.+zz.x;P=vec3(mix(box.xy,box.zw,g),h);gl_Position=vp*vec4(P,1.);}`,
 LIT+`uniform sampler2D tN,tP,tD;uniform float scan,ready;in vec2 v;in vec3 P;out vec4 o;float ln(float d,float w){float f=(.5-abs(fract(P.z/d)-.5))*d/max(fwidth(P.z),1e-3);return 1.-smoothstep(w,w+1.2,f);}
 void main(){vec2 e=texture(tN,v).xy*2.-1.;vec3 n=vec3(e,sqrt(max(.02,1.-dot(e,e)))),d=P-cam;float l=length(d);d/=l;vec3 a=pow(texture(tP,vec2(v.x,1.-v.y)).rgb,vec3(2.2));a=mix(vec3(dot(a,vec3(.3,.55,.15))),a,1.12)*1.25;a=mix(vec3(.10,.14,.07),a,ready);
  float s=texture(tD,v).r,k=max(0.,dot(n,sun))*s;vec3 c=a*(sunC*k*1.35+mix(low,top,.4)*(.42+.36*n.z));
  // before the eyes of the surveyors: heights only, and the photograph is laid over them from near to far
  float r=l-scan;vec3 m=vec3(.012,.035,.06)+vec3(.05,.16,.22)*(.25+.75*max(0.,dot(n,normalize(vec3(-.5,.4,.7)))))*.6;m+=vec3(.35,.75,.85)*(ln(20.,.1)*.16*smoothstep(5200.,1800.,l)+ln(100.,.45)*.55);
  c=mix(c,m,smoothstep(-20.,20.,r));c+=vec3(1.,.72,.30)*exp(-abs(r)/45.)*1.5*step(1.,scan)*step(scan,29000.);
  float f=1.-exp(-l*(.000028+.000075*exp(-(P.z-900.)/520.)));vec3 far=sky(vec3(d.xy,0.),sun);vec2 q=min(v,1.-v)*vec2(1.6,1.);f=max(f,1.-smoothstep(.0,.085,min(q.x,q.y)));o=vec4(film(mix(c,far,clamp(f,0.,1.))),1.);}`],
// which places the sun reaches past the mountains, reckoned anew whenever it has moved
dark:[`out vec2 v;void main(){vec2 q=vec2(gl_VertexID%2,gl_VertexID/2)*2.;v=q;gl_Position=vec4(q*2.-1.,0.,1.);}`,`uniform sampler2D tH;uniform vec3 sun;uniform vec2 size;in vec2 v;out vec4 o;void main(){float h=texture(tH,v).r*1000.+6.,s=1.;for(int i=1;i<56;i++){float t=26.*pow(float(i),1.42);vec2 u=v+sun.xy*t/size;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float g=h+sun.z*t-texture(tH,u).r*1000.;s=min(s,.5+g/(t*.05+8.));if(s<=0.)break;}o=vec4(clamp(s,0.,1.));}`],
road:[`layout(location=0)in vec3 p;layout(location=1)in vec3 d;layout(location=2)in vec2 k;uniform mat4 vp;uniform vec2 px;uniform float wide;out vec2 v;out vec3 P;void main(){vec4 a=vp*vec4(p+vec3(0,0,14),1.),b=vp*vec4(p+d*20.+vec3(0,0,14),1.);vec2 t=normalize((b.xy/b.w-a.xy/a.w)*px+1e-5);float w=max(wide,9.*px.y*1.6/a.w);a.xy+=vec2(-t.y,t.x)/px*w*k.x*a.w;v=k;P=p;gl_Position=a;}`,
 LIT+`uniform float here;in vec2 v;in vec3 P;out vec4 o;void main(){float e=1.-smoothstep(.55,1.,abs(v.x));vec3 c=v.y<here?vec3(1.,.70,.26)*1.7:vec3(.95,.93,.88)*.8;float l=length(P-cam);o=vec4(film(c),e*(v.y<here?1.:.75)*exp(-l*.00007));}`],
dot:[`uniform mat4 vp;uniform vec3 p;uniform float size;void main(){gl_Position=vp*vec4(p,1.);gl_PointSize=size;}`,`out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(.34,.28,r),g=exp(-r*r*5.)*.75*smoothstep(1.,.7,r);o=vec4(mix(vec3(1.,.66,.22),vec3(1.,.97,.88),a),max(a,g));}`],
ground:[`layout(location=0)in vec2 g;uniform mat4 vp;uniform vec2 off;out vec3 P;${hill}void main(){P=vec3(g,hill(g));gl_Position=vp*vec4(P,1.);gl_Position.xy+=off*gl_Position.w;}`,
 LIT+SHADE+`uniform sampler2D tG,tR;in vec3 P;out vec4 o;void main(){vec3 G=normalize(vec3(P.x/75.,max(P.y,0.)/23.,1.));float e=smoothstep(-.10,.02,P.y+1.02+.05*sin(P.x*5.)+.03*sin(P.x*13.));vec3 g=pow(texture(tG,P.xy*.11).rgb,vec3(2.2))*vec3(.8,1.05,.5);g=mix(vec3(.05,.10,.02),g,.6);
  vec3 r=vec3(.105,.10,.098)*(.72+.75*texture(tR,P.xy*.42).r);float w=(1.-smoothstep(.05,.07,abs(P.y+1.38)))*(.75+.25*sin(P.x*31.)*sin(P.x*7.3));r=mix(r,vec3(.62,.60,.55),w*.8);vec3 a=mix(r,g*.8,e);
  float s=shade(P,G);vec3 V=normalize(cam-P),H=normalize(V+sun);vec3 c=a*(sunC*max(0.,dot(G,sun))*s*1.5+mix(low,top,.4)*.62)+sunC*pow(max(0.,dot(G,H)),24.)*(1.-e)*.09*s;o=vec4(film(c),1.);}`],
blade:[`layout(location=0)in vec2 b;layout(location=1)in vec4 i;uniform mat4 vp;uniform vec2 off;uniform float t;uniform vec3 cam;out float h;out vec3 c;out vec3 P;${hill}void main(){float r=fract(i.w*91.7),H=.09+.17*r*r;bool fl=i.w>.972;if(fl)H+=.10;vec3 q=vec3(i.xy,hill(i.xy));vec2 d=vec2(cos(i.z),sin(i.z));float k=b.y*b.y;q.xy+=vec2(b.x*(fl&&b.y>.7?.016:.0065*(1.-b.y*.9)),0.)+d*k*H*.45;q.x+=k*H*(.28*sin(t*1.7+i.x*.9+i.y*.6)+.14*sin(t*4.1+i.x*3.));q.z+=b.y*H;P=q;h=b.y;float m=fract(i.w*37.3);c=mix(vec3(.055,.13,.018),vec3(.17,.23,.04),m*m);if(fl&&b.y>.7)c=m<.4?vec3(.85,.62,.05):m<.8?vec3(.85,.85,.80):vec3(.42,.20,.62);gl_Position=vp*vec4(q,1.);gl_Position.xy+=off*gl_Position.w;}`,
 LIT+SHADE+`in float h;in vec3 c;in vec3 P;out vec4 o;void main(){vec3 V=normalize(cam-P);float s=shade(P,vec3(0,0,1)),b=pow(max(0.,dot(-V,sun)),3.);o=vec4(film(c*(.35+.65*h)*(sunC*s*(1.15+2.2*b)+mix(low,top,.4)*.75)),1.);}`],
body:[BONES+`uniform mat4 vp;uniform vec2 off;out vec3 P,G,R;out vec2 u;void main(){P=(mo*vec4(put(vec4(p,1.)),1.)).xyz;G=mat3(mo)*put(vec4(n.xyz,0.));u=uv;R=p;gl_Position=vp*vec4(P,1.);gl_Position.xy+=off*gl_Position.w;}`,
 LIT+NORM+SHADE+`uniform sampler2D tC,tN;uniform int kind;in vec3 P,G,R;in vec2 u;out vec4 o;void main(){vec4 t=texture(tC,u);vec3 a=pow(t.rgb,vec3(2.2)),V=normalize(cam-P),g=normalize(G);if(dot(g,V)<-.2)g=-g;vec3 n=bump(g,P,u,texture(tN,u).xy*2.-1.);float l=clamp((1.-t.a)*2.,0.,1.)*float(kind==2),w=kind==2?.28:.08,nl=clamp((dot(n,sun)+w)/(1.+w),0.,1.),s=shade(P,g),nv=max(dot(n,V),.03);
  float foot=mix(.55,1.,smoothstep(0.,.25,R.z))*(kind>0?mix(.5,1.,smoothstep(.1,.4,abs(R.x)+max(0.,R.z-.8))):1.);vec3 am=mix(low*.55,top*1.1+low*.25,n.z*.5+.5)*.85*foot;float thin=mix(1.,.6,l);vec3 c=a*am*thin+a*sunC*nl*s*1.35*thin*thin;
  float rim=pow(1.-nv,kind==2?2.4:3.4),b=pow(max(0.,dot(-V,sun)),2.);c+=(a*.6+.08)*sunC*rim*s*(.18+b*1.2);vec3 H=normalize(V+sun);c+=sunC*pow(max(0.,dot(n,H)),30.)*.10*s*(kind==2?.1:1.);o=vec4(film(c),1.);}`],
fur:[BONES+`uniform mat4 vp;uniform vec2 off;uniform sampler2D tC;out vec3 P,G,R;out vec2 u;out float t;void main(){t=float(gl_InstanceID+1)/12.;float l=clamp((1.-textureLod(tC,uv,0.).a)*2.,0.,1.);vec3 q=p+(normalize(n.xyz)-vec3(0.,.25,.55)*t*t)*t*l*.026;P=(mo*vec4(put(vec4(q,1.)),1.)).xyz;G=mat3(mo)*put(vec4(n.xyz,0.));u=uv;R=p;gl_Position=vp*vec4(P,1.);gl_Position.xy+=off*gl_Position.w;}`,
 LIT+SHADE+`uniform sampler2D tC;in vec3 P,G,R;in vec2 u;in float t;out vec4 o;vec2 h2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));vec3 r=q+dot(q,q.yzx+33.33);return fract((r.xx+r.yz)*r.zy);}
 void main(){vec4 x=texture(tC,u);float l=clamp((1.-x.a)*2.,0.,1.);vec2 k=u*95.,li=floor(k),id=vec2(0.);float best=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=li+vec2(i,j);float d=length(c+.15+.7*h2(c)-k);if(d<best){best=d;id=c;}}
  vec2 tip=h2(id+7.3),g=u*620.+(tip-.5)*t*5.,hi=floor(g),e=h2(hi);float d=length(g-hi-.3-.4*e),r=(.62+.38*tip.x)*(1.-.55*smoothstep(.15,.8,best))*(.7+.3*e.x)*min(l*1.4,1.);if(!(r>t&&d<mix(.62,.26,t/max(r,.01))))discard;
  vec3 a=pow(x.rgb,vec3(2.2)),n=normalize(G),V=normalize(cam-P);float s=shade(P,n),nl=clamp((dot(n,sun)+.35)/1.35,0.,1.),deep=mix(.50,1.08,t),rim=pow(1.-max(dot(n,V),.03),2.2),b=pow(max(0.,dot(-V,sun)),2.);vec3 am=mix(low*.55,top*1.1+low*.25,n.z*.5+.5)*.85*mix(.5,1.,smoothstep(.1,.3,abs(R.x)+max(0.,R.z-.5)));o=vec4(film(a*deep*(am+sunC*nl*s*1.35)+(a*.6+.1)*sunC*rim*s*(.2+b*1.5)*t),1.);}`],
ball:[`layout(location=0)in vec3 p;layout(location=1)in vec2 uv;uniform mat4 vp,mo;uniform vec2 off;out vec3 P,G;out vec2 u;void main(){P=(mo*vec4(p,1.)).xyz;G=mat3(mo)*p;u=uv;gl_Position=vp*vec4(P,1.);gl_Position.xy+=off*gl_Position.w;}`,
 LIT+NORM+`uniform sampler2D tC,tN;in vec3 P,G;in vec2 u;out vec4 o;void main(){vec3 g=normalize(G),V=normalize(cam-P),n=bump(g,P,u,(texture(tN,u).xy*2.-1.)*1.25);vec3 a=pow(texture(tC,u).rgb,vec3(2.2))*1.35;float s=smoothstep(-.1,.2,dot(g,sun));o=vec4(film(a*(sunC*max(0.,dot(n,sun))*s*1.7+mix(low*.35,top+low*.3,n.z*.5+.5)*.75)+low*pow(1.-max(dot(g,V),0.),4.)*.5),1.);}`],
bodyS:[BONES+`uniform mat4 vpS;void main(){gl_Position=vpS*mo*vec4(put(vec4(p,1.)),1.);}`,'void main(){}']};
// ---------- who comes, and where. x, y: where it stands, d: how much later than the first (0 to .1), dir: 1 from the left to the right. rest: what it does there, turn: how far it then looks away from the way it goes, toward whoever watches
const CAST={
 sheep:{far:5.4,look:.50,who:[{m:'sheep',x:-.55,y:.35,d:.02,rest:'stand',turn:-1.0,s:'baa_a'},{m:'sheep',x:.95,y:.95,d:0,rest:'graze',turn:.35,s:'baa_b'},{m:'sheep',x:-1.75,y:1.5,d:.05,rest:'graze',turn:-.4,coat:'c2',s:'baa_c'},{m:'sheep',x:2.1,y:2.1,d:.03,rest:'stand',turn:-.7,s:'bell_s'},{m:'sheep',x:.15,y:-.42,d:.08,rest:'graze',turn:-.25,size:.62,s:'baa_d'},{m:'sheep',x:-.7,y:2.9,d:.01,rest:'graze',turn:.9,s:'baa_b'}]},
 cow:{far:8.2,look:.86,dir:-1,who:[{m:'cow',x:.35,y:.55,d:.03,rest:'stand',turn:.75,s:'moo_a'},{m:'cow',x:-2.0,y:2.0,d:0,rest:'graze',turn:.2,coat:'c2',s:'bell_b'},{m:'cow',x:2.6,y:2.6,d:.06,rest:'stand',turn:-.3,coat:'c4',s:'moo_b'}]},
 hikers:{far:7.0,look:.98,who:[{m:'hiker_a',x:-1.35,y:-.45,d:.05,rest:'stand',turn:-1.3,s:'shout_anna_1'},{m:'hiker_c',x:-.35,y:.25,d:.03,rest:'stand',turn:-1.55,s:'shout_ueli_1'},{m:'hiker_b',x:.62,y:-.4,d:.02,rest:'stand',turn:-1.7,s:'shout_vreni_1'},{m:'hiker_d',x:1.55,y:.2,d:0,rest:'stand',turn:-1.85,s:'shout_reto_1'}]}};
const NEED=Object.keys(CAST);
async function scene(){const cv=$('#c'),g=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!g){cv.remove();return null}
 g.getExtension('EXT_color_buffer_float');const an=g.getExtension('EXT_texture_filter_anisotropic');
 const P={},prog=n=>{const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,SRC[n][0]],[g.FRAGMENT_SHADER,SRC[n][1]]]){const h=g.createShader(k);g.shaderSource(h,HEAD+s);g.compileShader(h);g.attachShader(p,h);p['s'+k]=h}g.linkProgram(p);return P[n]={p,u:null}};
 for(const n in SRC)prog(n);
 // which program, and its numbers by name: a number, a list of 2 to 4, a matrix, or [texture, place]
 const use=(n,o)=>{const q=P[n];if(!q.u){if(!g.getProgramParameter(q.p,g.LINK_STATUS))throw new Error(n+': '+g.getProgramInfoLog(q.p)+[g.VERTEX_SHADER,g.FRAGMENT_SHADER].map(k=>g.getShaderInfoLog(q.p['s'+k])).join(' '));q.u={};for(let i=0;i<g.getProgramParameter(q.p,g.ACTIVE_UNIFORMS);i++){const a=g.getActiveUniform(q.p,i),k=a.name.replace('[0]','');q.u[k]=[g.getUniformLocation(q.p,a.name),a.type]}}
  g.useProgram(q.p);set(q,o);return q},set=(q,o)=>{for(const k in o){const u=q.u[k],v=o[k];if(!u||v===undefined)continue;const[l,t]=u;if(t===g.FLOAT)g.uniform1f(l,v);else if(t===g.INT)g.uniform1i(l,v);else if(t===g.FLOAT_VEC2)g.uniform2fv(l,v);else if(t===g.FLOAT_VEC3)g.uniform3fv(l,v);else if(t===g.FLOAT_VEC4)g.uniform4fv(l,v);else if(t===g.FLOAT_MAT4)g.uniformMatrix4fv(l,false,v);else if(t===g.FLOAT_MAT3)g.uniformMatrix3fv(l,false,v);else{g.activeTexture(g.TEXTURE0+v[1]);g.bindTexture(g.TEXTURE_2D,v[0]);g.uniform1i(l,v[1])}}};
 const buf=(a,k=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(k,b);g.bufferData(k,a,g.STATIC_DRAW);return b};
 // L: [place, how many, type, normalised, stride, offset, buffer, once for each instance]
 const vao=(L,ix)=>{const v=g.createVertexArray();g.bindVertexArray(v);for(const[l,n,t,no,st,of,b,each]of L){g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(l);if(t===g.UNSIGNED_BYTE&&!no)g.vertexAttribIPointer(l,n,t,st,of);else g.vertexAttribPointer(l,n,t,no,st,of);if(each)g.vertexAttribDivisor(l,1)}if(ix)buf(ix,g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);return v};
 const tex=(src,{w,h,f=g.RGBA8,a=g.RGBA,t=g.UNSIGNED_BYTE,mip=0,wrap=g.CLAMP_TO_EDGE}={})=>{const x=g.createTexture();g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_ALIGNMENT,1);if(w)g.texImage2D(g.TEXTURE_2D,0,f,w,h,0,a,t,src);else g.texImage2D(g.TEXTURE_2D,0,f,a,t,src);for(const[k,v]of[[g.TEXTURE_WRAP_S,wrap],[g.TEXTURE_WRAP_T,wrap],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);if(mip){g.generateMipmap(g.TEXTURE_2D);if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)}return x};
 const flat=c=>tex(new Uint8Array(c),{w:1,h:1});
 // ---------- the mountain
 const m=M.model,H=await heights(m),zz=[m.low,0],n8=new Uint8Array(m.w*m.h*4),h16=new Float32Array(m.w*m.h),dx=(X1-X0)/(m.w-1),dy=(Y1-Y0)/(m.h-1);
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const i=y*m.w+x,a=(H[i+(x<m.w-1?1:0)]-H[i-(x?1:0)])/((x&&x<m.w-1?2:1)*dx),b=(H[i+(y<m.h-1?m.w:0)]-H[i-(y?m.w:0)])/((y&&y<m.h-1?2:1)*dy),l=hypot(a,b,1);n8[i*4]=(1-a/l)*127.5;n8[i*4+1]=(1-b/l)*127.5;n8[i*4+3]=255;h16[i]=(H[i]-m.low)/1000}
 const tN=tex(n8,{w:m.w,h:m.h,mip:1}),tH=tex(h16,{w:m.w,h:m.h,f:g.R16F,a:g.RED,t:g.FLOAT}),step=SMALL?4:2,gw=floor((m.w-1)/step)+1,gh=floor((m.h-1)/step)+1,gv=new Float32Array(gw*gh*2),gi=new Uint32Array((gw-1)*(gh-1)*6);
 for(let y=0,k=0,j=0;y<gh;y++)for(let x=0;x<gw;x++){gv[k++]=x/(gw-1);gv[k++]=y/(gh-1);if(x<gw-1&&y<gh-1){const a=y*gw+x;gi.set([a,a+1,a+gw,a+1,a+gw+1,a+gw],j);j+=6}}
 const land=vao([[0,2,g.FLOAT,false,0,0,buf(gv)]],gi);let tP=flat([90,105,70,255]),ready=0;
 const dw=m.w>>1,dh=m.h>>1,tD=tex(null,{w:dw,h:dh,f:g.R8,a:g.RED}),fD=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fD);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tD,0);
 const none=g.createVertexArray(),ground=(x,y)=>{const u=clamp((x-X0)/(X1-X0))*(m.w-1),v=clamp((y-Y0)/(Y1-Y0))*(m.h-1);return H[Math.round(v)*m.w+Math.round(u)]};
 const rv=new Float32Array(N*2*8),ri=new Uint32Array((N-1)*6);ROAD.forEach((p,i)=>{const d=nrm(sub(ROAD[min(N-1,i+1)],ROAD[max(0,i-1)])),z=max(p[2],ground(p[0],p[1]));for(const s of[0,1])rv.set([p[0],p[1],z,...d,s*2-1,i/(N-1)],(i*2+s)*8);if(i<N-1)ri.set([0,1,2,1,3,2].map(k=>i*2+k),i*6)});const rb=buf(rv),road=vao([[0,3,g.FLOAT,false,32,0,rb],[1,3,g.FLOAT,false,32,12,rb],[2,2,g.FLOAT,false,32,24,rb]],ri);
 // the flight: behind and above the road, never closer to the ground than CLEAR, and smooth
 const CLEAR=330,R1=soft(ROAD,240),A=soft(R1.map((p,i)=>sub(R1[min(N-1,i+190)],R1[max(0,i-190)])),200).map(d=>{const l=hypot(d[0],d[1])||1;return[d[0]/l,d[1]/l,0]});
 let eye=R1.map((p,i)=>{const d=A[i],x=p[0]-d[0]*1650,y=p[1]-d[1]*1650;let z=p[2]+820;for(let t=0;t<=1;t+=.2)z=max(z,ground(mix(x,p[0],t),mix(y,p[1],t))+CLEAR*(1-.6*t));return[clamp(x,X0+900,X1-900),clamp(y,Y0+700,Y1-700),z]});eye=soft(soft(eye,170),120);const goal=soft(R1.map((p,i)=>[p[0]+A[i][0]*900,p[1]+A[i][1]*900,p[2]+40]),140);
 pic('lite/assets/'+m.photo).catch(()=>pic('assets/'+m.photo)).then(b=>{tP=tex(b,{mip:1});ready=1;kick();if(!SMALL&&!navigator.connection?.saveData&&g.getParameter(g.MAX_TEXTURE_SIZE)>=8192)return pic('assets/'+m.photo).then(b=>{g.deleteTexture(tP);tP=tex(b,{mip:1});kick()})}).catch(()=>{});
 // ---------- the meadow
 const GX=61,GY=41,mv=[],mi=[];for(let y=0;y<GY;y++)for(let x=0;x<GX;x++){mv.push(mix(-17,17,x/(GX-1)),mix(-9,13,y/(GY-1)));if(x<GX-1&&y<GY-1){const a=y*GX+x;mi.push(a,a+1,a+GX,a+1,a+GX+1,a+GX)}}const mead=vao([[0,2,g.FLOAT,false,0,0,buf(new Float32Array(mv))]],new Uint32Array(mi));
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const BL=SMALL?9000:42000,bl=new Float32Array(BL*4);for(let i=0;i<BL;i++){const y=-1.02+7.6*Math.pow(rnd(),1.35);bl.set([(rnd()-.5)*(SMALL?9+y*1.7:17+y*1.7),y,rnd()*6.28,rnd()],i*4)}const blade=vao([[0,2,g.FLOAT,false,0,0,buf(new Float32Array([-1,0,1,0,-1,.55,1,.55,-1,.8,1,.8,0,1]))],[1,4,g.FLOAT,false,0,0,buf(bl),1]]);
 let tG=flat([80,110,50,255]),tR=flat([128,128,128,255]);const RS=SMALL?1024:2048,tS=g.createTexture(),fS=g.createFramebuffer();g.bindTexture(g.TEXTURE_2D,tS);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,RS,RS,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);for(const[k,v]of[[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.bindFramebuffer(g.FRAMEBUFFER,fS);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tS,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
 // ---------- creatures (life/pack.py says what stands in their files) and cars, fetched when one comes near
 const K={},coat=(o,c)=>o.coats[c]??=(o.coats[c]=null,pic(`assets/life/${o.name}_${c}.webp`).then(b=>{o.coats[c]=tex(b,{mip:1});kick()}).catch(()=>{}),null);
 const fetchOne=async n=>{if(K[n]!==undefined)return;K[n]=null;try{const[j,b]=await Promise.all([get(`assets/life/${n}.json`).then(r=>r.json()),get(`assets/life/${n}.bin`).then(r=>r.arrayBuffer())]),a=j.at,v=buf(new Uint8Array(b,a.verts[0],a.verts[1]*28)),nb=j.bones.length;
    K[n]={...j,nb,tall:j.size[2],wide:j.size[1],coats:{},n:j.lods[0][1],F:new Float32Array(b.slice(a.clips[0],a.clips[0]+a.clips[1]*nb*32)),kind:n==='sheep'?2:n==='cow'?1:0,vao:vao([[0,3,g.FLOAT,false,28,0,v],[1,4,g.BYTE,true,28,12,v],[2,2,g.UNSIGNED_SHORT,true,28,16,v],[3,4,g.UNSIGNED_BYTE,false,28,20,v],[4,4,g.UNSIGNED_BYTE,true,28,24,v]],new Uint32Array(b,a.index[0],a.index[1]))};K[n].coats.n=null;pic(`assets/life/${n}_n.webp`).then(b=>{K[n].nor=tex(b,{mip:1});kick()}).catch(()=>{});kick()}catch(e){console.warn(n,e)}};
 // its bones: so far through the walk (w: how much of it), and for the rest what it does on the spot. rows of three by four
 const frame=(o,c,t)=>{const k=o.clips[c],x=((t%k.n)+k.n)%k.n,a=floor(x);return[k.first+a,k.first+(a+1)%k.n,x-a]};
 const bones=(o,steps,w,rest,t)=>{const B=o.bn??=new Float32Array(480),W=o.clips.walk,f=frame(o,'walk',steps*W.n),r=frame(o,rest,t*o.clips[rest].fps),L=[[f[0],w*(1-f[2])],[f[1],w*f[2]],[r[0],(1-w)*(1-r[2])],[r[1],(1-w)*r[2]]].filter(l=>l[1]>1e-4),F=o.F;
  for(let i=0;i<o.nb;i++){let q=[0,0,0,0],p=[0,0,0],r0=null;for(const[f,k]of L){const j=(f*o.nb+i)*8,s=r0===null||F[j]*F[r0]+F[j+1]*F[r0+1]+F[j+2]*F[r0+2]+F[j+3]*F[r0+3]>=0?k:-k;r0??=j;for(let c=0;c<4;c++)q[c]+=F[j+c]*s;for(let c=0;c<3;c++)p[c]+=F[j+4+c]*k}const[a,x,y,z]=nrm(q);B.set([1-2*(y*y+z*z),2*(x*y-a*z),2*(x*z+a*y),p[0],2*(x*y+a*z),1-2*(x*x+z*z),2*(y*z-a*x),p[1],2*(x*z-a*y),2*(y*z+a*x),1-2*(x*x+y*y),p[2]],i*12)}return B};
 const hillAt=(x,y)=>-(y>0?y*y:0)/46-x*x/150+.05*sin(x*.7+y*.4)*sst(-.9,1.5,y);
 // where somebody is after so much of the section, how far he has walked, and how much he still walks
 const place=(a,q,dir,wide)=>{const from=-dir*(wide+1.5),to=dir*(wide+1.5),x=q<.5?mix(from,a.x,sst(.12+a.d,.40+a.d*.8,q)):mix(a.x,to,sst(.66-a.d*.4,.96,q)),w=clamp(abs(x-a.x)/.55);return{x,y:a.y,z:hillAt(x,a.y),go:(x-from)*dir,w,turn:-dir*PI/2+(a.turn||0)*(1-w)}};
 const model=(o,s=1)=>{const c=cos(o.turn)*s,d=sin(o.turn)*s;return new Float32Array([c,d,0,0,-d,c,0,0,0,0,s,0,o.x,o.y,o.z,1])};
 // ---------- four balls of stone and grass
 const BALLS=[['cliff_side','assets-kueblis/','Cliff Side'],['rock_face_03','assets-kueblis/','Rock Face 03'],['rocks_ground_02','assets/','Rocks Ground 02'],['withered_grass','assets-kueblis/','Withered Grass']].map(([n,d,t])=>{const e=document.createElement('div');e.className='tag';e.textContent=t;e.setAttribute('aria-hidden','true');document.body.append(e);return{n,d,e}});let ball=null;
 const balls=()=>{if(ball)return;const v=[],ix=[],a=64,b=40;for(let y=0;y<=b;y++)for(let x=0;x<=a;x++){const f=x/a*2*PI,t=y/b*PI;v.push(sin(t)*cos(f),sin(t)*sin(f),cos(t),x/a*2,y/b);if(x<a&&y<b){const i=y*(a+1)+x;ix.push(i,i+a+1,i+1,i+1,i+a+1,i+a+2)}}const q=buf(new Float32Array(v));ball={n:ix.length,vao:vao([[0,3,g.FLOAT,false,20,0,q],[1,2,g.FLOAT,false,20,12,q]],new Uint32Array(ix))};
  for(const o of BALLS)Promise.all(['_d','_n'].map(k=>pic(o.d+o.n+k+'.jpg'))).then(([c,n])=>{o.t=[tex(c,{mip:1,wrap:g.REPEAT}),tex(n,{mip:1,wrap:g.REPEAT})];kick()}).catch(()=>{})};
 let once=0;const meadow=()=>{if(once++)return;pic('lite/assets/pasture_d.jpg').then(b=>{tG=tex(b,{mip:1,wrap:g.REPEAT});kick()}).catch(()=>{});pic('lite/assets/asphalt_01_d.jpg').then(b=>{tR=tex(b,{mip:1,wrap:g.REPEAT});kick()}).catch(()=>{})};
 let cw=0,ch=0,sunWas=[0,0,0],offX=0,far=5.4,look=.5,last=0,hits=[];
 const draw=(y,t,dt)=>{const cs=getComputedStyle(cv),W=parseFloat(cs.width),Hh=parseFloat(cs.height),dpr=min(devicePixelRatio||1,SMALL?1.5:2,sqrt(3.4e6/(W*Hh)));if(cw!==Math.round(W*dpr)||ch!==Math.round(Hh*dpr)){cw=cv.width=Math.round(W*dpr);ch=cv.height=Math.round(Hh*dpr)}
  const p=way(y),near=sst(S.cars.a-vh*1.3,S.cars.a-vh*.25,y)*(1-sst(S.cars.a+S.cars.film-vh*.25,S.cars.a+S.cars.film+vh*.9,y)),asp=W/Hh,fy=asp>1?1.75:1.5,fx=fy/asp,c=at(eye,p),to=at(goal,p),F=nrm(sub(to,c)),L=toDay(light(p),near,Math.atan2(F[0],F[1]));const sway=CALM?0:sin(t*.11)*45*(1-near);c[0]+=-F[1]*sway;c[1]+=F[0]*sway;
  // under the film: the film's own camera, and its lens, for a picture that fills the window as the film does
  const o=from(y),FA=fm?fm.size[0]/fm.size[1]:asp,kx=o?o[6]*(asp>FA?1:FA/asp):fm&&near>0?mix(fx,fm.down[0][6]*(asp>FA?1:FA/asp),near):fx,ky=kx*asp;if(o)for(let i=0;i<3;i++){c[i]=o[i];to[i]=o[i]+o[i+3]*2000}
  // at the end the eye is lifted to the sun
  const lift=sst(.93,1,p);to[2]+=lift*900;const V=view(c,to),far_=60000,vp=mul(lens(kx,ky,30,far_),V),head=Math.atan2(F[0],F[1])+L.turn,up=L.up*PI/180,sun=[sin(head)*cos(up),cos(head)*cos(up),sin(up)],sunC=L.sun.map(v=>v*L.pow),lit={top:L.top,low:L.low,sunC,sun,cam:c};
  g.disable(g.BLEND);if(dot(sun,sunWas)<.99997){sunWas=sun;g.bindFramebuffer(g.FRAMEBUFFER,fD);g.viewport(0,0,dw,dh);g.disable(g.DEPTH_TEST);use('dark',{tH:[tH,0],sun,size:[X1-X0,Y1-Y0]});g.bindVertexArray(none);g.drawArrays(g.TRIANGLES,0,3)}
  // ---------- who is on the meadow
  let rise=0,sec=null,best=0;for(const n of NEED){const q=act(n,y);if(q>-.35&&q<1.2){meadow();for(const a of CAST[n].who)fetchOne(a.m)}if(q>0&&q<1){const w=1-abs(q-.5)*2;if(w>best){best=w;sec=n}}}
  {const a=S.sheep.a,b=S.hikers.a+S.hikers.h;rise=sst(a-vh*.95,a-vh*(NARROW()?.45:-.1),y)*(1-sst(b-vh*1.25,b-vh*.35,y))}
  const wide=asp>1.05,on=[];if(sec){const C=CAST[sec],k=clamp(dt*(last?3.5:1e9));far=mix(far,C.far*(wide?1:1.12),k);look=mix(look,C.look,k)}
  const side=e=>S[e].e.classList.contains('r')?-1:1,qB=act('rock',y),nearB=qB>-.4&&qB<1.2;if(nearB)balls();const cur=sec||(qB>0&&qB<1?'rock':'land');offX=mix(offX,wide?side(cur)*.40:0,clamp(dt*(last?2.6:1e9)));last=1;
  const f2=wide?2.75:min(2.75,asp*2.95),cam=[0,-far,.75+.10*far],vT=[0,1,look],vp2=mul(lens(f2/asp,f2,.3,60),view(cam,vT)),off=[offX,(wide?-.16:-.34)-(1-rise)*2.3];
  const s2=nrm([.66,mix(-.42,.52,sst(.15,.55,p)),mix(.62,.34,sst(.1,.55,p))]),vpS=(()=>{const r=6.4,v=view(s2.map((a,i)=>a*14+[0,.8,.4][i]),[0,.8,.4]);return mul([1/r,0,0,0,0,1/(r*.62),0,0,0,0,-2/28,0,0,0,-1.0,1],v)})(),lit2={...lit,sun:s2,cam,off,vp:vp2,vpS,tS:[tS,5]};
  hits=[];if(rise>.01)for(const n of NEED){const q=act(n,y);if(q<=0||q>=1)continue;const C=CAST[n];for(const a of C.who){const o=K[a.m];if(!o)continue;const half=far*asp/f2,s=place(a,q,C.dir||1,half*(1+abs(offX))+a.y*.4+1);if(!wide)s.x-=a.x*.46*(1-s.w);if(abs(s.x)>half*1.9+4)continue;const k=a.size||1;on.push({a,o,s,mo:model(s,k),b:Float32Array.from(bones(o,s.go/(o.clips.walk.stride*k),s.w,a.rest,CALM?1:t+a.x*3))});
    const z=vp2,h=[s.x,s.y,s.z+o.tall*k*.5],w=z[3]*h[0]+z[7]*h[1]+z[11]*h[2]+z[15],X=(z[0]*h[0]+z[4]*h[1]+z[8]*h[2]+z[12])/w+off[0],Y=(z[1]*h[0]+z[5]*h[1]+z[9]*h[2]+z[13])/w+off[1];hits.push({x:(X*.5+.5)*W,y:(.5-Y*.5)*Hh,r:max(26,max(o.tall,o.wide)*k*.55*f2/w*Hh*.5),d:s.y,s:a.s})}}
  if(rise>.01){g.bindFramebuffer(g.FRAMEBUFFER,fS);g.viewport(0,0,RS,RS);g.enable(g.DEPTH_TEST);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,2);for(const{o,mo,b}of on){use('bodyS',{vpS,mo,bn:b});g.bindVertexArray(o.vao);g.drawElements(g.TRIANGLES,o.n,g.UNSIGNED_INT,0)}g.disable(g.POLYGON_OFFSET_FILL)}
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,cw,ch);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);g.disable(g.DEPTH_TEST);
  const ray=[V[0]/kx,V[4]/kx,V[8]/kx,V[1]/ky,V[5]/ky,V[9]/ky,-V[2],-V[6],-V[10]];use('sky',{...lit,ray});g.bindVertexArray(none);g.drawArrays(g.TRIANGLES,0,3);
  g.enable(g.DEPTH_TEST);const qL=act('land',y),scan=qL>.02&&qL<.99?mix(0,1,sst(.10,.34,qL))<1?mix(30000,0,sst(.06,.28,qL)):mix(0,30000,Math.pow(clamp((qL-.40)/.38),2)):30000;use('land',{...lit,vp,box:[X0,Y0,X1,Y1],zz,tH:[tH,0],tN:[tN,1],tP:[tP,2],tD:[tD,3],scan:max(1,scan),ready});g.bindVertexArray(land);g.drawElements(g.TRIANGLES,gi.length,g.UNSIGNED_INT,0);
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);use('road',{...lit,vp,px:[cw/2,ch/2],wide:1.5*dpr,here:rode(y)});g.bindVertexArray(road);g.drawElements(g.TRIANGLES,ri.length,g.UNSIGNED_INT,0);
  if(!(o&&shown>0)){g.disable(g.DEPTH_TEST);use('dot',{vp,p:spot(rode(y)),size:46*dpr});g.bindVertexArray(none);g.drawArrays(g.POINTS,0,1);g.enable(g.DEPTH_TEST)}
  g.disable(g.BLEND);g.depthMask(true);
  if(rise>.01){g.clear(g.DEPTH_BUFFER_BIT);use('ground',{...lit2,tG:[tG,0],tR:[tR,1]});g.bindVertexArray(mead);g.drawElements(g.TRIANGLES,mi.length,g.UNSIGNED_INT,0);
   for(const{a,o,s,mo,b}of on){g.bindVertexArray(o.vao);const c_=coat(o,a.coat||'c');if(!c_||!o.nor)continue;use('body',{...lit2,mo,bn:b,tC:[c_,0],tN:[o.nor,1],kind:o.kind});g.drawElements(g.TRIANGLES,o.n,g.UNSIGNED_INT,0);if(o.fur){use('fur',{...lit2,mo,bn:b,tC:[c_,0]});g.drawElementsInstanced(g.TRIANGLES,o.n,g.UNSIGNED_INT,0,12)}}
   use('blade',{...lit2,t:CALM?0:t});g.bindVertexArray(blade);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,7,BL)}
  // ---------- the balls float in from below, one after the other
  if(ball)g.clear(g.DEPTH_BUFFER_BIT);BALLS.forEach((o,i)=>{const q=qB,in_=sst(.14+i*.03,.36+i*.03,q),out=sst(.68+i*.02,.94,q),X=wide?(i%2?1:-1)*1.18:(i%2?1:-1)*.98,Z=(i<2?1:-1)*(wide?1.12:1.08)+.1,z=Z+(in_-1)*7+out*7+(CALM?0:.05*sin(t*.8+i*1.7)),show=ball&&o.t&&q>.05&&q<.97;let op=0;
   if(show){const cam=[0,-8.6,0],vb=mul(lens(2.75/asp,2.75,.3,60),view(cam,[0,0,0])),r=.88,a=i+q*7+(CALM?0:t*.12),off=[offX,wide?.03:.0],k=wide?1:min(1,asp*1.45),mo=new Float32Array([r*k*cos(a),r*k*sin(a),0,0,-r*k*sin(a),r*k*cos(a),0,0,0,0,r*k,0,X*k,0,z*k,1]);use('ball',{...lit,sun:nrm([.62,-.55,.5]),cam,off,vp:vb,mo,tC:[o.t[0],0],tN:[o.t[1],1]});g.bindVertexArray(ball.vao);g.drawElements(g.TRIANGLES,ball.n,g.UNSIGNED_INT,0);
    op=in_*(1-out);o.e.style.transform=`translate(${((X*k*2.75/asp/8.6+off[0])*.5+.5)*W}px,${(.5-(((z-r-.03)*k)*2.75/8.6+off[1])*.5)*Hh}px)`}o.e.style.opacity=op>.9?1:op*op})};
 // where the camera of the mountain is at such a place of the road (k2/creditsfilm.py begins and ends there)
 const flight=p=>{const c=at(eye,p),asp=vw/vh;return{c,F:nrm(sub(at(goal,p),c)),fx:asp>1?1.75/asp:1.5/asp}};
 const spot=p=>{const h=at(ROAD,p);return[h[0],h[1],max(h[2],ground(h[0],h[1]))+16]};
 return{draw,flight,spot,hit:(x,y)=>hits.filter(h=>hypot(x-h.x,y-h.y)<h.r).sort((a,b)=>a.d-b.d)[0]}}
// ---------- the pictures: as long as something moves by itself, and not while nobody looks
let stage=null,pos=scrollY,then=0,due=0,left=0;const kick=(n=90)=>{left=max(left,n);if(!due&&!document.hidden)due=requestAnimationFrame(tick)};
const tick=now=>{due=0;const dt=min(.1,(now-then)/1000||.016);then=now;const y=scrollY;pos=CALM||abs(y-pos)>vh*3?y:mix(pos,y,1-exp(-dt*9));if(abs(pos-y)<.3)pos=y;words(pos,dt);
 // behind the pictures of the rider nothing has to be drawn
 const a=S.rider.a,covered=pos>=a&&pos<=a+S.rider.h-vh||shown>.995;try{if(!covered&&stage)stage.draw(pos,now/1000,dt)}catch(e){console.error(e);stage=null;$('#c')?.remove();return}
 left--;if(!CALM&&!covered||shown>0&&!still||left>0||pos!==y)due=requestAnimationFrame(tick)};
addEventListener('scroll',()=>kick(20),{passive:true});addEventListener('resize',()=>kick());document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();kick()});
const over=e=>!e.target.closest?.('.p,a,button')&&(shown>.5?at_>=0&&{s:kinds[at_].querySelector('.play').dataset.s}:stage?.hit(e.clientX,e.clientY));addEventListener('pointermove',e=>{if(e.pointerType==='mouse')document.documentElement.style.cursor=over(e)?'pointer':''},{passive:true});
addEventListener('click',e=>{const h=over(e);if(h){const b=document.querySelector(`[data-s="${h.s}"]`);if(b&&who!==b)play(b)}});
words(scrollY);scene().then(s=>{stage=s;lay();pos=scrollY;kick();window.CREDITS={ready:true,flight:s?.flight}}).catch(e=>{console.error(e);$('#c')?.remove();window.CREDITS={error:String(e)}});
