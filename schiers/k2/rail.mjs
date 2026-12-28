// what stands over a road with measured lists besides houses: the railway (rail.json, albula/real/rail.py) with its bridges, its track where it runs near the road, its masts and the mouths of its tunnels, and rock that hangs over the road (rock.json, albula/real/rock.py). town.mjs calls it. nothing is built where the survey has no such list
// measured: the line of the track, how high it lies, where a bridge begins and ends, the outer face of the rock. chosen: how many arches a bridge has and how wide they are, by its height, since nothing tells, and how high the rock stands above the asphalt
import fs from 'fs';import {path,edge,ground,foot,hAt,W,toXY,inside,over,dist,grid,decks} from './land.mjs';import {DIR} from './place.mjs';import {cable} from './alp.mjs';
const BASE=690,{mix,clamp,nrm,cross,sub,sst,noise}=W,Z=[0,0,1],read=n=>fs.existsSync(DIR+n)?JSON.parse(fs.readFileSync(DIR+n)):[];
export const LIST=read('rail.json').map(([kind,p,s,d])=>({kind,s,d,p:p.map(([e,n,z])=>[...toXY(e,n),z-BASE])}));
const PTS=[];for(let s=0;s<path.len;s+=12){const p=path.at(s);PTS.push([p.x,p.y,s])}
const away=(x,y)=>{const d=inside(x,y)?grid(dist,x,y):1e3;return d<60?d:Math.sqrt(PTS.reduce((b,p)=>Math.min(b,(p[0]-x)**2+(p[1]-y)**2),1e18))};
// whether a bridge of the railway passes over a place: there its bed of ballast does not lie on the land
const HIGH=new Set();for(const o of LIST)if(o.kind===1)for(const[x,y]of o.p)for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)HIGH.add(Math.floor(x+i)*1e5+Math.floor(y+j));
export const bridged=(x,y)=>HIGH.has(Math.floor(x)*1e5+Math.floor(y));
// a line at even steps with its direction, and how far it has come
const steps=(P,h)=>{const o=[];let way=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/h));for(let k=i>1?1:0;k<=n;k++){const t=k/n;o.push({x:mix(a[0],b[0],t),y:mix(a[1],b[1],t),z:mix(a[2],b[2],t),t:way+L*t})}way+=L}o.forEach((q,i)=>{const a=o[Math.max(0,i-3)],b=o[Math.min(o.length-1,i+3)];q.f=nrm([b.x-a.x,b.y-a.y,0]);q.r=[q.f[1],-q.f[0],0]});return o};
const HW=2.35,RAILS=.53;
export function put({m,K,face,box,PK,boxes,walls,blocks}){const STONE=PK(.47,.44,.38),n_={arches:0,bridges:0,track:0,mouths:0,rows:0};
  const quad=(P,uv,k,r,w,out)=>{const n=nrm(cross(sub(P[1],P[0]),sub(P[2],P[0]))),d=n[0]*out[0]+n[1]*out[1]+n[2]*out[2];if(d>=0)face(P,uv,k,r,w,n);else face([P[1],P[0],P[3],P[2]],[uv[1],uv[0],uv[3],uv[2]],k,r,w,n.map(v=>-v))};
  // two rails, and sleepers where one comes near enough to see them
  const track=(Q,near)=>{for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i],at=(q,u,z)=>[q.x+q.r[0]*u,q.y+q.r[1]*u,q.z+z];for(const c of[-RAILS,RAILS]){quad([at(a,c-.035,.15),at(b,c-.035,.15),at(b,c+.035,.15),at(a,c+.035,.15)],[[a.t,0],[b.t,0],[b.t,.07],[a.t,.07]],5,.5,0,Z);for(const o of[1,-1])quad([at(a,c+o*.035,0),at(b,c+o*.035,0),at(b,c+o*.035,.15),at(a,c+o*.035,.15)],[[a.t,0],[b.t,0],[b.t,.15],[a.t,.15]],11,.5,PK(.10,.065,.045),a.r.map(v=>v*o))}}
    if(near){let e=0;for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i];for(;e<=b.t;e+=.66){const t=clamp((e-a.t)/(b.t-a.t||1),0,1),x=mix(a.x,b.x,t),y=mix(a.y,b.y,t),z=mix(a.z,b.z,t);box([x-a.r[0]*.95-a.f[0]*.11,y-a.r[1]*.95-a.f[1]*.11,z-.05],a.r,a.f,Z,1.9,.22,.10,7,.3,0,1,'z')}}}};
  // masts beside the track with the wire over it
  const MAST=[];const masts=(Q,o)=>{let last=null;const L=Q.at(-1).t,n=Math.max(1,Math.round(L/42));for(let k=0;k<=n;k++){const q=Q.reduce((a,b)=>Math.abs(b.t-L*k/n)<Math.abs(a.t-L*k/n)?b:a),d=away(q.x,q.y);if(d>170){last=null;continue}const u=o*(HW-.1),x=q.x+q.r[0]*u,y=q.y+q.r[1]*u;const top=[q.x,q.y,q.z+6.0],low=[q.x,q.y,q.z+5.15];
      if(d>6&&!MAST.some(p=>Math.hypot(p[0]-x,p[1]-y)<16)&&away(x,y)>edge(foot(x,y).s)+1){MAST.push([x,y]);box([x-.08,y-.08,q.z-1.2],[1,0,0],[0,1,0],Z,.16,.16,7.9,5,.35,0,1,'Z');const c=[-q.r[0]*o,-q.r[1]*o,0];box([x,y,q.z+6.2],c,q.f,Z,HW+.1,.05,.06,5,.35);box([x,y,q.z+5.2],nrm([c[0],c[1],.38]),q.f,Z,HW+.2,.04,.05,5,.35)}
      if(last){cable(last.top,top,.35,.006);cable(last.low,low,.05,.006)}last={top,low}}};
  for(const o of LIST){
    if(o.kind===1)bridge(o);
    else if(o.kind===0)open(o);
    else mouth(o)}
  // ---------- the track on the ground, where it comes near the road: a bank of ballast of its own, over the bed that the register shows
  function open(o){const P=o.p.map(q=>[...q,away(q[0],q[1])]);for(let i=0;i<P.length;){if(P[i][3]>75){i++;continue}let j=i;while(j<P.length&&P[j][3]<=75)j++;let q=[];const flush=()=>{if(q.length>3)lay(q);q=[]};
      for(let k=i;k<j;k++){const[x,y,z,d]=P[k],f=d<12?foot(x,y):null;if(f&&f.d<edge(f.s)+2.7&&!(over(f.s)>.5)){flush();continue}q.push([x,y,Math.max(z+.05,hAt(x,y)+.22)])}flush();i=j}
    if(P.length>8){const Q=steps(P.map(p=>p.slice(0,3)),2);masts(Q,1)}}
  function lay(P){for(let it=0;it<2;it++)P=P.map((p,i)=>[p[0],p[1],i&&i<P.length-1?(P[i-1][2]+2*p[2]+P[i+1][2])/4:p[2]]);const Q=steps(P,2);let last=null;n_.track+=Q.at(-1).t;
    for(const q of Q){const row=[-2.6,-1.45,0,1.45,2.6].map(u=>{const x=q.x+q.r[0]*u,y=q.y+q.r[1]*u,z=Math.abs(u)>2?Math.min(hAt(x,y)-.12,q.z-.35):q.z;return[x,y,z]});if(last)for(let i=0;i<4;i++)quad([last[i],row[i],row[i+1],last[i+1]],[[0,q.t],[0,q.t+2],[1,q.t+2],[1,q.t]],10,.5,0,Z);last=row}
    const d=Math.min(...Q.map(q=>away(q.x,q.y)));track(Q,d<34);for(let i=2;i<Q.length;i+=4)if(away(Q[i].x,Q[i].y)<50)boxes.push([Q[i].x,Q[i].y,Q[i].r[0],Q[i].r[1],2.2,4.2])}
  // ---------- a bridge: walls of stone with arches between piers, or a slab on two walls where it is short or low. where the road passes below, an opening stands over it
  function bridge(o){const a0=o.p[0],a1=o.p[1],b0=o.p.at(-1),b1=o.p.at(-2),ex=(a,b,d)=>{const L=Math.hypot(a[0]-b[0],a[1]-b[1]);return[a[0]+(a[0]-b[0])/L*d,a[1]+(a[1]-b[1])/L*d,a[2]]},EX=5,Q=steps([ex(a0,a1,EX),...o.p,ex(b0,b1,EX)],1),L=Q.at(-1).t,at=t=>{const i=clamp(Q.findIndex(q=>q.t>=t),1,Q.length-1),a=Q[i-1],b=Q[i],k=clamp((t-a.t)/(b.t-a.t||1),0,1);return{x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),z:mix(a.z,b.z,k),f:a.f,r:a.r,t}},P=(q,u,z)=>[q.x+q.r[0]*u,q.y+q.r[1]*u,z],low=q=>Math.min(...[-HW,0,HW].map(u=>{const p=P(q,u);return hAt(p[0],p[1])}));
    n_.bridges++;const h=Q.map(q=>q.z-low(q)),far=o.d,H=Math.max(...h);let ra=1e9,rb=-1e9;for(const q of Q)for(const u of[-HW,0,HW]){const[x,y]=P(q,u);if(!inside(x,y)||grid(dist,x,y)>14)continue;const f=foot(x,y);if(f.d<edge(f.s)+1){ra=Math.min(ra,q.t);rb=Math.max(rb,q.t)}}
    const cross_=rb>ra,slab=L-2*EX<=15||H<4.2,deck=slab?.95:1.2,open=[];
    if(slab)open.push({a:Math.min(EX+.6,cross_?ra:1e9),b:Math.max(L-EX-.6,cross_?rb:-1e9),rise:0});
    else{const pit=H>18?17:H>9?12.5:9.5,pier=clamp(pit*.15,1.5,2.6);let ta=Q[h.findIndex(v=>v>2.6)].t,tb=Q[h.findLastIndex(v=>v>2.6)].t;const add=(a,b)=>{const hm=Math.min(...Q.filter(q=>q.t>=a&&q.t<=b).map(q=>q.z-low(q)));open.push({a,b,rise:Math.min((b-a)/2,Math.max(.8,(hm-deck)*.6))})};
      if(cross_){const c=(ra+rb)/2,w=Math.max(pit-pier,rb-ra+.6);add(c-w/2,c+w/2);const q=open[0],qh=at(c),top=qh.z-deck-low(qh),e=clamp((rb-ra)/w,0,.98),k=1-Math.sqrt(1-e*e);if(top-q.rise*k<4.4)q.rise=Math.max(.3,(top-4.4)/Math.max(k,.05));   // high enough at both edges of the road
        for(const s of[-1,1]){const room=s<0?c-w/2-pier-ta:tb-(c+w/2+pier),n=Math.max(0,Math.round(room/pit)),p=n?room/n:0;for(let i=0;i<n;i++){const u=s<0?c-w/2-pier-(i+1)*p:c+w/2+pier+i*p;s<0?add(u+pier,u+p):add(u,u+p-pier)}}}
      else{const n=Math.max(1,Math.round((tb-ta+pier)/pit)),p=(tb-ta+pier)/n;for(let i=0;i<n;i++)add(ta+i*p,ta+(i+1)*p-pier)}open.sort((a,b)=>a.a-b.a);n_.arches+=open.length}
    const soffit=(g,t,z)=>{const e=clamp((t-(g.a+g.b)/2)/((g.b-g.a)/2),-1,1);return z-deck-g.rise*(1-Math.sqrt(1-e*e))},T=new Set([0,L]);for(let t=0;t<L;t+=2)T.add(t);for(const g of open){const n=g.rise?12:Math.ceil((g.b-g.a)/3);for(let i=0;i<=n;i++)T.add(g.rise?(g.a+g.b)/2-(g.b-g.a)/2*Math.cos(Math.PI*i/n):mix(g.a,g.b,i/n))}
    const C=[...T].filter(t=>!open.some(g=>t>g.a+1e-6&&t<g.b-1e-6&&t%2===0&&g.rise)).sort((a,b)=>a-b),k=slab?11:2,w=slab?PK(.36,.355,.34):0;let foot_=null;
    for(let i=1;i<C.length;i++){if(C[i]-C[i-1]<.02)continue;const a=at(C[i-1]),b=at(C[i]),mid=(C[i-1]+C[i])/2,g=open.find(g=>mid>g.a&&mid<g.b),za=g?soffit(g,a.t,a.z):low(a)-1.2,zb=g?soffit(g,b.t,b.z):low(b)-1.2,kk=g||!slab?k:2,ww=g||!slab?w:0;
      for(const s of[1,-1])quad([P(a,s*HW,za),P(b,s*HW,zb),P(b,s*HW,b.z),P(a,s*HW,a.z)],[[a.t,za-a.z],[b.t,zb-b.z],[b.t,0],[a.t,0]],kk,.55,ww,a.r.map(v=>v*s));
      if(g)quad([P(a,-HW,za),P(b,-HW,zb),P(b,HW,zb),P(a,HW,za)],[[0,a.t],[0,b.t],[HW*2,b.t],[HW*2,a.t]],k,.45,w,[0,0,-1])}
    for(const g of open)for(const[t,s]of[[g.a,1],[g.b,-1]]){const q=at(t),z0=low(q)-1.2,z1=soffit(g,t,q.z);if(z1>z0)quad([P(q,-HW,z0),P(q,HW,z0),P(q,HW,z1),P(q,-HW,z1)],[[0,z0-q.z],[HW*2,z0-q.z],[HW*2,z1-q.z],[0,z1-q.z]],2,.5,0,q.f.map(v=>v*s))}
    // the piers beside the road stop whoever falls against them, and the camera
    const solid=[[0,open[0]?.a??L],...open.map((g,i)=>[g.b,open[i+1]?.a??L])];for(const[a,b]of solid)for(let t=a;t<b-.3;t+=6){const e=Math.min(b,t+6),q=at((t+e)/2);if(away(q.x,q.y)<28){walls.push([q.x,q.y,q.r[0],q.r[1],HW,(e-t)/2,q.z-.4,q.z,0]);boxes.push([q.x,q.y,q.r[0],q.r[1],HW+.3,(e-t)/2+.3]);blocks.push([q.x,q.y,HW+.8])}}
    // what it shades
    if(far<140)for(let t=4;t<L;t+=8){const q=at(t);if(open.some(g=>q.t>g.a-4&&q.t<g.b+4))decks.push({x:q.x,y:q.y,d:q.f,e:q.r,hw:HW+.15,hl:4.1,z:q.z-deck,s:o.s})}
    // its top: a course of cut stone along either side, the ballast between them, the track, a railing
    const S=Q.filter((_,i)=>i%2===0||i===Q.length-1),z1=.16;for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i],uv=(p,q)=>[[a.t,p],[b.t,p],[b.t,q],[a.t,q]];quad([P(a,-HW+.4,a.z-.04),P(b,-HW+.4,b.z-.04),P(b,HW-.4,b.z-.04),P(a,HW-.4,a.z-.04)],[[0,a.t],[0,b.t],[1,b.t],[1,a.t]],10,.5,0,Z);
      for(const s of[1,-1]){const R=a.r.map(v=>v*s),e=[[HW+.16,-.34,HW+.16,z1,R],[HW+.16,z1,HW-.42,z1,Z],[HW-.42,z1,HW-.42,-.2,R.map(v=>-v)],[HW-.02,-.34,HW+.16,-.34,[0,0,-1]]];for(const[u0,y0,u1,y1,n]of e)quad([P(a,s*u0,a.z+y0),P(b,s*u0,b.z+y0),P(b,s*u1,b.z+y1),P(a,s*u1,a.z+y1)],uv(0,.5),11,.6,STONE,n);
        if(far<170&&H>3.5){box([P(a,s*(HW-.08),0)[0]-.025,P(a,s*(HW-.08),0)[1]-.025,a.z+z1-.05],[1,0,0],[0,1,0],Z,.05,.05,1.1,5,.4,0,1,'z');const p=P(a,s*(HW-.08),a.z+z1),q=P(b,s*(HW-.08),b.z+z1),l=Math.hypot(...sub(q,p)),d=nrm(sub(q,p));for(const v of[.55,1.02])box([p[0],p[1],p[2]+v],d,a.r,Z,l,.04,.04,5,.4)}}}
    track(S,far<34);masts(Q,-1)}
  // ---------- the mouth of a tunnel: a wall of stone with a dark arch
  function mouth({p:[i,o]}){n_.mouths++;const f=nrm([o[0]-i[0],o[1]-i[1],0]),r=[f[1],-f[0],0],z=o[2],at=(u,v,h)=>[i[0]+r[0]*u+f[0]*v,i[1]+r[1]*u+f[1]*v,z+h],A=[];for(let k=0;k<=12;k++){const t=Math.PI*k/12;A.push([2.15*Math.cos(t),3.0+2.15*Math.sin(t)])}const R_=[[2.15,-.6],...A,[-2.15,-.6]],O_=R_.map(([u,h],k)=>k===0?[4.4,-1.6]:k===R_.length-1?[-4.4,-1.6]:[clamp(u*2.05,-4.4,4.4),Math.abs(u)>2.1?Math.max(h,3.0):6.9]);
    for(let k=1;k<R_.length;k++){const a=R_[k-1],b=R_[k],c=O_[k-1],d=O_[k];quad([at(...[a[0],.6,a[1]]),at(b[0],.6,b[1]),at(d[0],.6,d[1]),at(c[0],.6,c[1])],[a,b,d,c],2,.55,0,f);quad([at(a[0],.6,a[1]),at(b[0],.6,b[1]),at(b[0],-1.6,b[1]),at(a[0],-1.6,a[1])],[[0,a[1]],[0,b[1]],[2,b[1]],[2,a[1]]],2,.5,0,[r[0]*-(a[0]+b[0]),r[1]*-(a[0]+b[0]),-(a[1]+b[1]-6)]);quad([at(a[0],-1.5,a[1]),at(b[0],-1.5,b[1]),at(0,-1.5,2),at(0,-1.5,2)],[[0,0],[1,0],[1,1],[0,1]],11,.5,PK(.004,.004,.004),f)}
    box(at(-4.5,-1.6,6.9),r,f,Z,9,2.35,.35,11,.6,STONE);for(const s of[1,-1])box(at(s>0?4.4:-4.45,-1.6,-1.6),r,f,Z,.05,2.2,8.5,2,.5)}
  // ---------- rock over the road: from the foot of the wall on the right up to the ceiling, out to the lip, and up the outer face as the laser saw it. a little rough
  const ROCKS=read('rock.json');for(const R of ROCKS){const n=R.z.length,U=R.U,du=U[1]-U[0],rows=[],lip=[];
    for(let i=0;i<n;i++){const s=R.from+i,p=path.at(s),T=R.z[i].map(v=>v-BASE-p.z);let j=T.findIndex((v,q)=>U[q]>-5.5&&v>3.6);if(j<0)j=U.length-1;lip.push(Math.min(U[j],edge(s)+.75))}
    let L=lip.map((_,i)=>{const q=lip.slice(Math.max(0,i-2),i+3).sort((a,b)=>a-b);return q[q.length>>1]});L=L.map((_,i)=>(L[Math.max(0,i-1)]+2*L[i]+L[Math.min(n-1,i+1)])/4);
    for(let i=0;i<n;i++){const s=R.from+i,p=path.at(s),e=edge(s),T=R.z[i].map(v=>v-BASE-p.z);for(let q=1;q<T.length;q++)if(U[q]>L[i])T[q]=Math.max(T[q],T[q-1]);const h=u=>{const f=clamp((u-U[0])/du,0,U.length-1.001),j=Math.floor(f);return mix(T[j],T[j+1],f-j)},l=L[i],o=sst(e+.6,e-.8,l),c=mix(.6,5.0,o),lz=mix(.6,clamp(h(l),4.9,6.2),o),row=[[e+.75,-.6],[e+.62,c*.45],[e+.35,c*.86],[mix(e+.2,l,.35),c+.1*o],[mix(e+.2,l,.72),c+.15*o],[l,lz]];
      for(let q=1;q<=10;q++){const u=mix(l,e+7.5,(q/10)**1.15);row.push([u,Math.max(lz+q*.12,h(u))])}row.push([e+9.5,h(e+7.5)-4]);
      rows.push(row.map(([u,z],q)=>{const x=p.x+Math.cos(p.h)*u,y=p.y-Math.sin(p.h)*u,k=q>0&&q<row.length-1?1:0,a=noise(s*.7+3,q*1.3+z*.45),b=noise(s*.31+40,z*.23+q*.5);return[x+Math.cos(p.h)*k*.5*(a-.35)*(q<5?.5:1),y-Math.sin(p.h)*k*.5*(a-.35)*(q<5?.5:1),p.z+z+k*(q>4?.7:.25)*(b-.3)]}));
      if(o>.5&&i%4===2)decks.push({x:p.x+Math.cos(p.h)*(l+e+1)/2,y:p.y-Math.sin(p.h)*(l+e+1)/2,d:[Math.sin(p.h),Math.cos(p.h),0],e:[Math.cos(p.h),-Math.sin(p.h),0],hw:(e+1-l)/2,hl:2.1,z:p.z+5,s})}
    const nk=rows[0].length,N=rows.map(r=>r.map(()=>[0,0,0])),way=rows.map(r=>{let w=0;return r.map((p,q)=>q?w+=Math.hypot(...sub(p,r[q-1])):0)});for(let i=1;i<n;i++)for(let q=1;q<nk;q++){const c=cross(sub(rows[i][q],rows[i-1][q-1]),sub(rows[i-1][q],rows[i][q-1]));for(const[a,b]of[[i-1,q-1],[i,q-1],[i,q],[i-1,q]])N[a][b]=N[a][b].map((v,k)=>v+c[k])}
    // seen from the road and from the valley: the side that looks away from the mountain
    const id=rows.map((r,i)=>r.map((p,q)=>m.p(p,nrm(N[i][q].map(v=>-v)),[R.from+i,way[i][q],K(13,.5),0])));for(let i=1;i<n;i++)for(let q=1;q<nk;q++){const[a,b,c,d]=[id[i-1][q-1],id[i][q-1],id[i][q],id[i-1][q]];m.i.push(a,c,b,a,d,c)}n_.rows+=n}
  console.log('over the road and beside it:',n_.bridges,'bridges of the railway with',n_.arches,'arches,',Math.round(n_.track),'m of track,',n_.mouths,'mouths of tunnels, rock over',n_.rows,'m')}
